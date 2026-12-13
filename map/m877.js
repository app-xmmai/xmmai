/* XMM Maps v877: menu home (categories, recent, saved, recommendations, tools). */
(function(){"use strict";
var d=document,$=function(i){return d.getElementById(i)},LS=window.localStorage;
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function rd(k,f){try{return JSON.parse(LS.getItem(k))||f}catch(e){return f}}
function wr(k,v){try{LS.setItem(k,JSON.stringify(v))}catch(e){}}
function svg(p){return'<svg viewBox="0 0 24 24">'+p+'</svg>'}
var P={restaurant:'<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 21V3c-2.2 1.2-3.5 3.8-3.5 7v3H17"/>',
cafe:'<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3"/>',
fuel:'<path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M5 10h10M15 8h2l2 2v7a1.5 1.5 0 0 0 3 0V9l-3-3"/>',
hotel:'<path d="M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11.5" r="1.8"/>',
pharmacy:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',
hospital:'<path d="M4 21V8l8-5 8 5v13zM12 9v7M8.5 12.5h7"/>',
park:'<path d="M12 21v-6M12 3l5 7h-3l4 6H6l4-6H7z"/>',
atm:'<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
supermarket:'<path d="M3 4h2.5l2 11h10.5l2-8H7"/><circle cx="9" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>',
parking:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3"/>',
bakery:'<path d="M4 14a8 6 0 0 1 16 0v4H4zM9 10l1 3M13 9l1 3"/>',
clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
star:'<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8L3.600 9.600l5.8-.8z"/>',
pin:'<path d="M12 21s7-6.3 7-11.5A7 7 0 0 0 5 9.5C5 14.7 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
loc:'<path d="M20 4L3.5 11.2l7.4 1.9 1.9 7.4z"/>',
coord:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
share:'<path d="M12 15V3M7.5 7.5L12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
style:'<path d="M12 4l9 4.5-9 4.5-9-4.5zM3 13l9 4.5 9-4.5"/>',
tilt:'<path d="M3 17l9-5 9 5-9 4zM3 12l9-5 9 5"/>',
again:'<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5"/>'};
function ic(k){return svg(P[k]||P.pin)}
var CAT=[["Restaurants",ic("restaurant"),"restaurant"],["Cafes",ic("cafe"),"cafe"],["Gas",ic("fuel"),"fuel"],["Hotels",ic("hotel"),"hotel"],["Pharmacy",ic("pharmacy"),"pharmacy"],["Hospitals",ic("hospital"),"hospital"],["Parks",ic("park"),"park"],["ATMs",ic("atm"),"atm"],["Supermarkets",ic("supermarket"),"supermarket"],["Parking",ic("parking"),"parking"],["Bakery",ic("bakery"),"bakery"]];
var full=false;
function M(){return window.XMMMAP}
function hist(){return rd("xmm.map.h",[])}
function saved(){return rd("xmm.map.s",[])}
window.XMM_ONSHOW=function(p,n){if(!n||n==="Dropped pin")return;var h=hist().filter(function(x){return x.n!==n});h.unshift({n:n,p:p,t:Date.now()});wr("xmm.map.h",h.slice(0,15))};
window.XMM_ONQ=function(q){q=String(q||"").trim().toLowerCase();if(!q||/^-?\d/.test(q))return;var c=rd("xmm.map.qc",{});c[q]=(c[q]||0)+1;wr("xmm.map.qc",c)};
function ago(t){var m=Math.round((Date.now()-t)/6e4);return m<1?"now":m<60?m+" min":m<1440?Math.round(m/60)+" h":Math.round(m/1440)+" d"}
function row(a,t,s,ic){return'<button class="it hm" '+a+'><span class="ic">'+ic+'</span><span class="tx">'+esc(t)+(s?'<small>'+esc(s)+'</small>':'')+'</span></button>'}
function recs(){
 /* recommendations: your most searched things first, then popular categories you have not tried */
 var qc=rd("xmm.map.qc",{}),top=Object.keys(qc).sort(function(a,b){return qc[b]-qc[a]}).slice(0,3),out=[];
 top.forEach(function(q){out.push(["q",q,"Because you searched it",ic("again")])});
 var hr=new Date().getHours(),pick=hr<10?["cafe","bakery"]:hr<15?["restaurant","cafe"]:hr<21?["restaurant","park"]:["fuel","pharmacy"];
 pick.forEach(function(k){var c=CAT.filter(function(x){return x[2]===k})[0];out.push(["c",k,hr<10?"Good for the morning":hr<15?"Good for lunch":hr<21?"Good for the evening":"Open late nearby",c?c[1]:ic("star")])});
 var seen={};return out.filter(function(x){if(seen[x[1]])return false;seen[x[1]]=1;return true}).slice(0,5)}
function home(){
 var o=$("out");if(!o||M()&&M().cur().p)return;
 var h='<div class="chips">'+CAT.map(function(c){return'<button type="button" data-c="'+c[2]+'">'+c[1]+'<span>'+c[0]+'</span></button>'}).join("")+'</div>';
 if(full){
  var R=recs(),H=hist().slice(0,5),S=saved();
  h+='<div class="sec">Recommended</div>'+R.map(function(r){return row(r[0]==="q"?'data-q="'+esc(r[1])+'"':'data-c="'+esc(r[1])+'"',r[1].replace(/^\w/,function(c){return c.toUpperCase()}),r[2],r[3])}).join("");
  h+='<div class="sec">Recent'+(H.length?'<button type="button" data-a="clrh">Clear</button>':'')+'</div>'+(H.length?H.map(function(x,i){return row('data-h="'+i+'"',x.n,ago(x.t),ic("clock"))}).join(""):'<div class="em">Places you open will show here.</div>');
  h+='<div class="sec">Saved places</div>'+(S.length?S.map(function(x,i){return row('data-s="'+i+'"',x.n,"Saved",ic("star"))}).join(""):'<div class="em">Open a place and tap Save.</div>');
  h+='<div class="sec">Tools</div>'+row('data-t="loc"',"My location","Center the map on you",ic("loc"))+row('data-t="pin"',"Drop a pin here","At the middle of the map",ic("pin"))+row('data-t="coord"',"Enter coordinates","Example: 35.689, 51.389",ic("coord"))+row('data-t="share"',"Share this view","Copy a link",ic("share"))+row('data-t="style"',"Map style","Light, Dark, Satellite",ic("style"))+row('data-t="tilt"',"2D / 3D","Tilt the map",ic("tilt"))}
 o.innerHTML=h}
window.XMM_HOME=function(){full=false;home()};
function setFull(v){full=v;if(!(M()&&M().cur().p)){home()}$("panel").classList.toggle("full",full&&!(M()&&M().cur().p))}
function boot(){
 if(!$("out")||!$("mn")){return}
 $("mn").onclick=function(){setFull(!full);if(full)$("q").blur()};
 $("q").addEventListener("focus",function(){if(!$("q").value)setFull(true)});
 $("q").addEventListener("input",function(){if($("q").value)full=false});
 $("out").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var k=b.dataset,m=M();if(!m)return;
  if(k.c){e.stopPropagation();var c=CAT.filter(function(x){return x[2]===k.c})[0];$("q").value=c?c[0]:k.c;window.XMM_ONQ(k.c);full=false;$("panel").classList.remove("full");m.search(k.c,1)}
  else if(k.q){$("q").value=k.q;full=false;$("panel").classList.remove("full");m.search(k.q)}
  else if(k.h!=null){var x=hist()[+k.h];if(x){full=false;$("panel").classList.remove("full");m.show(x.p,x.n)}}
  else if(k.s!=null){var y=saved()[+k.s];if(y){full=false;$("panel").classList.remove("full");m.show(y.p,y.n)}}
  else if(k.a==="clrh"){wr("xmm.map.h",[]);home()}
  else if(k.a==="save"){var cu=m.cur(),S=saved();if(S.some(function(z){return z.n===cu.n}))S=S.filter(function(z){return z.n!==cu.n}),b.textContent="Save";else S.unshift({n:cu.n,p:cu.p}),b.textContent="Saved";wr("xmm.map.s",S.slice(0,40))}
  else if(k.t){full=false;$("panel").classList.remove("full");
   if(k.t==="loc")$("loc").click();
   else if(k.t==="pin"){var c2=m.map.getCenter();m.show([c2.lat,c2.lng],"Dropped pin",false)}
   else if(k.t==="coord"){$("q").value="";$("q").focus();m.say("Type latitude, longitude")}
   else if(k.t==="share"){var c3=m.map.getCenter();m.share([c3.lat,c3.lng])}
   else if(k.t==="style")$("layer").click();else if(k.t==="tilt")$("tilt").click();home()}},true);
 /* Save button on the place card */
 new MutationObserver(function(){var bar=$("out").querySelector(".info .bar");if(bar&&!bar.querySelector("[data-a=save]")){var cu=M().cur(),on=saved().some(function(z){return z.n===cu.n});var b=d.createElement("button");b.type="button";b.dataset.a="save";b.textContent=on?"Saved":"Save";bar.insertBefore(b,bar.lastChild)}}).observe($("out"),{childList:true});
 home()}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",function(){setTimeout(boot,0)});else setTimeout(boot,0);
})();
