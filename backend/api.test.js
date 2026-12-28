import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { remote } from "./api.js";

for (const [name, n] of Object.entries({
  categories: 6,
  crops: 106,
  varieties: 724,
  seasons: 80,
  districts: 25,
})) {
  test(name + " saved response", async () => {
    const raw = await readFile(
      new URL("./data/" + name + ".json", import.meta.url),
      "utf8",
    );
    assert.equal((await remote(name, async () => new Response(raw))).length, n);
  });
}
test("collects district pages", async () => {
  const rows = await remote("districts", async (url) => {
    const number = Number(url.searchParams.get("page"));
    return Response.json({
      payloadDto: [number],
      number,
      totalPages: 3,
      totalElements: 3,
    });
  });
  assert.deepEqual(rows, [0, 1, 2]);
});
test("rejects upstream failure", async () => {
  await assert.rejects(
    remote("categories", async () => new Response(null, { status: 503 })),
  );
});

test('All saved varieties match a crop and every crop has an image', async()=>{
 const load=async file=>JSON.parse(await readFile(new URL('./data/'+file+'.json',import.meta.url),'utf8')).payloadDto
 const crops=await load('crops')
 const keys=new Set(crops.map(c=>c.cropId))
 for(const v of await load('varieties'))assert.ok(keys.has(v.cropId))
 for(const c of crops){
 const media={1:112621,80:24741,104:33048}[c.id]
 const file=media?'photos/'+media+'.jpg':'crops/'+c.id
 assert.ok((await readFile(new URL('./'+file,import.meta.url))).length>100)
 assert.ok(!c.presignedUrl)
 }
})

test('Region covers all districts and seasons with unique crop rows', async()=>{
 const load=async name=>JSON.parse(await readFile(new URL('./data/'+name+'.json',import.meta.url),'utf8'))
 const data=await load('region')
 const districts=(await load('districts')).payloadDto
 assert.equal(new Set(data.map(r=>[r.district,r.crop,r.season].join('|'))).size,850)
 assert.equal(new Set(districts.map(d=>d.provinceDTO.name)).size,9)
 for(const d of districts){
 for(const season of ['Maha 2023/24','Yala 2024']){
 const rows=data.filter(x=>x.district===d.name&&x.season===season)
 assert.equal(rows.length,17)
 assert.ok(rows.some(r=>r.tonnes>0))
 }}
 const maize=data.filter(r=>r.district==='Badulla'&&r.season==='Yala 2024'&&r.crop==='Maize')[0]
 assert.equal(maize.tonnes,9025)
 assert.equal(maize.area,2325.9)
})
