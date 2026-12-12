/* dock.js v596 — keeps the mascot (#mas) on the chat input and gives it silly stunts:
   butterfly chase, jump-off + ladder climb, rocket trip, leaning in to watch you type (and sometimes falling off). */
(function(){
  /* ---------- keep mascot docked inside #in ---------- */
  function dock(){
    var inp=document.getElementById("in"),m=document.getElementById("mas");
    if(!inp||!m)return;
    if(m.parentNode!==inp){
      var plus=document.getElementById("plus");
      if(plus&&plus.parentNode===inp)plus.insertAdjacentElement("afterend",m);else inp.appendChild(m);
    }
    if(m.style.display==="none"&&!/flex|block/.test((document.getElementById("vo")||{style:{}}).style.display||""))m.style.display="";
  }
  dock();
  document.addEventListener("DOMContentLoaded",dock);
  addEventListener("load",dock);
  try{new MutationObserver(dock).observe(document.body,{childList:true,subtree:true})}catch(e){}

  /* ---------- stunts ---------- */
  var reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
  var busyAct=false,cur=null,lean=0,slipLean=24,lastType=0,watching=false,lastFall=0,leanDecided=false,tClick=[];
  var $=function(id){return document.getElementById(id)};
  var sleep=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
  var rnd=function(a,b){return a+Math.random()*(b-a)};
  var pick=function(a){return a[Math.floor(Math.random()*a.length)]};
  /* transform builder: x,y px, r deg (tilt), sx/sy scale (1 = normal size), ry deg (3D spin) */
  function T(x,y,r,sx,sy,ry){return "perspective(240px) translate("+x+"px,"+y+"px) rotate("+(r||0)+"deg) rotateY("+(ry||0)+"deg) scale("+(.8*(sx==null?1:sx))+","+(.8*(sy==null?1:sy))+")"}
  function mas(){return $("mas")}
  function visible(){var m=mas();if(!m||!m.getClientRects().length)return false;var vo=$("vo");if(vo&&/flex|block/.test(vo.style.display||""))return false;return getComputedStyle(m).display!=="none"}
  function canAct(){return !reduce&&!busyAct&&!document.hidden&&visible()&&innerHeight>320}

  /* play a keyframe list; the new animation takes over from the previous one without a flicker */
  function play(frames,dur,opts){
    var m=mas();
    var a=m.animate(frames,Object.assign({duration:dur,fill:"forwards",easing:"linear"},opts||{}));
    if(cur&&cur!==a)try{cur.cancel()}catch(e){}
    cur=a;return a.finished.catch(function(){});
  }
  function reset(){
    var m=mas();if(cur){try{cur.cancel()}catch(e){}cur=null}
    if(m){m.style.transform="";m.style.opacity="";clearLook();m.classList.remove("dk-x")}
  }
  function clearLook(){var m=mas();if(m)m.classList.remove("m-lookl","m-lookr","m-looku","m-lookd")}
  function look(dx,dy){
    var m=mas();if(!m)return;clearLook();
    if(dx<-8)m.classList.add("m-lookl");else if(dx>8)m.classList.add("m-lookr");
    if(dy<-8)m.classList.add("m-looku");else if(dy>8)m.classList.add("m-lookd");
  }
  var prevX=null;
  function face(x){
    var m=mas();if(!m)return;
    if(prevX===null){var c=[].slice.call(m.classList).filter(function(k){return /^x-/.test(k)})[0];prevX=c||"x-neutral"}
    [].slice.call(m.classList).forEach(function(k){if(/^x-/.test(k))m.classList.remove(k)});
    m.classList.add(x||prevX);if(!x)prevX=null;
  }
  function glyph(g){
    var m=mas(),f=m&&m.querySelector(".fx");if(!f)return;
    f.textContent=g;m.classList.remove("fxon");void m.offsetWidth;m.classList.add("fxon");
    setTimeout(function(){m.classList.remove("fxon")},1700);
  }
  function geo(){
    var inp=$("in"),m=mas(),r=inp.getBoundingClientRect();
    var cx=r.left+m.offsetLeft+23,bottom=r.top+m.offsetTop+56;
    var D=Math.max(70,innerHeight-bottom-8);
    return {cx:cx,bottom:bottom,top:bottom-45,D:D};
  }
  /* speech bubble above a point */
  function say(text,x,y,ms){
    var b=document.createElement("div");b.className="dk-say";b.textContent=text;document.body.appendChild(b);
    function place(){b.style.left=Math.min(innerWidth-70,Math.max(70,x))+"px";b.style.top=y+"px"}
    place();requestAnimationFrame(function(){b.classList.add("on")});
    var o={set:function(t){b.textContent=t;place()},at:function(nx,ny){x=nx;y=ny;place()},remove:function(){b.classList.remove("on");setTimeout(function(){b.remove()},220)}};
    if(ms)setTimeout(o.remove,ms);
    return o;
  }
  function cheer(){var m=mas();if(m)m.dispatchEvent(new MouseEvent("click",{bubbles:true}))}

  /* ===== 1) jump off the input (or slip off while leaning), land, ladder back up ===== */
  async function fallAndClimb(mode){            /* mode: "jump" | "slip" */
    var m=mas(),g=geo(),D=g.D,dir=mode==="slip"?-1:1;
    if(mode==="jump"){
      var room=innerWidth-(g.cx+19)-6;dir=room>=30?1:-1;
    }
    var wy=Math.min(26,Math.max(6,dir>0?innerWidth-(g.cx+19)-6:g.cx-19-6));   /* how far it travels sideways */
    m.style.transition="none";
    if(mode==="jump"){
      face("x-nervous");look(dir*20,20);
      /* shuffle to the edge, peek down, wobble */
      await play([{transform:T(0,0,0)},{transform:T(dir*4,0,dir*6)},{transform:T(dir*8,-2,-dir*4)},{transform:T(dir*10,0,dir*10)},{transform:T(dir*10,0,dir*14)},{transform:T(dir*10,0,dir*4)}],900,{easing:"ease-in-out"});
      var b=say(pick(["Ohh... that's far.","Watch this.","I can fly. Probably."]),g.cx,g.top-6);
      await sleep(650);b.remove();
      face("x-determined");look(dir*20,0);
      await play([{transform:T(dir*10,0,dir*4)},{transform:T(dir*10,3,dir*4,1.1,.7)}],220,{easing:"ease-out"});
    }else{
      face("x-scared");look(-20,20);
      await play([{transform:T(-slipLean*.28,0,-slipLean)},{transform:T(-4,1,-52),offset:.55,easing:"ease-in"},{transform:T(-10,2,-84)}],650,{easing:"ease-in"});
    }
    /* fall */
    var sx=dir*(mode==="jump"?wy+6:wy+14);
    var spin=dir*(mode==="jump"?720:-720)*(mode==="jump"?1:-1);
    var up=mode==="jump"?-34:0;
    var fr=mode==="jump"
      ?[{transform:T(dir*10,3,dir*4,1.1,.7)},{transform:T(dir*(10+wy*.4),up,dir*120,1,1.05),offset:.22,easing:"ease-out"},{transform:T(dir*(10+wy),D*.0+up*.5,dir*300),offset:.38,easing:"ease-in"},{transform:T(sx,D,spin)}]
      :[{transform:T(-10,2,-84)},{transform:T(sx,D*.25,-200),offset:.3,easing:"ease-in"},{transform:T(sx-6,D,-720)}];
    var fallMs=Math.min(1500,520+D*1.1);
    face("x-scared");look(0,20);
    await play(fr,fallMs,{easing:"cubic-bezier(.45,.05,.9,.55)"});
    /* land: squash, bounce, settle */
    glyph("💫");face("x-dizzy");
    await play([{transform:T(sx,D,spin,1.25,.45)},{transform:T(sx,D-22,spin,.9,1.1),offset:.4,easing:"ease-out"},{transform:T(sx,D,spin,1.1,.8),offset:.7,easing:"ease-in"},{transform:T(sx,D,spin,1,1)}],620);
    var s1=say(pick(["I meant to do that.","Ouch.","Gravity: 1, me: 0.","That went well."]),g.cx+sx,g.bottom+D-50);
    await sleep(1300);s1.remove();
    /* ladder */
    face("x-curious");look(0,-20);
    var lad=document.createElement("div");lad.className="dk-ladder";
    var lx=g.cx+sx;lad.style.left=(lx-15)+"px";lad.style.top=(g.bottom-12)+"px";lad.style.height=(D+12)+"px";
    document.body.appendChild(lad);requestAnimationFrame(function(){requestAnimationFrame(function(){lad.classList.add("on")})});
    await sleep(520);
    /* climb */
    var n=Math.max(6,Math.ceil(D/20)),stepMs=Math.min(280,3600/n),h=D/n,cf=[];
    cf.push({transform:T(sx,D,0)});
    /* hop onto the ladder, centred on it (slide x to 0 relative to rest stays the ladder's x = sx) */
    for(var i=0;i<n;i++){
      var y0=D-i*h,y1=D-(i+1)*h,k=(i%2?1:-1);
      cf.push({transform:T(sx+k*2,y0-h*.55-3,k*7),offset:(i*2+1)/(2*n)});
      cf.push({transform:T(sx,y1,0),offset:(i*2+2)/(2*n)});
    }
    cf[0].offset=0;
    face("x-determined");
    await play(cf,n*stepMs,{easing:"ease-out"});
    /* hop over the edge to the rest spot */
    await play([{transform:T(sx,0,0)},{transform:T(sx*.5,-18,dir*-10),offset:.5,easing:"ease-out"},{transform:T(0,0,0,1.15,.8),offset:.82,easing:"ease-in"},{transform:T(0,0,0)}],420);
    lad.classList.remove("on");
    face();glyph("✨");cheer();
    var s2=say(pick(["Back on top.","Nobody saw that.","Ta-da!"]),g.cx,g.top-6);
    await sleep(1300);s2.remove();
    lad.remove();
  }

  /* ===== 2) butterfly: it flutters around, the mascot spins trying to catch it ===== */
  async function butterfly(){
    var m=mas(),g=geo();
    var bf=document.createElement("div");bf.className="dk-bf";bf.innerHTML='<i class="l"></i><i class="r"></i><b></b>';
    document.body.appendChild(bf);
    var cx=g.cx,cy=g.top+16,t0=performance.now(),dur=4600,landT=.78,stay=1100,ang0=rnd(0,6.28);
    face("x-curious");
    var done=false,pos={x:cx+60,y:cy-30};
    function frame(now){
      var t=(now-t0)/dur;if(t>1)t=1;
      var th=ang0+t*Math.PI*2*2.4,R=70*(1-.55*Math.min(1,t/landT));
      var x=cx+R*Math.cos(th)+Math.sin(th*5)*5,y=cy-18+R*.55*Math.sin(th)+Math.cos(th*4)*5;
      if(t>=landT){var q=Math.min(1,(t-landT)/(1-landT));x=x*(1-q)+(cx+6)*q;y=y*(1-q)+(g.top-14)*q}
      pos.x=x;pos.y=y;bf.style.transform="translate("+(x-8)+"px,"+(y-6)+"px)";
      look(x-cx,y-(g.top+10));
      if(t<1&&!done)requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    /* spin in place + little hops while it chases */
    var spinFrames=[],S=4;
    for(var i=0;i<=S;i++)spinFrames.push({transform:T(0,i%2?-10:0,0,1,1,i*360),offset:i/S,easing:"ease-in-out"});
    await play(spinFrames,dur*.5);
    var sp2=[{transform:T(0,0,0,1,1,1440)},{transform:T(8,-12,6,1,1,1800),offset:.35,easing:"ease-out"},{transform:T(-8,-12,-6,1,1,2160),offset:.7,easing:"ease-out"},{transform:T(0,0,0,1,1,2520)}];
    await play(sp2,dur*.34,{easing:"ease-in-out"});
    /* butterfly landed on its hat */
    glyph("💕");face("x-love");look(0,-20);
    await play([{transform:T(0,0,0,1,1,2520)},{transform:T(0,0,0,1,1,2520)}],stay);
    /* flies away, mascot waves bye (hop) */
    done=true;
    var s=say("Bye, friend!",g.cx,g.top-30);
    var t1=performance.now(),sx0=pos.x,sy0=pos.y;
    await new Promise(function(res){
      (function fly(now){
        var q=(now-t1)/900;if(q>1)q=1;
        var x=sx0+q*q*160+Math.sin(q*14)*6,y=sy0-q*140-Math.sin(q*9)*8;
        bf.style.transform="translate("+(x-8)+"px,"+(y-6)+"px)";bf.style.opacity=String(1-q*q);
        if(q<1)requestAnimationFrame(fly);else res();
      })(performance.now());
    });
    bf.remove();
    face();cheer();
    await play([{transform:T(0,0,0,1,1,2520)},{transform:T(0,0,0,1,1,2880)}],380,{easing:"ease-out"});
    await sleep(500);s.remove();
  }

  /* ===== 3) rocket: lands next to it, mascot hops in, blasts off, comes back from above ===== */
  async function rocket(){
    var m=mas(),g=geo();
    var side=g.cx-56>24?-1:1,rx=g.cx+side*50;
    var r=document.createElement("div");r.className="dk-rocket";
    r.innerHTML='<div class="fl"></div><div class="fn a"></div><div class="fn b"></div><div class="bd"></div><div class="nz"></div><div class="wn"></div>';
    r.style.left=(rx-12)+"px";r.style.top=(g.bottom-50+2)+"px";document.body.appendChild(r);
    var rk=function(fr,d,o){return r.animate(fr,Object.assign({duration:d,fill:"forwards",easing:"linear"},o||{})).finished.catch(function(){})};
    var away=g.bottom+140;
    /* landing */
    r.classList.add("fire");face("x-surprised");look(side*20,-20);
    await rk([{transform:"translateY("+(-away)+"px)"},{transform:"translateY(0)"}],900,{easing:"cubic-bezier(.15,.7,.3,1)"});
    r.classList.remove("fire");
    var s=say(pick(["A taxi!","Finally, a lift.","Space time."]),g.cx,g.top-6);
    await sleep(900);s.remove();
    /* hop in */
    face("x-happy");
    var dx=side*50;
    await play([{transform:T(0,0,0)},{transform:T(dx*.4,-22,side*8),offset:.3,easing:"ease-out"},{transform:T(dx*.8,0,0),offset:.55,easing:"ease-in"},{transform:T(dx*.95,-20,side*10,.9,.9),offset:.8,easing:"ease-out"},{transform:T(dx,-18,0,.2,.2),offset:1}],900);
    m.style.opacity="0";
    cur&&cur.cancel();cur=null;
    m.style.transform=T(dx,-18,0,.2,.2);
    /* countdown */
    var cd=say("3",rx,g.bottom-56);
    await sleep(650);cd.set("2");await sleep(650);cd.set("1");
    r.classList.add("fire");
    rk([{transform:"translateX(0)"},{transform:"translateX(-1.5px)"},{transform:"translateX(1.5px)"},{transform:"translateX(-1.5px)"},{transform:"translateX(0)"}],360,{iterations:3});
    await sleep(900);cd.set("🚀");r.classList.add("big");
    setTimeout(cd.remove,500);
    await rk([{transform:"translateY(0)"},{transform:"translateY(-6px)",offset:.15,easing:"ease-in"},{transform:"translateY("+(-away)+"px)"}],1150,{easing:"cubic-bezier(.55,0,1,.6)"});
    r.remove();
    /* up there */
    var top=say("xmm has left the page",innerWidth/2,70);
    await sleep(2200);top.remove();
    /* fall back in from the top, spinning, thud */
    m.style.transition="none";m.style.opacity="";
    face("x-scared");
    var Y=-(g.bottom+90);
    await play([{transform:T(0,Y,0,1,1,0),opacity:1},{transform:T(0,Y*.5,180,1,1,0),offset:.5,easing:"ease-in",opacity:1},{transform:T(0,0,720,1,1,0),opacity:1}],900,{easing:"cubic-bezier(.4,0,.9,.6)"});
    glyph("💫");
    await play([{transform:T(0,0,720,1.3,.4)},{transform:T(0,-24,720,.9,1.1),offset:.45,easing:"ease-out"},{transform:T(0,0,720,1.1,.8),offset:.75,easing:"ease-in"},{transform:T(0,0,720,1,1)}],620);
    face();cheer();
    var b=say("Back. Space is overrated.",g.cx,g.top-6);
    await sleep(1500);b.remove();
  }

  /* ===== runner ===== */
  var STUNTS={jump:function(){return fallAndClimb("jump")},slip:function(){return fallAndClimb("slip")},butterfly:butterfly,rocket:rocket};
  async function run(name){
    if(!canAct())return false;
    busyAct=true;var m=mas();
    lean=0;try{m.style.transform="";clearLook()}catch(e){}
    try{await STUNTS[name]()}catch(e){try{console.warn("mascot stunt failed",e)}catch(_){}}
    finally{
      try{
        if(cur){await play([{transform:getComputedStyle(m).transform},{transform:T(0,0,0)}],200)}
      }catch(e){}
      reset();face();m.style.transition="";
      document.querySelectorAll(".dk-ladder,.dk-bf,.dk-rocket,.dk-say").forEach(function(n){n.remove()});
      busyAct=false;
    }
    return true;
  }
  window.xmmMascotStunt=function(n){return run(n||pick(["jump","butterfly","rocket"]))};

  /* random schedule */
  function schedule(){
    setTimeout(async function(){
      if(canAct()&&Date.now()-lastType>6000){
        var r=Math.random();
        await run(r<.34?"butterfly":r<.68?"jump":"rocket");
      }
      schedule();
    },rnd(35000,75000));
  }
  /* first stunt a bit sooner so you can see it */
  setTimeout(async function(){if(canAct()&&Date.now()-lastType>6000)await run(pick(["butterfly","jump"]))},rnd(14000,22000));
  schedule();

  /* five quick clicks on the mascot = stunt on demand */
  document.addEventListener("click",function(e){
    var m=mas();if(!m||!e.isTrusted||!m.contains(e.target))return;
    var n=Date.now();tClick=tClick.filter(function(t){return n-t<1600});tClick.push(n);
    if(tClick.length>=5){tClick=[];run(pick(["jump","butterfly","rocket"]))}
  },true);

  /* ===== leaning in to watch you type ===== */
  function applyLean(){
    var m=mas();if(!m||busyAct)return;
    if(lean<=0){m.style.transform="";clearLook();return}
    m.style.transform=T(-lean*.28,0,-lean);
  }
  function onType(){
    if(reduce||busyAct)return;
    var now=Date.now();
    if(now-lastType>5000){watching=Math.random()<.65;leanDecided=false}
    lastType=now;
    if(!watching||!visible())return;
    look(-20,20);
    lean=Math.min(30,lean+rnd(2.4,3.8));applyLean();
    if(lean>=22&&!leanDecided){
      leanDecided=true;
      if(now-lastFall>45000&&Math.random()<.5){
        lastFall=now;slipLean=lean;
        run("slip");
      }else{var m=mas(),g=geo(),b=say(pick(["Whoa...","Almost fell!","Too much text."]),g.cx,g.top-6,1100);lean=14;applyLean()}
    }
  }
  function bindTA(){
    var ta=$("ta");if(!ta||ta._dk)return;ta._dk=1;
    ta.addEventListener("input",onType);
  }
  bindTA();document.addEventListener("DOMContentLoaded",bindTA);addEventListener("load",bindTA);
  setInterval(function(){
    if(busyAct||lean<=0)return;
    if(Date.now()-lastType>1400){lean=Math.max(0,lean-2.2);applyLean();if(lean<=0)watching=false}
  },260);
})();
