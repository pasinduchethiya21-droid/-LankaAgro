import { readFile } from "node:fs/promises";
import { dataset } from "./api.js";
const cache = new Map(),
  pending = new Map();
function mime(b) {
  if (b[0] === 255 && b[1] === 216) return "image/jpeg";
  if (b.toString("ascii", 1, 4) === "PNG") return "image/png";
  if (b.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (b.toString("ascii", 0, 3) === "GIF") return "image/gif";
  throw Error("Unsupported image");
}
async function load(crop) {
  const id = crop.id;
  try {
    const url = new URL(crop.presignedUrl);
    const primary =
      url.origin === "https://s3-openshift-storage.apps.sovecloud1.akaza.lk" &&
      /^\/eagri-storage-bucket-[a-f0-9-]+\/crop-image\//.test(url.pathname) &&
      url.pathname.endsWith("/" + id);
    const legacy =
      url.origin === "https://eagri1.s3.ap-south-1.amazonaws.com" &&
      url.pathname === "/crop-image/" + id;
    if (!primary && !legacy) throw Error();
    const res = await fetch(url, {
      redirect: "error",
      signal: AbortSignal.timeout(5500),
    });
    if (!res.ok) throw Error();
    const bytes = Buffer.from(await res.arrayBuffer());
    return { bytes, type: mime(bytes), source: "Department" };
  } catch {
    const bytes = await readFile(new URL("./crops/" + id, import.meta.url));
    return { bytes, type: mime(bytes), source: "Saved" };
  }
}
export async function cropPhoto(req, res) {
  const { id } = req.params;
  if (!/^\d+$/.test(id)) return res.sendStatus(404);
  try {
    const crop = (await dataset("crops")).rows.find((r) => String(r.id) === id);
    if (!crop) return res.sendStatus(404);
    const media = { 1: 112621, 80: 24741, 104: 33048 };
    if (media[id]) return res.redirect("/api/photos/" + media[id]);
    let hit = cache.get(id);
    if (!hit || hit.until < Date.now()) {
      if (!pending.has(id))
        pending.set(
          id,
          load(crop).finally(() => pending.delete(id)),
        );
      hit = await pending.get(id);
      hit.until = Date.now() + 3600000;
      if (cache.size >= 32) cache.delete(cache.keys().next().value);
      cache.set(id, hit);
    }
    res
      .set("Cache-Control", "public, max-age=3600")
      .set("X-Photo-Source", hit.source)
      .type(hit.type)
      .send(hit.bytes);
  } catch {
    res.sendStatus(404);
  }
}
