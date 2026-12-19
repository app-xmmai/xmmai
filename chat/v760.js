/* v760 */
(function(){"use strict";
var d=document,L={"gemini-helium":"Gemini Helium","gemini-hydrogen":"Gemini Hydrogen","xmmgpt pro 7.0":"Pro 7.0","xmmgpt pro lite 7.0":"Pro Lite 7.0","xmmgpt 7.0":"7.0","xmmgpt 7.0 lite":"7.0 Lite"},ORDER=["Pro 7.0","Pro Lite 7.0","7.0","7.0 Lite"];
function nm(n){return L[n]||String(n).replace(/^xmmgpt /,"").replace(/^./,function(c){return c.toUpperCase()})}
/* no cloud */
function nocloud(){var c=d.getElementById("x720bg");if(c&&c.parentNode)c.parentNode.removeChild(c)}
/* remove small legal/sub text from the new-chat page */
var RX=[/AI assistant by XMM AI\.?\s*About/i,/^Chat, create images, build websites/i];
function clean(){var home=d.querySelector(".home")||d.getElementById("win");if(!home)return;
 var all=home.querySelectorAll("p,div,span,small");
 for(var i=0;i<all.length;i++){var e=all[i],t=(e.textContent||"").trim();if(!t||t.length>200||e.classList.contains("x760hide"))continue;
  for(var k=0;k<RX.length;k++){if(RX[k].test(t)){var ch=e.children,deeper=false;for(var j=0;j<ch.length;j++){if(RX[k].test((ch[j].textContent||"").trim())){deeper=true;break}}
   if(!deeper&&!e.querySelector("textarea,input,button#go"))e.classList.add("x760hide")}}}
 /* rail helpers: wrap Donate text, tag search input + account pill */
 var s=d.getElementById("side");if(!s)return;
 var dn=s.querySelector("#sdon,[data-donate]");if(dn&&!dn.__x){dn.__x=1;var n=dn.childNodes;for(var q=0;q<n.length;q++){if(n[q].nodeType===3){var m=n[q].nodeValue.match(/^(\s*\S?\s+)(\S.*)$/);if(m&&/donate/i.test(m[2])){var sp=d.createElement("span");sp.className="x760t";sp.textContent=m[2];n[q].nodeValue=m[1];n[q].parentNode.insertBefore(sp,n[q].nextSibling)}else if(/donate/i.test(n[q].nodeValue)&&!m){var sp2=d.createElement("span");sp2.className="x760t";sp2.textContent=n[q].nodeValue;n[q].parentNode.replaceChild(sp2,n[q])}break}}}
 var ins=s.querySelectorAll("input");for(var a=0;a<ins.length;a++){var p=ins[a],c=p;while(c.parentNode&&c.parentNode!==s&&c.parentNode.id!=="sl"&&c.parentNode.children.length===1)c=c.parentNode;c.classList.add("x760in")}}
/* glass model switcher */
var menu=null;
function T(){return window.XMM_T2}
function close(){if(menu)menu.classList.remove("on")}
function open(btn){var t=T();if(!t||!t.models)return false;
 if(!menu){menu=d.createElement("div");menu.id="x760m";menu.setAttribute("role","menu");d.body.appendChild(menu)}
 menu.textContent="";
 var list=t.models.slice().sort(function(a,b){return ORDER.indexOf(nm(a[0]))-ORDER.indexOf(nm(b[0]))});
 list.forEach(function(x){var r=d.createElement("button");r.type="button";r.setAttribute("role","menuitemradio");r.setAttribute("aria-checked",String(x[0]===t.model));
  var b=d.createElement("b"),s=d.createElement("small");b.textContent="XMMGPT "+nm(x[0]);s.textContent=x[1];r.appendChild(b);r.appendChild(s);
  r.addEventListener("click",function(e){e.stopPropagation();t.setModel(x[0]);var sp=btn.querySelector("span");if(sp)sp.textContent=nm(x[0]);close()});menu.appendChild(r)});
 var R=btn.getBoundingClientRect();menu.style.visibility="hidden";menu.classList.add("on");
 var h=menu.offsetHeight,w=menu.offsetWidth,top=R.top-h-12;if(top<8)top=R.bottom+12;
 var left=Math.min(Math.max(8,R.right-w),innerWidth-w-8);
 menu.style.top=top+"px";menu.style.left=left+"px";menu.style.visibility="";btn.setAttribute("aria-expanded","true");return true}
d.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#xmsw");
 if(b){e.preventDefault();e.stopImmediatePropagation();if(menu&&menu.classList.contains("on")){close();b.setAttribute("aria-expanded","false")}else open(b);return}
 if(menu&&!menu.contains(e.target))close()},true);
d.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
addEventListener("resize",close);
function tick(){nocloud();clean();var b=d.getElementById("xmsw"),t=T();if(b&&t&&t.model){var sp=b.querySelector("span");if(sp&&sp.textContent!==nm(t.model))sp.textContent=nm(t.model)}}
tick();setInterval(tick,600);
try{new MutationObserver(function(){nocloud();clean()}).observe(d.body,{childList:true,subtree:true})}catch(e){}
})();
