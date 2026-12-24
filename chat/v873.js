/* v873: phone sidebar closed + pill, Images + Explore buttons, free image servers with broken-image check. */
(function(){"use strict";
var d=document,w=window;
function $(i){return d.getElementById(i)}
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function svg(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
var I={menu:svg('<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15"/>'),
 nw:svg('<path d="M12 4H7a3 3 0 00-3 3v10a3 3 0 003 3h10a3 3 0 003-3v-5"/><path d="M17.5 3.8a1.9 1.9 0 012.7 2.7L13 13.7l-3.5.8.8-3.5z"/>'),
 img:svg('<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5"/>'),
 exp:svg('<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
 plus:svg('<path d="M12 5v14M5 12h14"/>'),mic:svg('<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>'),
 x:svg('<path d="M6 6l12 12M18 6L6 18"/>'),dl:svg('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'),
 spark:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 6.3L21 10l-6.8 1.7L12 18l-2.2-6.3L3 10l6.8-1.7z"/></svg>'};
function wide(){return w.matchMedia("(min-width:900px)").matches}
function toast(t){try{w.XMM_API&&XMM_API.toast(t)}catch(e){}}

/* ================= free image servers (names hidden: "server 1", "server 2") ================= */
var SVGGEN=w.XMM_RACE,SRV=[
 function(p,W,H,s){return "https://image.pollinations.ai/prompt/"+encodeURIComponent(p)+"?width="+W+"&height="+H+"&seed="+s+"&nologo=true&model=flux&private=true"},
 function(p,W,H,s){return "https://image.pollinations.ai/prompt/"+encodeURIComponent(p)+"?width="+W+"&height="+H+"&seed="+(s+7)+"&nologo=true&model=turbo&private=true"}];
function status(t){var e=d.querySelectorAll(".gen .gw");if(e.length)e[e.length-1].textContent=t;var s=$("g873st");if(s)s.textContent=t}
function loadImg(src){return new Promise(function(res,rej){var i=new Image();i.onload=function(){res(i)};i.onerror=function(){rej(new Error("img"))};i.src=src})}
function tm(ms,sig){return new Promise(function(_,rej){setTimeout(function(){rej(new Error("timeout"))},ms)})}
/* the "AI check": it must be a real picture, big enough, not blank, not a provider error image */
function looksOk(im){
 var W=im.naturalWidth,H=im.naturalHeight;if(W<256||H<256)return false;
 var c=d.createElement("canvas");c.width=32;c.height=32;var x=c.getContext("2d");x.drawImage(im,0,0,32,32);
 var px;try{px=x.getImageData(0,0,32,32).data}catch(e){return true}
 var n=0,sum=0,sq=0;for(var i=0;i<px.length;i+=4){var l=(px[i]+px[i+1]+px[i+2])/3;sum+=l;sq+=l*l;n++}
 var m=sum/n,v=sq/n-m*m;return v>25}
function tag(im,W,H){
 var c=d.createElement("canvas");c.width=W;c.height=H;var x=c.getContext("2d");x.drawImage(im,0,0,W,H);
 return loadImg("/chat/icon-192.png?v=1151").catch(function(){return null}).then(function(ic){
  var k=Math.max(W,H)/1024,bh=Math.round(66*k),fs=Math.round(28*k),r=Math.round(18*k);
  x.font="600 "+fs+"px system-ui,sans-serif";
  var tw=x.measureText("xmm-ai.com").width,bw=Math.max(Math.round(340*k),Math.round(tw+bh+34*k)),bx=W-bw,by=H-bh;
  x.fillStyle="#3a3a3a";x.beginPath();x.moveTo(bx+r,by);x.lineTo(W,by);x.lineTo(W,H);x.lineTo(bx,H);x.lineTo(bx,by+r);x.arcTo(bx,by,bx+r,by,r);x.closePath();x.fill();
  var is=Math.round(bh*.62),sx=bx+Math.round((bw-(is+12*k+tw))/2);
  if(ic)try{x.drawImage(ic,sx,by+Math.round((bh-is)/2),is,is)}catch(e){}
  x.fillStyle="#fff";x.textBaseline="middle";x.fillText("xmm-ai.com",sx+is+12*k,by+bh/2+1);
  return new Promise(function(res,rej){c.toBlob(function(b){b?res(URL.createObjectURL(b)):rej(new Error("blob"))},"image/png")})})}
function tryServer(n,p,W,H){
 var seed=Math.floor(Math.random()*1e6),url=SRV[n](p,W,H,seed);
 var go=fetch(url,{referrerPolicy:"no-referrer"}).then(function(r){
  if(!r.ok)throw new Error("http");var ct=r.headers.get("content-type")||"";if(ct.indexOf("image")<0)throw new Error("type");return r.blob()}).then(function(b){
  if(b.size<4000)throw new Error("small");var u=URL.createObjectURL(b);
  return loadImg(u).then(function(im){if(!looksOk(im))throw new Error("bad");return tag(im,im.naturalWidth,im.naturalHeight)})});
 return Promise.race([go,tm(70000)])}
w.XMM_RACE=async function(prompt,W,H,sig){
 w.XMM_IMG_SRC=null;w.XMM_IMG_KIND="";w.XMM_TAG_OVERLAY=false;
 W=W||1024;H=H||1024;
 for(var n=0;n<SRV.length;n++){
  try{var u=await tryServer(n,prompt,W,H);w.XMM_IMG_KIND="png";return u}
  catch(e){status(n<SRV.length-1?"Server "+(n+1)+" is busy, using server "+(n+2)+"…":"Servers are busy, drawing it a different way…")}}
 if(SVGGEN){try{var r=await SVGGEN(prompt,W,H,sig);if(r)return r}catch(e){}}
 return placeholder(prompt,W,H)};
w.XMM_PHOTO=w.XMM_RACE;
/* never an error: last resort is always a drawn SVG */
function placeholder(p,W,H){
 w.XMM_IMG_KIND="svg";w.XMM_TAG_OVERLAY=true;var h=0;for(var i=0;i<p.length;i++)h=(h*31+p.charCodeAt(i))|0;h=Math.abs(h)%360;
 var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl('+h+',70%,55%)"/><stop offset="1" stop-color="hsl('+((h+70)%360)+',70%,30%)"/></linearGradient></defs><rect width="'+W+'" height="'+H+'" fill="url(#g)"/><circle cx="'+W*.7+'" cy="'+H*.3+'" r="'+H*.16+'" fill="#fff" opacity=".35"/><path d="M0 '+H*.78+'Q'+W*.3+' '+H*.55+' '+W*.55+' '+H*.75+'T'+W+' '+H*.7+'V'+H+'H0z" fill="#000" opacity=".28"/></svg>';
 return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s)}

/* ================= sidebar: pill on phones, Images + Explore buttons ================= */
var pill;
function press(sel){var b=d.querySelector(sel);if(b)b.click()}
function buildPill(){
 if($("g873p"))return;pill=d.createElement("div");pill.id="g873p";
 pill.innerHTML='<button type="button" data-p="menu" aria-label="Open sidebar">'+I.menu+'</button><button type="button" data-p="new" aria-label="New chat">'+I.nw+'</button>';
 d.body.appendChild(pill);
 pill.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.dataset.p==="menu")press('#g870 [data-a="toggle"]');else{closePages();press('#g870 [data-a="new"]')}})}
function addBtns(){
 var s=$("g870");if(!s||s.querySelector('[data-a="images"]'))return;
 var sr=s.querySelector('[data-a="search"]');if(!sr)return;
 function mk(a,ic,l){var b=d.createElement("button");b.type="button";b.dataset.a=a;b.title=l;b.innerHTML=ic+'<span class="l">'+l+'</span>';return b}
 sr.before(mk("explore",I.exp,"Explore"));sr.before(mk("images",I.img,"Media"));
 /* Images sits on top of Explore */
 var im=s.querySelector('[data-a="images"]'),ex=s.querySelector('[data-a="explore"]');ex.before(im);
 s.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var a=b.dataset.a;
  if(a==="images"){(w.XMM_HUB?w.XMM_HUB.open():openImages());if(!wide())press('#g870 [data-a="toggle"]')}
  else if(a==="explore"){openExplore();if(!wide())press('#g870 [data-a="toggle"]')}
  else if(a==="new"||a==="open"||a==="search")closePages()})}

