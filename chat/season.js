/* XMM AI v618 seasons: Valentine, Halloween, Thanksgiving, Christmas (auto by date; override in the mascot panel or ?season=name) */
(function(){
"use strict";
var T=window.XMM_T;if(!T)return;
var reduce=matchMedia("(prefers-reduced-motion:reduce)").matches,K="xmm618.season",rnd=function(a,b){return a+Math.random()*(b-a)},sleep=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
var NAMES=["valentine","halloween","thanksgiving","christmas"];
function pref(){var q=new URLSearchParams(location.search).get("season");if(q)return q;return T.ls.get(K,"auto")}
function auto(){
 var n=new Date(),m=n.getMonth()+1,d=n.getDate(),y=n.getFullYear();
 if(m===2&&d>=7&&d<=15)return"valentine";
 if((m===10&&d>=20)||(m===11&&d===1))return"halloween";
 if(m===11){var first=(4-new Date(y,10,1).getDay()+7)%7+1,t=first+21;if(d>=t-7&&d<=t+2)return"thanksgiving"}
 if(m===12||(m===1&&d===1))return"christmas";
 return""}
function detect(){var p=pref();if(p==="off")return"";if(NAMES.indexOf(p)>=0)return p;return auto()}
var S=window.XMM_SEASON={name:detect(),pref:pref(),set:function(p){T.ls.set(K,p);S.pref=p;S.name=detect();apply(true)}};

function say(el,t,ms){var r=el.getBoundingClientRect(),b=document.createElement("div");b.className="se-say";b.textContent=t;b.style.left=Math.min(innerWidth-60,Math.max(60,r.left+r.width/2))+"px";b.style.top=Math.max(40,r.top-6)+"px";document.body.appendChild(b);requestAnimationFrame(function(){b.classList.add("on")});setTimeout(function(){b.classList.remove("on");setTimeout(function(){b.remove()},220)},ms||1400)}
function rain(list,n,dur){
 if(reduce)return;var c=document.createElement("div");c.className="se-rain";
 for(var i=0;i<n;i++){var s=document.createElement("span");s.textContent=list[i%list.length];s.style.left=rnd(0,100)+"%";s.style.fontSize=rnd(16,36)+"px";s.style.setProperty("--d",rnd(dur*.6,dur)+"s");s.style.setProperty("--w",rnd(0,dur*.5)+"s");s.style.setProperty("--r",rnd(-240,240)+"deg");c.appendChild(s)}
 document.body.appendChild(c);setTimeout(function(){c.remove()},dur*1500+800)}

/* mascot parts for the seasons (added once to both mascots) */
function parts(){
 [T.mas,document.getElementById("vm")].forEach(function(m){
  if(!m)return;var j=m.querySelector(".j");if(!j||j.querySelector(".pk"))return;
  var pk=document.createElement("div");pk.className="pk";pk.innerHTML='<i class="pb"></i><i class="ps"></i><i class="pe a"></i><i class="pe b"></i><i class="pm"></i>';
  var tk=document.createElement("div");tk.className="tk";tk.innerHTML='<i class="f1"></i><i class="f2"></i><i class="f3"></i><i class="f4"></i><i class="f5"></i><i class="bk"></i><i class="wt"></i>';
  j.insertBefore(tk,j.firstChild);j.appendChild(pk)})}
var cap=null,fallT=0;
function apply(entering){
 NAMES.forEach(function(n){document.body.classList.toggle("se-"+n,S.name===n)});
 var tm=document.querySelector('meta[name="theme-color"]');if(tm)tm.content=S.name==="valentine"?"#241018":"#201f1e";
 var inp=document.getElementById("in");
 if(cap){cap.remove();cap=null}
 if(S.name==="christmas"&&inp&&window.XMM_SNOWCAP){cap=document.createElement("div");cap.className="se-cap";cap.setAttribute("aria-hidden","true");inp.appendChild(cap);XMM_SNOWCAP(cap)}
 clearTimeout(fallT);
 if(S.name==="halloween")scheduleFall();
 if(entering)enter();
 try{var w=document.querySelector(".home .hm");if(w){var s=w.querySelector("svg");if(s&&window.XMM_X&&XMM_X.svg){var t=document.createElement("div");t.innerHTML=XMM_X.svg();s.replaceWith(t.firstChild)}}}catch(e){}}
function scheduleFall(){fallT=setTimeout(function(){if(S.name!=="halloween")return;if(document.hidden||reduce){scheduleFall();return}fallHead().then(scheduleFall)},rnd(25000,60000))}
async function fallHead(){
 var m=T.mas;if(!m.getClientRects().length)return;
 m.classList.add("pkf");await sleep(1500);
 /* head is gone: the mascot says boo when it comes back */
 await sleep(1100);say(m,"Boo!",1300);await sleep(300);
 m.classList.remove("pkf")}
async function ghost(){
 if(reduce)return;
 var g=document.createElement("div");g.className="se-ghost";
 var face=function(mouth){return'<svg viewBox="0 0 64 72"><path d="M8 68V32C8 14 20 4 32 4s24 10 24 28v36l-8-7-8 7-8-7-8 7-8-7z" fill="#f4f4ff"/><circle cx="24" cy="30" r="5" fill="#222"/><circle cx="40" cy="30" r="5" fill="#222"/>'+mouth+"</svg>"};
 var boo='<ellipse cx="32" cy="47" rx="6" ry="9" fill="#222"/>',lol='<path d="M22 42q10 18 20 0z" fill="#222"/>';
 g.innerHTML=face(boo);document.body.appendChild(g);
 var W=innerWidth,H=innerHeight,y0=H*.35;
 var a=g.animate([{transform:"translate("+(-120)+"px,"+y0+"px) scale(.7)"},{transform:"translate("+(W/2-46)+"px,"+(y0-10)+"px) scale(1.3)"}],{duration:900,easing:"cubic-bezier(.2,.9,.3,1)",fill:"forwards"});
 await a.finished;
 var b=document.createElement("div");b.style.cssText="position:fixed;left:"+(W/2)+"px;top:"+(y0-14)+"px;width:0;height:0";document.body.appendChild(b);
 say(b,"BOO!",1000);g.animate([{transform:"translate("+(W/2-46)+"px,"+(y0-10)+"px) scale(1.3)"},{transform:"translate("+(W/2-46)+"px,"+(y0-30)+"px) scale(1.6)"},{transform:"translate("+(W/2-46)+"px,"+(y0-10)+"px) scale(1.3)"}],{duration:420,fill:"forwards"});
 await sleep(1200);g.innerHTML=face(lol);say(b,"hehehe 😂",1300);
 var jig=g.animate([{transform:"translate("+(W/2-46)+"px,"+(y0-10)+"px) rotate(-8deg) scale(1.3)"},{transform:"translate("+(W/2-46)+"px,"+(y0-10)+"px) rotate(8deg) scale(1.3)"}],{duration:160,iterations:8,direction:"alternate",fill:"forwards"});
 await sleep(1400);jig.cancel();
 var o=g.animate([{transform:"translate("+(W/2-46)+"px,"+(y0-10)+"px) scale(1.3)",opacity:1},{transform:"translate("+(W+160)+"px,"+(y0-H*.3)+"px) scale(.8)",opacity:0}],{duration:1500,easing:"ease-in",fill:"forwards"});
 await o.finished;g.remove();b.remove()}
function enter(){
 if(S.name==="valentine")rain(["❤️","💖","💗","💕","💘","💝"],60,4.2);
 else if(S.name==="thanksgiving")rain(["🦃","🦃","🦃","🍂","🍁"],46,4.6);
 else if(S.name==="halloween")setTimeout(ghost,700);
}
function start(){parts();apply(true)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
