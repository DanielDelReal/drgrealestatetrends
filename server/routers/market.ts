/**
 * market.ts — Live local market health data from Redfin Data Center
 *
 * Source: https://redfin-public-data.s3.us-west-2.amazonaws.com/redfin_market_tracker/county_market_tracker.tsv000.gz
 * Updated: ~2nd week of each month with prior month data
 * No API key required — public S3 bucket
 *
 * Uses streaming gunzip + line-by-line parsing to avoid the 2GB string limit
 * on the 238MB compressed file.
 */

import { publicProcedure, router } from "../_core/trpc";
import { createGunzip } from "zlib";
import { Readable } from "stream";
import { createInterface } from "readline";

const REDFIN_URL =
  "https://redfin-public-data.s3.us-west-2.amazonaws.com/redfin_market_tracker/county_market_tracker.tsv000.gz";

const COUNTIES = ["Stanislaus County, CA", "San Joaquin County, CA"];
const MONTHS_TO_RETURN = 15;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

// In-memory cache to avoid re-fetching the 238MB file on every request
let _cache: { data: Record<string, CountyRow[]>; ts: number } | null = null;

export async function fetchRedfinCountyData(): Promise<Record<string, CountyRow[]>> {
  if (_cache && Date.now() - _cache.ts < CACHE_TTL_MS) {
    return _cache.data;
  }
  const data = await fetchRedfinData();
  _cache = { data, ts: Date.now() };
  return data;
}

interface CountyRow {
  period: string;
  medianPrice: number;
  activeInv: number;
  monthsSupply: number;
  dom: number;
  closedSales: number;
  pendingSales: number;
  newListings: number;
  listSaleRatio: number;
  priceDrop: number;
  soldAboveList: number;
  medianListPrice: number;
}

function parseNum(v: string): number {
  const n = parseFloat(v.replace(/[^0-9.\-]/g, ""));
  return isNaN(n) ? 0 : n;
}

function fmtMonthLabel(yyyymm: string): string {
  const [y, m] = yyyymm.split("-");
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `${months[parseInt(m, 10) - 1]}-${y.slice(2)}`;
}

