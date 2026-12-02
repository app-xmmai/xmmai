(function(){"use strict";
var CSS='*,*::before,*::after,button,input,textarea,select{font-family:"Montserrat",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important}pre,pre *,code,code *,kbd{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace!important}';
function put(root){if(!root||root.querySelector("style[data-mont]"))return;var s=document.createElement("style");s.setAttribute("data-mont","1");s.textContent=CSS;root.appendChild(s)}
function all(){var h=document.getElementById("v3host");if(h&&h.shadowRoot)put(h.shadowRoot);[].forEach.call(document.querySelectorAll("*"),function(e){if(e.shadowRoot)put(e.shadowRoot)})}
all();[200,600,1500,3000,6000].forEach(function(t){setTimeout(all,t)});window.addEventListener("load",all);
})();
