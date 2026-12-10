/* v718 dotted sphere orb, light enough for old iPhones: dots are drawn in a few batches (no sorting, no CSS filters),
   and weak devices get fewer dots at 30 fps. */
(function(){"use strict";
var vo=document.getElementById("vo"),o=vo&&vo.querySelector(".v7o");if(!o)return;
var cv=document.createElement("canvas");cv.className="v7d";cv.setAttribute("aria-hidden","true");o.appendChild(cv);
var g=cv.getContext("2d"),S=0,raf=0,L=0,last=0,tt=0,rot=0,slow=0,lite=false,P=[],dpr=1;
var ua=navigator.userAgent||"",ios=/(?:iPhone|iPad|iPod).*? OS (\d+)_/.exec(ua),small=/iPhone|iPod/.test(ua)&&Math.max(screen.width,screen.height)<=736;
var weak=small||(ios&&+ios[1]<=16)||(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3;
var B=6,COL=[];for(var c=0;c<B;c++){var f=(c+.5)/B;COL.push("rgba("+(60+90*f|0)+","+(120+100*f|0)+",255,"+(.12+.88*f*f).toFixed(2)+")")}
function build(l){lite=l;vo.classList.toggle("v7lite",l);var A=l?18:28,N=l?30:48;P=[];
 for(var i=1;i<A;i++){var th=Math.PI*i/A;for(var j=0;j<N;j++){var ph=2*Math.PI*j/N;P.push(Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph))}}
 dpr=Math.min(l?1.5:2,window.devicePixelRatio||1);S=0}
function size(){S=o.offsetWidth||260;cv.width=cv.height=Math.round(S*dpr)}
function open(){return vo.style.display&&vo.style.display!=="none"}
function frame(now){raf=requestAnimationFrame(frame);
 var gap=now-(last||now-33);if(lite&&last&&gap<31)return;last=now;
 /* a phone that keeps missing frames drops to the light version */
 if(!lite){slow=gap>34&&gap<500?slow+1:Math.max(0,slow-1);if(slow>20)build(true)}
 if(!S)size();
 var dt=Math.min(.07,gap/1000),st=vo.dataset.st||"idle",l=parseFloat(o.style.getPropertyValue("--l"))||0;
 L+=((st==="thinking"?.12+.1*Math.sin(now/200):l)-L)*Math.min(1,dt*12);
 tt+=dt*(1+L*1.6);rot+=dt*(st==="idle"?.18:st==="thinking"?.9:.45);
 var W=cv.width,m=W/2,R=m*(.8+L*.08)*.78,amp=.03+L*.22,cr=Math.cos(rot),sr=Math.sin(rot),ct=.949,si=-.315,u=W/260,b,i;
 var path=[];for(b=0;b<B;b++)path.push([]);
 for(i=0;i<P.length;i+=3){var x=P[i],y=P[i+1],z=P[i+2],
   d=1+amp*(Math.sin(x*3+tt*1.3)*Math.cos(y*3.4-tt*1.1)*.6+Math.sin(z*3.8+tt*1.7+x)*.4);
  x*=d;y*=d;z*=d;var x1=x*cr+z*sr,z1=z*cr-x*sr,z2=y*si+z1*ct;
  b=(z2+1.3)/2.6*B|0;b=b<0?0:b>=B?B-1:b;path[b].push(m+x1*R,m+(y*ct-z1*si)*R)}
 g.clearRect(0,0,W,W);
 for(b=0;b<B;b++){var q=path[b],r=(.7+1.9*(b+.5)/B)*u*(lite?1.35:1);g.fillStyle=COL[b];g.beginPath();
  for(i=0;i<q.length;i+=2){g.moveTo(q[i]+r,q[i+1]);g.arc(q[i],q[i+1],r,0,6.2832)}
  g.fill()}}
function check(){if(open()&&!document.hidden){if(!raf){S=0;last=0;raf=requestAnimationFrame(frame)}}else if(raf){cancelAnimationFrame(raf);raf=0}}
build(!!weak);
new MutationObserver(check).observe(vo,{attributes:true,attributeFilter:["style"]});
document.addEventListener("visibilitychange",check);addEventListener("resize",function(){S=0});check();
})();
