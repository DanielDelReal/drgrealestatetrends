/**
 * economic.test.ts
 * Tests the economic tRPC router's getLiveData procedure.
 * Uses the real FRED + BLS endpoints in integration mode.
 * Mocks fetch to return minimal valid responses for unit testing.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { economicRouter } from "./economic";

// ─── Minimal mock data ────────────────────────────────────────────────────────

const FRED_30YR_CSV = `DATE,MORTGAGE30US
2025-01-01,6.76
2025-02-01,6.65
2025-03-01,6.81
2026-01-01,6.10
2026-02-01,5.98
2026-03-01,6.38
2026-04-01,6.23`;

const FRED_15YR_CSV = `DATE,MORTGAGE15US
2025-01-01,5.94
2025-02-01,5.89
2025-03-01,5.94
2026-01-01,5.49
2026-02-01,5.44
2026-03-01,5.75
2026-04-01,5.58`;

const FRED_10YR_CSV = `DATE,DGS10
2025-01-02,4.24
2025-02-03,4.23
2025-03-03,4.17
2026-01-02,4.26
2026-02-03,3.97
2026-03-03,4.30
2026-04-01,4.35`;

const FRED_FEDFUNDS_CSV = `DATE,FEDFUNDS
2025-01-01,4.33
2025-02-01,4.33
2025-03-01,4.33
2026-01-01,3.72
2026-02-01,3.64
2026-03-01,3.64`;

const makeBLSResponse = (seriesId: string, data: { year: string; period: string; value: string }[]) =>
  JSON.stringify({
    status: "REQUEST_SUCCEEDED",
    responseTime: 50,
    message: [],
    Results: {
      series: [{ seriesID: seriesId, data: data.map(d => ({ ...d, periodName: "Month", footnotes: [{}] })) }],
    },
  });

const BLS_UNEMPLOYMENT = makeBLSResponse("LNS14000000", [
  { year: "2025", period: "M01", value: "4.1" },
  { year: "2025", period: "M02", value: "4.0" },
  { year: "2025", period: "M03", value: "4.2" },
  { year: "2026", period: "M01", value: "4.4" },
  { year: "2026", period: "M02", value: "4.3" },
  { year: "2026", period: "M03", value: "4.3" },
]);

// Payrolls needs 16 entries to produce 15 MoM diffs
const payrollEntries = Array.from({ length: 16 }, (_, i) => ({
  year: i < 12 ? "2025" : "2026",
  period: `M${String((i % 12) + 1).padStart(2, "0")}`,
  value: String(158000 + i * 50),
}));
const BLS_PAYROLLS = makeBLSResponse("CES0000000001", payrollEntries);

// CPI needs 27 entries to produce 15 YoY diffs
const cpiEntries = Array.from({ length: 27 }, (_, i) => ({
  year: i < 12 ? "2024" : i < 24 ? "2025" : "2026",
  period: `M${String((i % 12) + 1).padStart(2, "0")}`,
  value: String(310 + i * 0.5),
}));
const BLS_CPI = makeBLSResponse("CUUR0000SA0", cpiEntries);

const BLS_CA_UNEMP = makeBLSResponse("LASST060000000000003", [
  { year: "2025", period: "M01", value: "5.5" },
  { year: "2025", period: "M02", value: "5.4" },
  { year: "2025", period: "M03", value: "5.4" },
  { year: "2026", period: "M01", value: "5.4" },
  { year: "2026", period: "M02", value: "5.4" },
  { year: "2026", period: "M03", value: "5.5" },
]);

// ─── Mock fetch ───────────────────────────────────────────────────────────────

// Convert FRED CSV data to FRED JSON API format (observations array)
function csvToFredJson(csv: string): string {
  const rows = csv.trim().split("\n").slice(1);
  const observations = rows.map(row => {
    const [date, value] = row.split(",");
    return { date: date.trim(), value: value.trim(), realtime_start: date.trim(), realtime_end: date.trim() };
  });
  return JSON.stringify({ observations });
}

/**
 * Build a combined BLS v2 response for multiple series.
 * The v2 POST endpoint accepts multiple series IDs in one request body.
 */
function makeCombinedBLSResponse(seriesIds: string[]): string {
  const seriesMap: Record<string, string> = {
    LNS14000000: BLS_UNEMPLOYMENT,
    CES0000000001: BLS_PAYROLLS,
    CUUR0000SA0: BLS_CPI,
    LASST060000000000003: BLS_CA_UNEMP,
  };
  const series = seriesIds.map(id => {
    const mock = seriesMap[id];
    if (mock) return JSON.parse(mock).Results.series[0];
    return { seriesID: id, data: [] };
  });
  return JSON.stringify({
    status: "REQUEST_SUCCEEDED",
    responseTime: 50,
    message: [],
    Results: { series },
  });
}

