/* xllm v781: keeps the brand written XLLM and drops the old "New models" popup flag. */
(function(){"use strict";
var d=document;
try{localStorage.setItem("xmm.newmodels.689","1")}catch(e){}
function fix(){var x=d.getElementById("xnm");if(x&&x.parentNode)x.parentNode.removeChild(x);
 var t=d.getElementById("ta");if(t&&/xLLM/.test(t.getAttribute("placeholder")||""))t.setAttribute("placeholder",(t.getAttribute("placeholder")||"").replace(/xLLM/g,"XLLM"));
 var a=d.querySelector("#k79m .a1");if(a&&a.textContent!=="XLLM")a.textContent="XLLM"}
fix();setInterval(fix,800);
})();
