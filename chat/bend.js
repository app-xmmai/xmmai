/* Text stretches and wraps around the whole rim of the glass input. WebKit has no SVG backdrop filter.
   Chrome/Firefox bend one copy of the messages with an ordinary SVG filter; WebKit drops that filter, so there
   each side gets three thin strips, each a stretched copy, with scales chosen so the strips join up. */
(function(){
"use strict";
var d=document,view=d.getElementById("view"),dock=d.getElementById("dock");
if(!view||!dock||(window.matchMedia&&matchMedia("(prefers-reduced-transparency: reduce)").matches))return;
var NS="http://www.w3.org/2000/svg",RIM=22,BEND=10; /* rim width and strongest bend, px */
var st=d.createElement("style");
st.textContent=".xbend{position:absolute!important;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:-1!important}"+
".xbend>i,.xbend>i>b{position:absolute;inset:0;overflow:hidden;display:block}.xbend>i>b{background:#2b2c31}"+
".ds-box{isolation:isolate}.xbend *{pointer-events:none!important}";
d.head.appendChild(st);
var WEBKIT=/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium/.test(navigator.userAgent);
var STRIPS=[[0,6,8,3.84],[6,12,9.56,1.8],[12,18,12.89,1.17]]; /* from, to, source depth at "from", stretch */
var box,layer,ring,lens,copy,strips=[],size="",builtAt=0,t=0;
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
  var r=Math.min(parseFloat(getComputedStyle(box).borderTopLeftRadius)||24,w/2,h/2),rim=Math.min(RIM,h*.45),key=[w,h,r].join();
  if(key===size&&lens.isConnected)return;size=key;
  if(lens)lens.remove();
  lens=el("svg",{width:0,height:0,"aria-hidden":"true",style:"position:absolute"});
  var f=el("filter",{id:"xbend-f",filterUnits:"userSpaceOnUse",primitiveUnits:"userSpaceOnUse",x:0,y:0,width:w,height:h,"color-interpolation-filters":"sRGB"});
  f.appendChild(el("feImage",{href:map(w,h,r,rim,BEND),x:0,y:0,width:w,height:h,preserveAspectRatio:"none",result:"m"}));
  f.appendChild(el("feDisplacementMap",{in:"SourceGraphic",in2:"m",scale:BEND*2,xChannelSelector:"R",yChannelSelector:"G"}));
  lens.appendChild(f);d.body.appendChild(lens);
  var i=rim,clip='path(evenodd,"'+rr(0,0,w,h,r)+rr(i,i,w-2*i,h-2*i,r-i)+'")';
  ring.style.clipPath=clip;ring.style.webkitClipPath=clip;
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
  builtAt=view.scrollTop;strips=[];size="";
  if(WEBKIT){
    ["top","bottom","left","right"].forEach(function(side){
      STRIPS.forEach(function(g){
        var cut=d.createElement("i"),band=d.createElement("b"),c=snapshot();
        band.appendChild(c);cut.appendChild(band);layer.appendChild(cut);strips.push({side:side,g:g,cut:cut,band:band,c:c});
      });
    });
  }else{
    ring=d.createElement("i");var bent=d.createElement("b");bent.style.filter="url(#xbend-f)";
    copy=snapshot();bent.appendChild(copy);ring.appendChild(bent);layer.appendChild(ring);
  }
  box.insertBefore(layer,box.firstChild);place();
}
function clip(e,v){e.style.clipPath=v;e.style.webkitClipPath=v}
function lay(c,v,b,extra){
  var o={position:"absolute",left:(v.left-b.left)+"px",top:(v.top-b.top)+"px",width:v.width+"px",height:v.height+"px",
    "max-height":"none",margin:"0",overflow:"hidden","scroll-behavior":"auto"};
  for(var k in extra)o[k]=extra[k];
  force(c,o);c.scrollTop=view.scrollTop;
}
function place(){
  if(!layer||!layer.isConnected)return;
  var v=view.getBoundingClientRect(),b=layer.getBoundingClientRect(),w=Math.round(b.width),h=Math.round(b.height);
  if(!w||!h)return;
  if(!WEBKIT){shape(w,h);lay(copy,v,b);return}
  var r=Math.min(parseFloat(getComputedStyle(box).borderTopLeftRadius)||24,w/2,h/2),m=h/2,
    side={top:"0 0,"+w+"px 0,"+(w-m)+"px "+m+"px,"+m+"px "+m+"px",
      bottom:"0 "+h+"px,"+w+"px "+h+"px,"+(w-m)+"px "+m+"px,"+m+"px "+m+"px",
      left:"0 0,"+m+"px "+m+"px,0 "+h+"px",
      right:w+"px 0,"+(w-m)+"px "+m+"px,"+w+"px "+h+"px"};
  var pts=function(x){return "polygon("+x.replace(/(^|[ ,])0(?=[ ,]|$)/g,"$10px")+")"};
  strips.forEach(function(o){
    var a=o.g[0],z=Math.min(o.g[1],h/2),k=o.g[3],p=(k*o.g[2]-a)/(k-1); /* p: depth that stays still */
    var x=w/2,y=h/2,sx=1,sy=1;
    if(o.side==="top"){y=p;sy=k}else if(o.side==="bottom"){y=h-p;sy=k}else if(o.side==="left"){x=p;sx=k}else{x=w-p;sx=k}
    clip(o.cut,pts(side[o.side]));
    clip(o.band,'path(evenodd,"'+rr(a,a,w-2*a,h-2*a,r-a)+rr(z,z,w-2*z,h-2*z,r-z)+'")');
    lay(o.c,v,b,{transform:"scale("+sx+","+sy+")","transform-origin":(b.left+x-v.left)+"px "+(b.top+y-v.top)+"px"});
  });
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
