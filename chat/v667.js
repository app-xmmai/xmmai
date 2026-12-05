/* v667: keeps the last message clear of the floating input, and marks the empty chat */
(function(){
"use strict";
var d=document,inp=d.getElementById("in"),log=d.getElementById("log");if(!inp||!log)return;
function size(){var h=inp.offsetHeight;if(!h)return;var near=log.scrollHeight-log.scrollTop-log.clientHeight<80;d.body.style.setProperty("--inh",(h+10)+"px");if(near)log.scrollTop=log.scrollHeight}
if(window.ResizeObserver)new ResizeObserver(size).observe(inp);addEventListener("resize",size);size();
function chk(){d.body.classList.toggle("n660",!log.querySelector(".u"))}
chk();new MutationObserver(chk).observe(log,{childList:true,subtree:true});
})();
/* the mic button turns into the send button as soon as there is something to send */
(function(){
"use strict";
var d=document,inp=d.getElementById("in"),go=d.getElementById("go"),ta=d.getElementById("ta");if(!inp||!go||!ta)return;
function sync(){var on=getComputedStyle(go).display!=="none";if(inp.classList.contains("sending")!==on)inp.classList.toggle("sending",on)}
["input","keyup","change"].forEach(function(t){ta.addEventListener(t,function(){sync();requestAnimationFrame(sync)})});
new MutationObserver(sync).observe(inp,{attributes:true,subtree:true,childList:true,attributeFilter:["class","style","title","hidden"]});
sync();setInterval(sync,300);
})();
