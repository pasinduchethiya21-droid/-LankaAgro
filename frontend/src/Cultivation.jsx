/** @jsx h */
/** @jsxFrag React.Fragment */
import { h } from "./locale";
import React, { useState } from "react";
import Table from "./Table";

export default function Cultivation({ panel, search }) {
  const [year, setYear] = useState(String(new Date().getFullYear()));
  return (
    <>
      <article>
        <h2>Cultivation calendar</h2>
        {panel("seasons", (rows) => {
          const seasons = rows
            .filter(
              (s) =>
                s.year &&
                s.startDate &&
                s.endDate &&
                /maha|yala/i.test(s.seasonName),
            )
            .sort((a, b) => b.startDate.localeCompare(a.startDate));
          const years = [...new Set(seasons.map((s) => String(s.year)))]
            .sort()
            .reverse();
          if (!years.length) return <p>No Maha or Yala dates available.</p>;
          const selected = years.includes(year) ? year : years[0];
          return (
            <>
              <div className="tools">
                <label>
                  Season year {" "}
                  <select
                    value={selected}
                    onChange={(e) => setYear(e.target.value)}
                  >
                    {years.map((y) => (
                      <option key={y}>{y}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="pair">
                {seasons
                  .filter((s) => String(s.year) === selected)
                  .map((s) => (
                    <article key={s.id}>
                      <h3>{s.seasonName}</h3>
                      {s.startDate.slice(0, 10)} – {s.endDate.slice(0, 10)}
                    </article>
                  ))}
              </div>
            </>
          );
        })}
      </article>
      <h2>Crop directory</h2>
      <p>
        Counts show registered variety records for each crop. The calendar above
        is independent of this list.
      </p>
      {panel("varieties", (rows) => {
        const groups = new Map();
        for (const r of rows) {
          const key = JSON.stringify([r.cropName, r.cropType]);
          if (!groups.has(key))
            groups.set(key, {
              Crop: r.cropName,
              Type: r.cropType,
              "Variety records": 0,
            });
          groups.get(key)["Variety records"]++;
        }
        return (
          <Table
            rows={[...groups.values()]}
            columns={["Crop", "Type", "Variety records"]}
            search={search}
          />
        );
      })}
    </>
  );
}
