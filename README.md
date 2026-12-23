# JSE picks

A one-page board of 32 JSE shares, sorted into quick wins (3 to 6 months), short term (1 year) and longer term (1 to 5 years), with low-cost and higher-cost groups in each.

- `public/` is the page. `public/picks.js` holds the share names, notes and ranking rules.
- `lib/prices.js` gets daily prices from Yahoo Finance. `lib/codes.js` lists the shares.
- `/api/picks` serves the stored prices. `/api/refresh` updates them, and Vercel calls it on weekdays between 18:00 and 19:00 South African time (`vercel.json`). If that run is missed, the page asks for the update when someone opens it.
- `/api/status` is a short health check of the latest update.
- If an update fails, the last good prices stay up. `lib/seed.json` is the starting copy, used until the first update works.

To add a share, add its JSE code to `lib/codes.js` and its name and sector to `INFO` in `public/picks.js`.

Run it with `npm install` and `npm run dev`. Test it with `npm test`.

Yahoo Finance has no official public API and its data is for personal use. The lists rank past price moves and are not financial advice.
