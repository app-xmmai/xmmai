/* voice-simple.js – simple 2-button voice mode only. Removes old layers. Requests mic on any device. */
(function(){
  "use strict";
  var STYLE_ID = "xmm-voice-simple-css";
  var ROOT_ID = "xmmVoiceSimple";
  var micStream = null;

  function ensureCss(){
    if(document.getElementById(STYLE_ID)) return;
    var s = document.createElement("style");
    s.id = STYLE_ID;
    s.textContent = [
      "#"+ROOT_ID+"{position:fixed;inset:0;z-index:2147483000;background:#0b0b10;color:#fff;",
      "display:flex;flex-direction:column;align-items:center;justify-content:flex-end;",
      "padding:0 24px calc(env(safe-area-inset-bottom,0px) + 36px);",
      "font-family:-apple-system,BlinkMacSystemFont,system-ui,sans-serif}",
      "#"+ROOT_ID+"[hidden]{display:none!important}",
      "#"+ROOT_ID+" .vs-status{position:absolute;top:calc(env(safe-area-inset-top,0px) + 28px);left:16px;right:16px;",
      "text-align:center;font-size:14px;color:#8d8d93;min-height:20px}",
      "#"+ROOT_ID+" .vs-hint{margin-bottom:28px;font-size:15px;color:#8d8d93}",
      "#"+ROOT_ID+" .vs-row{display:flex;align-items:center;justify-content:center;gap:28px;width:100%;max-width:360px}",
      "#"+ROOT_ID+" .vs-mic{width:88px;height:88px;border-radius:50%;border:0;padding:0;cursor:pointer;",
      "background:#f4f4f5;color:#111;display:grid;place-items:center;",
      "box-shadow:0 10px 32px rgba(0,0,0,.45);touch-action:none;-webkit-user-select:none;user-select:none}",
      "#"+ROOT_ID+" .vs-mic svg{width:36px;height:36px;pointer-events:none}",
      "#"+ROOT_ID+" .vs-mic.on,#"+ROOT_ID+" .vs-mic:active{",
      "background:linear-gradient(135deg,#2f8bff,#8a5bff);color:#fff;",
      "box-shadow:0 0 0 10px rgba(80,140,255,.2),0 12px 36px rgba(60,120,255,.45);transform:scale(1.06)}",
      "#"+ROOT_ID+" .vs-cancel{width:64px;height:64px;border-radius:50%;border:1px solid rgba(255,255,255,.14);",
      "padding:0;cursor:pointer;background:rgba(255,255,255,.1);color:#fff;display:grid;place-items:center}",
      "#"+ROOT_ID+" .vs-cancel svg{width:26px;height:26px;pointer-events:none}",
      "#"+ROOT_ID+" .vs-cancel:active{background:rgba(255,70,90,.9);transform:scale(.96)}",
      /* hard-remove old voice UI while simple is open */
      "html.xmm-vs-on #clVoice,html.xmm-vs-on #vo,",
      "html.xmm-vs-on #clVoice *,html.xmm-vs-on #vo *,",
      "html.xmm-vs-on .cl-vdock,html.xmm-vs-on .cl-vmid,html.xmm-vs-on .cl-vglow,",
      "html.xmm-vs-on .v6bar,html.xmm-vs-on .v6pill,html.xmm-vs-on .v6p,html.xmm-vs-on .v6t,",
      "html.xmm-vs-on #vcap,html.xmm-vs-on #vst,html.xmm-vs-on #vtalk,html.xmm-vs-on #vback{",
      "display:none!important;visibility:hidden!important;opacity:0!important;",
      "pointer-events:none!important;width:0!important;height:0!important;overflow:hidden!important}"
    ].join("");
    document.head.appendChild(s);
  }

  function micSvg(){
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v4"/></svg>';
  }
  function xSvg(){
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  }

  function setStatus(msg){
    var el=document.querySelector("#"+ROOT_ID+" .vs-status");
    if(el) el.textContent=msg||"";
  }

  function stopMic(){
    if(micStream){
      try{ micStream.getTracks().forEach(function(t){ t.stop(); }); }catch(e){}
      micStream=null;
    }
  }

  /* Request mic on ANY device – this triggers the browser permission popup */
  function requestMic(){
    setStatus("Allow microphone access…");
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
      // older webkit path (older iOS / Android)
      var legacy = navigator.getUserMedia || navigator.webkitGetUserMedia || navigator.mozGetUserMedia;
      if(!legacy){
        setStatus("Microphone not supported on this device");
        return Promise.reject(new Error("no getUserMedia"));
      }
      return new Promise(function(resolve,reject){
        legacy.call(navigator, {audio:true}, function(stream){
          micStream=stream; setStatus(""); resolve(stream);
        }, function(err){
          setStatus("Microphone blocked – enable it in settings");
          reject(err);
        });
      });
    }
    return navigator.mediaDevices.getUserMedia({
      audio:{
        echoCancellation:true,
        noiseSuppression:true,
        autoGainControl:true
      }
    }).then(function(stream){
      micStream=stream;
      setStatus("");
      return stream;
    }).catch(function(err){
      var name=(err && err.name)||"";
      if(name==="NotAllowedError" || name==="PermissionDeniedError"){
        setStatus("Microphone blocked – enable it in browser settings");
      } else if(name==="NotFoundError" || name==="DevicesNotFoundError"){
        setStatus("No microphone found");
      } else {
        setStatus("Microphone error – try again");
      }
      throw err;
    });
  }

  function stripOldLayers(){
    ["clVoice","vo","x827h","x827v"].forEach(function(id){
      var el=document.getElementById(id);
      if(!el) return;
      try{
        el.classList.remove("on","hold","talk","speak","conn");
        el.setAttribute("aria-hidden","true");
        el.style.cssText="display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;width:0!important;height:0!important";
        // remove children so old UI code can't paint anything
        while(el.firstChild) el.removeChild(el.firstChild);
      }catch(e){}
    });
  }

  function exit(){
    var root=document.getElementById(ROOT_ID);
    if(root) root.hidden=true;
    document.documentElement.classList.remove("xmm-vs-on");
    stopMic();
    try{ if(window.XMM_CLONE && XMM_CLONE.closeVoice) XMM_CLONE.closeVoice(); }catch(e){}
    try{ if(window.XMM_VOICE && XMM_VOICE.holdEnd) XMM_VOICE.holdEnd(); }catch(e){}
    try{ if(window.XMM_VOICE && XMM_VOICE.close) XMM_VOICE.close(); }catch(e){}
    try{
      var v=document.getElementById("clVoice");
      if(v){ v.classList.remove("on"); }
    }catch(e){}
    try{
      var vo=document.getElementById("vo");
      if(vo){ vo.classList.remove("on"); }
      var vb=document.getElementById("vback"); if(vb) vb.click();
    }catch(e){}
    stripOldLayers(); killHoldToSpeak();
  }

  function holdStart(){
    var b=document.querySelector("#"+ROOT_ID+" .vs-mic");
    if(b) b.classList.add("on");
    setStatus("Listening…");
    // ensure mic is live (permission already requested on open)
    var go=function(){
      try{ if(window.XMM_VOICE && XMM_VOICE.holdStart) XMM_VOICE.holdStart(); }catch(e){}
      try{
        var pp=document.getElementById("cvPtt");
        if(pp){
          pp.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,cancelable:true,pointerId:1}));
        }
      }catch(e){}
    };
    if(!micStream){
      requestMic().then(go).catch(function(){});
    } else {
      go();
    }
  }

  function holdEnd(){
    var b=document.querySelector("#"+ROOT_ID+" .vs-mic");
    if(b) b.classList.remove("on");
    setStatus("");
    try{ if(window.XMM_VOICE && XMM_VOICE.holdEnd) XMM_VOICE.holdEnd(); }catch(e){}
    try{
      var pp=document.getElementById("cvPtt");
      if(pp){
        pp.dispatchEvent(new PointerEvent("pointerup",{bubbles:true,cancelable:true,pointerId:1}));
      }
    }catch(e){}
  }

  function build(){
    ensureCss();
    var root=document.getElementById(ROOT_ID);
    if(!root){
      root=document.createElement("div");
      root.id=ROOT_ID;
      root.hidden=true;
      root.innerHTML=
        '<div class="vs-status"></div>'+
        '<div class="vs-hint">Hold to talk</div>'+
        '<div class="vs-row">'+
          '<button type="button" class="vs-cancel" aria-label="Cancel">'+xSvg()+'</button>'+
          '<button type="button" class="vs-mic" aria-label="Hold to talk">'+micSvg()+'</button>'+
        '</div>';
      document.body.appendChild(root);
      var mic=root.querySelector(".vs-mic");
      var cancel=root.querySelector(".vs-cancel");
      cancel.addEventListener("click", function(e){ e.preventDefault(); exit(); });
      var down=function(e){ e.preventDefault(); try{mic.setPointerCapture(e.pointerId)}catch(_){} holdStart(); };
      var up=function(){ holdEnd(); };
      mic.addEventListener("pointerdown", down);
      mic.addEventListener("pointerup", up);
      mic.addEventListener("pointercancel", up);
      mic.addEventListener("lostpointercapture", up);
      mic.addEventListener("contextmenu", function(e){ e.preventDefault(); });
      var sy=0,track=false;
      root.addEventListener("touchstart", function(e){ sy=e.touches[0].clientY; track=true; }, {passive:true});
      root.addEventListener("touchend", function(e){
        if(!track) return; track=false;
        if(sy - e.changedTouches[0].clientY > 70) exit();
      }, {passive:true});
    }
    return root;
  }

  function openSimple(){
    stripOldLayers(); killHoldToSpeak();
    var root=build();
    root.hidden=false;
    document.documentElement.classList.add("xmm-vs-on");
    // Always request mic on open so the system popup appears on every device
    requestMic().catch(function(){});
    // if old openVoice still runs, keep stripping
    setTimeout(stripOldLayers, 50);
    setTimeout(stripOldLayers, 300);
  }

  
  function killHoldToSpeak(){
    ["x827h","x827v"].forEach(function(id){
      var el=document.getElementById(id);
      if(el && el.parentNode) el.parentNode.removeChild(el);
    });
    try{ document.body.classList.remove("x827hm"); }catch(e){}
  }
  // keep removing if v829 recreates it
  setInterval(killHoldToSpeak, 400);

  function watch(){
    // intercept voice-open controls before old UI paints
    document.addEventListener("click", function(e){
      var t=e.target.closest && e.target.closest(
        "#gWave, [aria-label='Voice mode'], [aria-label=\"Voice mode\"], #vbtn, [data-act='voice']"
      );
      if(!t) return;
      // open simple UI immediately; strip old layers after their code runs
      setTimeout(openSimple, 0);
      setTimeout(openSimple, 40);
    }, true);

    // if anything still toggles .on on old roots, replace with simple
    var obs=new MutationObserver(function(){
      var cl=document.getElementById("clVoice");
      var vo=document.getElementById("vo");
      if((cl && cl.classList.contains("on")) || (vo && vo.classList.contains("on"))){
        openSimple();
      }
    });
    obs.observe(document.documentElement, {subtree:true, attributes:true, attributeFilter:["class"]});
  }

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", watch);
  else watch();

  window.XMM_VOICE_SIMPLE={open:openSimple, exit:exit, requestMic:requestMic};
})();
