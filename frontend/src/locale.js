import React from "react";
import messages from "./messages.json";
export const languageNames = ["English", "සිංහල", "தமிழ்"];
let index = -1;
export function configure(lang) {
  index = languageNames.indexOf(lang) - 1;
}
export function translate(value) {
  if (index < 0 || typeof value !== "string" || !/[A-Za-z]/.test(value))
    return value;
  const text = value.trim().replace(/\s+/g, " ");
  const direct = messages[text.toLowerCase()]?.[index];
  if (direct) return value.replace(value.trim(), direct);
  if (text.includes(" · ")) return text.split(" · ").map(translate).join(" · ");
  if (/^\d+ records$/.test(text))
    return translate("records") + " " + text.split(" ")[0];
  if (/^(?:← |.* [↗→↓]$|· |.* ·$)/.test(text))
    return text.replace(/[^↗→↓←·]+/g, (s) => translate(s));
  if (/^[\d /-]*(Yala|Maha)[\d /-]*$/i.test(text))
    return text
      .replace(/Yala/i, index ? "சிறுபோகம்" : "යල")
      .replace(/Maha/i, index ? "பெரும்போகம்" : "මහ");
  return value;
}
// Localize display strings only. Preserve API keys, form values and routes.
export function h(tag, props, ...children) {
  if (typeof tag === "string") {
    props = { ...props };
    for (const k of [
      "placeholder",
      "aria-label",
      "aria-roledescription",
      "alt",
      "title",
    ])
      if (props[k]) props[k] = translate(props[k]);
    if (tag === "option" && props.value == null) props.value = children[0];
    children = children.map(translate);
  }
  return React.createElement(tag, props, ...children);
}
