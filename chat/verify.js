/* XMM verify screen: galaxy background, clean icon, Turnstile check, auto-advancing tips */
(function(){
 try{if(sessionStorage.getItem("xmm.verified")){location.reload()} }catch(e){}
 var css=document.createElement("style");
 css.textContent=`
 #xv{position:fixed;inset:0;z-index:2147483600;background:#05060d;color:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;display:flex;flex-direction:column;overflow:hidden}#xv.out{opacity:0;transform:scale(1.04);pointer-events:none}#xv canvas#xvg{position:absolute;inset:0;z-index:0}#xv .wrap{position:relative;z-index:1;display:flex;width:100%;height:100%}@media(min-width:761px){#xv .wrap{flex-direction:row}}#xv .vc{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:26px;width:100%}@media(min-width:761px){#xv .vc{width:44%;padding:40px}}#xv .tc{width:100%;padding:20px}@media(min-width:761px){#xv .tc{width:56%;padding:30px 26px;border-left:1px solid rgba(255,255,255,.08)}}#xv .o{position:relative;width:96px;height:96px;margin:0 auto 14px}#xv .o img{width:100%;height:100%;object-fit:cover;display:block;border-radius:14px}#xv .o svg{position:absolute;inset:0;width:100%;height:100%;stroke:#fff;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}#xv .o svg path.k{stroke-dasharray:30;stroke-dashoffset:30;transition:stroke-dashoffset .5s .1s}#xv.ok .o svg path.k{stroke-dashoffset:0}#xv h1{margin:0 0 8px;font-size:21px;font-weight:600}#xv p{margin:0 0 14px;font-size:14px;color:rgba(255,255,255,.62);min-height:20px}#xv .b{height:4px;width:220px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden;margin:0 auto 14px}#xv .b bb{display:block;height:100%;width:0;background:linear-gradient(90deg,#7aa7ff,#c58bff,#5ef2d0);transition:width .45s ease}#xv button{display:none;margin-top:6px;padding:11px 24px;border:0;border-radius:12px;background:#fff;color:#000;font:inherit;font-weight:600;cursor:pointer}#xv.bad button{display:inline-block}#xv .tc h2{margin:0 0 14px;font-size:19px;font-weight:700;color:#fff}#xv .tips{display:flex;flex-direction:column;gap:12px}#xv .tip{padding:16px 18px;border-radius:16px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:#e8ecff;font-size:15px;line-height:1.5;cursor:pointer;transition:transform .2s,border-color .2s,background .2s;display:flex;align-items:center;gap:12px;overflow:hidden}#xv .tip img{width:44px;height:44px;border-radius:10px;object-fit:cover;flex-shrink:0}#xv .tip .t{flex:1}#xv .tip:hover{transform:translateY(-2px);background:rgba(255,255,255,.1);border-color:rgba(150,165,255,.4)}@keyframes xvs{to{transform:rotate(360deg)}}@keyframes tipfade{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
 `;
 document.head.appendChild(css);
 var o=document.createElement("div");o.id="xv";
 o.innerHTML='<canvas id="xvg"></canvas><div class="wrap"><div class="vc"><div class="o"><img src="/chat/icon-mark.svg?v=1787" alt="XMM AI"></div><h1 id="xvH">Checking you&rsquo;re human</h1><p id="xvS">Starting&hellip;</p><div class="b"><bb id="xvB"></bb></div><button type="button">Try again</button><div id="w" style="min-height:68px;margin-top:14px"></div></div><div class="tc"><h2>Tips</h2><div id="xvT"></div></div></div></div>';
 (document.body||document.documentElement).appendChild(o);

 /* galaxy background */
 var cv=o.querySelector("#xvg"),x=cv.getContext("2d"),W,H,layers=[];
 function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight}rs();addEventListener("resize",rs);
 for(var l=0;l<3;l++)for(var i=0;i<(l===0?50:l===1?80:110);i++)layers.push({x:Math.random(),y:Math.random(),z:0.15+l*0.35,col:l===0?'rgba(255,255,255,'+(0.4+Math.random()*0.4)+')':l===1?'rgba(160,175,255,'+(0.3+Math.random()*0.3)+')':'rgba(197,139,255,'+(0.25+Math.random()*0.25)+')'});
 (function g(){if(!document.getElementById("xv"))return;x.clearRect(0,0,W,H);layers.forEach(function(s){s.x-=s.z*0.0007;if(s.x<0){s.x=1;s.y=Math.random()}x.fillStyle=s.col;x.fillRect(s.x*W,s.y*H,s.z*1.4,s.z*1.4)});requestAnimationFrame(g)})();

 var st=document.getElementById("xvS"),bar=document.getElementById("xvB");
 var steps=["Checking your browser&hellip;","Checking your connection&hellip;","Almost there&hellip;"];
 function bot(){try{return navigator.webdriver===true}catch(e){return false}}
 var TIPS=[
  {t:"Tap the heart in the sidebar to support XMM AI.",i:"/chat/tips/heart.svg"},
  {t:"Ask: &ldquo;Write me a Python script to scrape a website.&rdquo;",i:"/chat/tips/code.svg"},
  {t:"Generate pictures: &ldquo;draw a cyberpunk cat.&rdquo;",i:"/chat/tips/image.svg"},
  {t:"Make videos up to 1 minute with the video block.",i:"/chat/tips/video.svg"},
  {t:"Hold the mic button to use voice input.",i:"/chat/tips/mic.svg"},
  {t:"Your chats stay on your device &mdash; nothing leaves without you.",i:"/chat/tips/privacy.svg"},
  {t:"Switch models anytime in the composer.",i:"/chat/tips/model.svg"},
  {t:"Download the desktop app for Windows or Linux.",i:"/chat/tips/download.svg"},
  {t:"Create files, charts, and web pages right in chat.",i:"/chat/tips/files.svg"},
  {t:"Sign in to sync your chats across devices.",i:"/chat/tips/sync.svg"}
 ];
 var ti=document.getElementById("xvT"),cur=0;
 function renderTip(){var T=TIPS[cur];ti.innerHTML='';var d=document.createElement("div");d.className="tip";d.style.opacity="0";d.style.transform="translateY(12px)";d.innerHTML='<img src="'+T.i+'?v=1" alt=""><div class="t">'+T.t+'</div>';ti.appendChild(d);requestAnimationFrame(function(){d.style.opacity="1";d.style.transform="none";})}
 function nextTip(){cur=(cur+1)%TIPS.length;renderTip()}
 renderTip();setInterval(nextTip,4500);

 var app=matchMedia("(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui)").matches&&!document.fullscreenElement||navigator.standalone===true;
 if(app&&navigator.cookieEnabled){document.cookie="xmm_pwa=1; Path=/; Max-Age=20; SameSite=Lax; Secure";location.reload()}
 function fail(){document.getElementById("m").textContent="The check failed. Refresh the page to try again."}
 function go(){
  if(app)return;
  if(!navigator.cookieEnabled){document.getElementById("m").textContent="Turn on cookies, then refresh the page.";return}
  turnstile.render("#w",{sitekey:window.SITE_KEY,theme:"dark","error-callback":fail,callback:function(t){fetch("/__human",{method:"POST",body:t}).then(function(r){if(r.ok){document.getElementById("xvH").textContent="You&rsquo;re verified";document.getElementById("m").textContent="Welcome to XMM AI";document.getElementById("xvB").style.width="100%";o.classList.add("ok");setTimeout(function(){location.reload()},600)}else fail()}).catch(fail)}})
 }
 go();
})();
