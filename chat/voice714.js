/* v715 dotted sphere orb: a blue dot-grid globe that stays round when quiet and warps into soft lumps with your voice / the AI voice. */
(function(){"use strict";
var vo=document.getElementById("vo"),o=vo&&vo.querySelector(".v7o");if(!o)return;
var cv=document.createElement("canvas");cv.className="v7d";cv.setAttribute("aria-hidden","true");o.appendChild(cv);
var g=cv.getContext("2d"),S=0,dpr=Math.min(2,window.devicePixelRatio||1),raf=0,L=0,sp=0;
var LAT=34,LON=60,P=[];
for(var i=1;i<LAT;i++){var th=Math.PI*i/LAT;for(var j=0;j<LON;j++){var ph=2*Math.PI*j/LON;P.push([Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)])}}
function size(){var r=o.getBoundingClientRect();S=Math.max(200,Math.round(r.width));cv.width=cv.height=Math.round(S*dpr);cv.style.width=cv.style.height="100%"}
function open(){return vo.style.display&&vo.style.display!=="none"}
function nz(x,y,z,t,w){return Math.sin(x*2.1+t*1.3)*Math.cos(y*2.4-t*1.1)*.5+Math.sin(z*2.7+t*1.7+x)*.35+Math.sin((x+y+z)*1.6-t*.9)*.4+w*(Math.sin(x*5.3+y*3.1+t*2.3)*Math.cos(z*4.7-t*1.9)*.55)}
function frame(now){raf=requestAnimationFrame(frame);if(!open())return;
 if(!S||Math.abs(cv.clientWidth-S)>40)size();
 var t=now/1000,l=parseFloat(o.style.getPropertyValue("--l"))||0,st=vo.dataset.st||"idle";
 var target=st==="thinking"?.12+.1*Math.sin(t*5):l;L+=(target-L)*.35;
 var amp=.03+L*.8,tt=t*(1+L*2.5),sc=.8+L*.12,rot=t*(st==="idle"?.18:st==="thinking"?.9:.45)+L*.3,tilt=-.32;
 var W=cv.width,R=W*.5*sc*.78,cx=W/2+(parseFloat(vo.style.getPropertyValue("--sx"))||0)*dpr,cy=W/2+(parseFloat(vo.style.getPropertyValue("--sy"))||0)*dpr;
 g.clearRect(0,0,W,W);
 var cr=Math.cos(rot),sr=Math.sin(rot),ct=Math.cos(tilt),stl=Math.sin(tilt),out=[];
 for(var i=0;i<P.length;i++){var p=P[i],d=1+amp*nz(p[0]*1.4,p[1]*1.4,p[2]*1.4,tt,L);
  var x=p[0]*d,y=p[1]*d,z=p[2]*d,x1=x*cr+z*sr,z1=-x*sr+z*cr,y2=y*ct-z1*stl,z2=y*stl+z1*ct;
  out.push([cx+x1*R,cy+y2*R,z2])}
 out.sort(function(a,b){return a[2]-b[2]});
 for(var k=0;k<out.length;k++){var q=out[k],f=(q[2]+1.3)/2.6,a=.1+.9*f*f,r=(.7+1.9*f)*dpr*(S/260);
  g.fillStyle="rgba("+(60+90*f|0)+","+(120+100*f|0)+",255,"+a.toFixed(3)+")";g.beginPath();g.arc(q[0],q[1],r,0,6.2832);g.fill()}}
function check(){if(open()){if(!raf){size();raf=requestAnimationFrame(frame)}}else if(raf){cancelAnimationFrame(raf);raf=0}}
new MutationObserver(check).observe(vo,{attributes:true,attributeFilter:["style"]});addEventListener("resize",function(){S=0});check();
})();