async function fetchRedfinData(): Promise<Record<string, CountyRow[]>> {
  const resp = await fetch(REDFIN_URL, {
    signal: AbortSignal.timeout(60_000),
  });
  if (!resp.ok) throw new Error(`Redfin fetch failed: ${resp.status}`);

  // Stream the response body through gunzip → readline
  const nodeStream = Readable.fromWeb(resp.body as import("stream/web").ReadableStream);
  const gunzip = createGunzip();
  const rl = createInterface({ input: nodeStream.pipe(gunzip), crlfDelay: Infinity });

  const byCounty: Record<string, CountyRow[]> = {};
  let header: string[] | null = null;
  let iRegion = -1, iPropType = -1, iPeriod = -1, iPrice = -1;
  let iInv = -1, iMoS = -1, iDom = -1, iSold = -1, iPending = -1;
  let iNewList = -1, iListSale = -1, iPriceDrop = -1, iSoldAbove = -1, iListPrice = -1;

  await new Promise<void>((resolve, reject) => {
    rl.on("line", (line) => {
      const cols = line.split("\t").map((c) => c.replace(/"/g, "").trim());

      if (!header) {
        header = cols;
        iRegion   = header.indexOf("REGION");
        iPropType = header.indexOf("PROPERTY_TYPE");
        iPeriod   = header.indexOf("PERIOD_BEGIN");
        iPrice    = header.indexOf("MEDIAN_SALE_PRICE");
        iInv      = header.indexOf("INVENTORY");
        iMoS      = header.indexOf("MONTHS_OF_SUPPLY");
        iDom      = header.indexOf("MEDIAN_DOM");
        iSold     = header.indexOf("HOMES_SOLD");
        iPending  = header.indexOf("PENDING_SALES");
        iNewList   = header.indexOf("NEW_LISTINGS");
        iListSale  = header.indexOf("AVG_SALE_TO_LIST");
        iPriceDrop  = header.indexOf("PRICE_DROPS");
        iSoldAbove  = header.indexOf("SOLD_ABOVE_LIST");
        iListPrice  = header.indexOf("MEDIAN_LIST_PRICE");
        return;
      }

      if (cols.length < 10) return;

      const region = cols[iRegion];
      const propType = cols[iPropType];
      if (!COUNTIES.includes(region) || propType !== "All Residential") return;

      const period = cols[iPeriod]?.slice(0, 7);
      if (!period) return;

      if (!byCounty[region]) byCounty[region] = [];
      byCounty[region].push({
        period,
        medianPrice:  Math.round(parseNum(cols[iPrice]) / 1000),
        activeInv:    Math.round(parseNum(cols[iInv])),
        monthsSupply: parseNum(cols[iMoS]),
        dom:          Math.round(parseNum(cols[iDom])),
        closedSales:  Math.round(parseNum(cols[iSold])),
        pendingSales: Math.round(parseNum(cols[iPending])),
        newListings:   Math.round(parseNum(cols[iNewList])),
        listSaleRatio: parseFloat((parseNum(cols[iListSale]) * 100).toFixed(2)),
        priceDrop:       parseFloat((parseNum(cols[iPriceDrop]) * 100).toFixed(1)),
        soldAboveList:   parseFloat((parseNum(cols[iSoldAbove]) * 100).toFixed(1)),
        medianListPrice: Math.round(parseNum(cols[iListPrice]) / 1000),
      });
    });
    rl.on("close", resolve);
    rl.on("error", reject);
    gunzip.on("error", reject);
    nodeStream.on("error", reject);
  });

  // Sort each county by period ascending and take last N months
  for (const county of COUNTIES) {
    if (byCounty[county]) {
      byCounty[county].sort((a, b) => a.period.localeCompare(b.period));
      byCounty[county] = byCounty[county].slice(-MONTHS_TO_RETURN);
    }
  }

  return byCounty;
}

function extractSeries(rows: CountyRow[], key: keyof CountyRow): number[] {
  return rows.map((r) => r[key] as number);
}

export const marketRouter = router({
  getLiveData: publicProcedure.query(async () => {
    try {
      const data = await fetchRedfinCountyData();

      const stanRows = data["Stanislaus County, CA"] ?? [];
      const sjRows   = data["San Joaquin County, CA"] ?? [];
      const months   = stanRows.map((r: CountyRow) => fmtMonthLabel(r.period));

      return {
        months,
        stanislaus: {
          medianPrice:   extractSeries(stanRows, "medianPrice"),
          activeInv:     extractSeries(stanRows, "activeInv"),
          monthsSupply:  extractSeries(stanRows, "monthsSupply"),
          dom:           extractSeries(stanRows, "dom"),
          closedSales:   extractSeries(stanRows, "closedSales"),
          pendingSales:  extractSeries(stanRows, "pendingSales"),
          newListings:    extractSeries(stanRows, "newListings"),
          listSale:       extractSeries(stanRows, "listSaleRatio"),
          priceDrop:       extractSeries(stanRows, "priceDrop"),
          soldAboveList:   extractSeries(stanRows, "soldAboveList"),
          medianListPrice: extractSeries(stanRows, "medianListPrice"),
        },
        sanJoaquin: {
          medianPrice:     extractSeries(sjRows, "medianPrice"),
          activeInv:       extractSeries(sjRows, "activeInv"),
          monthsSupply:    extractSeries(sjRows, "monthsSupply"),
          dom:             extractSeries(sjRows, "dom"),
          closedSales:     extractSeries(sjRows, "closedSales"),
          pendingSales:    extractSeries(sjRows, "pendingSales"),
          newListings:     extractSeries(sjRows, "newListings"),
          listSale:        extractSeries(sjRows, "listSaleRatio"),
          priceDrop:       extractSeries(sjRows, "priceDrop"),
          soldAboveList:   extractSeries(sjRows, "soldAboveList"),
          medianListPrice: extractSeries(sjRows, "medianListPrice"),
        },
        lastUpdated: new Date().toISOString(),
        source: "Redfin Data Center — county_market_tracker (All Residential)",
      };
    } catch (err) {
      console.error("[market] Redfin fetch failed:", err);
      return {
        months: [] as string[],
        stanislaus: { medianPrice:[] as number[], activeInv:[] as number[], monthsSupply:[] as number[], dom:[] as number[], closedSales:[] as number[], pendingSales:[] as number[], newListings:[] as number[], listSale:[] as number[], priceDrop:[] as number[], soldAboveList:[] as number[], medianListPrice:[] as number[] },
        sanJoaquin:  { medianPrice:[] as number[], activeInv:[] as number[], monthsSupply:[] as number[], dom:[] as number[], closedSales:[] as number[], pendingSales:[] as number[], newListings:[] as number[], listSale:[] as number[], priceDrop:[] as number[], soldAboveList:[] as number[], medianListPrice:[] as number[] },
        lastUpdated: null as string | null,
        source: null as string | null,
      };
    }
  }),
});