/* ================= pages ================= */
function closePages(){["g873i","g873x","g874"].forEach(function(i){var e=$(i);if(e)e.classList.remove("on")});d.body.classList.remove("g873pg")}
function page(id,html){var e=$(id);if(!e){e=d.createElement("section");e.id=id;e.className="g873pgs";d.body.appendChild(e)}e.innerHTML=html;return e}
function show(e){["g873i","g873x","g874"].forEach(function(i){var o=$(i);if(o&&o!==e)o.classList.remove("on")});e.classList.add("on");d.body.classList.add("g873pg")}

/* ---- Explore: MCP servers + plugins ---- */
function openExplore(){
 var mcp=w.XMM_MCP&&XMM_MCP.plugins?XMM_MCP.plugins():[];
 var e=page("g873x",'<header><button type="button" class="bk" data-x="close" aria-label="Back">'+I.x+'</button><h1>Explore</h1></header><div class="bd">'+
 '<p class="sub">Give the AI more tools. Connect your own MCP servers or add plugins.</p>'+
 '<div class="cards">'+
 '<button type="button" class="cd" data-x="mcp"><b>MCP servers</b><span>Add a custom MCP server by URL (Claude, OpenAI or any MCP server) so the AI can use its tools.</span></button>'+
 '<button type="button" class="cd" data-x="plug"><b>Plugins</b><span>Upload a .html, .py or .js plugin, or let the AI build one for you.</span></button>'+
 '<button type="button" class="cd" data-x="mk"><b>Make a plugin with AI</b><span>Describe what you want and the AI writes the plugin and adds it.</span></button></div>'+
 '<h2>Your plugins</h2><div class="pl">'+(mcp.length?mcp.map(function(p){return '<div class="pr"><span>'+esc(p.name)+'</span><em>'+(p.on?"On":"Off")+'</em></div>'}).join(""):'<div class="em">No plugins yet.</div>')+'</div></div>');
 e.onclick=function(ev){var b=ev.target.closest("[data-x]");if(!b)return;var a=b.dataset.x;
  if(a==="close"){closePages();return}
  if(a==="mcp"){try{XMM_MCP.open()}catch(x){toast("MCP is still loading, try again")}}
  else if(a==="plug"){try{XMM_PLUGINS.open()}catch(x){toast("Plugins are still loading, try again")}}
  else if(a==="mk"){closePages();var i=$("in")||d.querySelector("textarea");if(i){i.value="Make me a plugin that ";i.focus()}}};
 show(e)}

