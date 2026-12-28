/** @jsx h */
/** @jsxFrag React.Fragment */
import { h, translate } from "./locale";
import React from "react";
export default function Feature({ kind, data }) {
  const map = kind === "region";
  return (
    <svg viewBox="0 0 320 160" className="feature" aria-hidden="true">
      <g stroke="#b0d5ba" strokeWidth="2" fill="#f9fff6">
        {map ? (
          <>
            <path d="M70 42L130 22L190 44L250 24L264 115L198 138L128 116L56 137Z" />
            <path d="M130 22L128 116L198 138L190 44Z" fill="#97d8ac" />
            <path
              d="M60 88L112 73L168 100L254 62"
              stroke="#56a990"
              strokeWidth="6"
              fill="none"
            />
            <path d="M160 107Q95 24 160 19Q225 24 160 107Z" fill="#095737" />
            <circle cx="160" cy="51" r="12" />
          </>
        ) : kind === "seasons" ? (
          <>
            <rect x="88" y="22" width="144" height="116" rx="14" />
            <path
              d="M90 51H230M120 13V35M200 13V35"
              stroke="#147752"
              strokeWidth="9"
            />
            {Array.from({ length: 15 }, (_, i) => (
              <rect
                key={i}
                x={103 + 25 * (i % 5)}
                y={64 + 22 * Math.floor(i / 5)}
                width="13"
                height="13"
                rx="3"
                fill={i === 7 ? "#efad37" : "#77b79b"}
              />
            ))}
          </>
        ) : (
          <>
            {["varieties", "districts", "seasons", "categories"].map((k, i) => (
              <g
                key={k}
                transform={
                  "translate(" +
                  (39 + (i % 2) * 124) +
                  " " +
                  (17 + Math.floor(i / 2) * 66) +
                  ")"
                }
              >
                <rect width="117" height="60" rx="9" />
                <text
                  x="58"
                  y="28"
                  stroke="none"
                  textAnchor="middle"
                  fill="#125235"
                  fontSize="21"
                  fontWeight="bold"
                >
                  {data?.[k]?.rows.length ?? "…"}
                </text>
                <text
                  x="58"
                  y="46"
                  stroke="none"
                  textAnchor="middle"
                  fill="#125235"
                  fontSize="12"
                >
                  {k}
                </text>
              </g>
            ))}
          </>
        )}
      </g>
    </svg>
  );
}
