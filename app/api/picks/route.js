import { building, loadPrices } from "../../../lib/store.js";
import seed from "../../../lib/seed.json";

// Served as a stored page. If an update throws, Next.js keeps serving the last
// good copy, so a bad run never empties the board.
export const dynamic = "force-static";
export const revalidate = 43200;
export const maxDuration = 120;

export async function GET() {
  try {
    return Response.json(await loadPrices());
  } catch (e) {
    // A build must not fail because the price service is down.
    if (!building()) throw e;
    console.error("no prices during build, using the starting copy:", e.message);
    return Response.json(seed);
  }
}
