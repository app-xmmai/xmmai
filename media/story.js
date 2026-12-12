(function(){
var s=document.getElementById("story");if(!s)return;
var sc=s.querySelectorAll(".sc"),bg=s.querySelectorAll(".bg"),dt=s.querySelectorAll(".dots i"),cur=-1,q=0;
function paint(){q=0;var r=s.getBoundingClientRect(),h=r.height-innerHeight;
 var i=Math.max(0,Math.min(sc.length-1,Math.floor(-r.top/h*sc.length)));
 if(i===cur)return;cur=i;
 sc.forEach(function(e,n){e.classList.toggle("on",n===i)});
 bg.forEach(function(e,n){e.classList.toggle("on",n<=i);});
 dt.forEach(function(e,n){e.classList.toggle("on",n===i)})}
addEventListener("scroll",function(){if(!q)q=requestAnimationFrame(paint)},{passive:true});addEventListener("resize",paint);paint();
if(window.IntersectionObserver){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.08});
 document.querySelectorAll("main>section:not(#story):not(.hero-band)>.wrap").forEach(function(e){e.classList.add("rv");io.observe(e)})}
})();
