/**
 * economic.ts — tRPC router that proxies FRED JSON API and BLS Public API
 * to avoid CORS issues in the browser.
 *
 * FRED JSON API (requires free API key):
 *   https://api.stlouisfed.org/fred/series/observations?series_id=<ID>&api_key=<KEY>&file_type=json
 *
 * BLS Public API v1 (no API key required, 25 req/day per IP):
 *   https://api.bls.gov/publicAPI/v1/timeseries/data/<SERIES_ID>
 */

import { ENV } from "../_core/env";
import { publicProcedure, router } from "../_core/trpc";

// ─── FRED series IDs ──────────────────────────────────────────────────────────
const FRED_SERIES = {
  thirtyYr:   "MORTGAGE30US",  // 30-yr fixed weekly (Freddie Mac PMMS)
  fifteenYr:  "MORTGAGE15US",  // 15-yr fixed weekly
  tenYrTreas: "DGS10",         // 10-yr Treasury daily
  fedFunds:   "FEDFUNDS",      // Fed Funds Rate monthly
  // Note: MORTGAGE20US does not exist in FRED — 20yr is estimated as midpoint of 30yr and 15yr
};

// ─── BLS series IDs ───────────────────────────────────────────────────────────
const BLS_SERIES = {
  unemployment:   "LNS14000000",          // U.S. Unemployment Rate
  payrolls:       "CES0000000001",         // U.S. Nonfarm Payrolls (total level)
  cpi:            "CUUR0000SA0",           // CPI-U All Items (index level)
  caUnemployment: "LASST060000000000003",  // California Unemployment Rate
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

type FredObservation = { date: string; value: string };

/**
 * Fetch a FRED series via the JSON API (requires API key) and return
 * the last N monthly observations, collapsing weekly/daily data to
 * the last value in each calendar month.
 */
async function fetchFredSeries(seriesId: string, months = 15): Promise<{ date: string; value: number }[]> {
  const apiKey = ENV.fredApiKey;

  let url: string;
  if (apiKey) {
    // Full FRED JSON API — supports all series including MORTGAGE20US
    url = `https://api.stlouisfed.org/fred/series/observations?series_id=${seriesId}&api_key=${apiKey}&file_type=json&sort_order=asc&observation_start=2024-01-01`;
  } else {
    // Fallback: keyless CSV endpoint (does not support MORTGAGE20US)
    url = `https://fred.stlouisfed.org/graph/fredgraph.csv?id=${seriesId}`;
    return fetchFredCsvFallback(url, months);
  }

  const resp = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!resp.ok) throw new Error(`FRED ${seriesId} HTTP ${resp.status}`);

  const json = (await resp.json()) as { observations: FredObservation[]; error_message?: string };
  if (json.error_message) throw new Error(`FRED ${seriesId}: ${json.error_message}`);

  const byMonth: Map<string, number> = new Map();
  for (const obs of json.observations) {
    if (!obs.date || !obs.value || obs.value.trim() === ".") continue;
    const monthKey = obs.date.slice(0, 7); // "YYYY-MM"
    byMonth.set(monthKey, parseFloat(obs.value));
  }

  const sorted = Array.from(byMonth.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-months);

  return sorted.map(([date, value]) => ({ date, value }));
}

/** CSV fallback for when no API key is available */
async function fetchFredCsvFallback(url: string, months: number): Promise<{ date: string; value: number }[]> {
  const resp = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!resp.ok) throw new Error(`FRED CSV HTTP ${resp.status}`);
  const text = await resp.text();

  const rows = text.trim().split("\n").slice(1);
  const byMonth: Map<string, number> = new Map();

  for (const row of rows) {
    const [date, val] = row.split(",");
    if (!date || !val || val.trim() === ".") continue;
    const monthKey = date.trim().slice(0, 7);
    byMonth.set(monthKey, parseFloat(val.trim()));
  }

  const sorted = Array.from(byMonth.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-months);

  return sorted.map(([date, value]) => ({ date, value }));
}

