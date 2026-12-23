/* Winter: falling flakes, a drift on the chat box that keeps growing, and snowballs.
   Mouse: hover the drift to scoop it into a ball, move away to throw it. Touch: drag over the drift, let go to throw. */
(function(){
"use strict";
var d=document,w=window,K="xmm.snow",on=true;try{on=localStorage.getItem(K)!=="off"}catch(e){}
var still=matchMedia("(prefers-reduced-motion:reduce)").matches;
var c=d.createElement("canvas"),g=c.getContext("2d");
c.setAttribute("aria-hidden","true");c.style.cssText="position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:40";
var btn=d.createElement("button");btn.type="button";btn.textContent="\u2744\uFE0E";btn.setAttribute("aria-label","Snow on or off");
btn.style.cssText="position:fixed;right:12px;top:calc(56px + env(safe-area-inset-top,0px));z-index:41;width:36px;height:36px;border:0;border-radius:10px;background:transparent;color:#ececea;font-size:20px;cursor:pointer";
d.body.appendChild(c);d.body.appendChild(btn);
var W=0,H=0,STEP=6,MAX=34,h=[],lump=[],flakes=[],bits=[],ball=null,box=null,mx=0,my=0,last=0,tick=0;
function rnd(a,b){return a+Math.random()*(b-a)}
function size(){var r=w.devicePixelRatio||1;W=innerWidth;H=innerHeight;c.width=W*r;c.height=H*r;g.setTransform(r,0,0,r,0,0);
 var n=W<761?50:90;flakes=[];for(var i=0;i<n;i++)flakes.push({x:rnd(0,W),y:rnd(0,H),r:rnd(.5,1.7),v:rnd(12,34),p:rnd(0,7)})}
function fit(width){var n=Math.ceil(width/STEP)+1;if(h.length===n)return;var old=h;h=[];lump=[];
 for(var i=0;i<n;i++){h.push(old.length?old[Math.floor(i*old.length/n)]:rnd(18,23));lump.push(Math.sin(i*.33)*2+Math.sin(i*.91)*1.2+rnd(-.7,.7))}}
/* the box only gets snow on the home screen, and not while a drawer or dialog covers it */
function findBox(){return null;var e=d.querySelector("#view .col.home .comp");if(!e)return null;var r=e.getBoundingClientRect();if(!r.width)return null;
 var t=d.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return t&&e.contains(t)?r:null}
function top(i){var e=Math.min(1,Math.min(i,h.length-1-i)/3);return h[i]<=.5?0:Math.max(0,h[i]+lump[i])*(.45+.55*e)}
function over(x,y){return box&&x>box.left&&x<box.right&&y>box.top-MAX-10&&y<box.top+8}
function scoop(x,y){var mid=Math.round((x-box.left)/STEP),got=0;
 for(var i=mid-4;i<=mid+4;i++){if(i<0||i>=h.length)continue;var t=Math.min(h[i],3*(1-Math.abs(i-mid)/5));h[i]-=t;got+=t}
 if(got>.2){if(!ball)ball={r:4,x:x,y:y};ball.r=Math.min(22,Math.sqrt(ball.r*ball.r+got*1.1));if(Math.random()<.5)puff(x,box.top-4,1)}}
function puff(x,y,n){for(var i=0;i<n;i++)bits.push({x:x,y:y,vx:rnd(-90,90),vy:rnd(-130,20),r:rnd(1,2.6),l:rnd(.4,.9)})}
var shot=null,px=0,py=0,vx=0,vy=0,pt=0;
function move(x,y){var n=performance.now(),dt=Math.max(16,n-pt)/1000;vx=(x-px)/dt;vy=(y-py)/dt;px=x;py=y;pt=n;mx=x;my=y;
 if(on&&over(x,y))scoop(x,y)}
function release(){if(!ball)return;var f=performance.now()-pt<120;shot={x:ball.x,y:ball.y,r:ball.r,vx:f?Math.max(-900,Math.min(900,vx)):0,vy:f?Math.max(-900,Math.min(900,vy)):0};ball=null}
d.addEventListener("mousemove",function(e){if(touching)return;move(e.clientX,e.clientY);if(ball&&!over(mx,my)&&box&&(my<box.top-MAX-60||my>box.top+60||mx<box.left-40||mx>box.right+40))release()},{passive:true});
d.addEventListener("mousedown",function(){if(!touching)release()},true);
var touching=false,drag=false,tt=0;
d.addEventListener("touchstart",function(e){clearTimeout(tt);touching=true;var t=e.touches[0];drag=on&&over(t.clientX,t.clientY)&&!e.target.closest("textarea,button");px=t.clientX;py=t.clientY;if(drag)move(px,py)},{passive:true});
d.addEventListener("touchmove",function(e){if(!drag)return;e.preventDefault();var t=e.touches[0];move(t.clientX,t.clientY)},{passive:false});
function end(){if(drag)release();drag=false;tt=setTimeout(function(){touching=false},500)}
d.addEventListener("touchend",end);d.addEventListener("touchcancel",end);
function drift(){var b=box.top+3,i,n=h.length;
 g.beginPath();g.moveTo(box.left+6,b);
 for(i=0;i<n;i++){var x=Math.min(box.right-2,Math.max(box.left+2,box.left+i*STEP));g.lineTo(x,b-top(i))}
 for(i=n-1;i>=0;i--){var x2=Math.min(box.right-6,Math.max(box.left+6,box.left+i*STEP));g.lineTo(x2,b+(h[i]>.5?Math.sin(i*.55)*1.5+1.5:0))}
 g.closePath();var s=g.createLinearGradient(0,b-MAX,0,b+4);s.addColorStop(0,"#f4f4f2");s.addColorStop(1,"#cfd1d0");g.fillStyle=s;g.fill()}
function dot(x,y,r,col){g.beginPath();g.arc(x,y,r,0,6.284);g.fillStyle=col;g.fill()}
function frame(now){if(!on)return;var dt=Math.min(.05,(now-last)/1000||0);last=now;
 if(tick++%6===0||box)box=findBox();
 g.clearRect(0,0,W,H);
 if(!still)for(var i=0;i<flakes.length;i++){var f=flakes[i];f.y+=f.v*dt;f.p+=dt;f.x+=Math.sin(f.p)*8*dt;if(f.y>H){f.y=-4;f.x=rnd(0,W)}dot(f.x,f.y,f.r,"rgba(236,236,234,.55)")}
 if(box){fit(box.width);
  /* the drift keeps building up: fresh snow lands, then slumps into its neighbours */
  for(var k=0;k<2;k++){var j=Math.floor(rnd(0,h.length));if(h[j]<MAX-6)h[j]+=rnd(.1,.6)*(still?0:1)}
  for(var m=1;m<h.length-1;m++)h[m]+=((h[m-1]+h[m+1])/2-h[m])*dt*.8;
  drift()}
 if(ball){ball.x+=(mx-ball.x)*Math.min(1,dt*18);ball.y+=(my-ball.r*(touching?2.2:1)-ball.y)*Math.min(1,dt*18);draw(ball)}
 if(shot){shot.vy+=1400*dt;shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;draw(shot);
  if(shot.x<shot.r||shot.x>W-shot.r||shot.y>H-shot.r||(shot.y<shot.r&&shot.vy<0)){puff(Math.max(0,Math.min(W,shot.x)),Math.max(0,Math.min(H,shot.y)),Math.round(shot.r*1.6));shot=null}}
 for(var q=bits.length-1;q>=0;q--){var p=bits[q];p.l-=dt;p.vy+=500*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.l<=0)bits.splice(q,1);else dot(p.x,p.y,p.r,"#e8e9e7")}
 requestAnimationFrame(frame)}
function draw(b){var s=g.createRadialGradient(b.x-b.r*.35,b.y-b.r*.35,1,b.x,b.y,b.r);s.addColorStop(0,"#fff");s.addColorStop(1,"#c3c7c9");dot(b.x,b.y,b.r,s)}
function set(v){on=v;try{localStorage.setItem(K,v?"on":"off")}catch(e){}btn.style.opacity=v?1:.4;btn.setAttribute("aria-pressed",v);c.style.display=v?"":"none";ball=shot=null;bits=[];if(v)requestAnimationFrame(frame)}
btn.onclick=function(){set(!on)};
addEventListener("resize",size);size();set(on);
})();
