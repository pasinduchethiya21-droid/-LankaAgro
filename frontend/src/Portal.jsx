/** @jsx h */
/** @jsxFrag React.Fragment */
import Welcome from "./Welcome";
import { h, languageNames } from "./locale";
import Feature from "./Feature";
import React, { useState, useEffect } from "react";
function Clock({ lang }) {
  const [now, set] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => set(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const timeZone = "Asia/Colombo";
  return (
    <div className="clock">
      <b>{now.toLocaleTimeString("en-GB", { timeZone })}</b>
      {now.toLocaleDateString("en-GB", {
        timeZone,
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })}{" "}
      · Colombo
    </div>
  );
}
export function Top({ data, tab, t, lang, setLang, languages, keys, load, busy }) {
  const [open, setOpen] = useState(false);
  const toggle = React.useRef(null);
  const container = React.useRef(null);
  useEffect(() => {
    if (!open) return;
    const panel=container.current;
    const others=[...panel.parentElement.children].filter(el=>el!==panel && !el.classList.contains("veil") && !el.inert);
    others.forEach(el=>el.inert=true);
    toggle.current.focus();
    const close = () => setOpen(false);
    const outside = (e) => {
      if (!container.current?.contains(e.target)) close();
    };
    const escape = (e) => {
      if (e.key === "Escape") {
        close();
        toggle.current?.focus();
      }
    };
    const wide = matchMedia("(min-width: 961px)");
    wide.addEventListener("change", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("hashchange", close);
    return () => {
      others.forEach(el=>el.inert=false);
      wide.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("hashchange", close);
    };
  }, [open]);
  const [theme, setTheme] = useState(
    () => localStorage.getItem("la-mode") || "light",
  );
  useEffect(() => {
    document.body.classList.toggle("ocean", theme === "ocean");
    document.body.classList.toggle("dark", theme === "dark");
    localStorage.setItem("la-mode", theme);
  }, [theme]);
  const general = ["General", "සාමාන්‍ය", "பொது"][
    Object.keys(languages).indexOf(lang)
  ];
  return (
    <>
      {open && <div className="veil" aria-hidden="true" onClick={()=>setOpen(false)}/>}
      <div
        ref={container}
        className={"siteTop" + (open ? " expanded" : "") + (tab==="general"?" harvestNav":"")}
        role={open?"dialog":undefined}
        aria-modal={open||undefined}
        aria-label={open?"Main navigation":undefined}
        onClick={(e) => {
          if (e.target.closest("a")) setOpen(false);
        }}
      >
        <header>
          <div>
            <a className="brand" href="#general">
              <span><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 22h16M12 22Q12 14 8 12M12 19Q11 10 16 7M11 14Q3 15 2 8Q10 6 11 14M14 10Q13 2 21 2Q22 10 14 10Z"/></svg></span>
              <div>
                LankaAgro<small>Agricultural information</small>
              </div>
            </a>
            <button
              type="button"
              className="menuToggle"
              ref={toggle}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mainNav dashboardLink siteOptions"
              onClick={() => setOpen((value) => !value)}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d={open ? "M5 5L19 19M19 5L5 19" : "M3 5H21M3 12H21M3 19H21"}
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <nav id="mainNav" aria-label="Main navigation">
              {["general", ...keys.slice(1)].map((k, i) => (
                <a
                  key={k}
                  href={"#" + k}
                  aria-current={tab === k ? "page" : undefined}
                >
                  {i ? t[i] : general}
                </a>
              ))}
            </nav>
            <a id="dashboardLink" className="dash" href="#home">
              {t[0]} ↗
            </a>
          </div>
        </header>
        <div id="siteOptions" className="utility">
          {Object.keys(languages).map((l) => (
            <button
              key={l}
              aria-pressed={lang === l}
              onClick={() => setLang(l)}
            >
              {l}
            </button>
          ))}
          <span className="spacer" />
          <select
            aria-label="Theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="ocean">Ocean</option>
          </select>
          {document.fullscreenEnabled && (
            <button
              aria-label="Toggle fullscreen"
              onClick={() =>
                document.fullscreenElement
                  ? document.exitFullscreen()
                  : document.documentElement.requestFullscreen()
              }
            >
              ⛶
            </button>
          )}
          <Clock lang={lang} />
          <a className="action" href="#cultivation">
            {t[1]} ↗
          </a>
        </div>
      </div>
      {tab === "general" && <Welcome lang={lang} data={data} t={t} />}
      <div className="strip">
        <b>Data centre</b>
        <span role="status">
          {busy
            ? "Loading Department records…"
            : "Department of Agriculture, Sri Lanka · Five Department datasets + DCS regional statistics"}
        </span>
        <button disabled={busy} onClick={() => load(true)}>
          ↻ {t[6]}
        </button>
      </div>
    </>
  );
}
const servicePhotos = {
  seasons: "/services/seasons.webp",
  region: "/services/region.webp",
  home: "/services/dashboard.webp",
};

function ServicePhoto({kind, data}) {
  const [failed, setFailed] = useState(false);
  if (failed) return <Feature kind={kind} data={data} />;
  return <img alt="" loading="lazy" decoding="async" src={servicePhotos[kind]}
    onError={() => setFailed(true)} />;
}

export function General({ data, t, busy }) {
  const cards = [
    [
      "🌾",
      2,
      "varieties",
      "Explore crop names, types and variety descriptions.",
    ],
    ["🗓️", 4, "seasons", "Check season names, start dates and end dates."],
    [
      "📍",
      3,
      "region",
      "Explore crop area and production by province and district.",
    ],
    [
      "🌱",
      1,
      "cultivation",
      "Explore season dates and compare variety counts by crop.",
    ],
    [
      "📊",
      0,
      "home",
      "Compare variety counts by crop type and explore national totals.",
    ],
  ];
  return (
    <section className="services">
      {cards.map(([icon, i, k, desc], index) => {
        const item =
          k === "region" ? null : data[k === "home" ? "categories" : k];
        return (
          <a key={k} href={"#" + k}>
            <div className="field" style={{aspectRatio:"2 / 1",width:"100%",height:"auto"}}>
              {k === "varieties" || k === "cultivation" ? (
                <img
                  loading="lazy"
                  alt=""
                  src={"/api/photos/" + (k === "varieties" ? 25090 : 37272)}
                />
              ) : (
                <ServicePhoto kind={k} data={data} />
              )}
            </div>
            <h2>{t[i]}</h2>
            <div className="detail">
              <b>
                ● {" "}
                {item
                  ? item.rows.length + " records · " + item.source
                  : k === "region"
                    ? "9 provinces · 25 districts"
                    : k === "cultivation"
                      ? "Crop directory"
                      : busy
                        ? "Loading…"
                        : "Unavailable"}
              </b>
              <p>{desc}</p>
              <strong>Open →</strong>
            </div>
          </a>
        );
      })}
    </section>
  );
}