/**
 * Fetch a BLS series and return the last N monthly observations.
 * Uses API v2 with registration key when BLS_API_KEY is set (500 req/day),
 * otherwise falls back to v1 (25 req/day per IP).
 */
async function fetchBlsSeries(seriesId: string, months = 15): Promise<{ date: string; value: number }[]> {
  const blsKey = ENV.blsApiKey;
  const currentYear = new Date().getFullYear().toString();
  const startYear = (new Date().getFullYear() - 3).toString();

  let url: string;
  let fetchOpts: RequestInit;

  if (blsKey) {
    // v2 API with key — POST with JSON body, 500 req/day
    url = "https://api.bls.gov/publicAPI/v2/timeseries/data/";
    fetchOpts = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        seriesid: [seriesId],
        startyear: startYear,
        endyear: currentYear,
        registrationkey: blsKey,
      }),
      signal: AbortSignal.timeout(15_000),
    };
  } else {
    // v1 API without key — GET, 25 req/day per IP
    url = `https://api.bls.gov/publicAPI/v1/timeseries/data/${seriesId}`;
    fetchOpts = { signal: AbortSignal.timeout(10_000) };
  }

  const resp = await fetch(url, fetchOpts);
  if (!resp.ok) throw new Error(`BLS ${seriesId} HTTP ${resp.status}`);
  const json = (await resp.json()) as {
    status: string;
    Results?: { series: { data: { year: string; period: string; periodName: string; value: string; latest?: string }[] }[] };
    message?: string[];
  };

  if (json.status !== "REQUEST_SUCCEEDED") {
    throw new Error(`BLS ${seriesId} error: ${json.message?.join(", ")}`);
  }

  const raw = json.Results!.series[0].data;

  const monthly = raw
    .filter(r => r.period.startsWith("M") && r.value !== "-")
    .sort((a, b) => {
      const da = `${a.year}-${a.period.slice(1).padStart(2, "0")}`;
      const db = `${b.year}-${b.period.slice(1).padStart(2, "0")}`;
      return da.localeCompare(db);
    })
    .slice(-months);

  return monthly.map(r => ({
    date: `${r.year}-${r.period.slice(1).padStart(2, "0")}`,
    value: parseFloat(r.value),
  }));
}

/**
 * Compute CPI YoY % from raw CPI index values.
 */
function computeCpiYoy(rawCpi: { date: string; value: number }[]): { date: string; value: number }[] {
  const result: { date: string; value: number }[] = [];
  for (let i = 12; i < rawCpi.length; i++) {
    const curr = rawCpi[i].value;
    const prev = rawCpi[i - 12].value;
    result.push({
      date: rawCpi[i].date,
      value: parseFloat(((curr / prev - 1) * 100).toFixed(2)),
    });
  }
  return result;
}

/**
 * Compute MoM jobs added from total nonfarm payrolls level series.
 */
function computeJobsAdded(payrolls: { date: string; value: number }[]): { date: string; value: number }[] {
  const result: { date: string; value: number }[] = [];
  for (let i = 1; i < payrolls.length; i++) {
    result.push({
      date: payrolls[i].date,
      value: Math.round(payrolls[i].value - payrolls[i - 1].value),
    });
  }
  return result;
}

// ─── Router ───────────────────────────────────────────────────────────────────

