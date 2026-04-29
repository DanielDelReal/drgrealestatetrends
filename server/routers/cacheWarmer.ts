/**
 * cacheWarmer.ts
 * Pre-fetches and warms the in-memory caches for Redfin, ZHVI, and ZRI.
 * Called on server startup and via the /api/scheduled/warm-cache endpoint.
 */

import { fetchRedfinCountyData } from "./market";
import { fetchZhvi, fetchZri } from "./zillow";

export async function warmAllCaches(): Promise<{
  redfin: boolean;
  zhvi: boolean;
  zri: boolean;
  durationMs: number;
}> {
  const start = Date.now();
  const results = { redfin: false, zhvi: false, zri: false, durationMs: 0 };

  await Promise.allSettled([
    fetchRedfinCountyData()
      .then(() => { results.redfin = true; })
      .catch((err: unknown) => console.warn("[cacheWarmer] Redfin warm failed:", (err as Error)?.message)),

    fetchZhvi()
      .then(() => { results.zhvi = true; })
      .catch((err: unknown) => console.warn("[cacheWarmer] ZHVI warm failed:", (err as Error)?.message)),

    fetchZri()
      .then(() => { results.zri = true; })
      .catch((err: unknown) => console.warn("[cacheWarmer] ZRI warm failed:", (err as Error)?.message)),
  ]);

  results.durationMs = Date.now() - start;
  console.log(`[cacheWarmer] Done — redfin:${results.redfin} zhvi:${results.zhvi} zri:${results.zri} in ${results.durationMs}ms`);
  return results;
}
