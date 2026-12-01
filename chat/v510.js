/* XMM AI v510: floating separate composer buttons (plus | input | send/voice), small blur + transparency */
(function(){
var CSS=`
:host{--g10:rgba(255,255,255,.07);--b10:rgba(255,255,255,.14)}
:host([data-th="light"]){--g10:rgba(255,255,255,.5);--b10:rgba(0,0,0,.08)}
#v3[data-k][data-k] #v3Dock #v3Comp.v3-comp,#v3[data-k][data-k][data-empty] #v3Dock #v3Comp.v3-comp{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto!important;grid-template-rows:auto auto!important;align-items:end!important;column-gap:10px!important;overflow:visible!important;background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;border-radius:0!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
#v3[data-k][data-k] #v3Dock #v3Comp #atts{grid-column:1/-1!important;grid-row:1!important}
#v3[data-k][data-k] #v3Dock #v3Comp .v3-row{display:contents!important}
#v3[data-k][data-k] #v3Dock #v3Comp #v3Add,#v3[data-k][data-k] #v3Dock #v3Comp #v3Go,#v3[data-k][data-k] #v3Dock #v3Comp #v3Send{position:static!important;grid-row:2!important;width:52px!important;height:52px!important;margin:0!important;padding:0!important;border-radius:50%!important;display:grid!important;place-items:center;transform:none!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;transition:none!important;background:var(--g10)!important;border:1px solid var(--b10)!important;-webkit-backdrop-filter:blur(8px)!important;backdrop-filter:blur(8px)!important;box-shadow:0 4px 16px rgba(0,0,0,.12)!important;color:var(--ktx)!important}
#v3[data-k][data-k] #v3Dock #v3Comp #v3Add{grid-column:1!important}
#v3[data-k][data-k] #v3Dock #v3Comp #v3In,#v3[data-k][data-k].mx #v3Dock #v3Comp #v3In,#v3[data-k][data-k].ms:not(.mx) #v3Dock #v3Comp #v3In{grid-column:2!important;grid-row:2!important;margin:0!important;min-height:52px!important;box-sizing:border-box!important;padding:14px 20px!important;border-radius:26px!important;width:100%!important;background:var(--g10)!important;border:1px solid var(--b10)!important;-webkit-backdrop-filter:blur(8px)!important;backdrop-filter:blur(8px)!important;box-shadow:0 4px 16px rgba(0,0,0,.12)!important;color:var(--ktx)!important}
#v3[data-k][data-k] #v3Dock #v3Comp #v3Go,#v3[data-k][data-k] #v3Dock #v3Comp #v3Send{grid-column:3!important}
#v3[data-k][data-k]:not(.ms) #v3Dock #v3Comp #v3Send{display:none!important}
#v3[data-k][data-k].ms #v3Dock #v3Comp #v3Go{display:none!important}
#v3[data-k][data-k] #v3Dock #v3Comp #v3Send{background:var(--kbl)!important;color:#fff!important}
#v3[data-k][data-k] #v3Dock{background:none!important}
`;
var n=0,iv=setInterval(function(){
 var h=document.getElementById("v3host"),r=h&&h.shadowRoot;
 if(!r||!r.getElementById("v3Comp")){if(++n>400)clearInterval(iv);return}
 clearInterval(iv);var s=document.createElement("style");s.id="v510-sh";s.textContent=CSS;r.appendChild(s);
},100);
})();