/* ---- Images: Gemini-style page ---- */
var TABS=["Featured","Restyle","Design","Visualise","By creators","Animate"];
var CARDS=[["Neon city","neon cyberpunk city street at night, rain, vivid glow","linear-gradient(160deg,#1a1f5c,#7a2cff 60%,#ff4fa3)"],
 ["Inversion grid","black and white astronaut helmet portrait, mirrored grid poster","linear-gradient(160deg,#2b2f3a,#8c93a8)"],
 ["Bloom","colorful swirling abstract flowers, glowing bokeh, vibrant","linear-gradient(160deg,#ff7a45,#3a7bff 60%,#16c79a)"],
 ["Clay world","cute 3D clay island with tiny houses, soft studio light","linear-gradient(160deg,#bff0ff,#52b5e6)"],
 ["Anime sky","anime style girl on a hill under a huge sunset sky","linear-gradient(160deg,#ffc9e8,#ff7ec0 60%,#7a5cff)"],
 ["Retro poster","bold retro travel poster of a mountain lake","linear-gradient(160deg,#ff6a4a,#c4260f)"]];
var busy=false,RATIO="1:1",RS={"1:1":[1024,1024],"16:9":[1280,720],"9:16":[720,1280]},HK="xmm.g873h";
function hist(){try{return JSON.parse(localStorage.getItem(HK)||"[]")}catch(e){return[]}}
function saveH(p,src){try{var i=new Image();i.onload=function(){var c=d.createElement("canvas"),k=320/Math.max(i.naturalWidth,i.naturalHeight);c.width=Math.round(i.naturalWidth*k)||320;c.height=Math.round(i.naturalHeight*k)||320;c.getContext("2d").drawImage(i,0,0,c.width,c.height);var h=hist();h.unshift({p:p,t:c.toDataURL("image/jpeg",.7)});localStorage.setItem(HK,JSON.stringify(h.slice(0,12)));var r=$("g873r");if(r)r.innerHTML=rail()};i.src=src}catch(e){}}
function rail(){var h=hist();return h.map(function(x,i){return '<button type="button" class="cc mine" data-i="mine" data-n="'+i+'" style="background:url('+x.t+') center/cover"><span class="nm">'+esc(x.p.slice(0,34))+'</span></button>'}).join("")+CARDS.map(function(c,i){return '<button type="button" class="cc" data-i="card" data-n="'+i+'" style="background:'+c[2]+'"><span class="nm">'+esc(c[0])+'</span></button>'}).join("")}
function openImages(){
 var e=page("g873i",'<div class="bgfx"></div><header><button type="button" class="bk" data-i="close" aria-label="Back">'+I.x+'</button><nav class="tabs">'+TABS.map(function(t,i){return '<button type="button" class="'+(i?"":"on")+'" data-i="tab">'+t+'</button>'}).join("")+'</nav></header>'+
 '<main class="stage" id="g873s"><div class="main" id="g873m"><div class="ic">'+I.img+'</div><h2>Start with an idea or photo</h2><p>Describe what you’d like to see or drop in a photo</p></div>'+
 '<div class="rail" id="g873r">'+rail()+'</div></main>'+
 '<footer class="bar"><textarea id="g873t" rows="1" placeholder="Describe your image"></textarea><div class="row"><button type="button" class="pl" data-i="plus" aria-label="Add">'+I.plus+'</button><span class="chip">'+I.img+'Images</span><button type="button" class="ar" data-i="ratio" aria-label="Shape">1:1</button><i></i><button type="button" class="mc" data-i="mic" aria-label="Voice">'+I.mic+'</button><button type="button" class="go" data-i="go" aria-label="Generate">'+I.spark+'</button></div></footer>');
 var ta=e.querySelector("#g873t");
 ta.addEventListener("keydown",function(ev){if(ev.key==="Enter"&&!ev.shiftKey){ev.preventDefault();gen(ta.value)}});
 e.onclick=function(ev){var b=ev.target.closest("[data-i]");if(!b)return;var a=b.dataset.i;
  if(a==="close")closePages();
  else if(a==="tab"){e.querySelectorAll(".tabs button").forEach(function(x){x.classList.toggle("on",x===b)})}
  else if(a==="card"){var c=CARDS[+b.dataset.n];ta.value=c[1];gen(c[1])}
  else if(a==="go")gen(ta.value);
  else if(a==="ratio"){var k=Object.keys(RS);RATIO=k[(k.indexOf(RATIO)+1)%k.length];b.textContent=RATIO}
  else if(a==="mine"){var x=hist()[+b.dataset.n];if(x){ta.value=x.p;showRes(x.t,x.p,"jpg",false)}}
  else if(a==="plus"){ta.focus();toast("Describe your idea in the box")}
  else if(a==="mic")mic(ta)};
 show(e)}
