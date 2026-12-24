(function(){
var d=document,I={side:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18m7-12-3 3 3 3"/>',back:'<path d="M19 12H5m6-6-6 6 6 6"/>',fwd:'<path d="M5 12h14m-6-6 6 6-6 6"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.5q-1 .5-1 2m0 3.5h0"/>',term:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m7 9 3 3-3 3m6 0h4"/>',panel:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M15 3v18"/>',phone:'<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M11 18h2"/>'};
function btn(i,a,l){var b=d.createElement("button");b.className="xkb";b.title=l;b.setAttribute("aria-label",l);if(a)b.dataset.a=a;b.innerHTML='<svg viewBox="0 0 24 24">'+I[i]+'</svg>';return b}
function run(){
 if(/XMMWindows/.test(navigator.userAgent)){var f=d.getElementById("xkwin");if(!f){f=d.createElement("div");f.id="xkwin";f.style.cssText="position:fixed;top:8px;right:12px;z-index:2147483600;display:none;gap:4px";[["−","min"],["□","max"],["×","close"]].forEach(function(x){var b=d.createElement("button");b.className="xkb";b.textContent=x[0];b.title=x[1];b.onclick=function(){window.XMMWindow&&window.XMMWindow(x[1])};f.append(b)});d.body.append(f)}var o=d.getElementById("xlTop")||d.body;if(f.parentNode!==o)o.append(f);var v=d.getElementById("xl")?"flex":"none";if(f.style.display!==v)f.style.display=v}
 var br=d.querySelector("#side .brand"),top=d.querySelector("#top");
 if(br&&!br.querySelector(".xkb")){br.append(btn("back","xback","Back"),btn("fwd","xfwd","Forward"),btn("side","xside","Toggle sidebar"))}
 var s=d.querySelector("#side");
 if(s&&br&&!s.querySelector(".xkphone")){var p=btn("phone","","Get the mobile app");p.classList.add("xkphone");p.onclick=function(){window.XMMDL&&window.XMMDL()};s.append(p)}
 if(top&&top.children.length&&!top.querySelector(".xkb")){var w=top.querySelector(".wctrls");[["help","help","Help"],["term","xterm","Terminal"],["panel","xright","Side panel"]].forEach(function(x){top.insertBefore(btn(x[0],x[1],x[2]),w)})}
 var h=d.querySelector("#view .col.home .hi>span:last-child"),n=new Date().getHours(),t=(n<5?"Night":n<12?"Morning":n<18?"Afternoon":"Evening")+", nice work today";
 if(h&&h.textContent!==t){h.dataset.tui="1";h.textContent=t}
 var a=d.getElementById("ta");if(a&&a.placeholder!=="Ask XMM AI anything")a.placeholder="Ask XMM AI anything";
}
new MutationObserver(run).observe(d.body,{childList:true,subtree:true});run();
d.addEventListener("mousedown",function(e){if(e.button===0&&window.XMMDrag&&e.target.closest("#side .brand")&&!e.target.closest("button"))window.XMMDrag()});
})();
