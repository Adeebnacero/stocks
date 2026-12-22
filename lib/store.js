import { unstable_cache } from "next/cache";
import { getPrices } from "./prices.js";

// One stored copy for everyone. It goes stale after 12 hours or when
// /api/refresh runs. If the next update fails, the last good copy stays.
export const loadPrices = unstable_cache(() => getPrices(), ["prices"], { tags: ["prices"], revalidate: 43200 });
