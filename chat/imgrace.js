/* XMM image engine: every picture comes from the Worker's /image route (a real image model). */
(()=>{
const CFG=window.XMM_CONFIG||{};
const PROXY=String(CFG.API_PROXY||"").replace(/\/+$/,"");
window.XMM_RACE_ERR=[];
const genImg=async(prompt,W,H,sig)=>{
 window.XMM_RACE_ERR=[];
 try{
  const r=await fetch(PROXY+"/image",{method:"POST",signal:sig,headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt,width:W,height:H})});
  const j=await r.json().catch(()=>({}));
  if(r.ok&&j.image)return String(j.image);
  XMM_RACE_ERR.push(String((j.error&&j.error.message)||j.error||"HTTP "+r.status))
 }catch(e){if(e&&e.name==="AbortError")return null;XMM_RACE_ERR.push(String(e&&e.message||e))}
 return null};
window.XMM_IMG_SRC=null;window.XMM_IMG_KIND="";
/* BUILT-IN TAG: the gray "xmm-ai.com" block with the xmmgpt icon is drawn into the picture's pixels before anyone sees it. */
const loadImg=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src});
async function bake(src,type){
 const bl=await (await fetch(src)).blob(),u=URL.createObjectURL(bl);
 let im;try{im=await loadImg(u)}finally{}
 const W=im.naturalWidth||1024,H=im.naturalHeight||1024,c=document.createElement("canvas");c.width=W;c.height=H;
 const x=c.getContext("2d");x.drawImage(im,0,0,W,H);URL.revokeObjectURL(u);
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
 const src=await genImg(prompt,W,H,sig);
 if(!src)return null;
 try{const b=await bake(src,"image/png");window.XMM_IMG_KIND="png";return b}
 catch(e){XMM_RACE_ERR.push("tag bake failed: "+(e&&e.message||e));window.XMM_TAG_OVERLAY=true;window.XMM_IMG_KIND="img";return src}};
window.XMM_SVGRACE=window.XMM_RACE;
window.XMM_COMMUNITY=null;
})();
