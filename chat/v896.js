/* v896 "Orbit": turns the look on, paints the starfield and adds the starter cards to the home screen. */
(function(){"use strict";
var d=document;
var CARDS=[
 ["Sketch a website","Build me a one-page website for ",'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M3.5 9h17"/>'],
 ["Untangle a bug","Find the bug in this code and fix it:\n",'<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>'],
 ["Explain it simply","Explain this to me in simple words: ",'<circle cx="12" cy="12" r="3.5"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-20 12 12)"/>'],
 ["Polish my writing","Make this text clearer and fix mistakes:\n",'<path d="M5 19l1-4L16.5 4.5a2.1 2.1 0 013 3L9 18z"/>']];
function cards(){
 var st=d.querySelector("#x815 .st");if(!st||d.getElementById("x896c"))return;
 var box=d.createElement("div");box.id="x896c";
 CARDS.forEach(function(c){var b=d.createElement("button");b.type="button";b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+c[2]+'</svg><span></span>';b.lastChild.textContent=c[0];
  b.onclick=function(){var i=d.getElementById("x815in");if(!i)return;i.value=c[1];i.dispatchEvent(new Event("input",{bubbles:true}));i.focus()};
  box.appendChild(b)});
 st.appendChild(box)}

function sky(){
 if(d.getElementById("x896sky")||!d.body)return;
 var c=d.createElement("canvas");c.id="x896sky";c.setAttribute("aria-hidden","true");d.body.insertBefore(c,d.body.firstChild);
 var x=c.getContext("2d");if(!x)return;
 var S=[],W=0,H=0,R=Math.min(window.devicePixelRatio||1,2),still=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches,go=true,shot=null,next=0;
 var TINT=["242,244,255","242,244,255","242,244,255","190,205,255","200,190,255","255,236,214"];
 function seed(){S=[];var n=Math.max(70,Math.min(300,Math.round(W*H/5600)));
  for(var i=0;i<n;i++){var big=Math.random()<.07;
   S.push({x:Math.random()*W,y:Math.random()*H,r:big?1.1+Math.random()*.7:.3+Math.random()*.6,a:big?.9:.25+Math.random()*.55,p:Math.random()*6.28,s:.4+Math.random()*1.6,t:TINT[Math.floor(Math.random()*TINT.length)]})}}
 function size(){var w=window.innerWidth,h=window.innerHeight;if(!w||!h)return;
  var grew=Math.abs(w*h-W*H)>W*H*.2||!S.length;W=w;H=h;c.width=Math.round(w*R);c.height=Math.round(h*R);x.setTransform(R,0,0,R,0,0);if(grew)seed();paint(performance.now())}
 function paint(t){x.clearRect(0,0,W,H);var k=t/1000;
  for(var i=0;i<S.length;i++){var s=S[i],a=still?s.a:s.a*(.6+.4*Math.sin(k*s.s+s.p));
   x.fillStyle="rgba("+s.t+","+a.toFixed(3)+")";x.beginPath();x.arc(s.x,s.y,s.r,0,6.2832);x.fill();
   if(s.r>1.1){x.fillStyle="rgba("+s.t+","+(a*.12).toFixed(3)+")";x.beginPath();x.arc(s.x,s.y,s.r*4,0,6.2832);x.fill()}}
  if(shot){var q=(t-shot.t0)/shot.d;if(q>=1)shot=null;else{var hx=shot.x+shot.dx*q,hy=shot.y+shot.dy*q,g=x.createLinearGradient(hx,hy,hx-shot.dx*.16,hy-shot.dy*.16);
   g.addColorStop(0,"rgba(242,244,255,"+(.9*(1-q)).toFixed(3)+")");g.addColorStop(1,"rgba(242,244,255,0)");x.strokeStyle=g;x.lineWidth=1.4;x.lineCap="round";x.beginPath();x.moveTo(hx,hy);x.lineTo(hx-shot.dx*.16,hy-shot.dy*.16);x.stroke()}}}
 function loop(t){if(!go)return;
  if(!shot&&t>next){var sx=Math.random()*W*.8,sy=Math.random()*H*.35;shot={x:sx,y:sy,dx:W*.35,dy:W*.35*.45,t0:t,d:1100};next=t+9000+Math.random()*9000}
  paint(t);requestAnimationFrame(loop)}
 size();window.addEventListener("resize",size);window.addEventListener("orientationchange",function(){setTimeout(size,250)});
 if(!still){next=performance.now()+4000;requestAnimationFrame(loop);
  d.addEventListener("visibilitychange",function(){go=!d.hidden;if(go)requestAnimationFrame(loop)})}
}
function icon(){var i=d.querySelector("#x815 h1 img");if(i&&(i.getAttribute("src")||"").indexOf("planet897")<0){i.removeAttribute("width");i.removeAttribute("height");i.src="/chat/planet897.png?v=1148"}}
function tiles(){var l=d.querySelectorAll("#x825s img,#x825p img,#x847w img,.x827w img");for(var k=0;k<l.length;k++){var u=l[k].getAttribute("src")||"";if(u.indexOf("planet897")<0&&/pwa-|icon/.test(u)){l[k].removeAttribute("width");l[k].removeAttribute("height");l[k].src="/chat/planet897.png?v=1148"}}}

/* uploaded files: small preview tiles with the file name (no emoji) above the text box */
var LIST=[];
function ftag(n){var m=/\.([a-z0-9]{1,5})$/i.exec(n||"");return m?m[1].toUpperCase():"FILE"}
function tiles2(){
 var host=d.body.classList.contains("x815on")?d.querySelector("#x815 .fm"):d.getElementById("in"),t=d.getElementById("x899t");
 if(!LIST.length||!host){if(t)t.remove();return}
 if(!t){t=d.createElement("div");t.id="x899t";
  t.addEventListener("click",function(e){var b=e.target.closest("[data-i]");if(!b)return;e.preventDefault();e.stopPropagation();
   try{window.XMM_PENDING_REMOVE(+b.dataset.i)}catch(_){}})}
 var key=JSON.stringify(LIST.map(function(a){return a.name+a.kind+(a.src||"").length}));
 if(t.dataset.k!==key){t.dataset.k=key;t.textContent="";
  LIST.forEach(function(a,i){
   var c=d.createElement("div");c.className="t";
   var pv=d.createElement("div");pv.className="pv";
   if(a.src){var im=d.createElement("img");im.src=a.src;im.alt="";im.draggable=false;pv.appendChild(im);
    if(a.kind==="video"){var pl=d.createElement("span");pl.className="pl";pl.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 7l8 5-8 5z"/></svg>';pv.appendChild(pl)}}
   else{var g=d.createElement("span");g.className="gl";g.innerHTML='<svg viewBox="0 0 24 24"><path d="M7 3.5h7l4 4V20a1.5 1.5 0 01-1.500 1.500h-9.500A1.500 1.500 0 015.500 20V5A1.500 1.500 0 017 3.500z"/><path d="M14 3.500V8h4"/></svg><b></b>';g.lastChild.textContent=ftag(a.name);pv.appendChild(g)}
   var nm=d.createElement("span");nm.className="nm";nm.textContent=a.name||"file";
   var rm=d.createElement("button");rm.type="button";rm.className="rm";rm.dataset.i=i;rm.setAttribute("aria-label","Remove "+(a.name||"file"));rm.innerHTML='<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>';
   c.appendChild(pv);c.appendChild(nm);c.appendChild(rm);t.appendChild(c)})}
 if(t.parentNode!==host||host.firstChild!==t)host.insertBefore(t,host.firstChild)}
window.addEventListener("xmm-pending",function(e){LIST=(e.detail||[]).slice();tiles2()});

/* "Thinking..." text floats just above the text box */
function toEnd(l){if(l&&l.scrollHeight-l.clientHeight-l.scrollTop<200)l.scrollTop=l.scrollHeight}
function gen(){
 var l=d.getElementById("log"),sp=d.querySelector("#log .row.spin");
 if(!sp){if(d.body.dataset.x899g){d.body.removeAttribute("data-x899g");toEnd(l);setTimeout(function(){toEnd(l)},500)}return}
 sp.classList.add("x899f");
 var c=d.getElementById("in");if(!c)return;var r=c.getBoundingClientRect();
 if(r.height){var b=Math.max(60,Math.round(window.innerHeight-r.top+10));sp.style.setProperty("--x899b",b+"px");
  /* v907: centre over the text box, not the whole window, so an open sidebar doesn't push it sideways */
  var x=Math.round(r.left+r.width/2);sp.style.setProperty("--x899x",x+"px");sp.style.setProperty("--x899w",Math.round(r.width)+"px");if(l)l.style.setProperty("--x899p",(b+60)+"px")}
 if(!d.body.dataset.x899g){d.body.dataset.x899g="1";toEnd(l)}}
setInterval(function(){gen();if(LIST.length)tiles2()},300);

function tick(){d.body.classList.add("x896");sky();cards();icon();tiles()}
tick();setInterval(tick,600);
})();
