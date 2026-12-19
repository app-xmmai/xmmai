/* xmmgpt v813: toggles the new-chat layout, draws the grid backdrop, closes the PC sidebar on first load. */
(function(){"use strict";
var d=document,mq=window.matchMedia("(min-width:900px)"),PH="Try xmmgpt",oldPH=null;
function bg(){if(d.getElementById("x813")||!d.body)return;var e=d.createElement("div");e.id="x813";e.setAttribute("aria-hidden","true");e.innerHTML='<i class="r t"></i><i class="r b"></i><i class="g t"></i><i class="g b"></i>';d.body.insertBefore(e,d.body.firstChild)}
function sync(){
 var ta=d.getElementById("ta"),on=!!d.querySelector("#log .home");
 d.body.classList.toggle("v813e",on);
 if(!ta)return;
 if(on){if(ta.placeholder!==PH){oldPH=ta.placeholder;ta.placeholder=PH}}
 else if(ta.placeholder===PH)ta.placeholder=oldPH&&oldPH!==PH?oldPH:"Ask"}
function closeSide(){
 if(!mq.matches||d.body.classList.contains("sc"))return;
 var x=d.getElementById("sx");if(x)x.click();
 if(!d.body.classList.contains("sc")){d.body.classList.add("sc");try{localStorage.setItem("xmm617.sc","true")}catch(e){}}}
function init(){
 bg();closeSide();sync();
 var log=d.getElementById("log");
 if(log)new MutationObserver(sync).observe(log,{childList:true});
 setTimeout(sync,400);setTimeout(sync,1500)}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",init);else init();
})();
