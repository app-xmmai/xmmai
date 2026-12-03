/* XMM mascot v615: original XMM bot with exactly three moods: normal, happy, angry */
(()=>{
"use strict";
const MOODS=["normal","happy","angry"];
const ANGRY=/\b(angry|furious|hate|stupid|idiot|useless|shut up|wtf|annoying|pissed|terrible|worst)\b|😡|🤬|😠/i;
const HAPPY=/\b(hello|hi|hey|great|good|nice|glad|happy|cool|fun|thanks?|thank you|love|awesome|amazing|yay|haha+|lol)\b|😊|😄|🙂|👍|🎉|❤/i;
const norm=x=>x==="angry"?"angry":/^(happy|love|laugh|excited|proud|grateful|wow|sparkle|wink)$/.test(x)?"happy":"normal";
const detect=t=>ANGRY.test(t)?"angry":HAPPY.test(t)?"happy":"neutral";
const HTML='<div class="j"><i class="an"></i><div class="hd"><i class="e a"></i><i class="e b"></i><i class="mo"></i></div></div>';
const SVG='<svg viewBox="0 0 48 52"><rect x="22" y="2" width="4" height="10" fill="#8b93ff"/><circle cx="24" cy="4" r="4" fill="#5eead4"/><rect x="3" y="12" width="42" height="38" rx="19" fill="#8b93ff"/><circle cx="17" cy="29" r="4" fill="#11121a"/><circle cx="31" cy="29" r="4" fill="#11121a"/><rect x="19" y="39" width="10" height="3" rx="1.5" fill="#11121a"/></svg>';
function build(root,tgt,o){
 root.innerHTML=HTML;
 const hop=()=>{const j=root.querySelector(".j");j&&j.animate&&j.animate([{transform:"translateY(0)"},{transform:"translateY(-10px)"},{transform:"translateY(0)"}],260)};
 o.set=x=>{const m=norm(x);root.classList.remove("x-normal","x-happy","x-angry","x-neutral");root.classList.add("x-"+m);o.x=x};
 o.act=hop;o.react=x=>{if(norm(x)!=="normal")hop()};o.randomAct=()=>{};o.micro=()=>{};o.look=()=>{};o.fx=()=>{};
 return o}
window.XMM_MAS={EXPR:MOODS,ACT:["hop"],LOOK:[],MICRO:[],HTML,SVG,SVGHAT:"",detect,build,rnd:a=>a[Math.floor(Math.random()*a.length)],count:{expressions:3,animations:1,looksActs:1}};
})();