async function mockFetchForRequest(url: string, init?: RequestInit): Promise<Response> {
  const u = url.toString();
  let body = "";

  // FRED JSON API calls (contain 'stlouisfed.org')
  if (u.includes("stlouisfed.org")) {
    if (u.includes("MORTGAGE30US")) body = csvToFredJson(FRED_30YR_CSV);
    else if (u.includes("MORTGAGE15US")) body = csvToFredJson(FRED_15YR_CSV);
    else if (u.includes("DGS10")) body = csvToFredJson(FRED_10YR_CSV);
    else if (u.includes("FEDFUNDS")) body = csvToFredJson(FRED_FEDFUNDS_CSV);
    else body = JSON.stringify({ observations: [] });
  }
  // BLS v2 POST — series IDs are in the request body, not the URL
  else if (u.includes("api.bls.gov") && init?.method === "POST") {
    const reqBody = typeof init.body === "string" ? JSON.parse(init.body) : {};
    const seriesIds: string[] = reqBody.seriesid ?? [];
    body = makeCombinedBLSResponse(seriesIds);
  }
  // BLS v1 GET fallback — series ID is in the URL path
  else if (u.includes("api.bls.gov")) {
    if (u.includes("LNS14000000")) body = BLS_UNEMPLOYMENT;
    else if (u.includes("CES0000000001")) body = BLS_PAYROLLS;
    else if (u.includes("CUUR0000SA0")) body = BLS_CPI;
    else if (u.includes("LASST060000000000003")) body = BLS_CA_UNEMP;
    else body = "";
  }
  else body = "";

  return new Response(body, { status: 200 });
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("economicRouter.getLiveData", () => {
  beforeEach(() => {
    // Stub process.env so the router uses the v2 BLS API path
    process.env.BLS_API_KEY = "test-bls-key-12345678901234567890";
    vi.stubGlobal("fetch", vi.fn((url: string, init?: RequestInit) => mockFetchForRequest(url, init)));
  });

  it("returns all expected series keys", async () => {
    const caller = economicRouter.createCaller({} as never);
    const data = await caller.getLiveData();

    expect(data).toHaveProperty("months");
    expect(data).toHaveProperty("thirtyYr");
    expect(data).toHaveProperty("twentyYr");
    expect(data).toHaveProperty("fifteenYr");
    expect(data).toHaveProperty("tenYrTreas");
    expect(data).toHaveProperty("fedFunds");
    expect(data).toHaveProperty("cpi");
    expect(data).toHaveProperty("jobs");
    expect(data).toHaveProperty("unemployment");
    expect(data).toHaveProperty("caUnemployment");
    expect(data).toHaveProperty("lastUpdated");
    expect(data).toHaveProperty("sources");
  });

  it("returns non-empty arrays for all series", async () => {
    const caller = economicRouter.createCaller({} as never);
    const data = await caller.getLiveData();

    expect(data.thirtyYr.length).toBeGreaterThan(0);
    expect(data.fifteenYr.length).toBeGreaterThan(0);
    expect(data.tenYrTreas.length).toBeGreaterThan(0);
    expect(data.unemployment.length).toBeGreaterThan(0);
    expect(data.cpi.length).toBeGreaterThan(0);
    expect(data.jobs.length).toBeGreaterThan(0);
  });

  it("20yr rate is between 15yr and 30yr", async () => {
    const caller = economicRouter.createCaller({} as never);
    const data = await caller.getLiveData();

    for (let i = 0; i < data.twentyYr.length; i++) {
      const min = Math.min(data.thirtyYr[i] ?? 0, data.fifteenYr[i] ?? 0);
      const max = Math.max(data.thirtyYr[i] ?? 0, data.fifteenYr[i] ?? 0);
      expect(data.twentyYr[i]).toBeGreaterThanOrEqual(min - 0.01);
      expect(data.twentyYr[i]).toBeLessThanOrEqual(max + 0.01);
    }
  });

  it("mortgage rates are in a plausible range (2%–12%)", async () => {
    const caller = economicRouter.createCaller({} as never);
    const data = await caller.getLiveData();

    for (const rate of data.thirtyYr) {
      expect(rate).toBeGreaterThan(2);
      expect(rate).toBeLessThan(12);
    }
  });

  it("months array matches length of thirtyYr", async () => {
    const caller = economicRouter.createCaller({} as never);
    const data = await caller.getLiveData();

    expect(data.months.length).toBe(data.thirtyYr.length);
  });

  it("lastUpdated is a valid ISO date string", async () => {
    const caller = economicRouter.createCaller({} as never);
    const data = await caller.getLiveData();

    expect(() => new Date(data.lastUpdated)).not.toThrow();
    expect(new Date(data.lastUpdated).getTime()).toBeGreaterThan(0);
  });

  it("gracefully handles a fetch failure for one series", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      const u = url.toString();
      // For BLS v2 POST: reject only if the body contains CUUR0000SA0
      if (u.includes("api.bls.gov") && init?.method === "POST") {
        const reqBody = typeof init.body === "string" ? JSON.parse(init.body) : {};
        const seriesIds: string[] = reqBody.seriesid ?? [];
        if (seriesIds.includes("CUUR0000SA0")) {
          return Promise.reject(new Error("Network error"));
        }
      }
      return mockFetchForRequest(url, init);
    }));

    const caller = economicRouter.createCaller({} as never);
    // Should not throw; thirtyYr should be populated from FRED.
    // cpi may be empty (no cache) or populated (from DB cache) — either is acceptable.
    const data = await caller.getLiveData();
    expect(data.thirtyYr.length).toBeGreaterThan(0);
    // cpi is either empty (live fetch failed, no cache) or an array of numbers
    expect(Array.isArray(data.cpi)).toBe(true);
  });
});
