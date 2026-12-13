/* v886: forced update screen (no skip). v872: update popup (GitHub commit based), blue clickable links in answers. */
(function(){"use strict";
var d=document,w=window,LS;try{LS=w.localStorage}catch(e){}
var REPO="app-xmmai/xmmai",API="https://api.github.com/repos/"+REPO+"/commits/main",DAY=864e5,GRACE=0,TTL=60*1e3;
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
 var done=0,fin=function(){if(done)return;done=1;if(c)s("xmm.inst",c.sha);del("xmm.pend");location.reload()};setTimeout(fin,1200);
 try{Promise.all([w.caches?caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x)}))}):0,navigator.serviceWorker?navigator.serviceWorker.getRegistrations().then(function(r){return Promise.all(r.map(function(x){return x.unregister()}))}):0]).then(fin,fin)}catch(e){fin()}}
function show(c){
 if(pop)return;
 pop=d.createElement("div");pop.id="g872";pop.setAttribute("role","alertdialog");pop.setAttribute("aria-modal","true");pop.setAttribute("aria-labelledby","g872t");
 pop.innerHTML='<div class="gi"><h2 id="g872t">New Update Available</h2>'+
  '<p>We\u2019ve made some exciting improvements on the xllm app! Update now to enjoy the latest features and performance upgrades!</p>'+
  '<button type="button" class="go">Update Now</button></div>'+
  '<img class="ic" src="/chat/pwa-512.png" alt="" draggable="false">';
 d.body.appendChild(pop);requestAnimationFrame(function(){pop&&pop.classList.add("on")});
 /* forced update: no skip, no close, no Escape */
 pop.addEventListener("keydown",function(e){if(e.key==="Escape"||e.key==="Tab"&&!e.shiftKey&&e.target.classList.contains("go")){e.preventDefault()}},true);
 var go=pop.querySelector(".go");go.onclick=function(){this.disabled=true;this.textContent="Updating…";applyUpdate(c)};
 }
function check(manual,out){
 return latest(manual).then(function(c){
  if(!c){if(out)out.textContent="Offline";return}
  var inst=g("xmm.inst");
  if(!inst){s("xmm.inst",c.sha);inst=c.sha}
  if(inst===c.sha){del("xmm.pend");if(out)out.textContent=label()+" · Up to date";return}
  var p;try{p=JSON.parse(g("xmm.pend")||"null")}catch(e){}
  if(!p){p={sha:c.sha,since:Date.now()};s("xmm.pend",JSON.stringify(p))}
    if(out)out.textContent=label()+" · Update available";
  show(c)})}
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

function boot(){watch();check(false);d.addEventListener("visibilitychange",function(){if(!d.hidden)check(false)});w.addEventListener("online",function(){check(true)})}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",boot);else boot();
})();
