/**
 * zillow.ts — Live Zillow Research public data
 *
 * ZHVI: https://files.zillowstatic.com/research/public_csvs/zhvi/County_zhvi_uc_sfrcondo_tier_0.33_0.67_sm_sa_month.csv
 *   - Smoothed, seasonally-adjusted median home value index (not sale price)
 *   - Updated ~mid-month with prior month data. Last available: Feb 2026
 *
 * ZRI: https://files.zillowstatic.com/research/public_csvs/zori/County_zori_uc_sfrcondomfr_sm_month.csv
 *   - Observed Rent Index — median asking rent, all home types
 *   - Updated ~mid-month with prior month data. Last available: Feb 2026
 *
 * No API key required — public S3 bucket (files.zillowstatic.com)
 */

import { publicProcedure, router } from "../_core/trpc";

const ZHVI_URL =
  "https://files.zillowstatic.com/research/public_csvs/zhvi/County_zhvi_uc_sfrcondo_tier_0.33_0.67_sm_sa_month.csv";
const ZRI_URL =
  "https://files.zillowstatic.com/research/public_csvs/zori/County_zori_uc_sfrcondomfr_sm_month.csv";

const COUNTIES = ["Stanislaus County", "San Joaquin County"];
const MONTHS_TO_RETURN = 15;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

interface ZillowRow {
  period: string;   // "YYYY-MM"
  stanislaus: number;
  sanJoaquin: number;
}

// In-memory caches
let _zhviCache: { rows: ZillowRow[]; ts: number } | null = null;
let _zriCache: { rows: ZillowRow[]; ts: number } | null = null;

function fmtMonthLabel(yyyymm: string): string {
  const [y, m] = yyyymm.split("-");
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `${months[parseInt(m, 10) - 1]}-${y.slice(2)}`;
}

async function fetchZillowCsv(url: string): Promise<ZillowRow[]> {
  const resp = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!resp.ok) throw new Error(`Zillow fetch failed: ${resp.status} ${url}`);

  const text = await resp.text();
  const lines = text.split("\n");
  if (lines.length < 2) throw new Error("Empty Zillow CSV");

  const header = lines[0].split(",").map((h) => h.replace(/"/g, "").trim());

  // Find column indices for the two counties
  const regionIdx = header.indexOf("RegionName");
  const stateIdx  = header.indexOf("State");

  // Collect all date columns (format: YYYY-MM-DD)
  const dateCols: { idx: number; period: string }[] = [];
  for (let i = 0; i < header.length; i++) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(header[i])) {
      dateCols.push({ idx: i, period: header[i].slice(0, 7) }); // "YYYY-MM"
    }
  }

  // Find the two county rows
  let stanRow: string[] | null = null;
  let sjRow: string[] | null = null;

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.replace(/"/g, "").trim());
    if (cols.length < 5) continue;
    const region = cols[regionIdx] ?? "";
    const state  = cols[stateIdx] ?? "";
    if (state !== "CA") continue;
    if (region === "Stanislaus County") stanRow = cols;
    if (region === "San Joaquin County") sjRow = cols;
    if (stanRow && sjRow) break;
  }

  if (!stanRow || !sjRow) throw new Error("County rows not found in Zillow CSV");

  // Build time series — take last N months
  const allRows: ZillowRow[] = dateCols.map(({ idx, period }) => ({
    period,
    stanislaus: Math.round(parseFloat(stanRow![idx] ?? "0")),
    sanJoaquin: Math.round(parseFloat(sjRow![idx] ?? "0")),
  })).filter((r) => r.stanislaus > 0 && r.sanJoaquin > 0);

  return allRows.slice(-MONTHS_TO_RETURN);
}

export async function fetchZhvi(): Promise<ZillowRow[]> {
  if (_zhviCache && Date.now() - _zhviCache.ts < CACHE_TTL_MS) return _zhviCache.rows;
  const rows = await fetchZillowCsv(ZHVI_URL);
  _zhviCache = { rows, ts: Date.now() };
  return rows;
}

export async function fetchZri(): Promise<ZillowRow[]> {
  if (_zriCache && Date.now() - _zriCache.ts < CACHE_TTL_MS) return _zriCache.rows;
  const rows = await fetchZillowCsv(ZRI_URL);
  _zriCache = { rows, ts: Date.now() };
  return rows;
}

export const zillowRouter = router({
  /** ZHVI — Zillow Home Value Index for Tab 01 */
  getZhvi: publicProcedure.query(async () => {
    try {
      const rows = await fetchZhvi();
      return {
        months:     rows.map((r: ZillowRow) => fmtMonthLabel(r.period)),
        stanislaus: rows.map((r: ZillowRow) => Math.round(r.stanislaus / 1000)), // $K
        sanJoaquin: rows.map((r: ZillowRow) => Math.round(r.sanJoaquin / 1000)), // $K
        lastUpdated: new Date().toISOString(),
        source: "Zillow Research — ZHVI (smoothed, seasonally adjusted)",
      };
    } catch (err) {
      console.error("[zillow] ZHVI fetch failed:", err);
      return {
        months: [] as string[],
        stanislaus: [] as number[],
        sanJoaquin: [] as number[],
        lastUpdated: null as string | null,
        source: null as string | null,
      };
    }
  }),

  /** ZRI — Zillow Observed Rent Index for Tab 07 */
  getZri: publicProcedure.query(async () => {
    try {
      const rows = await fetchZri();
      return {
        months:     rows.map((r: ZillowRow) => fmtMonthLabel(r.period)),
        stanislaus: rows.map((r: ZillowRow) => Math.round(r.stanislaus)), // $/mo
        sanJoaquin: rows.map((r: ZillowRow) => Math.round(r.sanJoaquin)), // $/mo
        lastUpdated: new Date().toISOString(),
        source: "Zillow Research — ZRI (Observed Rent Index, all home types)",
      };
    } catch (err) {
      console.error("[zillow] ZRI fetch failed:", err);
      return {
        months: [] as string[],
        stanislaus: [] as number[],
        sanJoaquin: [] as number[],
        lastUpdated: null as string | null,
        source: null as string | null,
      };
    }
  }),
});
