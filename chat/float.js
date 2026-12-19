/* v1154: floating glass bottom navigation for phones (Chats, Search, Code, Account) with a sliding, wrapping highlight. */
(function(){"use strict";
var d=document,b=d.body;if(!b||d.getElementById("xnav"))return;
var ph=function(){return matchMedia("(max-width:760px)").matches};
var S='<svg viewBox="0 0 24 24" aria-hidden="true">';
var IC={nw:S+'<path d="M12 5v14M5 12h14"/></svg>',chat:S+'<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/></svg>',
 search:S+'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
 code:S+'<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/></svg>'};
var nav=d.createElement("nav");nav.id="xnav";nav.setAttribute("aria-label","Main");
nav.innerHTML='<i class="xn-hl" aria-hidden="true"></i>'+
 '<button type="button" class="xn" data-k="chat" aria-label="Chats">'+IC.chat+'<span>Chats</span></button>'+
 '<button type="button" class="xn" data-k="search" data-a="search" aria-label="Search">'+IC.search+'<span>Search</span></button>'+
 '<button type="button" class="xn" data-k="new" aria-label="New chat">'+IC.nw+'<span>New</span></button>'+
 '<button type="button" class="xn" data-k="code" data-a="codemode" aria-label="Code">'+IC.code+'<span>Code</span></button>'+
 '<button type="button" class="xn" data-k="user" data-a="user" aria-label="Account"><i class="av">A</i><span>Account</span></button>';
b.appendChild(nav);
var hl=nav.querySelector(".xn-hl"),on="",last="chat",tm=0,raf=0;
function fire(a){var x=d.createElement("button");x.setAttribute("data-a",a);x.style.display="none";b.appendChild(x);x.click();x.remove()}
function codeOpen(){var o=d.getElementById("codetab");return b.classList.contains("xcode")&&o&&!o.hidden}
function hid(id){var e=d.getElementById(id);return !e||e.hidden}
function key(){if(codeOpen())return"code";if(!hid("modal")&&last==="search")return"search";if(!hid("pop")&&last==="user")return"user";return(d.querySelector("#view .col.home")&&!b.classList.contains("ios-grid"))?"new":"chat"}
function place(k,snap){var btn=nav.querySelector('[data-k="'+k+'"]');if(!btn||!ph())return;
 var nr=nav.getBoundingClientRect(),r=btn.getBoundingClientRect();if(!nr.width)return;
 hl.style.setProperty("--x",(r.left-nr.left-1)+"px");hl.style.setProperty("--w",r.width+"px");
 [].forEach.call(nav.querySelectorAll(".xn"),function(n){n.classList.toggle("on",n===btn)});on=k}
function sync(){raf=0;
 try{var a=d.querySelector("#side .pfp .av")||d.querySelector("#pill .av"),m=nav.querySelector(".av");if(a&&m&&m.textContent!==a.textContent)m.textContent=a.textContent}catch(e){}
 if(!ph())return;var k=key();if(k!==on||!hl.style.getPropertyValue("--w"))place(k,!on);}
function q(){if(!raf)raf=requestAnimationFrame(sync)}
nav.addEventListener("pointerdown",function(e){var x=e.target.closest(".xn");if(!x)return;last=x.getAttribute("data-k");
 if(last==="chat"||last==="code"){place(last)}else place(last)},true);
nav.addEventListener("click",function(e){var x=e.target.closest(".xn");if(!x)return;var k=x.getAttribute("data-k");if(k!=="chat"&&k!=="new")return;
 if(codeOpen()){window.XMM_CODE&&XMM_CODE.close();if(k==="chat"){q();return}}
 if(k==="new")fire("new");
 else{var bb=d.querySelector("#top #burger");if(b.classList.contains("ios-grid")||!bb)fire("new");else bb.click()}
 setTimeout(q,60)});
/* leaving code: any chat-side tap */
["modal","pop"].forEach(function(id){var e=d.getElementById(id);if(e)new MutationObserver(q).observe(e,{attributes:true,attributeFilter:["hidden"]})});
new MutationObserver(q).observe(b,{attributes:true,attributeFilter:["class"]});
addEventListener("xmm:view",q);addEventListener("resize",function(){on="";q()});addEventListener("orientationchange",function(){on="";setTimeout(q,200)});
setInterval(q,1200);setTimeout(q,0);setTimeout(q,500);
})();
