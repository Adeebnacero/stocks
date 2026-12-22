import { CODES } from "./codes.js";

const DAY = 86400;
const BACK = { w1: 7, m1: 30, m3: 91, m6: 182, y1: 365, y3: 1095, y5: 1826 };
const round = (n) => Math.round(n * 100) / 100;

// Yahoo sometimes mixes rand and cents within one JSE history. Walk back from
// the newest price and rescale any point that is about 100 times out.
export function fixUnits(points) {
  const out = [...points];
  for (let i = out.length - 2; i >= 0; i--) {
    const ratio = out[i][1] / out[i + 1][1];
    if (ratio > 30) out[i] = [out[i][0], out[i][1] / 100];
    else if (ratio < 1 / 30) out[i] = [out[i][0], out[i][1] * 100];
  }
  return out;
}

// Daily points for the last six months, then one a week.
export function thin(points) {
  const last = points.at(-1)[0];
  const old = points.filter(([d]) => d < last - BACK.m6);
  const weekly = old.filter((_, i) => i % 5 === 0);
  return [...weekly, ...points.filter(([d]) => d >= last - BACK.m6)];
}

export function parseChart(code, body) {
  const result = body?.chart?.result?.[0];
  const times = result?.timestamp;
  const closes = result?.indicators?.quote?.[0]?.close;
  if (!times || !closes) throw new Error(`${code}: no prices in the response`);
  const currency = result.meta?.currency;
  if (currency !== "ZAc" && currency !== "ZAR") throw new Error(`${code}: unexpected currency ${currency}`);
  const scale = currency === "ZAc" ? 100 : 1;

  // One point per trading day in South African time (UTC+2); a later point replaces an earlier one.
  const byDay = new Map();
  times.forEach((t, i) => {
    const v = closes[i];
    if (Number.isFinite(v) && v > 0) byDay.set(Math.floor((t + 7200) / DAY), v / scale);
  });
  const points = fixUnits([...byDay].sort((a, b) => a[0] - b[0]));
  if (points.length < 30) throw new Error(`${code}: only ${points.length} prices`);

  const [day, price] = points.at(-1);
  const past = {};
  for (const [key, days] of Object.entries(BACK)) {
    const target = day - days;
    const at = points.findLast(([d]) => d <= target);
    // No price within ten days of the date means the share was not trading then.
    past[key] = at && target - at[0] <= 10 ? round(at[1]) : null;
  }
  const year = points.filter(([d]) => d >= day - 365).map(([, v]) => v);
  const from = day - BACK.y5 - 10;
  return {
    code,
    price: round(price),
    day,
    change: round((price / points.at(-2)[1] - 1) * 100),
    lo: round(Math.min(...year)),
    hi: round(Math.max(...year)),
    past,
    series: thin(points.filter(([d]) => d >= from)).map(([d, v]) => [d, round(v)]),
  };
}

async function fetchShare(code, now) {
  const base = process.env.PRICE_BASE_URL || "https://query1.finance.yahoo.com";
  const from = now - (BACK.y5 + 20) * DAY;
  const url = `${base}/v8/finance/chart/${code}.JO?period1=${from}&period2=${now}&interval=1d`;
  let error;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 1000 * attempt));
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; jse-picks)" },
        signal: AbortSignal.timeout(10000),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`${code}: HTTP ${res.status}`);
      return parseChart(code, await res.json());
    } catch (e) {
      error = e;
    }
  }
  throw error;
}

export async function getPrices(codes = CODES) {
  const now = Math.floor(Date.now() / 1000);
  const shares = [];
  const missing = [];
  // Four at a time, to stay polite to a free service.
  const queue = [...codes];
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const code = queue.shift();
      try {
        shares.push(await fetchShare(code, now));
      } catch (e) {
        console.error("price update:", e.message);
        missing.push(code);
      }
    }
  }));
  // A half-empty board would change the rankings, so treat it as a failed run.
  if (shares.length < codes.length * 0.8) {
    throw new Error(`Only ${shares.length} of ${codes.length} shares had prices`);
  }
  // A share that has stopped updating should not be ranked against fresh ones.
  const newest = Math.max(...shares.map((s) => s.day));
  const fresh = shares.filter((s) => newest - s.day <= 7);
  missing.push(...shares.filter((s) => newest - s.day > 7).map((s) => s.code));
  fresh.sort((a, b) => codes.indexOf(a.code) - codes.indexOf(b.code));
  return { updated: new Date().toISOString(), source: "yahoo", daily: true, missing, shares: fresh };
}