function mic(ta){var R=w.SpeechRecognition||w.webkitSpeechRecognition;if(!R){toast("Voice input is not supported here");return}
 try{var r=new R();r.interimResults=false;r.onresult=function(ev){ta.value=(ta.value+" "+ev.results[0][0].transcript).trim()};r.start()}catch(e){}}
function gen(p){
 p=String(p||"").trim();if(!p||busy)return;busy=true;
 var m=$("g873m");
 m.className="main gen";m.style.aspectRatio=RS[RATIO][0]+"/"+RS[RATIO][1];
 m.innerHTML='<div class="vid"><i class="v1"></i><i class="v2"></i><i class="v3"></i><u class="sc"></u><div class="tm"><span id="g873st">Starting…</span><b id="g873pc">0%</b></div><div class="pb"><i id="g873pb"></i></div></div>';
 var t0=Date.now(),iv=setInterval(function(){var s=(Date.now()-t0)/1000,pc=Math.min(94,Math.round(100*(1-Math.exp(-s/14))));
  var a=$("g873pb"),b=$("g873pc");if(a)a.style.width=pc+"%";if(b)b.textContent=pc+"%";
  var st=$("g873st");if(st&&/^(Starting|Warming|Painting|Adding|Polishing)/.test(st.textContent))st.textContent=s<4?"Warming up the canvas…":s<10?"Painting the picture…":s<20?"Adding the details…":"Polishing pixels…"},300);
 var src=null;
 Promise.resolve(w.XMM_RACE(p+", high quality, detailed, sharp, well composed",RS[RATIO][0],RS[RATIO][1])).then(function(s){src=s}).catch(function(){}).then(function(){
  clearInterval(iv);busy=false;if(!src)src=placeholder(p,1024,1024);
  showRes(src,p,w.XMM_IMG_KIND||"png",w.XMM_TAG_OVERLAY);saveH(p,src);try{w.XMM_LIB&&w.XMM_IMG_KIND!=="svg"&&XMM_LIB.addFromUrl("image",p.slice(0,40),src)}catch(e){}})}
function showRes(src,p,kind,ov){var m=$("g873m");m.style.aspectRatio=RS[RATIO][0]+"/"+RS[RATIO][1];
  m.className="main done";
  m.innerHTML='<div class="res"><img alt="'+esc(p)+'" src="'+esc(src)+'">'+(ov?'<span class="xt"><img src="/chat/icon-192.png?v=1151" alt="">xmm-ai.com</span>':"")+'</div><div class="acts"><a class="dl" href="'+esc(src)+'" download="xmmai-image.'+kind+'">'+I.dl+'Save</a><button type="button" class="rd">Redo</button></div>';
  m.querySelector(".rd").onclick=function(){gen(p)}}

function boot(){if(!d.body||!$("g870")){setTimeout(boot,300);return}buildPill();addBtns()}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",boot);else boot();
w.XMM_G873={images:openImages,explore:openExplore,close:closePages,page:page,show:show};
})();
