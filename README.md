# LankaAgro

A React + Node.js agricultural information website for Sri Lanka. One npm project runs both halves on one port.

## Run in VS Code

1. Install Node.js 24 LTS with npm. Extract the ZIP first.
2. Select File → Open Folder and choose LankaAgro, which contains package.json.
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

Use the screenshots in screenshots/ or capture your own after publishing. Submit your GitHub repository link and live site link alongside 2–3 screenshots or a short demo. Review the source and follow your course rules on original work. Deadline 14 January 2027.
The General page and toolbar are in frontend/src/Portal.jsx. Dashboard opens the carousel. Pick 2 or 3 of the screenshots for submission.
The General page includes a full-width animated carousel. Edit frontend/src/CropGallery.jsx for captions and frontend/src/gallery.css for presentation. Photos come from the Department of Agriculture WordPress media API. See backend/photos.js and /api/photos for the eleven selected media IDs and attribution links. Responses are cached for 24 hours with saved JPEG copies under backend/photos for outages. Check reuse terms before public distribution. Use the Theme selector to choose Light, Dark or Ocean. The choice is saved locally.

## Crop Explorer

Open Crop Varieties to browse the photo grid or choose Variety table. Click the photo or variety name to open the parent crop, for example /#crop/8 for Cowpea. The table still exports plain CSV. The API cropId joins each variety to its parent. Photos represent crops, not individual cultivars. The same source photo can appear on more than one record, including Sapida, Sapota and Yellow Sapota. Missing environmental fields stay unavailable.

The Express /api/crop-photo/:id route uses the Department's crop catalogue and keeps temporary image links on the server. For Paddy, Papaw and Ugurassa it uses verified Department media IDs via /api/photos/:id. Saved copies under backend/crops and backend/photos keep the gallery available during outages. Check photo usage rights before redistribution. The Dashboard compares varieties by crop type. Region compares historical crop records by province and district. The district pin is an illustrative map symbol.

## Regional crop records

The /api/region endpoint serves backend/data/region.json, a historical extract from the Sri Lanka Department of Census and Statistics, Statistical Abstract 2025. Sources are https://www.statistics.gov.lk/abstract2025/CHAP5/5.17.pdf (hectares) and https://www.statistics.gov.lk/abstract2025/CHAP5/5.21.pdf (metric tons). The UI joins district names to province names from /api/districts. The historical figures do not update on refresh. One row per season, district and highland crop. Of 850 possible combinations, only rows with a reported value in at least one measure count as records. Missing values are not zeros. Province totals sum available district values only. Separate Mahaweli reporting areas are excluded. This is a selected highland crop series, not a census of all crops or farms.
