/* XMM image engine v538: no image providers. The text model draws an SVG, sized to fit a token budget. */
(()=>{
const CFG=window.XMM_CONFIG||{};
const PROXY=String(CFG.GROQ_PROXY||"").replace(/\/+$/,"");
const MAXTOK=7000; /* room for reasoning tokens plus a full SVG */
const SYS="You are an expert SVG illustrator. Output ONLY one complete valid SVG (start <svg, end </svg>, no markdown, no text). Use the exact viewBox given plus xmlns. QUALITY RULES: 1) Plan the layout first: sky/background gradient, ground or surface, main subject centered and filling about 60% of the canvas, then details. 2) Subjects with bodies (people, animals, creatures, robots) must have correct anatomy and proportions: head, neck, torso, two arms, two legs (or the right limbs for the animal), hands/paws/feet, face with eyes, nose, mouth, ears, hair or fur. Build them from overlapping rounded shapes (ellipse, rect rx, path with smooth C/Q curves) in back-to-front order, and make the body symmetric by drawing one side inside a <g> and reusing it with <use> and transform=\"translate(..) scale(-1 1)\". 3) Depth: linearGradient/radialGradient fills, a soft ground shadow ellipse, a highlight on each main shape, a slightly darker outline (stroke-width 2-3, stroke-linejoin round). 4) Clean rendering: no stray lines, no shapes cut off by bad coordinates, no overlapping text, every coordinate inside the viewBox, no filters that need external files, no <image>, no <foreignObject>, no scripts. Only add text if the user asked for it, using font-family sans-serif. 5) Cartoon-polished flat-vector style with a harmonious 5-7 color palette. TOKEN BUDGET: the whole SVG must stay under 4500 tokens: define gradients and reused parts once in <defs>, round numbers to integers, use short attribute values, no comments, no whitespace padding. Close every tag.";
const close=s=>{ /* repair a truncated SVG so it always renders */
 let i=s.lastIndexOf("<");if(i>s.lastIndexOf(">"))s=s.slice(0,i);
 const st=[],re=/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g;let m;
 while((m=re.exec(s))){if(m[4]||/^(?:br|img)$/i.test(m[2]))continue;if(m[1])st.pop();else st.push(m[2])}
 while(st.length)s+="</"+st.pop()+">";return s};
/* make any model output a clean, valid, safe SVG or return null */
const clean=(raw,W,H)=>{
 let t=String(raw||"").replace(/<think>[\s\S]*?<\/think>/gi,"").replace(/```(?:svg|xml|html)?/gi,"");
 const a=t.indexOf("<svg");if(a<0)return null;
 const e=t.lastIndexOf("</svg>");
 t=e>a?t.slice(a,e+6):t.slice(a);
 t=t.replace(/<(script|foreignObject|image|iframe)\b[\s\S]*?<\/\1>/gi,"").replace(/<(script|foreignObject|image|iframe)\b[^>]*\/>/gi,"").replace(/\son\w+\s*=\s*("[^"]*"|'[^']*')/gi,"").replace(/(href|xlink:href)\s*=\s*("(?!#)[^"]*"|'(?!#)[^']*')/gi,"");
 if(!/<\/svg>\s*$/.test(t)){t=close(t);if(!/<\/svg>\s*$/.test(t))t+="</svg>"}
 if(!/xmlns=/.test(t.slice(0,300)))t=t.replace("<svg",'<svg xmlns="http://www.w3.org/2000/svg"');
 if(!/viewBox=/.test(t.slice(0,400)))t=t.replace("<svg",'<svg viewBox="0 0 '+W+' '+H+'"');
 t=t.replace(/^<svg([^>]*)>/,(m,at)=>"<svg"+at.replace(/\s(width|height)=("[^"]*"|'[^']*')/g,"")+' width="'+W+'" height="'+H+'">');
 try{const d=new DOMParser().parseFromString(t,"image/svg+xml");if(d.querySelector("parsererror")||!d.querySelector("svg"))return null;
  if(d.querySelectorAll("path,circle,ellipse,rect,polygon,polyline,line").length<6)return null}catch(_){return null}
 return t};
window.XMM_RACE_ERR=[];
window.XMM_RACE=async(prompt,W,H,sig)=>{
 window.XMM_RACE_ERR=[];
 const ask=async(extra)=>{
  const r=await fetch(PROXY,{method:"POST",signal:sig,headers:{"Content-Type":"application/json"},body:JSON.stringify({model:CFG.TEXT_MODEL,temperature:extra?.3:.5,max_tokens:MAXTOK,stream:false,messages:[{role:"system",content:SYS},{role:"user",content:"Size: "+W+"x"+H+" (viewBox 0 0 "+W+" "+H+").\nDraw: "+prompt+(extra||"")}]})});
  const j=await r.json();
  return String(j&&j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content||"")};
 const tries=["","\nIMPORTANT: your last answer was not a valid complete SVG. Make a SIMPLER but well-composed version with fewer shapes, and output ONLY the complete SVG ending in </svg>."];
 for(const x of tries){
  try{
   const svg=clean(await ask(x),W,H);
   if(svg)return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
   XMM_RACE_ERR.push("invalid svg")
  }catch(e){if(e&&e.name==="AbortError")return null;XMM_RACE_ERR.push(String(e&&e.message||e))}}
 return null};
window.XMM_COMMUNITY=null;
})();
