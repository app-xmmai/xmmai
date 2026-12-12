/* v660: white dots with a diagonal wave (top-left corner -> bottom-right corner), locks scroll on the empty new chat */
(function(){
"use strict";
var cv=document.createElement("canvas");cv.id="dots660";cv.setAttribute("aria-hidden","true");
document.body.insertBefore(cv,document.body.firstChild);
var cx=cv.getContext("2d"),W=0,H=0,D=1,GAP=26,diag=1,raf=0,t0=performance.now();
var reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
function size(){D=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=Math.round(W*D);cv.height=Math.round(H*D);cx.setTransform(D,0,0,D,0,0);GAP=W<700?22:28;diag=W+H}
function draw(now){
 var t=(now-t0)/1000,sp=diag/5.5;       /* wave crosses the screen in ~5.5s */
 cx.clearRect(0,0,W,H);
 var ox=(W%GAP)/2,oy=(H%GAP)/2,band=diag/2.4;
 for(var y=oy;y<H;y+=GAP){for(var x=ox;x<W;x+=GAP){
  var p=((x+y)-(t*sp))%(diag+band*.5);if(p<0)p+=diag+band*.5;  /* distance behind the wave front */
  var w=Math.max(0,1-Math.abs(p-band*.5)/(band*.5));          /* 0..1 bump travelling corner->corner */
  w=w*w*(3-2*w);
  var r=.9+w*1.9,a=.16+w*.7;
  cx.globalAlpha=a;cx.beginPath();cx.arc(x,y,r,0,6.2832);cx.fillStyle="#fff";cx.fill();
 }}
 cx.globalAlpha=1;
 if(!reduce)raf=requestAnimationFrame(draw);
}
function start(){cancelAnimationFrame(raf);size();if(reduce){draw(t0+1500)}else raf=requestAnimationFrame(draw)}
addEventListener("resize",start);addEventListener("orientationchange",function(){setTimeout(start,150)});
document.addEventListener("visibilitychange",function(){if(document.hidden)cancelAnimationFrame(raf);else start()});
start();
/* lock scrolling while the chat is new/empty (no user messages yet) */
var log=document.getElementById("log");
function chk(){document.body.classList.toggle("n660",!(log&&log.querySelector(".u")))}
if(log){chk();new MutationObserver(chk).observe(log,{childList:true,subtree:true})}
/* block pinch zoom + rubber-band page drag on the new chat */
["gesturestart","gesturechange"].forEach(function(e){document.addEventListener(e,function(ev){ev.preventDefault()},{passive:false})});
document.addEventListener("touchmove",function(ev){
 if(!document.body.classList.contains("n660"))return;
 var el=ev.target;while(el&&el!==document.body){if(el.id==="side"||el.id==="menu"||el.tagName==="TEXTAREA"||el.id==="masp")return;el=el.parentNode}
 ev.preventDefault()},{passive:false});
})();
