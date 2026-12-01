/* XMM AI v489 phone UI: builds the Siri-style start page. Phones/tablets only (PC keeps the Kimi-style screen). */
(function(){"use strict";
var pc=matchMedia("(min-width:1100px) and (hover:hover) and (pointer:fine)");if(pc.matches)return;
var $=function(s,r){return(r||document).querySelector(s)};
var SUG=[["✨","Plan my day and keep it simple"],["🖼","Create an image of a sunset over the sea"],["💡","Explain something hard, like I’m 12"],["✉️","Write a polite email for me"]];
function fill(t){var m=$("#msg");if(!m)return;m.value=t;m.dispatchEvent(new Event("input",{bubbles:true}));m.focus();setTimeout(function(){var b=$("#sendBtn");if(b)b.click()},80)}
function name(){try{return JSON.parse(localStorage.getItem("xmm.name")||'""')||""}catch(e){return""}}
function build(){var vc=$("#viewChat");if(!vc)return false;
 if(!$(".sr-start",vc)){var d=document.createElement("div");d.className="sr-start";
  d.innerHTML='<div class="sr-orb"></div><h2 class="sr-h"></h2><p class="sr-sub">Search or ask anything</p><div class="sr-sug"></div>';
  var s=$(".sr-sug",d);SUG.forEach(function(x){var b=document.createElement("button");b.type="button";b.innerHTML="<i>"+x[0]+"</i><span></span>";$("span",b).textContent=x[1];b.onclick=function(){fill(x[1])};s.appendChild(b)});
  vc.insertBefore(d,vc.firstChild)}
 var h=$(".sr-h");if(h)h.textContent=name()?"Hi "+name()+", what’s up?":"How can I help?";
 var m=$("#msg");if(m&&m.getAttribute("placeholder")!=="Search or Ask")m.setAttribute("placeholder","Search or Ask");
 return true}
var n=0,iv=setInterval(function(){build();if(++n>120)clearInterval(iv)},250);
setInterval(function(){var m=$("#msg");if(m&&m.getAttribute("placeholder")!=="Search or Ask"&&!pc.matches)m.setAttribute("placeholder","Search or Ask")},1500);
})();
