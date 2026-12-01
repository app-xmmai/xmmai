/* XMM AI xd.js — new PC UI (video reference). Desktop only: wide screen + mouse. Phones/tablets keep their own UI.
   The visible app is the shadow-DOM layer from v316.js, so this file adds its styles + elements into that shadow root. */
(function(){
"use strict";
var D=document,R=D.documentElement;
var MQ=matchMedia("(min-width:901px) and (hover:hover) and (pointer:fine)");
function isDesk(){return MQ.matches}
function svg(p,cls){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'+(cls?' class="'+cls+'"':'')+'>'+p+'</svg>'}
var P={
 search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
 brain:'<path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/><path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/><path d="M3.477 10.896a4 4 0 0 1 .585-.396"/><path d="M19.938 10.5a4 4 0 0 1 .585.396"/><path d="M6 18a4 4 0 0 1-1.967-.516"/><path d="M19.967 17.484A4 4 0 0 1 18 18"/>',
 scope:'<path d="m10.065 12.493-6.18 1.318a.934.934 0 0 1-1.108-.702l-.537-2.15a1.07 1.07 0 0 1 .691-1.265l13.504-4.44"/><path d="m13.56 11.747 4.332-.924"/><path d="m16 21-3.105-6.21"/><path d="M16.485 5.94a2 2 0 0 1 1.455-2.425l1.09-.272a1 1 0 0 1 1.212.727l1.515 6.06a1 1 0 0 1-.727 1.213l-1.09.272a2 2 0 0 1-2.425-1.455z"/><path d="m6.158 8.633 1.114 4.456"/><path d="m8 21 3.105-6.21"/><circle cx="12" cy="13" r="2"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/>',
 chat:'<path d="M21 12a8 8 0 0 1-11.7 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>',
 bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.6"/><path d="m21 15-4.5-4.5L5 21"/>',
 code:'<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
 book:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3Z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
 plug:'<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0Z"/><path d="M12 18v4"/>',
 cam:'<path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.5" r="3.6"/>',
 up:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 16V8M8.5 11.5 12 8l3.5 3.5"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>'
};

/* ---------------- shadow-DOM styles (desktop) ---------------- */
var SH=[
"@media all{",
":host{--b0:#181818;--b1:#181818;--b2:#343434;--b3:#2f2f2f;--b4:#262626;--ln:#2a2a2a;--ln2:#232323;--tx:#f1f1f1;--tx2:#d6d6d6;--mu:#8c8c8c;--ph:#8e8e8e;--ac:#4d73dc;--bl:#2f8bff}",
"#v3Side{--sw:260px;border-right:1px solid #222;transition:margin-left .38s cubic-bezier(.22,1,.36,1)}",
".v3-sh{height:56px;padding:0 12px 0 16px;gap:0}",
".v3-sh .v3-ib{margin-left:0}",
".v3-wm{order:0;font-size:0!important;width:26px;height:26px;border-radius:8px;background:url(icon.svg?v=gpu6) center/cover no-repeat;transition:transform .55s cubic-bezier(.22,1,.36,1)}",
"#v3Col{order:2;margin-left:auto!important}",
".v3-ib{border-radius:9px;transition:background .18s,color .18s,transform .18s}.v3-ib:active{transform:scale(.92)}",
".v3-nav{padding:6px 0 0}",
".v3-nav button{height:36px;margin:0 10px 2px;border-radius:10px;gap:12px;font:500 14.5px var(--sans);transition:background .16s,transform .16s}",
".v3-nav button svg{width:20px;height:20px;color:#ececec}",
".v3-nav button:active{transform:scale(.985)}",
".v3-nav button kbd{font:400 12.5px var(--sans);color:#767676;margin-left:2px}",
".v3-nav button.on{background:#2b2b2b}",
".v3-lh{margin:18px 10px 6px 20px}",
"#v3Lbl span{font-size:0}#v3Lbl span::before{content:'History';font-size:12.5px;font-weight:500;color:#8c8c8c;letter-spacing:.2px}",
"#v3Lbl svg{display:none}",
".v3-list{padding:0 0 8px}",
".v3-ci{height:34px;margin:1px 10px;width:calc(100% - 20px);border-radius:10px;gap:8px;padding:0 8px 0 10px;font-size:14.5px;animation:xdRow .35s cubic-bezier(.22,1,.36,1) both;transition:background .16s}",
".v3-ci i{display:none}",
".v3-ci.on::after{content:'';order:2;flex:none;width:7px;height:7px;border-radius:50%;background:var(--bl);margin-right:2px}",
".v3-ci .d{order:3;display:none!important}",
"@keyframes xdRow{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:none}}",
".v3-user{border-top:0;padding:10px 12px}",
".v3-av{background:linear-gradient(135deg,#5b8cff,#b06cff)}",
"#v3Top{background:transparent;height:56px;padding:0 18px 0 12px}",
"#v3[data-empty='0'] #v3Top{border-bottom:0}",
"#v3Main{top:56px}",
".v3-free{display:none!important}",
/* home: big icon + floating icons + heading, composer at the bottom */
"#v3Home{top:0!important;bottom:196px;transform:none!important;flex-direction:column;align-items:center;justify-content:center;gap:14px}",
"#v3Home h1{display:none}",
"#xdHero{display:flex;flex-direction:column;align-items:center;gap:10px;pointer-events:none}",
"#xdStage{position:relative;width:280px;height:236px;display:grid;place-items:center}",
"#xdIcon{position:relative;z-index:2;width:132px;height:132px;border-radius:34px;display:block;pointer-events:auto;cursor:pointer;box-shadow:0 22px 70px -14px rgba(110,140,255,.42),0 0 0 1px rgba(255,255,255,.07);animation:xdIconIn .9s cubic-bezier(.2,1.1,.3,1) both,xdBreath 5.5s ease-in-out 1s infinite;transition:filter .3s}",
"@keyframes xdIconIn{from{opacity:0;transform:scale(.35) rotate(-28deg)}to{opacity:1;transform:none}}",
"@keyframes xdBreath{0%,100%{transform:scale(1)}50%{transform:scale(1.045)}}",
".xd-fl{position:absolute;left:50%;top:50%;z-index:3;width:0;height:0}",
".xd-fl .pop{position:absolute;left:0;top:0;animation:xdPopOut 1.05s cubic-bezier(.2,.9,.3,1) var(--d) both;pointer-events:auto}",
".xd-fl .bob{display:grid;place-items:center;width:var(--s);height:var(--s);margin:calc(var(--s) / -2) 0 0 calc(var(--s) / -2);border-radius:19px;color:#fff;background:linear-gradient(145deg,var(--c1),var(--c2));box-shadow:0 12px 28px -8px var(--c2),inset 0 1px 0 rgba(255,255,255,.35);animation:xdFloat var(--t) ease-in-out calc(var(--d) + 1s) infinite;cursor:pointer;transition:filter .2s}",
".xd-fl svg{width:54%;height:54%;stroke-width:1.9}",
"@keyframes xdPopOut{0%{opacity:0;transform:translate(0,0) scale(.1) rotate(-70deg)}14%{opacity:1}62%{transform:translate(calc(var(--x) * 1.16),calc(var(--y) * 1.16)) scale(1.2) rotate(8deg)}100%{opacity:1;transform:translate(var(--x),var(--y)) scale(1) rotate(0)}}",
"@keyframes xdFloat{0%,100%{transform:translate(0,0) rotate(-3deg)}33%{transform:translate(5px,-10px) rotate(3deg)}66%{transform:translate(-6px,-3px) rotate(-1deg)}}",
"#xdHead2{margin:0;font:400 36px/1.15 var(--sans);letter-spacing:-.4px;color:#f4f4f4;animation:xdUp .8s cubic-bezier(.22,1,.36,1) .35s both}",
"@keyframes xdUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}",
"#v3Dock{padding:0 16px 22px;gap:14px}",
"#v3[data-empty='1'] #v3Dock{top:auto;bottom:0}",
"#xdChips{display:none;pointer-events:auto;flex-wrap:wrap;gap:10px;justify-content:center;width:min(100%,768px)}",
"#v3[data-empty='1'] #xdChips{display:flex}",
"#xdChips button{display:inline-flex;align-items:center;gap:9px;height:40px;padding:0 17px 0 13px;border-radius:999px;border:1px solid #3a3a3a;background:#1d1d1d;color:#f1f1f1;font:500 14.5px/1 var(--sans);opacity:0;animation:xdChipIn .6s cubic-bezier(.2,1.1,.3,1) var(--d) both;transition:background .18s,border-color .18s,transform .2s,box-shadow .2s}",
"#xdChips button:active{transform:scale(.96)}",
"#xdChips button svg{width:19px;height:19px;color:var(--c);transition:transform .3s cubic-bezier(.2,1.4,.4,1)}",
"@keyframes xdChipIn{from{opacity:0;transform:translateY(16px) scale(.85)}to{opacity:1;transform:none}}",
".v3-comp,#v3[data-empty='1'] .v3-comp{width:min(100%,768px);border-radius:28px;padding:16px 14px 12px 16px;background:#343434;box-shadow:0 20px 50px -24px rgba(0,0,0,.6);border:1px solid transparent;transition:border-color .25s,box-shadow .25s}",
".v3-comp:focus-within{border-color:#4b4b4b;box-shadow:0 20px 60px -22px rgba(90,130,255,.38)}",
".v3-comp textarea{min-height:30px;padding:2px 6px 0 2px}",
".v3-row{margin-top:12px;gap:8px}",
"#v3Add{width:34px;height:34px;border:1px solid #585858;border-radius:50%;color:#f1f1f1;transition:background .18s,transform .25s cubic-bezier(.2,1.4,.4,1)}",
".v3-seg{background:transparent;border:1px solid #444;border-radius:999px;padding:2px;margin-left:2px}",
".v3-seg button{height:28px;border-radius:999px;font-size:13.5px}.v3-seg button.on{background:#444}",
"#v3[data-empty='0'] .v3-model{display:inline-block}#v3[data-empty='0'] .v3-seg{display:flex}",
".v3-go,.v3-go.send{width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#4d73dc,#3a58b8);color:#fff;box-shadow:0 6px 18px -6px rgba(77,115,220,.75);transition:transform .2s cubic-bezier(.2,1.4,.4,1),filter .2s}",
".v3-foot{display:none!important}",
".v3-nav button kbd{display:none!important}",
"*{font-family:\"Montserrat\",system-ui,sans-serif!important}",
".v3-ci.on{background:#2f2f2f}",
".v3-ci .d{display:grid!important}",
".v3-nav button:hover svg{animation:xdSpin360 .6s cubic-bezier(.3,1.4,.5,1)}",
".v3-nav button[data-n='new']:hover svg{animation:xdPencil .6s ease-in-out}",
".v3-nav button[data-n='search']:hover svg{animation:xdSpin360 .7s linear}",
".v3-nav button[data-n='media']:hover svg,.v3-nav button[data-n='plugins']:hover svg{animation:xdJump .5s ease-out}",
"@keyframes xdSpin360{to{transform:rotate(360deg)}}",
"@keyframes xdJump{0%,100%{transform:translateY(0)}40%{transform:translateY(-6px)}70%{transform:translateY(1px)}}",
"@keyframes xdPencil{0%,100%{transform:translate(0,0) rotate(0)}25%{transform:translate(2px,-2px) rotate(8deg)}60%{transform:translate(-2px,2px) rotate(-8deg)}}",
".v3-seg [data-m='code'],.v3-nav button[data-n='code'],.v3-nav button[data-n='projects']{display:none!important}",
".v3-seg{display:none!important}",
"@media (max-width:900px){#xdStage{width:240px;height:200px;transform:scale(.88)}#xdIcon{width:104px;height:104px;border-radius:28px}#xdHead2{font-size:28px}#v3Home{bottom:210px}#xdChips{gap:8px}#xdChips button{height:36px;font-size:13.5px;padding:0 13px 0 10px}.v3-comp,#v3[data-empty='1'] .v3-comp{border-radius:24px;padding:12px 10px 10px 14px}#v3Dock{padding:0 10px 14px}.v3-nav button kbd{display:none}}",
"}"
].join("\n");

/* ---------------- helpers ---------------- */
function host(){return D.getElementById("v3host")}
function root(){var h=host();return h&&h.shadowRoot}
function fill(t){var m=D.getElementById("msg")||D.querySelector("#v3host textarea");var r=root();var ta=(r&&r.getElementById("v3In"))||m;if(!ta)return;ta.value=t;ta.dispatchEvent(new Event("input",{bubbles:true}));ta.focus();try{ta.setSelectionRange(t.length,t.length)}catch(e){}}
function navBtn(n){var r=root();return r&&r.querySelector('#v3Nav button[data-n="'+n+'"]')}
function clickLight(sel){var e=D.querySelector(sel);if(e){e.click();return true}return false}

var CHIPS=[
 ["Discover","compass","#4da3ff",function(){fill("Tell me something fascinating I probably don't know yet")}],
 ["Ask anything","chat","#b78cff",function(){fill("");var r=root();var t=r&&r.getElementById("v3In");if(t)t.focus()}],
 ["Take action","bolt","#ffb547",function(){fill("Help me get this done step by step: ")}],
 ["Create images","image","#ff6fa8",function(){if(!clickLight('#chatNav [data-act="image"]'))fill("Make an image of ")}]
];
var FLOAT=[
 {p:"search",c1:"#4da3ff",c2:"#2563eb",x:-128,y:-52,s:56,d:".55s",t:"4.4s",tip:"Search the web",fn:function(){fill("Search the web for ")}},
 {p:"brain",c1:"#f472b6",c2:"#c026d3",x:122,y:-70,s:60,d:".75s",t:"5s",tip:"Think it through",fn:function(){fill("Think this through carefully: ")}},
 {p:"scope",c1:"#fbbf24",c2:"#ea580c",x:112,y:62,s:54,d:".95s",t:"4.8s",tip:"Explore",fn:function(){fill("Explore and explain: ")}}
];

function buildHero(r){
 var home=r.getElementById("v3Home");if(!home||r.getElementById("xdHero"))return;
 var h=D.createElement("div");h.id="xdHero";
 var fl=FLOAT.map(function(f,i){return '<div class="xd-fl" data-i="'+i+'" style="--x:'+f.x+'px;--y:'+f.y+'px;--s:'+f.s+'px;--d:'+f.d+';--t:'+f.t+';--c1:'+f.c1+';--c2:'+f.c2+'"><div class="pop"><div class="bob" aria-label="'+f.tip+'">'+svg(P[f.p])+'</div></div></div>'}).join("");
 h.innerHTML='<div id="xdStage"><img id="xdIcon" src="icon.svg?v=gpu6" alt="XMM AI" draggable="false">'+fl+'</div><h2 id="xdHead2">Where should we start?</h2>';
 home.appendChild(h);
 h.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".xd-fl");if(b){FLOAT[+b.dataset.i].fn();return}
  if(e.target.id==="xdIcon"){replay(r)}});
}
function replay(r){var h=r.getElementById("xdHero");if(!h)return;var n=h.cloneNode(true);h.parentNode.replaceChild(n,h);n.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".xd-fl");if(b){FLOAT[+b.dataset.i].fn();return}if(e.target.id==="xdIcon")replay(r)})}
function buildChips(r){
 var dock=r.getElementById("v3Dock"),comp=r.getElementById("v3Comp");if(!dock||!comp||r.getElementById("xdChips"))return;
 var c=D.createElement("div");c.id="xdChips";
 c.innerHTML=CHIPS.map(function(x,i){return '<button type="button" data-i="'+i+'" style="--c:'+x[2]+';--d:'+(1.1+i*.09).toFixed(2)+'s">'+svg(P[x[1]])+'<span>'+x[0]+'</span></button>'}).join("");
 c.addEventListener("click",function(e){var b=e.target.closest("button");if(b)CHIPS[+b.dataset.i][3]()});
 dock.insertBefore(c,comp);
}
function buildNav(r){
 var nav=r.getElementById("v3Nav");if(!nav)return;
 var n=nav.querySelector('button[data-n="new"] span');if(n&&n.textContent==="New")n.textContent="New chat";
 function hint(b,t){if(b&&!b.querySelector("kbd")){var k=D.createElement("kbd");k.textContent=t;b.appendChild(k)}}
 
 function add(k,label,icon){if(nav.querySelector('[data-n="'+k+'"]'))return;var b=D.createElement("button");b.type="button";b.dataset.n=k;b.innerHTML=svg(P[icon])+"<span>"+label+"</span>";nav.appendChild(b);return b}
 var m=add("media","Media","image");if(m)m.addEventListener("click",function(e){e.stopPropagation();openImagine()});
 add("plugins","MCP servers","plug");
}
var obs=null;
function apply(){
 var r=root();if(!r||!r.getElementById("v3"))return false;
 if(!r.getElementById("xd-sh")){var s=D.createElement("style");s.id="xd-sh";s.textContent=SH;r.appendChild(s)}
 R.classList.add("xd");buildHero(r);buildChips(r);buildNav(r);
 return true;
}
function boot(){
 var t=0,iv=setInterval(function(){t++;if(apply()||t>120){clearInterval(iv);if(root()){obs=new MutationObserver(function(){clearTimeout(obs._t);obs._t=setTimeout(apply,60)});obs.observe(root(),{childList:true,subtree:true})}}},100);
}
try{MQ.addEventListener("change",apply)}catch(e){MQ.addListener&&MQ.addListener(apply)}