export const economicRouter = router({
  /**
   * Returns all Tab 03 economic data as live values from FRED + BLS.
   * Falls back gracefully on individual series failures.
   */
  getLiveData: publicProcedure.query(async () => {
    const hasApiKey = Boolean(ENV.fredApiKey);

    const [
      thirtyYrRaw,
      fifteenYrRaw,
      tenYrTreasRaw,
      fedFundsRaw,
      unemploymentRaw,
      payrollsRaw,
      cpiRaw,
      caUnemploymentRaw,
    ] = await Promise.allSettled([
      fetchFredSeries(FRED_SERIES.thirtyYr, 15),
      fetchFredSeries(FRED_SERIES.fifteenYr, 15),
      fetchFredSeries(FRED_SERIES.tenYrTreas, 15),
      fetchFredSeries(FRED_SERIES.fedFunds, 15),
      fetchBlsSeries(BLS_SERIES.unemployment, 15),
      fetchBlsSeries(BLS_SERIES.payrolls, 16),
      fetchBlsSeries(BLS_SERIES.cpi, 27),
      fetchBlsSeries(BLS_SERIES.caUnemployment, 15),
    ]);

    const get = <T>(r: PromiseSettledResult<T>, fallback: T): T =>
      r.status === "fulfilled"
        ? r.value
        : (console.error("[economic] fetch failed:", (r as PromiseRejectedResult).reason), fallback);

    const thirtyYr   = get(thirtyYrRaw, []);
    const fifteenYr  = get(fifteenYrRaw, []);
    const tenYrTreas = get(tenYrTreasRaw, []);
    const fedFunds   = get(fedFundsRaw, []);
    const unemployment   = get(unemploymentRaw, []);
    const payrollsLevel  = get(payrollsRaw, []);
    const cpiLevel       = get(cpiRaw, []);
    const caUnemployment = get(caUnemploymentRaw, []);

    // Derived series
    const jobs   = computeJobsAdded(payrollsLevel).slice(-15);
    const cpiYoy = computeCpiYoy(cpiLevel).slice(-15);

    // 20yr is estimated as midpoint of 30yr and 15yr (Freddie Mac does not publish a 20yr series)
    const twentyYrFinal = thirtyYr.map((r, i) => ({
      date: r.date,
      value: parseFloat(((r.value + (fifteenYr[i]?.value ?? r.value)) / 2).toFixed(2)),
    }));

    // Build a unified month list from the most complete series
    const baseMonths = thirtyYr.length > 0 ? thirtyYr : unemployment;
    const months = baseMonths.map(r => {
      const [y, m] = r.date.split("-");
      const d = new Date(parseInt(y), parseInt(m) - 1, 1);
      return d.toLocaleDateString("en-US", { month: "short", year: "2-digit" }).replace(" ", "-");
    });

    return {
      months,
      thirtyYr:      thirtyYr.map(r => r.value),
      twentyYr:      twentyYrFinal.map(r => r.value),
      fifteenYr:     fifteenYr.map(r => r.value),
      tenYrTreas:    tenYrTreas.map(r => r.value),
      fedFunds:      fedFunds.map(r => r.value),
      cpi:           cpiYoy.map(r => r.value),
      jobs:          jobs.map(r => r.value),
      unemployment:  unemployment.map(r => r.value),
      caUnemployment: caUnemployment.map(r => r.value),
      // Metadata
      lastUpdated: new Date().toISOString(),
      hasApiKey,
      twentyYrIsReal: false,
      sources: {
        thirtyYr:      "Freddie Mac PMMS via FRED API (MORTGAGE30US)",
        twentyYr:      "Estimated: midpoint of 30yr and 15yr (Freddie Mac does not publish a 20yr series)",
        fifteenYr:     "Freddie Mac PMMS via FRED API (MORTGAGE15US)",
        tenYrTreas:    "U.S. Treasury via FRED API (DGS10)",
        fedFunds:      "Federal Reserve via FRED API (FEDFUNDS)",
        cpi:           "BLS CPI-U YoY % (CUUR0000SA0)",
        jobs:          "BLS Nonfarm Payrolls MoM (CES0000000001)",
        unemployment:  "BLS U.S. Unemployment Rate (LNS14000000)",
        caUnemployment:"BLS California Unemployment Rate (LASST060000000000003)",
      },
    };
  }),
});
