/* XMM AI v675: shared chat-bubble pop-up (Think + voice) and the English-only voice check.
   window.XMM_V675 = { bubble(anchor,text,opts), hide(key), heard(text), nonEnglish(text) } */
(function(){
"use strict";
var d=document,open={};

/* ---------- bubble ---------- */
var X='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
function hide(key){var b=open[key];if(!b)return;delete open[key];clearTimeout(b.t);b.el.classList.remove("show");setTimeout(function(){if(b.el.parentNode)b.el.parentNode.removeChild(b.el)},260)}
function place(el,anchor,side){
 var r=anchor.getBoundingClientRect(),b=el.getBoundingClientRect(),vw=d.documentElement.clientWidth||innerWidth,vh=d.documentElement.clientHeight||innerHeight,g=12,m=8,x,y;
 if(side==="left"&&r.left-g-b.width<m)side="bottom";
 if(side==="top"&&r.top-g-b.height<m)side="bottom";
 if(side==="bottom"&&r.bottom+g+b.height>vh-m&&r.top-g-b.height>=m)side="top";
 if(side==="left"){x=r.left-g-b.width;y=r.top+r.height/2-b.height/2;y=Math.max(m,Math.min(vh-b.height-m,y));el.style.setProperty("--ay",(r.top+r.height/2-y)+"px")}
 else{x=r.left+r.width/2-b.width/2;x=Math.max(m,Math.min(vw-b.width-m,x));y=side==="top"?r.top-g-b.height:r.bottom+g;el.style.setProperty("--ax",Math.max(14,Math.min(b.width-14,r.left+r.width/2-x))+"px")}
 el.setAttribute("data-side",side);el.style.left=Math.round(x)+"px";el.style.top=Math.round(y)+"px"}
function bubble(anchor,text,o){
 o=o||{};var key=o.key||"b";if(!anchor||!anchor.getBoundingClientRect)return;
 if(open[key]){clearTimeout(open[key].t);if(open[key].el.parentNode)open[key].el.parentNode.removeChild(open[key].el);delete open[key]}
 var el=d.createElement("div");el.className="xb";el.setAttribute("role","status");
 var t=d.createElement("span");t.className="xt";t.textContent=text;
 var x=d.createElement("button");x.type="button";x.className="xx";x.setAttribute("aria-label","Close");x.innerHTML=X;
 el.appendChild(t);el.appendChild(x);d.body.appendChild(el);
 place(el,anchor,o.side||"top");
 var rec={el:el,t:0};open[key]=rec;
 x.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();hide(key)});
 requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add("show")})});
 if(o.ms)rec.t=setTimeout(function(){hide(key)},o.ms);
 return el}
addEventListener("resize",function(){for(var k in open)hide(k)});

/* ---------- English-only voice ---------- */
var STOP={
 en:"the and is are was to of in it that for you with this what how can i my your be have do not on at hello please they we he she an or if so but just me yes okay thanks tell about from there would could will".split(" "),
 es:"el los las del que una por con para pero como más está muy yo tú hola gracias qué cómo dónde cuándo quiero puedes necesito también estoy tengo ayuda dime buenos buenas".split(" "),
 fr:"le les des est une que pour pas dans sur avec je tu il nous vous ce qui bonjour merci très aussi mais comment pourquoi peux veux suis j'ai c'est salut s'il".split(" "),
 de:"der die das und ist nicht ich du er sie ein eine zu mit auf für den dem von auch wie was hallo danke bitte kannst möchte habe wir ihr aber noch".split(" "),
 it:"il gli di che è un una per non con sono come più ciao grazie puoi voglio ho anche ma questo quello dove quando buongiorno".split(" "),
 pt:"os as que em um uma para não com é como mais olá obrigado obrigada você preciso quero posso também mas estou tenho bom dia".split(" "),
 tr:"bir ve bu için ile ben sen çok değil ne merhaba teşekkür nasıl evet hayır var yok lütfen".split(" "),
 nl:"de het een en niet ik je dat van voor met zijn hallo bedankt kan wil heb ook maar hoe wat".split(" ")
};
var SETS={};Object.keys(STOP).forEach(function(k){var o={};STOP[k].forEach(function(w){o[w]=1});SETS[k]=o});
var GREET=/^(hola|gracias|bonjour|merci|salut|hallo|danke|ciao|grazie|obrigad[oa]|ol[aá]|merhaba|bedankt|buenos|buenas)\b/i;
function nonEnglish(t){
 t=String(t||"").trim();if(!t)return false;
 try{if(/(?!\p{Script=Latin})\p{L}/u.test(t))return true}catch(e){if(/[^\u0000-\u024F\u1E00-\u1EFF\u2000-\u2BFF\s]/.test(t))return true}
 var w=t.toLowerCase().replace(/[^\p{L}'’\s]/gu," ").split(/\s+/).filter(Boolean),e=0,best=0,bl="";
 if(!w.length)return false;
 w.forEach(function(x){if(SETS.en[x])e++});
 Object.keys(SETS).forEach(function(k){if(k==="en")return;var n=0;w.forEach(function(x){if(SETS[k][x])n++});if(n>best){best=n;bl=k}});
 var letters=(t.match(/\p{L}/gu)||[]).length,acc=(t.match(/[àáâãäåçèéêëìíîïñòóôõöùúûüýÿßışğœæ¿¡]/gi)||[]).length;
 if(best>=2&&best>e)return true;
 if(best>=1&&e===0&&w.length<=4&&(GREET.test(t)||acc>0))return true;
 if(letters>=8&&acc/letters>.12&&e<2)return true;
 return false}

function words(t){return String(t||"").trim().split(/\s+/).filter(Boolean)}
function engHits(t){var n=0;words(t.toLowerCase().replace(/[^\p{L}'’\s]/gu," ")).forEach(function(x){if(SETS.en[x])n++});return n}
/* auto-detected text is another language only if it is a real sentence (3+ words), clearly not English, and the English attempt is not English-looking */
function foreign(auto,en){if(words(auto).length<3&&!/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]{4,}/.test(auto))return false;if(!nonEnglish(auto))return false;var latin=!/(?!\p{Script=Latin})\p{L}/u.test(auto);if(latin&&engHits(en||"")>=2)return false;return true}
function sndBtn(){return d.getElementById("v6snd")}
function sndOn(){var v=d.getElementById("vsnd");return !v||/on/.test(v.textContent)}
function setSnd(on){var v=d.getElementById("vsnd");if(v&&sndOn()!==on)v.click()}
function heard(text){
 var fx=window.__xmmForeign;window.__xmmForeign=undefined;
 var isF=fx!==undefined?fx:(words(text).length>=3&&nonEnglish(text));
 if(isF){
  var wasOn=sndOn();setSnd(false);if(wasOn)window.__xmmAutoMuted=true;
  var b=sndBtn();if(b)bubble(b,"Sorry, I can only speak English. In other languages I reply in text!",{side:innerWidth<600?"bottom":"left",ms:5000,key:"voice"})}
 else if(window.__xmmAutoMuted){window.__xmmAutoMuted=false;setSnd(true);hide("voice")}}

window.XMM_V675={foreign:foreign,bubble:bubble,hide:hide,heard:heard,nonEnglish:nonEnglish};
})();
