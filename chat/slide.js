/* v1081: marks NEW chat messages so they slide in (never the whole chat when you open or switch one, never again while the AI is typing) */
(function(){"use strict";
var seen=new Set(),started={},cur=null,raf=0,v=document.getElementById("view");
if(!v||typeof MutationObserver==="undefined")return;
function scan(){raf=0;var now=Date.now(),c=v.dataset.c||"",ms=v.querySelectorAll(".msg[data-id]"),fresh=[],i,m,id;
 for(i=0;i<ms.length;i++){m=ms[i];id=m.getAttribute("data-id");
  if(!seen.has(id)){seen.add(id);fresh.push(m)}
  else if(started[id]&&now-started[id]<480){m.classList.add("xs-in");m.style.animationDelay=-(now-started[id])+"ms"}}
 if(cur===null||c!==cur){cur=c;return}              /* first paint or chat switched: no animation */
 if(fresh.length&&fresh.length<=2)fresh.forEach(function(el){var k=el.getAttribute("data-id");started[k]=now;el.classList.add("xs-in");
  setTimeout(function(){el.classList.remove("xs-in");el.style.animationDelay=""},520)})}
new MutationObserver(function(){if(!raf)raf=requestAnimationFrame(scan)}).observe(v,{childList:true,subtree:true});
scan();
})();
