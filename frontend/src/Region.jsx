/** @jsx h */
/** @jsxFrag React.Fragment */
import { h } from "./locale";
import React, { useState } from "react";
import Table from "./Table";
const unique = (xs) => [...new Set(xs)].sort();
function sum(rows, key) {
  const values = rows.map((r) => r[key]).filter((v) => v != null);
  return values.length
    ? Math.round(values.reduce((a, b) => a + b, 0) * 10) / 10
    : null;
}
function Picker({ label, value, options, set }) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => set(e.target.value)}>
        {options.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
}
export default function Region({ districts, records }) {
  const [season, setSeason] = useState("Yala 2024");
  const [province, setProvince] = useState("All provinces");
  const [district, setDistrict] = useState("All districts");
  const [crop, setCrop] = useState("All crops");
  const [measure, setMetric] = useState("Crop records");
  const provinces = Object.fromEntries(
    districts.map((d) => [d.name, d.provinceDTO.name]),
  );
  const local = Object.keys(provinces).filter(
    (d) => province === "All provinces" || provinces[d] === province,
  );
  const rows = records.filter(
    (r) =>
      r.season === season &&
      local.includes(r.district) &&
      (district === "All districts" || district === r.district) &&
      (crop === "All crops" || crop === r.crop) &&
      (r.area != null || r.tonnes != null),
  );
  const group =
    province === "All provinces"
      ? "Province"
      : district === "All districts"
        ? "District"
        : "Crop";
  const metric =
    group === "Crop" && measure === "Crop records" ? "Production (t)" : measure;
  const key = metric === "Production (t)" ? "tonnes" : "area";
  function totals(names, match) {
    return names
      .map((name) => ({
        name,
        value:
          metric === "Crop records"
            ? rows.filter((r) => match(r) === name).length
            : sum(
                rows.filter((r) => match(r) === name),
                key,
              ),
      }))
      .sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
  }
  const bars =
    group === "Province"
      ? totals(unique(Object.values(provinces)), (r) => provinces[r.district])
      : group === "District"
        ? totals(local, (r) => r.district)
        : totals(unique(rows.map((r) => r.crop)), (r) => r.crop);
  const max = Math.max(1, ...bars.map((r) => r.value || 0));
  function choose(p) {
    setProvince(p);
    setDistrict("All districts");
  }
  const format = (x) => (x == null ? "—" : x.toLocaleString("en-US"));
  const cols = ["Crop", "Province", "District", "Area (ha)", "Production (t)"];
  const facts = rows.map((r) => ({
    Crop: r.crop,
    Province: provinces[r.district],
    District: r.district,
    "Area (ha)": r.area,
    "Production (t)": r.tonnes,
  }));
  const summary = unique(rows.map((r) => r.crop)).map((c) => {
    const part = rows.filter((r) => r.crop === c);
    return {
      Crop: c,
      "Reporting districts": part.length,
      "Area (ha)": sum(part, "area"),
      "Production (t)": sum(part, "tonnes"),
    };
  });
  return (
    <section className="region">
      <h2>
        Highland crops · {district === "All districts" ? province : district}
      </h2>
      <p>
        Historical figures for 17 crops. Choose a province to compare its
        districts, then select a district for individual crops.
      </p>
      <div className="tools">
        <Picker
          label="Season"
          value={season}
          set={setSeason}
          options={unique(records.map((r) => r.season))}
        />
        <Picker
          label="Province"
          value={province}
          set={choose}
          options={["All provinces", ...unique(Object.values(provinces))]}
        />
        <Picker
          label="District"
          value={district}
          set={(d) => {
            setDistrict(d);
            if (province === "All provinces" && provinces[d])
              setProvince(provinces[d]);
          }}
          options={["All districts", ...local]}
        />
        <Picker
          label="Crop"
          value={crop}
          set={setCrop}
          options={["All crops", ...unique(records.map((r) => r.crop))]}
        />
        <button
          onClick={() => {
            choose("All provinces");
            setCrop("All crops");
          }}
        >
          Reset area & crop
        </button>
      </div>
      <div className="metrics">
        {[
          ["Crop records", rows.length],
          ["Crops reported", summary.length],
          ["Cultivated (ha)", sum(rows, "area")],
          ["Production (t)", sum(rows, "tonnes")],
        ].map(([k, v]) => (
          <article key={k}>
            {k}
            <strong>{format(v)}</strong>
          </article>
        ))}
      </div>
      <article>
        <div className="tools">
          <h3>
            {metric} · {group}
          </h3>
          <select
            aria-label="Chart measure"
            value={metric}
            onChange={(e) => setMetric(e.target.value)}
          >
            {group !== "Crop" && <option>Crop records</option>}
            <option>Production (t)</option>
            <option>Area (ha)</option>
          </select>
        </div>
        {bars.map((b) => (
          <button
            className="bar"
            key={b.name}
            onClick={() =>
              group === "Province"
                ? choose(b.name)
                : group === "District"
                  ? setDistrict(b.name)
                  : setCrop(b.name)
            }
          >
            <span>{b.name}</span>
            <div>
              <i style={{ width: ((b.value || 0) / max) * 100 + "%" }} />
            </div>
            <b>{format(b.value)}</b>
          </button>
        ))}
        {!rows.length && <p>No reported figures for this selection.</p>}
      </article>
      <p>
        One record represents one crop in one district for the selected season.
        Totals sum reported values only. A dash means unavailable. Yala 2024 has
        no area figures for ginger or turmeric.
      </p>
      <p>
        Source · Department of Census and Statistics, Statistical Abstract 2025
        ·{" "}
        <a href="https://www.statistics.gov.lk/abstract2025/CHAP5/5.17.pdf">
          Cultivated area
        </a>{" "}
        ·{" "}
        <a href="https://www.statistics.gov.lk/abstract2025/CHAP5/5.21.pdf">
          Production
        </a>
      </p>
      <div key={[season, province, district, crop].join("/")}>
        {district === "All districts" && summary.length > 0 && (
          <>
            <h2>{province} · Crop totals</h2>
            <Table rows={summary} columns={Object.keys(summary[0])} />
          </>
        )}
        <h2>District crop records</h2>
        <Table rows={facts} columns={cols} />
      </div>
    </section>
  );
}
