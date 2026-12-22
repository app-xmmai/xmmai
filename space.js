/* XMM AI star field: stars -> spiral galaxy -> XMM AI icon -> stars, driven by scroll. Drag to turn it. */
(function(){var d=document,c=d.getElementById("space"),x=c.getContext("2d"),W,H,N=innerWidth<800?1300:2600,P=[],icon=[],rx=.5,ry=0,drag=null,t0=performance.now(),sc=0,still=matchMedia("(prefers-reduced-motion:reduce)").matches;
var sp=["255,255,255","170,205,255","255,190,150"].map(function(col){var s=d.createElement("canvas");s.width=s.height=32;var g=s.getContext("2d"),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,"rgba("+col+",1)");r.addColorStop(.18,"rgba("+col+",.9)");r.addColorStop(.4,"rgba("+col+",.16)");r.addColorStop(1,"rgba("+col+",0)");g.fillStyle=r;g.fillRect(0,0,32,32);return s});
function R(){return Math.random()-.5}
for(var i=0;i<N;i++){var a=i%3,u=Math.pow(Math.random(),.8),th=u*8+a*2.094,rad=.04+u*.95;
P.push({g:[Math.cos(th)*rad+R()*.07,R()*.06,Math.sin(th)*rad+R()*.07],s:[R()*3.4,R()*2.4,R()*2],c:Math.random()<.6?0:Math.random()<.6?1:2,z:Math.random()<.04?14+Math.random()*16:2+Math.random()*5})}
var im=new Image();im.onload=function(){var k=d.createElement("canvas");k.width=k.height=96;var g=k.getContext("2d");g.drawImage(im,0,0,96,96);var p=g.getImageData(0,0,96,96).data,b=p[0]+p[1]+p[2];
for(var y=0;y<96;y++)for(var q=0;q<96;q++){var o=(y*96+q)*4;if(p[o+3]>128&&Math.abs(p[o]+p[o+1]+p[o+2]-b)>90)icon.push([(q-48)/52,(y-48)/52])}};im.src="/chat/icon-192.png";
function size(){var k=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;c.width=W*k;c.height=H*k;x.setTransform(k,0,0,k,0,0)}
function ease(v){v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
function draw(t){var born=still?1:ease((t-t0-600)/2200),v=scrollY/H;sc+=(v-sc)*.14;var toIcon=icon.length?ease(sc*1.4-.15):0,away=ease(sc-1.25),S=Math.min(W,H)*.42,spin=still?0:t*.00008;
x.globalCompositeOperation="source-over";x.clearRect(0,0,W,H);x.globalCompositeOperation="lighter";
var cy=Math.cos(rx),sy=Math.sin(rx),cs=Math.cos(ry+spin),ss=Math.sin(ry+spin);
for(var i=0;i<N;i++){var p=P[i],g=p.g,X=g[0]*cs-g[2]*ss,Z=g[0]*ss+g[2]*cs,Y=g[1]*cy-Z*sy;Z=g[1]*sy+Z*cy;
if(toIcon){var q=icon[(i*7919)%icon.length];X+=(q[0]+p.s[0]*.006-X)*toIcon;Y+=(q[1]+p.s[1]*.006-Y)*toIcon;Z*=1-toIcon}
var m=born*(1-away);X=p.s[0]+(X-p.s[0])*m;Y=p.s[1]+(Y-p.s[1])*m;Z=p.s[2]+(Z-p.s[2])*m;var f=2.6/(2.6+Z),z=p.z*f*(1-toIcon*.35);
x.globalAlpha=(1-away*.6)*(.75+.25*Math.sin(t*.002+i));x.drawImage(sp[p.c],W/2+X*S*f-z,H/2+Y*S*f-z,z*2,z*2)}
x.globalAlpha=1;if(born>.9&&!toIcon){var r=S*.3;x.drawImage(sp[0],W/2-r,H/2-r,r*2,r*2)}requestAnimationFrame(draw)}
addEventListener("pointerdown",function(e){if(e.pointerType==="mouse"&&!e.target.closest("a,button,video"))drag=[e.clientX,e.clientY]});
addEventListener("pointermove",function(e){if(!drag)return;ry+=(e.clientX-drag[0])*.006;rx=Math.max(-1.4,Math.min(1.4,rx+(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY]});
addEventListener("pointerup",function(){drag=null});
var tx=0;addEventListener("touchstart",function(e){tx=e.touches[0].clientX},{passive:true});addEventListener("touchmove",function(e){ry+=(e.touches[0].clientX-tx)*.006;tx=e.touches[0].clientX},{passive:true});
addEventListener("resize",size);size();requestAnimationFrame(draw)})();
