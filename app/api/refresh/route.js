import { savedPrices, updatePrices } from "../../../lib/store.js";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const HOUR = 3600e3;

// Called by the Vercel cron job after the JSE closes, and by the page when it
// sees that an update is overdue. It takes no input and does nothing if prices
// are under an hour old, so it needs no password.
export async function GET(request) {
  const by = request.headers.get("x-vercel-cron-schedule") ? "schedule" : "page";
  const saved = await savedPrices();
  if (saved && Date.now() - Date.parse(saved.updated) < HOUR) {
    console.log(`refresh by ${by}: skipped, prices are from ${saved.updated}`);
    return Response.json({ ok: true, updated: saved.updated });
  }
  try {
    const { updated, missing } = await updatePrices();
    console.log(`refresh by ${by}: updated at ${updated}, missing ${missing.length}, before that ${saved?.updated ?? "nothing"}`);
    return Response.json({ ok: true, updated });
  } catch (e) {
    console.error(`refresh by ${by}: failed, keeping prices from ${saved?.updated ?? "nothing"}: ${e.message}`);
    return Response.json({ ok: false, updated: saved?.updated ?? null }, { status: 502 });
  }
}
