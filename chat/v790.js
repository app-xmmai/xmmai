/* xmmgpt v790: PC-only home hero + sidebar closed by default on PC. Mobile untouched. */
(function(){"use strict";
var d=document,mq=window.matchMedia("(min-width:900px)"),PH="Throw me a hard one. I'm ready.",oldPH=null;
function hero(){
 if(d.getElementById("x790"))return;
 var w="",i;for(i=0;i<8;i++)w+="<span>XMM AI</span>";
 var h=d.createElement("div");h.id="x790";h.setAttribute("aria-hidden","true");
 h.innerHTML='<div class="x790band"><div class="x790track">'+w+w+'</div></div><div class="x790ring"><i></i><b></b></div><div class="x790tag">One assistant for chat, images and code.</div>';
 d.body.insertBefore(h,d.body.firstChild)}
function sync(){
 var ta=d.getElementById("ta"),on=mq.matches&&!!d.querySelector("#log .home");
 d.body.classList.toggle("x790e",on);
 if(!ta)return;
 if(on){if(ta.placeholder!==PH){oldPH=ta.placeholder;ta.placeholder=PH}}
 else if(ta.placeholder===PH)ta.placeholder=oldPH||"Ask"}
function closeSide(){
 if(!mq.matches||d.body.classList.contains("sc"))return;
 var x=d.getElementById("sx");if(x)x.click();
 if(!d.body.classList.contains("sc")){d.body.classList.add("sc");try{localStorage.setItem("xmm617.sc","true")}catch(e){}}}
function init(){
 hero();closeSide();sync();
 var log=d.getElementById("log");
 if(log)new MutationObserver(sync).observe(log,{childList:true});
 if(mq.addEventListener)mq.addEventListener("change",sync);else if(mq.addListener)mq.addListener(sync)}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",init);else init();
})();
