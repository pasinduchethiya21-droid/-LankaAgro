import region from "./data/region.json" with {type:"json"};
import { cropPhoto } from "./cropPhotos.js";
import { mountPhotos } from "./photos.js";
import express from "express";
import { routes, dataset } from "./api.js";
const app = express();
mountPhotos(app);
app.get("/api/region",(_,res)=>res.json({rows:region,source:"DCS Statistical Abstract 2025"}));
app.get("/api/crop-photo/:id", cropPhoto);
app.get("/api/health", (_, res) => res.json({ ok: true }));
app.get("/api/:name", async (req, res) => {
  const { name } = req.params;
  if (!Object.hasOwn(routes, name)) return res.sendStatus(404);
  try {
    const result = await dataset(name, req.query.refresh === "1");
    res.json(
      name === "crops"
        ? {
            ...result,
            rows: result.rows.map(({ presignedUrl, ...fields }) => fields),
          }
        : result,
    );
  } catch {
    res.status(503).json({ error: "Data unavailable" });
  }
});
if (process.argv.includes("--dev")) {
  const { createServer } = await import("vite");
  const vite = await createServer({
    root: "frontend",
    server: { middlewareMode: true },
  });
  app.use(vite.middlewares);
} else app.use(express.static("frontend/dist"));
const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log("LankaAgro at http://localhost:" + port));
