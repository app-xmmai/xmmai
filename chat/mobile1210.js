/* v1230: phones. Tapping the message box opens a clean full-screen typing overlay (own text box, own styles, so no other CSS can hide the text).
   The text is mirrored into the real #ta, Send/voice/+ click the real buttons. PC is untouched. */
(function(){"use strict";var d=document,mq=matchMedia("(max-width:760px)"),vv=window.visualViewport,ov=null,ot=null,act=null,closing=false;
var SEND='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
var VOICE='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"/></svg>';
var PLUS='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
(function(){var st=d.createElement("style");st.textContent="@media (max-width:760px){html:not(#_a):not(#_b) body:not(#_c):not(#_d):not(#_e) .comp #go button.send[data-a=send]{display:none!important}}";d.head.appendChild(st)})();
function real(){return d.getElementById("ta")}
function phone(){return mq.matches}
function colors(){var cs=getComputedStyle(d.body),bg=cs.backgroundColor,fg=cs.color;if(!bg||/rgba\(0, 0, 0, 0\)|transparent/.test(bg))bg="#000";return{bg:bg,fg:fg||"#fff"}}
function fit(){if(!ov||!vv)return;ov.style.top=vv.offsetTop+"px";ov.style.height=vv.height+"px"}
function btn(cls,html,label){var b=d.createElement("button");b.type="button";b.className=cls;b.setAttribute("aria-label",label);b.innerHTML=html;
 b.style.cssText="all:initial;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:50%;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;background:rgba(127,127,127,.18)";
 b.addEventListener("pointerdown",function(e){e.preventDefault()});return b}
function sync(){if(!ov)return;var v=ot.value,r=real();if(r&&r.value!==v){r.value=v;r.dispatchEvent(new Event("input",{bubbles:true}))}
 act.innerHTML=v.trim()?SEND:VOICE;act.setAttribute("aria-label",v.trim()?"Send":"Voice");act.dataset.m=v.trim()?"send":"voice";
 act.style.background=v.trim()?"#fff":"rgba(127,127,127,.18)";act.style.color=v.trim()?"#000":"inherit"}
function open(){if(ov||!phone())return;var r=real();if(!r)return;var c=colors();
 ov=d.createElement("div");ov.id="xtype";ov.style.cssText="all:initial;position:fixed;left:0;right:0;top:0;height:100dvh;z-index:2147483000;display:flex;flex-direction:column;box-sizing:border-box;background:"+c.bg+";color:"+c.fg+";font-family:-apple-system,system-ui,sans-serif;padding-top:env(safe-area-inset-top,0px)";
 ot=d.createElement("textarea");ot.setAttribute("aria-label","Message");ot.setAttribute("enterkeyhint","enter");
 ot.style.cssText="all:initial;box-sizing:border-box;display:block;flex:1 1 auto;min-height:0;width:100%;padding:16px 18px;font:400 17px/1.45 -apple-system,system-ui,sans-serif;color:"+c.fg+";-webkit-text-fill-color:"+c.fg+";caret-color:"+c.fg+";background:transparent;border:0;outline:0;resize:none;overflow:auto;-webkit-user-select:text;user-select:text";
 ot.value=r.value||"";
 var bar=d.createElement("div");bar.style.cssText="all:initial;display:flex;flex:none;align-items:center;justify-content:flex-end;gap:10px;box-sizing:border-box;padding:8px 14px calc(10px + env(safe-area-inset-bottom,0px));color:"+c.fg;
 var plus=btn("xt-p",PLUS,"Add files or photos");act=btn("xt-a",VOICE,"Voice");
 bar.appendChild(plus);bar.appendChild(act);ov.appendChild(ot);ov.appendChild(bar);d.body.appendChild(ov);
 plus.addEventListener("click",function(){var v=ot.value;close();var p=d.getElementById("plus");if(p)p.click()});
 act.addEventListener("click",function(){
  if(act.dataset.m==="send"){sync();var s=d.querySelector(".send[data-a=send]");close();if(s)setTimeout(function(){s.click()},30)}
  else{close();var v=d.querySelector("[data-a=voice]");if(v)v.click()}});
 ot.addEventListener("input",sync);
 ot.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&matchMedia("(pointer:fine)").matches){e.preventDefault();if(ot.value.trim())act.click()}});
 ot.addEventListener("blur",function(){setTimeout(function(){if(ov&&d.activeElement!==ot&&!closing)close()},200)});
 r.blur();ot.focus();try{ot.setSelectionRange(ot.value.length,ot.value.length)}catch(e){}
 sync();fit()}
function close(){if(!ov||closing)return;closing=true;var r=real();if(r&&r.value!==ot.value){r.value=ot.value;r.dispatchEvent(new Event("input",{bubbles:true}))}
 ov.remove();ov=ot=act=null;closing=false;if(r)r.blur()}
d.addEventListener("focusin",function(e){if(e.target&&e.target.id==="ta"&&!ov)open()});
if(vv){vv.addEventListener("resize",fit);vv.addEventListener("scroll",fit)}
})();
