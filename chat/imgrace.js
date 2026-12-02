/* XMM image engine.
   1) Your Cloudflare image Worker (FLUX.1-schnell, free daily allowance).
   2) If that fails or the daily allowance is used up -> community engines (HF FLUX Space, AI Horde). */
(()=>{
const load=(url,sig)=>new Promise((res,rej)=>{const i=new Image();let done=0;const end=f=>v=>{if(done)return;done=1;f(v)};
 i.onload=end(()=>i.naturalWidth>48?res(url):rej(new Error("bad image")));i.onerror=end(()=>rej(new Error("image load")));
 if(sig)sig.addEventListener("abort",end(()=>{i.src="";rej(new Error("abort"))}),{once:true});i.src=url});

/* FLUX on Cloudflare returns a square image. Crop it to the shape the user asked for. */
const fit=(src,W,H)=>new Promise(res=>{
 if(Math.abs(W-H)<2)return res(src);
 const i=new Image();i.onload=()=>{try{
  const iw=i.naturalWidth,ih=i.naturalHeight,r=W/H;let cw=iw,ch=Math.round(iw/r);if(ch>ih){ch=ih;cw=Math.round(ih*r)}
  const c=document.createElement("canvas");c.width=cw;c.height=ch;
  c.getContext("2d").drawImage(i,(iw-cw)/2,(ih-ch)/2,cw,ch,0,0,cw,ch);res(c.toDataURL("image/jpeg",.92))}catch{res(src)}};
 i.onerror=()=>res(src);i.src=src});

async function cloudflare(p,W,H,sig){
 const cfg=window.XMM_CONFIG||{};
 const base=String(cfg.IMAGE_PROXY||cfg.GROQ_PROXY||"").replace(/\/+$/,"");
 if(!base)throw new Error("IMAGE_PROXY not set in config.js");
 const r=await fetch(base+"/image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:p,width:W,height:H}),signal:sig});
 let j={};try{j=await r.json()}catch{}
 if(r.status===429&&/cool/i.test(j.error||""))throw Object.assign(new Error(j.error),{stop:1});
 if(r.ok&&j.image)return fit(j.image,W,H);
 throw new Error(j.error||("HTTP "+r.status))}

/* Community engines (free, keyless): 1) Hugging Face FLUX.1-schnell Space, 2) AI Horde (community Stable Diffusion). */
async function hfSpace(p,W,H,sig){
 const base=((window.XMM_CONFIG||{}).IMG_AI||[]).map(x=>x.base).filter(Boolean)[0]||"https://black-forest-labs-flux-1-schnell.hf.space";
 const r=await fetch(base+"/gradio_api/call/infer",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({data:[p,Math.floor(Math.random()*2147483647),true,W,H,4]}),signal:sig});
 const j=await r.json();if(!j.event_id)throw new Error("no event");
 const t=await(await fetch(base+"/gradio_api/call/infer/"+j.event_id,{signal:sig})).text();
 const m=/"url":\s*"([^"]+)"/.exec(t);if(!m)throw new Error("no image");
 return await load(m[1],sig)}
async function horde(p,W,H,sig){
 const r8=v=>Math.max(256,Math.min(1024,Math.round(v/64)*64));
 const h={"Content-Type":"application/json",apikey:"0000000000"};
 const r=await fetch("https://aihorde.net/api/v2/generate/async",{method:"POST",headers:h,signal:sig,body:JSON.stringify({prompt:p,params:{width:r8(W),height:r8(H),steps:25,n:1},nsfw:false,censor_nsfw:true,r2:true})});
 const j=await r.json();if(!j.id)throw new Error(j.message||"horde");
 for(let i=0;i<60;i++){
  if(sig&&sig.aborted)return null;
  await new Promise(x=>setTimeout(x,3000));
  const c=await(await fetch("https://aihorde.net/api/v2/generate/check/"+j.id,{signal:sig})).json();
  if(c.faulted)throw new Error("faulted");
  if(c.done){const f=await(await fetch("https://aihorde.net/api/v2/generate/status/"+j.id,{signal:sig})).json();
   const g=f.generations&&f.generations[0];if(g&&g.img)return await load(g.img,sig);throw new Error("no img")}}
 throw new Error("timeout")}
async function community(p,W,H,sig){
 for(const [n,fn] of [["HF FLUX",hfSpace],["AI Horde",horde]]){
  if(sig&&sig.aborted)return null;
  try{const u=await fn(p,W,H,sig);if(u)return u}catch(e){XMM_RACE_ERR.push(n+": "+String(e&&e.message||e))}}
 return null}
window.XMM_COMMUNITY=community;

window.XMM_RACE_ERR=[];
window.XMM_RACE=async(prompt,W,H,sig)=>{
 window.XMM_RACE_ERR=[];let p=String(prompt).slice(0,900);
 try{if(window.XMM_SAFE){p=await window.XMM_SAFE(p,sig)||p;window.XMM_LAST_PROMPT=p}}catch(e){if(e&&e.name==="AbortError")return null}
 try{return await cloudflare(p,W,H,sig)}
 catch(e){
  if(e&&e.name==="AbortError")return null;
  XMM_RACE_ERR.push("Cloudflare: "+String(e&&e.message||e));
  if(e&&e.stop)return null}            /* user cooldown: do not fall back */
 try{return await community(p,W,H,sig)}catch(e){return null}};
})();
