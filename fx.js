/* XMM AI fx v1 — vanilla, one rAF-throttled pointer handler, all listeners passive, observers disconnect when done. */
(function(){if(window.__fx)return;window.__fx=1;
var d=document,h=d.documentElement,rm=matchMedia("(prefers-reduced-motion: reduce)").matches,fine=matchMedia("(hover:hover) and (pointer:fine)").matches,qa=function(s,r){return[].slice.call((r||d).querySelectorAll(s))};
h.classList.add("fx");
var land=!!d.querySelector(".hero")&&!d.querySelector("header.top")&&!d.getElementById("log")&&!d.getElementById("x815");
function boot(){
 if(land){d.body.classList.add("fx-land");
  var a=d.createElement("div");a.className="fx-aurora";a.innerHTML="<i></i><i></i><i></i>";d.body.insertBefore(a,d.body.firstChild);
  if(fine&&!rm){var s=d.createElement("div");s.className="fx-spot";d.body.appendChild(s)}
  /* scroll reveal with stagger */
  if(!rm&&"IntersectionObserver"in window){
   var t=qa(".hero .wrap>*,.sec h2,.sec .lead,.card,.art,.q,.pick,.pbox,.stage,.cta>*").filter(function(e){return!e.closest(".nav")});
   var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add("fx-in");io.unobserve(x.target)}})},{rootMargin:"0px 0px -8% 0px",threshold:.08});
   t.forEach(function(e,i){var sib=e.parentNode?[].indexOf.call(e.parentNode.children,e):i;e.style.setProperty("--fd",Math.min(sib,6)*70+"ms");e.classList.add("fx-r");io.observe(e)});
   setTimeout(function(){t.forEach(function(e){e.classList.add("fx-in")});io.disconnect()},4000)}}
 swapChevrons();
 new MutationObserver(function(){if(!swapChevrons.p){swapChevrons.p=1;requestAnimationFrame(function(){swapChevrons.p=0;swapChevrons()})}}).observe(d.body,{childList:true,subtree:true})}
/* sidebar toggles -> the uploaded chevron on a dark disc (open: points right, close: points left) */
function swapChevrons(){
 qa("#x815m,#x825p .x825i[data-act=open],#sbtn").forEach(function(b){if(b.dataset.fxc)return;b.dataset.fxc="1";b.dataset.x847b="1";b.classList.add("fxdisc");b.innerHTML='<i class="fxch" style="--r:90deg"></i>'});
 qa("#sx,#x825p .x825i[data-act=close],#x825s .x825i[data-act=close]").forEach(function(b){if(b.dataset.fxc)return;b.dataset.fxc="1";b.classList.add("fxdisc");b.innerHTML='<i class="fxch" style="--r:-90deg"></i>'})}
/* pointer: spotlight + card glow/tilt + magnetic (one rAF per frame) */
if(fine&&!rm){var px=0,py=0,tg=null,q=0;
 addEventListener("pointermove",function(e){px=e.clientX;py=e.clientY;tg=e.target;if(!q){q=1;requestAnimationFrame(frame)}},{passive:true});
 function frame(){q=0;var s=h.style;s.setProperty("--mx",px+"px");s.setProperty("--my",py+"px");h.classList.add("fx-on");
  var c=tg&&tg.closest&&tg.closest(".card,.pbox,.pick,.art,.fx-glow,[data-tilt]");
  if(c){var r=c.getBoundingClientRect(),x=(px-r.left)/r.width,y=(py-r.top)/r.height;c.style.setProperty("--gx",x*100+"%");c.style.setProperty("--gy",y*100+"%");
   if(r.width<620){c.style.setProperty("--tx",((.5-y)*6).toFixed(2)+"deg");c.style.setProperty("--ty",((x-.5)*8).toFixed(2)+"deg")}}
  var m=tg&&tg.closest&&tg.closest(".b.p,.b.lg,.fx-mag");
  if(m){var r2=m.getBoundingClientRect();m.classList.add("fx-mag");m.style.setProperty("--bx",((px-r2.left-r2.width/2)*.18).toFixed(1)+"px");m.style.setProperty("--by",((py-r2.top-r2.height/2)*.28).toFixed(1)+"px")}}
 addEventListener("pointerout",function(e){var c=e.target.closest&&e.target.closest(".card,.pbox,.pick,.art,[data-tilt],.fx-mag");if(c&&!c.contains(e.relatedTarget)){["--tx","--ty","--bx","--by"].forEach(function(k){c.style.removeProperty(k)})}},{passive:true})}
/* ripple on any button */
d.addEventListener("pointerdown",function(e){if(rm)return;var b=e.target.closest&&e.target.closest("button,.b,[role=button]");if(!b||b.disabled)return;var r=b.getBoundingClientRect();if(r.width>420||r.height>120)return;
 var cs=getComputedStyle(b);if(cs.position==="static")b.style.position="relative";if(cs.overflow==="visible")b.style.overflow="hidden";
 var z=Math.max(r.width,r.height)*2,s=d.createElement("span");s.className="fx-rip";s.style.cssText="width:"+z+"px;height:"+z+"px;left:"+(e.clientX-r.left-z/2)+"px;top:"+(e.clientY-r.top-z/2)+"px";b.appendChild(s);setTimeout(function(){s.remove()},650)},{passive:true});
/* copy micro-interaction */
d.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest('[data-a="copy"],.copy,[aria-label="Copy"]');if(!b)return;b.classList.remove("fx-copied");void b.offsetWidth;b.classList.add("fx-copied");setTimeout(function(){b.classList.remove("fx-copied")},1200)},true);
/* page transition on same-site links */
d.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a||rm||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button||a.target==="_blank"||a.hasAttribute("download"))return;
 var u;try{u=new URL(a.href,location.href)}catch(x){return}if(u.origin!==location.origin||(u.pathname===location.pathname&&u.hash)||/\.(apk|zip|xpi|png|jpg|pdf)$/i.test(u.pathname))return;
 e.preventDefault();h.classList.add("fx-leave");setTimeout(function(){location.href=a.href},140)},false);
addEventListener("pageshow",function(e){if(e.persisted)h.classList.remove("fx-leave")});
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",boot);else boot()})();