/* ---------------- keyboard shortcuts (PC) ---------------- */
D.addEventListener("keydown",function(e){
 if(!(e.ctrlKey||e.metaKey))return;
 var k=(e.key||"").toLowerCase();
 if(k==="k"&&!e.shiftKey){var b=navBtn("search");if(b){e.preventDefault();b.click()}}
 else if(k==="o"&&e.shiftKey){var n=navBtn("new");if(n){e.preventDefault();n.click()}}
},true);

/* ---------------- "Add media and files" window (PC only; phones keep the normal picker) ---------------- */
var up=null,KEY="xmm.xd.recent";
function recent(){try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){return[]}}
function remember(files){[].forEach.call(files||[],function(f){if(f&&/^image\//.test(f.type))thumb(f,function(u){var a=recent().filter(function(x){return x!==u});a.unshift(u);saveRecent(a)})})}
D.addEventListener("change",function(e){var t=e.target;if(t&&t.type==="file"&&t.files&&t.files.length)remember(t.files)},true);
D.addEventListener("drop",function(e){if(e.dataTransfer&&e.dataTransfer.files)remember(e.dataTransfer.files)},true);
D.addEventListener("paste",function(e){var f=[];[].forEach.call((e.clipboardData&&e.clipboardData.items)||[],function(i){var x=i.kind==="file"&&i.getAsFile();if(x)f.push(x)});remember(f)},true);

var _clk=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){try{if(this.type==="file"&&!this.__xr){this.__xr=1;this.addEventListener("change",function(){remember(this.files)})}}catch(e){}return _clk.apply(this,arguments)};
var _hv={};
function harvest(done){var L=[].slice.call(D.querySelectorAll("#msgs .m-atts img,#msgs .m-uw img,#attBar img,#attachments img,.att img,.m-atts img")).filter(function(i){return /^(data:image|blob:)/.test(i.src)&&i.naturalWidth&&!_hv[i.src.length+":"+i.src.slice(-60)]});if(!L.length)return;var a=recent(),ch=0;L.forEach(function(im){_hv[im.src.length+":"+im.src.slice(-60)]=1;try{var c=D.createElement("canvas"),m=360,k=Math.min(1,m/Math.max(im.naturalWidth,im.naturalHeight));c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);var u=c.toDataURL("image/jpeg",.72);a=a.filter(function(x){return x!==u});a.unshift(u);ch=1}catch(e){}});if(ch){saveRecent(a);done&&done()}}
function saveRecent(a){try{localStorage.setItem(KEY,JSON.stringify(a.slice(0,8)))}catch(e){try{localStorage.setItem(KEY,JSON.stringify(a.slice(0,3)))}catch(e2){}}}
function thumb(file,cb){var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var c=D.createElement("canvas"),m=360,s=Math.min(1,m/Math.max(im.width,im.height));c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);try{cb(c.toDataURL("image/jpeg",.72))}catch(e){}};im.onerror=function(){};im.src=fr.result};fr.onerror=function(){};fr.readAsDataURL(file)}
function feed(files){
 var i=D.createElement("input");i.type="file";i.multiple=true;i.className="xmm-file";i.hidden=true;
 try{var dt=new DataTransfer();[].forEach.call(files,function(f){dt.items.add(f)});i.files=dt.files}catch(e){}
 D.body.appendChild(i);i.dispatchEvent(new Event("change",{bubbles:true}));setTimeout(function(){i.remove()},2000);
 closeUp();
}
function pick(capture){var i=D.createElement("input");i.type="file";i.multiple=true;if(capture)i.accept="image/*";i.style.cssText="position:fixed;left:-9999px;opacity:0";
 i.addEventListener("click",function(e){e.stopPropagation()});i.addEventListener("change",function(){if(i.files&&i.files.length)feed(i.files);setTimeout(function(){i.remove()},500)});D.body.appendChild(i);i.click()}
