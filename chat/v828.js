/* xmmgpt v828: layer over v825. Welcome/login block, round top buttons + title, attachment tiles, hold-to-speak, reply action row.
   Only touches the old app through public pieces: #plus, #fi, #ta, #go, #snew, #log .u/.a, #x815in/#x815s/#x815u/#x815v. */
(function(){"use strict";
var d=document,w=window;
function $(i){return d.getElementById(i)}
function el(t,c,h){var e=d.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function mob(){return w.matchMedia("(max-width:899px)").matches}
var S='fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
var I={
 mute:'<svg viewBox="0 0 24 24" '+S+'><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>',
 sound:'<svg viewBox="0 0 24 24" '+S+'><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/></svg>',
 add:'<svg viewBox="0 0 24 24" '+S+'><circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/></svg>',
 cam:'<svg viewBox="0 0 24 24" '+S+'><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
 img:'<svg viewBox="0 0 24 24" '+S+'><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9.5" r="1.5"/><path d="M5 17l5-5 4 4 2-2 3 3"/></svg>',
 doc:'<svg viewBox="0 0 24 24" '+S+'><path d="M8 12.5l6.5-6.5a3 3 0 014.2 4.2l-8 8a5 5 0 01-7-7l7-7"/></svg>',
 copy:'<svg viewBox="0 0 24 24" '+S+'><rect x="8" y="8" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A1.5 1.5 0 016.5 5H15"/></svg>',
 up:'<svg viewBox="0 0 24 24" '+S+'><path d="M8 11v8H5v-8zM8 11l3.5-6.5c1.3 0 2 1 1.7 2.3L12.6 9H18a1.7 1.7 0 011.7 2l-1.1 6.2A2 2 0 0116.6 19H8"/></svg>',
 down:'<svg viewBox="0 0 24 24" '+S+'><path d="M8 13V5H5v8zM8 13l3.5 6.5c1.3 0 2-1 1.7-2.3L12.6 15H18a1.7 1.7 0 001.7-2l-1.1-6.2A2 2 0 0016.6 5H8"/></svg>',
 spk:'<svg viewBox="0 0 24 24" '+S+'><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/><path d="M15.5 9a4 4 0 010 6"/></svg>',
 share:'<svg viewBox="0 0 24 24" '+S+'><path d="M14 4l6 5.5-6 5.5v-3.2c-4.5 0-7 1.4-9 5 .5-5.2 3.2-8.6 9-9.1z"/></svg>',
 redo:'<svg viewBox="0 0 24 24" '+S+'><path d="M19 8a8 8 0 10.8 6M19 4v4h-4"/></svg>'
};

/* ---------- welcome block on the login screen ---------- */
function welcome(){
 var f=d.querySelector("#xl.xc .xk-form");if(!f||f.querySelector(".x827w"))return;
 var b=el("div","x827w",'<img src="/chat/icon-512.png?v=1151" alt=""><h1>Welcome to<br>XMM AI</h1>'+
  '<b>Official Free App</b><p>Experience the latest XMM AI models with cross-device history sync.</p>'+
  '<b>XMM AI can make mistakes</b><p>Content is AI-generated. For professional fields like medicine, law, and finance, it does not represent expert advice. Please use discretion.</p>');
 f.insertBefore(b,f.firstChild)}
function social(){
 var hb=d.querySelector("#xl.xc .xk-hb"),gg=d.querySelector("#xl.xc .xk-gg");if(!hb||!gg)return;
 if(hb.parentNode&&hb.parentNode.classList.contains("x827so"))return;
 var row=el("div","x827so","");gg.parentNode.insertBefore(row,hb);row.appendChild(hb);row.appendChild(gg);
 var a=hb.querySelector("span"),c=gg.querySelector("span");if(a)a.textContent="GitHub";if(c)c.textContent="Google"}

/* ---------- top right buttons + centered title ---------- */
var muted=false;
function topbar(){
 if(!$("x827r")){
  var r=el("div","","");r.id="x827r";
  var m=el("button","",I.sound);m.type="button";m.setAttribute("aria-label","Read aloud");
  m.onclick=function(){muted=!muted;m.innerHTML=muted?I.mute:I.sound;try{if(muted)speechSynthesis.cancel()}catch(e){}w.XMM827={muted:muted}};
  var n=el("button","",I.add);n.type="button";n.setAttribute("aria-label","New chat");
  n.onclick=function(){var s=$("snew");if(s)s.click()};
  r.appendChild(m);r.appendChild(n);d.body.appendChild(r);
  var t=el("div","","");t.id="x827t";d.body.appendChild(t)}
 var u=d.querySelector("#log .u"),t2=$("x827t");
 d.body.classList.toggle("x827chat",!!u);
 if(t2){var tx=u?(u.textContent||"").trim().replace(/\s+/g," ").slice(0,40):"";if(t2.textContent!==tx)t2.textContent=tx}}

/* ---------- attachment tiles ---------- */
var fiAccept=null;
function tiles(){
 if($("x827a"))return;
 var bk=el("div","","");bk.id="x827ab";var a=el("div","","");a.id="x827a";
 a.innerHTML='<button type="button" data-k="cam">'+I.cam+'Camera</button><button type="button" data-k="img">'+I.img+'Photo</button><button type="button" data-k="doc">'+I.doc+'Document</button>';
 d.body.appendChild(bk);d.body.appendChild(a);
 function close(){a.classList.remove("on");bk.classList.remove("on")}
 bk.onclick=close;
 a.onclick=function(e){var b=e.target.closest("button");if(!b)return;var fi=$("fi");close();if(!fi)return;
  if(fiAccept===null)fiAccept=fi.getAttribute("accept")||"";
  fi.removeAttribute("capture");
  if(b.dataset.k==="cam"){fi.setAttribute("accept","image/*");fi.setAttribute("capture","environment")}
  else if(b.dataset.k==="img")fi.setAttribute("accept","image/*");
  else fi.setAttribute("accept",fiAccept);
  fi.click()};
 w.addEventListener("click",function(e){
  if(!mob())return;var p=e.target.closest&&e.target.closest("#plus,#x815u");if(!p)return;
  e.stopImmediatePropagation();e.preventDefault();a.classList.add("on");bk.classList.add("on")},true)}

/* ---------- hold to speak ---------- */
var rec=null,hold=null,ov=null,startY=0,cancel=false,txt="";
function setInput(v){var a=$("x815in"),b=$("ta");[a,b].forEach(function(x){if(x&&x.offsetParent!==null){x.value=v;x.dispatchEvent(new Event("input",{bubbles:true}))}})}
function sendNow(){var a=$("x815s"),b=$("go");var x=(a&&a.offsetParent!==null)?a:b;if(x)x.click()}
function inp(){var a=$("x815in"),b=$("ta");return(a&&a.offsetParent!==null)?a:(b&&b.offsetParent!==null?b:null)}
function place(){if(!hold)return;var i=inp();if(!i){hold.classList.remove("on");d.body.classList.remove("x827hm");return}
 var c=i.closest(".fm")||i.closest("#in")||i.parentNode,r=c.getBoundingClientRect();
 hold.style.left=(r.left+10)+"px";hold.style.width=(r.width-20)+"px";hold.style.top=(r.top+8)+"px"}
function holdUi(){
 if($("x827h"))return;
 hold=el("div","","Hold to speak");hold.id="x827h";
 ov=el("div","",'<span>Release to send, slide up to cancel</span><i></i>');ov.id="x827v";
 d.body.appendChild(hold);d.body.appendChild(ov);
 var SR=w.SpeechRecognition||w.webkitSpeechRecognition;
 function start(e){
  if(!SR){hold.textContent="Voice input not supported here";return}
  startY=e.clientY;cancel=false;txt="";ov.classList.add("on");ov.classList.remove("cx");ov.firstChild.textContent="Release to send, slide up to cancel";
  try{rec=new SR();rec.lang=(navigator.language||"en-US");rec.interimResults=true;rec.continuous=true;
   rec.onresult=function(ev){var s="";for(var i=0;i<ev.results.length;i++)s+=ev.results[i][0].transcript;txt=s};
   rec.onend=function(){fin()};rec.start()}catch(x){}
  try{hold.setPointerCapture(e.pointerId)}catch(x){}}
 function move(e){if(!rec)return;cancel=(startY-e.clientY)>70;ov.classList.toggle("cx",cancel);ov.firstChild.textContent=cancel?"Release to cancel":"Release to send, slide up to cancel"}
 var ending=false;
 function end(){if(!rec||ending)return;ending=true;ov.classList.remove("cx");ov.firstChild.textContent=cancel?"Release to cancel":"Recognizing…";try{rec.stop()}catch(x){fin()}}
 function fin(){ending=false;var r=rec;rec=null;if(!r)return;
  setTimeout(function(){ov.classList.remove("on");if(!cancel&&txt.trim()){setInput(txt.trim());setTimeout(sendNow,60)}},cancel?0:250)}
 hold.addEventListener("pointerdown",start);hold.addEventListener("pointermove",move);
 hold.addEventListener("pointerup",end);hold.addEventListener("pointercancel",end)}
var KB='<svg viewBox="0 0 24 24" '+S+'><rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/></svg>';
function bindMic(){
 ["x815v","k79v"].forEach(function(id){
  var b=$(id);if(!b||b.dataset.x827)return;b.dataset.x827="1";b.dataset.wav=b.innerHTML;
  b.addEventListener("click",function(e){
   if(!mob())return;var i=inp();
   if(id==="k79v"&&i&&i.value.trim())return;
   e.stopImmediatePropagation();e.preventDefault();holdUi();
   var on=!hold.classList.contains("on");hold.classList.toggle("on",on);d.body.classList.toggle("x827hm",on);place();
   d.querySelectorAll("#x815v,#k79v").forEach(function(x){if(x.dataset.wav)x.innerHTML=on?KB:x.dataset.wav})},true)})}
d.addEventListener("input",function(e){var f=d.querySelector("#x815 .fm");if(f&&e.target&&e.target.id==="x815in")f.classList.toggle("has",!!e.target.value.trim())},true);
w.addEventListener("resize",place);

/* ---------- reply action row ---------- */
function actions(){
 d.querySelectorAll("#log .a").forEach(function(m){
  if(m.dataset.x827||m.querySelector(".x827ac"))return;
  var body=m.querySelector(".body");if(!body||!(body.textContent||"").trim())return;
  if(m.nextElementSibling===null&&d.querySelector("#log .a.typing,#log .a.busy"))return;
  m.dataset.x827="1";
  var row=el("div","x827ac",'<button data-a="copy" aria-label="Copy">'+I.copy+'</button><button data-a="up" aria-label="Good">'+I.up+'</button><button data-a="down" aria-label="Bad">'+I.down+'</button><button data-a="spk" aria-label="Read aloud">'+I.spk+'</button><button data-a="share" aria-label="Share">'+I.share+'</button><span class="sp"></span><button data-a="redo" aria-label="Regenerate">'+I.redo+'</button>');
  row.onclick=function(e){var b=e.target.closest("button");if(!b)return;var k=b.dataset.a,t=(body.innerText||body.textContent||"").trim();
   if(k==="copy"){try{navigator.clipboard.writeText(t)}catch(x){}}
   else if(k==="up"||k==="down"){var o=row.querySelector('[data-a="'+(k==="up"?"down":"up")+'"]');if(o)o.classList.remove("on");b.classList.toggle("on")}
   else if(k==="spk"){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);speechSynthesis.speak(u)}catch(x){}}
   else if(k==="share"){if(navigator.share)navigator.share({text:t}).catch(function(){});else{try{navigator.clipboard.writeText(t)}catch(x){}}}
   else if(k==="redo"){var us=d.querySelectorAll("#log .u"),l=us[us.length-1];if(l){var q=(l.innerText||l.textContent||"").trim(),ta=$("ta"),go=$("go");if(ta&&go){ta.value=q;ta.dispatchEvent(new Event("input",{bubbles:true}));go.click()}}}};
  m.appendChild(row)})}

/* ---------- placeholder text ---------- */
var phObs=new WeakSet();
function ph(){["x815in"].forEach(function(i){var e=$(i);if(e&&!phObs.has(e)){phObs.add(e);new MutationObserver(function(){if(e.placeholder!=="Type a message or hold to speak")e.placeholder="Type a message or hold to speak"}).observe(e,{attributes:true,attributeFilter:["placeholder"]})}});
var a=$("x815in"),b=$("ta"),t="Type a message or hold to speak";
 if(a&&a.placeholder!==t)a.placeholder=t}

function pillText(){d.querySelectorAll(".x825pl button").forEach(function(b){b.childNodes.forEach(function(n){if(n.nodeType===3&&/DeepThink/.test(n.nodeValue))n.nodeValue=n.nodeValue.replace("DeepThink","Think")});b.querySelectorAll("span").forEach(function(n){if(n.textContent==="DeepThink")n.textContent="Think"})})}
function tick(){try{pillText();social();place();welcome();topbar();tiles();bindMic();actions();ph()}catch(e){console.error("v828",e)}}
function boot(){d.body.classList.add("x827on");tick();setInterval(tick,600)}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",boot);else boot();
})();
