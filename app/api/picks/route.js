import { savedPrices, updatePrices } from "../../../lib/store.js";
import seed from "../../../lib/seed.json";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function GET() {
  try {
    return Response.json((await savedPrices()) ?? (await updatePrices()));
  } catch (e) {
    // Only reached when nothing is saved and the price service is down.
    console.error("no saved prices, using the starting copy:", e.message);
    return Response.json(seed);
  }
}
