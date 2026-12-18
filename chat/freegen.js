/* XMM free generation: keyless community providers for images and video.
   window.XMM_GEN.image(prompt,{signal,status,width,height}) -> data/blob/http URL of a picture
   window.XMM_GEN.video(prompt,{signal,status})              -> http URL of an mp4/webm
   Providers are tried one after another; one that fails rests for a while so the next call skips it.
   Lists live in config.js (IMG_AI, VIDEO_AI, HORDE_KEY, POLLINATIONS_KEY) so they can be edited without touching this file. */
(function(){"use strict";
var w=window,CFG=w.XMM_CONFIG||{};
var UA="xmm-ai:1:support@xmm-ai.com";
var rest={};
function resting(k){return rest[k]&&rest[k]>Date.now()}
function rested(k,ms){rest[k]=Date.now()+(ms||120000)}
function abortErr(){var e=new Error("aborted");e.name="AbortError";return e}
function sleep(ms,sig){return new Promise(function(res,rej){if(sig&&sig.aborted)return rej(abortErr());var t=setTimeout(done,ms);function done(){if(sig)sig.removeEventListener("abort",ab);res()}function ab(){clearTimeout(t);rej(abortErr())}if(sig)sig.addEventListener("abort",ab,{once:true})})}
/* fetch with its own timeout that also obeys the caller's abort signal */
function xfetch(url,o,ms,sig){o=o||{};var c=new AbortController(),t=setTimeout(function(){c.abort()},ms||30000);
 function ab(){c.abort()}if(sig){if(sig.aborted)c.abort();else sig.addEventListener("abort",ab,{once:true})}
 return fetch(url,Object.assign({},o,{signal:c.signal})).finally(function(){clearTimeout(t);if(sig)sig.removeEventListener("abort",ab)})}
function toData(blob){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(r.result)};r.onerror=function(){rej(new Error("read"))};r.readAsDataURL(blob)})}
function mm(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+":"+("0"+(s%60)).slice(-2)}
function say(o,t){try{o&&o.status&&o.status(t)}catch(e){}}

