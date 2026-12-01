/* XMM AI v508: make the glass actually read as glass (soft color backdrop, no hard edges) */
(function(){
var CSS=`
#v3[data-k][data-k]{background:radial-gradient(65% 42% at 12% 8%,rgba(96,116,255,.30),transparent 70%),radial-gradient(55% 40% at 92% 22%,rgba(64,176,255,.20),transparent 70%),radial-gradient(60% 45% at 80% 92%,rgba(190,96,255,.24),transparent 70%),radial-gradient(50% 35% at 10% 85%,rgba(255,120,170,.14),transparent 70%),var(--kbg)!important}
:host([data-th="light"]) #v3[data-k][data-k]{background:radial-gradient(65% 42% at 12% 8%,rgba(120,140,255,.28),transparent 70%),radial-gradient(55% 40% at 92% 22%,rgba(110,200,255,.26),transparent 70%),radial-gradient(60% 45% at 80% 92%,rgba(220,150,255,.28),transparent 70%),radial-gradient(50% 35% at 10% 85%,rgba(255,170,200,.22),transparent 70%),#f4f5fa!important}
#v3[data-k][data-k] #v3Ctr{background:transparent!important}
#v3[data-k][data-k] #v3Side{background:rgba(255,255,255,.05)!important;border:0!important;box-shadow:inset -1px 0 0 rgba(255,255,255,.08)!important;-webkit-backdrop-filter:blur(40px) saturate(1.8);backdrop-filter:blur(40px) saturate(1.8)}
:host([data-th="light"]) #v3[data-k][data-k] #v3Side{background:rgba(255,255,255,.35)!important;box-shadow:inset -1px 0 0 rgba(0,0,0,.06)!important}
#v3[data-k][data-k] .v3-ci{background:rgba(255,255,255,.07)!important;border:1px solid rgba(255,255,255,.10)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 6px 22px rgba(0,0,0,.18)!important}
:host([data-th="light"]) #v3[data-k][data-k] .v3-ci{background:rgba(255,255,255,.65)!important;border:1px solid rgba(255,255,255,.8)!important;box-shadow:0 6px 22px rgba(60,70,120,.10)!important}
#v3[data-k][data-k] #v3Menu,#v3[data-k][data-k] .kpill,#v3[data-k][data-k] #kChips button,#v3[data-k][data-k] #kSearch,#v3[data-k][data-k] #kSet,#v3[data-k][data-k] #kNew,#v3[data-k][data-k] #cClose,#v3[data-k][data-k] #v3Dock #v3Comp #v3Add,#v3[data-k][data-k] #v3Dock #v3Comp #v3Go,#v3[data-k][data-k] #v3Dock #v3Comp #v3In{box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 4px 16px rgba(0,0,0,.14)!important}
#v3[data-k][data-k] #v3Scrim{background:rgba(0,0,0,.18)!important;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
`;
var n=0,iv=setInterval(function(){
 var h=document.getElementById("v3host"),r=h&&h.shadowRoot;
 if(!r||!r.getElementById("v507-sh")){if(++n>400)clearInterval(iv);return}
 clearInterval(iv);var s=document.createElement("style");s.id="v508-sh";s.textContent=CSS;r.appendChild(s);
},100);
})();
