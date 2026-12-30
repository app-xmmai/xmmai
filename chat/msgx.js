/* message actions: tooltips, mobile action sheet, small motion */
(function(){var d=document,calm=matchMedia("(prefers-reduced-motion: reduce)"),touch=matchMedia("(hover:none),(max-width:760px)");
var OK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
var NAMES={copy:"Copy",speak:"Read aloud",good:"Good response",bad:"Bad response",retry:"Regenerate",uedit:"Edit"};
var MORE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg>';
function label(){var l=d.querySelectorAll("button:not([data-xl])");for(var i=0;i<l.length;i++){var b=l[i];b.setAttribute("data-xl","1");var a=b.getAttribute("aria-label");
 if(!a&&!b.textContent.trim()){a=NAMES[b.dataset.a]||b.title||b.dataset.a;if(a)b.setAttribute("aria-label",a)}if(a&&!b.title&&!b.textContent.trim())b.title=a}
 var r=d.querySelectorAll("#msgs .msg:not(.editing) .acts:not([data-xm]),#msgs .msg.u:not(.editing) .uacts:not([data-xm])");
 for(var j=0;j<r.length;j++){r[j].setAttribute("data-xm","1");if(r[j].querySelector(".spin"))continue;var m=d.createElement("button");m.type="button";m.className="ib xmore";m.setAttribute("data-xl","1");m.setAttribute("aria-label","Message actions");m.setAttribute("aria-haspopup","dialog");m.innerHTML=MORE;r[j].appendChild(m)}}
var queued=0;new MutationObserver(function(){if(!queued){queued=1;requestAnimationFrame(function(){queued=0;label()})}}).observe(d.documentElement,{childList:true,subtree:true});label();
var sheet=null,back=null;
function close(){if(!sheet)return;var s=sheet;sheet=null;s.classList.add('x-closing');setTimeout(function(){s.remove()},210);if(back&&back.isConnected)back.focus();back=null}
function open(msg){close();var acts=msg.querySelectorAll(".acts button:not(.xmore),.uacts button:not(.xmore)");if(!acts.length)return;back=d.activeElement;
 sheet=d.createElement("div");sheet.className="xsheet";var p=d.createElement("div");p.className="xsp";p.setAttribute("role","dialog");p.setAttribute("aria-modal","true");p.setAttribute("aria-label","Message actions");sheet.appendChild(p);
 function item(name,icon,fn){var b=d.createElement("button");b.type="button";b.setAttribute("data-xl","1");b.innerHTML=icon+"<span></span>";b.lastChild.textContent=name;b.onclick=function(e){e.stopPropagation();close();fn&&fn()};p.appendChild(b)}
 var id=msg.dataset.id;
 acts.forEach(function(x){var a=x.dataset.a,sel=x.classList.contains("on");item((NAMES[a]||x.getAttribute("aria-label"))+(sel?" (selected)":""),x.innerHTML,function(){var n=d.querySelector('#msgs .msg[data-id="'+CSS.escape(id)+'"] [data-a="'+a+'"]');n&&n.click()})});
 item("Select text",'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h10M12 5v14M9 19h6"/></svg>',function(){msg.classList.add("xsel")});
 item("Cancel",'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>');
 sheet.onclick=function(e){if(e.target===sheet)close()};d.body.appendChild(sheet);p.querySelector("button").focus()}
d.addEventListener("keydown",function(e){if(!sheet)return;if(e.key==="Escape")close();if(e.key==="Tab"){var l=sheet.querySelectorAll("button"),f=l[0],z=l[l.length-1];if(e.shiftKey&&d.activeElement===f){e.preventDefault();z.focus()}else if(!e.shiftKey&&d.activeElement===z){e.preventDefault();f.focus()}}});
/* long press */
var tm=0,x0=0,y0=0,fired=0;
d.addEventListener("touchstart",function(e){fired=0;var t=e.target;if(!t.closest||e.touches.length>1||t.closest("a,button,textarea,input,pre,video,audio,img,.xsel"))return;var m=t.closest("#msgs .msg:not(.editing)");if(!m)return;x0=e.touches[0].clientX;y0=e.touches[0].clientY;tm=setTimeout(function(){fired=1;navigator.vibrate&&navigator.vibrate(10);open(m)},450)},{passive:true});
d.addEventListener("touchmove",function(e){if(Math.abs(e.touches[0].clientX-x0)>8||Math.abs(e.touches[0].clientY-y0)>8)clearTimeout(tm)},{passive:true});
["touchend","touchcancel"].forEach(function(n){d.addEventListener(n,function(e){clearTimeout(tm);if(fired&&e.cancelable)e.preventDefault();fired=0},{passive:false})});
d.addEventListener("contextmenu",function(e){if(touch.matches&&e.target.closest&&e.target.closest("#msgs .msg:not(.xsel)")&&!e.target.closest("a,img,textarea"))e.preventDefault()});
/* motion */
function fly(btn){if(calm.matches||!btn||!btn.animate)return;var r=btn.getBoundingClientRect(),s=btn.querySelector("svg");if(!s||!r.width)return;var g=d.createElement("div");g.className="xfly";g.setAttribute("aria-hidden","true");g.style.left=r.left+r.width/2-10+"px";g.style.top=r.top+r.height/2-10+"px";g.appendChild(s.cloneNode(true));d.body.appendChild(g);
 g.animate([{transform:"none",opacity:1},{transform:"translate(10px,-34px) scale(.8)",opacity:0}],{duration:240,easing:"ease-out"}).onfinish=function(){g.remove()}}
d.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("button");if(!t)return;
 if(t.classList.contains("xmore")){e.preventDefault();e.stopPropagation();open(t.closest(".msg"));return}
 var a=t.dataset.a;
 if(a==="send")fly(t);
 if((a==="copy"||a==="fcopy")&&!t.dataset.old){t.dataset.old="1";var h=t.innerHTML,l=t.getAttribute("aria-label");t.innerHTML=OK;t.classList.add("xok2");t.setAttribute("aria-label","Copied");setTimeout(function(){t.innerHTML=h;t.classList.remove("xok2");t.setAttribute("aria-label",l);delete t.dataset.old},1000)}
 if(a==="good"||a==="bad"){var m=t.closest(".msg"),id=m&&m.dataset.id;setTimeout(function(){var n=d.querySelector('#msgs .msg[data-id="'+CSS.escape(id||"")+'"] [data-a="'+a+'"]');if(n){n.setAttribute("aria-pressed",n.classList.contains("on"));n.classList.add("pulse")}},0)}
},true);
d.addEventListener("keydown",function(e){if(e.target.id==="ta"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing)fly(d.querySelector('#go [data-a="send"]'))},true);
/* attachment ring while a picked file is being read */
d.addEventListener("change",function(e){var i=e.target;if(i.type!=="file"||!i.files||!i.files.length)return;var n=d.querySelectorAll(".atts .att").length;d.body.classList.add("xup");var k=0,w=setInterval(function(){if(d.querySelectorAll(".atts .att").length!==n||++k>80){clearInterval(w);d.body.classList.remove("xup")}},100)},true);
})();
