/* XMM AI v509: neutral glass (no colored gradients), fully-closing sidebar */
(function(){
var CSS=`
#v3[data-k][data-k] #v3Ctr{background:transparent!important}
#v3[data-k][data-k] #v3Side{background:rgba(255,255,255,.05)!important;border:0!important;box-shadow:inset -1px 0 0 rgba(255,255,255,.08)!important;-webkit-backdrop-filter:blur(40px) saturate(1.8);backdrop-filter:blur(40px) saturate(1.8)}
:host([data-th="light"]) #v3[data-k][data-k] #v3Side{background:rgba(255,255,255,.35)!important;box-shadow:inset -1px 0 0 rgba(0,0,0,.06)!important}
#v3[data-k][data-k] .v3-ci{background:rgba(255,255,255,.07)!important;border:1px solid rgba(255,255,255,.10)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 6px 22px rgba(0,0,0,.18)!important}
:host([data-th="light"]) #v3[data-k][data-k] .v3-ci{background:rgba(255,255,255,.65)!important;border:1px solid rgba(255,255,255,.8)!important;box-shadow:0 6px 22px rgba(60,70,120,.10)!important}
#v3[data-k][data-k] #v3Menu,#v3[data-k][data-k] .kpill,#v3[data-k][data-k] #kChips button,#v3[data-k][data-k] #kSearch,#v3[data-k][data-k] #kSet,#v3[data-k][data-k] #kNew,#v3[data-k][data-k] #cClose,#v3[data-k][data-k] #v3Dock #v3Comp #v3Add,#v3[data-k][data-k] #v3Dock #v3Comp #v3Go,#v3[data-k][data-k] #v3Dock #v3Comp #v3In{box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 4px 16px rgba(0,0,0,.14)!important}
#v3[data-k][data-k] #v3Scrim{background:rgba(0,0,0,.18)!important;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
@media(max-width:899px){#v3[data-k]:not(.open) #v3Side{transform:translateX(-110%)!important;visibility:hidden!important;box-shadow:none!important;transition:transform .24s ease,visibility 0s .24s!important}#v3[data-k]:not(.open) #v3Ctr{transform:none!important}#v3[data-k]:not(.open) #v3Scrim{display:none!important}}
`;
var n=0,iv=setInterval(function(){
 var h=document.getElementById("v3host"),r=h&&h.shadowRoot;
 if(!r||!r.getElementById("v507-sh")){if(++n>400)clearInterval(iv);return}
 clearInterval(iv);var s=document.createElement("style");s.id="v508-sh";s.textContent=CSS;r.appendChild(s);
},100);
})();
