import React from "react";
import {languageNames,translate} from "./locale";
import "./welcome.css";

const labels=[
 ["Sri Lanka","Know your crops.","Plan your season.","Explore crop varieties, check planting seasons and compare harvests across Sri Lanka’s districts.","Explore crops","Varieties by crop type","Districts","Crops","Paddy fields","Crop varieties"],
 ["ශ්‍රී ලංකාව","බෝග හඳුනාගන්න.","කන්නය සැලසුම් කරන්න.","බෝග ප්‍රභේද සොයා බලන්න. වගා කන්න පරීක්ෂා කර දිස්ත්‍රික්ක අනුව අස්වැන්න සසඳන්න.","බෝග සොයන්න","බෝග වර්ග අනුව ප්‍රභේද","දිස්ත්‍රික්ක","බෝග","වී කෙත්","බෝග ප්‍රභේද"],
 ["இலங்கை","பயிர்களை அறிக.","பருவத்தைத் திட்டமிடுக.","பயிர் இரகங்களையும் சாகுபடிப் பருவங்களையும் அறிந்து மாவட்டங்களின் அறுவடையை ஒப்பிடுங்கள்.","பயிர்களை ஆராய்க","பயிர் வகை வாரியாக இரகங்கள்","மாவட்டங்கள்","பயிர்கள்","நெல் வயல்கள்","பயிர் இரகங்கள்"]
];
export default function Welcome({lang,data,t}){
 const l=labels[languageNames.indexOf(lang)];
 const rows=data.varieties?.rows;
 const groups=new Map();
 for(const r of rows||[]) groups.set(r.cropType,(groups.get(r.cropType)||0)+1);
 const counts=[...groups].sort((a,b)=>b[1]-a[1]);
 const count=k=>data[k]?.rows?.length??(data[k]===null?"—":"…");
 return <section className="fieldHero">
   <div className="fieldIntro">
    <div><div className="locator"><i/>{l[0]} &nbsp; / &nbsp; LankaAgro</div>
    <h1>{l[1]}<br/><span>{l[2]}</span></h1></div>
    <div><p>{l[3]}</p><div className="fieldActions">
     <a href="#varieties"><b>↗</b>{l[4]}</a><a href="#region">{t[3]}　→</a>
    </div></div>
   </div>
   <div className="fieldPanel">
    <div className="fieldStats">
     <a href="#varieties" className="fieldTotal"><strong>{count("varieties")}</strong>{l[9]} <span>↗</span></a>
     <a href="#home" className="fieldGraph">
      <b>{l[5]}　↗</b>
      <div>{counts.map(([name,n])=><div key={name}>
        <small>{translate(name)}</small><i><u style={{width:n/counts[0][1]*100+"%"}}/></i><strong>{n}</strong>
      </div>)}</div>
     </a>
    </div>
    <div className="fieldPhoto">
     <img src="/paddy.jpg" fetchPriority="high" alt={l[8]}/>
     <a href="#region">{l[6]}　↗<strong>{count("districts")}</strong></a>
     <a href="#varieties">{l[7]}　↗<strong>{count("crops")}</strong></a>
    </div>
   </div>
 </section>
}
