/* XMM image engine v561: Pollinations first; if that fails, the text model draws an SVG. */
(()=>{
const CFG=window.XMM_CONFIG||{};
const PROXY=String(CFG.GROQ_PROXY||"").replace(/\/+$/,"");
const MAXTOK=7000; /* room for reasoning tokens plus a full SVG */
const SYS="You are an expert SVG illustrator. Output ONLY one complete valid SVG (start <svg, end </svg>, no markdown, no text). Use the exact viewBox given plus xmlns. QUALITY RULES: 1) Plan the layout first: sky/background gradient, ground or surface, main subject centered and filling about 60% of the canvas, then details. 2) Subjects with bodies (people, animals, creatures, robots) must have correct anatomy and proportions: head, neck, torso, two arms, two legs (or the right limbs for the animal), hands/paws/feet, face with eyes, nose, mouth, ears, hair or fur. Build them from overlapping rounded shapes (ellipse, rect rx, path with smooth C/Q curves) in back-to-front order, and make the body symmetric by drawing one side inside a <g> and reusing it with <use> and transform=\"translate(..) scale(-1 1)\". 3) Depth: linearGradient/radialGradient fills, a soft ground shadow ellipse, a highlight on each main shape, a slightly darker outline (stroke-width 2-3, stroke-linejoin round). 4) Clean rendering: no stray lines, no shapes cut off by bad coordinates, no overlapping text, every coordinate inside the viewBox, no filters that need external files, no <image>, no <foreignObject>, no scripts. Only add text if the user asked for it, using font-family sans-serif. 5) Cartoon-polished flat-vector style with a harmonious 5-7 color palette. ANATOMY IS THE MAIN RULE (a wrong body is worse than a simple one): draw EXACTLY the right parts, no extras, none missing, nothing duplicated, nothing floating. (a) Count first: one head, one body, one tail; people have 2 arms and 2 legs; birds 2 legs and 2 wings; four-legged animals (cow, horse, dog, cat, sheep) exactly 4 legs, 2 ears, 1 nose/muzzle, 2 eyes; horns/antlers only if the animal really has them (cow: 2 short horns). Never add a second head, a second body, extra blobs, extra limbs or random shapes. (b) Every part must be ATTACHED: the head, neck, legs, tail, ears and arms must overlap the body by at least 30 px so nothing floats or leaves a gap; draw the neck as a shape that joins head to body. (c) Use one consistent side view or front view for the whole subject, never mix views. (d) LAYOUT RECIPE for a four-legged animal in side view on a 1024 canvas: body = one big rounded ellipse around cx 470 cy 560 rx 270 ry 150; head = one ellipse around cx 800 cy 470 rx 105 ry 90 that overlaps the front of the body, with a neck shape joining them, muzzle ellipse at the front of the head, eyes and ears on the head; legs = 4 rounded rects about 60 px wide from y 660 down to y 860 (two far legs slightly darker and shifted, two near legs), each starting INSIDE the body; tail on the opposite end from the head; spots or patterns drawn inside the body shape only (use clipPath). For a person: round head, neck, torso, 2 arms, 2 legs, centered. For objects and scenes: one clear main object centered, nothing duplicated. (e) Background stays simple: sky/ground gradient, at most a sun and a few clouds or grass tufts; background shapes must never look like part of the subject. TOKEN BUDGET: the whole SVG must stay under 4500 tokens: define gradients and reused parts once in <defs>, round numbers to integers, use short attribute values, no comments, no whitespace padding. Close every tag.";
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
const genSVG=async(prompt,W,H,sig)=>{
 window.XMM_RACE_ERR=[];
 const user0="Size: "+W+"x"+H+" (viewBox 0 0 "+W+" "+H+").\nDraw: "+prompt;
 const call=async(msgs,temp)=>{
  const r=await fetch(PROXY,{method:"POST",signal:sig,headers:{"Content-Type":"application/json"},body:JSON.stringify({model:CFG.TEXT_MODEL,temperature:temp,max_tokens:MAXTOK,stream:false,messages:msgs})});
  const j=await r.json();
  return String(j&&j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content||"")};
 const ask=(extra)=>call([{role:"system",content:SYS},{role:"user",content:user0+(extra||"")}],extra?.2:.25);
 const REVIEW="Now check your drawing like a strict art director. Count the parts of the subject: exactly one head, the right number of legs/arms/ears/eyes/horns/wings/tail, no extra or duplicate body parts, no random blobs, no floating or detached parts (head, neck, legs, tail must overlap the body), spots or patterns inside the body, nothing cut off or outside the canvas. If anything is wrong, output a corrected COMPLETE SVG; if it is already correct, output the same SVG. Output ONLY the SVG, ending in </svg>.";
 const review=async(svg)=>{try{const t=await call([{role:"system",content:SYS},{role:"user",content:user0},{role:"assistant",content:svg},{role:"user",content:REVIEW}],.15);return clean(t,W,H)}catch(e){if(e&&e.name==="AbortError")throw e;return null}};
 const tries=["","\nIMPORTANT: your last answer was not a valid complete SVG. Make a SIMPLER but well-composed version with fewer shapes and exactly the right body parts, and output ONLY the complete SVG ending in </svg>."];
 for(const x of tries){
  try{
   const svg=clean(await ask(x),W,H);
   if(svg){const fixed=await review(svg);return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(fixed||svg)}
   XMM_RACE_ERR.push("invalid svg")
  }catch(e){if(e&&e.name==="AbortError")return null;XMM_RACE_ERR.push(String(e&&e.message||e))}}
 return null};
/* 1) Pollinations (free AI image service). Preloads the picture so a failure falls through to the SVG engine. */
window.XMM_IMG_SRC=null;window.XMM_IMG_KIND="";
/* build a prompt that asks for the WHOLE scene: full subject, correct anatomy, real background */
const CLOSE=/\b(portrait|close[- ]?up|headshot|face|logo|icon|wallpaper|pattern|texture|poster|sticker|emblem|badge)\b/i;
const full=q=>CLOSE.test(q)?q+", highly detailed, sharp focus, clean composition, no deformed features":
 q+", full body shot, the entire subject fully visible from head to feet, complete correct anatomy with all body parts, detailed natural background and environment, wide shot, professional photograph, sharp focus, high detail, no cropping, no deformed or extra limbs";
const pollUrl=(q,W,H)=>"https://image.pollinations.ai/prompt/"+encodeURIComponent(full(q))+"?width="+W+"&height="+H+"&model=flux&nologo=true&enhance=true&seed="+Math.floor(Math.random()*1e9);
const pollinationsImg=(prompt,W,H,sig)=>new Promise(res=>{
 const q=String(prompt||"").trim().slice(0,400);if(!q)return res(null);
 const url=pollUrl(q,W,H);
 const im=new Image();im.referrerPolicy="no-referrer";let done=false;
 const fin=v=>{if(done)return;done=true;clearTimeout(tm);if(sig)sig.removeEventListener("abort",ab);im.onload=im.onerror=null;if(!v)im.src="";res(v)};
 const ab=()=>fin(null),tm=setTimeout(()=>{XMM_RACE_ERR.push("pollinations timeout");fin(null)},45000);
 if(sig){if(sig.aborted)return res(null);sig.addEventListener("abort",ab)}
 im.onload=()=>{if(im.naturalWidth>=512&&im.naturalHeight>=512)fin(url);else{XMM_RACE_ERR.push("pollinations bad image");fin(null)}};
 im.onerror=()=>{XMM_RACE_ERR.push("pollinations failed");fin(null)};
 im.src=url});
/* Pollinations answers are INSPECTED before they are accepted. Error pictures (rate limit, queue, blank or text-only cards) are rejected,
   and then the SVG engine is used right away. */
async function looksBroken(blob){
 if(blob.size<15000)return"too small";
 const u=URL.createObjectURL(blob);
 try{
  const im=await loadImg(u);
  if(im.naturalWidth<512||im.naturalHeight<512)return"too small image";
  const c=document.createElement("canvas");c.width=c.height=48;const x=c.getContext("2d");x.drawImage(im,0,0,48,48);
  const d=x.getImageData(0,0,48,48).data,n=48*48,cnt={};let sum=0,sq=0,top=0;
  for(let i=0;i<d.length;i+=4){const l=.299*d[i]+.587*d[i+1]+.114*d[i+2];sum+=l;sq+=l*l;const k=(d[i]>>4)+","+(d[i+1]>>4)+","+(d[i+2]>>4);const v=(cnt[k]=(cnt[k]||0)+1);if(v>top)top=v}
  const m=sum/n,sd=Math.sqrt(Math.max(0,sq/n-m*m));
  if(sd<12)return"blank";
  if(top/n>.75)return"one color card";
  return""
 }catch(e){return"unreadable"}finally{URL.revokeObjectURL(u)}}
const pollinations=async(prompt,W,H,sig)=>{
 const q=String(prompt||"").trim().slice(0,400);if(!q)return null;
 const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),45000),ab=()=>ac.abort();
 if(sig){if(sig.aborted){clearTimeout(tm);return null}sig.addEventListener("abort",ab)}
 try{
  const r=await fetch(pollUrl(q,W,H),{signal:ac.signal,referrerPolicy:"no-referrer"});
  if(!r.ok){XMM_RACE_ERR.push("pollinations http "+r.status);return null}
  const ct=(r.headers.get("content-type")||"").toLowerCase();
  if(!/^image\/(jpeg|jpg|png|webp)/.test(ct)){XMM_RACE_ERR.push("pollinations not an image: "+ct);return null}
  const bl=await r.blob(),why=await looksBroken(bl);
  if(why){XMM_RACE_ERR.push("pollinations error image: "+why);return null}
  return URL.createObjectURL(bl)
 }catch(e){
  if(sig&&sig.aborted)return null;
  if(e&&e.name==="AbortError"){XMM_RACE_ERR.push("pollinations timeout");return null}
  /* the browser could not read the answer (CORS or network): old unchecked path as a last option */
  return await pollinationsImg(prompt,W,H,sig)
 }finally{clearTimeout(tm);if(sig)sig.removeEventListener("abort",ab)}};
