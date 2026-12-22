/* XMM AI star field: stars -> spiral galaxy -> XMM AI icon -> stars, driven by scroll. Drag to turn it. */
(function(){var d=document,c=d.getElementById("space"),x=c.getContext("2d"),W,H,N=innerWidth<800?1600:3200,P=[],icon=[],rx=.5,ry=0,drag=null,t0=performance.now(),still=matchMedia("(prefers-reduced-motion:reduce)").matches;
var sp=["255,255,255","170,205,255","255,190,150"].map(function(col){var s=d.createElement("canvas");s.width=s.height=32;var g=s.getContext("2d"),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,"rgba("+col+",1)");r.addColorStop(.18,"rgba("+col+",.9)");r.addColorStop(.4,"rgba("+col+",.16)");r.addColorStop(1,"rgba("+col+",0)");g.fillStyle=r;g.fillRect(0,0,32,32);return s});
function R(){return Math.random()-.5}
for(var i=0;i<N;i++){var a=i%3,u=Math.pow(Math.random(),.8),th=u*8+a*2.094,rad=.04+u*.95;
P.push({g:[Math.cos(th)*rad+R()*.07,R()*.06,Math.sin(th)*rad+R()*.07],s:[R()*3.4,R()*2.4,R()*2],c:Math.random()<.6?0:Math.random()<.6?1:2,z:Math.random()<.04?14+Math.random()*16:2+Math.random()*5})}
var im=new Image();im.onload=function(){var k=d.createElement("canvas");k.width=k.height=96;var g=k.getContext("2d");g.drawImage(im,0,0,96,96);var p=g.getImageData(0,0,96,96).data,b=p[0]+p[1]+p[2];
for(var y=0;y<96;y++)for(var q=0;q<96;q++){var o=(y*96+q)*4;if(p[o+3]>128&&Math.abs(p[o]+p[o+1]+p[o+2]-b)>90)icon.push([(q-48)/52,(y-48)/52])}};im.src="/chat/icon-192.png";
function size(){var k=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;c.width=W*k;c.height=H*k;x.setTransform(k,0,0,k,0,0)}
function ease(v){v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
var code=[];[[-.95,0,-.45,-.45],[-.95,0,-.45,.45],[.95,0,.45,-.45],[.95,0,.45,.45],[.16,-.55,-.16,.55]].forEach(function(l){for(var j=0;j<70;j++){var f=j/69;code.push([l[0]+(l[2]-l[0])*f+R()*.045,l[1]+(l[3]-l[1])*f+R()*.045])}});
/* 4 in 10 stars never join a shape, so the sky is never empty */
var els=["s-intro","s-icon","s-code"].map(function(n){return d.getElementById(n)}),o=[0,0,0],w=[1,0,0];
function draw(t){var born=still?1:ease((t-t0-600)/2200),small=W<820,S=small?W*.4:Math.min(W*.22,H*.36),spin=still?0:t*.00008;
for(var j=0;j<3;j++){var b=els[j].getBoundingClientRect(),off=(b.top+b.height/2-H/2)/H;o[j]=off*H/S;var target=ease((1-Math.abs(off))*1.5-.2);w[j]+=(target-w[j])*.16}
var vt=still?0:(t-t0)*.001,sc=still?0:scrollY,MW=W+80,MH=H+80;
var gw0=born*w[0],wi0=icon.length?w[1]:0,wc0=w[2],kx=W/S/3,ky=H/S/2.2;
x.globalCompositeOperation="source-over";x.clearRect(0,0,W,H);x.globalCompositeOperation="lighter";
var cy=Math.cos(rx),sy=Math.sin(rx),cs=Math.cos(ry+spin),ss=Math.sin(ry+spin);
for(var i=0;i<N;i++){var p=P[i],g=p.g,bg=i%10<4,gw=bg?0:gw0,wi=bg?0:wi0,wc=bg?0:wc0,GX=g[0]*cs-g[2]*ss,GZ=g[0]*ss+g[2]*cs,GY=g[1]*cy-GZ*sy;GZ=g[1]*sy+GZ*cy;
var near=(1-p.s[2])/2,fx=(((p.s[0]/3.4+.5)*MW+vt*(4+near*10))%MW+MW)%MW-40,fy=(((p.s[1]/2.4+.5)*MH-vt*(2+near*5)-sc*(.08+near*.3))%MH+MH)%MH-40;
var X=(fx-W/2)/S,Y=(fy-H/2)/S,Z=0;X+=(GX-X)*gw;Y+=(GY+o[0]-Y)*gw;Z+=(GZ-Z)*gw;
if(wi>.001){var q=icon[(i*7919)%icon.length];X+=(q[0]+p.s[0]*.006-X)*wi;Y+=(q[1]+o[1]+p.s[1]*.006-Y)*wi;Z*=1-wi}
if(wc>.001){var c2=code[(i*131)%code.length];X+=(c2[0]*1.15+p.s[0]*.006-X)*wc;Y+=(c2[1]*1.15+o[2]+p.s[1]*.006-Y)*wc;Z*=1-wc}
var f=2.6/(2.6+Z),shape=Math.max(gw,wi,wc),z=p.z*f*(1-Math.max(wi,wc)*.35)*(small?.75:1)*(shape>.5?1:Math.min(1,7/p.z));
x.globalAlpha=(.75+.25*Math.sin(t*.002+i))*(.5+.5*shape);x.drawImage(sp[p.c],W/2+X*S*f-z,H/2+Y*S*f-z,z*2,z*2)}
x.globalAlpha=1;if(gw>.9){var r=S*.3;x.drawImage(sp[0],W/2-r,H/2+o[0]*S-r,r*2,r*2)}requestAnimationFrame(draw)}
addEventListener("pointerdown",function(e){if(e.pointerType==="mouse"&&!e.target.closest("a,button,video"))drag=[e.clientX,e.clientY]});
addEventListener("pointermove",function(e){if(!drag)return;ry+=(e.clientX-drag[0])*.006;rx=Math.max(-1.4,Math.min(1.4,rx+(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY]});
addEventListener("pointerup",function(){drag=null});
var tx=0;addEventListener("touchstart",function(e){tx=e.touches[0].clientX},{passive:true});addEventListener("touchmove",function(e){ry+=(e.touches[0].clientX-tx)*.006;tx=e.touches[0].clientX},{passive:true});
addEventListener("resize",size);size();requestAnimationFrame(draw)})();
