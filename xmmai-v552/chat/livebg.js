/* v517: live wallpaper. ball drops to the bottom -> wallpaper rises -> stays alive (glow, sweep, motes) */
(function(){
var de=document.documentElement,rm=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
if(rm)return;
de.classList.add("xl-pre");
setTimeout(function(){de.classList.remove("xl-pre")},6000);
function bez(a,b,c,d){return function(x){var lo=0,hi=1,t=x;for(var i=0;i<24;i++){t=(lo+hi)/2;var cx=3*a*t*(1-t)*(1-t)+3*c*t*t*(1-t)+t*t*t;if(cx<x)lo=t;else hi=t}return 3*b*t*(1-t)*(1-t)+3*d*t*t*(1-t)+t*t*t}}
var ez=bez(.22,.8,.2,1),RISE=1500;
function start(){
 var cv=document.createElement("canvas"),cx=cv.getContext("2d"),W=0,H=0,S=1;
 cv.id="xmmLive";cv.style.cssText="position:fixed;left:0;top:0;width:100%;height:100%;z-index:-1;pointer-events:none";
 document.body.appendChild(cv);
 function size(sc){S=sc;W=window.innerWidth;H=window.innerHeight;cv.width=Math.max(2,Math.round(W*S));cv.height=Math.max(2,Math.round(H*S));cx.setTransform(S,0,0,S,0,0)}
 size(Math.min(window.devicePixelRatio||1,2));
 window.addEventListener("resize",function(){size(S)});
 var imgOk=false,im=new Image();im.onload=im.onerror=function(){imgOk=true};im.src=(window.innerWidth>window.innerHeight?"voice-bg-4k-land.webp":"voice-bg-4k.webp");
 setTimeout(function(){imgOk=true},2500);
 var t0=performance.now(),riseT=0,live=false,last=0,motes=[];
 for(var i=0;i<16;i++)motes.push({x:Math.random(),y:Math.random(),r:.8+Math.random()*1.8,v:.006+Math.random()*.014,p:Math.random()*6.28});
 function ball(x,y,r,sx,sy,a){if(a<=0)return;cx.save();cx.globalAlpha=a;cx.translate(x,y);cx.scale(sx,sy);
  var g=cx.createRadialGradient(-r*.3,-r*.35,r*.08,0,0,r);g.addColorStop(0,"#fff");g.addColorStop(.25,"#c4ecff");g.addColorStop(.6,"#3b8cff");g.addColorStop(1,"#1230b8");
  cx.shadowColor="rgba(80,200,255,.85)";cx.shadowBlur=r*1.6;cx.fillStyle=g;cx.beginPath();cx.arc(0,0,r,0,6.2832);cx.fill();cx.restore()}
 function intro(now){var t=(now-t0)/1000,r=Math.max(16,Math.min(W,H)*.05),bx=W/2,gy=H-r-14;
  cx.clearRect(0,0,W,H);
  var p=Math.min(1,t/.8),y=-r*2+(gy+r*2)*p*p,sx=1,sy=1,a=1;
  if(t<.8){for(var k=3;k>=1;k--){ball(bx,y-k*r*.9*p,r*(1-k*.06),.9,1.25,.12*(4-k)/3*p)}}
  if(t>=.8){var s=Math.max(0,1-(t-.8)/.28);sx=1+.5*s;sy=1-.38*s;y=gy+r*(1-sy);
   var q=Math.min(1,(t-.8)/.9);if(q<1){cx.save();cx.globalAlpha=.55*(1-q);cx.strokeStyle="rgba(110,225,240,1)";cx.lineWidth=3;cx.shadowColor="rgba(80,220,240,.9)";cx.shadowBlur=16;cx.beginPath();cx.ellipse(bx,gy+r,q*W*.85,q*W*.2,0,0,6.2832);cx.stroke();cx.restore()}}
  if(t>=.85&&imgOk&&!riseT){riseT=now;de.classList.remove("xl-pre");de.classList.add("xl-go")}
  var p2=0;if(riseT){p2=Math.min(1,(now-riseT)/RISE);var ab=Math.min(1,(now-riseT)/450);a=1-ab;sx*=1-ab*.6;sy*=1-ab*.6;
   var f=H*(1-ez(p2));if(p2<1){var g=cx.createLinearGradient(0,f-60,0,f+30);g.addColorStop(0,"rgba(120,230,245,0)");g.addColorStop(.7,"rgba(150,240,250,"+(.5*(1-p2)).toFixed(3)+")");g.addColorStop(1,"rgba(120,230,245,0)");cx.fillStyle=g;cx.fillRect(0,f-60,W,90)}}
  ball(bx,y,r,sx,sy,a);
  if(riseT&&p2>=1){live=true;size(.5);last=0;return requestAnimationFrame(lv)}
  requestAnimationFrame(intro)}
 function lv(now){if(document.hidden){return requestAnimationFrame(lv)}
  if(now-last<33)return requestAnimationFrame(lv);last=now;var t=now/1000;
  cx.clearRect(0,0,W,H);
  var gl=.06+.05*Math.sin(t*.9),gr=.06+.05*Math.sin(t*.9+2.1),w=W*.2,g;
  g=cx.createLinearGradient(0,0,w,0);g.addColorStop(0,"rgba(50,210,220,"+gl.toFixed(3)+")");g.addColorStop(1,"rgba(50,210,220,0)");cx.fillStyle=g;cx.fillRect(0,0,w,H);
  g=cx.createLinearGradient(W,0,W-w,0);g.addColorStop(0,"rgba(50,210,220,"+gr.toFixed(3)+")");g.addColorStop(1,"rgba(50,210,220,0)");cx.fillStyle=g;cx.fillRect(W-w,0,w,H);
  var ph=(t%11)/11,cxp=-W*.4+ph*W*1.8,bw=W*.28;
  g=cx.createLinearGradient(cxp-bw,H*.3,cxp+bw,H*.7);g.addColorStop(0,"rgba(120,170,255,0)");g.addColorStop(.5,"rgba(120,170,255,.085)");g.addColorStop(1,"rgba(120,170,255,0)");cx.fillStyle=g;cx.fillRect(0,H*.18,W,H*.62);
  for(var i=0;i<motes.length;i++){var m=motes[i];m.y-=m.v*.033;if(m.y<-.02){m.y=1.02;m.x=Math.random()}var al=.18+.16*Math.sin(t*1.3+m.p),x=m.x*W+Math.sin(t*.4+m.p)*8,y=m.y*H;
   cx.fillStyle="rgba(150,235,245,"+al.toFixed(3)+")";cx.shadowColor="rgba(100,220,240,.8)";cx.shadowBlur=8;cx.beginPath();cx.arc(x,y,m.r,0,6.2832);cx.fill()}
  cx.shadowBlur=0;requestAnimationFrame(lv)}
 requestAnimationFrame(intro)}
if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
})();
