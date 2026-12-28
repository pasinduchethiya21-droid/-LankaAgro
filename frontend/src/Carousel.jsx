/** @jsx h */
/** @jsxFrag React.Fragment */
import { h } from "./locale";
import Feature from "./Feature";
import React, { useState, useEffect } from "react";
const slides = [
  [
    "varieties",
    "Explore Sri Lanka’s crops",
    "Find a variety by name, crop or description.",
    2,
  ],
  [
    "region",
    "Discover each province",
    "Compare crop area and production by district.",
    3,
  ],
  [
    "seasons",
    "Follow the growing seasons",
    "Compare start and end dates across years.",
    4,
  ],
];
export default function Carousel({ t, lang }) {
  const [index, setIndex] = useState(0);
  const [play, setPlay] = useState(
    !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    if (!play) return;
    const timer = setInterval(
      () => setIndex((i) => (i + 1) % slides.length),
      7500,
    );
    return () => clearInterval(timer);
  }, [play]);
  const [path, title, description, n] = slides[index];
  function go(i) {
    setPlay(false);
    setIndex((i + slides.length) % slides.length);
  }
  return (
    <section
      className={"hero slide" + index}
      aria-label="Featured datasets"
      aria-roledescription="carousel"
    >
      {index === 1 ? (
        <div className="dashboardPhoto">
          <Feature kind="region" />
        </div>
      ) : (
        <img
          className="dashboardPhoto"
          src={"/api/photos/" + [33001, 37272, 112621][index]}
          alt=""
        />
      )}
      <div className="copy" aria-live={play ? "off" : "polite"}>
        <h2>{lang === "English" ? title : t[n]}</h2>
        <p>{description}</p>
        <a href={"#" + path}>{t[n]} →</a>
      </div>
      <div className="controls">
        <button aria-label="Previous slide" onClick={() => go(index - 1)}>
          ←
        </button>
        <span>0{index + 1} / 03</span>
        <button aria-label="Next slide" onClick={() => go(index + 1)}>
          →
        </button>
        <button onClick={() => setPlay(!play)}>
          {play ? "Pause" : "Play"}
        </button>
      </div>
    </section>
  );
}
