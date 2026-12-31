/* Text bends at the top rim of the glass, in every engine (WebKit has no SVG backdrop filter):
   thin slices each show a scaled copy of the messages lying under them. */
(function(){
"use strict";
var d=document,view=d.getElementById("view"),dock=d.getElementById("dock");
if(!view||!dock||(window.matchMedia&&matchMedia("(prefers-reduced-transparency: reduce)").matches))return;
var BANDS=[[0,6,1.9,1.02,10.6],[6,5,1.45,1.01,13.1],[11,5,1.15,1.005,16]]; /* top, height, scaleY, scaleX, origin: chosen so the slices join into one curve */
var st=d.createElement("style");
st.textContent=".xbend{position:absolute!important;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:-1!important}"+
".xbend>i{position:absolute;left:0;right:0;overflow:hidden;background:#2b2c31;display:block}"+
".ds-box{isolation:isolate}.xbend *{pointer-events:none!important}";
d.head.appendChild(st);
var box,layer,copies=[],t=0;
function force(el,o){for(var k in o)el.style.setProperty(k,o[k],"important")}
function build(){
  t=0;box=dock.querySelector(".ds-box");if(!box)return;
  if(layer)layer.remove();copies=[];
  if(!view.querySelector(".msg,[class*=msg]"))return;
  layer=d.createElement("div");layer.className="xbend";layer.setAttribute("aria-hidden","true");layer.inert=true;
  BANDS.forEach(function(b){
    var s=d.createElement("i"),c=view.cloneNode(true);
    s.style.top=b[0]+"px";s.style.height=b[1]+"px";
    c.querySelectorAll("script,iframe,video,audio").forEach(function(n){n.remove()});
    s.appendChild(c);layer.appendChild(s);copies.push({s:s,c:c,b:b});
  });
  box.insertBefore(layer,box.firstChild);place();
}
function place(){
  if(!layer||!layer.isConnected)return;
  var v=view.getBoundingClientRect();
  copies.forEach(function(o){
    var r=o.s.getBoundingClientRect();
    force(o.c,{position:"absolute",left:(v.left-r.left)+"px",top:(v.top-r.top)+"px",width:v.width+"px",height:v.height+"px",
      "max-height":"none",margin:"0",overflow:"hidden","scroll-behavior":"auto",transform:"scale("+o.b[3]+","+o.b[2]+")",
      "transform-origin":(r.left+r.width/2-v.left)+"px "+(r.top-o.b[0]+o.b[4]-v.top)+"px"});
    o.c.scrollTop=view.scrollTop;
  });
}
var raf=0;
function move(){if(!raf)raf=requestAnimationFrame(function(){raf=0;place()})}
function later(){if(!t)t=setTimeout(build,250)}
view.addEventListener("scroll",move,{passive:true});
addEventListener("resize",later);
new MutationObserver(later).observe(view,{childList:true,subtree:true,characterData:true});
new MutationObserver(function(){if(!box||!box.isConnected)later()}).observe(dock,{childList:true,subtree:true});
if(window.ResizeObserver)new ResizeObserver(later).observe(dock);
later();
})();
