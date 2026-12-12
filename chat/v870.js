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
 gear:svg('<circle cx="12" cy="12" r="3"/><path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/>'),
 chat:svg('<path d="M12 4.5c4.7 0 8 2.9 8 6.5s-3.3 6.500-8 6.500c-1 0-1.900-.1-2.800-.4L5 19l1-3.400C4.700 14.500 4 12.800 4 11c0-3.600 3.300-6.500 8-6.500z"/>'),
 chev:svg('<path d="M7 10l5 5 5-5"/>'),
 x:svg('<path d="M6 6l12 12M18 6L6 18"/>')};
var side,shade,sig="",av="",avBusy=false,more=false;
function wide(){return w.matchMedia("(min-width:900px)").matches}
function isOpen(){return d.body.classList.contains("g870o")}
/* older layers fight over the left edge, so set it inline */
function edge(){var x=(wide()?(isOpen()?264:56):0)+"px";["win","x815"].forEach(function(i){var e=$(i);if(e&&(e.style.left!==x||e.style.minWidth!=="0px")){e.style.setProperty("min-width","0","important");e.style.setProperty("left",x,"important");e.style.setProperty("right","0","important");e.style.setProperty("width","auto","important")}});
 d.body.style.setProperty("--x825w",x,"important")}
function set(o,save){d.body.classList.toggle("g870o",o);d.body.style.setProperty("--g870w",(wide()?(o?264:56):0)+"px");
 edge();
 if(save&&wide())try{LS.setItem(KEY,o?"1":"0")}catch(e){}
 var t=side&&side.querySelector(".tg");if(t){t.setAttribute("aria-expanded",String(o));t.setAttribute("aria-label",o?"Collapse sidebar":"Expand sidebar")}}
function press(sel){var b=d.querySelector(sel);if(b)b.click()}
function btn(a,icon,label,cls){return '<button type="button" data-a="'+a+'" class="'+(cls||"")+'" title="'+label+'">'+icon+'<span class="l">'+label+'</span></button>'}
function build(){
 side=d.createElement("nav");side.id="g870";side.setAttribute("aria-label","Sidebar");
 side.innerHTML='<div class="top"><button type="button" class="tg" data-a="toggle" aria-label="Toggle sidebar">'+I.menu+'</button><span class="brand">XMM AI</span></div><div class="dv"></div>'+
  btn("new",I.nw,"New chat","nw")+btn("recent",I.clock,"Recent","rc")+
  '<div class="rec"></div><div class="sp"></div>'+btn("search",I.search,"Search","sr")+
  '<button type="button" class="me" data-a="me" aria-label="Account menu"><span class="av"></span><span class="l"><span class="nm"></span><span class="pl"> · Free</span></span><span class="cv">'+I.chev+'</span></button>';
 shade=d.createElement("div");shade.id="g870b";shade.onclick=function(){set(false)};
 var t=d.createElement("div");t.id="g870t";var f=d.createElement("div");f.id="g870f";
 d.body.append(f,t,shade,side);
 side.addEventListener("click",function(e){
  var b=e.target.closest("button");if(!b)return;e.stopPropagation();var a=b.dataset.a;
  if(a==="toggle")set(!isOpen(),true);
  else if(a==="recent")set(true,true);
  else if(a==="more"){more=!more;sig="";tick()}
  else if(a==="new"){press('#x825s [data-act="new"]');if(!wide())set(false)}
  else if(a==="search"){if(!wide())set(false);press('#x825s [data-act="search"]')}
  else if(a==="me"){menu(b)}
  else if(a==="open"){var id=b.dataset.id;if(w.XMM_OPEN)w.XMM_OPEN(id);if(!wide())set(false);setTimeout(tick,150)}
  else if(a==="del"){if(!b.classList.contains("sure")){b.classList.add("sure");b.innerHTML=I.x;setTimeout(function(){sig="";tick()},3000);return}
   if(w.XMM_DEL)w.XMM_DEL(b.dataset.id);sig="";setTimeout(tick,60)}});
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
 var shown=more?chats:chats.slice(0,6);
 var s=JSON.stringify([shown.map(function(x){return[x.id,x.name]}),chats.length,more,cur,name,av]);
 if(s!==sig){sig=s;
  side.querySelector(".rec").innerHTML=chats.length?'<div class="h">Recents</div>'+shown.map(function(x){return '<div class="row'+(x.id===cur?" on":"")+'"><button type="button" class="c" data-a="open" data-id="'+esc(x.id)+'">'+I.chat+'<span>'+esc(String(x.name||"New chat").replace(/^>\s*/,""))+'</span></button><button type="button" class="x" data-a="del" data-id="'+esc(x.id)+'" aria-label="Delete chat" title="Delete chat">'+I.x+'</button></div>'}).join("")+(chats.length>6?'<button type="button" class="mo" data-a="more">'+(more?"Show less":"Show more")+'</button>':""):'<div class="h">No chats yet</div>';
  side.querySelector(".me .nm").textContent=name;
  side.querySelector(".av").innerHTML=av?'<img alt="" referrerpolicy="no-referrer" src="'+esc(av)+'">':esc((name.trim()[0]||"?").toUpperCase())}
 if(!avBusy&&w.XMMACC&&XMMACC.avatar){avBusy=true;Promise.resolve(XMMACC.avatar()).then(function(u){if(typeof u==="string"&&/^(https?:|data:|\/)/.test(u))av=u}).catch(function(){})}}
function boot(){if(!d.body||$("g870"))return;d.body.classList.add("g870");build();tick();setInterval(function(){if(!d.hidden)tick()},1200);w.addEventListener("storage",tick);
 w.addEventListener("resize",function(){set(wide()&&isOpen())});
 d.addEventListener("keydown",function(e){if(e.key==="Escape"&&!wide())set(false)})}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",function(){setTimeout(boot,0)});else boot();
})();
