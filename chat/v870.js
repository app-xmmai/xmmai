/* v870: rail sidebar (collapses, never closes), donate in the account menu, clean chat title.
   Uses the old layers only through their own buttons, so chat logic is unchanged. */
(function(){"use strict";
var d=document,w=window,LS=w.localStorage,KEY="g870.open";
function $(i){return d.getElementById(i)}
function g(k){try{return LS.getItem(k)}catch(e){return null}}
function json(k,df){try{var v=JSON.parse(g(k));return v==null?df:v}catch(e){return df}}
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function svg(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'}
var I={menu:svg('<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15"/>'),
 nw:svg('<path d="M12 4H7a3 3 0 00-3 3v10a3 3 0 003 3h10a3 3 0 003-3v-5"/><path d="M17.5 3.8a1.9 1.9 0 012.7 2.7L13 13.7l-3.5.8.8-3.5z"/>'),
 search:svg('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/>'),
 clock:svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
 gear:svg('<circle cx="12" cy="12" r="3"/><path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/>')};
var side,shade,sig="",av="",avBusy=false;
function wide(){return w.matchMedia("(min-width:900px)").matches}
function isOpen(){return d.body.classList.contains("g870o")}
/* older layers fight over the left edge, so set it inline */
function edge(){var x=(isOpen()&&wide()?264:56)+"px";["win","x815"].forEach(function(i){var e=$(i);if(e&&(e.style.left!==x||e.style.minWidth!=="0px")){e.style.setProperty("min-width","0","important");e.style.setProperty("left",x,"important");e.style.setProperty("right","0","important");e.style.setProperty("width","auto","important")}});
 d.body.style.setProperty("--x825w",x,"important")}
function set(o,save){d.body.classList.toggle("g870o",o);d.body.style.setProperty("--g870w",(o&&wide()?264:56)+"px");
 edge();
 if(save&&wide())try{LS.setItem(KEY,o?"1":"0")}catch(e){}
 var t=side&&side.querySelector(".tg");if(t){t.setAttribute("aria-expanded",String(o));t.setAttribute("aria-label",o?"Collapse sidebar":"Expand sidebar")}}
function press(sel){var b=d.querySelector(sel);if(b)b.click()}
function btn(a,icon,label,cls){return '<button type="button" data-a="'+a+'" class="'+(cls||"")+'" title="'+label+'">'+icon+'<span class="l">'+label+'</span></button>'}
function build(){
 side=d.createElement("nav");side.id="g870";side.setAttribute("aria-label","Sidebar");
 side.innerHTML='<div class="top"><div class="brand"><img src="/chat/pwa-180.png?v=870" alt=""><span>XMM AI</span></div><button type="button" class="tg" data-a="toggle">'+I.menu+'</button></div>'+
  btn("new",I.nw,"New chat","nw")+btn("search",I.search,"Search chats")+btn("recent",I.clock,"Recent")+
  '<div class="rec"></div>'+btn("set",I.gear,"Settings")+
  '<button type="button" class="me" data-a="me" aria-label="Account menu"><span class="av"></span><span class="l"></span></button>';
 shade=d.createElement("div");shade.id="g870b";shade.onclick=function(){set(false)};
 var t=d.createElement("div");t.id="g870t";var f=d.createElement("div");f.id="g870f";
 d.body.append(f,t,shade,side);
 side.addEventListener("click",function(e){
  var b=e.target.closest("button");if(!b)return;e.stopPropagation();var a=b.dataset.a;
  if(a==="toggle")set(!isOpen(),true);
  else if(a==="recent")set(true,true);
  else if(a==="new"){press('#x825s [data-act="new"]');if(!wide())set(false)}
  else if(a==="search"){if(!wide())set(false);press('#x825s [data-act="search"]')}
  else if(a==="set"||a==="me"){menu(b)}
  else if(a==="open"){var id=b.dataset.id;render();press('#x825l .it[data-id="'+CSS.escape(id)+'"]');if(!wide())set(false);setTimeout(tick,200)}
  else if(a==="del"){if(!b.classList.contains("sure")){b.classList.add("sure");b.textContent="✓";setTimeout(function(){sig="";tick()},3000);return}
   var q='#sl [data-del="'+CSS.escape(b.dataset.id)+'"]';if(!d.querySelector(q))press("#sbtn");press(q);setTimeout(tick,200)}});
 set(wide()&&g(KEY)!=="0")}
/* open the existing account menu next to our button and add Donate under Settings */
function menu(anchor){
 var u=$("x825u");if(!u)return;u.click();
 var m=d.querySelector(".x825m");if(!m)return;
 var s=m.querySelector('[data-m="set"]');
 if(s&&!m.querySelector("[data-donate]")){var b=d.createElement("button");b.type="button";b.setAttribute("data-donate","");
  b.innerHTML=svg('<path d="M12 20s-8-4.8-8-10.5A4.3 4.3 0 0112 7a4.3 4.3 0 018 2.500C20 15.200 12 20 12 20z"/>').replace("<svg ",'<svg fill="none" stroke="currentColor" stroke-width="1.8" ')+"Donate";
  b.addEventListener("click",function(){setTimeout(function(){m.remove()},0);if(!wide())set(false)});s.after(b)}
 var r=anchor.getBoundingClientRect();m.style.zIndex="2147483000";
 m.style.left="10px";m.style.top=Math.max(8,r.top-m.offsetHeight-6)+"px"}
function render(){var n=d.querySelector('#x825l');if(n&&!n.children.length&&w.X825)return}
function tick(){
 edge();
 var L=json("xmm5.chats",[]),cur=json("xmm5.cur",g("xmm5.cur")),name=g("xmm.name")||"Account";
 if(!Array.isArray(L))L=[];
 var chats=L.filter(function(c){return c&&c.m&&c.m.length}).sort(function(a,b){return b.t-a.t});
 var c=chats.filter(function(x){return x.id===cur})[0];
 var title=c?String(c.name||"Chat").replace(/^>\s*/,""):"";
 var t=$("g870t");if(t.textContent!==title)t.textContent=title;
 var s=JSON.stringify([chats.map(function(x){return[x.id,x.name]}),cur,name,av]);
 if(s!==sig){sig=s;
  side.querySelector(".rec").innerHTML=chats.length?'<div class="h">Recent</div>'+chats.map(function(x){return '<div class="row'+(x.id===cur?" on":"")+'"><button type="button" class="c" data-a="open" data-id="'+esc(x.id)+'"><span>'+esc(x.name||"New chat")+'</span></button><button type="button" class="x" data-a="del" data-id="'+esc(x.id)+'" aria-label="Delete chat">×</button></div>'}).join(""):'<div class="h">No chats yet</div>';
  side.querySelector(".me .l").textContent=name;
  side.querySelector(".av").innerHTML=av?'<img alt="" referrerpolicy="no-referrer" src="'+esc(av)+'">':esc((name.trim()[0]||"?").toUpperCase())}
 if(!avBusy&&w.XMMACC&&XMMACC.avatar){avBusy=true;Promise.resolve(XMMACC.avatar()).then(function(u){if(typeof u==="string"&&/^(https?:|data:|\/)/.test(u))av=u}).catch(function(){})}}
function boot(){if(!d.body||$("g870"))return;d.body.classList.add("g870");build();tick();setInterval(tick,600);
 w.addEventListener("resize",function(){set(wide()&&isOpen())});
 d.addEventListener("keydown",function(e){if(e.key==="Escape"&&!wide())set(false)})}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",function(){setTimeout(boot,0)});else boot();
})();
