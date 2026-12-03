/* XMM AI v507: glass/blur everywhere, close-sidebar button, split composer (plus | input | send+voice) */
(function(){
var GL="background:var(--c-gl7)!important;border:1px solid var(--c-gb7)!important;-webkit-backdrop-filter:blur(26px) saturate(1.7)!important;backdrop-filter:blur(26px) saturate(1.7)!important;box-shadow:none!important;color:var(--ktx)!important;";
var CSS=`
:host{--c-gl7:rgba(255,255,255,.09);--c-gb7:rgba(255,255,255,.15);--c-sg7:rgba(14,14,17,.5);--c-cd7:rgba(255,255,255,.08)}
:host([data-th="light"]){--c-gl7:rgba(255,255,255,.6);--c-gb7:rgba(0,0,0,.08);--c-sg7:rgba(236,238,243,.55);--c-cd7:rgba(255,255,255,.7)}
#v3[data-k][data-k] #v3Side{background:var(--c-sg7)!important;-webkit-backdrop-filter:blur(34px) saturate(1.6);backdrop-filter:blur(34px) saturate(1.6)}
#v3[data-k][data-k] .v3-ci{background:var(--c-cd7)!important;border:1px solid var(--c-gb7);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px)}
#v3[data-k][data-k] .v3-user{background:none!important}
#v3[data-k][data-k] #kSearch,#v3[data-k][data-k] #kSet,#v3[data-k][data-k] #kNew{${GL}}
#v3[data-k][data-k] #kNew{background:var(--c-gl7)!important}
#v3[data-k][data-k] #v3Menu,#v3[data-k][data-k] .kpill,#v3[data-k][data-k] #kChips button{${GL}}
#kMenu{background:var(--c-sg7)!important;-webkit-backdrop-filter:blur(34px) saturate(1.6);backdrop-filter:blur(34px) saturate(1.6);border:1px solid var(--c-gb7)}
#kMenu button:hover{background:var(--c-gl7)!important}
#v3[data-k][data-k] #v3Top{background:transparent!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
#v3[data-k][data-empty="0"][data-k] #v3Dock{background:none!important}
/* close sidebar button */
#cClose{background:none!important;border:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;color:var(--ktx)!important;position:absolute;top:14px;right:14px;z-index:6;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;cursor:pointer;padding:0;transition:transform .3s cubic-bezier(.22,1,.36,1)}
#cClose:active{transform:scale(.9)}
#cClose svg{width:22px;height:22px}
#v3[data-k][data-k] .v3-list{padding-top:72px!important}
/* split composer: plus | input | voice+send, each its own glass piece */
#v3[data-k][data-k] #v3Dock #v3Comp.v3-comp,#v3[data-k][data-k][data-empty] #v3Dock #v3Comp.v3-comp{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto auto!important;grid-template-rows:auto auto!important;align-items:end!important;column-gap:8px!important;overflow:visible!important;background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;border-radius:0!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
#v3[data-k][data-k] #v3Dock #v3Comp #atts{grid-column:1/-1!important;grid-row:1!important}
#v3[data-k][data-k] #v3Dock #v3Comp .v3-row{display:contents!important}
#v3[data-k][data-k] #v3Dock #v3Comp #v3Add,#v3[data-k][data-k] #v3Dock #v3Comp #v3Go,#v3[data-k][data-k] #v3Dock #v3Comp #v3Send{position:static!important;grid-row:2!important;width:52px!important;height:52px!important;margin:0!important;padding:0!important;border-radius:50%!important;display:grid!important;place-items:center;transform:none!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;transition:none!important;${GL}}
#v3[data-k][data-k] #v3Dock #v3Comp #v3Add{grid-column:1!important}
#v3[data-k][data-k] #v3Dock #v3Comp #v3In,#v3[data-k][data-k].mx #v3Dock #v3Comp #v3In,#v3[data-k][data-k].ms:not(.mx) #v3Dock #v3Comp #v3In{grid-column:2!important;grid-row:2!important;margin:0!important;min-height:52px!important;box-sizing:border-box!important;padding:14px 20px!important;border-radius:26px!important;width:100%!important;${GL}}
#v3[data-k][data-k] #v3Dock #v3Comp #v3Go{grid-column:3!important}
#v3[data-k][data-k] #v3Dock #v3Comp #v3Send{grid-column:4!important;background:var(--kbl)!important;color:#fff!important;border-color:transparent!important}
#v3[data-k][data-k]:not(.ms) #v3Dock #v3Comp #v3Send{display:none!important}
#v3[data-k][data-k].ms #v3Dock #v3Comp #v3Go{display:none!important}
#v3[data-k][data-k] #v3Dock #v3Comp #v3Go.send{background:var(--kbl)!important;color:#fff!important}
`;
var n=0,iv=setInterval(function(){
 var h=document.getElementById("v3host"),r=h&&h.shadowRoot,side=r&&r.getElementById("v3Side");
 if(!side||!r.getElementById("kNew")||!r.getElementById("v3Comp")){if(++n>300)clearInterval(iv);return}
 clearInterval(iv);
 var st=document.createElement("style");st.id="v507-sh";st.textContent=CSS;r.appendChild(st);
 var root=r.getElementById("v3"),b=document.createElement("button");b.id="cClose";b.type="button";b.setAttribute("aria-label","Close sidebar");
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/></svg>';
 b.onclick=function(){if(innerWidth<900){root.classList.remove("open");var sc=r.getElementById("v3Scrim");if(sc)sc.style.display="none";setTimeout(function(){if(sc)sc.style.display=""},400)}else{var c=r.getElementById("v3Col");if(c)c.click();else root.classList.add("col")}};
 side.appendChild(b);
},100);
})();
