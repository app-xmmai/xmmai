/* v1130: new-chat screen upgrade. Adds the dotted 3D background, 4 icons around the greeting and the XLLM label. Touches no app logic. */
(function(){"use strict";
var d=document,main=d.getElementById("main"),view=d.getElementById("view");if(!main||!view)return;
var IC={a:'<path d="M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
 b:'<path d="M8 21h8M9 18h6M7 3l3 6M17 3l-3 6M12 9v4M7 3h10M9.5 13a3.5 3.5 0 105 0"/><path d="M6 21a8 8 0 018-8"/>',
 c:'<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>',
 d:'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>'};
var cv=d.createElement("canvas");cv.id="xh-bg";cv.setAttribute("aria-hidden","true");main.insertBefore(cv,main.firstChild);
var cx=cv.getContext("2d"),W=0,H=0,dpr=1,run=0,raf=0,t0=Date.now(),COL=24,ROW=16,col="236,236,234";
function size(){dpr=Math.min(window.devicePixelRatio||1,2);W=main.clientWidth;H=main.clientHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}
function tone(){try{var c=getComputedStyle(d.body).color.match(/\d+/g);if(c)col=c[0]+","+c[1]+","+c[2]}catch(e){}}
function frame(){raf=0;if(!run)return;
 var t=(Date.now()-t0)/1000,fov=.9*H,cy=H*.62;cx.clearRect(0,0,W,H);
 for(var r=0;r<ROW;r++){var z=1+r*.55,sc=fov/(z*160);
  for(var c=0;c<COL;c++){var x=(c-COL/2+.5)*46,y=Math.sin(c*.5+t*.9+r*.35)*18+Math.cos(r*.6-t*.7)*14;
   var px=W/2+x*sc,py=cy+(y+120)*sc*.9-r*1.2;if(px<-8||px>W+8||py<-8||py>H+8)continue;
   var a=Math.max(0,.5-r/(ROW*1.7)),s=Math.max(.6,2.2*sc*1.1);cx.fillStyle="rgba("+col+","+a.toFixed(3)+")";cx.beginPath();cx.arc(px,py,s,0,6.2832);cx.fill()}}
 raf=requestAnimationFrame(frame)}
function start(){if(run)return;run=1;tone();size();if(!raf)raf=requestAnimationFrame(frame)}
function stop(){run=0;if(raf){cancelAnimationFrame(raf);raf=0}}
function enhance(){
 var home=view.querySelector(".col.home"),on=!!home&&!d.hidden;main.classList.toggle("xh-on",on);on?start():stop();
 var hi=home&&home.querySelector(".hi");if(!hi||hi.classList.contains("xh"))return;
 hi.classList.add("xh");
 var img=hi.querySelector("img"),sp=hi.querySelector("span");if(!sp)return;
 var tag=d.createElement("em");tag.className="xh-tag";tag.innerHTML="<i></i>XMM AI XLLM";
 var top=d.createElement("div");top.className="xh-top";if(img)top.appendChild(img);top.appendChild(tag);hi.insertBefore(top,hi.firstChild);
 var gt=d.createElement("div");gt.className="xh-gt";hi.insertBefore(gt,sp);gt.appendChild(sp);
 "abcd".split("").forEach(function(k){var e=d.createElement("div");e.className="xh-ic "+k;e.innerHTML='<svg viewBox="0 0 24 24">'+IC[k]+"</svg>";gt.appendChild(e)})}
var q=0;new MutationObserver(function(){if(q)return;q=requestAnimationFrame(function(){q=0;enhance()})}).observe(view,{childList:true});
addEventListener("resize",function(){if(run)size()});
d.addEventListener("visibilitychange",function(){if(d.hidden)stop();else enhance()});
enhance();
})();
