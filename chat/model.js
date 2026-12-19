/* v721: model switcher at the left of the chat input */
(function(){"use strict";
var d=document,box=d.getElementById("in");if(!box)return;
var b=d.createElement("button");b.type="button";b.id="xmsw";b.setAttribute("aria-haspopup","menu");b.setAttribute("aria-expanded","false");b.title="Choose model";
var m=d.createElement("div");m.id="xmswm";m.setAttribute("role","menu");m.hidden=true;
box.appendChild(b);box.appendChild(m);
function T(){return window.XMM_T2}
function short(n){var L={"gemini-helium":"Gemini Helium","gemini-hydrogen":"Gemini Hydrogen","xmmgpt pro 7.0":"Pro 7.0","xmmgpt pro lite 7.0":"Pro Lite 7.0","xmmgpt 7.0":"7.0","xmmgpt 7.0 lite":"7.0 Lite"};if(L[n])return L[n];return String(n).replace(/^xmmgpt /,"").replace(/^./,function(c){return c.toUpperCase()})}
var last="";
function paint(){var t=T();if(!t||!t.model)return;if(t.model!==last){last=t.model;b.innerHTML="<span></span><i></i>";b.firstChild.textContent=short(last)}}
function close(){m.hidden=true;b.setAttribute("aria-expanded","false")}
function openMenu(){var t=T();if(!t)return;m.textContent="";t.models.forEach(function(x){var r=d.createElement("button");r.type="button";r.setAttribute("role","menuitemradio");r.setAttribute("aria-checked",String(x[0]===t.model));
  var n=d.createElement("b"),s=d.createElement("small");n.textContent=short(x[0]);s.textContent=String(x[1]).replace(/^[A-Za-z]+ · /,"");r.appendChild(n);r.appendChild(s);
  r.onclick=function(e){e.stopPropagation();t.setModel(x[0]);paint();close()};m.appendChild(r)});m.hidden=false;b.setAttribute("aria-expanded","true")}
b.onclick=function(e){e.preventDefault();e.stopPropagation();m.hidden?openMenu():close()};
d.addEventListener("click",function(e){if(!m.hidden&&!m.contains(e.target))close()});
d.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
paint();setInterval(paint,800); /* also follows /model and settings changes */
})();
