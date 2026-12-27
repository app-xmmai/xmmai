/* stars -> icon -> cards -> page */
(function(){
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var d=document,c=d.createElement('canvas');c.id='sky';d.body.prepend(c);
var x=c.getContext('2d');if(!x)return;d.documentElement.classList.add('sp');
var W,H,S=[],B=[],icon=[],stage=d.getElementById('stage'),N=innerWidth<760?700:1500;
function size(){var r=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*r;c.height=H*r;x.setTransform(r,0,0,r,0,0)}
size();addEventListener('resize',size);
for(var i=0;i<N;i++)S.push({x:Math.random(),y:Math.random(),z:Math.random(),x0:0,y0:0,col:'#fff'});
var img=new Image();img.onload=function(){var o=d.createElement('canvas'),w=200,h=150;o.width=w;o.height=h;var g=o.getContext('2d');g.drawImage(img,0,0,w,h);var p=g.getImageData(0,0,w,h).data;
for(var j=0;j<w*h;j++){var a=j*4;if(p[a+3]>120&&Math.max(p[a],p[a+1],p[a+2])>110)icon.push([j%w/w-.5,(j/w|0)/h-.5,'rgb('+p[a]+','+p[a+1]+','+p[a+2]+')'])}
icon.sort(function(){return Math.random()-.5})};img.src='/chat/icon-mark.svg';
function ease(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
function rectPoint(r,i){var u=(i*.618034)%1,v=(i*.414214)%1;if(i%3){var s=i%4;return s<2?[r.left+u*r.width,s?r.bottom:r.top]:[s>2?r.right:r.left,r.top+u*r.height]}return[r.left+u*r.width,r.top+v*r.height]}
function burst(el){var r=el.getBoundingClientRect(),n=Math.min(N/5,160),t=performance.now();
for(var i=0;i<n;i++){var p=rectPoint(r,i);B.push({a:Math.random()*W,b:Math.random()*H,c:p[0],d:p[1]+scrollY,t:t})}
setTimeout(function(){el.classList.add('in')},650)}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);burst(e.target)}})},{threshold:.1});
d.querySelectorAll('[data-star]').forEach(function(e){io.observe(e)});
function frame(t){
x.clearRect(0,0,W,H);
var p=0,cards=[],grid;
if(stage){var sr=stage.getBoundingClientRect();p=Math.max(0,Math.min(1,(H*.6-sr.top)/(sr.height-H*.4)));grid=stage.querySelector('.g');cards=grid.querySelectorAll('.c');grid.style.opacity=ease((p-.72)/.18);grid.style.pointerEvents=p>.8?'auto':'none'}
var toIcon=ease(p/.32),toCard=ease((p-.48)/.26),gone=ease((p-.76)/.2);
var rs=[].map.call(cards,function(e){return e.getBoundingClientRect()});
var iw=Math.min(W*.8,520);
for(var i=0;i<N;i++){var s=S[i];
var sx=((s.x*W+t*.004*(.3+s.z))%W),sy=((s.y*H-scrollY*.08*s.z)%H+H)%H,px=sx,py=sy,col='#fff',part=i<N*.8&&gone<1&&icon.length;
if(part&&toIcon>0){var q=icon[i%icon.length],ix=W/2+q[0]*iw,iy=H/2+q[1]*iw*.75;px+=(ix-px)*toIcon;py+=(iy-py)*toIcon;if(toIcon>.5)col=q[2];
if(toCard>0&&rs.length){var k=rectPoint(rs[i%rs.length],i);px+=(k[0]-px)*toCard;py+=(k[1]-py)*toCard}
px+=(sx-px)*gone;py+=(sy-py)*gone}
x.globalAlpha=.35+.65*Math.abs(Math.sin(t*.001*(.5+s.z)+i));x.fillStyle=col;var z=.6+s.z*1.3;if(part){z+=1.3*toIcon*(1-gone);x.globalAlpha=Math.max(x.globalAlpha,toIcon*(1-gone))}x.fillRect(px,py,z,z)}
for(var j=B.length-1;j>=0;j--){var b=B[j],m=(t-b.t)/900;if(m>1.25){B.splice(j,1);continue}var e=ease(m);x.globalAlpha=m>1?(1.25-m)*4:1;x.fillStyle=j%3?'#fff':'#a78bfa';x.fillRect(b.a+(b.c-b.a)*e,b.b+(b.d-scrollY-b.b)*e,1.8,1.8)}
x.globalAlpha=1;requestAnimationFrame(frame)}
requestAnimationFrame(frame);
})();
