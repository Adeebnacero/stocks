import { unstable_cache } from "next/cache";
import { getPrices } from "../../../lib/prices.js";
import seed from "../../../lib/seed.json";

// The result is stored and served to everyone. It goes stale after 12 hours or
// when /api/refresh runs. If the next update fails, the last good result stays.
export const dynamic = "force-static";
export const revalidate = 43200;
export const maxDuration = 120;

const loadPrices = unstable_cache(() => getPrices(), ["prices"], { tags: ["prices"], revalidate: 43200 });

export async function GET() {
  try {
    return Response.json(await loadPrices());
  } catch (e) {
    // A build must not fail because the price service is down.
    if (process.env.NEXT_PHASE === "phase-production-build") {
      console.error("price update failed during build, using saved prices:", e.message);
      return Response.json(seed);
    }
    throw e;
  }
}
