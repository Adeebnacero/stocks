import { after } from "next/server";
import { revalidateTag } from "next/cache";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const HOUR = 3600e3;

// Called by the Vercel cron job after the JSE closes. It takes no input and does
// nothing if prices are under an hour old, so it needs no password.
export async function GET(request) {
  const picks = new URL("/api/picks", request.url);
  const current = await fetch(picks, { cache: "no-store" }).then((r) => r.json()).catch(() => null);
  if (current?.source === "yahoo" && Date.now() - Date.parse(current.updated) < HOUR) {
    return Response.json({ ok: true, skipped: "prices are under an hour old" });
  }
  // "max" marks the prices stale but keeps serving them until new ones are ready.
  revalidateTag("prices", "max");
  // Stale prices are only replaced when someone asks for them, so ask now.
  after(() => fetch(picks, { cache: "no-store" }));
  return Response.json({ ok: true });
}
