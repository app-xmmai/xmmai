/* v872: update popup (GitHub commit based, 7-day skip), blue clickable links in answers. */
(function(){"use strict";
var d=document,w=window,LS;try{LS=w.localStorage}catch(e){}
var REPO="app-xmmai/xmmai",API="https://api.github.com/repos/"+REPO+"/commits/main",DAY=864e5,GRACE=7*DAY,TTL=10*60*1e3;
function g(k){try{return LS.getItem(k)}catch(e){return null}}
function s(k,v){try{LS.setItem(k,v)}catch(e){}}
function del(k){try{LS.removeItem(k)}catch(e){}}
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function read(){try{return JSON.parse(g("xmm.latest")||"null")}catch(e){return null}}

/* ---- latest commit (cached 10 min so we stay under GitHub's rate limit) ---- */
function latest(force){
 var c=read();if(!force&&c&&Date.now()-c.at<TTL)return Promise.resolve(c);
 var ctl=w.AbortController?new AbortController():null,tm=setTimeout(function(){ctl&&ctl.abort()},6000);
 return fetch(API,{headers:{Accept:"application/vnd.github+json"},signal:ctl?ctl.signal:undefined}).then(function(r){clearTimeout(tm);if(!r.ok)throw 0;return r.json()}).then(function(j){
  var m=String(j.commit&&j.commit.message||"").trim();
  var o={sha:j.sha,short:String(j.sha).slice(0,7),title:m.split("\n")[0],body:m.split("\n").slice(1).join("\n").trim(),url:j.html_url,date:j.commit&&j.commit.committer&&j.commit.committer.date,at:Date.now()};
  s("xmm.latest",JSON.stringify(o));return o}).catch(function(){clearTimeout(tm);return c||null})}
function label(){var c=read(),i=g("xmm.inst");return "Commit "+((c&&c.short)||(i?i.slice(0,7):"…"))}

/* ---- popup ---- */
var pop;
function close(){if(pop){pop.classList.remove("on");var p=pop;pop=null;setTimeout(function(){p.remove()},220)}}
function applyUpdate(c){
 var fin=function(){if(c)s("xmm.inst",c.sha);del("xmm.pend");location.reload()};
 try{Promise.all([w.caches?caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x)}))}):0,navigator.serviceWorker?navigator.serviceWorker.getRegistrations().then(function(r){return Promise.all(r.map(function(x){return x.unregister()}))}):0]).then(fin,fin)}catch(e){fin()}}
function show(c,since){
 if(pop)return;
 var left=Math.max(0,GRACE-(Date.now()-since)),must=left<=0,days=Math.ceil(left/DAY);
 var what=esc(c.title||"Improvements and fixes")+(c.body?"<br><span>"+esc(c.body.slice(0,300))+"</span>":"");
 pop=d.createElement("div");pop.id="g872";pop.setAttribute("role","dialog");pop.setAttribute("aria-modal","true");
 pop.innerHTML='<div class="bx"><h2>Update available</h2><p class="wn"><b>What’s new</b><br>'+what+'</p>'+
  '<p class="vr">New version: <a href="'+esc(c.url)+'" target="_blank" rel="noopener">GitHub commit '+esc(c.short)+'</a></p>'+
  '<p class="sk">'+(must?'This update is now required.':'You can skip for 7 days. '+days+' day'+(days===1?"":"s")+' left, then the update is required.')+'</p>'+
  '<div class="bt"><button type="button" class="go">Update now</button>'+(must?'':'<button type="button" class="no">Skip</button>')+'</div></div>';
 d.body.appendChild(pop);requestAnimationFrame(function(){pop&&pop.classList.add("on")});
 pop.querySelector(".go").onclick=function(){this.textContent="Updating…";applyUpdate(c)};
 var n=pop.querySelector(".no");if(n)n.onclick=function(){sessionStorage.setItem("xmm.skip","1");close()}}
function check(manual,out){
 return latest(manual).then(function(c){
  if(!c){if(out)out.textContent="Offline";return}
  var inst=g("xmm.inst");
  if(!inst){s("xmm.inst",c.sha);inst=c.sha}
  if(inst===c.sha){del("xmm.pend");if(out)out.textContent=label()+" · Up to date";return}
  var p;try{p=JSON.parse(g("xmm.pend")||"null")}catch(e){}
  if(!p){p={sha:c.sha,since:Date.now()};s("xmm.pend",JSON.stringify(p))}
  var must=Date.now()-p.since>=GRACE,skipped=false;try{skipped=sessionStorage.getItem("xmm.skip")==="1"}catch(e){}
  if(out)out.textContent=label()+" · Update available";
  if(manual||must||!skipped)show(c,p.since)})}
w.XMM_UPD={check:check,label:label,latest:latest};

/* ---- links: plain URLs in answers become blue clickable links ---- */
var URLRE=/\bhttps?:\/\/[^\s<>"')\]]+[^\s<>"')\].,;:!?]/g,pend=0;
function linkify(root){
 var W=d.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
  if(!/https?:\/\//.test(n.nodeValue))return NodeFilter.FILTER_REJECT;
  for(var p=n.parentNode;p&&p!==root;p=p.parentNode){var t=p.nodeName;if(t==="A"||t==="PRE"||t==="CODE"||t==="TEXTAREA")return NodeFilter.FILTER_REJECT}
  return NodeFilter.FILTER_ACCEPT}}),list=[],n;
 while((n=W.nextNode()))list.push(n);
 list.forEach(function(n){
  var t=n.nodeValue,f=d.createDocumentFragment(),i=0,m;URLRE.lastIndex=0;
  while((m=URLRE.exec(t))){if(m.index>i)f.appendChild(d.createTextNode(t.slice(i,m.index)));
   var a=d.createElement("a");a.href=m[0];a.textContent=m[0];a.target="_blank";a.rel="noopener noreferrer";f.appendChild(a);i=m.index+m[0].length}
  if(i){if(i<t.length)f.appendChild(d.createTextNode(t.slice(i)));n.parentNode.replaceChild(f,n)}})}
function sweep(){pend=0;d.querySelectorAll("#log .a .body, #log .body").forEach(function(b){try{linkify(b)}catch(e){}})}
function watch(){var L=d.getElementById("log");if(!L)return setTimeout(watch,400);
 new MutationObserver(function(){if(!pend)pend=setTimeout(sweep,250)}).observe(L,{childList:true,subtree:true,characterData:true});sweep()}
/* open every answer link in a new tab */
d.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("#log .body a[href]");if(a&&!a.target){a.target="_blank";a.rel="noopener noreferrer"}},true);

function boot(){watch();setTimeout(function(){check(false)},1200)}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",boot);else boot();
})();
