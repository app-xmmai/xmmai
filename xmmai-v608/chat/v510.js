/* XMM AI v510: floating separate composer buttons, voice stays voice + send slides in, PC input grows, dotted new-chat bg */
(function(){
var CSS=`
:host{--g10:rgba(255,255,255,.07);--b10:rgba(255,255,255,.14)}
:host([data-th="light"]){--g10:rgba(255,255,255,.5);--b10:rgba(0,0,0,.08)}
#v3[data-k][data-k] #v3Dock #v3Comp.v3-comp,#v3[data-k][data-k][data-empty] #v3Dock #v3Comp.v3-comp{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto auto!important;grid-template-rows:auto auto!important;align-items:end!important;column-gap:10px!important;overflow:visible!important;background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;border-radius:0!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
#v3[data-k][data-k] #v3Dock #v3Comp #atts{grid-column:1/-1!important;grid-row:1!important}
#v3[data-k][data-k] #v3Dock #v3Comp .v3-row{display:contents!important}
#v3[data-k][data-k] #v3Dock #v3Comp #v3Add,#v3[data-k][data-k] #v3Dock #v3Comp #v3Go,#v3[data-k][data-k] #v3Dock #v3Comp #v3Send{position:static!important;grid-row:2!important;height:52px!important;margin:0!important;padding:0!important;border-radius:50%!important;display:grid!important;place-items:center;transform:none!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;transition:none!important;background:var(--g10)!important;border:1px solid var(--b10)!important;-webkit-backdrop-filter:blur(8px)!important;backdrop-filter:blur(8px)!important;box-shadow:0 4px 16px rgba(0,0,0,.12)!important;color:var(--ktx)!important}
#v3[data-k][data-k] #v3Dock #v3Comp #v3Add,#v3[data-k][data-k] #v3Dock #v3Comp #v3Go{width:52px!important}
#v3[data-k][data-k] #v3Dock #v3Comp #v3Add{grid-column:1!important}
#v3[data-k][data-k] #v3Dock #v3Comp #v3In,#v3[data-k][data-k].mx #v3Dock #v3Comp #v3In,#v3[data-k][data-k].ms:not(.mx) #v3Dock #v3Comp #v3In{grid-column:2!important;grid-row:2!important;margin:0!important;min-height:52px!important;box-sizing:border-box!important;padding:14px 20px!important;border-radius:26px!important;width:100%!important;background:var(--g10)!important;border:1px solid var(--b10)!important;-webkit-backdrop-filter:blur(8px)!important;backdrop-filter:blur(8px)!important;box-shadow:0 4px 16px rgba(0,0,0,.12)!important;color:var(--ktx)!important;resize:none!important;max-height:220px!important;overflow-y:auto!important}
#v3[data-k][data-k] #v3Dock #v3Comp #v3Go,#v3[data-k][data-k] #v3Dock #v3Comp #v3Go.send{grid-column:3!important;background:var(--g10)!important;color:var(--ktx)!important}
#v3[data-k][data-k] #v3Dock #v3Comp #v3Send{grid-column:4!important;width:0!important;min-width:0!important;margin-left:-10px!important;opacity:0!important;border-width:0!important;overflow:hidden;transform:translateX(-12px)!important;pointer-events:none!important;background:var(--kbl)!important;color:#fff!important;transition:width .35s cubic-bezier(.22,1,.36,1),margin .35s cubic-bezier(.22,1,.36,1),opacity .25s,transform .35s cubic-bezier(.22,1,.36,1)!important}
#v3[data-k][data-k].ms #v3Dock #v3Comp #v3Send{width:52px!important;margin-left:0!important;opacity:1!important;border-width:1px!important;transform:none!important;pointer-events:auto!important}
#v3[data-k][data-k] #v3Dock{background:none!important}
#v3 #v3Comp::before,#v3 #v3Comp::after,#v3 #v3Comp .v3-row::before,#v3 #v3Comp .v3-row::after,#v3 #v3Dock::before,#v3 #v3Dock::after{content:none!important;display:none!important;background:none!important}
#v510bg{position:fixed;inset:0;z-index:-1;pointer-events:none;background:#02070b;overflow:hidden}
#v510bg::before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse 60% 55% at 50% 50%,rgba(70,115,235,.95) 0%,rgba(40,90,200,.55) 45%,rgba(0,0,0,0) 75%),linear-gradient(90deg,#1fe0d6 0%,rgba(31,224,214,.55) 14%,rgba(31,224,214,0) 38%,rgba(31,224,214,0) 62%,rgba(31,224,214,.55) 86%,#1fe0d6 100%);-webkit-mask-image:radial-gradient(circle,#000 0 1.1px,transparent 1.7px);mask-image:radial-gradient(circle,#000 0 1.1px,transparent 1.7px);-webkit-mask-size:6px 6px;mask-size:6px 6px}
#v510bg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#000 0%,rgba(0,0,0,.75) 18%,rgba(0,0,0,0) 42%,rgba(0,0,0,0) 58%,rgba(0,0,0,.75) 82%,#000 100%)}
#v3:not([data-empty="1"]) #v510bg{display:none}
`;
var n=0,iv=setInterval(function(){
 var h=document.getElementById("v3host"),r=h&&h.shadowRoot;
 if(!r||!r.getElementById("v3Comp")){if(++n>400)clearInterval(iv);return}
 clearInterval(iv);var s=document.createElement("style");s.id="v510-sh";s.textContent=CSS;r.appendChild(s);
 var root=r.getElementById("v3"),ta=r.getElementById("v3In");
 var bg=document.createElement("div");bg.id="v510bg";root.insertBefore(bg,root.firstChild);
 function grow(){if(!ta||innerWidth<900)return;ta.style.setProperty("height","auto","important");var hh=Math.max(52,Math.min(220,ta.scrollHeight+2));ta.style.setProperty("height",hh+"px","important")}
 ta.addEventListener("input",grow);addEventListener("resize",grow);setInterval(grow,200);grow();
},100);
})();
