/* v883 Live preview box: HTML / SVG answers play right under the response; click the box for fullscreen. */
(function(){"use strict";
var d=document;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function cards(body){return[].slice.call(body.querySelectorAll(".fc:not(.wr)")).map(function(c){var p=c.querySelector("pre code");return{name:c.dataset.name||"",ext:(c.dataset.ext||"").toLowerCase(),code:p?p.textContent:""}}).filter(function(x){return x.code})}
function build(list){
 var h=list.filter(function(x){return/^(html?|svg)$/.test(x.ext)});if(!h.length)return null;
 var main=h.filter(function(x){return/index\.html?$/i.test(x.name)})[0]||h.filter(function(x){return/^html?$/.test(x.ext)})[0]||h[0],doc=main.code;
 if(main.ext==="svg")return'<!doctype html><meta charset="utf-8"><body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#fff">'+doc;
 var css=list.filter(function(x){return x.ext==="css"}),js=list.filter(function(x){return x.ext==="js"});
 css.forEach(function(c){var re=new RegExp('<link[^>]*href=["\'][^"\']*'+c.name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+'["\'][^>]*>',"i");if(re.test(doc))doc=doc.replace(re,"<style>"+c.code+"</style>");else doc=/<\/head>/i.test(doc)?doc.replace(/<\/head>/i,"<style>"+c.code+"</style></head>"):"<style>"+c.code+"</style>"+doc});
 js.forEach(function(c){var re=new RegExp('<script[^>]*src=["\'][^"\']*'+c.name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+'["\'][^>]*>\\s*</script>',"i");if(re.test(doc))doc=doc.replace(re,function(){return"<script>"+c.code+"<\/script>"});else doc=/<\/body>/i.test(doc)?doc.replace(/<\/body>/i,function(){return"<script>"+c.code+"<\/script></body>"}):doc+"<script>"+c.code+"<\/script>"});
 if(!/<html|<!doctype/i.test(doc))doc='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body>'+doc;
 return doc}
function frame(doc,live){var f=d.createElement("iframe");f.setAttribute("sandbox","allow-scripts allow-forms allow-modals allow-popups allow-pointer-lock");f.setAttribute("title","Live preview");f.srcdoc=doc;f.loading="lazy";if(!live)f.tabIndex=-1;return f}
function full(doc,title){
 var o=d.createElement("div");o.className="xlv-full";o.innerHTML='<div class="xlv-bar"><b>'+esc(title)+'</b><button type="button">Close ✕</button></div>';
 o.appendChild(frame(doc,true));d.body.appendChild(o);
 function close(){o.remove();d.removeEventListener("keydown",k,true)}function k(e){if(e.key==="Escape"){e.stopImmediatePropagation();close()}}
 o.querySelector("button").onclick=close;d.addEventListener("keydown",k,true)}
function scan(){
 var go=d.getElementById("go");if(go&&go.textContent==="■")return;
 d.querySelectorAll("#log .body").forEach(function(body){
  if(body.querySelector(".xlive")||body.querySelector(".fc.wr"))return;
  var doc=build(cards(body));if(!doc)return;
  var box=d.createElement("div");box.className="xlive";box.setAttribute("role","button");box.tabIndex=0;box.setAttribute("aria-label","Open live preview fullscreen");
  box.innerHTML='<div class="xlv-h"><span>▶ Live preview</span><em>Tap to open fullscreen</em></div><div class="xlv-f"></div>';
  box.querySelector(".xlv-f").appendChild(frame(doc,false));
  var open=function(){full(doc,"Live preview")};box.onclick=open;box.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();open()}};
  body.appendChild(box)})}
var t=null;function later(){clearTimeout(t);t=setTimeout(scan,500)}
function boot(){var log=d.getElementById("log");if(!log)return setTimeout(boot,400);new MutationObserver(later).observe(log,{childList:true,subtree:true});var g=d.getElementById("go");if(g)new MutationObserver(later).observe(g,{childList:true,characterData:true,subtree:true});later()}
boot();
})();
