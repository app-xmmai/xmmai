/* stars -> icon -> cards -> page */
(function(){
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var d=document,c=d.createElement('canvas');c.id='sky';d.body.prepend(c);
var x=c.getContext('2d');if(!x)return;d.documentElement.classList.add('sp');
var W,H,S=[],B=[],icon=[],stage=d.getElementById('stage'),N=innerWidth<760?700:1500;
function size(){var r=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*r;c.height=H*r;x.setTransform(r,0,0,r,0,0)}
size();addEventListener('resize',size);
for(var i=0;i<N;i++)S.push({x:Math.random(),y:Math.random(),z:Math.random(),x0:0,y0:0,col:'#fff'});
(function(){var P=['14,26 46,26 52,42 20,42','64,26 80,26 74,52 58,52','86,74 54,74 48,58 80,58','36,74 20,74 26,48 42,48'],E=[],L=0;
P.forEach(function(p){var q=p.split(' ').map(function(v){return v.split(',').map(Number)});q.forEach(function(u,i){var v=q[(i+1)%q.length],l=Math.hypot(v[0]-u[0],v[1]-u[1]);E.push([u,v,l,L]);L+=l})});
var K=[[14,'#2f86ff'],[34,'#3b7be8'],[46,'#8a6bb8'],[57,'#ef4a40'],[67,'#f5c211'],[77,'#2cc05a'],[93,'#1a9bb0']],n=Math.floor(N*.8),j=0;
for(var i=0;i<n;i++){var at=i/n*L;while(j<E.length-1&&at>=E[j][3]+E[j][2])j++;var e=E[j],f=(at-e[3])/e[2],X=e[0][0]+(e[1][0]-e[0][0])*f+(Math.random()-.5)*1.1,Y=e[0][1]+(e[1][1]-e[0][1])*f+(Math.random()-.5)*1.1,k=0;while(k<K.length-1&&X>K[k][0])k++;
icon.push([(X-7)/86-.5,(Y-18)/64-.5,K[k][1]])}})();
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
