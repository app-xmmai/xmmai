(function(){
var I={m:'<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
a:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><circle cx="12" cy="12" r="2.5"/>',
i:'<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="M4 17l5-4 4 3 3-2 4 3"/>',
v:'<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3"/>',
p:'<path d="M9 3h6v3a2 2 0 104 0h2v6h-3a2 2 0 100 4h3v5H3v-5h3a2 2 0 100-4H3V6h4a2 2 0 100-4z"/>',
c:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 10l3 2-3 2M13 15h4"/>',
n:'<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path d="M12 10v5M9.5 12.5h5"/>'};
var items=[["Models","m","explore"],["Assistant","a",""],["Image generation","i",""],["Video generation","v",""],["Plugins","p",""],["Programming","c","codemode"],["New project","n",""]];
function toast(t){var el=document.getElementById("toast");if(!el)return;el.textContent=t;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){el.hidden=true},1800)}
function inject(){var s=document.getElementById("side");if(!s||s.querySelector(".c2nav"))return;
var box=document.createElement("div");box.className="c2nav";
items.forEach(function(x){var b=document.createElement("button");b.type="button";if(x[2])b.setAttribute("data-a",x[2]);
b.innerHTML='<svg viewBox="0 0 24 24">'+I[x[1]]+'</svg><span>'+x[0]+'</span>';
if(!x[2])b.addEventListener("click",function(e){e.stopPropagation();toast(x[0]+": coming soon")});box.appendChild(b)});
var br=s.querySelector(".brand");if(br&&br.nextSibling)s.insertBefore(box,br.nextSibling);else s.appendChild(box)}
new MutationObserver(inject).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener("DOMContentLoaded",inject);inject();
})();
