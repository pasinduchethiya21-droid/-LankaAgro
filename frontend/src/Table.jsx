/** @jsx h */
/** @jsxFrag React.Fragment */
import { h, translate } from "./locale";
import React, { useState } from "react";

function download(rows, columns) {
  const quote = (value) => {
    value = translate(value);
    let s = String(value ?? "");
    if (/^\s*[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  const content = [columns, ...rows.map((row) => columns.map((k) => row[k]))]
    .map((line) => line.map(quote).join(","))
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff", content], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "CeylonCrops.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export default function Table({
  rows,
  columns,
  actions,
  summary,
  photo,
  search = "Search records",
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState([columns[0], 1]);
  const field = columns[1];
  const options = [
    ...new Set(rows.map((r) => r[field]).filter(Boolean)),
  ].sort();
  const result = rows.filter(
    (r) =>
      (!filter || String(r[field]) === filter) &&
      columns.some((k) =>
        [r[k], translate(r[k])]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
  );
  const [key, dir] = sort;
  result.sort(
    (a, b) =>
      dir *
      String(a[key] ?? "").localeCompare(String(b[key] ?? ""), "en", {
        numeric: true,
      }),
  );
  const max = Math.max(0, Math.ceil(result.length / 12) - 1);
  const current = Math.min(page, max);
  return (
    <>
      <div className="tools">
        <input
          type="search"
          aria-label={search}
          placeholder={search}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(0);
          }}
        />
        <select
          aria-label={field}
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setPage(0);
          }}
        >
          <option value="">All · {field}</option>
          {options.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <button
          disabled={!result.length}
          onClick={() => download(result, columns)}
        >
          Export CSV ↓
        </button>
      </div>
      {summary && result.length > 0 && (
        <div className="districtSummary">{summary(result)}</div>
      )}
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {columns.map((k) => (
                <th key={k}>
                  <button
                    onClick={() => {
                      setSort([k, key === k ? -dir : 1]);
                      setPage(0);
                    }}
                  >
                    {k} {key === k ? (dir === 1 ? "↑" : "↓") : "↕"}
                  </button>
                </th>
              ))}
              {actions && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {result.slice(current * 12, current * 12 + 12).map((r, i) => (
              <tr key={i}>
                {columns.map((k) => (
                  <td key={k}>
                    {r.profile && k === "Crop" ? (
                      <a className="pic" href={"#crop/" + r.profile.id}>
                        {photo(r.profile)}
                        {r[k]}
                      </a>
                    ) : r.profile && k === "Variety" ? (
                      <a href={"#crop/" + r.profile.id}>{r[k]}</a>
                    ) : (
                      (r[k] ?? "—")
                    )}
                  </td>
                ))}
                {actions && <td>{actions(r)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!result.length && <p>No matching records.</p>}
      <div className="tools">
        <span>
          {result.length} {translate("records")} · {translate("Page")}{" "}
          {current + 1} / {max + 1}
        </span>
        <button disabled={!current} onClick={() => setPage(current - 1)}>
          Previous
        </button>
        <button disabled={current === max} onClick={() => setPage(current + 1)}>
          Next
        </button>
      </div>
    </>
  );
}
