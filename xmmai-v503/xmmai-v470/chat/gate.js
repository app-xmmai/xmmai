(function(){try{
// no zoom anywhere
["gesturestart","gesturechange","gestureend"].forEach(function(t){document.addEventListener(t,function(e){e.preventDefault()},{passive:false})});
document.addEventListener("touchmove",function(e){if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false});
document.addEventListener("wheel",function(e){if(e.ctrlKey)e.preventDefault()},{passive:false});
document.addEventListener("keydown",function(e){if((e.ctrlKey||e.metaKey)&&/^[-=+0]$/.test(e.key))e.preventDefault()});
var lt=0;document.addEventListener("touchend",function(e){var n=Date.now();if(n-lt<300)e.preventDefault();lt=n},{passive:false});
// gate only when not signed in
var nm="";try{nm=String(JSON.parse(localStorage.getItem("xmm.name")||'""')||"").trim()}catch(e){}
if(nm&&!/[?&]login=1/.test(location.search))return;
var R=document.documentElement;R.classList.add("xg-on");
function build(){
var g=document.createElement("div");g.id="xg";
g.innerHTML='<div class="s s1"><img src="icon.svg?v=470" alt=""></div><div class="s s2"><div class="sp"></div></div><div class="s s3"><img src="icon.svg?v=470" alt=""><h1>XMM AI</h1><button class="mk" type="button">Make account</button></div><div class="bd"></div><form class="dl" autocomplete="off"><h2>Sign</h2><input id="xgU" placeholder="Username" maxlength="24" autocapitalize="off" spellcheck="false" enterkeyhint="next"><input id="xgP" type="password" placeholder="Password" maxlength="64" enterkeyhint="go"><button class="sg" type="submit" disabled>Sign</button></form>';
document.body.appendChild(g);
var u=g.querySelector("#xgU"),p=g.querySelector("#xgP"),b=g.querySelector(".sg"),f=g.querySelector("form");
function chk(){b.disabled=!(u.value.trim()&&p.value.length>=1)}u.oninput=p.oninput=chk;
setTimeout(function(){g.classList.add("st2")},2000);
setTimeout(function(){g.classList.remove("st2");g.classList.add("st3")},3000);
g.querySelector(".mk").onclick=function(){g.classList.add("dlg");setTimeout(function(){u.focus()},350)};
g.querySelector(".bd").onclick=function(){g.classList.remove("dlg");u.blur();p.blur()};
f.onsubmit=function(e){e.preventDefault();var v=u.value.trim();if(!v||!p.value){f.classList.remove("sh");void f.offsetWidth;f.classList.add("sh");return}
 function fin(h){try{localStorage.setItem("xmm.name",JSON.stringify(v.slice(0,40)));localStorage.setItem("xmm.terms",JSON.stringify(Date.now()));localStorage.setItem("xmm.welcomed","1");if(h)localStorage.setItem("xmm.pw",h)}catch(x){}
  g.classList.remove("dlg");g.classList.add("done");setTimeout(function(){location.replace(location.pathname)},450)}
 try{crypto.subtle.digest("SHA-256",new TextEncoder().encode(v+":"+p.value)).then(function(d){fin(Array.from(new Uint8Array(d)).map(function(x){return x.toString(16).padStart(2,"0")}).join(""))},function(){fin("")})}catch(x){fin("")}};
}
if(document.body)build();else document.addEventListener("DOMContentLoaded",build);
}catch(e){}})();
