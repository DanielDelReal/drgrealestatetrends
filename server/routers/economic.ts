/**
 * economic.ts — tRPC router that proxies FRED JSON API and BLS Public API
 * to avoid CORS issues in the browser.
 *
 * Caching strategy:
 *   - All BLS + FRED data is cached in the `api_cache` DB table.
 *   - Cache TTL: 23 hours (BLS v1 limit is 25 req/day per IP; v2 with key is 500/day).
 *   - On cache hit (fresh): return cached data immediately, no external calls.
 *   - On cache miss or stale: fetch all series, compute derived values, write to cache.
 *   - On fetch failure: return stale cache if available, otherwise return empty arrays.
 *
 * FRED JSON API (requires free API key):
 *   https://api.stlouisfed.org/fred/series/observations?series_id=<ID>&api_key=<KEY>&file_type=json
 *
 * BLS Public API v1 (no API key required, 25 req/day per IP):
 *   https://api.bls.gov/publicAPI/v1/timeseries/data/<SERIES_ID>
 * BLS Public API v2 (registration key, 500 req/day):
 *   https://api.bls.gov/publicAPI/v2/timeseries/data/
 */

import { eq } from "drizzle-orm";
import { getDb } from "../db";
import { apiCache } from "../../drizzle/schema";
import { ENV } from "../_core/env";
import { publicProcedure, router } from "../_core/trpc";

// ─── Constants ────────────────────────────────────────────────────────────────

const CACHE_KEY = "economic_live_data";
const CACHE_TTL_MS = 23 * 60 * 60 * 1000; // 23 hours

// ─── FRED series IDs ──────────────────────────────────────────────────────────
const FRED_SERIES = {
  thirtyYr:   "MORTGAGE30US",  // 30-yr fixed weekly (Freddie Mac PMMS)
  fifteenYr:  "MORTGAGE15US",  // 15-yr fixed weekly
  tenYrTreas: "DGS10",         // 10-yr Treasury daily
  fedFunds:   "FEDFUNDS",      // Fed Funds Rate monthly
};

// ─── BLS series IDs ───────────────────────────────────────────────────────────
const BLS_SERIES = {
  unemployment:   "LNS14000000",          // U.S. Unemployment Rate
  payrolls:       "CES0000000001",         // U.S. Nonfarm Payrolls (total level)
  cpi:            "CUUR0000SA0",           // CPI-U All Items (index level)
  caUnemployment: "LASST060000000000003",  // California Unemployment Rate
};

// ─── Types ────────────────────────────────────────────────────────────────────

type FredObservation = { date: string; value: string };

type EconomicData = {
  months: string[];
  thirtyYr: number[];
  twentyYr: number[];
  fifteenYr: number[];
  tenYrTreas: number[];
  fedFunds: number[];
  cpi: number[];
  jobs: number[];
  unemployment: number[];
  caUnemployment: number[];
  lastUpdated: string;
  hasApiKey: boolean;
  twentyYrIsReal: boolean;
  sources: Record<string, string>;
  fromCache: boolean;
  cacheAgeMinutes: number | null;
};

// ─── FRED Helpers ─────────────────────────────────────────────────────────────

async function fetchFredSeries(seriesId: string, months = 15): Promise<{ date: string; value: number }[]> {
  const apiKey = ENV.fredApiKey;

  let url: string;
  if (apiKey) {
    url = `https://api.stlouisfed.org/fred/series/observations?series_id=${seriesId}&api_key=${apiKey}&file_type=json&sort_order=asc&observation_start=2024-01-01`;
  } else {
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
    const monthKey = obs.date.slice(0, 7);
    byMonth.set(monthKey, parseFloat(obs.value));
  }

  const sorted = Array.from(byMonth.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-months);

  return sorted.map(([date, value]) => ({ date, value }));
}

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

// ─── BLS Helpers ──────────────────────────────────────────────────────────────

