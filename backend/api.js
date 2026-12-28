import { readFile } from "node:fs/promises";

export const routes = {
  crops: "crop-details/crops",
  categories: "crop-details/crop-categories",
  varieties: "crop-details/crop-varieties/all-crop-varieties",
  districts: "admin-divisions/districts",
  seasons: "geo-data/agriculture-seasons/all-seasons",
};
const cache = new Map();
const pending = new Map();

export async function remote(name, request = fetch) {
  const url = new URL(routes[name], "https://data.doa.gov.lk/cropix/api/v1/");
  if (name === "crops") url.searchParams.set("size", "500");
  const signal = AbortSignal.timeout(12000);
  const rows = [];
  for (let page = 0; page < 100; page++) {
    if (page) url.searchParams.set("page", page);
    const res = await request(url, {
      signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw Error("HTTP " + res.status);
    const body = await res.json();
    if (
      !Array.isArray(body.payloadDto) ||
      !body.payloadDto.length ||
      (body.number != null && body.number !== page)
    )
      throw Error("Unexpected response");
    rows.push(...body.payloadDto);
    if (page + 1 >= (body.totalPages ?? 1)) {
      if (body.totalElements > 0 && rows.length !== body.totalElements)
        throw Error("Incomplete data");
      return rows;
    }
  }
  throw Error("Too many pages");
}

async function load(name) {
  try {
    const value = {
      rows: await remote(name),
      source: "Department API",
      date: new Date().toISOString(),
    };
    cache.set(name, value);
    return value;
  } catch (error) {
    console.warn(name, error.message);
    if (cache.has(name))
      return { ...cache.get(name), source: "Last successful fetch" };
    const data = JSON.parse(
      await readFile(
        new URL("./data/" + name + ".json", import.meta.url),
        "utf8",
      ),
    );
    return {
      rows: data.payloadDto,
      source: "Saved API copy",
      date: name === "crops" ? "2026-12-28" : "2026-12-25",
    };
  }
}

export function dataset(name, refresh) {
  const hit = cache.get(name);
  if (!refresh && hit && Date.now() - Date.parse(hit.date) < 600000)
    return { ...hit, source: "Server cache" };
  if (!pending.has(name))
    pending.set(
      name,
      load(name).finally(() => pending.delete(name)),
    );
  return pending.get(name);
}
