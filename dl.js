/* Full-screen "Download desktop app" page, used by the landing page and Settings */
(function(){
"use strict";
var app=/XMMDesktop/.test(navigator.userAgent);
var CSS='#xdl{position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;overflow:auto;background:#141416;color:#ececea;font:16px/1.5 system-ui,sans-serif;animation:xin .45s ease both}'
+'#xdl::backdrop{background:#141416}#xdl canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}'
+'#xdl .w{position:relative;min-height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:72px 20px 40px;text-align:center}'
+'#xdl .x{position:fixed;z-index:2;top:calc(14px + env(safe-area-inset-top,0px));right:16px;width:44px;height:44px;border-radius:50%;border:1px solid #ffffff26;background:#ffffff0d;color:inherit;font-size:22px;cursor:pointer}'
+'#xdl .logo{width:76px;height:76px;border-radius:20px;animation:xup .7s cubic-bezier(.2,.8,.2,1) both,xfl 4s 1s ease-in-out infinite}'
+'#xdl h2{margin:22px 0 8px;font:400 clamp(32px,6vw,56px)/1.1 Georgia,serif;animation:xup .7s .1s cubic-bezier(.2,.8,.2,1) both}'
+'#xdl p{margin:0;color:#a3a3a0;animation:xup .7s .18s both}'
+'#xdl .g{display:grid;grid-template-columns:repeat(2,minmax(0,280px));gap:18px;margin-top:40px}'
+'#xdl .c{display:flex;flex-direction:column;align-items:center;gap:8px;padding:32px 20px;border-radius:24px;border:1px solid #ffffff1f;background:#1f1f22;color:inherit;text-decoration:none;transition:transform .25s,border-color .25s,background .25s;animation:xup .7s .28s cubic-bezier(.2,.8,.2,1) backwards}'
+'#xdl .c+.c{animation-delay:.4s}#xdl .c:hover,#xdl .c:focus-visible{transform:translateY(-8px);border-color:#ffffff73;background:#27272b;outline:0}#xdl .c:active{transform:scale(.97)}'
+'#xdl .c.me{border-color:#ffffff59}#xdl .c svg{width:54px;height:54px;fill:currentColor}#xdl .c b{font-size:21px}#xdl .c small{color:#a3a3a0}'
+'#xdl .go{margin-top:10px;padding:10px 24px;border-radius:99px;background:#ececea;color:#141416;font-weight:600}'
+'#xdl .h{min-height:3em;max-width:560px;margin-top:26px;font-size:14px}'
+'@media(max-width:620px){#xdl .g{grid-template-columns:minmax(0,320px);width:100%;justify-content:center}#xdl .c{padding:22px}}'
+'@keyframes xin{from{opacity:0;transform:scale(1.04)}}@keyframes xup{from{opacity:0;transform:translateY(28px)}}@keyframes xfl{50%{transform:translateY(-8px)}}'
+'@media(prefers-reduced-motion:reduce){#xdl,#xdl *{animation:none!important;transition:none!important}}';
var WIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5l8-1.1v7.1H3zM12 4.2L21 3v8.5h-9zM3 12.5h8v7.1l-8-1.1zM12 12.5h9V21l-9-1.2z"/></svg>';
var LIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18a1 1 0 011 1v14a1 1 0 01-1 1H3a1 1 0 01-1-1V5a1 1 0 011-1zm2.6 5L8 11.5 5.6 14l1.2 1.2 3.6-3.7-3.6-3.7zM11 14v1.7h6V14z"/></svg>';
function card(os,file,icon,name,kind,me){return '<a class="c'+(me?' me':'')+'" data-os="'+os+'" href="/downloads/'+file+'" download>'+icon+'<b>'+name+'</b><small>'+kind+'</small><span class="go">Download</span></a>'}
function open(){
 if(document.getElementById("xdl"))return;
 if(!document.getElementById("xdlcss")){var s=document.createElement("style");s.id="xdlcss";s.textContent=CSS;document.head.appendChild(s)}
 var linux=/Linux/.test(navigator.userAgent)&&!/Android/.test(navigator.userAgent),win=/Windows/.test(navigator.userAgent);
 var o=document.createElement("dialog");o.id="xdl";o.setAttribute("aria-label","Download desktop app");
 o.innerHTML='<canvas aria-hidden="true"></canvas><button type="button" class="x" aria-label="Close">\u2715</button><div class="w"><img class="logo" src="/icon-512.png" alt=""><h2>XMM AI on your desktop</h2><p>Choose your computer.</p><div class="g">'
 +card("win","XMM-AI.exe",WIN,"Windows","Windows 10 and 11 (.exe)",win)+card("linux","XMM-AI-x86_64.AppImage",LIN,"Linux","AppImage, 64-bit",linux)+'</div><p class="h" role="status"></p></div>';
 document.body.appendChild(o);o.showModal();
 var c=o.querySelector("canvas"),g=c.getContext("2d"),F=[],still=matchMedia("(prefers-reduced-motion:reduce)").matches,i;
 for(i=0;i<80;i++)F.push({x:Math.random(),y:Math.random(),r:Math.random()*1.8+.5,v:Math.random()*.05+.02});
 var last=performance.now();
 (function snow(n){if(!o.isConnected)return;var dt=Math.max(0,Math.min(.05,((n||last)-last)/1000));last=n||last;
  if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight}
  g.clearRect(0,0,c.width,c.height);g.fillStyle="rgba(236,236,234,.45)";
  F.forEach(function(f){if(!still)f.y=(f.y+f.v*dt)%1;g.beginPath();g.arc(f.x*c.width,f.y*c.height,f.r,0,6.29);g.fill()});
  requestAnimationFrame(snow)})();
 var h=o.querySelector(".h");
 o.onclick=function(e){e.stopPropagation();if(e.target.closest(".x"))return o.close();var a=e.target.closest(".c");if(!a)return;
  h.textContent=a.dataset.os==="win"?"Downloading. Open the .exe when it finishes. If Windows warns you, choose More info, then Run anyway.":"Downloading. Make the file executable (right-click, Properties), then open it."};
 o.addEventListener("keydown",function(e){e.stopPropagation()});
 o.addEventListener("close",function(){o.remove()});
}
window.XMMDL=open;
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-dl]"))open()});
if(app){var s=document.createElement("style");s.textContent="[data-dl],[data-v=dl]{display:none!important}";document.head.appendChild(s)}
})();
