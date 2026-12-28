import React from 'react'
import './welcome.css'

const copy = [
 ['Agricultural intelligence','Growing a','smarter','tomorrow.',
 'Explore Sri Lanka’s crops, compare harvests across districts and find out what grows each season.',
 'Explore Platform','Learn More','Official Agricultural Data','Department of Agriculture, Sri Lanka','Explore LankaAgro'],
 ['කෘෂිකාර්මික තොරතුරු','හෙට දවස','වඩාත් බුද්ධිමත්ව','වවමු.',
 'ශ්‍රී ලංකාවේ බෝග ගැන දැනගන්න. දිස්ත්‍රික්ක අනුව අස්වැන්න සසඳා එක් එක් කන්නයේ වගා කරන බෝග සොයා බලන්න.',
 'දත්ත ගවේෂණය','වැඩි විස්තර','නිල කෘෂිකාර්මික දත්ත','ශ්‍රී ලංකා කෘෂිකර්ම දෙපාර්තමේන්තුව','LankaAgro ගවේෂණය'],
 ['வேளாண் நுண்ணறிவு','வளர்ப்போம்','சிறந்த','நாளையை.',
 'இலங்கையின் பயிர்களை அறிந்து, மாவட்டங்களின் அறுவடையை ஒப்பிட்டு, ஒவ்வொரு பருவத்திலும் வளரும் பயிர்களைக் கண்டறியுங்கள்.',
 'தளத்தை ஆராய்க','மேலும் அறிக','அதிகாரப்பூர்வ வேளாண் தரவு','இலங்கை விவசாயத் திணைக்களம்','LankaAgro தளத்தை ஆராய்க']
]
export default function Welcome({lang}){
 const i=['English','සිංහල','தமிழ்'].indexOf(lang)
 const c=copy[i]
 function learn(){
   const section=document.querySelector('main')
   section.tabIndex=-1
   section.focus({preventScroll:true})
   section.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
 }
 return <section className={'welcome'+(i?' local':'')}>
  <div className="intro">
   <strong>{c[0]}</strong>
   <h1>{c[1]}<br/><em>{c[2]} <span>{c[3]}</span></em></h1>
   <p>{c[4]}</p>
   <div className="choices"><a href="#home">{c[5]} <span>→</span></a><button onClick={learn}>{c[6]} <span>↗</span></button></div>
   <div className="sourceRow">
    <svg width="46" height="46" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.8" aria-hidden="true"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14a8 3 0 0 0 16 0V5M4 12a8 3 0 0 0 16 0"/></svg>
    <div><b>{c[7]}</b><small>{c[8]}</small></div>
   </div>
   <button className="discover" onClick={()=>document.querySelector('.welcome').nextElementSibling.scrollIntoView()}><span>↓</span> {c[9]}</button>
  </div>
 </section>
}
