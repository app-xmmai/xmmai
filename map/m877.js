/* XMM Maps v877: menu home (categories, recent, saved, recommendations, tools). */
(function(){"use strict";
var d=document,$=function(i){return d.getElementById(i)},LS=window.localStorage;
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function rd(k,f){try{return JSON.parse(LS.getItem(k))||f}catch(e){return f}}
function wr(k,v){try{LS.setItem(k,JSON.stringify(v))}catch(e){}}
function svg(p){return'<svg viewBox="0 0 24 24">'+p+'</svg>'}
var CAT=[["Restaurants","🍽","restaurant"],["Cafes","☕","cafe"],["Gas","⛽","fuel"],["Hotels","🏨","hotel"],["Pharmacy","💊","pharmacy"],["Hospitals","🏥","hospital"],["Parks","🌳","park"],["ATMs","🏧","atm"],["Supermarkets","🛒","supermarket"],["Parking","🅿","parking"]];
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
 top.forEach(function(q){out.push(["q",q,"Because you searched it","↺"])});
 var hr=new Date().getHours(),pick=hr<10?["cafe","bakery"]:hr<15?["restaurant","cafe"]:hr<21?["restaurant","park"]:["fuel","pharmacy"];
 pick.forEach(function(k){var c=CAT.filter(function(x){return x[2]===k})[0];out.push(["c",k,hr<10?"Good for the morning":hr<15?"Good for lunch":hr<21?"Good for the evening":"Open late nearby",c?c[1]:"⭐"])});
 var seen={};return out.filter(function(x){if(seen[x[1]])return false;seen[x[1]]=1;return true}).slice(0,5)}
function home(){
 var o=$("out");if(!o||M()&&M().cur().p)return;
 var h='<div class="chips">'+CAT.map(function(c){return'<button type="button" data-c="'+c[2]+'">'+c[1]+" "+c[0]+'</button>'}).join("")+'</div>';
 if(full){
  var R=recs(),H=hist().slice(0,5),S=saved();
  h+='<div class="sec">Recommended</div>'+R.map(function(r){return row(r[0]==="q"?'data-q="'+esc(r[1])+'"':'data-c="'+esc(r[1])+'"',r[1].replace(/^\w/,function(c){return c.toUpperCase()}),r[2],r[3])}).join("");
  h+='<div class="sec">Recent'+(H.length?'<button type="button" data-a="clrh">Clear</button>':'')+'</div>'+(H.length?H.map(function(x,i){return row('data-h="'+i+'"',x.n,ago(x.t),"🕘")}).join(""):'<div class="em">Places you open will show here.</div>');
  h+='<div class="sec">Saved places</div>'+(S.length?S.map(function(x,i){return row('data-s="'+i+'"',x.n,"Saved","★")}).join(""):'<div class="em">Open a place and tap Save.</div>');
  h+='<div class="sec">Tools</div>'+row('data-t="loc"',"My location","Center the map on you","➤")+row('data-t="pin"',"Drop a pin here","At the middle of the map","📍")+row('data-t="coord"',"Enter coordinates","Example: 35.689, 51.389","⌖")+row('data-t="share"',"Share this view","Copy a link","⤴")+row('data-t="style"',"Map style","Light · Dark · Satellite","◐")+row('data-t="tilt"',"2D / 3D","Tilt the map","▦")}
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
  else if(k.a==="save"){var cu=m.cur(),S=saved();if(S.some(function(z){return z.n===cu.n}))S=S.filter(function(z){return z.n!==cu.n}),b.textContent="Save";else S.unshift({n:cu.n,p:cu.p}),b.textContent="Saved ★";wr("xmm.map.s",S.slice(0,40))}
  else if(k.t){full=false;$("panel").classList.remove("full");
   if(k.t==="loc")$("loc").click();
   else if(k.t==="pin"){var c2=m.map.getCenter();m.show([c2.lat,c2.lng],"Dropped pin",false)}
   else if(k.t==="coord"){$("q").value="";$("q").focus();m.say("Type latitude, longitude")}
   else if(k.t==="share"){var c3=m.map.getCenter();m.share([c3.lat,c3.lng])}
   else if(k.t==="style")$("layer").click();else if(k.t==="tilt")$("tilt").click();home()}},true);
 /* Save button on the place card */
 new MutationObserver(function(){var bar=$("out").querySelector(".info .bar");if(bar&&!bar.querySelector("[data-a=save]")){var cu=M().cur(),on=saved().some(function(z){return z.n===cu.n});var b=d.createElement("button");b.type="button";b.dataset.a="save";b.textContent=on?"Saved ★":"Save";bar.insertBefore(b,bar.lastChild)}}).observe($("out"),{childList:true});
 home()}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",function(){setTimeout(boot,0)});else setTimeout(boot,0);
})();
