/* XMM AI v500 kmob.js: phone composer (pill -> rounded square, sliding send button) and new-chat page. Phones only. */
(function(){
"use strict";
var D=document,r,root,ta,mirror;
function I(p){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
var CSS=`
#v3Send,#mHome{display:none}
@media(max-width:899px){
#v3[data-k] #v3Dock #v3Comp.v3-comp{display:flex!important;flex-direction:column;align-items:stretch!important;position:relative;overflow:hidden;padding:10px!important;border-radius:34px!important;transition:border-radius .38s cubic-bezier(.22,1,.36,1)}
#v3[data-k] #v3Dock #v3Comp #v3In{display:block;width:auto!important;flex:none;box-sizing:border-box;resize:none;height:48px;min-height:48px!important;max-height:220px!important;margin:0 56px 0 56px!important;padding:12px 6px!important;font-size:17px!important;line-height:24px!important;transition:height .38s cubic-bezier(.22,1,.36,1),margin .38s cubic-bezier(.22,1,.36,1)!important}
#v3[data-k].mx #v3Dock #v3Comp.v3-comp{border-radius:24px!important}
#v3[data-k].mx #v3Dock #v3Comp #v3In{margin:0 0 56px 0!important;padding:8px 8px!important}
#v3[data-k] #v3Dock #v3Comp #v3Add,#v3[data-k] #v3Dock #v3Comp #v3Go,#v3[data-k] #v3Dock #v3Comp #v3Send{position:absolute;bottom:10px;width:48px!important;height:48px!important;margin:0!important;padding:0!important;border:0!important;border-radius:50%!important;display:grid!important;place-items:center}
#v3[data-k] #v3Dock #v3Comp #v3Add{left:10px}
#v3[data-k] #v3Dock #v3Comp #v3Go{right:10px;background:var(--kp2)!important;color:var(--ktx)!important;box-shadow:none!important;transform:translateX(0);transition:transform .42s cubic-bezier(.22,1,.36,1)!important}
#v3[data-k] #v3Dock #v3Comp #v3Send{right:10px;background:var(--kbl)!important;color:#fff!important;opacity:0;visibility:hidden;pointer-events:none;transform:translateX(64px);transition:transform .42s cubic-bezier(.22,1,.36,1),opacity .3s ease,visibility 0s linear .42s!important}
#v3[data-k] #v3Send svg{width:23px!important;height:23px!important}
#v3[data-k].ms #v3Dock #v3Comp #v3Go{transform:translateX(-56px)}
#v3[data-k].ms #v3Dock #v3Comp #v3Send{opacity:1;visibility:visible;pointer-events:auto;transform:translateX(0);transition:transform .42s cubic-bezier(.22,1,.36,1),opacity .3s ease,visibility 0s!important}
/* a reply is running but nothing is typed: keep the text clear of both buttons */
#v3[data-k].ms:not(.mx) #v3Dock #v3Comp #v3In{margin-right:112px!important}
/* new chat page */
#v3[data-k] #kHome,#v3[data-k] #kChips{display:none!important}
#v3[data-k][data-empty="1"] #v3Home{display:flex!important;bottom:var(--mdh,96px)!important;justify-content:flex-end!important;align-items:stretch!important;padding:0 14px 6px!important;overflow:hidden}
#v3[data-k][data-empty="1"] #mHome{display:flex;flex-direction:column;flex:1;min-height:0;justify-content:flex-end;gap:22px;width:100%;pointer-events:auto;animation:mIn .5s cubic-bezier(.22,1,.36,1) both}
#mHead{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:0 8px}
#mHead img{width:52px;height:52px;object-fit:contain;margin-bottom:18px}
#mHead p{margin:0 0 6px;font:500 19px/1.3 var(--sans);color:var(--kmu)}
#mHead h2{margin:0;font:600 clamp(28px,8.6vw,38px)/1.16 var(--sans);letter-spacing:-.025em;color:var(--ktx);max-width:11em}
#mCards{display:grid;grid-template-columns:1fr 1fr;gap:10px;flex:none;max-height:320px;opacity:1;transition:max-height .38s cubic-bezier(.22,1,.36,1),opacity .25s ease}
#mCards button{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0;padding:14px;border:1px solid rgba(127,127,127,.16);border-radius:20px;background:var(--kp);color:var(--ktx);text-align:left;font:600 15px/1.25 var(--sans);cursor:pointer;transition:transform .15s ease}
#mCards button:active{transform:scale(.97)}
#mCards svg{width:22px;height:22px;margin-bottom:8px;color:var(--ktx)}
#mCards small{font:400 12.5px/1.3 var(--sans);color:var(--kmu)}
#v3[data-k].mx #mCards{max-height:0;opacity:0;pointer-events:none;overflow:hidden}
@media(max-height:640px){#mHead img{display:none}#mCards small{display:none}#mCards svg{margin-bottom:0}}
}
@keyframes mIn{from{opacity:0;transform:translateY(14px)}}
@media(prefers-reduced-motion:reduce){#v3 #v3Comp,#v3 #v3Comp *,#mCards,#mHome{transition:none!important;animation:none!important}}
`;
/* height is measured on a hidden copy, so the real box can animate from its old height to the new one */
function fit(){
 if(!ta||!root)return;
 var full=root.classList.contains("mx"),h=48;
 if(full){
  var comp=ta.parentNode,w=comp.clientWidth-20;
  mirror.style.width=Math.max(120,w)+"px";mirror.value=ta.value;mirror.dir=ta.dir;
  h=Math.max(104,Math.min(220,mirror.scrollHeight));
 }
 ta.style.height=h+"px";
}
function type(t){ta.value=t;ta.dispatchEvent(new Event("input",{bubbles:true}));ta.focus()}
function name(){try{return String(JSON.parse(localStorage.getItem("xmm.name")||'""')||"").trim()}catch(e){return""}}
function build(){
 var st=D.createElement("style");st.id="m-sh";st.textContent=CSS;r.appendChild(st);
 mirror=D.createElement("textarea");mirror.setAttribute("aria-hidden","true");mirror.tabIndex=-1;mirror.rows=1;
 mirror.style.cssText="position:absolute;left:-9999px;top:0;height:0;min-height:0;visibility:hidden;overflow:hidden;box-sizing:border-box;border:0;padding:8px;font:17px/24px var(--sans)";
 root.appendChild(mirror);
 var home=D.createElement("div");home.id="mHome";
 home.innerHTML='<div id="mHead"><img src="icon.svg?v=473" alt="XMM AI"><p></p><h2>What can we make today?</h2></div><div id="mCards"></div>';
 var cards=home.querySelector("#mCards");
 [["Create image","Turn an idea into a picture",I('<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="1.6"/><path d="m21 15-4.5-4.5L5 21"/>'),function(){type("Make an image of ")}],
  ["Build","Make a site or an app",I('<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>'),function(){var b=r.querySelector('.v3-seg [data-m="code"]');if(b)b.click();type("Build ")}],
  ["Write","Drafts, posts and emails",I('<path d="M4 20h4L19 9l-4-4L4 16Z"/>'),function(){type("Write ")}],
  ["Maps","Places and directions",I('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),function(){if(/(^|\.)xmm-ai\.com$/.test(location.hostname))window.open("https://map.xmm-ai.com/","_blank","noopener");else window.open("/map/index.html","_blank","noopener")}]
 ].forEach(function(c){var b=D.createElement("button");b.type="button";b.innerHTML=c[2]+"<span></span><small></small>";b.querySelector("span").textContent=c[0];b.querySelector("small").textContent=c[1];b.onclick=c[3];cards.appendChild(b)});
 r.getElementById("v3Home").appendChild(home);
 function greet(){var n=name(),p=home.querySelector("p"),t=n?"Hi "+n+",":"Hi there,";if(p.textContent!==t)p.textContent=t}
 greet();setInterval(greet,1500);
 var dock=r.getElementById("v3Dock");
 function dh(){if(dock.offsetHeight)root.style.setProperty("--mdh",dock.offsetHeight+"px")}
 if(window.ResizeObserver)new ResizeObserver(dh).observe(dock);dh();
 window.addEventListener("resize",function(){if(innerWidth<900)fit();else ta.style.height=""});
 window.XMM_MFIT=fit;fit();
}
var tries=0,iv=setInterval(function(){
 var h=D.getElementById("v3host");r=h&&h.shadowRoot;root=r&&r.getElementById("v3");ta=r&&r.getElementById("v3In");
 /* wait until kui.js has set up the layout */
 if(!root||!ta||!root.hasAttribute("data-k")){if(++tries>300)clearInterval(iv);return}
 clearInterval(iv);build();
},100);
})();
