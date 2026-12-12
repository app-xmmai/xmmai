/* XMM AI v779: 3-second loading screen. The icon spins, slows right down, then spins again faster. */
(function(){if(location.hostname!=="xllm.xmm-ai.com")return;if(window.__xl778)return;window.__xl778=1;
var de=document.documentElement,l=document.createElement("link");l.rel="stylesheet";l.href="/chat/load778.css?v=778";de.appendChild(l);
var o=document.createElement("div");o.id="xl778";o.setAttribute("aria-hidden","true");
var i=document.createElement("img");i.src="/chat/icon.svg?v=863";i.alt="";i.draggable=false;o.appendChild(i);de.appendChild(o);
setTimeout(function(){o.className="out";setTimeout(function(){if(o.parentNode)o.parentNode.removeChild(o)},500)},3000)})();
