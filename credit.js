/* "made by" written in stars; click opens dev.xmm-ai.com */
(function(){
var a=document.querySelector('.made');if(!a)return;
var c=a.querySelector('canvas'),x=c.getContext('2d');if(!x)return;a.classList.add('on');
var still=matchMedia('(prefers-reduced-motion:reduce)').matches,P=[],W,H,start=0,seen=false,raf=0;
function build(){var r=Math.min(devicePixelRatio||1,2),two=a.clientWidth<700;W=a.clientWidth;H=two?150:130;c.width=W*r;c.height=H*r;c.style.height=H+'px';x.setTransform(r,0,0,r,0,0);
var o=document.createElement('canvas');o.width=W;o.height=H;var g=o.getContext('2d');g.textAlign='center';g.textBaseline='middle';
var lines=two?['made by','Mohammad Yasin Bayat']:['made by Mohammad Yasin Bayat'],fs=64;
do{g.font='800 '+fs+'px Figtree,system-ui,sans-serif';fs-=2}while(g.measureText(lines[lines.length-1]).width>W-24&&fs>14);
lines.forEach(function(l,i){g.fillText(l,W/2,H/2+(i-(lines.length-1)/2)*fs*1.7)});
var d=g.getImageData(0,0,W,H).data,s=fs<34?2:3;P=[];
for(var y=0;y<H;y+=s)for(var i=0;i<W;i+=s)if(d[(y*W+i)*4+3]>128)P.push({x:i,y:y,a:Math.random()*W,b:Math.random()*H,p:Math.random()*6,s:s*.8})}
function frame(t){if(!start)start=t;var m=still?1:Math.min(1,(t-start)/1600),e=m*m*(3-2*m);x.clearRect(0,0,W,H);
for(var i=0;i<P.length;i++){var q=P[i];x.globalAlpha=still?1:.85+.15*Math.sin(t*.003+q.p);x.fillStyle='hsl('+(210+q.x/W*260)%360+',95%,80%)';x.fillRect(q.a+(q.x-q.a)*e,q.b+(q.y-q.b)*e,q.s,q.s)}
raf=seen&&!still?requestAnimationFrame(frame):0}
(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){build();
new IntersectionObserver(function(es){seen=es[0].isIntersecting;if(seen&&!raf){if(!still)start=0;raf=requestAnimationFrame(frame)}},{threshold:.3}).observe(a);
var w=a.clientWidth;addEventListener('resize',function(){if(a.clientWidth!==w){w=a.clientWidth;build();if(!raf)raf=requestAnimationFrame(frame)}})});
})();
