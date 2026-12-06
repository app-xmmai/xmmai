/* v660: pick a UI per device -> <html class="d-iphone|d-android|d-ipad|d-pc|d-tv|d-fold">. Force one with ?ui=tv (remembered; ?ui=auto clears). */
(function(){
"use strict";
var ua=navigator.userAgent||"",H=document.documentElement,q=new URLSearchParams(location.search).get("ui"),K="xmm660.ui";
try{if(q==="auto")localStorage.removeItem(K);else if(q)localStorage.setItem(K,q);q=q&&q!=="auto"?q:localStorage.getItem(K)}catch(e){}
function mm(s){try{return matchMedia(s).matches}catch(e){return false}}
function kind(){
 if(q&&/^(tv|fold|ipad|iphone|android|pc)$/.test(q))return q;
 if(/SMART-?TV|SmartTV|Tizen|Web0S|WebOS|AppleTV|GoogleTV|Android TV|BRAVIA|CrKey|AFTM|HbbTV|Roku|VIDAA|NetCast|Hisense|AndroidTV/i.test(ua)||/\bTV\b/.test(ua))return"tv";
 if(/Android/.test(ua)&&(/SM-F\d|Fold|Flip|Pixel Fold|Surface Duo|Razr|Mate X|Find N|Magic V/i.test(ua)||mm("(horizontal-viewport-segments:2)")||mm("(vertical-viewport-segments:2)")))return"fold";
 if(/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1))return"ipad";
 if(/iPhone|iPod/.test(ua))return"iphone";
 if(/Android/.test(ua))return"android";
 if(!mm("(hover:hover)")&&innerWidth>=1200&&innerWidth<=3840&&innerHeight<=2160&&!mm("(pointer:fine)"))return"tv"; /* big screen with no mouse = TV browser */
 return"pc"}
function apply(){
 var k=kind();["tv","fold","ipad","iphone","android","pc"].forEach(function(c){H.classList.remove("d-"+c)});
 H.classList.add("d-"+k);
 H.classList.toggle("g660",k==="iphone"||k==="ipad"||k==="pc"||k==="tv"); /* glass look */
 H.classList.toggle("unf",k==="fold"&&innerWidth>=640)}
apply();addEventListener("resize",apply);addEventListener("orientationchange",function(){setTimeout(apply,200)});
window.XMM_UI={kind:kind,set:function(v){q=v;try{localStorage.setItem(K,v)}catch(e){}apply()}};
/* TV remote / D-pad: arrow keys move focus to the nearest button, Enter clicks */
if(kind()==="tv"){
 document.addEventListener("keydown",function(e){
  var d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return;
  var a=document.activeElement;if(a&&a.tagName==="TEXTAREA"&&(d[0]!==0||a.value.indexOf("\n")>=0))return;
  var list=[].slice.call(document.querySelectorAll("button,textarea,a[href],.si,[tabindex]")).filter(function(x){var r=x.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(x).visibility!=="hidden"});
  var o=a&&a!==document.body?a.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0,height:0};
  var ox=o.left+o.width/2,oy=o.top+o.height/2,best=null,bs=1e9;
  list.forEach(function(x){if(x===a)return;var r=x.getBoundingClientRect(),dx=r.left+r.width/2-ox,dy=r.top+r.height/2-oy,p=dx*d[0]+dy*d[1];if(p<=4)return;var s=p+Math.abs(d[0]?dy:dx)*2.2;if(s<bs){bs=s;best=x}});
  if(best){e.preventDefault();if(!best.hasAttribute("tabindex")&&!/^(BUTTON|TEXTAREA|A)$/.test(best.tagName))best.setAttribute("tabindex","0");best.focus();best.scrollIntoView({block:"nearest"})}});
 document.addEventListener("keydown",function(e){if(e.key==="Enter"&&document.activeElement&&document.activeElement.classList.contains("si")){document.activeElement.click()}});
}
})();
