/* v1334: custom galaxy. The nebula and the spiral are painted once per size, then only rotated and twinkled, so it stays light */
(function(){var d=document,m=d.getElementById("main"),v=d.getElementById("view");if(!m||!v)return;
var c=d.createElement("canvas");c.id="xstars";c.setAttribute("aria-hidden","true");m.insertBefore(c,m.firstChild);
var x=c.getContext("2d"),bg=d.createElement("canvas"),gx=d.createElement("canvas"),W=0,H=0,CX=0,CY=0,R=0,SQ=.5,TL=0,T=[],raf=0,last=0,still=matchMedia("(prefers-reduced-motion:reduce)").matches;
function glow(g,X,Y,r,col,a){var q=g.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,"rgba("+col+","+a+")");q.addColorStop(.45,"rgba("+col+","+a*.35+")");q.addColorStop(1,"rgba("+col+",0)");g.fillStyle=q;g.fillRect(X-r,Y-r,r*2,r*2)}
function gauss(){return(Math.random()+Math.random()+Math.random()-1.5)/1.5}
function dot(g,X,Y,r,col,a){g.fillStyle="rgba("+col+","+a.toFixed(2)+")";g.beginPath();g.arc(X,Y,r,0,6.2832);g.fill()}
function size(){W=m.clientWidth;H=m.clientHeight;if(!W||!H)return;var k=Math.min(devicePixelRatio||1,2),tall=H>W,i,g;
 c.width=bg.width=W*k;c.height=bg.height=H*k;x.setTransform(k,0,0,k,0,0);
 CX=W*(tall?.6:.7);CY=H*(tall?.2:.23);R=tall?W*.82:Math.min(W*.46,H*.95);SQ=tall?.62:.46;TL=tall?-.55:-.3;
 g=bg.getContext("2d");g.setTransform(k,0,0,k,0,0);
 var q=g.createLinearGradient(0,0,W*.4,H);q.addColorStop(0,"#05041a");q.addColorStop(.55,"#090720");q.addColorStop(1,"#03030a");g.fillStyle=q;g.fillRect(0,0,W,H);
 g.globalCompositeOperation="lighter";var B=Math.max(W,H);
 glow(g,CX,CY,R*1.15,"88,62,210",.3);glow(g,W*.08,H*.82,B*.5,"24,110,170",.17);glow(g,W*.95,H*.92,B*.42,"150,50,140",.14);glow(g,W*.12,H*.08,B*.34,"60,50,170",.14);
 for(i=0;i<Math.min(1600,W*H/700);i++)dot(g,Math.random()*W,Math.random()*H,.25+Math.random()*.55,Math.random()<.3?"180,200,255":"255,255,255",.15+Math.random()*.5);
 glow(g,W*.3,H*.04,B*.3,"20,140,160",.12);glow(g,W*.88,H*.55,B*.32,"110,60,190",.13);
 for(i=0;i<9;i++){var sx=Math.random()*W,sy=Math.random()*H*(i%2?.3:1),sl=6+Math.random()*9;glow(g,sx,sy,sl,"170,200,255",.5);g.fillStyle="rgba(220,232,255,.45)";g.fillRect(sx-sl,sy-.5,sl*2,1);g.fillRect(sx-.5,sy-sl,1,sl*2);dot(g,sx,sy,1.4,"255,255,255",1)}
 var S=Math.ceil(R*2.3),o=S/2;gx.width=gx.height=S*k;g=gx.getContext("2d");g.setTransform(k,0,0,k,0,0);g.globalCompositeOperation="lighter";
 var n=Math.min(9000,Math.round(R*16));
 for(i=0;i<n;i++){var f=Math.pow(Math.random(),1.35),arm=i%2*3.1416+(i%5===0?1.5708:0),a=arm+f*7.2+gauss()*(.75-f*.35),r=f*R+gauss()*R*.055,
   X=o+Math.cos(a)*r,Y=o+Math.sin(a)*r,col=f<.2?"255,226,196":Math.random()<.07?"255,140,200":f<.55?"176,160,255":"128,184,255";
  dot(g,X,Y,.35+Math.random()*(Math.random()<.02?1.8:.8),col,(1-f*.65)*(.3+Math.random()*.6));
  if(i%70===0)glow(g,X,Y,R*.09,f<.3?"190,140,220":"100,104,235",.11)}
 glow(g,o,o,R*.4,"255,186,180",.3);glow(g,o,o,R*.12,"255,236,220",.62);
 T=[];for(i=0;i<Math.min(90,W*H/14000);i++)T.push({x:Math.random()*W,y:Math.random()*H,r:.7+Math.random()*1.1,s:.5+Math.random()*1.5,p:Math.random()*6.28})}
function draw(t){raf=still?0:requestAnimationFrame(draw);if(!still&&t-last<33)return;last=t;var s=still?0:t*.001;
 x.globalCompositeOperation="source-over";x.drawImage(bg,0,0,W,H);x.globalCompositeOperation="lighter";
 var S=Math.ceil(R*2.3);x.save();x.translate(CX,CY);x.rotate(TL);x.scale(1,SQ);x.rotate(s*.018);x.drawImage(gx,-S/2,-S/2,S,S);x.restore();
 T.forEach(function(p){var a=.35+.6*Math.max(0,Math.sin(s*p.s+p.p));dot(x,p.x,p.y,p.r,"230,236,255",a);dot(x,p.x,p.y,p.r*4,"150,170,255",a*.08)})}
function stop(){cancelAnimationFrame(raf);raf=0}
function sync(){d.body.classList.toggle("xhome",!!v.querySelector(".home .hi"));if(d.hidden)return stop();if(!raf){if(W!==m.clientWidth||H!==m.clientHeight)size();if(W&&H){last=-99;raf=requestAnimationFrame(draw)}}}
new MutationObserver(sync).observe(v,{childList:true,subtree:true});d.addEventListener("visibilitychange",sync);
if(window.ResizeObserver)new ResizeObserver(function(){stop();sync()}).observe(m);sync()})();
/* v1337: --xh is the visible height and --xt how far the browser scrolled it (keyboard), so the layout follows any screen */
(function(){var v=window.visualViewport,r=document.documentElement;function fit(){if(v&&v.scale>1.01)return;var h=v?v.height:innerHeight;if(!h)return;r.style.setProperty("--xh",Math.floor(h)+"px");r.style.setProperty("--xt",Math.max(0,Math.round(v?v.offsetTop:0))+"px")}
if(v){v.addEventListener("resize",fit);v.addEventListener("scroll",fit)}addEventListener("resize",fit);addEventListener("orientationchange",function(){setTimeout(fit,300)});addEventListener("pageshow",fit);fit()})();
