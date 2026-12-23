import { building, loadPrices } from "../../../lib/store.js";

export const dynamic = "force-static";
export const revalidate = 43200;
export const maxDuration = 120;

// A short health check: when prices last updated, what is missing, and each
// share's figures without the chart history.
export async function GET() {
  try {
    const p = await loadPrices();
    return Response.json({
      ok: true,
      updated: p.updated,
      missing: p.missing,
      shares: Object.fromEntries(p.shares.map((s) => [s.code, [s.day, s.price, s.change, s.lo, s.hi, ...Object.values(s.past), s.series.length]])),
    });
  } catch (e) {
    if (!building()) throw e;
    return Response.json({ ok: false });
  }
}