/* BUILT-IN TAG: the gray "xmm-ai.com" block with the XMM AI icon is drawn into the picture's pixels before anyone sees it. */
const loadImg=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src});
async function bake(src,type){
 const bl=await (await fetch(src)).blob(),u=URL.createObjectURL(bl);
 let im;try{im=await loadImg(u)}finally{}
 const W=im.naturalWidth||1024,H=im.naturalHeight||1024,c=document.createElement("canvas");c.width=W;c.height=H;
 const x=c.getContext("2d");x.drawImage(im,0,0,W,H);URL.revokeObjectURL(u);
 let ic=null;try{ic=await loadImg("/chat/icon-192.png")}catch(e){}
 const k=Math.max(W,H)/1024,bh=Math.round(66*k),fs=Math.round(28*k),r=Math.round(18*k);
 x.font="600 "+fs+"px system-ui,sans-serif";
 const tw=x.measureText("xmm-ai.com").width,bw=Math.max(Math.round(340*k),Math.round(tw+bh+34*k)),bx=W-bw,by=H-bh;
 x.fillStyle="#3a3a3a";x.beginPath();x.moveTo(bx+r,by);x.lineTo(W,by);x.lineTo(W,H);x.lineTo(bx,H);x.lineTo(bx,by+r);x.arcTo(bx,by,bx+r,by,r);x.closePath();x.fill();
 const is=Math.round(bh*.62),sx=bx+Math.round((bw-(is+12*k+tw))/2);
 if(ic)try{x.drawImage(ic,sx,by+Math.round((bh-is)/2),is,is)}catch(e){}
 x.fillStyle="#fff";x.textBaseline="middle";x.fillText("xmm-ai.com",sx+is+12*k,by+bh/2+1);
 return await new Promise((res,rej)=>c.toBlob(b=>b?res(URL.createObjectURL(b)):rej(new Error("toBlob")),type,.93))}