/* ---------- generic Gradio (Hugging Face Space) client ---------- */
function absUrl(base,o){if(!o)return"";if(typeof o==="string")return/^https?:/.test(o)?o:"";var u=o.url||(o.path&&base+"/gradio_api/file="+o.path)||"";return u}
async function gradioRun(base,name,data,sig,onTick,maxMs){
 var r=await xfetch(base+"/gradio_api/call/"+name.replace(/^\//,""),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({data:data})},25000,sig);
 if(!r.ok)throw new Error("HTTP "+r.status);
 var j=await r.json();if(!j.event_id)throw new Error("no event");
 var c=new AbortController(),t0=Date.now(),kill=setTimeout(function(){c.abort()},maxMs||480000);
 function ab(){c.abort()}if(sig){if(sig.aborted)c.abort();else sig.addEventListener("abort",ab,{once:true})}
 var tick=setInterval(function(){try{onTick&&onTick((Date.now()-t0)/1000)}catch(e){}},1000);
 try{
  var s=await fetch(base+"/gradio_api/call/"+name.replace(/^\//,"")+"/"+j.event_id,{signal:c.signal});
  if(!s.ok||!s.body)throw new Error("stream "+s.status);
  var rd=s.body.getReader(),dec=new TextDecoder(),buf="",ev="",out=null;
  for(;;){var x=await rd.read();if(x.done)break;buf+=dec.decode(x.value,{stream:true});
   var parts=buf.split("\n\n");buf=parts.pop();
   for(var i=0;i<parts.length;i++){var lines=parts[i].split("\n"),e="",dt="";
    lines.forEach(function(l){if(l.indexOf("event:")===0)e=l.slice(6).trim();else if(l.indexOf("data:")===0)dt+=l.slice(5).trim()});
    if(e==="complete"){try{out=JSON.parse(dt)}catch(_){}return out}
    if(e==="error")throw new Error("space error"+(dt&&dt!=="null"?": "+dt.slice(0,120):""));}}
  if(out)return out;throw new Error("no result")
 }finally{clearTimeout(kill);clearInterval(tick);if(sig)sig.removeEventListener("abort",ab);try{c.abort()}catch(e){}}}

/* ---------- images ---------- */
function pickSize(o){var W=o.width||1024,H=o.height||1024;return[W,H]}
async function pol(url,p,o){var s=pickSize(o);
 url=url.replace("width=W","width="+s[0]).replace("height=H","height="+s[1]).replace("seed=S","seed="+Math.floor(Math.random()*1e6));
 var r=await xfetch(url,{referrerPolicy:"no-referrer"},60000,o.signal);
 if(!r.ok)throw new Error("HTTP "+r.status);
 var ct=r.headers.get("content-type")||"";if(ct.indexOf("image")<0)throw new Error("type");
 var b=await r.blob();if(b.size<4000)throw new Error("small");return toData(b)}
var IMG_ENGINES=[
 {k:"pollinations-old-flux",run:function(p,o){return pol("https://image.pollinations.ai/prompt/"+encodeURIComponent(p)+"?width=W&height=H&seed=S&nologo=true&model=flux&private=true",p,o)}},
 {k:"pollinations-old-turbo",run:function(p,o){return pol("https://image.pollinations.ai/prompt/"+encodeURIComponent(p)+"?width=W&height=H&seed=S&nologo=true&model=turbo&private=true",p,o)}},
 {k:"pollinations",run:function(p,o){var key=CFG.POLLINATIONS_KEY?"&key="+encodeURIComponent(CFG.POLLINATIONS_KEY):"";
  return pol("https://gen.pollinations.ai/image/"+encodeURIComponent(p)+"?model=flux&width=W&height=H&seed=S&nologo=true&private=true"+key,p,o)}},
 {k:"hf",run:async function(p,o){
  var list=(CFG.IMG_AI||[]).filter(function(x){return x.type==="gradio"}),last;
  for(var i=0;i<list.length;i++){var sp=list[i];if(resting("hf:"+sp.base))continue;
   try{var s=pickSize(o);var d=await gradioRun(sp.base,sp.fn,[p,0,true,Math.min(s[0],1024),Math.min(s[1],1024),4],o.signal,function(t){say(o,"Drawing your picture… "+mm(t))},120000);
    var u=absUrl(sp.base,d&&d[0]);if(!u)throw new Error("no url");
    var rr=await xfetch(u,{},40000,o.signal);if(!rr.ok)throw new Error("img "+rr.status);return toData(await rr.blob())}
   catch(e){if(e.name==="AbortError"&&o.signal&&o.signal.aborted)throw e;last=e;rested("hf:"+sp.base,120000)}}
  throw last||new Error("no space")}},
 {k:"horde",run:async function(p,o){
  var hdr={"Content-Type":"application/json",apikey:CFG.HORDE_KEY||"0000000000","Client-Agent":UA},s=pickSize(o);
  function sn(v){return Math.max(256,Math.min(768,Math.round(v/64)*64))}
  var ratio=s[0]/s[1],W=ratio>=1?768:sn(768*ratio),H=ratio>=1?sn(768/ratio):768;if(Math.abs(ratio-1)<.05){W=640;H=640}
  var r=await xfetch("https://aihorde.net/api/v2/generate/async",{method:"POST",headers:hdr,body:JSON.stringify({prompt:p,params:{sampler_name:"k_euler_a",cfg_scale:7,width:W,height:H,steps:22,n:1},nsfw:false,censor_nsfw:true,trusted_workers:false,slow_workers:true,r2:true,shared:false})},25000,o.signal);
  var j=await r.json();if(!j.id)throw new Error(j.message||"horde "+r.status);
  var t0=Date.now();
  for(;;){await sleep(3000,o.signal);if(Date.now()-t0>300000)throw new Error("timeout");
   var c=await (await xfetch("https://aihorde.net/api/v2/generate/check/"+j.id,{headers:{"Client-Agent":UA}},20000,o.signal)).json();
   if(c.faulted)throw new Error("faulted");
   if(c.done)break;
   say(o,c.queue_position>0?"In the queue: position "+c.queue_position+" ("+mm((Date.now()-t0)/1000)+")":"Drawing your picture… "+mm((Date.now()-t0)/1000))}
  var st=await (await xfetch("https://aihorde.net/api/v2/generate/status/"+j.id,{headers:{"Client-Agent":UA}},20000,o.signal)).json();
  var g=st.generations&&st.generations[0];if(!g||!g.img)throw new Error("no image");
  if(/^data:/.test(g.img))return g.img;
  try{var ir=await xfetch(g.img,{},40000,o.signal);if(!ir.ok)throw 0;return await toData(await ir.blob())}catch(e){return g.img}}}
];
/* ---------- your own API (the all-in-one Cloudflare worker, WORKER-XMM.js): tried first while the API switch is on ---------- */
function genBase(){return String(CFG.GEN_API||CFG.LLM_API||CFG.GROQ_PROXY||"").replace(/\/+$/,"")}
function apiOn(){var b=genBase();if(!b)return false;try{return localStorage.getItem("xmm.gen.api")!=="0"}catch(e){return true}}
function setApi(v){try{localStorage.setItem("xmm.gen.api",v?"1":"0")}catch(e){}}
async function apiImage(prompt,o){o=o||{};var b=genBase();if(!b||resting("api:img"))return null;
 try{say(o,"Drawing your picture…");var r=await xfetch(b+"/image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:String(prompt).slice(0,900),width:o.width,height:o.height})},70000,o.signal);
  var j=await r.json().catch(function(){return null});if(r.ok&&j&&j.image)return j.image;
  rested("api:img",r.status===501?600000:60000);return null}catch(e){if(o.signal&&o.signal.aborted)throw e;rested("api:img",60000);return null}}
async function apiVideo(prompt,o){o=o||{};var b=genBase();if(!b||resting("api:vid"))return null;
 try{var r=await xfetch(b+"/video",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:String(prompt).slice(0,600)})},30000,o.signal);
  var j=await r.json().catch(function(){return null});if(!r.ok||!j||!j.id){rested("api:vid",r.status===501?600000:90000);return null}
  var t0=Date.now(),max=CFG.VIDEO_TIMEOUT_MS||480000;
  while(Date.now()-t0<max){await sleep(CFG.VIDEO_POLL_MS||5000,o.signal);say(o,"Making your video… "+mm((Date.now()-t0)/1000)+" (this can take a few minutes)");
   var s=await xfetch(b+"/video?id="+encodeURIComponent(j.id),{},30000,o.signal),sj=await s.json().catch(function(){return null});
   if(sj&&sj.status==="done"&&sj.url)return sj.url;if(!sj||sj.status==="error"){rested("api:vid",90000);return null}}
  return null}catch(e){if(o.signal&&o.signal.aborted)throw e;rested("api:vid",90000);return null}}
async function image(prompt,o){o=o||{};var errs=[],full=String(prompt||"").slice(0,900);
 if(apiOn()){var au=await apiImage(full,o);if(au)return au}
 for(var i=0;i<IMG_ENGINES.length;i++){var E=IMG_ENGINES[i];if(resting(E.k))continue;
  try{say(o,"Drawing your picture…");var u=await E.run(full,o);if(u)return u}
  catch(e){if(o.signal&&o.signal.aborted)throw e;errs.push(E.k+": "+(e&&e.message||e));rested(E.k,E.k==="horde"?60000:120000)}}
 var err=new Error("Image servers are busy right now. Try again in a minute.");err.code="busy";err.details=errs;throw err}

/* ---------- video: any Gradio text-to-video Space (reads its API, fills defaults) ---------- */
var DEFAULT_VIDEO=[
 {name:"LTX-2",base:"https://lightricks-ltx-2-distilled.hf.space"},
 {name:"LTX-Video",base:"https://lightricks-ltx-video-distilled.hf.space"},
 {name:"Wan 2.2",base:"https://wan-ai-wan2-2-ti2v-5b.hf.space"}];
async function pickEndpoint(base,sig){
 var r=await xfetch(base+"/gradio_api/info",{},20000,sig);if(!r.ok)throw new Error("info "+r.status);
 var info=await r.json(),eps=info.named_endpoints||{},best=null;
 Object.keys(eps).forEach(function(n){if(best)return;var ep=eps[n],ps=ep.parameters||[],rs=ep.returns||[];
  var hasPrompt=ps.some(function(p){return /prompt/i.test(p.parameter_name||p.label||"")});
  var retVid=rs.some(function(x){return /video/i.test((x.component||"")+" "+(x.label||"")+" "+(x.type&&x.type.type||""))});
  var needsMedia=ps.some(function(p){return !p.parameter_has_default&&/image|video|audio|file/i.test(p.component||"")&&!/optional|none/i.test(JSON.stringify(p.type||""))});
  if(hasPrompt&&retVid&&!needsMedia)best={name:n,ps:ps}});
 if(!best)throw new Error("no text-to-video endpoint");return best}
async function viaSpace(sp,prompt,o){
 var ep=await pickEndpoint(sp.base,o.signal),named=false;
 var data=ep.ps.map(function(p){var nm=(p.parameter_name||p.label||"").toLowerCase();
  if(!named&&/^prompt$/.test(nm)){named=true;return prompt}
  if(/prompt/.test(nm)&&!named&&!/negative/.test(nm)){named=true;return prompt}
  if(/^seed$/.test(nm))return Math.floor(Math.random()*2147483647);
  if(/randomi[sz]e/.test(nm))return true;
  return p.parameter_has_default?p.parameter_default:null});
 if(!named)throw new Error("no prompt field");
 var d=await gradioRun(sp.base,ep.name,data,o.signal,function(t){say(o,"Making your video… "+mm(t)+" (this can take a few minutes)")},(CFG.VIDEO_TIMEOUT_MS||480000));
 var url="";
 (d||[]).some(function(it){var u=absUrl(sp.base,it&&it.video?it.video:it);if(u&&/\.(mp4|webm|mov)(\?|$)/i.test(u)||(it&&(it.video||/video/i.test(it.mime_type||"")))&&u){url=u;return true}return false});
 if(!url)throw new Error("no video in result");return url}
async function video(prompt,o){o=o||{};var errs=[],full=String(prompt||"").slice(0,600);
 if(apiOn()){var av=await apiVideo(full,o);if(av)return av}
 var list=(CFG.VIDEO_AI&&CFG.VIDEO_AI.length?CFG.VIDEO_AI:DEFAULT_VIDEO);
 for(var i=0;i<list.length;i++){var sp=list[i];if(resting("v:"+sp.base))continue;
  try{say(o,"Making your video…");return await viaSpace(sp,full,o)}
  catch(e){if(o.signal&&o.signal.aborted)throw e;errs.push((sp.name||sp.base)+": "+(e&&e.message||e));rested("v:"+sp.base,180000)}}
 var err=new Error("Video servers are busy right now. Try again in a few minutes.");err.code="busy";err.details=errs;throw err}

/* generating animation (used by the chat while a picture or video is being made) */
(function(){var st=document.createElement("style");st.textContent=".gload{position:relative;width:min(420px,100%);aspect-ratio:1/1;border-radius:18px;overflow:hidden;background:#1a1a1a;border:1px solid #ffffff14;margin:4px 0 8px}.gload.video{aspect-ratio:16/9}"+
".gload i{position:absolute;width:62%;height:62%;border-radius:50%;filter:blur(40px);opacity:.8;animation:glA 5s ease-in-out infinite alternate}"+
".gload i:nth-child(1){background:#0b5cff;left:-12%;top:-12%}.gload i:nth-child(2){background:#8a5cff;right:-14%;bottom:-10%;animation-name:glB;animation-duration:6.5s}.gload i:nth-child(3){background:#19c6d8;left:30%;top:34%;opacity:.5;animation-duration:4s}"+
".gload::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,#ffffff26 50%,transparent 70%);transform:translateX(-100%);animation:glS 1.9s linear infinite}"+
".gload b{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;z-index:2;color:#fff;animation:glP 1.6s ease-in-out infinite}.gload b svg{width:100%;height:100%;fill:currentColor;filter:drop-shadow(0 2px 14px #000a)}"+
"@keyframes glA{to{transform:translate(48%,42%) scale(1.25)}}@keyframes glB{to{transform:translate(-44%,-46%) scale(1.18)}}@keyframes glS{to{transform:translateX(100%)}}@keyframes glP{0%,100%{transform:scale(.85) rotate(0);opacity:.7}50%{transform:scale(1.1) rotate(18deg);opacity:1}}"+
".gload~.md{font:14px system-ui,sans-serif;color:#9a9a9a}"+
"@media (prefers-reduced-motion:reduce){.gload i,.gload::after,.gload b{animation:none}}";(document.head||document.documentElement).appendChild(st)})();
w.XMM_GEN={image:image,video:video,apiOn:apiOn,setApi:setApi,api:apiImage,_gradioRun:gradioRun,_pickEndpoint:pickEndpoint};
})();
