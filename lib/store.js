import { unstable_cache } from "next/cache";
import { getPrices } from "./prices.js";

// Shared by the static routes, so one update feeds both. /api/refresh marks it stale.
export const loadPrices = unstable_cache(() => getPrices(), ["prices"], { tags: ["prices"], revalidate: 43200 });

export const building = () => process.env.NEXT_PHASE === "phase-production-build";
