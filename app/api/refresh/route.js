import { after } from "next/server";
import { revalidateTag } from "next/cache";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const HOUR = 3600e3;

// Called by the Vercel cron job after the JSE closes, and by the page when it
// sees that an update is overdue. It takes no input and does nothing if prices
// are under an hour old, so it needs no password.
export async function GET(request) {
  // Pass the visitor's cookie on, in case the site is behind Vercel sign-in.
  const init = { cache: "no-store", headers: { cookie: request.headers.get("cookie") ?? "" } };
  const get = (path) => fetch(new URL(path, request.url), init);
  const by = request.headers.get("x-vercel-cron-schedule") ? "schedule" : "page";

  const current = await get("/api/picks").then((r) => r.json()).catch(() => null);
  if (current?.source === "yahoo" && Date.now() - Date.parse(current.updated) < HOUR) {
    console.log(`refresh by ${by}: skipped, prices are from ${current.updated}`);
    return Response.json({ ok: true, updated: current.updated });
  }
  console.log(`refresh by ${by}: updating, prices were from ${current?.updated ?? "unknown"}`);
  // "max" marks the prices stale but keeps serving them until new ones are ready.
  revalidateTag("prices", "max");
  // Stale prices are only replaced when something asks for them, so ask now.
  after(async () => {
    await get("/api/picks");
    await get("/api/status");
  });
  return Response.json({ ok: true, updating: true });
}
