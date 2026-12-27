/* XMM AI v494: Pixel / Gemini-style startup animation inside the loading screen (#xl). Plays about 5 s, then the app fades in. */
(function(){var h=location.hostname;if(!/^app\./.test(h)&&!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(h))return;var x=document.getElementById("xl");if(!x||x.querySelector(".gx"))return;
var G='<img src="/chat/icon-mark.svg?v=1705" alt="XMM AI" draggable="false">';
var S='<svg viewBox="0 0 24 24"><defs><linearGradient id="gxg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9ec5ff"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#7fd6ff"/></linearGradient></defs><path fill="url(#gxg)" d="M12 0C12.6 7 17 11.4 24 12C17 12.6 12.6 17 12 24C11.4 17 7 12.6 0 12C7 11.4 11.4 7 12 0Z"/></svg>';
var d=document.createElement("div");d.className="gx";
d.innerHTML='<div class="gx-e"></div><div class="gx-g">'+G+'</div><div class="gx-p">Powered by<b>XMM AI</b></div><div class="gx-s">'+S+'</div><div class="gx-b"></div><div class="gx-t">'+S.replace('id="gxg"','id="gxg2"').replace('url(#gxg)','url(#gxg2)')+'<span>XMM Intelligence</span></div>';
x.appendChild(d);
var t0=Date.now(),MIN=3000,mine=function(el,done){var w=Math.max(0,MIN-(Date.now()-t0));setTimeout(function(){el.style.transition="opacity .6s ease";el.style.opacity="0";el.style.pointerEvents="none";setTimeout(done,650)},w)};
/* the old sphere loader sets __xlFin later; keep ours */
try{Object.defineProperty(window,"__xlFin",{configurable:true,get:function(){return mine},set:function(){}})}catch(e){window.__xlFin=mine}
})();
