/* v1220: typing on a phone shows a blank screen with only the text box and Send above the keyboard. v1210: phones. While the keyboard is up the message box becomes a writing sheet (title, character count, Full screen, Done).
   "Full screen" turns it into a whole-screen editor above the keyboard. PC is untouched. */
(function(){"use strict";var d=document,h=d.documentElement,mq=matchMedia("(max-width:760px)"),vv=window.visualViewport,had=false;
var EXP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
var COL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10h-6V4M4 14h6v6M14 10l7-7M10 14l-7 7"/></svg>';
function ta(){return d.getElementById("ta")}
function comp(){var t=ta();return t&&t.closest&&t.closest(".comp")}
function phone(){return mq.matches}
function count(){var t=ta(),c=comp(),n=c&&c.querySelector(".xsh-n");if(n&&t){var l=t.value.length;n.textContent=l?l+" characters":""}}
function ensure(){if(!phone())return;var c=comp();if(!c||c.classList.contains("xended"))return;
 if(!c.querySelector(".xsh")){var s=d.createElement("div");s.className="xsh";
  s.innerHTML='<span class="xsh-t">New message</span><span class="xsh-n"></span><button type="button" class="xsh-x" aria-label="Full screen">'+EXP+'</button><button type="button" class="xsh-d">Done</button>';c.insertBefore(s,c.firstChild)}
 var b=c.querySelector(".bar");if(b&&!b.querySelector(".xsend")){var g=d.createElement("button");g.type="button";g.className="ib xsend";g.setAttribute("aria-label","Send");g.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';b.insertBefore(g,b.firstChild)}
 count()}
function full(on){h.classList.toggle("xfull",on);var x=d.querySelector(".xsh-x");if(x){x.innerHTML=on?COL:EXP;x.setAttribute("aria-label",on?"Exit full screen":"Full screen")}fit();if(on){var t=ta();if(t)t.focus()}}
function fit(){if(!vv)return;h.style.setProperty("--xvt",vv.offsetTop+"px");h.style.setProperty("--xvh",vv.height+"px")}
d.addEventListener("click",function(e){var t=e.target;if(!t.closest)return;
 if(t.closest(".xsh-d")){full(false);var a=ta();if(a)a.blur();return}
 if(t.closest(".xsh-x")){full(!h.classList.contains("xfull"));return}
 if(t.closest(".send[data-a=send]"))setTimeout(function(){full(false)},0)},true);
var saw=false;
d.addEventListener("focusin",function(e){if(e.target&&e.target.id==="ta"){ensure();count();if(phone()&&!h.classList.contains("xfull")){saw=h.classList.contains("kbd");full(true)}}});
d.addEventListener("input",function(e){if(e.target&&e.target.id==="ta"){count();if(h.classList.contains("xfull"))had=true}});
/* the keyboard went away (back gesture, tap outside): leave full screen */
new MutationObserver(function(){var k=h.classList.contains("kbd");if(k)saw=true;if(!k&&saw&&h.classList.contains("xfull")){saw=false;full(false)}}).observe(h,{attributes:true,attributeFilter:["class"]});
/* message was sent or cleared while full screen */
function chk(){ensure();var t=ta();if(h.classList.contains("xfull")){if(!t||!t.value){if(had){had=false;full(false)}}else had=true}}
var q=0;function sch(){if(q)return;q=requestAnimationFrame(function(){q=0;chk()})}
["#dock","#homec","#view"].forEach(function(s){var e=d.querySelector(s);if(e)new MutationObserver(sch).observe(e,{childList:true,subtree:true})});
if(vv){vv.addEventListener("resize",fit);vv.addEventListener("scroll",fit)}fit();
})();
