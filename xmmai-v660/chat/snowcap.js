/* XMM AI v618: realistic snow cap generator (landing page + chat). XMM_SNOWCAP(el) paints a lumpy, soft snow drift as the element's background. */
(function(){
"use strict";
var rnd=function(a,b){return a+Math.random()*(b-a)};
function svg(w,h,base){
 var top=[],x=0;while(x<w){top.push([x,rnd(base*.18,base*.7)]);x+=rnd(9,24)}top.push([w,rnd(base*.25,base*.6)]);
 var d="M0,"+top[0][1].toFixed(1);
 for(var i=0;i<top.length-1;i++){var a=top[i],b=top[i+1];d+=" Q"+a[0].toFixed(1)+","+a[1].toFixed(1)+" "+((a[0]+b[0])/2).toFixed(1)+","+((a[1]+b[1])/2).toFixed(1)}
 d+=" L"+w+","+top[top.length-1][1].toFixed(1);
 /* underside: small rounded lumps that hang over the edge */
 var bot=[],bx=w;while(bx>0){bot.push([bx,base+rnd(0,h-base-1)]);bx-=rnd(7,20)}bot.push([0,base+rnd(0,2)]);
 d+=" L"+w+","+base;
 for(var j=0;j<bot.length-1;j++){var p=bot[j],q=bot[j+1];d+=" Q"+p[0].toFixed(1)+","+(p[1]+2).toFixed(1)+" "+((p[0]+q[0])/2).toFixed(1)+","+((p[1]+q[1])/2).toFixed(1)}
 d+=" L0,"+top[0][1].toFixed(1)+"Z";
 var sp="";for(var k=0;k<Math.floor(w/38);k++)sp+='<circle cx="'+rnd(6,w-6).toFixed(0)+'" cy="'+rnd(2,base*.55).toFixed(0)+'" r="'+rnd(.6,1.3).toFixed(1)+'" fill="#fff"/>';
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+" "+h+'" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eaf2fc"/><stop offset="1" stop-color="#a9c0dd"/></linearGradient></defs><path d="'+d+'" fill="url(#g)"/><path d="'+d+'" fill="none" stroke="#9fb6d4" stroke-opacity=".45" stroke-width=".8"/>'+sp+"</svg>"}
function paint(el,h,base){
 var w=Math.round(el.clientWidth||el.getBoundingClientRect().width);if(w<20)return;
 el.style.backgroundImage='url("data:image/svg+xml,'+encodeURIComponent(svg(w,h,base))+'")';
 el.style.backgroundSize="100% 100%";el.style.backgroundRepeat="no-repeat"}
window.XMM_SNOWCAP=function(el,h,base){
 h=h||18;base=base||13;paint(el,h,base);
 if(window.ResizeObserver){var t=0,last=el.clientWidth;new ResizeObserver(function(){if(Math.abs(el.clientWidth-last)<6)return;last=el.clientWidth;clearTimeout(t);t=setTimeout(function(){paint(el,h,base)},120)}).observe(el)}};
})();
