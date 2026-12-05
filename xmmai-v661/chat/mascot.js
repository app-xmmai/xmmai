/* mascot.js v5.3.6 — expressions, acts, looks, mood reactions, Christmas hat. Loaded before term.js */
(()=>{
"use strict";
const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
/* ---- 32 expressions (eyes + mouth + brows + cheeks + fx glyph) ---- */
const EXPR=["neutral","happy","sad","wow","think","listen","curious","angry","scared","love","sleepy","wink","cool","laugh","cry","embarrassed","confused","proud","excited","bored","sick","dizzy","smug","worried","surprised","mischief","determined","grateful","shy","silly","nervous","sparkle"];
const FX={angry:"💢",scared:"😱",love:"❤",cry:"💧",sick:"🤢",dizzy:"💫",confused:"?",wow:"!",surprised:"!",excited:"✨",sparkle:"✨",proud:"⭐",grateful:"🙏",embarrassed:"💦",nervous:"💦",worried:"💦",think:"💭",mischief:"😈",laugh:"😂",bored:"…",sleepy:"z",cool:"😎",smug:"😏",silly:"🤪",shy:"💗",determined:"🔥",happy:"♪",curious:"?"};
/* ---- 60 body acts (keyframe step lists, transforms of the whole body) ---- */
const ACT={
 spin:["rotate(0)","rotate(360deg)",.7],flip:["rotateY(0)","rotateY(360deg)",.7],backflip:["rotate(0)","translateY(-24px) rotate(-360deg)","translateY(0) rotate(-360deg)",.8],
 shake:["translateX(0)","translateX(-5px)","translateX(5px)","translateX(-4px)","translateX(4px)","translateX(0)",.5],wiggle:["rotate(0)","rotate(-8deg)","rotate(8deg)","rotate(-6deg)","rotate(6deg)","rotate(0)",.6],
 nodyes:["translateY(0)","translateY(4px)","translateY(-2px)","translateY(4px)","translateY(0)",.7],shakeno:["rotate(0)","rotate(-10deg)","rotate(10deg)","rotate(-10deg)","rotate(10deg)","rotate(0)",.7],
 tiltl:["rotate(0)","rotate(-14deg)","rotate(-14deg)","rotate(0)",1.2],tiltr:["rotate(0)","rotate(14deg)","rotate(14deg)","rotate(0)",1.2],
 squish:["scale(1,1)","scale(1.2,.8)","scale(.92,1.1)","scale(1,1)",.5],stretch:["scale(1,1)","scale(.9,1.2)","scale(1,1)",.6],
 hop:["translateY(0)","translateY(-18px)","translateY(0)","translateY(-9px)","translateY(0)",.6],bigjump:["translateY(0) scale(1.1,.85)","translateY(-40px) scale(.9,1.15)","translateY(0) scale(1.1,.85)","translateY(0)",.7],
 jelly:["scale(1,1)","scale(1.25,.75)","scale(.8,1.2)","scale(1.1,.9)","scale(.95,1.05)","scale(1,1)",.8],vibrate:["translate(0,0)","translate(2px,1px)","translate(-2px,-1px)","translate(2px,-1px)","translate(-2px,1px)","translate(0,0)",.3],
 float:["translateY(0)","translateY(-8px)","translateY(0)",2.4],sway:["translateX(-6px) rotate(-3deg)","translateX(6px) rotate(3deg)","translateX(-6px) rotate(-3deg)",2],
 dance:["translateX(0) rotate(0)","translateX(-8px) rotate(-8deg)","translateX(0) rotate(0)","translateX(8px) rotate(8deg)","translateX(0) rotate(0)",.9],moonwalk:["translateX(0)","translateX(-14px)","translateX(-14px)","translateX(0)",1.2],
 peekl:["translateX(0)","translateX(-12px) rotate(-6deg)","translateX(-12px) rotate(-6deg)","translateX(0)",1.4],peekr:["translateX(0)","translateX(12px) rotate(6deg)","translateX(12px) rotate(6deg)","translateX(0)",1.4],
 zoom:["scale(1)","scale(1.35)","scale(1.35)","scale(1)",1],shrink:["scale(1)","scale(.7)","scale(.7)","scale(1)",1.2],grow:["scale(1)","scale(1.2)","scale(1)",.8],
 pulse:["scale(1)","scale(1.08)","scale(1)","scale(1.08)","scale(1)",1],heartbeat:["scale(1)","scale(1.14)","scale(1)","scale(1.14)","scale(1)",.9],wobble:["rotate(0)","rotate(-5deg) translateX(-4px)","rotate(3deg) translateX(3px)","rotate(-2deg) translateX(-1px)","rotate(0)",.8],
 swing:["rotate(0)","rotate(12deg)","rotate(-12deg)","rotate(8deg)","rotate(-8deg)","rotate(0)",1.2],roll:["translateX(0) rotate(0)","translateX(16px) rotate(360deg)","translateX(0) rotate(0)",1.1],
 cartwheel:["translateX(-10px) rotate(0)","translateX(10px) rotate(360deg)","translateX(0) rotate(360deg)",.9],fall:["rotate(0) translateY(0)","rotate(90deg) translateY(8px)","rotate(90deg) translateY(8px)","rotate(0) translateY(0)",1.8],
 faint:["rotate(0)","rotate(-80deg) translateY(10px)","rotate(-80deg) translateY(10px)","rotate(0)",2],shiver:["translateX(0)","translateX(-2px)","translateX(2px)","translateX(-2px)","translateX(2px)","translateX(0)",.35],
 wave:["rotate(0)","rotate(-10deg)","rotate(10deg)","rotate(-10deg)","rotate(0)",1],salute:["rotate(0)","rotate(-6deg)","rotate(-6deg)","rotate(0)",1],flex:["scale(1)","scale(1.18,1.05)","scale(1.18,1.05)","scale(1)",1],
 clap:["scale(1)","scale(.92,1.05)","scale(1)","scale(.92,1.05)","scale(1)",.6],bow:["rotate(0)","rotate(18deg) translateY(4px)","rotate(18deg) translateY(4px)","rotate(0)",1.2],yawn:["scale(1)","scale(1.06,1.1)","scale(1.06,1.1)","scale(1)",1.8],
 sneeze:["translateY(0)","translateY(-3px) scale(1.05)","translateY(6px) scale(.95)","translateY(0)",.6],hiccup:["translateY(0)","translateY(-6px)","translateY(0)",.25],blush:["scale(1)","scale(.96)","scale(1)",1],
 glow:["scale(1)","scale(1.04)","scale(1)",1.6],drift:["translate(0,0)","translate(8px,-4px)","translate(-8px,-2px)","translate(0,0)",3],bounce:["translateY(0)","translateY(-14px)","translateY(0)","translateY(-6px)","translateY(0)",.7],
 slide:["translateX(0)","translateX(18px)","translateX(0)","translateX(-18px)","translateX(0)",1.4],tremble:["rotate(0)","rotate(-1.5deg)","rotate(1.5deg)","rotate(-1.5deg)","rotate(1.5deg)","rotate(0)",.4],lean:["rotate(0)","rotate(8deg) translateX(4px)","rotate(8deg) translateX(4px)","rotate(0)",1.6],
 duck:["scale(1,1)","scale(1.1,.7) translateY(6px)","scale(1.1,.7) translateY(6px)","scale(1,1)",1],spring:["translateY(0) scaleY(.8)","translateY(-30px) scaleY(1.2)","translateY(0) scaleY(.85)","translateY(-8px)","translateY(0)",.9],twirl:["rotate(0) scale(1)","rotate(180deg) scale(.8)","rotate(360deg) scale(1)",.8],
 flop:["translateY(0)","translateY(8px) scale(1.15,.8)","translateY(8px) scale(1.15,.8)","translateY(0)",1.4],headbang:["rotate(0)","rotate(10deg)","rotate(-6deg)","rotate(10deg)","rotate(-6deg)","rotate(0)",.8],
 rockout:["translateY(0) rotate(0)","translateY(-6px) rotate(-6deg)","translateY(0) rotate(6deg)","translateY(-6px) rotate(-6deg)","translateY(0)",.9],tiptoe:["translateY(0)","translateY(-4px)","translateY(0)","translateY(-4px)","translateY(0)",1.2],
 skid:["translateX(0) rotate(0)","translateX(14px) rotate(10deg)","translateX(0) rotate(0)",.6],boing:["scale(1)","scale(1.3,.7)","scale(.75,1.3)","scale(1.1,.9)","scale(1)",.7],snowdance:["translateX(0) rotate(0)","translateX(-6px) rotate(-10deg) translateY(-6px)","translateX(6px) rotate(10deg) translateY(-6px)","translateX(0) rotate(0)",1.2]
};
/* ---- 18 looks (accessories, toggled as classes lk-*) ---- */
const LOOK=["glasses","shades","bowtie","scarf","headphones","mustache","crown","halo","antenna","cape","eyepatch","blush","freckles","monocle","bandage","tie","wings","sparkles"];
/* ---- 14 eye/mouth micro animations ---- */
const MICRO=["lookl","lookr","looku","lookd","roll","squint","widen","twitch","browup","browdn","pout","grin","gasp","tongue"];
/* ---- inject keyframes + css ---- */
let css="";const names=Object.keys(ACT);
names.forEach(n=>{const a=ACT[n],d=a[a.length-1],s=a.slice(0,-1),k=s.map((t,i)=>Math.round(i/(s.length-1)*100)+"%{transform:"+t+"}").join("");
 css+="@keyframes a-"+n+"{"+k+"}.mas.a-"+n+" .j{animation:a-"+n+" "+d+"s ease-in-out 1!important}";});
/* expression-specific loops (each expression gets its own gentle body animation = 32 more) */
const LOOPS={angry:"vibrate",scared:"shiver",worried:"tremble",nervous:"tremble",sad:"sway",cry:"hiccup",laugh:"jelly",happy:"hop",excited:"bounce",love:"heartbeat",proud:"flex",wow:"zoom",surprised:"boing",dizzy:"swing",sick:"wobble",sleepy:"sway",bored:"lean",embarrassed:"shrink",shy:"peekl",smug:"tiltr",mischief:"wiggle",silly:"twirl",cool:"slide",determined:"pulse",grateful:"bow",wink:"wiggle",curious:"tiltl",confused:"tiltr",think:"sway",listen:"tiltl",sparkle:"glow",neutral:"float"};
EXPR.forEach(x=>{const n=LOOPS[x]||"float";css+=".mas.x-"+x+".lp .j{animation:a-"+n+" "+(ACT[n][ACT[n].length-1]*1.6).toFixed(2)+"s ease-in-out infinite}";});
/* fx glyph animations */
css+="@keyframes fxp{0%{opacity:0;transform:translateY(6px) scale(.6)}25%{opacity:1;transform:translateY(0) scale(1)}80%{opacity:1}100%{opacity:0;transform:translateY(-10px) scale(1.1)}}@keyframes fxs{0%,100%{transform:scale(1)}50%{transform:scale(1.25)}}";
css+=".mas.bounce.lp .j{animation:none}.mas .fx{position:absolute;right:-6px;top:-14px;font-size:14px;opacity:0;pointer-events:none;line-height:1;z-index:3}.mas.fxon .fx{animation:fxp 1.6s ease-out 1}";
/* parts */
css+=".mas .br{position:absolute;top:8px;width:10px;height:3px;background:#1b1a19;opacity:0;transition:all .25s ease}.mas .br.a{left:10px}.mas .br.b{left:27px}";
css+=".mas .ck{position:absolute;top:27px;width:7px;height:4px;background:#ff8fa3;opacity:0;transition:opacity .25s}.mas .ck.a{left:5px}.mas .ck.b{left:34px}";
css+=".mas .tr{position:absolute;top:27px;width:3px;height:8px;background:#8ab4f8;opacity:0;transition:opacity .25s}.mas .tr.a{left:14px}.mas .tr.b{left:30px}";
css+=".mas .sw{position:absolute;left:38px;top:6px;width:4px;height:6px;background:#8ab4f8;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;opacity:0;transition:opacity .25s}";
css+=".mas .e{transition:height .22s ease,top .22s ease,width .22s ease,transform .12s ease,border-radius .22s ease}.mas .mo{transition:all .25s ease}";
/* expressions */
const E=(x,rules)=>{css+=rules.split("|").map(r=>".mas.x-"+x+r).join("")};
css+=".mas.x-angry .br,.mas.x-scared .br,.mas.x-worried .br,.mas.x-sad .br,.mas.x-determined .br,.mas.x-mischief .br,.mas.x-nervous .br,.mas.x-smug .br,.mas.x-confused .br,.mas.x-curious .br,.mas.x-surprised .br,.mas.x-wow .br,.mas.x-sick .br{opacity:1}";
css+=".mas.x-angry .br.a,.mas.x-determined .br.a,.mas.x-mischief .br.a{transform:rotate(18deg);top:9px}.mas.x-angry .br.b,.mas.x-determined .br.b,.mas.x-mischief .br.b{transform:rotate(-18deg);top:9px}";
css+=".mas.x-sad .br.a,.mas.x-worried .br.a,.mas.x-scared .br.a,.mas.x-nervous .br.a{transform:rotate(-16deg);top:9px}.mas.x-sad .br.b,.mas.x-worried .br.b,.mas.x-scared .br.b,.mas.x-nervous .br.b{transform:rotate(16deg);top:9px}";
css+=".mas.x-surprised .br,.mas.x-wow .br{top:3px}.mas.x-confused .br.b,.mas.x-curious .br.b{top:3px;transform:rotate(-10deg)}.mas.x-smug .br.a{transform:rotate(-8deg)}.mas.x-sick .br{transform:rotate(0);top:10px;background:#5b7a3a}";
css+=".mas.x-embarrassed .ck,.mas.x-shy .ck,.mas.x-love .ck,.mas.x-grateful .ck,.mas.x-happy .ck,.mas.x-blush .ck{opacity:1}.mas.x-cry .tr,.mas.x-sad .tr{opacity:1}.mas.x-cry .tr{animation:fxs .6s infinite}.mas.x-nervous .sw,.mas.x-worried .sw,.mas.x-embarrassed .sw,.mas.x-scared .sw{opacity:1}";
/* eyes */
E("angry",".e{height:10px;top:18px}|.mo{opacity:1;width:14px;height:3px;left:16px;top:33px;transform:rotate(0)}");
E("scared",".e{height:18px;width:9px;top:10px}|.mo{opacity:1;width:14px;height:6px;left:16px;top:32px;background:none;border:3px solid #1b1a19;border-radius:3px}");
E("love",".e{height:12px;width:9px;top:14px;background:#e5484d;border-radius:50%}|.mo{opacity:1;width:14px;height:6px;left:16px;top:31px;background:none;border:3px solid #1b1a19;border-top:0;border-radius:0 0 9px 9px}");
E("sleepy",".e{height:3px;top:21px}|.mo{opacity:1;width:6px;height:6px;left:20px;top:32px;border-radius:50%}");
E("wink",".e.b{height:3px;top:21px}|.mo{opacity:1;width:14px;height:6px;left:16px;top:31px;background:none;border:3px solid #1b1a19;border-top:0;border-radius:0 0 9px 9px}");
E("cool",".e{height:8px;top:17px;width:9px}|.mo{opacity:1;width:12px;height:3px;left:17px;top:33px;transform:rotate(-6deg)}|.gl{opacity:1;background:#1b1a19cc;width:19px}");
E("laugh",".e{height:5px;top:19px;border-radius:6px 6px 0 0}|.mo{opacity:1;width:20px;height:10px;left:13px;top:29px;background:#1b1a19;border-radius:0 0 10px 10px}");
E("cry",".e{height:7px;top:19px}|.mo{opacity:1;width:14px;height:5px;left:16px;top:33px;background:none;border:3px solid #1b1a19;border-bottom:0;border-radius:9px 9px 0 0}");
E("embarrassed",".e{height:6px;top:20px}|.mo{opacity:1;width:9px;height:3px;left:19px;top:33px}");
E("confused",".e.a{height:8px;top:19px}|.e.b{height:15px;top:12px}|.mo{opacity:1;width:12px;height:3px;left:17px;top:33px;transform:rotate(-14deg)}");
E("proud",".e{height:6px;top:19px;border-radius:6px 6px 0 0}|.mo{opacity:1;width:14px;height:5px;left:16px;top:31px;background:none;border:3px solid #1b1a19;border-top:0;border-radius:0 0 9px 9px}");
E("excited",".e{height:16px;width:9px;top:11px}|.mo{opacity:1;width:16px;height:9px;left:15px;top:29px;background:#1b1a19;border-radius:0 0 9px 9px}");
E("bored",".e{height:5px;top:21px}|.mo{opacity:1;width:12px;height:3px;left:17px;top:34px}");
E("sick",".e{height:7px;top:20px}|.mo{opacity:1;width:16px;height:5px;left:15px;top:33px;background:none;border:3px solid #1b1a19;border-bottom:0;border-radius:9px 9px 0 0}");
E("dizzy",".e{height:10px;width:10px;top:16px;border-radius:50%;animation:a-spin .8s linear infinite}|.mo{opacity:1;width:10px;height:8px;left:18px;top:31px;border-radius:50%}");
E("smug",".e{height:6px;top:20px}|.mo{opacity:1;width:14px;height:5px;left:17px;top:32px;background:none;border:3px solid #1b1a19;border-top:0;border-radius:0 0 9px 9px;transform:rotate(-8deg)}");
E("worried",".e{height:14px;top:14px}|.mo{opacity:1;width:12px;height:4px;left:17px;top:33px;background:none;border:3px solid #1b1a19;border-bottom:0;border-radius:9px 9px 0 0}");
E("surprised",".e{height:15px;width:8px;top:12px}|.mo{opacity:1;width:6px;height:6px;left:20px;top:31px;border-radius:50%}");
E("mischief",".e{height:8px;top:19px}|.mo{opacity:1;width:18px;height:6px;left:14px;top:31px;background:none;border:3px solid #1b1a19;border-top:0;border-radius:0 0 9px 9px}");
E("determined",".e{height:11px;top:16px}|.mo{opacity:1;width:14px;height:3px;left:16px;top:33px}");
E("grateful",".e{height:4px;top:21px;border-radius:6px 6px 0 0}|.mo{opacity:1;width:14px;height:5px;left:16px;top:31px;background:none;border:3px solid #1b1a19;border-top:0;border-radius:0 0 9px 9px}");
E("shy",".e{height:6px;top:21px;transform:translateX(-2px)}|.mo{opacity:1;width:7px;height:3px;left:20px;top:33px}");
E("silly",".e.a{height:16px;width:9px;top:11px}|.e.b{height:7px;top:19px}|.mo{opacity:1;width:12px;height:8px;left:17px;top:31px;background:#e5484d;border-radius:0 0 6px 6px}");
E("nervous",".e{height:13px;top:14px}|.mo{opacity:1;width:14px;height:3px;left:16px;top:33px;transform:rotate(4deg)}");
E("sparkle",".e{height:13px;width:9px;top:13px;background:#f5be4f;border-radius:50%}|.mo{opacity:1;width:14px;height:6px;left:16px;top:31px;background:none;border:3px solid #1b1a19;border-top:0;border-radius:0 0 9px 9px}");
/* micro anims on eyes */
css+=".mas.m-lookl .e{transform:translateX(-4px)!important}.mas.m-lookr .e{transform:translateX(4px)!important}.mas.m-looku .e{transform:translateY(-4px)!important}.mas.m-lookd .e{transform:translateY(4px)!important}.mas.m-roll .e{animation:a-spin .6s linear 1}.mas.m-squint .e{height:4px!important;top:21px!important}.mas.m-widen .e{height:17px!important;top:11px!important;width:9px!important}.mas.m-twitch .e.a{height:4px!important;top:21px!important}.mas.m-browup .br{opacity:1;top:3px}.mas.m-browdn .br{opacity:1;top:12px}.mas.m-pout .mo{opacity:1!important;width:8px!important;height:5px!important;left:19px!important;top:33px!important;border-radius:50%!important}.mas.m-grin .mo{opacity:1!important;width:20px!important;height:8px!important;left:13px!important;top:30px!important;background:none!important;border:3px solid #1b1a19!important;border-top:0!important;border-radius:0 0 10px 10px!important}.mas.m-gasp .mo{opacity:1!important;width:8px!important;height:10px!important;left:19px!important;top:30px!important;border-radius:50%!important}.mas.m-tongue .mo{opacity:1!important;width:12px!important;height:8px!important;left:17px!important;top:32px!important;background:#e5484d!important;border-radius:0 0 6px 6px!important}";
/* Christmas hat: always on, rides the body so it bounces with it */
css+=".mas .ht{position:absolute;left:0;top:-13px;width:46px;height:16px;z-index:2;pointer-events:none}.mas .ht i{position:absolute;display:block}.mas .ht .h1{left:6px;top:3px;width:34px;height:7px;background:#d62f2f}.mas .ht .h2{left:11px;top:-1px;width:24px;height:4px;background:#d62f2f}.mas .ht .h3{left:22px;top:-5px;width:12px;height:4px;background:#d62f2f}.mas .ht .h4{left:31px;top:-10px;width:8px;height:5px;background:#fff;animation:a-hop 1.8s ease-in-out infinite}.mas .ht .h5{left:-1px;top:10px;width:48px;height:6px;background:#f8f4ec}.mas.x-scared .ht,.mas.x-surprised .ht,.mas.x-wow .ht{transform:translateY(-3px)}.mas .ht{transition:transform .2s}";css+=".mas.slp .ht .h3{top:-3px}";
/* looks */
css+=".mas .lk{position:absolute;opacity:0;pointer-events:none;transition:opacity .25s}.mas.lk-glasses .lk.glasses,.mas.lk-shades .lk.shades,.mas.lk-bowtie .lk.bowtie,.mas.lk-scarf .lk.scarf,.mas.lk-headphones .lk.headphones,.mas.lk-mustache .lk.mustache,.mas.lk-crown .lk.crown,.mas.lk-halo .lk.halo,.mas.lk-antenna .lk.antenna,.mas.lk-cape .lk.cape,.mas.lk-eyepatch .lk.eyepatch,.mas.lk-blush .lk.blush,.mas.lk-freckles .lk.freckles,.mas.lk-monocle .lk.monocle,.mas.lk-bandage .lk.bandage,.mas.lk-tie .lk.tie,.mas.lk-wings .lk.wings,.mas.lk-sparkles .lk.sparkles{opacity:1}";
css+=".lk.glasses{left:7px;top:10px;width:32px;height:19px;border:2px solid #f0eee6;border-radius:3px}.lk.shades{left:6px;top:12px;width:34px;height:11px;background:#111;border-radius:2px}.lk.bowtie{left:15px;top:44px;width:16px;height:8px;background:#7c5cff;clip-path:polygon(0 0,45% 50%,0 100%,100% 100%,55% 50%,100% 0)}.lk.scarf{left:-1px;top:42px;width:48px;height:6px;background:#d62f2f}.lk.headphones{left:-3px;top:8px;width:52px;height:20px;border:4px solid #3a3836;border-bottom:0;border-radius:24px 24px 0 0}.lk.mustache{left:14px;top:29px;width:18px;height:5px;background:#3a2a1e;border-radius:3px 3px 8px 8px}.lk.crown{left:9px;top:-12px;width:28px;height:10px;background:#f5be4f;clip-path:polygon(0 100%,0 0,25% 50%,50% 0,75% 50%,100% 0,100% 100%)}.lk.halo{left:11px;top:-14px;width:24px;height:6px;border:2px solid #f5be4f;border-radius:50%}.lk.antenna{left:22px;top:-12px;width:2px;height:12px;background:#f0eee6}.lk.cape{left:-4px;top:12px;width:54px;height:34px;background:#b3262e;z-index:-1;border-radius:0 0 8px 8px}.lk.eyepatch{left:9px;top:11px;width:12px;height:14px;background:#111}.lk.blush{left:6px;top:27px;width:34px;height:5px;background:#ff8fa355}.lk.freckles{left:9px;top:28px;width:28px;height:4px;background:radial-gradient(#7a3f2a 1px,transparent 1.5px) 0 0/5px 4px}.lk.monocle{left:26px;top:11px;width:14px;height:14px;border:2px solid #f5be4f;border-radius:50%}.lk.bandage{left:30px;top:6px;width:10px;height:5px;background:#f0d9b5;transform:rotate(-20deg)}.lk.tie{left:21px;top:44px;width:5px;height:10px;background:#2b6cb0}.lk.wings{left:-10px;top:16px;width:66px;height:14px;border-left:8px solid #f0eee6aa;border-right:8px solid #f0eee6aa;border-radius:8px}.lk.sparkles{left:-6px;top:-4px;width:58px;height:50px;background:radial-gradient(#f5be4f 1.5px,transparent 2px) 0 0/16px 14px;animation:fxs 1.4s infinite}";
const st=document.createElement("style");st.id="mascot-css";st.textContent=css;document.head.appendChild(st);

/* ---- markup ---- */
const HAT='<div class="ht"><i class="h2"></i><i class="h3"></i><i class="h1"></i><i class="h4"></i><i class="h5"></i></div>';
const LKS=LOOK.map(l=>'<div class="lk '+l+'"></div>').join("");
const HTML='<div class="sh"></div><div class="j"><div class="bd"></div><div class="e a"></div><div class="e b"></div><div class="br a"></div><div class="br b"></div><div class="ck a"></div><div class="ck b"></div><div class="tr a"></div><div class="tr b"></div><div class="sw"></div><div class="mo"></div><div class="gl g1"></div><div class="gl g2"></div><div class="lg" style="left:8px"></div><div class="lg" style="left:33px"></div>'+LKS+HAT+'<div class="fx"></div></div><div class="z">z Z</div>';
/* static SVG version for welcome / login (46x56 body, hat drawn above it) */
const SVGHAT='<g transform="translate(3,-9)"><rect x="12" y="-2" width="18" height="6" fill="#d62f2f"/><rect x="26" y="-8" width="10" height="6" fill="#d62f2f"/><rect x="6" y="2" width="26" height="8" fill="#d62f2f"/><rect x="34" y="-8" width="7" height="7" fill="#fff"/><rect x="2" y="9" width="36" height="6" fill="#f8f4ec"/></g>';

/* ---- mood detection (conversation mood, 18 moods) ---- */
const RX=[
 ["angry",/\b(angry|furious|mad at|hate|stupid|idiot|useless|shut up|damn|wtf|annoying|pissed|terrible|worst)\b|😡|🤬|😠/i],
 ["scared",/\b(scared|afraid|terrified|fear|panic|help me|danger|emergency|creepy|horror|nightmare|threat)\b|😱|😨|😰/i],
 ["cry",/\b(crying|cry|heartbroken|miss (him|her|you)|lonely|depress|grief|lost (my|a)|died|passed away)\b|😭|😢/i],
 ["sad",/\b(sad|sorry|unfortunately|failed|cannot|can't|unable|bad day|tired of|upset|disappoint)\b|😞|😔|☹/i],
 ["love",/\b(love you|i love|adore|crush|valentine|beautiful|sweetheart|cute)\b|❤|😍|🥰|💕/i],
 ["laugh",/\b(haha+|lol|lmao|funny|joke|hilarious|rofl)\b|😂|🤣|😆/i],
 ["excited",/\b(yay|let'?s go|can'?t wait|so excited|awesome|amazing|incredible|epic|hooray|party|win(ner)?)\b|🎉|🥳|🚀/i],
 ["grateful",/\b(thanks?|thank you|thx|appreciate|grateful)\b|🙏/i],
 ["proud",/\b(proud|i did it|finished|achieved|passed|promoted|got the job|success)\b|🏆/i],
 ["confused",/\b(confused|don'?t understand|what do you mean|huh|makes no sense|lost me)\b|🤔|😕/i],
 ["worried",/\b(worried|anxious|nervous|stress(ed)?|deadline|exam|interview|afraid i)\b|😟|😬/i],
 ["sleepy",/\b(sleepy|tired|exhausted|good ?night|bed ?time|yawn)\b|😴|🥱/i],
 ["sick",/\b(sick|ill|fever|nausea|headache|flu|cold|cough|hurts?)\b|🤒|🤢/i],
 ["embarrassed",/\b(embarrass(ed|ing)|awkward|oops|my bad|cringe)\b|😳|🙈/i],
 ["bored",/\b(bored|boring|nothing to do|meh)\b|😑|🥱/i],
 ["mischief",/\b(prank|sneaky|trick|mischief|evil plan)\b|😈|😏/i],
 ["surprised",/\b(wow|whoa|omg|no way|really\?|unbelievable|what!?)\b|😮|😲|🤯/i],
 ["happy",/\b(hello|hi|hey|great|good|nice|glad|happy|welcome|cool|fun|merry|christmas|congrat\w*|yes)\b|😊|😄|🙂|👍|🎄|🎅/i]
];
function detect(t){t=String(t||"");for(const[x,r]of RX)if(r.test(t))return x;if(/!\s*$/.test(t.trim()))return"wow";if(/\?\s*$/.test(t.trim()))return"curious";return"neutral"}
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const ACTFOR={angry:["vibrate","shake","headbang"],scared:["shiver","duck","tremble"],cry:["hiccup","sway","flop"],sad:["sway","lean","flop"],love:["heartbeat","pulse","dance"],laugh:["jelly","bounce","rockout"],excited:["bigjump","spring","cartwheel","dance"],grateful:["bow","nodyes"],proud:["flex","grow","salute"],confused:["tiltl","tiltr","shakeno"],worried:["tremble","shiver"],sleepy:["yawn","sway"],sick:["wobble","faint"],embarrassed:["shrink","blush","peekl"],bored:["lean","yawn","sway"],mischief:["wiggle","peekr","skid"],surprised:["boing","zoom","hop"],happy:["hop","dance","wave","snowdance"],wow:["zoom","hop","boing"],curious:["tiltl","peekr","lean"],wink:["wiggle"],cool:["slide","moonwalk"],silly:["twirl","wobble"],shy:["peekl","shrink"],smug:["tiltr","flex"],determined:["pulse","flex"]};
const IDLE=["wave","wiggle","sway","stretch","yawn","hop","tiltl","tiltr","peekl","peekr","nodyes","tiptoe","float","drift","dance","snowdance","clap","hiccup","sneeze","salute","bow","twirl","squish","jelly"];

function build(root,tgt,o){
 root.innerHTML=HTML;root.classList.add("lp");
 const fx=root.querySelector(".fx");
 const rm=(re)=>{root.className=root.className.replace(re,"").replace(/\s+/g," ").trim()};
 o.act=(n,glyph)=>{if(reduce||o.asleep||!ACT[n])return;rm(/\ba-\w+/g);void root.offsetWidth;root.classList.add("a-"+n);const d=ACT[n][ACT[n].length-1]*1000;clearTimeout(o._at);o._at=setTimeout(()=>rm(/\ba-\w+/g),d+60);if(glyph)o.fx(glyph)};
 o.fx=g=>{fx.textContent=g;root.classList.remove("fxon");void root.offsetWidth;root.classList.add("fxon");clearTimeout(o._ft);o._ft=setTimeout(()=>root.classList.remove("fxon"),1700)};
 o.look=(l,on)=>{if(on===undefined)on=!root.classList.contains("lk-"+l);root.classList.toggle("lk-"+l,!!on)};
 o.micro=(m,ms)=>{rm(/\bm-\w+/g);root.classList.add("m-"+m);clearTimeout(o._mt);o._mt=setTimeout(()=>rm(/\bm-\w+/g),ms||700)};
 o.react=x=>{const a=ACTFOR[x];if(a&&x!=="neutral"&&x!=="think"&&x!=="listen"){o.act(rnd(a),FX[x])}};
 o.randomAct=()=>{const r=Math.random();if(r<.15)o.micro(rnd(MICRO));else if(r<.22){const l=rnd(LOOK);o.look(l);setTimeout(()=>o.look(l,false),5000)}else o.act(rnd(IDLE))};
 return o}
window.XMM_MAS={EXPR,ACT:Object.keys(ACT),LOOK,MICRO,HTML,SVGHAT,detect,build,rnd,
 count:{expressions:EXPR.length,animations:Object.keys(ACT).length+EXPR.length+MICRO.length+LOOK.length,looksActs:Object.keys(ACT).length+LOOK.length}};
})();
