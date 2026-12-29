/** @jsx h */
/** @jsxFrag React.Fragment */
import Brand from "./Brand";
import { h, translate, configure, languageNames } from "./locale";
import Region from "./Region";
import Explorer from "./Explorer";
import CropGallery from "./CropGallery";
import { Top, General } from "./Portal";
import Carousel from "./Carousel";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import Table from "./Table";
import Cultivation from "./Cultivation";
import "./style.css";
import "./welcome.css";

const keys = ["home", "cultivation", "varieties", "region", "seasons"];
const languages = {
  English: [
    "Dashboard",
    "Cultivation",
    "Crop Varieties",
    "Region",
    "Seasons",
    "Search records",
    "Refresh data",
  ],
  සිංහල: [
    "පාලක පුවරුව",
    "වගාව",
    "බෝග ප්‍රභේද",
    "කලාප",
    "කන්න",
    "සොයන්න",
    "යාවත්කාලීන කරන්න",
  ],
  தமிழ்: [
    "முகப்புப் பலகை",
    "சாகுபடி",
    "பயிர் வகைகள்",
    "பிராந்தியம்",
    "பருவங்கள்",
    "தேடுக",
    "புதுப்பிக்கவும்",
  ],
};
const datasets = ["varieties", "districts", "seasons", "categories"];
const titles = [
  "Crop Varieties",
  "Districts",
  "Season records",
  "Crop categories",
];
function Bars({ rows, group, title }) {
  const counts = new Map();
  for (const row of rows) {
    const k = group(row) || "Unspecified";
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  const sorted = [...counts].sort((a, b) => b[1] - a[1]);
  return (
    <article>
      <h3>{title}</h3>
      {sorted.map(([k, n]) => (
        <div className="bar" key={k}>
          <span>{k}</span>
          <div>
            <i style={{ width: (n / sorted[0][1]) * 100 + "%" }} />
          </div>
          <b>{n}</b>
        </div>
      ))}
    </article>
  );
}
function App() {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem("language");
    return languageNames.includes(saved) ? saved : "English";
  });
  configure(lang);
  useEffect(() => {
    localStorage.setItem("language", lang);
    document.documentElement.lang = ["en", "si", "ta"][
      languageNames.indexOf(lang)
    ];
    document.title = lang === "English" ? "CeylonCrops | Sri Lanka Crop Varieties, Seasons and Regional Data" : "CeylonCrops · " + translate("Agricultural information");
  }, [lang]);
  const [data, setData] = useState({});
  const [busy, setBusy] = useState(true);
  const route = () =>
    location.hash === "#districts"
      ? "region"
      : location.hash.startsWith("#crop/")
        ? "varieties"
        : location.hash === "#categories-list"
          ? "home"
          : keys.includes(location.hash.slice(1))
            ? location.hash.slice(1)
            : "general";
  const [tab, setTab] = useState(route);
  const t = languages[lang];
  async function load(refresh = false) {
    setBusy(true);
    await Promise.all(
      [...datasets, "crops", "region"].map(async (k) => {
        try {
          const res = await fetch("/api/" + k + (refresh ? "?refresh=1" : ""));
          if (!res.ok) throw Error();
          const item = await res.json();
          setData((old) => ({ ...old, [k]: item }));
        } catch {
          setData((old) => ({ ...old, [k]: null }));
        }
      }),
    );
    setBusy(false);
  }
  useEffect(() => {
    load();
    const change = () => {
      setTab(route());
      if (location.hash !== "#categories-list") window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  function panel(k, render) {
    const item = data[k];
    return item ? (
      <>
        <small>
          {item.source} · {item.date.slice(0, 10)}
        </small>
        {render(item.rows)}
      </>
    ) : busy ? (
      <p role="status">Loading {k}…</p>
    ) : (
      <p role="alert">
        Couldn’t load {k}. <button onClick={() => load(true)}>Retry</button>
      </p>
    );
  }
  function page() {
    if (tab === "home")
      return (
        <>
          <Carousel t={t} lang={lang} />
          <section className="metrics">
            {datasets.map((k, i) => (
              <a
                href={
                  k === "districts"
                    ? "#region"
                    : k === "categories"
                      ? "#categories-list"
                      : "#" + k
                }
                key={k}
              >
                <span>{titles[i]} ↗</span>
                <strong>{data[k]?.rows.length ?? "—"}</strong>
                <small>
                  {data[k]?.source || (busy ? "Loading…" : "Unavailable")}
                </small>
              </a>
            ))}
          </section>
          <div className="pair">
            <article id="categories-list">
              <h3>Crop categories</h3>
              {panel("categories", (rows) =>
                rows.map((r) => (
                  <p className="line" key={r.id}>
                    <b>{r.categoryId}</b> {r.description}
                  </p>
                )),
              )}
            </article>
            {panelChart("varieties")}
          </div>
        </>
      );
    if (tab === "varieties")
      return panel("crops", (crops) =>
        panel("varieties", (rows) => (
          <Explorer crops={crops} rows={rows} search={t[5]} />
        )),
      );
    if (tab === "cultivation")
      return <Cultivation panel={panel} search={t[5]} />;
    if (tab === "region")
      return panel("districts", (districts) =>
        data.region ? (
          <Region districts={districts} records={data.region.rows} />
        ) : busy ? (
          <p>Loading regional data…</p>
        ) : (
          <button onClick={() => load(true)}>
            Unable to load records. Retry
          </button>
        ),
      );
    return panel(tab, (rows) => {
      const list = rows.map((r) => ({
        Season: r.seasonName,
        Year: r.year,
        Start: r.startDate?.slice(0, 10),
        End: r.endDate?.slice(0, 10),
      }));
      return (
        <Table
          key={tab}
          rows={list}
          columns={Object.keys(list[0])}
          search={t[5]}
        />
      );
    });
  }
  function panelChart(k) {
    const crops = k === "varieties";
    return (
      <section>
        {panel(k, (rows) => (
          <Bars
            rows={rows}
            group={(r) => (crops ? r.cropType : r.provinceDTO?.name)}
            title={
              crops ? "Variety records by crop type" : "Districts by province"
            }
          />
        ))}
      </section>
    );
  }
  return (
    <>
      <Top {...{ data, tab, t, lang, setLang, languages, keys, load, busy }} />
      {tab === "general" && <CropGallery lang={lang} t={t} />}
      <main>
        <div className="heading">
          <div>
            <h1>
              {tab === "general"
                ? ["General", "සාමාන්‍ය", "பொது"][
                    Object.keys(languages).indexOf(lang)
                  ]
                : t[keys.indexOf(tab)]}
            </h1>
            {tab === "general" && (
              <p>
                Explore agricultural data, seasonal calendars and cultivation
                tools
              </p>
            )}
          </div>
          {tab === "general" && <b>5 Services Available</b>}
        </div>
        {Object.values(data).some(
          (x) =>
            x?.source === "Saved API copy" ||
            x?.source === "Last successful fetch",
        ) && (
          <p className="notice">
            Some live requests failed. Check the source labels for saved
            records.
          </p>
        )}
        {tab === "general" ? (
          <>
            <General {...{ data, t, busy }} />
          </>
        ) : (
          page()
        )}
      </main>
      <footer>
        <div className="bottom">
          <div>
            <Brand href="#home" />
            <p>
              Agricultural information system
              <br />
              Sri Lanka
            </p>
          </div>
          <div>
            <b>Explore</b>
            {keys.slice(0, 3).map((k, i) => (
              <a key={k} href={"#" + k}>
                {t[i]}
              </a>
            ))}
          </div>
          <div>
            <b>Explore data</b>
            {keys.slice(3).map((k, i) => (
              <a key={k} href={"#" + k}>
                {t[i + 3]}
              </a>
            ))}
          </div>
          <div>
            <b>Resources</b>
            <a href="/api/photos" target="_blank" rel="noreferrer">
              Department photo sources ↗
            </a>
            <a href="https://www.apiweb.doa.gov.lk/">API documentation ↗</a>
            <a href="https://doa.gov.lk/">Department website ↗</a>
          </div>
        </div>
        <div className="credit">
          <span>Data source: Department of Agriculture, Sri Lanka</span>
          <span>
            © {new Date().getFullYear()} CeylonCrops · Independent project
          </span>
        </div>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