function dataToFile(u,n){var a=u.split(","),m=/:(.*?);/.exec(a[0])[1],b=atob(a[1]),l=b.length,u8=new Uint8Array(l);while(l--)u8[l]=b.charCodeAt(l);return new File([u8],n,{type:m})}
function grid(tab,again){
 var g=up.querySelector(".grid");if(tab!=="creations"&&!again)harvest(function(){grid(tab,1)});var a=tab==="creations"?[]:recent();
 var h='<button class="cam" type="button" aria-label="Camera">'+svg(P.cam)+'</button>';
 if(tab==="creations"){var cr=myGenerated();if(!cr.length){g.innerHTML=h+'<span class="em">Images you make with XMM AI show up here</span>';return}for(var j=0;j<Math.min(cr.length,12);j++)h+='<button class="th" type="button" data-u="'+cr[j].replace(/"/g,"&quot;")+'" aria-label="Creation"><img alt="" draggable="false" src="'+cr[j].replace(/"/g,"&quot;")+'"></button>';g.innerHTML=h;markSel();return}
 for(var i=0,N=isDesk()?6:Math.min(Math.max(a.length,5),12);i<N;i++)h+=a[i]?'<button class="th" type="button" data-i="'+i+'" aria-label="Recent upload"><img alt="" draggable="false" src="'+a[i]+'"></button>':'<span class="sk"></span>';
 g.innerHTML=h;markSel();
}
function buildUp(){
 up=D.createElement("div");up.id="xdUp";
 up.innerHTML='<div class="card" role="dialog" aria-modal="true" aria-label="Add media and files"><div class="addbar"><div><button class="addgo" type="button">Add <b>0</b> selected</button></div></div><div class="hd"><div><h3>Add media and files</h3><p class="sub">Upload whatever you want</p></div><button class="x" type="button" aria-label="Close">'+svg(P.x)+'</button></div>'+
 '<div class="drop" tabindex="0">'+svg(P.up)+'<span>Click to browse, or drag &amp; drop here</span></div>'+
 '<div class="tabs"><span class="on" data-t="recent">Recent uploads</span><span data-t="creations" style="cursor:pointer">Creations</span></div><div class="grid"></div></div>';
 D.body.appendChild(up);
 up.addEventListener("pointerdown",function(e){if(e.target===up)closeUp()});
 up.querySelector(".x").onclick=closeUp;up.querySelector(".addgo").onclick=addSel;
 var drop=up.querySelector(".drop");
 drop.onclick=function(){pick(false)};
 drop.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();pick(false)}};
 ["dragenter","dragover"].forEach(function(t){drop.addEventListener(t,function(e){e.preventDefault();drop.classList.add("over")})});
 ["dragleave","drop"].forEach(function(t){drop.addEventListener(t,function(e){e.preventDefault();drop.classList.remove("over")})});
 drop.addEventListener("drop",function(e){if(e.dataTransfer&&e.dataTransfer.files.length){e.stopPropagation();feed(e.dataTransfer.files)}});
 up.querySelector(".tabs").addEventListener("click",function(e){var s=e.target.closest("span[data-t]");if(!s)return;[].forEach.call(up.querySelectorAll(".tabs span"),function(x){x.classList.toggle("on",x===s)});grid(s.dataset.t)});
 up.querySelector(".grid").addEventListener("click",function(e){
  if(e.target.closest(".cam")){pick(true);return}
  if(up.classList.contains("mob")){var mt=e.target.closest(".th");if(!mt)return;var k=mt.dataset.u?"c:"+mt.dataset.u:"r:"+mt.dataset.i,ix=-1;sel.forEach(function(x,n){if(x.k===k)ix=n});if(ix>=0)sel.splice(ix,1);else sel.push({k:k,u:mt.dataset.u||null,r:mt.dataset.u?null:recent()[+mt.dataset.i]});markSel();return}
  var cu=e.target.closest(".th[data-u]");if(cu){fetch(cu.dataset.u).then(function(r){return r.blob()}).then(function(b){feed([new File([b],"creation.png",{type:b.type||"image/png"})])}).catch(function(){});return}var t=e.target.closest(".th");if(t){var a=recent();var u=a[+t.dataset.i];if(u)feed([dataToFile(u,"recent-"+(+t.dataset.i+1)+".jpg")])}});
}
var sel=[];
function markSel(){if(!up)return;[].forEach.call(up.querySelectorAll(".th"),function(t){var k=t.dataset.u?"c:"+t.dataset.u:"r:"+t.dataset.i;t.classList.toggle("sel",sel.some(function(x){return x.k===k}))});var b=up.querySelector(".addbar");b.classList.toggle("on",sel.length>0);b.querySelector(".addgo b").textContent=sel.length}
function addSel(){if(!sel.length)return;var jobs=sel.map(function(x,n){if(x.r)return Promise.resolve(dataToFile(x.r,"recent-"+(n+1)+".jpg"));return fetch(x.u).then(function(r){return r.blob()}).then(function(b){return new File([b],"creation-"+(n+1)+".png",{type:b.type||"image/png"})})});Promise.all(jobs).then(function(f){feed(f)}).catch(function(){})}
function openUp(){if(!up)buildUp();sel=[];up.classList.toggle("mob",!isDesk());var ds=up.querySelector(".drop span");if(ds)ds.textContent=isDesk()?"Click to browse, or drag & drop here":"Upload from device";[].forEach.call(up.querySelectorAll(".tabs span"),function(x){x.classList.toggle("on",x.dataset.t==="recent")});grid("recent");markSel();up.classList.add("on");requestAnimationFrame(function(){requestAnimationFrame(function(){up.classList.add("in")})})}
function closeUp(){if(!up)return;up.classList.remove("in");setTimeout(function(){sel=[];markSel()},300);setTimeout(function(){if(up&&!up.classList.contains("in"))up.classList.remove("on")},260)}
D.addEventListener("keydown",function(e){if(e.key==="Escape"&&up&&up.classList.contains("on")){e.stopPropagation();closeUp()}},true);
/* picker.js calls this first; returning true means "handled" (PC only) */
window.XMM_XD_ATTACH=function(){openUp();return true};

