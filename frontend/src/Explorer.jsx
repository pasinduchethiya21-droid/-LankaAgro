/** @jsx h */
/** @jsxFrag React.Fragment */
import { h, translate } from "./locale";
import React, { useState, useEffect } from "react";
import Table from "./Table";
import "./explorer.css";

export function Picture({ crop }) {
  const [failed, set] = useState(false);
  return failed ? (
    <span>Photo unavailable</span>
  ) : (
    <img
      loading="lazy"
      src={"/api/crop-photo/" + crop.id}
      alt={crop.description}
      onError={() => set(true)}
    />
  );
}
function Profile({ crop, rows }) {
  const sub = crop.cropSubCategoryDTO;
  const facts = [
    ["Optimum temperature", crop.optimumTemperature],
    ["Annual rainfall", crop.annualRainfall],
    ["Altitude", crop.altitude],
    ["Soil type", crop.soilTypeDTO?.description],
  ];
  const list = rows
    .filter((x) => x.cropId === crop.cropId)
    .map((r) => ({
      Variety: r.cropVariety,
      Type: r.cropType,
      Description: r.description,
    }));
  return (
    <>
      <article className="profile">
        <Picture crop={crop} />
        <div>
          <span className="tag">
            {sub?.cropCategoryDTO?.description || "Unclassified"}
          </span>{" "}
          <span className="tag">{crop.cropType || "Unclassified"}</span>
          <p>{crop.cropId}</p>
          <h2>{crop.description}</h2>
          <em>{crop.scientificName || "Scientific name unavailable"}</em>
          <div className="taxonomy">
            <div>
              Botanical family<b>{crop.family || "Not available"}</b>
            </div>
            <div>
              Subcategory<b>{sub?.description || "Not available"}</b>
            </div>
          </div>
          <small>Department of Agriculture, Sri Lanka</small>
        </div>
      </article>
      <h2>Environmental conditions</h2>
      <div className="facts">
        {facts.map(([k, v], i) => (
          <article key={k}>
            <span aria-hidden="true">{["☀", "☂", "△", "▤"][i]}</span>
            {k}
            <b>{v || "Not available"}</b>
          </article>
        ))}
      </div>
      <h2>Varieties · {list.length}</h2>
      {list.length ? (
        <Table rows={list} columns={["Variety", "Type", "Description"]} />
      ) : (
        <p>No varieties listed.</p>
      )}
    </>
  );
}
export default function Explorer({ crops, rows, search }) {
  const [mode, change] = useState("cards");
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const sync = () => setHash(location.hash);
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const selected = crops.find((c) => hash === "#crop/" + c.id);
  const category = (c) =>
    c.cropSubCategoryDTO?.cropCategoryDTO?.description || "Unclassified";
  const matches = crops.filter(
    (c) =>
      (!type || category(c) === type) &&
      [
        c.description,
        c.scientificName,
        c.cropId,
        c.family,
        ...rows.filter((r) => r.cropId === c.cropId).map((r) => r.cropVariety),
      ]
        .flatMap((x) => [x, translate(x)])
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const list = rows.map((r) => ({
    Variety: r.cropVariety,
    Type: r.cropType,
    Crop: r.cropName,
    Description: r.description,
    profile: crops.find((c) => c.cropId === r.cropId),
  }));
  return (
    <>
      {selected && (
        <>
          <p>
            <a href="#varieties">← Back to Crop Explorer</a>
          </p>
          <Profile key={selected.id} crop={selected} rows={rows} />
        </>
      )}
      <div hidden={!!selected}>
        <div className="tools">
          <button
            className={mode === "cards" ? "primary" : ""}
            onClick={() => change("cards")}
          >
            Crop Explorer · {crops.length}
          </button>
          <button
            className={mode === "list" ? "primary" : ""}
            onClick={() => change("list")}
          >
            Variety table · {rows.length}
          </button>
        </div>
        <div hidden={mode !== "list"}>
          <p>
            Photos identify the parent crop. Select a crop to see its profile.
          </p>
          <Table
            rows={list}
            columns={["Variety", "Type", "Crop", "Description"]}
            search={search}
            photo={(c) => <Picture key={c.id} crop={c} />}
          />
        </div>
        {mode === "cards" && (
          <>
            <div className="tools">
              <input
                type="search"
                placeholder="Search crops, varieties or scientific names"
                aria-label="Search crops"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <select
                aria-label="Crop category"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="">All categories</option>
                {[...new Set(crops.map(category))].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>
            {!matches.length && <p>No matching crops.</p>}
            <div className="plants">
              {matches.map((c) => (
                <a href={"#crop/" + c.id} key={c.id}>
                  <article>
                    <Picture crop={c} />
                    <small>
                      {category(c)} · {c.cropId}
                    </small>
                    <h3>{c.description} ↗</h3>
                    <em>{c.scientificName}</em>
                  </article>
                </a>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
