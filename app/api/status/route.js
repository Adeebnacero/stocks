import { savedPrices } from "../../../lib/store.js";

export const dynamic = "force-dynamic";

// A short health check: when prices last updated, what is missing, and each
// share's figures without the chart history.
export async function GET() {
  const p = await savedPrices();
  if (!p) return Response.json({ ok: false });
  return Response.json({
    ok: true,
    updated: p.updated,
    missing: p.missing,
    shares: Object.fromEntries(p.shares.map((s) => [s.code, [s.day, s.price, s.change, s.lo, s.hi, ...Object.values(s.past), s.series.length]])),
  });
}
