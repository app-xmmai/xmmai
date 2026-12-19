/* xmmgpt v813: the one small UI script. New-chat state, model pill, grid backdrop, sidebar Donate, PC sidebar starts closed. */
(function(){"use strict";
var d=document,PH="Try xmmgpt",ASK="Ask xmmgpt";
function bg(){if(d.getElementById("x813")||!d.body)return;var e=d.createElement("div");e.id="x813";e.setAttribute("aria-hidden","true");e.innerHTML='<i class="r t"></i><i class="r b"></i><i class="g t"></i><i class="g b"></i>';d.body.insertBefore(e,d.body.firstChild)}
function sync(){
 var ta=d.getElementById("ta"),on=!!d.querySelector("#log .home");
 d.body.classList.toggle("empty",on);
 if(ta){if(on){if(ta.placeholder!==PH)ta.placeholder=PH}else if(ta.placeholder===PH||!ta.placeholder)ta.placeholder=ASK}}
function init(){
 bg();sync();
 var log=d.getElementById("log");if(log)new MutationObserver(sync).observe(log,{childList:true});
 setInterval(sync,700)}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",init);else init();
})();
