/* XMM AI kui.js (v461): one clean layout for phones and PC — round menu button, model pill, welcome screen,
   suggestion pills, pill composer and a pushing sidebar. Runs inside the v316 shadow root. */
(function(){
"use strict";
var D=document,H=D.documentElement,MAPS="https://map.xmm-ai.com/";
function I(p){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
var IC={menu:I('<path d="M4 6h16M4 12h16M4 18h16"/>'),
 newc:I('<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3.5 20.5l1.4-4.7A8.5 8.5 0 1 1 21 11.5Z"/><path d="M12.5 8v7M9 11.5h7"/>'),
 more:I('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.2"/>'),
 map:I('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.800 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>'),
 code:I('<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>'),
 img:I('<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.600"/><path d="m21 15-4.500-4.500L5 21"/>'),
 pen:I('<path d="M4 20h4L19 9l-4-4L4 16Z"/>'),
 chat:I('<path d="M21 12a8 8 0 0 1-11.700 7.100L4 20l1-4.600A8 8 0 1 1 21 12Z"/><path d="M9 13a4 4 0 0 0 6 0"/>'),
 search:I('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/>'),
 gear:I('<path d="M10.08 4.85 L10.44 2.12 L13.56 2.12 L13.92 4.85 L15.70 5.59 L17.88 3.91 L20.09 6.12 L18.41 8.30 L19.15 10.08 L21.88 10.44 L21.88 13.56 L19.15 13.92 L18.41 15.70 L20.09 17.88 L17.88 20.09 L15.70 18.41 L13.92 19.15 L13.56 21.88 L10.44 21.88 L10.08 19.15 L8.30 18.41 L6.12 20.09 L3.91 17.88 L5.59 15.70 L4.85 13.92 L2.12 13.56 L2.12 10.44 L4.85 10.08 L5.59 8.30 L3.91 6.12 L6.12 3.91 L8.30 5.59Z"/><circle cx="12" cy="12" r="3.2"/>'),
 panel:I('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M15 4v16"/>'),
 next:I('<path d="m9 5 7 7-7 7"/>'),check:I('<path d="m5 12.500 4.500 4.500L19 7.500"/>')};

var CSS=`
:host{--kbg:#121212;--kside:#1e1e1e;--kp:#262626;--kp2:#333;--ktx:#e9e9e9;--kmu:#8a8a8a;--kln:#3a3a3a;--kbl:#1e88ff}
:host([data-th="light"]){--kbg:#fff;--kside:#f5f5f5;--kp:#efefef;--kp2:#e2e2e2;--ktx:#161616;--kmu:#767676;--kln:#dcdcdc}
#v3[data-k]{background:var(--kbg)!important}
#v3[data-k] button{-webkit-tap-highlight-color:transparent}
#v3[data-k] #v3Ctr{background:var(--kbg);transition:transform .28s cubic-bezier(.2,.8,.2,1)}
/* header */
#v3[data-k] #v3Top{height:68px!important;padding:0 14px!important;gap:8px!important;background:transparent!important;border:0!important;box-shadow:none!important;pointer-events:none;z-index:6}
#v3[data-k] #v3Top::before,#v3[data-k] #v3Top::after{display:none!important}
#v3[data-k] #v3Top>*{pointer-events:auto}
#v3[data-k] #v3Top>.v3-sp{pointer-events:none}
#v3[data-k] #v3Main{top:0!important}
#v3[data-k] #v3Menu,#v3[data-k] .kpill{box-shadow:0 4px 18px rgba(0,0,0,.35)!important}
#v3[data-k] #v3Title,#v3[data-k] #v3Prev,#v3[data-k] #v3PanelBtn{display:none!important}
#v3[data-k] #v3Menu{width:46px!important;height:46px!important;border-radius:50%!important;background:var(--kp)!important;color:var(--ktx)!important;display:grid;place-items:center;flex:none;margin:0!important;border:0}
#v3[data-k] #v3Menu svg{width:22px;height:22px}
.kpill{display:flex;align-items:center;height:46px;border-radius:99px;background:var(--kp);color:var(--ktx);border:0;font:600 17px var(--sans);white-space:nowrap}
#kModel{padding:0 14px;gap:5px;min-width:0;flex:0 1 auto;font-size:16px;cursor:pointer}
#v3[data-k] #v3Top{column-gap:8px!important}
#v3[data-k] .v3-sp{min-width:0}
#kModel span{color:var(--kmu);font-weight:500;overflow:hidden;text-overflow:ellipsis;max-width:46vw}
#kActs{padding:0 6px}
#kActs button{width:44px;height:44px;border:0;border-radius:50%;background:none;color:var(--ktx);display:grid;place-items:center;cursor:pointer}
#kActs svg{width:23px;height:23px}
#v3[data-k][data-empty="1"] #kActs .kn{display:none}
/* welcome */
#v3[data-k] #v3Home{top:68px!important;bottom:150px!important;transform:none!important;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:0 24px!important}
#v3[data-k] #v3Home h1,#v3[data-k] #xdHero,#v3[data-k] #xdChips{display:none!important}
#kHome{display:flex;flex-direction:column;align-items:center;text-align:center;gap:22px;pointer-events:auto}
#kHome img{width:92px;height:92px;border-radius:50%;box-shadow:0 0 0 3px var(--kp2),0 0 50px rgba(30,136,255,.28);animation:kfloat 4s ease-in-out infinite}
#kHome h2{margin:0;font:400 clamp(20px,5.4vw,28px)/1.35 var(--sans);color:var(--ktx);max-width:460px}
@keyframes kfloat{50%{transform:translateY(-6px)}}
@media(max-height:520px){#kHome img{display:none}#kHome{gap:12px}}
/* dock: suggestion pills + pill composer */
#v3[data-k] #v3Dock,#v3[data-k][data-empty="1"] #v3Dock{top:auto!important;bottom:0!important;padding:0 14px calc(12px + env(safe-area-inset-bottom,0px))!important;gap:12px!important;align-items:center}
#kChips{display:none;gap:10px;width:min(100%,768px);overflow-x:auto;scrollbar-width:none;pointer-events:auto;flex:none}
#kChips::-webkit-scrollbar{display:none}
#v3[data-k][data-empty="1"] #kChips{display:flex}
#kChips button{flex:none;display:flex;align-items:center;gap:8px;height:48px;padding:0 20px;border:0;border-radius:99px;background:var(--kp);color:var(--ktx);font:600 15px var(--sans);cursor:pointer}
#kChips button:first-child{margin-left:auto}#kChips button:last-child{margin-right:auto}
#kChips svg{width:19px;height:19px;color:var(--kmu)}
#v3[data-k] #v3Comp.v3-comp{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto;align-items:end;column-gap:8px;width:min(100%,768px)!important;max-width:768px!important;background:var(--kp)!important;border:0!important;border-radius:34px!important;padding:10px!important;box-shadow:none!important}
#v3[data-k] .v3-comp #atts{grid-column:1/-1;grid-row:1}
#v3[data-k] .v3-comp .v3-row{display:contents!important}
#v3[data-k] .v3-comp .v3-seg,#v3[data-k] .v3-comp .v3-sp,#v3[data-k] .v3-comp .v3-model,#v3[data-k] .v3-comp #v3Mic{display:none!important}
#v3[data-k] .v3-comp #v3Add{grid-column:1;grid-row:2}
#v3[data-k] .v3-comp #v3In{grid-column:2;grid-row:2;min-height:48px!important;margin:0!important;padding:12px 6px!important;font-size:17px!important;line-height:24px!important;box-sizing:border-box}
#v3[data-k] .v3-comp #v3Go{grid-column:3;grid-row:2}
#v3[data-k] .v3-comp #v3Add,#v3[data-k] .v3-comp #v3Go{width:48px!important;height:48px!important;border:0!important;border-radius:50%!important;background:var(--kp2)!important;color:var(--ktx)!important;display:grid;place-items:center;margin:0!important}
#v3[data-k] .v3-comp #v3Go.send{background:var(--kbl)!important;color:#fff!important}
#v3[data-k] .v3-comp #v3Add svg,#v3[data-k] .v3-comp #v3Go svg{width:23px!important;height:23px!important}
#v3[data-k] .v3-foot{display:none!important}
#v3[data-k][data-empty="0"] #v3Dock{z-index:5!important;padding-top:18px!important;background:linear-gradient(transparent,var(--kbg) 60%)!important}
@media(max-width:350px){#kModel{font-size:0!important}#kModel span{font-size:15px;max-width:none}}
/* sidebar */
#v3[data-k] #v3Side{background:var(--kside)!important;border-right:0!important}
#v3[data-k] .v3-sh{height:72px!important;padding:0 14px!important;display:flex;align-items:center;gap:12px;flex:none}
#v3[data-k] .v3-wm{display:none!important}
#kLogo{width:40px;height:40px;border-radius:50%;flex:none}
#kUser{flex:1;min-width:0;order:1;font:700 19px var(--sans);color:var(--ktx);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#kLogo{order:0}#kNew{order:3}
#v3[data-k] #v3Col{order:2;margin:0!important;color:var(--kmu)}
#kNew{width:44px;height:44px;flex:none;border:0;border-radius:50%;background:var(--kbg);color:var(--ktx);display:grid;place-items:center;cursor:pointer}
#kNew svg{width:22px;height:22px}
#v3[data-k] .v3-nav{padding:4px 0!important;flex:none}
#v3[data-k] .v3-nav button[data-n="new"],#v3[data-k] .v3-nav button[data-n="search"]{display:none!important}
#v3[data-k] .v3-nav button{height:48px!important;margin:0 10px!important;width:calc(100% - 20px);padding:0 12px!important;gap:14px!important;border-radius:14px!important;font:600 16px var(--sans)!important;color:var(--ktx)}
#v3[data-k] .v3-nav button svg{width:22px!important;height:22px!important}
#v3[data-k] .v3-nav button em{font:500 12px var(--sans);font-style:normal;color:var(--kbl);background:rgba(30,136,255,.14);border-radius:7px;padding:3px 8px}
#v3[data-k] #v3Lbl span{font-size:0!important}#v3[data-k] #v3Lbl span::before{content:"Chat history";font:500 15px var(--sans);color:var(--kmu)}
#v3[data-k] .v3-ci{height:44px!important;border-radius:14px!important;font-size:16px!important}
#v3[data-k] .v3-list{flex:1;min-height:0;overflow:auto}
#v3[data-k] .v3-user{display:flex;gap:10px;padding:10px 12px calc(12px + env(safe-area-inset-bottom,0px))!important;border:0!important;flex:none}
#v3[data-k] #v3Usr,#v3[data-k] #v3Dev{display:none!important}
#kSearch{flex:1;display:flex;align-items:center;gap:10px;height:50px;padding:0 18px;border:0;border-radius:99px;background:var(--kbg);color:var(--kmu);font:500 16px var(--sans);cursor:pointer}
#kSet{width:50px;height:50px;flex:none;border:0;border-radius:50%;background:var(--kbg);color:var(--ktx);display:grid;place-items:center;cursor:pointer}
#kSearch svg,#kSet svg{width:22px;height:22px}
/* popup menus */
#kBack{position:fixed;inset:0;z-index:500;background:rgba(0,0,0,.35)}
#kMenu{position:fixed;z-index:501;width:min(86vw,340px);max-height:calc(100dvh - 100px);overflow:auto;padding:10px;box-sizing:border-box;border-radius:26px;background:var(--kp);color:var(--ktx);box-shadow:0 20px 60px rgba(0,0,0,.5);animation:kpop .18s ease-out}
@keyframes kpop{from{opacity:0;transform:translateY(-8px) scale(.97)}}
#kMenu button{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;border:0;border-radius:16px;background:none;color:inherit;text-align:left;font:600 16px var(--sans);cursor:pointer}
#kMenu button:hover{background:var(--kp2)}
#kMenu button span{flex:1;min-width:0}#kMenu small{display:block;margin-top:3px;font:400 14px var(--sans);color:var(--kmu)}
#kMenu button>em{font:500 15px var(--sans);font-style:normal;color:var(--kmu)}
#kMenu svg{width:19px;height:19px;flex:none}
#kMenu hr{border:0;border-top:1px solid var(--kln);margin:8px 14px}
@media(max-width:899px){
 #v3[data-k] #v3Side{--sw:min(84vw,340px);width:var(--sw)!important;box-shadow:none!important}
 #v3[data-k].open #v3Ctr{transform:translateX(min(84vw,340px))}
 #v3[data-k] #v3Scrim{left:min(84vw,340px)!important;background:rgba(0,0,0,.35)!important}
 #v3[data-k] #v3Col{display:none!important}
}
@media(min-width:900px){#v3[data-k]:not(.col) #v3Menu{display:none!important}}
`;

var r,root,menuEl,backEl;
function $(s){return r.querySelector(s)}
function mk(tag,id,html,cls){var e=D.createElement(tag);if(id)e.id=id;if(cls)e.className=cls;if(html!=null)e.innerHTML=html;if(tag==="button")e.type="button";return e}
function api(){return window.XMM_SUNAPI||{}}
function short(n){return String(n||"").replace(/^XMMGPT[- ]?/i,"")}
function openMaps(){if(/(^|\.)xmm-ai\.com$/.test(location.hostname))window.open(MAPS,"_blank","noopener");else window.open("/map/index.html","_blank","noopener")}
function type(t){var a=$("#v3In");if(!a)return;a.value=t;a.dispatchEvent(new Event("input",{bubbles:true}));a.focus()}
function closeMenu(){if(menuEl){menuEl.remove();menuEl=null}if(backEl){backEl.remove();backEl=null}}
function popup(anchor,right){closeMenu();backEl=mk("div","kBack");backEl.onclick=closeMenu;menuEl=mk("div","kMenu");var b=anchor.getBoundingClientRect();
 menuEl.style.top=(b.bottom+10)+"px";if(right)menuEl.style.right=Math.max(10,innerWidth-b.right)+"px";else menuEl.style.left=Math.max(10,Math.min(b.left-56,innerWidth-350))+"px";
 root.appendChild(backEl);root.appendChild(menuEl);return menuEl}
function item(label,sub,end,fn){var b=mk("button",null,"<span></span>");b.firstChild.textContent=label;if(sub){var s=mk("small");s.textContent=sub;b.firstChild.appendChild(s)}if(end)b.insertAdjacentHTML("beforeend",end);b.onclick=fn;menuEl.appendChild(b);return b}
function line(){menuEl.appendChild(mk("hr"))}
var EFF=[["low","Low"],["medium","Medium"],["high","High"],["extra","Extra"],["max","Max"]];
function effort(){try{var v=JSON.parse(localStorage.getItem("xmm.effort"));if(EFF.some(function(e){return e[0]===v}))return v}catch(e){}return"medium"}
function modelMenu(view){var A=api(),M=A.MODELS;if(!M||!A.S)return;popup($("#kModel"));
 var keys=(window.XMM_SUN?XMM_SUN.list():Object.keys(M)).filter(function(k){var m=M[k];if(!m)return false;var v=/\d+(\.\d+)?/.exec(short(m.name));return v&&+v[0]>=7});
 var main=["sun70","x71","sun70l"].filter(function(k){return keys.indexOf(k)>-1});
 function model(k){item(short(M[k].name),M[k].desc,A.S.mode===k?IC.check:"",function(){A.S.mode=k;label();closeMenu()})}
 if(view==="effort"){EFF.forEach(function(e){item(e[1],"",effort()===e[0]?IC.check:"",function(){try{localStorage.setItem("xmm.effort",JSON.stringify(e[0]))}catch(x){}modelMenu()})});return}
 if(view==="more"){keys.filter(function(k){return main.indexOf(k)<0&&k!==A.S.mode}).forEach(model);line();item("Back","","",function(){modelMenu()});return}
 if(main.indexOf(A.S.mode)<0&&M[A.S.mode])main.unshift(A.S.mode);main.forEach(model);line();item("More models","",IC.next,function(){modelMenu("more")});line();
 item("Thinking effort","","<em>"+EFF.filter(function(e){return e[0]===effort()})[0][1]+"</em>"+IC.next,function(){modelMenu("effort")})}
function label(){var A=api(),s=r&&$("#kModel span");if(!s||!A.MODELS||!A.S)return;var m=A.MODELS[A.S.mode],t=m?short(m.name):"";if(s.textContent!==t)s.textContent=t}
function newChat(){var b=$("#v3Prev");if(b)b.click()}
function closeSide(){if(innerWidth<900)root.classList.remove("open")}
function settings(){closeSide();var b=$("#v3Usr");if(b)b.click()}

function build(){
 var top=$("#v3Top"),menu=$("#v3Menu");
 menu.innerHTML=IC.menu;
 var pill=mk("button","kModel","XMM <span></span>","kpill");pill.onclick=function(){modelMenu()};top.insertBefore(pill,menu.nextSibling);
 var acts=mk("div","kActs",null,"kpill"),n=mk("button",null,IC.newc,"kn"),m=mk("button",null,IC.more);n.setAttribute("aria-label","New chat");m.setAttribute("aria-label","More");
 n.onclick=newChat;m.onclick=function(){popup(acts,true);
  item("XMM Maps","",IC.map,function(){closeMenu();openMaps()});
  item("Preview panel","",IC.panel,function(){closeMenu();var b=$("#v3PanelBtn");if(b)b.click()});
  item("Settings","",IC.gear,function(){closeMenu();settings()})};
 acts.appendChild(n);acts.appendChild(m);top.appendChild(acts);
 var home=mk("div","kHome",'<img src="icon.svg?v=n465" alt="XMM AI"><h2>Welcome to XMM AI. Ask me anything.</h2>');
 $("#v3Home").appendChild(home);
 var chips=mk("div","kChips");
 [["Maps",IC.map,openMaps],["Build",IC.code,function(){var b=r.querySelector('.v3-seg [data-m="code"]');if(b)b.click();type("Build ")}],
  ["Create image",IC.img,function(){type("Make an image of ")}],["Write",IC.pen,function(){type("Write ")}]].forEach(function(c){var b=mk("button",null,c[1]+"<span>"+c[0]+"</span>");b.onclick=c[2];chips.appendChild(b)});
 $("#v3Dock").insertBefore(chips,$("#v3Comp"));
 var sh=r.querySelector(".v3-sh"),logo=mk("img","kLogo");logo.src="icon.svg?v=n465";logo.alt="";
 var nw=mk("button","kNew",IC.newc);nw.setAttribute("aria-label","New chat");nw.onclick=function(){newChat();closeSide()};
 sh.appendChild(logo);sh.appendChild(mk("span","kUser"));sh.appendChild(nw);
 var foot=r.querySelector(".v3-user"),s=mk("button","kSearch",IC.search+"<span>Search</span>"),g=mk("button","kSet",IC.gear);g.setAttribute("aria-label","Settings");
 s.onclick=function(){var b=r.querySelector('#v3Nav [data-n="search"]');if(b)b.click()};g.onclick=settings;foot.appendChild(s);foot.appendChild(g);
}
function sync(){
 var nav=$("#v3Nav");
 if(nav&&!nav.querySelector('[data-n="kmaps"]')){var b=mk("button",null,IC.map+"<span>XMM Maps</span><em>New</em>");b.dataset.n="kmaps";b.onclick=function(e){e.stopPropagation();closeSide();openMaps()};nav.insertBefore(b,nav.firstChild);
  var c=mk("button",null,IC.code+"<span>Build</span>");c.dataset.n="kbuild";c.onclick=function(e){e.stopPropagation();closeSide();var x=r.querySelector('.v3-seg [data-m="code"]');if(x)x.click()};nav.insertBefore(c,b.nextSibling)}
 var a=$("#v3In");if(a&&a.placeholder!=="Ask anything…")a.placeholder="Ask anything…";
 var u=$("#kUser"),n=$("#v3Un");if(u&&n&&u.textContent!==n.textContent)u.textContent=n.textContent;
 var m=$("#v3Menu");if(m&&!m.__k){m.__k=1;m.innerHTML=IC.menu}
 label();
}
var tries=0,iv=setInterval(function(){
 var h=D.getElementById("v3host");r=h&&h.shadowRoot;root=r&&r.getElementById("v3");
 if(!root||!r.getElementById("v3Comp")){if(++tries>200)clearInterval(iv);return}
 clearInterval(iv);
 var st=mk("style","k-sh");st.textContent=CSS;r.appendChild(st);
 var pg=D.createElement("style");pg.textContent='html.kui,html.kui body{background:#121212!important}html.kui[data-cl-theme="light"],html.kui[data-cl-theme="light"] body{background:#fff!important}html.kui #xmmBg,html.kui .aurora,html.kui .g-fab,html.kui #xgapbar{display:none!important}html.kui #v3host #convo{padding-top:76px!important;scroll-padding-top:76px}';D.head.appendChild(pg);H.classList.add("kui");
 root.setAttribute("data-k","1");build();sync();setInterval(sync,500);
},100);
})();
