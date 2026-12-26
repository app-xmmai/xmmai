/* XMM image engine: three fast ways to make a picture, each with a 5 second timer:
   1. Cloudflare FLUX.1-schnell via my worker (xmmai-image.xbm-bayat.workers.dev)
   2. Pollinations (polling)
   3. Built-in SVG drawing (always works)
   The first one that answers within 5 seconds wins; otherwise it moves on instantly.
   The picture is then tagged with the xmm-ai.com mark so it persists. */
(()=>{
"use strict";
window.XMM_RACE_ERR=[];

/* ---------- 5 second timer per way (rejects so Promise.race moves on) ---------- */
const imageTimer=(sig)=>new Promise((_,rej)=>{
 let t=setTimeout(()=>rej(new Error("timer")),5000);
 const stop=()=>{clearTimeout(t);rej(new Error("abort"))};
 if(sig)sig.addEventListener("abort",stop,{once:true});
});

/* ---------- Way 1: Cloudflare FLUX.1-schnell via my worker ---------- */
async function cloudflareFlux(prompt,W,H,sig){
 const u="https://xmmai-image.xbm-bayat.workers.dev";
 const ctl=new AbortController();
 if(sig)sig.addEventListener("abort",()=>ctl.abort(),{once:true});
 const r=await fetch(u,{method:"POST",signal:ctl.signal,
   headers:{"Content-Type":"application/json"},
   body:JSON.stringify({prompt:String(prompt||"").slice(0,1000)})});
 if(!r.ok)throw new Error("cloudflare "+r.status);
 const j=await r.json();
 if(j&&j.image&&String(j.image).length>200)return j.image;
 throw new Error("cloudflare empty");
}

/* ---------- Way 2: Pollinations (polling) ---------- */
async function pollinationsImg(prompt,W,H,sig){
 const k=Math.min(1,768/Math.max(W,H)),
   url="https://image.pollinations.ai/prompt/"+encodeURIComponent(String(prompt).slice(0,900))+
       "?width="+Math.round(W*k)+"&height="+Math.round(H*k)+"&seed="+Math.floor(Math.random()*1e6);
 const ctl=new AbortController(),stop=()=>ctl.abort(),timer=setTimeout(stop,90000);
 if(sig)sig.addEventListener("abort",stop,{once:true});
 try{
  const rr=await fetch(url,{signal:ctl.signal,referrerPolicy:"strict-origin-when-cross-origin"});
  if(rr.ok&&/^image\//.test(rr.headers.get("content-type")||""))return URL.createObjectURL(await rr.blob());
  XMM_RACE_ERR.push(rr.status===429||rr.status===402?"Pollinations is busy. Wait 45 seconds and try again.":"Pollinations error "+rr.status);
 }catch(e){if(sig&&sig.aborted)return null;XMM_RACE_ERR.push("Pollinations did not answer")}
 finally{clearTimeout(timer);if(sig)sig.removeEventListener("abort",stop)}
 return null;
}

/* ---------- Way 3: built-in SVG drawing (always works) ---------- */
async function svgDraw(prompt,W,H,sig){
 if(sig&&sig.aborted)return null;
 const ready=window.XMM_ART&&XMM_ART(prompt);
 if(!ready)return null;
 return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(ready);
}

/* ---------- try the three ways, 5 s timer each, first answer wins ---------- */
async function tryWays(prompt,W,H,sig){
 const ways=[()=>cloudflareFlux(prompt,W,H,sig),()=>pollinationsImg(prompt,W,H,sig),()=>svgDraw(prompt,W,H,sig)];
 for(const way of ways){
  try{
   const r=await Promise.race([way(),imageTimer(sig)]);
   if(r)return r;
  }catch(e){}
 }
 return null;
}

/* ---------- tag overlay: bake the xmm-ai.com mark into the picture's pixels ---------- */
const loadImg=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src});
async function bake(src,type){
 const bl=await (await fetch(src)).blob(),u=URL.createObjectURL(bl);
 let im;try{im=await loadImg(u)}finally{URL.revokeObjectURL(u)}
 const W=im.naturalWidth||1024,H=im.naturalHeight||1024,c=document.createElement("canvas");c.width=W;c.height=H;
 const x=c.getContext("2d");x.drawImage(im,0,0,W,H);
 let ic=null;try{ic=await loadImg("/chat/icon-192.png?v=1151")}catch(e){}
 const k=Math.max(W,H)/1024,bh=Math.round(66*k),fs=Math.round(28*k),r=Math.round(18*k);
 x.font="600 "+fs+"px system-ui,sans-serif";
 const tw=x.measureText("xmm-ai.com").width,bw=Math.max(Math.round(340*k),Math.round(tw+bh+34*k)),bx=W-bw,by=H-bh;
 x.fillStyle="#3a3a3a";x.beginPath();x.moveTo(bx+r,by);x.lineTo(W,by);x.lineTo(W,H);x.lineTo(bx,H);x.lineTo(bx,by+r);x.arcTo(bx,by,bx+r,by,r);x.closePath();x.fill();
 const is=Math.round(bh*.62),sx=bx+Math.round((bw-(is+12*k+tw))/2);
 if(ic)try{x.drawImage(ic,sx,by+Math.round((bh-is)/2),is,is)}catch(e){}
 x.fillStyle="#fff";x.textBaseline="middle";x.fillText("xmm-ai.com",sx+is+12*k,by+bh/2+1);
 return await new Promise((res,rej)=>c.toBlob(b=>b?res(URL.createObjectURL(b)):rej(new Error("toBlob")),type,.93))}
window.XMM_TAG_OVERLAY=false;
window.XMM_RACE=async(prompt,W,H,sig)=>{
 window.XMM_IMG_SRC=null;window.XMM_IMG_KIND="";window.XMM_TAG_OVERLAY=false;
 const src=await tryWays(prompt,W,H,sig);
 if(!src)return null;
 try{const b=await bake(src,"image/png");window.XMM_IMG_KIND="png";return b}
 catch(e){XMM_RACE_ERR.push("tag bake failed: "+(e&&e.message||e));window.XMM_TAG_OVERLAY=true;window.XMM_IMG_KIND="img";return src}};
window.XMM_SVGRACE=window.XMM_RACE;
window.XMM_COMMUNITY=null;
})();
