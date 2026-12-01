(function(){try{
["gesturestart","gesturechange","gestureend"].forEach(function(t){document.addEventListener(t,function(e){e.preventDefault()},{passive:false})});
document.addEventListener("touchmove",function(e){if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false});
document.addEventListener("wheel",function(e){if(e.ctrlKey)e.preventDefault()},{passive:false});
document.addEventListener("keydown",function(e){if((e.ctrlKey||e.metaKey)&&/^[-=+0]$/.test(e.key))e.preventDefault()});
var lt=0;document.addEventListener("touchend",function(e){var n=Date.now();if(n-lt<300)e.preventDefault();lt=n},{passive:false});
var nm="";try{nm=String(JSON.parse(localStorage.getItem("xmm.name")||'""')||"").trim()}catch(e){}
if(nm&&!/[?&]login=1/.test(location.search))return;
var R=document.documentElement;R.classList.add("xg-on");
function art(c,g){
 var x=c.getContext("2d"),W=0,H=0,t0=performance.now(),raf=0;
 function size(){var d=Math.min(devicePixelRatio||1,2);W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0)}
 size();addEventListener("resize",size);
 function frame(now){
  if(!document.body.contains(c))return;
  var t=(now-t0)/1000,R0=Math.min(W,H)*.36,cx=W/2,cy=H/2,N=34,st=R0*2/N;
  x.clearRect(0,0,W,H);x.textAlign="center";x.textBaseline="middle";
  var lx=Math.cos(t*.5),ly=-.5,lz=.8;
  for(var j=0;j<N;j++)for(var i=0;i<N;i++){
   var px=(i+.5)/N*2-1,py=(j+.5)/N*2-1,r2=px*px+py*py;if(r2>1)continue;
   var pz=Math.sqrt(1-r2),L=Math.max(0,px*lx*.6+py*ly*.6+pz*lz*.7),X=cx+px*R0,Y=cy+py*R0;
   x.fillStyle="rgba(235,235,235,"+(.35+L*.65).toFixed(2)+")";
   var s=st*(.25+L*.55);
   if(L<.25){x.font=(st*.9)+"px monospace";x.fillText(px<0?"/":"*",X,Y)}
   else if(L<.5){x.beginPath();x.moveTo(X,Y-s);x.lineTo(X-s,Y+s*.8);x.lineTo(X+s,Y+s*.8);x.fill()}
   else if(L<.75){x.font=(st*.9)+"px monospace";x.fillText(py<0?"*":"#",X,Y)}
   else{x.beginPath();x.arc(X,Y,s,0,6.283);x.fill()}
  }
  raf=requestAnimationFrame(frame)}
 raf=requestAnimationFrame(frame)}
function build(now){
var g=document.createElement("div");g.id="xg";
g.innerHTML='<div class="s s1"><img src="icon.svg?v=473" alt=""></div><div class="s s2"><div class="sp"></div></div>'+
'<div class="s s3"><div class="art"><canvas></canvas></div><div class="fm"><form class="fi" autocomplete="off">'+
'<div class="wm"><img src="icon.svg?v=473" alt="">XMM AI</div>'+
'<input type="text" id="xgU" placeholder="Username" maxlength="24" autocapitalize="off" spellcheck="false" enterkeyhint="next">'+
'<input type="password" id="xgP" placeholder="Password" maxlength="64" enterkeyhint="go">'+
'<button class="go" type="submit" disabled>Sign in</button>'+
'<div class="tm">By continuing you agree to the <a href="https://support.xmm-ai.com/terms" target="_blank" rel="noopener">Terms of Service</a> and <a href="https://support.xmm-ai.com/privacy" target="_blank" rel="noopener">Privacy Policy</a></div></form></div></div>';
document.body.appendChild(g);
art(g.querySelector("canvas"));
var u=g.querySelector("#xgU"),p=g.querySelector("#xgP"),b=g.querySelector(".go"),f=g.querySelector("form");
function chk(){b.disabled=!(u.value.trim()&&p.value)}u.oninput=p.oninput=chk;
if(now)g.classList.add("st3","quick");else{setTimeout(function(){g.classList.add("st2")},2000);
setTimeout(function(){g.classList.remove("st2");g.classList.add("st3")},3000)}
function fin(v,h){try{localStorage.setItem("xmm.name",JSON.stringify(v.slice(0,40)));localStorage.setItem("xmm.terms",JSON.stringify(Date.now()));localStorage.setItem("xmm.welcomed","1");if(h)localStorage.setItem("xmm.pw",h)}catch(x){}
 g.classList.add("done");setTimeout(function(){location.replace(location.pathname)},450)}
f.onsubmit=function(e){e.preventDefault();var v=u.value.trim();if(!v||!p.value){f.classList.remove("sh");void f.offsetWidth;f.classList.add("sh");return}
 try{crypto.subtle.digest("SHA-256",new TextEncoder().encode(v+":"+p.value)).then(function(d){fin(v,Array.from(new Uint8Array(d)).map(function(x){return x.toString(16).padStart(2,"0")}).join(""))},function(){fin(v,"")})}catch(x){fin(v,"")}};
}
/* the install screen always comes first; login follows with no intro */
if(window.__xiWait)window.__xiWait.push(function(){build(true)});
else if(document.body)build();else document.addEventListener("DOMContentLoaded",function(){build()});
}catch(e){}})();
