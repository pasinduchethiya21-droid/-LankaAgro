import React from "react";

export default function Brand({href}) {
  return (
    <a className="brand ccBrand" href={href} aria-label="CeylonCrops">
      {["Light","Dark","Ocean"].map(mode => (
        <img key={mode} className={"cc"+mode} width="2172" height="724"
          alt="CeylonCrops" src={"/brand/CeylonCrops-"+mode+".png"}/>
      ))}
    </a>
  );
}
