/* XMM verify screen: a short animated human check shown once per session */
(function(){
 try{if(sessionStorage.getItem("xmm.verified"))return}catch(e){}
 var css=document.createElement("style");
 css.textContent=`
 #xv{position:fixed;inset:0;z-index:2147483600;background:#05060d;color:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;display:flex;flex-direction:column;overflow:hidden}#xv.out{opacity:0;transform:scale(1.04);pointer-events:none}#xv canvas#xvg{position:absolute;inset:0;z-index:0}#xv .wrap{position:relative;z-index:1;display:flex;width:100%;height:100%;flex-direction:column}@media(min-width:761px){#xv .wrap{flex-direction:row}#xv .vcard{width:42%;padding:36px}#xv .tcard{width:58%;padding:30px 26px;border-left:1px solid rgba(255,255,255,.08)}}
 #xv .c{text-align:center}#xv .o{position:relative;width:110px;height:110px;margin:0 auto 12px}#xv .o i{position:absolute;inset:0;border-radius:50%;border:2px solid transparent;border-top-color:#7aa7ff;animation:xvs 1.1s linear infinite}#xv .o i:nth-child(2){inset:12px;border-top-color:#c58bff;animation-duration:1.6s;animation-direction:reverse}#xv .o i:nth-child(3){inset:24px;border-top-color:#5ef2d0;animation-duration:2.2s}#xv .o svg{position:absolute;inset:38px;width:44px;height:44px;stroke:#fff;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#xv .o svg path.k{stroke-dasharray:30;stroke-dashoffset:30;transition:stroke-dashoffset .5s .1s}
 #xv.ok .o i{animation-play-state:paused;border-top-color:#5ef2d0;opacity:.35}#xv.ok .o svg path.k{stroke-dashoffset:0}
 #xv h1{margin:0 0 8px;font-size:20px;font-weight:600;letter-spacing:.2px}#xv p{margin:0 0 14px;font-size:14px;color:rgba(255,255,255,.62);min-height:20px}#xv .b{height:4px;width:200px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden;margin:0 auto 10px}#xv .b b{display:block;height:100%;width:0;background:linear-gradient(90deg,#7aa7ff,#c58bff,#5ef2d0);transition:width .45s ease}
 #xv button{display:none;margin-top:6px;padding:10px 22px;border:0;border-radius:12px;background:#fff;color:#000;font:inherit;font-weight:600;cursor:pointer}#xv.bad button{display:inline-block}#xv.bad .o i{border-top-color:#ff6b6b;animation-play-state:paused}
 #xv .tcard{overflow:auto}#xv .tcard h2{margin:0 0 14px;font-size:17px;font-weight:700;color:#fff}#xv .tips{display:flex;flex-direction:column;gap:10px}#xv .tip{padding:10px 14px;border-radius:10px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);font-size:13.5px;line-height:1.45;color:#e8ecff;cursor:pointer;transition:background .2s,border-color .2s}#xv .tip:hover{background:rgba(255,255,255,.12);border-color:rgba(150,165,255,.35)}
 @keyframes xvs{to{transform:rotate(360deg)}}
 `;
 document.head.appendChild(css);
 var o=document.createElement("div");o.id="xv";
 o.innerHTML='<canvas id="xvg"></canvas><div class="wrap"><div class="vcard c"><div class="o"><i></i><i></i><i></i><svg viewBox="0 0 24 24"><path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6z"/><path class="k" d="m8.8 12.2 2.3 2.3 4.2-4.6"/></svg></div><h1 id="xvH">Checking you’re human</h1><p id="xvS">Starting…</p><div class="b"><b id="xvB"></b></div><button type="button">Try again</button></div><div class="tcard"><h2>Tips</h2><div class="tips" id="xvT"></div></div></div></div>';
 (document.body||document.documentElement).appendChild(o);
 /* galaxy background */
 var cv=o.querySelector("#xvg"),x=cv.getContext("2d"),W,H,layers=[];
 function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight}rs();addEventListener("resize",rs);
 for(var l=0;l<3;l++)for(var i=0;i<(l===0?50:l===1?80:110);i++)layers.push({x:Math.random(),y:Math.random(),z:0.15+l*0.35,col:l===0?'rgba(255,255,255,'+(0.4+Math.random()*0.4)+')':l===1?'rgba(160,175,255,'+(0.3+Math.random()*0.3)+')':'rgba(197,139,255,'+(0.25+Math.random()*0.25)+')'});
 (function g(){if(!document.getElementById("xv"))return;x.clearRect(0,0,W,H);
  layers.forEach(function(s){s.x-=s.z*0.0007;if(s.x<0){s.x=1;s.y=Math.random()}x.fillStyle=s.col;x.fillRect(s.x*W,s.y*H,s.z*1.4,s.z*1.4)});
  requestAnimationFrame(g)})();
 var st=document.getElementById("xvS"),bar=document.getElementById("xvB");
 var steps=["Checking your browser…","Checking your connection…","Almost there…"];
 function bot(){try{return navigator.webdriver===true}catch(e){return false}}
 var TIPS=[
  "Tap the heart in the sidebar to support XMM AI.",
  "Ask: “Write me a Python script to scrape a website.”",
  "Generate pictures: “draw a cyberpunk cat.”",
  "Make videos up to 1 minute with the video block.",
  "Hold the mic button to use voice input.",
  "Your chats stay on your device — nothing leaves without you.",
  "Switch models anytime in the composer.",
  "Download the desktop app for Windows or Linux.",
  "Create files, charts, and web pages right in chat.",
  "Sign in to sync your chats across devices."
 ];
 function nextTip(){var t=document.getElementById("xvT");if(!t)return;t.innerHTML="";TIPS.forEach(function(tip){var d=document.createElement("div");d.className="tip";d.textContent=tip;t.appendChild(d)})}
 function run(){
  o.classList.remove("bad");var n=0;
  (function next(){
   if(n<steps.length){st.textContent=steps[n];bar.style.width=((n+1)/(steps.length+1)*100)+"%";n++;setTimeout(next,380)}
   else if(bot()){o.classList.add("bad");o.querySelector("h1").textContent="Verification failed";st.textContent="Automated browsers can’t continue."}
   else{o.querySelector("h1").textContent="You’re verified";st.textContent="Welcome to XMM AI";bar.style.width="100%";o.classList.add("ok");
    try{sessionStorage.setItem("xmm.verified","1")}catch(e){}
    setTimeout(function(){o.classList.add("out");setTimeout(function(){o.remove()},520)},550)}
  })();
 }
 o.querySelector("button").onclick=function(){o.querySelector("h1").textContent="Checking you’re human";run()};
 run();
 nextTip();
})();