/* 45 second cooldown between Pollinations requests (it rate-limits); during the cooldown the SVG engine is the backup */
const CD=45000,CK="xmm_poll_t";
const lastPoll=()=>{let t=window.__xmmPoll||0;try{t=Math.max(t,+localStorage.getItem(CK)||0)}catch(e){}return t};
const markPoll=()=>{const t=Date.now();window.__xmmPoll=t;try{localStorage.setItem(CK,String(t))}catch(e){}};
window.XMM_TAG_OVERLAY=false;
window.XMM_RACE=async(prompt,W,H,sig)=>{
 window.XMM_IMG_SRC=null;window.XMM_IMG_KIND="";window.XMM_TAG_OVERLAY=false;
 if(Date.now()-lastPoll()>=CD){
  markPoll();
  const u=await pollinations(prompt,W,H,sig);
  if(u){
   try{const b=await bake(u,"image/jpeg");window.XMM_IMG_KIND="jpg";return b}
   catch(e){XMM_RACE_ERR.push("tag bake failed: "+(e&&e.message||e));window.XMM_TAG_OVERLAY=true;window.XMM_IMG_KIND="jpg";return u} /* last resort: browser blocked reading the pixels, page overlays the tag */
  }
  if(sig&&sig.aborted)return null}
 /* backup: the text model draws an SVG, then the tag is baked in the same way */
 const svg=await genSVG(prompt,W,H,sig);
 if(!svg)return null;
 try{const b=await bake(svg,"image/png");window.XMM_IMG_KIND="png";return b}
 catch(e){XMM_RACE_ERR.push("tag bake failed: "+(e&&e.message||e));window.XMM_TAG_OVERLAY=true;window.XMM_IMG_KIND="svg";return svg}};
window.XMM_COMMUNITY=null;
})();
