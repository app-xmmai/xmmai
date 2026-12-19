/* xmmgpt v815: new-chat screen layer on top of the old main UI.
   Reads/uses the old UI only through its public pieces: #log (.home), #ta, #go, #sbtn, XMM_T.voiceOn(), [data-donate].
   It never edits the sidebar or voice mode. */
(function(){"use strict";
var d=document,w=window;

/* Where the pills go. Change them here. */
var LINKS={app:"/downloads/xmmai.apk",desktop:"/downloads/XMM-AI-Setup.exe"};

var root,inp,go,bk,shown=false;

var ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
var BARS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
var PLUS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
var WAVE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/></svg>';

function build(){
 if(d.getElementById("x815")||!d.body)return;
 root=d.createElement("div");root.id="x815";root.hidden=true;
 root.setAttribute("role","region");root.setAttribute("aria-label","New chat");
 root.innerHTML=
  '<svg class="bk" aria-hidden="true" focusable="false"></svg>'+
  '<button type="button" class="cn l" id="x815m" aria-label="Open sidebar" title="Open sidebar">'+BARS+'</button>'+
  '<div class="st">'+
   '<div class="ic" aria-hidden="true"><i></i></div>'+
   '<h1>Built for the future. Available today.</h1>'+
   '<div class="fm"><button type="button" class="ib" id="x815u" aria-label="Upload a file" title="Upload a file">'+PLUS+'</button>'+
   '<input id="x815in" type="text" placeholder="Try xmmgpt" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="send" aria-label="Message xmmgpt">'+
   '<button type="button" class="ib" id="x815v" aria-label="Voice mode" title="Voice mode">'+WAVE+'</button>'+
   '<button type="button" class="sd" id="x815s" aria-label="Send" title="Send">'+ARROW+'</button></div>'+
   '<div class="sg" id="x815g" role="list" aria-label="Suggestions"></div>'+
  '</div>';
 d.body.appendChild(root);
 bk=root.querySelector(".bk");inp=d.getElementById("x815in");

 /* send: hand the text to the real input and press the real send button */
 function send(txt){
  var v=(typeof txt==="string"?txt:(inp.value||"")).trim();if(!v)return;
  var ta=d.getElementById("ta"),g=d.getElementById("go");if(!ta||!g)return;
  var set=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value");
  if(set&&set.set)set.set.call(ta,v);else ta.value=v;
  ta.dispatchEvent(new Event("input",{bubbles:true}));
  inp.value="";inp.blur();
  g.click();
  setTimeout(sync,60);
 }
 d.getElementById("x815s").addEventListener("click",function(){send()});
 inp.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();send()}});

 /* suggestions: tap one to send it */
 var SUG=["Build me a website","Explain something simply","Plan my day","Write a Python script","Help me study"];
 var gx=d.getElementById("x815g");
 SUG.forEach(function(t){var b=d.createElement("button");b.type="button";b.className="sc";b.setAttribute("role","listitem");b.textContent=t;b.addEventListener("click",function(){send(t)});gx.appendChild(b)});

 /* upload: use the real + button of the old input (same file picker, same attachments) */
 d.getElementById("x815u").addEventListener("click",function(){var b=d.getElementById("plus");if(b)b.click()});

 /* corner buttons: use the old UI's own controls */
 d.getElementById("x815m").addEventListener("click",function(){var b=d.getElementById("sbtn");if(b)b.click()});
 d.getElementById("x815v").addEventListener("click",function(){
  try{if(w.XMM_T&&w.XMM_T.voiceOn){w.XMM_T.voiceOn();return}}catch(_){}
  var b=d.querySelector(".k79v");if(b)b.click();
 });

 draw();
}

/* faint perspective grid + rays, top and bottom (like the reference) */
function draw(){
 if(!bk)return;
 var W=root.clientWidth||w.innerWidth,H=root.clientHeight||w.innerHeight;
 var cx=W/2,blk=Math.max(70,Math.min(H*.2,150)),step=124,out=[];
 var ns='http://www.w3.org/2000/svg';
 function ln(x1,y1,x2,y2,c,o){out.push('<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" stroke="'+c+'" stroke-opacity="'+o+'"/>')}
 var n=Math.ceil(W/step)+4,start=-Math.ceil(n/2);
 /* rays: from the edge toward the centre line, fading as they go in */
 for(var i=start;i<=-start;i++){
  var x=cx-39+i*step,dx=x-cx,x2=cx+dx*.6;
  ln(x,0,x2,blk,"url(#x815gt)",1);
  ln(x,H,x2,H-blk,"url(#x815gb)",1);
 }
 /* horizontal lines */
 [27,52,75].forEach(function(y){if(y<blk+10)ln(0,y,W,y,"#2a2a2a",.55)});
 [85,60,40,8].forEach(function(o){if(o<blk+10)ln(0,H-o,W,H-o,"#2a2a2a",.55)});
 bk.setAttribute("viewBox","0 0 "+W+" "+H);
 bk.setAttribute("preserveAspectRatio","none");
 bk.innerHTML=
  '<defs>'+
  '<linearGradient id="x815gt" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="'+blk+'"><stop offset="0" stop-color="#2c2c2c"/><stop offset="1" stop-color="#2c2c2c" stop-opacity="0"/></linearGradient>'+
  '<linearGradient id="x815gb" gradientUnits="userSpaceOnUse" x1="0" y1="'+H+'" x2="0" y2="'+(H-blk)+'"><stop offset="0" stop-color="#2c2c2c"/><stop offset="1" stop-color="#2c2c2c" stop-opacity="0"/></linearGradient>'+
  '</defs><g fill="none" stroke-width="1">'+out.join("")+'</g>';
}

/* show only on the empty new-chat screen */
function sync(){
 if(!root)return;
 var log=d.getElementById("log");
 var on=!!log&&(!!log.querySelector(".home")||log.childElementCount===0);
 if(on===shown)return;
 shown=on;root.hidden=!on;
 d.body.classList.toggle("x815on",on);
 if(on){fit();draw();try{if(w.matchMedia&&w.matchMedia("(hover:hover) and (pointer:fine)").matches&&!d.body.classList.contains("so"))inp.focus({preventScroll:true})}catch(_){}}
}

/* keep the layer exactly on the visible screen (keyboard open = shorter), so the input is never cut */
function fit(){
 if(!root)return;var v=w.visualViewport;
 if(v){root.style.top=Math.max(0,v.offsetTop)+"px";root.style.height=Math.round(v.height)+"px"}
 else{root.style.top="0px";root.style.height=w.innerHeight+"px"}
}
function init(){
 build();fit();sync();
 if(w.visualViewport){w.visualViewport.addEventListener("resize",fit);w.visualViewport.addEventListener("scroll",fit)}
 w.addEventListener("resize",fit);
 d.addEventListener("focusin",function(){setTimeout(fit,50);setTimeout(fit,300)});
 d.addEventListener("focusout",function(){setTimeout(fit,50);setTimeout(fit,300)});
 var log=d.getElementById("log");
 if(log)new MutationObserver(sync).observe(log,{childList:true});
 setInterval(sync,800);
 var t;w.addEventListener("resize",function(){clearTimeout(t);t=setTimeout(function(){if(shown)draw()},120)});
 w.addEventListener("orientationchange",function(){setTimeout(function(){if(shown)draw()},200)});
}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",init);else init();
})();
