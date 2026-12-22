import { after } from "next/server";
import { revalidateTag } from "next/cache";
import { loadPrices } from "../../../lib/store.js";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const HOUR = 3600e3;

// Called by the Vercel cron job after the JSE closes. It takes no input and does
// nothing if prices are under an hour old, so it needs no password.
export async function GET() {
  const current = await loadPrices().catch(() => null);
  if (!current) return Response.json({ ok: false }, { status: 502 });
  if (Date.now() - Date.parse(current.updated) < HOUR) {
    return Response.json({ ok: true, updated: current.updated });
  }
  // "max" marks the prices stale but keeps serving them until new ones are ready.
  revalidateTag("prices", "max");
  // Stale prices are only replaced when something asks for them, so ask now.
  after(() => loadPrices());
  return Response.json({ ok: true, updating: true });
}
