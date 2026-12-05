/* v670: Dark / Light switch on the login screen. Until the user picks, the device setting is used.
   Forces the choice by rewriting every prefers-color-scheme media rule in the page's stylesheets. */
(function(){
"use strict";
var K="xmm.theme",H=document.documentElement,orig=new WeakMap(),mq=window.matchMedia&&matchMedia("(prefers-color-scheme: light)");
var pick=null;try{pick=localStorage.getItem(K)}catch(e){}
if(pick!=="dark"&&pick!=="light")pick=null;
function now(){return pick||(mq&&mq.matches?"light":"dark")}
function walk(rules){
 for(var i=0;i<rules.length;i++){var r=rules[i];
  if(r.media&&r.cssRules){var o=orig.get(r);if(o===undefined){o=r.media.mediaText;orig.set(r,o)}
   if(/prefers-color-scheme/i.test(o)){var t=!pick?o:o.replace(/\(\s*prefers-color-scheme\s*:\s*(light|dark)\s*\)/gi,function(m,s){return s.toLowerCase()===pick?"(min-width: 0px)":"(max-width: 0px)"});if(r.media.mediaText!==t)r.media.mediaText=t}}
  if(r.cssRules)walk(r.cssRules);
  if(r.styleSheet)try{walk(r.styleSheet.cssRules)}catch(e){}}}
function apply(){
 for(var i=0;i<document.styleSheets.length;i++)try{walk(document.styleSheets[i].cssRules)}catch(e){}
 H.setAttribute("data-theme",now());
 if(pick)H.style.setProperty("color-scheme",pick,"important");
 var m=document.querySelector('meta[name="theme-color"]'),c=now()==="light"?"#f6f6f7":"#0e0e10";if(m&&m.content!==c)m.content=c;
 [].forEach.call(document.querySelectorAll("#lgth button"),function(b){var on=b.dataset.th===now();b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)})}
function set(v){pick=v;try{localStorage.setItem(K,v)}catch(e){}apply()}
function addButtons(){
 var box=document.querySelector("#lg .lgc");if(!box||box.querySelector("#lgth"))return;
 var d=document.createElement("div");d.id="lgth";d.setAttribute("role","group");d.setAttribute("aria-label","Theme");
 [["dark","☾ Dark"],["light","☀ Light"]].forEach(function(x){var b=document.createElement("button");b.type="button";b.dataset.th=x[0];b.textContent=x[1];b.onclick=function(){set(x[0])};d.appendChild(b)});
 var h=box.querySelector("label");box.insertBefore(d,h);apply()}
var due=false;
function soon(){if(due)return;due=true;requestAnimationFrame(function(){due=false;apply()})}
function start(){
 apply();addButtons();
 new MutationObserver(addButtons).observe(document.body,{childList:true});
 new MutationObserver(soon).observe(document.head,{childList:true,subtree:true});
 document.addEventListener("load",function(e){if(e.target&&e.target.tagName==="LINK")soon()},true)}
if(mq&&mq.addEventListener)mq.addEventListener("change",apply);
apply();
if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
addEventListener("load",apply);
window.XMM_THEME={set:set,get:now};
})();
