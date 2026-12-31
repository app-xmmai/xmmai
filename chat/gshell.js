/* Home screen: greeting, input, three suggestions */
(function(){
"use strict";
var d=document,S=["Give me some ideas for a small get-together","Explain how noise-cancelling headphones work","Help me plan my week"];
var I='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="11.5" r="6"/><path d="M15 16l5 5M18 2v6M15 5h6"/></svg>';
function name(){try{var u=JSON.parse(localStorage.getItem("xmm.session")).user,m=u.user_metadata||{};return String(m.name||m.full_name||"").trim().split(/\s+/)[0]}catch(e){return""}}
function run(){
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