/* ---------------- Media: "What should we imagine?" page (all devices) ---------------- */
var imEl=null;
var CARDS=[["Loop","Make a seamless looping image of ","#3f6f5e,#9fc7b4",2],["Photo Edit","Edit my photo: ","#1d2740,#4a6bd1",1],["Reimagine","Reimagine this in a new style: ","#8a5a44,#e0a98a",1],["Smart Resize","Resize and extend this image to fit: ","#2d5f86,#8cc4ea",1],["BG Removal & Change","Remove and change the background of ","#c9c4bd,#f1eee9",1],["Product Shot","Make a product photo of ","#6b3f8f,#c79af0",1]];
function runImagine(t){
 closeIm();
 if(!clickLight('#chatNav [data-act="image"]'))return;
 var n=0,iv=setInterval(function(){n++;var ta=D.getElementById("svPrompt"),go=D.getElementById("svGo");
  if(ta&&go){clearInterval(iv);ta.value=t||"";ta.dispatchEvent(new Event("input",{bubbles:true}));ta.focus();if(t&&t.trim())go.click()}
  else if(n>40)clearInterval(iv)},100)}

var TQ=["mountain lake landscape","nebula space","waterfall","northern lights aurora","desert dunes","ocean waves coast","forest fog","galaxy milky way","macro flower","volcano","glacier ice","autumn trees","sunset sky clouds","canyon rock"],
 BAD=/(person|people|portrait|man\b|men\b|woman|women|girl|boy|crowd|face|selfie|actor|actress|born|human|team|player|street|festival|wedding|child|children|family|tourist|visitor|hiker|climber|rider|surfer|model|self-portrait|\bmr\b|\bmrs\b|queen|king|president|statue)/i,
 trendDone=false,trendBusy=false;
