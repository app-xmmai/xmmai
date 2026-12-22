/* v1270: starter prompts on the empty home screen; tapping one fills the message box */
(function(){var d=document,L=[["Make a website","Build a one-page site for my coffee shop, with a menu and opening hours."],["Script a Roblox game","Write a Roblox coin collector with saved scores, and tell me where each script goes."],["Fix my code","Help me debug this error. I will paste the code and the message."],["Explain something","Explain how the internet works, simply, with one example."]];
function add(){var h=d.getElementById("homec");if(!h||d.querySelector(".xstart")||!/^en/i.test(d.documentElement.lang||"en"))return;
var g=d.createElement("div");g.className="xstart";L.forEach(function(x){var b=d.createElement("button");b.type="button";var t=d.createElement("b");t.textContent=x[0];b.appendChild(t);b.appendChild(d.createTextNode(x[1]));
b.onclick=function(){var a=d.getElementById("ta");if(!a)return;a.value=x[1];a.dispatchEvent(new Event("input",{bubbles:true}));a.focus()};g.appendChild(b)});h.parentNode.appendChild(g)}
var v=d.getElementById("view");if(v){new MutationObserver(add).observe(v,{childList:true,subtree:true});add()}})();
/* v1280: stars drifting from bottom to top behind the home screen */
(function(){var d=document,m=d.getElementById("main"),v=d.getElementById("view");if(!m||!v)return;
var c=d.createElement("canvas");c.id="xstars";c.setAttribute("aria-hidden","true");m.insertBefore(c,m.firstChild);
var x=c.getContext("2d"),S=[],W=0,H=0,raf=0,last=0,still=matchMedia("(prefers-reduced-motion:reduce)").matches;
function size(){var k=Math.min(devicePixelRatio||1,2);W=m.clientWidth;H=m.clientHeight;c.width=W*k;c.height=H*k;x.setTransform(k,0,0,k,0,0);
S=[];for(var i=0,n=Math.min(260,W*H/3800);i<n;i++){var z=Math.random();S.push({x:Math.random()*W,y:Math.random()*H,r:.3+z*z*1.3,s:4+z*z*34,p:Math.random()*6.3})}}
function draw(t){var dt=last?Math.min((t-last)/1000,.05):0;last=t;x.clearRect(0,0,W,H);x.fillStyle="#fff";
S.forEach(function(s){s.y-=s.s*dt;if(s.y<-3){s.y=H+3;s.x=Math.random()*W}x.globalAlpha=.55+.4*Math.sin(t/700+s.p);x.beginPath();x.arc(s.x,s.y,s.r,0,6.3);x.fill()});
raf=still?0:requestAnimationFrame(draw)}
function stop(){cancelAnimationFrame(raf);raf=0;last=0}
function sync(){var on=!!v.querySelector(".home .hi");d.body.classList.toggle("xhome",on);if(!on||d.hidden)return stop();if(!raf){size();raf=requestAnimationFrame(draw)}}
new MutationObserver(sync).observe(v,{childList:true,subtree:true});d.addEventListener("visibilitychange",sync);
addEventListener("resize",function(){stop();sync()});sync()})();
