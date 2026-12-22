import { loadPrices } from "../../../lib/store.js";
import seed from "../../../lib/seed.json";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function GET() {
  try {
    return Response.json(await loadPrices());
  } catch (e) {
    // Only reached when no update has ever worked on this deployment.
    console.error("no stored prices, using the starting copy:", e.message);
    return Response.json(seed);
  }
}
