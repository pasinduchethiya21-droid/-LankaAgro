# CeylonCrops

A React + Node.js agricultural information website for Sri Lanka. One npm project runs both halves on one port.

## Run in VS Code

1. Install Node.js 24 LTS with npm. Extract the ZIP first.
2. Select File → Open Folder and choose CeylonCrops, which contains package.json.
3. Open Terminal → New Terminal. In Windows use Command Prompt if PowerShell blocks npm scripts.
4. Run `npm ci` once with internet access, then `npm run dev`.
5. Open http://localhost:5000 and leave the terminal running. Ctrl+C stops it.

No account, database or credentials are required. To use another port in Windows Command Prompt run `set PORT=5050` before starting. Do not double-click index.html.

## Source guide

| Path | Purpose |
|---|---|
| frontend/index.html | Vite entry document |
| frontend/src/main.jsx | React navigation, fetch state, overview, charts and directory views |
| frontend/src/Carousel.jsx | Dashboard slides, controls and landscape illustration |
| frontend/src/Table.jsx | Search, filter, sort, pagination and CSV export |
| frontend/src/Cultivation.jsx | Season calendar and crop directory |
| frontend/src/style.css | Responsive styling |
| backend/server.js | Express server, frontend and JSON routes |
| backend/api.js | DoA requests, pagination, cache and fallback |
| backend/data/*.json | Saved Department responses retrieved 25 December 2026 |
| backend/api.test.js | Offline response and pagination tests |
| package.json and package-lock.json | Commands and dependency versions |

## Data and verification

[Department public catalogue](https://www.apiweb.doa.gov.lk/api-access/public). The server uses https://data.doa.gov.lk/cropix/api/v1/ with these GET paths.

| Local | Remote | Saved rows |
|---|---|---:|
| /api/categories | crop-details/crop-categories | 6 |
| /api/crops | crop-details/crops?size=500 | 106 |
| /api/varieties | crop-details/crop-varieties/all-crop-varieties | 724 |
| /api/districts | admin-divisions/districts | 25 |
| /api/seasons | geo-data/agriculture-seasons/all-seasons | 80 |

Open /api/health to check the server. Each data route returns rows, source and date. Refresh data bypasses the ten-minute memory cache. Failed requests use the last successful response or the bundled API copy. Dates indicate retrieval, not when the Department updated the records. The charts count records, not hectares or production. Season records can overlap.

Switch languages in the toolbar or mobile menu. The selected language is saved locally. Search accepts source names and translated names. CSV exports use the active language. UI and crop names use a local dictionary in frontend/src/messages.json. Some Department descriptions and environmental fields are machine translated and need native-speaker review. Scientific names, botanical families, official identifiers, cultivar names and units are retained. New unmatched API text displays in the original language.

All pages are public. The cultivation page combines a year selector for Maha and Yala dates with counts grouped by crop and type. No personal records are collected. Only the theme preference is stored locally.

## Testing and deployment

Run `npm test` for the offline suite. For production run `npm run build` then `npm start`. For a Node web host, upload the extracted source through a Git repository, use Node 24, build command `npm ci && npm run build`, and start command `npm start`. The server uses the host's PORT. Check /api/health and the dashboard source labels after deployment. No deployment is included.

## Submission

Capture fresh screenshots after deploying. The homepage and mobile drawer are in frontend/src/Welcome.jsx, frontend/src/Portal.jsx and frontend/src/welcome.css. The generated landscape and service artwork are decorative. Homepage statistics use the project API.
