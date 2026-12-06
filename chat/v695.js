/* XMM AI v695: (1) no pop-up bubble when you tap Think, only the button turns yellow
   (2) tells the CSS how tall the chat input is, so the chat can run under it (weak blur) */
(function(){
function hookBubble(){var b=window.XMM_V675;if(!b||b.__x695||!b.bubble)return;var o=b.bubble;b.bubble=function(a,t,opts){if(opts&&opts.key==="think")return;return o.apply(this,arguments)};b.__x695=1}
hookBubble();addEventListener("load",hookBubble);setTimeout(hookBubble,800);
function size(){var i=document.getElementById("in");if(!i)return;var r=i.getBoundingClientRect(),cs=getComputedStyle(i),mb=parseFloat(cs.marginBottom)||0;
 document.documentElement.style.setProperty("--xin",Math.round(r.height+mb)+"px");document.body.style.setProperty("--xin",Math.round(r.height+mb)+"px")}
function init(){size();var i=document.getElementById("in");if(i&&window.ResizeObserver)new ResizeObserver(size).observe(i);addEventListener("resize",size);setTimeout(size,500);setTimeout(size,1500)}
document.readyState==="loading"?addEventListener("DOMContentLoaded",init):init();
})();
