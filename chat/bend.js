/* A better-looking blur: the messages behind the input are magnified and stretched around its whole
   shape until they can barely be read. WebKit drops SVG filters, so there they are only magnified. */
(function(){
"use strict";
var d=document,view=d.getElementById("view"),dock=d.getElementById("dock");
if(!view||!dock||(window.matchMedia&&matchMedia("(prefers-reduced-transparency: reduce)").matches))return;
var NS="http://www.w3.org/2000/svg",RIM=13,BEND=7; /* rim width and strongest bend, px */
var st=d.createElement("style");
st.textContent=".xbend{position:absolute!important;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:-1!important}"+
".xbend>b{position:absolute;inset:0;overflow:hidden;display:block;background:#22232a}"+
".xbend>b>*{opacity:.62}.ds-box{isolation:isolate}.xbend *{pointer-events:none!important}";
d.head.appendChild(st);
var WEBKIT=/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium/.test(navigator.userAgent);
var box,layer,lens,bent,copy,size="",builtAt=0,t=0;
var ZOOM=[1.08,2.1]; /* sideways, upright magnification */
function force(el,o){for(var k in o)el.style.setProperty(k,o[k],"important")}
function rr(x,y,w,h,r){ /* rounded rectangle as an SVG path */
  r=Math.max(0,Math.min(r,w/2,h/2));
  return "M"+(x+r)+" "+y+"h"+(w-2*r)+"a"+r+" "+r+" 0 0 1 "+r+" "+r+"v"+(h-2*r)+"a"+r+" "+r+" 0 0 1 "+(-r)+" "+r+
    "h"+(2*r-w)+"a"+r+" "+r+" 0 0 1 "+(-r)+" "+(-r)+"v"+(2*r-h)+"a"+r+" "+r+" 0 0 1 "+r+" "+(-r)+"Z";
}
/* red/green of the map say how far inward each rim pixel looks: most at the edge, none past the rim */
function map(w,h,r,rim,bend){
  var c=d.createElement("canvas");c.width=w;c.height=h;
  var g=c.getContext("2d"),img=g.createImageData(w,h),p=img.data,x,y,i=0;
  for(y=0;y<h;y++)for(x=0;x<w;x++,i+=4){
    var px=x+.5-w/2,py=y+.5-h/2,qx=Math.abs(px)-(w/2-r),qy=Math.abs(py)-(h/2-r),nx=0,ny=0,depth;
    if(qx>0&&qy>0){var l=Math.sqrt(qx*qx+qy*qy);depth=r-l;nx=qx/l;ny=qy/l}
    else if(qx>qy){depth=r-qx;nx=1}else{depth=r-qy;ny=1}
    var k=depth<rim?Math.pow(1-Math.max(0,depth)/rim,2):0;
    p[i]=128-127*k*nx*(px<0?-1:1);p[i+1]=128-127*k*ny*(py<0?-1:1);p[i+2]=128;p[i+3]=255;
  }
  g.putImageData(img,0,0);return c.toDataURL();
}
function el(name,attrs){var e=d.createElementNS(NS,name);for(var k in attrs)e.setAttribute(k,attrs[k]);return e}
function shape(w,h){
  var r=Math.min(parseFloat(getComputedStyle(box).borderTopLeftRadius)||24,w/2,h/2),key=[w,h,r].join();
  if(key===size&&lens&&lens.isConnected)return;size=key;
  if(lens)lens.remove();
  var rim=Math.min(h/2,48),bend=rim*.48; /* just under half the rim, so text smears without folding over */
  lens=el("svg",{width:0,height:0,"aria-hidden":"true",style:"position:absolute"});
  var f=el("filter",{id:"xbend-f",filterUnits:"userSpaceOnUse",primitiveUnits:"userSpaceOnUse",x:0,y:0,width:w,height:h,"color-interpolation-filters":"sRGB"});
  f.appendChild(el("feImage",{href:map(w,h,r,rim,bend),x:0,y:0,width:w,height:h,preserveAspectRatio:"none",result:"m"}));
  f.appendChild(el("feDisplacementMap",{in:"SourceGraphic",in2:"m",scale:bend*2,xChannelSelector:"R",yChannelSelector:"G"}));
  lens.appendChild(f);d.body.appendChild(lens);
}
/* keep the copy light: empty out whatever is far from the input, keeping its height */
function prune(o,c,top,bottom){
  for(var i=0;i<o.children.length;i++){
    var a=o.children[i],b=c.children[i],r=a.getBoundingClientRect();
    if(!r.height)continue;
    if(r.bottom<top||r.top>bottom){b.textContent="";force(b,{height:r.height+"px","min-height":r.height+"px","box-sizing":"border-box",visibility:"hidden"})}
    else if(r.height>bottom-top)prune(a,b,top,bottom);
  }
}
function snapshot(){
  var c=view.cloneNode(true),r=box.getBoundingClientRect();
  prune(view,c,r.top-600,r.bottom+600);
  c.querySelectorAll("script,iframe,video,audio").forEach(function(n){n.remove()});
  c.removeAttribute("aria-live");return c;
}
function build(){
  t=0;box=dock.querySelector(".ds-box");if(!box)return;
  if(layer)layer.remove();layer=null;
  if(!view.querySelector(".msg,[class*=msg]"))return;
  layer=d.createElement("div");layer.className="xbend";layer.setAttribute("aria-hidden","true");layer.inert=true;
  builtAt=view.scrollTop;size="";
  bent=d.createElement("b");bent.style.filter=WEBKIT?"blur(2.3px)":"url(#xbend-f) blur(1.9px)";
  copy=snapshot();bent.appendChild(copy);layer.appendChild(bent);
  box.insertBefore(layer,box.firstChild);place();
}
function place(){
  if(!layer||!layer.isConnected)return;
  var v=view.getBoundingClientRect(),b=layer.getBoundingClientRect(),w=Math.round(b.width),h=Math.round(b.height);
  if(!w||!h)return;
  if(!WEBKIT)shape(w,h);
  force(copy,{position:"absolute",left:(v.left-b.left)+"px",top:(v.top-b.top)+"px",width:v.width+"px",height:v.height+"px",
    "max-height":"none",margin:"0",overflow:"hidden","scroll-behavior":"auto",
    transform:"scale("+ZOOM[0]+","+ZOOM[1]+")","transform-origin":(b.left+w/2-v.left)+"px "+(b.top+h/2-v.top)+"px"});
  copy.scrollTop=view.scrollTop;
}
var raf=0;
function move(){if(Math.abs(view.scrollTop-builtAt)>400)later();if(!raf)raf=requestAnimationFrame(function(){raf=0;place()})}
function later(){if(!t)t=setTimeout(build,250)}
view.addEventListener("scroll",move,{passive:true});
addEventListener("resize",later);
new MutationObserver(later).observe(view,{childList:true,subtree:true,characterData:true});
new MutationObserver(function(){if(!box||!box.isConnected)later()}).observe(dock,{childList:true,subtree:true});
if(window.ResizeObserver)new ResizeObserver(later).observe(dock);
later();
})();