function myGenerated(){var out=[];try{JSON.parse(localStorage.getItem("xmm.chats")||"[]").forEach(function(c){(c.msgs||[]).forEach(function(m){var g=m&&m.gen;if(g&&g.url&&!g.err&&/^(https?:|data:|blob:)/.test(g.url))out.push(g.url)})})}catch(e){}return out.reverse().slice(0,60)}
function fillGen(){var g=imEl.querySelector('[data-p="gen"] .gal'),u=myGenerated();
 g.innerHTML=u.length?u.map(function(x){return '<a class="im" href="'+x.replace(/"/g,"&quot;")+'" target="_blank" rel="noopener"><img loading="lazy" alt="" src="'+x.replace(/"/g,"&quot;")+'"></a>'}).join(""):'<div class="emp">Nothing generated yet. Describe something above, or pick a card below.</div>';
 imEl.querySelector(".cards").style.display=u.length?"none":""}
function fillTrend(force){if(trendBusy||(trendDone&&!force))return;trendBusy=true;
 var g=imEl.querySelector('[data-p="trend"] .gal');g.innerHTML='<div class="emp">Loading trending images…</div>';
 var qs=TQ.slice().sort(function(){return Math.random()-.5}).slice(0,6);
 Promise.all(qs.map(function(q){return fetch("https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch="+encodeURIComponent(q+" filetype:bitmap")+"&gsrnamespace=6&gsrlimit=10&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=520&format=json&origin=*").then(function(r){return r.json()}).catch(function(){return null})})).then(function(R){
  var seen={},L=[];R.forEach(function(j){var P=j&&j.query&&j.query.pages;if(!P)return;Object.keys(P).forEach(function(k){var p=P[k],i=p.imageinfo&&p.imageinfo[0];if(!i||seen[k]||i.mime!=="image/jpeg"||i.width<900||BAD.test(p.title))return;seen[k]=1;L.push({t:p.title.replace(/^File:/,"").replace(/\.\w+$/,"").replace(/_/g," "),u:i.thumburl||i.url,p:"https://commons.wikimedia.org/wiki/"+encodeURIComponent(p.title.replace(/ /g,"_"))})})});
  L.sort(function(){return Math.random()-.5});L=L.slice(0,24);
  if(!L.length){g.innerHTML='<div class="emp">Couldn\'t load trending right now. <button type="button" class="rt">Retry</button></div>';trendDone=false;return}
  trendDone=true;g.innerHTML=L.map(function(x,i){return '<a class="im" style="animation-delay:'+(i*40)+'ms" href="'+x.p+'" target="_blank" rel="noopener" data-t="'+x.t.replace(/"/g,"&quot;")+'"><img loading="lazy" alt="" src="'+x.u+'"></a>'}).join("")
 }).finally(function(){trendBusy=false})}
function buildIm(){
 imEl=D.createElement("div");imEl.id="xdIm";
 imEl.innerHTML='<div class="top"><button class="b" type="button" aria-label="Close">'+svg(P.x)+'</button></div><div class="mid"><h2>What should we imagine?</h2>'+
 '<div class="box"><textarea rows="1" placeholder="Type to imagine"></textarea><button class="go" type="button" aria-label="Generate">'+svg('<path d="M12 19V5M6 11l6-6 6 6"/>')+'</button></div>'+
 '<div class="tabs"><button type="button" class="tb on" data-t="gen">Generated</button><button type="button" class="tb" data-t="trend">Trending</button></div><div class="pane" data-p="gen"><div class="gal"></div></div><div class="pane" data-p="trend" hidden><div class="gal"></div></div>'+'<div class="cards">'+CARDS.map(function(c,i){var g=c[2].split(",");return '<button type="button" class="c" data-i="'+i+'" style="background:linear-gradient(150deg,'+g[0]+','+g[1]+')"><span>'+c[0]+'</span></button>'}).join("")+'</div></div>';
 D.body.appendChild(imEl);
 var ta=imEl.querySelector("textarea");
 imEl.querySelector(".b").onclick=closeIm;
 imEl.querySelector(".go").onclick=function(){runImagine(ta.value)};
 ta.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();runImagine(ta.value)}});
 imEl.querySelector(".tabs").addEventListener("click",function(e){var b=e.target.closest(".tb");if(!b)return;[].forEach.call(imEl.querySelectorAll(".tb"),function(x){x.classList.toggle("on",x===b)});[].forEach.call(imEl.querySelectorAll(".pane"),function(p){p.hidden=p.dataset.p!==b.dataset.t});imEl.querySelector(".cards").style.display=(b.dataset.t==="gen"&&!myGenerated().length)?"":"none";if(b.dataset.t==="trend")fillTrend()});
 imEl.querySelector('[data-p="trend"]').addEventListener("click",function(e){var r=e.target.closest(".rt");if(r){e.preventDefault();fillTrend(true)}});
 imEl.querySelector(".cards").addEventListener("click",function(e){var b=e.target.closest(".c");if(!b)return;ta.value=CARDS[+b.dataset.i][1];ta.focus()});
}
function openImagine(){if(!imEl)buildIm();imEl.classList.add("on");fillGen();[].forEach.call(imEl.querySelectorAll(".tb"),function(x){x.classList.toggle("on",x.dataset.t==="gen")});[].forEach.call(imEl.querySelectorAll(".pane"),function(p){p.hidden=p.dataset.p!=="gen"});var t=imEl.querySelector("textarea");t.value="";setTimeout(function(){t.focus()},50)}
function closeIm(){if(imEl)imEl.classList.remove("on")}
D.addEventListener("keydown",function(e){if(e.key==="Escape"&&imEl&&imEl.classList.contains("on"))closeIm()},true);

if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",boot);else boot();
})();
