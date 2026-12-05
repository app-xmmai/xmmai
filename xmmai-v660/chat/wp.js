/* v519: let the wallpaper show through the app (the app lives in a shadow DOM with its own solid background) */
(function(){var H=document.documentElement,css="#v3,#v3Ctr,#v3Main{background:transparent!important}";
function go(){var h=document.getElementById("v3host"),r=h&&h.shadowRoot;if(!r)return;var s=r.getElementById("xmmWp"),light=H.getAttribute("data-cl-theme")==="light";
 if(light){if(s)s.remove();return}
 if(!s){s=document.createElement("style");s.id="xmmWp";s.textContent=css;r.appendChild(s)}}
setInterval(go,300);go()})();
