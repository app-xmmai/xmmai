/* xllm v721 (loader hand-off fix + smaller cloud) / v720: half-cloud background, loader cloud morphs into it, UI loads bottom to top.
   NOTE FOR CLAUDE: loader length D must equal the loader length in index.html (8s). */
(function(){
"use strict";
var D=8000,MORPH=.8,T=1100,NS="http://www.w3.org/2000/svg";
var P="M160 268C140 262 138 215 165 205C160 175 185 160 210 168C215 135 250 115 280 125C305 130 322 148 325 168C355 172 362 215 345 240C335 262 310 276 270 277C230 279 190 275 160 268Z";
var VB={x:126,y:104,w:248,h:184};
var RM=false;try{RM=matchMedia("(prefers-reduced-motion:reduce)").matches}catch(e){}
var bg,gy,pr,pg,pl,done=false,sw1=1.2;

function build(){
 bg=document.createElement("div");bg.id="x720bg";bg.setAttribute("aria-hidden","true");
 var vb=VB.x+" "+VB.y+" "+VB.w+" "+VB.h;
 bg.innerHTML='<svg class="sr" viewBox="'+vb+'" xmlns="'+NS+'" overflow="visible"><defs><linearGradient id="x720g" gradientUnits="userSpaceOnUse" x1="150" y1="0" x2="350" y2="0"><stop offset="0" stop-color="#ff3b6b"/><stop offset=".2" stop-color="#ffb02e"/><stop offset=".4" stop-color="#e8ff3a"/><stop offset=".6" stop-color="#2dffa0"/><stop offset=".8" stop-color="#2fb6ff"/><stop offset="1" stop-color="#b04dff"/></linearGradient></defs><path class="pr" d="'+P+'"/></svg><div class="gy"><svg viewBox="'+vb+'" xmlns="'+NS+'" overflow="visible"><path class="pl" d="'+P+'"/><path class="pg" d="'+P+'"/></svg></div>';
 document.body.insertBefore(bg,document.body.firstChild);
 gy=bg.querySelector(".gy");pr=bg.querySelector(".pr");pg=bg.querySelector(".pg");pl=bg.querySelector(".pl");
}
function fin(){
 /* v721: cloud always fits the screen width and at least 60% of it is visible (mobile + pc) */
 var vw=innerWidth,vh=innerHeight,W=vw<700?Math.min(vw*.86,460):Math.min(vw*.4,620),H=W*VB.h/VB.w,SHOW=.65,lift=0,c=document.getElementById("in");
 /* lift the cloud above the message box so the box never hides it */
 try{if(c){var r=c.getBoundingClientRect();if(r.height>0)lift=Math.max(0,Math.min(110,vh-r.top-4))}}catch(e){}
 return{left:(vw-W)/2,width:W,height:H,top:vh-H*SHOW-lift,bottom:lift-H*(1-SHOW),k:W/VB.w};
}
function setSw(v){pg.style.strokeWidth=v;pr.style.strokeWidth=v;pl.style.strokeWidth=v*5}
function place(){
 var f=fin();sw1=Math.max(.7,1.7/f.k);
 var s=bg.style;s.left=f.left+"px";s.width=f.width+"px";s.height=f.height+"px";s.top="auto";s.bottom=f.bottom+"px";
 setSw(sw1);
}
function showFinal(){
 done=true;place();bg.style.zIndex="0";bg.classList.add("fin");bg.style.opacity="1";
 pr.style.opacity="0";gy.style.opacity="1";
}
function rise(){
 if(RM)return;
 var sel=["#top","#in","#xsugpc","#hint",".home .hm",".home .xsug","#log > *:not(.home)","#side > *"];
 var els=[],i,j,n;
 for(i=0;i<sel.length;i++){n=document.querySelectorAll(sel[i]);for(j=0;j<n.length;j++)if(els.indexOf(n[j])<0)els.push(n[j])}
 var items=[];
 els.forEach(function(e){var r=e.getBoundingClientRect();if(r.width>0&&r.height>0)items.push({e:e,t:r.top})});
 items.sort(function(a,b){return b.t-a.t});
 items.forEach(function(it,k){
  try{it.e.animate([{opacity:0,translate:"0 34px"},{opacity:1,translate:"0 0"}],{duration:560,delay:Math.min(k*42,420),easing:"cubic-bezier(.2,.85,.25,1)",fill:"backwards"})}catch(e){}
 });
}
function morph(){
 var xl=document.getElementById("xl2"),sv=xl&&xl.querySelector("svg");
 if(!xl||!sv||RM||!bg.animate){showFinal();return}
 var r=sv.getBoundingClientRect(),k0=r.width/300;
 var s=bg.style,f=fin();sw1=Math.max(.7,1.7/f.k);
 var st={left:r.left+(VB.x-100)*k0,top:r.top+(VB.y-100)*k0,width:VB.w*k0,height:VB.h*k0};
 s.zIndex="2147483001";s.bottom="auto";s.left=st.left+"px";s.top=st.top+"px";s.width=st.width+"px";s.height=st.height+"px";
 setSw(12);pr.style.opacity="1";gy.style.opacity="0";s.opacity="1";
 xl.classList.add("m");
 var o={duration:T,easing:"cubic-bezier(.55,0,.1,1)",fill:"forwards"};
 var a=bg.animate([{left:st.left+"px",top:st.top+"px",width:st.width+"px",height:st.height+"px"},{left:f.left+"px",top:f.top+"px",width:f.width+"px",height:f.height+"px"}],o);
 pr.animate([{strokeWidth:12,opacity:1,offset:0},{opacity:.9,offset:.55},{strokeWidth:sw1,opacity:0,offset:1}],o);
 pg.animate([{strokeWidth:12},{strokeWidth:sw1}],o);
 pl.animate([{strokeWidth:60},{strokeWidth:sw1*5}],o);
 gy.animate([{opacity:0,offset:0},{opacity:0,offset:.35},{opacity:1,offset:1}],o);
 setTimeout(rise,260);
 var end=function(){if(done)return;showFinal();bg.getAnimations().forEach(function(x){x.cancel()});[pr,pg,pl,gy].forEach(function(e){e.getAnimations().forEach(function(x){x.cancel()})});pr.style.opacity="0";gy.style.opacity="1"};
 a.onfinish=end;setTimeout(end,T+250);
}
function init(){
 build();
 var xl=document.getElementById("xl2");
 if(!xl){showFinal();return}
 var wait=Math.max(0,D*MORPH-(window.performance&&performance.now?performance.now():0));
 setTimeout(function(){try{morph()}catch(e){showFinal()}},wait);
 setTimeout(function(){if(!done)showFinal()},D+400);
 addEventListener("resize",function(){if(done)place()});
 addEventListener("orientationchange",function(){setTimeout(function(){if(done)place()},200)});
}
if(document.body)init();else document.addEventListener("DOMContentLoaded",init);
})();
