import app from "./app.js";
import express from "express";
if (process.argv.includes("--dev")) {
  const { createServer } = await import("vite");
  const vite = await createServer({
    root: "frontend",
    server: { middlewareMode: true },
  });
  app.use(vite.middlewares);
} else app.use(express.static("frontend/dist"));
const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log("CeylonCrops at http://localhost:" + port));
