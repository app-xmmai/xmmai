/* v1270: starter prompts on the empty home screen; tapping one fills the message box */
(function(){var d=document,L=[["Make a website","Build a one-page site for my coffee shop, with a menu and opening hours."],["Script a Roblox game","Write a Roblox coin collector with saved scores, and tell me where each script goes."],["Fix my code","Help me debug this error. I will paste the code and the message."],["Explain something","Explain how the internet works, simply, with one example."]];
function add(){var h=d.getElementById("homec");if(!h||d.querySelector(".xstart")||!/^en/i.test(d.documentElement.lang||"en"))return;
var g=d.createElement("div");g.className="xstart";L.forEach(function(x){var b=d.createElement("button");b.type="button";var t=d.createElement("b");t.textContent=x[0];b.appendChild(t);b.appendChild(d.createTextNode(x[1]));
b.onclick=function(){var a=d.getElementById("ta");if(!a)return;a.value=x[1];a.dispatchEvent(new Event("input",{bubbles:true}));a.focus()};g.appendChild(b)});h.parentNode.appendChild(g)}
var v=d.getElementById("view");if(v){new MutationObserver(add).observe(v,{childList:true,subtree:true});add()}})();
/* v1329: the landing page star field (same glow sprites, drift and twinkle as /space.js) */
(function(){var d=document,m=d.getElementById("main"),v=d.getElementById("view");if(!m||!v)return;
var c=d.createElement("canvas");c.id="xstars";c.setAttribute("aria-hidden","true");m.insertBefore(c,m.firstChild);
var x=c.getContext("2d"),S=[],W=0,H=0,raf=0,still=matchMedia("(prefers-reduced-motion:reduce)").matches;
var sp=["255,255,255","170,205,255","255,190,150"].map(function(col){var s=d.createElement("canvas");s.width=s.height=32;var g=s.getContext("2d"),r=g.createRadialGradient(16,16,0,16,16,16);[[0,1],[.18,.9],[.4,.16],[1,0]].forEach(function(q){r.addColorStop(q[0],"rgba("+col+","+q[1]+")")});g.fillStyle=r;g.fillRect(0,0,32,32);return s});
function size(){var k=Math.min(devicePixelRatio||1,1.5);W=m.clientWidth;H=m.clientHeight;c.width=W*k;c.height=H*k;x.setTransform(k,0,0,k,0,0);
S=[];for(var i=0,n=Math.min(1400,W*H/800);i<n;i++)S.push({x:Math.random(),y:Math.random(),near:Math.random(),c:Math.random()<.6?0:Math.random()<.6?1:2,z:Math.random()<.04?7:2+Math.random()*5})}
function draw(t){var vt=still?0:t*.001,MW=W+80,MH=H+80,small=W<820?.75:1;x.globalCompositeOperation="source-over";x.clearRect(0,0,W,H);x.globalCompositeOperation="lighter";
S.forEach(function(s,i){var X=(s.x*MW+vt*(4+s.near*10))%MW-40,Y=((s.y*MH-vt*(2+s.near*5))%MH+MH)%MH-40,z=s.z*small;
x.globalAlpha=(.75+.25*Math.sin(t*.002+i))*.5;x.drawImage(sp[s.c],X-z,Y-z,z*2,z*2)});
raf=still?0:requestAnimationFrame(draw)}
function stop(){cancelAnimationFrame(raf);raf=0}
function sync(){d.body.classList.toggle("xhome",!!v.querySelector(".home .hi"));if(d.hidden)return stop();if(!raf){if(W!==m.clientWidth||H!==m.clientHeight)size();raf=requestAnimationFrame(draw)}}
new MutationObserver(sync).observe(v,{childList:true,subtree:true});d.addEventListener("visibilitychange",sync);
if(window.ResizeObserver)new ResizeObserver(function(){stop();sync()}).observe(m);sync()})();
