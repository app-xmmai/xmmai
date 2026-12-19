/* v1130: new-chat screen upgrade. Adds the dotted 3D background, 4 icons around the greeting and the XLLM label. Touches no app logic. */
(function(){"use strict";
var d=document,main=d.getElementById("main"),view=d.getElementById("view");if(!main||!view)return;
var IC={g:'<path d="M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
 m:'<path d="M8 21h8M9 18h6M7 3l3 6M17 3l-3 6M12 9v4M7 3h10M9.5 13a3.5 3.5 0 105 0"/><path d="M6 21a8 8 0 018-8"/>',
 l:'<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>',
 c:'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
 a:'<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',
 f:'<path d="M9 3h6M10 3v6L5 19a2 2 0 002 3h10a2 2 0 002-3l-5-10V3M7.5 15h9"/>',
 r:'<path d="M12 2c3 2 5 6 5 10l-2 3H9l-2-3c0-4 2-8 5-10zM9 15l-3 4M15 15l3 4"/><circle cx="12" cy="9.5" r="1.5"/>',
 p:'<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4"/>',
 s:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17l.7 1.8 1.8.7-1.8.7L19 22l-.7-1.8-1.8-.7 1.8-.7z"/>',
 t:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10l3 2-3 2M12 15h5"/>'};
var COLS=["#ffb454","#5ec8ff","#ffe066","#7dffb0","#ff8fab","#b79cff"];
function rnd(a,b){return a+Math.random()*(b-a)}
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
 requestAnimationFrame(function(){place(gt,sp)})}
function place(gt,sp){var g=gt.getBoundingClientRect(),t=sp.getBoundingClientRect(),pts=[],keys=Object.keys(IC);
 var tx0=t.left-g.left,ty0=t.top-g.top,tx1=tx0+t.width,ty1=ty0+t.height,pad=22;
 keys.forEach(function(k,i){var sz=Math.round(rnd(22,34)),x=0,y=0,ok=false;
  for(var n=0;n<40&&!ok;n++){x=rnd(-pad-sz*.5,g.width+pad-sz*.5);y=rnd(-pad-sz*.5,g.height+pad-sz*.5);
   var cxm=x+sz/2,cym=y+sz/2,inText=cxm>tx0-4&&cxm<tx1+4&&cym>ty0+2&&cym<ty1-2&&Math.random()<.65;
   ok=!inText&&pts.every(function(p){return Math.hypot(p[0]-cxm,p[1]-cym)>sz+10})}
  pts.push([x+sz/2,y+sz/2]);
  var e=d.createElement("div");e.className="xh-ic"+(k==="g"?" g":"");e.innerHTML='<svg viewBox="0 0 24 24">'+IC[k]+"</svg>";
  var st=e.style;st.left=x+"px";st.top=y+"px";st.width=st.height=sz+"px";st.color=COLS[(i+Math.floor(Math.random()*COLS.length))%COLS.length];
  st.setProperty("--dx",Math.round(rnd(-9,9))+"px");st.setProperty("--dy",Math.round(rnd(-16,-8))+"px");
  st.animationDelay=(1.2+i*.12).toFixed(2)+"s,"+(1.2+rnd(0,1.5)).toFixed(2)+"s";st.animationDuration=".5s,"+rnd(3.6,6.2).toFixed(2)+"s";
  gt.appendChild(e)})}
var q=0;new MutationObserver(function(){if(q)return;q=requestAnimationFrame(function(){q=0;enhance()})}).observe(view,{childList:true});
addEventListener("resize",function(){if(run)size()});
d.addEventListener("visibilitychange",function(){if(d.hidden)stop();else enhance()});
enhance();
})();