async function fetchBlsSeries(seriesId: string, months = 15): Promise<{ date: string; value: number }[]> {
  const blsKey = ENV.blsApiKey;
  const currentYear = new Date().getFullYear().toString();
  const startYear = (new Date().getFullYear() - 3).toString();

  let url: string;
  let fetchOpts: RequestInit;

  if (blsKey) {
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

// ─── Derived Series ───────────────────────────────────────────────────────────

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

// ─── Cache Helpers ────────────────────────────────────────────────────────────

async function readCache(): Promise<{ data: EconomicData; fetchedAt: Date } | null> {
  try {
    const db = await getDb();
    if (!db) return null;
    const rows = await db.select().from(apiCache).where(eq(apiCache.key, CACHE_KEY)).limit(1);
    if (rows.length === 0) return null;
    const row = rows[0];
    return { data: JSON.parse(row.data) as EconomicData, fetchedAt: row.fetchedAt };
  } catch (err) {
    console.error("[economic] cache read error:", err);
    return null;
  }
}

async function writeCache(data: EconomicData): Promise<void> {
  try {
    const db = await getDb();
    if (!db) return;
    const serialized = JSON.stringify(data);
    // Upsert: insert or update on duplicate key
    await db
      .insert(apiCache)
      .values({ key: CACHE_KEY, data: serialized, fetchedAt: new Date() })
      .onDuplicateKeyUpdate({ set: { data: serialized, fetchedAt: new Date() } });
  } catch (err) {
    console.error("[economic] cache write error:", err);
  }
}

// ─── Live Fetch ───────────────────────────────────────────────────────────────

async function fetchLiveData(): Promise<EconomicData> {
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

  const jobs   = computeJobsAdded(payrollsLevel).slice(-15);
  const cpiYoy = computeCpiYoy(cpiLevel).slice(-15);

  const twentyYrFinal = thirtyYr.map((r, i) => ({
    date: r.date,
    value: parseFloat(((r.value + (fifteenYr[i]?.value ?? r.value)) / 2).toFixed(2)),
  }));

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
    fromCache: false,
    cacheAgeMinutes: 0,
  };
}

// ─── Router ───────────────────────────────────────────────────────────────────

export const economicRouter = router({
  /**
   * Returns all Tab 03 economic data.
   * Cache-first strategy: returns DB cache if < 23h old.
   * Falls back to stale cache if live fetch fails entirely.
   */
  getLiveData: publicProcedure.query(async () => {
    const cached = await readCache();
    const now = Date.now();

    // Return fresh cache immediately
    if (cached && now - cached.fetchedAt.getTime() < CACHE_TTL_MS) {
      const ageMs = now - cached.fetchedAt.getTime();
      return { ...cached.data, fromCache: true, cacheAgeMinutes: Math.floor(ageMs / 60_000) };
    }

    // Cache is stale or missing — try live fetch
    try {
      const fresh = await fetchLiveData();

      // Only write to cache if we got meaningful data (at least mortgage rates)
      if (fresh.thirtyYr.length > 0) {
        await writeCache(fresh);
        return { ...fresh, fromCache: false, cacheAgeMinutes: 0 };
      }

      // Live fetch returned empty — fall back to stale cache if available
      if (cached) {
        console.warn("[economic] live fetch returned empty data, serving stale cache");
        const ageMs = now - cached.fetchedAt.getTime();
        return { ...cached.data, fromCache: true, cacheAgeMinutes: Math.floor(ageMs / 60_000) };
      }

      return { ...fresh, fromCache: false, cacheAgeMinutes: null }; // Return empty data (will show undefined in UI, but won't crash)
    } catch (err) {
      console.error("[economic] live fetch threw:", err);

      // Return stale cache on error rather than crashing
      if (cached) {
        console.warn("[economic] serving stale cache due to fetch error");
        const ageMs = now - cached.fetchedAt.getTime();
        return { ...cached.data, fromCache: true, cacheAgeMinutes: Math.floor(ageMs / 60_000) };
      }

      // No cache at all — return safe empty structure
      return {
        months: [], thirtyYr: [], twentyYr: [], fifteenYr: [],
        tenYrTreas: [], fedFunds: [], cpi: [], jobs: [],
        unemployment: [], caUnemployment: [],
        lastUpdated: new Date().toISOString(),
        hasApiKey: Boolean(ENV.fredApiKey),
        twentyYrIsReal: false,
        sources: {},
        fromCache: false,
        cacheAgeMinutes: null,
      };
    }
  }),
});
