/* Home screen: greeting, input, three suggestions */
(function(){
"use strict";
var d=document,S=["Give me some ideas for a small get-together","Explain how noise-cancelling headphones work","Help me plan my week"];
var I='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4l1.8 5.2L17 11l-5.2 1.8L10 18l-1.8-5.2L3 11l5.2-1.8zM18.5 3l.7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7zM18 15l.6 1.9 1.9.6-1.9.6L18 20l-.6-1.9-1.9-.6 1.9-.6z"/></svg>';
function name(){try{var u=JSON.parse(localStorage.getItem("xmm.session")).user,m=u.user_metadata||{};return String(m.name||m.full_name||"").trim().split(/\s+/)[0]}catch(e){return""}}
/* edge refraction for the input box; only Chromium can use an SVG filter behind glass */
if(/Chrome\//.test(navigator.userAgent)&&!d.getElementById("lg-refract")){
  d.body.insertAdjacentHTML("beforeend",'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="lg-refract" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.009 0.018" numOctaves="2" seed="7" result="n"/><feGaussianBlur in="n" stdDeviation="2" result="s"/><feDisplacementMap in="SourceGraphic" in2="s" scale="28" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');
  d.documentElement.classList.add("lg-r");
}
var dock=d.getElementById("dock");
function fit(){d.documentElement.style.setProperty("--gs-dock",(dock.querySelector(".comp")?dock.offsetHeight:0)+"px")}
if(window.ResizeObserver)new ResizeObserver(fit).observe(dock);
new MutationObserver(fit).observe(dock,{childList:true});
/* desktop: pointing at the closed sidebar widens it; leaving it narrows it again */
function peek(on){
  d.body.classList.toggle("gs-peek",on);
  var l=d.querySelector("#side .ds-menu .gs-l");if(l)l.textContent=on?"Keep open":"Close";
}
var side=d.getElementById("side");
side.addEventListener("mouseenter",function(){if(d.body.classList.contains("sbc")&&matchMedia("(hover:hover) and (min-width:761px)").matches)peek(true)});
side.addEventListener("mouseleave",function(){peek(false)});
side.addEventListener("click",function(e){if(e.target.closest("[data-a]"))peek(false)});
/* hover labels for the icon buttons */
function labels(){
  [["#plus","Add"],["#app .ds-voicebtn","Voice"],["#go .send","Send"],["#side .ds-menu","Close"]].forEach(function(p){
    d.querySelectorAll(p[0]).forEach(function(b){
      if(b.hasAttribute("title"))b.removeAttribute("title");
      if(b.querySelector(".gs-l"))return;
      var s=d.createElement("span");s.className="gs-l";s.textContent=p[1];b.classList.add("gs-x");b.appendChild(s);
    });
  });
}
function run(){
  labels();
  var h=d.getElementById("homec");if(!h||h.parentNode.querySelector(".gs-hi"))return;
  var hi=d.createElement("h1");hi.className="gs-hi";var n=name();hi.textContent=(n?"Hi "+n+", w":"W")+"hat\u2019s on your mind?";
  var l=d.createElement("div");l.className="gs-sug";
  S.forEach(function(x){var b=d.createElement("button");b.type="button";b.innerHTML=I+"<span></span>";b.lastChild.textContent=x;
    b.onclick=function(){var a=d.getElementById("ta");if(a){a.value=x;a.dispatchEvent(new Event("input",{bubbles:true}));a.focus()}};l.appendChild(b)});
  h.parentNode.insertBefore(hi,h);h.parentNode.appendChild(l);
}
new MutationObserver(run).observe(d.body,{childList:true,subtree:true});
run();
})();
