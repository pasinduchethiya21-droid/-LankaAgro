import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const saved = JSON.parse(
  readFileSync(new URL("./data/photos.json", import.meta.url)),
);
const ids = [
  19614, 22534, 112621, 44509, 37272, 21451, 33001, 18233, 25090, 24741, 33048,
];
const endpoint =
  "https://doa.gov.lk/wp-json/wp/v2/media?per_page=20&include=" + ids.join(",");
let sources = { ...saved },
  expiry = 0,
  updating;
const cache = new Map(),
  pending = new Map();
async function refresh() {
  const result = await fetch(endpoint, { signal: AbortSignal.timeout(6000) });
  if (!result.ok) throw Error("Media catalogue unavailable");
  for (const item of await result.json()) {
    if (
      ids.includes(item.id) &&
      item.mime_type === "image/jpeg" &&
      /^https:\/\/doa\.gov\.lk\/wp-content\/uploads\//.test(item.source_url)
    )
      sources[item.id] = item.source_url;
  }
  expiry = Date.now() + 86400000;
}
async function photo(id) {
  if (Date.now() > expiry) {
    updating ??= refresh()
      .catch(() => {
        expiry = Date.now() + 600000;
      })
      .finally(() => {
        updating = null;
      });
    await updating;
  }
  const r = await fetch(sources[id], {
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok || !r.headers.get("content-type")?.startsWith("image/jpeg"))
    throw Error("Photo unavailable");
  const bytes = Buffer.from(await r.arrayBuffer());
  if (bytes[0] !== 255 || bytes[1] !== 216) throw Error("Invalid photo");
  return bytes;
}
export function mountPhotos(app) {
  app.get("/api/photos", (req, res) => res.json({ endpoint, sources }));
  app.get("/api/photos/:id", async (req, res) => {
    const id = req.params.id;
    if (!Object.hasOwn(saved, id)) return res.sendStatus(404);
    let hit = cache.get(id);
    if (!hit || hit.until < Date.now()) {
      if (!pending.has(id))
        pending.set(
          id,
          photo(id)
            .then((bytes) => ({ bytes, until: Date.now() + 86400000 }))
            .catch(() => ({ until: Date.now() + 600000 }))
            .finally(() => pending.delete(id)),
        );
      hit = await pending.get(id);
      cache.set(id, hit);
    }
    res.set("Cache-Control", "public, max-age=600");
    if (hit.bytes)
      return res
        .set("X-Photo-Source", "department")
        .type("jpg")
        .send(hit.bytes);
    res
      .set("X-Photo-Source", "saved")
      .sendFile(
        fileURLToPath(new URL("./photos/" + id + ".jpg", import.meta.url)),
      );
  });
}
