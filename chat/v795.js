/* xmmgpt v795: old model dialog from the top pill, no sidebar search input, voice mode ring + text. */
(function(){"use strict";
var d=document,menu=null;
function T(){return window.XMM_T2}
function short(n){var L={"gemini-helium":"Gemini Helium","gemini-hydrogen":"Gemini Hydrogen","xmmgpt pro 7.0":"Pro 7.0","xmmgpt pro lite 7.0":"Pro Lite 7.0","xmmgpt 7.0":"7.0","xmmgpt 7.0 lite":"7.0 Lite"};if(L[n])return L[n];return String(n).replace(/^xmmgpt /,"").replace(/^./,function(c){return c.toUpperCase()})}
function close(){if(menu){menu.remove();menu=null}}
function open(anchor){
 var t=T();if(!t||!t.models)return;close();
 menu=d.createElement("div");menu.id="x794m";menu.setAttribute("role","menu");
 t.models.forEach(function(x){
  var r=d.createElement("button");r.type="button";r.setAttribute("role","menuitemradio");r.setAttribute("aria-checked",String(x[0]===t.model));
  var n=d.createElement("b"),s=d.createElement("small");n.textContent=short(x[0]);s.textContent=String(x[1]).replace(/^[A-Za-z]+ · /,"");r.appendChild(n);r.appendChild(s);
  r.onclick=function(e){e.stopPropagation();t.setModel(x[0]);close()};menu.appendChild(r)});
 d.body.appendChild(menu);
 var b=anchor.getBoundingClientRect(),w=Math.min(innerWidth-28,270);
 menu.style.width=w+"px";menu.style.top=(b.bottom+10)+"px";menu.style.left=Math.max(14,Math.min(b.left,innerWidth-w-14))+"px"}
/* capture phase: the new menu never opens, the old dialog does */
d.addEventListener("click",function(e){
 var p=e.target.closest&&e.target.closest("#k79m");
 if(p){e.stopImmediatePropagation();e.preventDefault();menu?close():open(p);return}
 if(menu&&!menu.contains(e.target))close()},true);
d.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
addEventListener("resize",close);

function noSideSearch(){var l=d.querySelectorAll("#side #sq,#side #v5Search,#side input[type=search]");for(var i=0;i<l.length;i++)if(l[i].parentNode)l[i].parentNode.removeChild(l[i])}

function voice(){
 var vo=d.getElementById("vo");if(!vo)return;
 var o=vo.querySelector(".v7o");
 if(o&&!o.querySelector(".x794ring")){var im=d.createElement("img");im.className="x794ring";im.src="/media/xmmai-ring.png?v=1144";im.alt="";im.decoding="async";o.appendChild(im)}
 if(!vo.querySelector(".x794band")){
  var w="",i;for(i=0;i<6;i++)w+="<span>XMMGPT<small>by</small>XMM AI</span>";
  var b=d.createElement("div");b.className="x794band";b.setAttribute("aria-hidden","true");
  b.innerHTML='<div class="x794track">'+w+w+'</div>';vo.insertBefore(b,vo.firstChild)}}

var t=0;function run(){if(t)return;t=setTimeout(function(){t=0;try{noSideSearch();voice()}catch(e){}},40)}
run();new MutationObserver(run).observe(d.documentElement,{childList:true,subtree:true});
})();
