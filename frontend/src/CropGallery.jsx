/** @jsx h */
/** @jsxFrag React.Fragment */
import { h } from "./locale";
import React, { useState, useEffect, useRef } from "react";
import "./gallery.css";
const images = [33001, 112621, 37272, 19614, 22534];
const names = {
  English: [
    "Tomatoes",
    "Paddy fields",
    "Maize",
    "Mangoes",
    "Bananas",
    "Pause",
    "Play",
  ],
  සිංහල: ["තක්කාලි", "වී කෙත්", "බඩ ඉරිඟු", "අඹ", "කෙසෙල්", "නවතන්න", "අරඹන්න"],
  தமிழ்: [
    "தக்காளி",
    "நெல் வயல்கள்",
    "சோளம்",
    "மாம்பழங்கள்",
    "வாழைப்பழங்கள்",
    "இடைநிறுத்து",
    "தொடங்கு",
  ],
};
const pages = ["varieties", "region", "seasons", "varieties", "cultivation"];
export default function CropGallery({ lang, t }) {
  const [index, setIndex] = useState(0);
  const [play, setPlay] = useState(
    () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const start = useRef(null);
  const words = names[lang],
    count = images.length;
  useEffect(() => {
    if (!play) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 6500);
    return () => clearInterval(id);
  }, [play, count]);
  function go(n) {
    setPlay(false);
    setIndex((n + count) % count);
  }
  return (
    <section
      className={"gallery " + (play ? "running" : "")}
      aria-label="CeylonCrops"
      aria-roledescription="carousel"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
      onTouchStart={(e) => (start.current = e.touches[0])}
      onTouchEnd={(e) => {
        const s = start.current,
          p = e.changedTouches[0];
        if (!s) return;
        const d = p.clientX - s.clientX;
        if (Math.abs(d) > Math.max(45, Math.abs(p.clientY - s.clientY)))
          go(index - Math.sign(d));
        start.current = null;
      }}
    >
      {images.map((name, i) => (
        <img
          key={name}
          src={"/api/photos/" + name}
          alt=""
          className={index === i ? "current" : ""}
          fetchPriority={i === 0 ? "high" : "auto"}
        />
      ))}
      <div className="caption" aria-live={play ? "off" : "polite"}>
        <span>CeylonCrops　/　0{index + 1} — 05</span>
        <h2 key={index}>{words[index]}</h2>
        <a href={"#" + pages[index]}>{t[[2, 3, 4, 2, 1][index]]}　→</a>
      </div>
      <button
        className="prev"
        aria-label="Previous slide"
        onClick={() => go(index - 1)}
      >
        ‹
      </button>
      <button
        className="next"
        aria-label="Next slide"
        onClick={() => go(index + 1)}
      >
        ›
      </button>
      <div className="markers">
        {images.map((name, i) => (
          <button
            key={name}
            aria-label={words[i]}
            aria-pressed={index === i}
            onClick={() => go(i)}
          />
        ))}
      </div>
      <button className="pause" onClick={() => setPlay(!play)}>
        {words[play ? 5 : 6]}
      </button>
    </section>
  );
}
