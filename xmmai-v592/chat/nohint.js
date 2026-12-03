(function(){"use strict";
/* tapping a button never pops a hint bubble: native title tooltips are moved to aria-label */
function fix(root){try{[].forEach.call(root.querySelectorAll("button[title],[role=button][title],.icon-btn[title],a[title],.bob[title]"),function(e){var t=e.getAttribute("title");if(t&&!e.getAttribute("aria-label"))e.setAttribute("aria-label",t);e.removeAttribute("title")})}catch(e){}}
function all(){fix(document);var h=document.getElementById("v3host");if(h&&h.shadowRoot)fix(h.shadowRoot)}
var t=0;function soon(){if(t)return;t=setTimeout(function(){t=0;all()},120)}
all();[300,1000,2500].forEach(function(d){setTimeout(all,d)});
try{new MutationObserver(soon).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["title"]})}catch(e){}
document.addEventListener("pointerdown",all,true);
})();
