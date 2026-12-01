/* XMM AI animated icon: same rotating glyph sphere as the login art. Shared by every page except /map. */
(function(){try{
if(window.__xicon)return;window.__xicon=1;
var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
var RE=/(^|\/)icon(-flat|-full|-center)?\.svg(\?|$)/;
function draw(x,S,N,t,rad){
 var R0=S*.42,st=R0*2/N,lx=Math.cos(t*.5),ly=-.5,lz=.8,c=S/2;
 x.clearRect(0,0,S,S);
 x.fillStyle="#151515";x.beginPath();
 if(x.roundRect)x.roundRect(0,0,S,S,S*rad);else x.rect(0,0,S,S);x.fill();
 x.textAlign="center";x.textBaseline="middle";
 for(var j=0;j<N;j++)for(var i=0;i<N;i++){
  var px=(i+.5)/N*2-1,py=(j+.5)/N*2-1,r2=px*px+py*py;if(r2>1)continue;
  var pz=Math.sqrt(1-r2),L=Math.max(0,px*lx*.6+py*ly*.6+pz*lz*.7),X=c+px*R0,Y=c+py*R0,s=st*(.25+L*.55);
  x.fillStyle="rgba(235,235,235,"+(.35+L*.65).toFixed(2)+")";
  if(L<.25){x.font=(st*.9)+"px monospace";x.fillText(px<0?"/":"*",X,Y)}
  else if(L<.5){x.beginPath();x.moveTo(X,Y-s);x.lineTo(X-s,Y+s*.8);x.lineTo(X+s,Y+s*.8);x.fill()}
  else if(L<.75){x.font=(st*.9)+"px monospace";x.fillText(py<0?"*":"#",X,Y)}
  else{x.beginPath();x.arc(X,Y,s,0,6.283);x.fill()}
 }
}
var big=document.createElement("canvas");big.width=big.height=192;var bx=big.getContext("2d");
var fav=document.createElement("canvas");fav.width=fav.height=64;var fx=fav.getContext("2d");
var imgs=[],seen=new WeakSet(),favLink=null,t0=performance.now(),lastI=0,lastF=0;
function isIcon(n){return n&&n.tagName==="IMG"&&!seen.has(n)&&RE.test(n.getAttribute("src")||"")&&(n.getAttribute("src")||"").indexOf("/map/")<0}
function add(n){if(isIcon(n)){seen.add(n);imgs.push(n)}}
function scan(r){if(!r||!r.querySelectorAll)return;if(r.tagName==="IMG")add(r);var l=r.querySelectorAll("img");for(var i=0;i<l.length;i++)add(l[i])}
function favInit(){
 if(favLink)return;
 var old=document.querySelectorAll('link[rel~="icon"],link[rel="shortcut icon"]');
 for(var i=0;i<old.length;i++)old[i].parentNode.removeChild(old[i]);
 favLink=document.createElement("link");favLink.rel="icon";favLink.type="image/png";document.head.appendChild(favLink);
}
function frame(now){
 requestAnimationFrame(frame);
 if(document.hidden)return;
 var t=(now-t0)/1000+4;
 if(now-lastI>90){
  lastI=now;var vis=[],i;
  imgs=imgs.filter(function(n){return n.isConnected});
  for(i=0;i<imgs.length;i++){var n=imgs[i];if(n.offsetWidth>0&&n.offsetHeight>0)vis.push(n)}
  if(vis.length){draw(bx,192,26,t,.22);var u=big.toDataURL("image/png");for(i=0;i<vis.length;i++)vis[i].src=u}
 }
 if(now-lastF>160){lastF=now;favInit();draw(fx,64,15,t,.22);favLink.href=fav.toDataURL("image/png")}
}
function start(){
 scan(document);
 new MutationObserver(function(m){for(var i=0;i<m.length;i++){var a=m[i];
  if(a.type==="attributes")add(a.target);else for(var k=0;k<a.addedNodes.length;k++)scan(a.addedNodes[k])}})
  .observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["src"]});
 if(RM){draw(bx,192,26,4,.22);var u=big.toDataURL("image/png");imgs.forEach(function(n){n.src=u});return}
 requestAnimationFrame(frame);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
}catch(e){}})();
