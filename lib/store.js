import { getCache } from "@vercel/functions";
import { getPrices } from "./prices.js";

// One copy of the prices, shared by every address of the site and kept across
// deployments. It is only replaced after a successful update, so a failed
// update leaves the last good prices in place.
const KEY = "prices-v1";
const MONTH = 30 * 86400;

export async function savedPrices() {
  return (await getCache().get(KEY)) ?? null;
}

export async function updatePrices() {
  const prices = await getPrices();
  await getCache().set(KEY, prices, { ttl: MONTH });
  return prices;
}
