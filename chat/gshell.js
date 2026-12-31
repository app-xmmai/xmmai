/* Home screen: greeting, input, three suggestions */
(function(){
"use strict";
var d=document,S=["Give me some ideas for a small get-together","Explain how noise-cancelling headphones work","Help me plan my week"];
var I='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="11.5" r="6"/><path d="M15 16l5 5M18 2v6M15 5h6"/></svg>';
function name(){try{var u=JSON.parse(localStorage.getItem("xmm.session")).user,m=u.user_metadata||{};return String(m.name||m.full_name||"").trim().split(/\s+/)[0]}catch(e){return""}}
var G='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
var N='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5H7a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3v-4M17.5 3.7a2 2 0 0 1 2.8 2.8L12 14.8l-3.5.7.7-3.5z"/></svg>';
function rail(){
  if(d.getElementById("gs-rail"))return;
  var r=d.createElement("nav");r.id="gs-rail";
  function b(a,l,i){return '<button type="button" class="gs-x" data-a="'+a+'" aria-label="'+l+'">'+i+'<span class="gs-l">'+l+'</span></button>'}
  r.innerHTML=b("xside","Open sidebar",'<img src="/chat/icon-mark.svg?v=1787" alt="">')+b("new","New chat",N)+b("settings","Settings",G);
  d.getElementById("app").appendChild(r);
  /* desktop: pointing at the closed bar opens the sidebar; leaving it closes it again */
  function peek(on){
    d.body.classList.toggle("gs-peek",on);
    var l=d.querySelector("#side .ds-menu .gs-l");if(l)l.textContent=on?"Keep open":"Close";
  }
  r.addEventListener("mouseenter",function(){if(matchMedia("(hover:hover) and (min-width:761px)").matches)peek(true)});
  var s=d.getElementById("side");
  s.addEventListener("mouseleave",function(){peek(false)});
  s.addEventListener("click",function(e){if(e.target.closest("[data-a]"))peek(false)});
}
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
  rail();labels();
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
