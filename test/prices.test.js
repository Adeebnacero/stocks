import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { fixUnits, parseChart, getPrices } from "../lib/prices.js";

const NOW = Math.floor(Date.now() / 1000);
// Weekday closes going back `days`, rising steadily to `last` cents.
export function chart({ days = 1850, last = 1100, currency = "ZAc", end = NOW } = {}) {
  const timestamp = [], close = [];
  for (let d = days; d >= 0; d--) {
    const t = end - d * 86400;
    if ([0, 6].includes(new Date(t * 1000).getUTCDay())) continue;
    timestamp.push(t);
    close.push(last * (1 - (d / days) * 0.5));
  }
  return { chart: { result: [{ meta: { currency }, timestamp, indicators: { quote: [{ close }] } }] } };
}

test("converts cents to rand and works out the past prices", () => {
  const s = parseChart("SSU", chart());
  assert.ok(Math.abs(s.price - 11) < 0.02);
  assert.ok(s.past.y5 > 5.4 && s.past.y5 < 5.7);
  assert.ok(s.past.w1 < s.price);
  assert.equal(s.hi, s.price);
});

test("leaves out periods from before the share was listed", () => {
  const s = parseChart("BOX", chart({ days: 500 }));
  assert.equal(s.past.y3, null);
  assert.equal(s.past.y5, null);
  assert.ok(s.past.y1 > 0);
});

test("repairs days quoted in the wrong unit", () => {
  assert.deepEqual(fixUnits([[1, 10], [2, 0.101], [3, 1020], [4, 10.3]]).map(([, v]) => Math.round(v * 10) / 10), [10, 10.1, 10.2, 10.3]);
});

test("skips empty days and rejects unknown currencies and short histories", () => {
  const c = chart();
  c.chart.result[0].indicators.quote[0].close.splice(-1, 1, null);
  assert.ok(parseChart("SSU", c).price > 10.9);
  assert.throws(() => parseChart("SSU", chart({ currency: "USD" })), /currency/);
  assert.throws(() => parseChart("SSU", chart({ days: 20 })), /only/);
  assert.throws(() => parseChart("SSU", { chart: { result: null } }), /no prices/);
});

test("reports a few missing shares but fails when many are missing", async (t) => {
  t.mock.method(console, "error", () => {});
  let bad = ["A"];
  t.mock.method(globalThis, "fetch", async (url) => bad.some((c) => url.includes(`/${c}.JO`)) ? new Response("", { status: 404 }) : Response.json(chart()));
  const codes = ["A", "B", "C", "D", "E", "F"];
  const r = await getPrices(codes);
  assert.deepEqual(r.missing, ["A"]);
  assert.deepEqual(r.shares.map((s) => s.code), ["B", "C", "D", "E", "F"]);
  bad = ["A", "B"];
  await assert.rejects(getPrices(codes), /Only 4 of 6/);
});

test("leaves out a share that stopped updating", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => Response.json(chart(url.includes("/B.JO") ? { end: NOW - 20 * 86400 } : {})));
  assert.deepEqual((await getPrices(["A", "B", "C", "D", "E"])).missing, ["B"]);
});

test("ranks shares by the published rules", () => {
  const module = { exports: {} };
  new Function("module", readFileSync(new URL("../public/picks.js", import.meta.url), "utf8"))(module);
  const P = module.exports;
  P.setPrices(createRequire(import.meta.url)("../lib/seed.json"));
  const names = (id, low) => P.picks(P.STREAMS.find((s) => s.id === id), low).map((s) => s.code);
  assert.deepEqual(names("quick", true), ["TKG", "ADH", "SDO", "OUT"]);
  assert.deepEqual(names("long", false), ["CPI", "DSY", "SBK", "BTI"]);
  assert.deepEqual(P.top3("w1").map((s) => s.code), ["SDO", "NPN", "TKG"]);
});

test("knows when the last weekday update was due", () => {
  const module = { exports: {} };
  new Function("module", readFileSync(new URL("../public/picks.js", import.meta.url), "utf8"))(module);
  const due = (iso) => new Date(module.exports.lastUpdateDue(Date.parse(iso))).toISOString().slice(0, 13);
  assert.equal(due("2026-12-23T17:30:00Z"), "2026-12-23T16");
  assert.equal(due("2026-12-23T16:30:00Z"), "2026-12-22T16");
  assert.equal(due("2026-12-23T08:00:00Z"), "2026-12-22T16");
  assert.equal(due("2026-12-27T20:00:00Z"), "2026-12-25T16");
  assert.equal(due("2026-12-28T09:00:00Z"), "2026-12-25T16");
});
