/* snow.js v610 — snow on the input + welcome box, falling snow, mascot snow gags (walk, stuck, snowslide+ladder, dizzy clicks) */
(function(){
"use strict";
var reduce=matchMedia("(prefers-reduced-motion:reduce)").matches,$=function(s){return document.querySelector(s)};
var isChat=!!document.getElementById("in"),busy=false,cur=null,lastType=0,clicks=[],pile=null;
var rnd=function(a,b){return a+Math.random()*(b-a)},sleep=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
var M=function(){return document.getElementById("mas")};
var host=function(){return isChat?document.getElementById("in"):$(".tin")};
/* transform builder: chat mascot is scaled .8 with perspective (like dock.js) */
function T(x,y,r,sx,sy){sx=sx==null?1:sx;sy=sy==null?sx:sy;var b=isChat?.8:1;return(isChat?"perspective(240px) ":"")+"translate("+x+"px,"+y+"px) rotate("+(r||0)+"deg) scale("+b*sx+","+b*sy+")"}
function A(frames,ms,o){var m=M(),a=m.animate(frames,Object.assign({duration:ms,fill:"forwards",easing:"linear"},o||{}));if(cur&&cur!==a)try{cur.cancel()}catch(e){}cur=a;return a.finished.catch(function(){})}
function inner(){var m=M();return m&&(m.querySelector(".j")||m.querySelector("svg"))}
function face(x){var m=M();if(!m)return;[].slice.call(m.classList).forEach(function(k){if(/^x-/.test(k))m.classList.remove(k)});if(x)m.classList.add("x-"+x)}
function glyph(g){var m=M(),f=m&&m.querySelector(".fx");if(!f)return;f.textContent=g;m.classList.remove("fxon");void m.offsetWidth;m.classList.add("fxon");setTimeout(function(){m.classList.remove("fxon")},1700)}
function say(t,x,y,ms){var b=document.createElement("div");b.className="sn-say";b.textContent=t;document.body.appendChild(b);
 b.style.left=Math.min(innerWidth-80,Math.max(80,x))+"px";b.style.top=y+"px";requestAnimationFrame(function(){b.classList.add("on")});
 var rm=function(){b.classList.remove("on");setTimeout(function(){b.remove()},220)};if(ms)setTimeout(rm,ms);return{remove:rm}}
function sayM(t,ms){var r=M().getBoundingClientRect();return say(t,r.left+r.width/2,r.top-6,ms)}
function idle(){var m=M();return !busy&&!reduce&&!document.hidden&&m&&m.getClientRects().length&&innerHeight>320&&!m.getAnimations().length&&Date.now()-lastType>3000&&!/flex|block/.test(((document.getElementById("vo")||{}).style||{}).display||"")}

/* ---------- snow canvas: ambient (landing) + snowslide bursts ---------- */
var cv=document.createElement("canvas");cv.id="sn-fall";var cx=cv.getContext("2d"),fl=[],run=false,W=0,H=0,ambient=!isChat&&!reduce;
function size(){var d=Math.min(1.5,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
var spr=document.createElement("canvas");spr.width=spr.height=32;(function(){var c=spr.getContext("2d"),g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.4,"rgba(255,255,255,.8)");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.fillRect(0,0,32,32)})();
function flake(top){var r=1+Math.pow(Math.random(),2)*3.4;return{x:rnd(0,W),y:top?rnd(-H,0):rnd(0,H),r:r,vy:18+r*15+rnd(0,12),ph:rnd(0,6.28),amb:1}}
function loop(t){
 cx.clearRect(0,0,W,H);cx.fillStyle="#fff";var dt=.016;
 fl=fl.filter(function(f){
  f.y+=f.vy*dt;f.x+=Math.sin(f.ph+=dt*(1.1+f.r*.2))*(f.amb?.25+f.r*.18:.15)+(f.vx||0)*dt+(f.amb?.12:0);
  if(f.y>H+6){if(f.amb){f.y=-6;f.x=rnd(0,W)}else return false}
  cx.globalAlpha=f.amb?Math.min(.95,.35+f.r*.17):.95;cx.drawImage(spr,f.x-f.r*1.8,f.y-f.r*1.8,f.r*3.6,f.r*3.6);return true});
 if(fl.length&&!document.hidden)requestAnimationFrame(loop);else run=false}
function kick(){if(!run){run=true;requestAnimationFrame(loop)}}
function rain(x0,x1){for(var i=0;i<150;i++)fl.push({x:rnd(x0-30,x1+30),y:rnd(-200,-10)+(Math.min(innerHeight,500)*0),r:rnd(1.5,4),vy:rnd(300,520),vx:rnd(-30,30),ph:rnd(0,6.28)});kick()}
function startAmbient(){if(!ambient)return;var n=innerWidth<600?35:70;for(var i=0;i<n;i++)fl.push(flake());kick()}

/* ---------- snow caps (draggable) ---------- */
function drag(e,el,done){
 e.preventDefault();e.stopPropagation();
 var sx=e.clientX,sy=e.clientY,mv=0,l=document.createElement("div");l.className="sn-lump";document.body.appendChild(l);el.classList.add("lift");
 function pos(x,y){l.style.transform="translate("+(x-13)+"px,"+(y-11)+"px)"}pos(sx,sy);
 function onm(ev){pos(ev.clientX,ev.clientY);mv=Math.max(mv,Math.hypot(ev.clientX-sx,ev.clientY-sy))}
 function onu(){removeEventListener("pointermove",onm);removeEventListener("pointerup",onu);removeEventListener("pointercancel",onu);l.remove();el.classList.remove("lift");done(mv)}
 addEventListener("pointermove",onm);addEventListener("pointerup",onu);addEventListener("pointercancel",onu)}
function addCap(h){
 if(!h||h.querySelector(":scope>.sn-cap"))return;
 if(getComputedStyle(h).position==="static")h.style.position="relative";
 var c=document.createElement("div");c.className="sn-cap";c.setAttribute("aria-hidden","true");h.appendChild(c);if(window.XMM_SNOWCAP)XMM_SNOWCAP(c);
}
function scan(){document.querySelectorAll("#in,.tin,.box").forEach(addCap)}

function slideNow(){var h=host(),c=h&&h.querySelector(":scope>.sn-cap");if(!c||!idle())return;c.classList.add("off");setTimeout(function(){c.classList.remove("off")},26000);fall("slide")}
/* ---------- mascot: walk along the input ---------- */
async function walk(){
 if(!isChat||!idle())return;var m=M(),h=host(),max=Math.max(14,h.clientWidth-80),r=Math.round(rnd(14,max)),
  curR=parseFloat(getComputedStyle(m).right)||14;busy=true;
 m.classList.add("sn-walk");m.classList.toggle("m-lookl",r>curR);m.classList.toggle("m-lookr",r<=curR);
 m.style.setProperty("right",r+"px","important");
 var j=inner(),b=j&&j.animate([{transform:"translateY(0)"},{transform:"translateY(-4px)"},{transform:"translateY(0)"}],{duration:300,iterations:6});
 await sleep(1850);m.classList.remove("sn-walk","m-lookl","m-lookr");busy=false;if(b)b.cancel()}

/* ---------- mascot: stuck in snow, drag the pile off ---------- */
async function stuck(){
 if(!idle())return;busy=true;var m=M(),p=document.createElement("div");p.className="sn-pile";m.appendChild(p);pile=p;
 face("sad");var b=sayM("Brrr... I'm stuck! Help?",3200),freed=false,j=inner();
 var wig=setInterval(function(){if(j)j.animate([{transform:"rotate(0)"},{transform:"rotate(-6deg)"},{transform:"rotate(6deg)"},{transform:"rotate(0)"}],{duration:500})},1600);
 p.addEventListener("pointerdown",function(e){drag(e,p,function(mv){if(mv<40||freed)return;freed=true;
  p.style.transition="transform .5s,opacity .5s";p.style.transform="translate(40px,30px) scale(.3)";p.style.opacity="0";rain(innerWidth/2-100,innerWidth/2+100)&&0})});
 for(var i=0;i<26&&!freed;i++)await sleep(500);
 clearInterval(wig);b.remove();
 if(freed){face("happy");glyph("💖");var j2=inner();if(j2)j2.animate([{transform:"translateY(0)"},{transform:"translateY(-14px)"},{transform:"translateY(0)"},{transform:"translateY(-8px)"},{transform:"translateY(0)"}],{duration:700});
  var s=sayM("Thanks, friend! 😊",2200);await sleep(2300)}
 else{face("determined");var s2=sayM("Phew, dug myself out!",1800);await sleep(1900)}
 p.remove();pile=null;face();busy=false}

/* ---------- mascot: fall off, hide under the input, ladder back up ---------- */
async function fall(kind){
 if(busy||!idle())return;busy=true;var slide=kind==="slide",m=M(),h=host(),hr=m.getBoundingClientRect(),tr=h.getBoundingClientRect(),
  hx=hr.left+hr.width/2,hy=hr.top+hr.height/2,dir=hx>innerWidth/2?-1:1,lad,ux,uy;
 if(isChat){ux=Math.min(innerWidth-30,Math.max(30,hx+dir*34));uy=Math.min(innerHeight-24,tr.bottom+22)}
 else{ux=tr.left+tr.width/2;uy=tr.bottom+hr.height/2+10}
 var dx=ux-hx,dy=uy-hy,prev=m.style.opacity;
 try{
  if(slide){rain(tr.left,tr.right);face("surprised");var a=sayM("Uh oh... SNOWSLIDE!",900);await A([{transform:T(0,0,0)},{transform:T(dir*3,0,dir*8)},{transform:T(-dir*3,0,-dir*8)},{transform:T(0,0,0)}],700);a.remove()}
  else{face("scared");var q=sayM("Hey, don't do that!",1400);await A([{transform:T(0,0,0)},{transform:T(dir*8,-2,dir*14)},{transform:T(dir*12,0,dir*22)}],500,{easing:"ease-in"})}
  /* jump off + tumble down */
  face("scared");
  await A([{transform:T(0,0,0)},{transform:T(dx*.3,-34,dir*140),offset:.3,easing:"ease-out"},{transform:T(dx*.7,dy*.6,dir*300),offset:.65,easing:"ease-in"},{transform:T(dx,dy,dir*360,1.25,.55)}],850);
  glyph("💫");face("dizzy");
  if(slide){await A([{transform:T(dx,dy,0,1.2,.6)},{transform:T(dx,dy,0,.9,1.1),offset:.4},{transform:T(dx,dy,0,1,1)}],400);m.style.opacity="0";await sleep(2300)}
  else{await A([{transform:T(dx,dy,0,1.2,.6)},{transform:T(dx,dy-14,0,.9,1.1),offset:.4},{transform:T(dx,dy,90,1,1)}],700);await sleep(900)}
  /* ladder */
  m.style.opacity="";face("curious");
  var top=hr.bottom-8,bot=uy+hr.height/2,len=Math.max(60,bot-top);
  lad=document.createElement("div");lad.className="sn-ladder";lad.style.left=(ux-14)+"px";lad.style.top=top+"px";lad.style.height=len+"px";document.body.appendChild(lad);
  requestAnimationFrame(function(){requestAnimationFrame(function(){lad.classList.add("on")})});await sleep(550);
  var n=Math.max(6,Math.ceil(len/22)),ms=Math.min(5000,n*250),cf=[{transform:T(dx,dy,0),offset:0}];
  for(var i=0;i<n;i++){var y0=dy*(1-i/n),y1=dy*(1-(i+1)/n),k=i%2?1:-1,xk=dx*(1-(i+.5)/n);
   cf.push({transform:T(xk+k*2,(y0+y1)/2-10,k*7),offset:(i*2+1)/(2*n)});cf.push({transform:T(dx*(1-(i+1)/n),y1,0),offset:(i*2+2)/(2*n)})}
  face("determined");await A(cf,ms,{easing:"ease-out"});
  await A([{transform:T(0,0,0)},{transform:T(0,-16,-dir*10),offset:.5,easing:"ease-out"},{transform:T(0,0,0,1.15,.8),offset:.85,easing:"ease-in"},{transform:T(0,0,0)}],420);
  lad.classList.remove("on");
  if(slide){face("sad");glyph("💢");var f=sayM("Ahh, dang it!",2000);await sleep(2100)}
  else{face("angry");glyph("💢");var f2=sayM("Ow... I told you!",2000);await sleep(2100)}
 }catch(e){try{console.warn("snow gag failed",e)}catch(_){}}
 finally{if(cur){try{cur.cancel()}catch(e){}cur=null}m.style.opacity=prev||"";m.style.transform="";face();if(lad)lad.remove();
  document.querySelectorAll(".sn-say").forEach(function(n){n.remove()});busy=false}}

/* ---------- clicks: dizzy, then falls off when you spam it ---------- */
addEventListener("click",function(e){
 var m=M();if(!m||!e.isTrusted||!m.contains(e.target)||(e.target.closest&&e.target.closest(".sn-pile")))return;
 if(busy){e.stopImmediatePropagation();return}
 var n=Date.now();clicks=clicks.filter(function(t){return n-t<3000});clicks.push(n);
 if(clicks.length>=5){clicks=[];e.stopImmediatePropagation();e.preventDefault();fall("dizzy");return}
 if(reduce||m.getAnimations().length)return;
 face("dizzy");glyph("💫");var j=inner();if(j)j.animate([{transform:"rotate(0)"},{transform:"rotate(-14deg)"},{transform:"rotate(14deg)"},{transform:"rotate(-10deg)"},{transform:"rotate(10deg)"},{transform:"rotate(0)"}],{duration:700});
 if(clicks.length===3)sayM("Whoa... so dizzy 💫",1400);
 clearTimeout(m._snf);m._snf=setTimeout(function(){if(!busy)face()},1700)},true);

/* ---------- boot ---------- */
function bindTA(){var ta=document.getElementById("ta")||document.getElementById("cmd");if(ta&&!ta._sn){ta._sn=1;ta.addEventListener("input",function(){lastType=Date.now()})}}
function boot(){document.body.appendChild(cv);size();addEventListener("resize",function(){size();var m=M();if(m&&isChat)m.style.removeProperty("right")});
 scan();bindTA();startAmbient();
 var lg=document.getElementById("log");if(lg&&window.MutationObserver){var q=0;new MutationObserver(function(){if(q)return;q=requestAnimationFrame(function(){q=0;scan()})}).observe(lg,{childList:true})}
 document.addEventListener("visibilitychange",function(){if(!document.hidden&&fl.length)kick()});
 if(!reduce)(function tick(){setTimeout(function(){var r=Math.random();if(idle()){if(r<.55)walk();else if(r<.8)stuck();else slideNow()}tick()},rnd(12000,26000))})();
 if(!reduce)setTimeout(function(){if(Math.random()<.5)walk();else stuck()},rnd(6000,10000));
 window.xmmSnow={fall:fall,stuck:stuck,walk:walk,rain:function(){rain(0,innerWidth)}}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
