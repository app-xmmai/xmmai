/* voice-simple.js – 2-button voice mode + live on-screen transcripts (you + AI) */
(function(){
  "use strict";
  var STYLE_ID = "xmm-voice-simple-css";
  var ROOT_ID = "xmmVoiceSimple";
  var micStream = null;
  var rec = null;
  var listening = false;
  var pollTimer = null;
  var lastAi = "";

  function ensureCss(){
    if(document.getElementById(STYLE_ID)) return;
    var s = document.createElement("style");
    s.id = STYLE_ID;
    s.textContent = [
      "#"+ROOT_ID+"{position:fixed;inset:0;z-index:2147483000;background:#0b0b10;color:#fff;",
      "display:flex;flex-direction:column;align-items:stretch;",
      "padding:calc(env(safe-area-inset-top,0px) + 16px) 18px calc(env(safe-area-inset-bottom,0px) + 28px);",
      "font-family:-apple-system,BlinkMacSystemFont,system-ui,sans-serif}",
      "#"+ROOT_ID+"[hidden]{display:none!important}",
      "#"+ROOT_ID+" .vs-status{text-align:center;font-size:13px;color:#8d8d93;min-height:18px;margin-bottom:8px;flex:none}",
      "#"+ROOT_ID+" .vs-log{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;",
      "display:flex;flex-direction:column;gap:12px;padding:8px 4px 16px}",
      "#"+ROOT_ID+" .vs-line{max-width:92%;padding:12px 16px;border-radius:18px;font-size:16px;line-height:1.45;word-break:break-word}",
      "#"+ROOT_ID+" .vs-line.user{align-self:flex-end;background:#2a2a2e;color:#f1f1f3;border-bottom-right-radius:6px}",
      "#"+ROOT_ID+" .vs-line.ai{align-self:flex-start;background:#1c1c22;color:#e8e8ec;border:1px solid rgba(255,255,255,.08);border-bottom-left-radius:6px}",
      "#"+ROOT_ID+" .vs-line.live{opacity:.75;border-style:dashed}",
      "#"+ROOT_ID+" .vs-hint{text-align:center;margin:10px 0 16px;font-size:14px;color:#8d8d93;flex:none}",
      "#"+ROOT_ID+" .vs-row{display:flex;align-items:center;justify-content:center;gap:28px;width:100%;flex:none}",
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
      "html.xmm-vs-on #clVoice,html.xmm-vs-on #vo,",
      "html.xmm-vs-on #clVoice *,html.xmm-vs-on #vo *,",
      "html.xmm-vs-on #x827h,html.xmm-vs-on #x827v,",
      "html.xmm-vs-on .cl-vdock,html.xmm-vs-on .cl-vmid,html.xmm-vs-on .cl-vglow,",
      "html.xmm-vs-on .v6bar,html.xmm-vs-on .v6pill,html.xmm-vs-on .v6p,html.xmm-vs-on .v6t,",
      "html.xmm-vs-on #vcap,html.xmm-vs-on #vst,html.xmm-vs-on #vtalk,html.xmm-vs-on #vback{",
      "display:none!important;visibility:hidden!important;opacity:0!important;",
      "pointer-events:none!important;width:0!important;height:0!important;overflow:hidden!important}",
      "html body #x827h,html body #x827v{display:none!important;visibility:hidden!important;pointer-events:none!important}"
    ].join("");
    document.head.appendChild(s);
  }

  function micSvg(){
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v4"/></svg>';
  }
  function xSvg(){
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  }

  function $(sel, root){ return (root||document).querySelector(sel); }

  function setStatus(msg){
    var el=$("#"+ROOT_ID+" .vs-status");
    if(el) el.textContent=msg||"";
  }

  function logEl(){ return $("#"+ROOT_ID+" .vs-log"); }

  function addLine(text, who, live){
    if(!text) return null;
    var log=logEl(); if(!log) return null;
    var div=document.createElement("div");
    div.className="vs-line "+who+(live?" live":"");
    div.textContent=text;
    log.appendChild(div);
    log.scrollTop=log.scrollHeight;
    return div;
  }

  function updateLive(who, text){
    var log=logEl(); if(!log) return;
    var live=log.querySelector(".vs-line."+who+".live");
    if(!text){ if(live) live.remove(); return; }
    if(live){ live.textContent=text; }
    else { addLine(text, who, true); }
    log.scrollTop=log.scrollHeight;
  }

  function finalizeLive(who){
    var log=logEl(); if(!log) return "";
    var live=log.querySelector(".vs-line."+who+".live");
    if(!live) return "";
    live.classList.remove("live");
    return live.textContent||"";
  }

  function stopMic(){
    if(micStream){
      try{ micStream.getTracks().forEach(function(t){ t.stop(); }); }catch(e){}
      micStream=null;
    }
  }

  function stopRec(){
    listening=false;
    if(rec){
      try{ rec.onresult=null; rec.onend=null; rec.onerror=null; rec.stop(); }catch(e){}
      rec=null;
    }
  }

  function requestMic(){
    setStatus("Allow microphone access…");
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
      var legacy=navigator.getUserMedia||navigator.webkitGetUserMedia||navigator.mozGetUserMedia;
      if(!legacy){
        setStatus("Microphone not supported on this device");
        return Promise.reject(new Error("no getUserMedia"));
      }
      return new Promise(function(resolve,reject){
        legacy.call(navigator,{audio:true},function(stream){
          micStream=stream; setStatus(""); resolve(stream);
        },function(err){
          setStatus("Microphone blocked – enable it in settings");
          reject(err);
        });
      });
    }
    return navigator.mediaDevices.getUserMedia({
      audio:{ echoCancellation:true, noiseSuppression:true, autoGainControl:true }
    }).then(function(stream){
      micStream=stream; setStatus(""); return stream;
    }).catch(function(err){
      var name=(err&&err.name)||"";
      if(name==="NotAllowedError"||name==="PermissionDeniedError")
        setStatus("Microphone blocked – enable it in browser settings");
      else if(name==="NotFoundError"||name==="DevicesNotFoundError")
        setStatus("No microphone found");
      else setStatus("Microphone error – try again");
      throw err;
    });
  }

  /* SpeechRecognition → type what you said on screen */
  function startListening(){
    var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){
      setStatus("Speech recognition not supported – hold still works if voice backend is available");
      return;
    }
    stopRec();
    rec=new SR();
    rec.lang=(navigator.language||"en-US");
    rec.interimResults=true;
    rec.continuous=true;
    listening=true;
    rec.onresult=function(ev){
      var interim="", final="";
      for(var i=ev.resultIndex;i<ev.results.length;i++){
        var r=ev.results[i];
        if(r.isFinal) final+=r[0].transcript;
        else interim+=r[0].transcript;
      }
      if(interim) updateLive("user", interim);
      if(final){
        updateLive("user", "");
        addLine(final.trim(), "user", false);
        // feed into the app input + send if possible so AI answers
        trySend(final.trim());
      }
    };
    rec.onerror=function(e){
      if(e.error==="not-allowed") setStatus("Microphone blocked");
    };
    rec.onend=function(){
      if(listening){
        try{ rec.start(); }catch(e){}
      }
    };
    try{ rec.start(); setStatus("Listening…"); }catch(e){ setStatus("Could not start listening"); }
  }

  function trySend(text){
    if(!text) return;
    try{
      var inputs=["x815in","ta","msg","#msg"].map(function(id){
        return id.charAt(0)==="#"?document.querySelector(id):document.getElementById(id);
      }).filter(Boolean);
      var inp=inputs.find(function(el){ return el && el.offsetParent!==null; })||inputs[0];
      if(inp){
        inp.value=text;
        inp.dispatchEvent(new Event("input",{bubbles:true}));
      }
      var send=document.getElementById("x815s")||document.getElementById("go")||document.getElementById("sendBtn");
      if(send) setTimeout(function(){ try{ send.click(); }catch(e){} }, 80);
    }catch(e){}
    // also drive XMM_VOICE if present
    try{ if(window.XMM_VOICE && XMM_VOICE.holdStart) XMM_VOICE.holdStart(); }catch(e){}
    try{ if(window.XMM_VOICE && XMM_VOICE.holdEnd) setTimeout(function(){ XMM_VOICE.holdEnd(); }, 100); }catch(e){}
  }

  /* Poll chat log / AI bubbles and type them on the voice screen */
  function pollAi(){
    if(document.getElementById(ROOT_ID) && document.getElementById(ROOT_ID).hidden) return;
    var text="";
    // try common AI message selectors
    var nodes=document.querySelectorAll(
      "#log .a, #log .bot, #msgs .m-bot .body, #viewChat .m-bot .body, .msgs .m-bot, #va, #clVoice .cl-vs"
    );
    if(nodes.length){
      var last=nodes[nodes.length-1];
      text=(last.innerText||last.textContent||"").trim();
    }
    // streaming token containers
    if(!text){
      var stream=document.querySelector("#log .stream, #msgs .streaming, .m-bot.streaming .body");
      if(stream) text=(stream.innerText||"").trim();
    }
    if(text && text!==lastAi){
      // if growing, update live; if new message, finalize previous and start new
      if(lastAi && text.indexOf(lastAi)===0){
        updateLive("ai", text);
      } else if(lastAi && lastAi.indexOf(text)===0){
        // shrink ignore
      } else {
        finalizeLive("ai");
        updateLive("ai", text);
      }
      lastAi=text;
      // if looks complete (no stream class), finalize
      var still=document.querySelector(".streaming, .stream");
      if(!still){ finalizeLive("ai"); }
    }
  }

  function stripOldLayers(){
    ["clVoice","vo","x827h","x827v"].forEach(function(id){
      var el=document.getElementById(id);
      if(!el) return;
      try{
        el.classList.remove("on","hold","talk","speak","conn");
        el.setAttribute("aria-hidden","true");
        el.style.cssText="display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;width:0!important;height:0!important";
        while(el.firstChild) el.removeChild(el.firstChild);
      }catch(e){}
    });
    try{ document.body.classList.remove("x827hm"); }catch(e){}
  }

  function killHoldToSpeak(){
    ["x827h","x827v"].forEach(function(id){
      var el=document.getElementById(id);
      if(el && el.parentNode) el.parentNode.removeChild(el);
    });
    try{ document.body.classList.remove("x827hm"); }catch(e){}
  }

  function exit(){
    var root=document.getElementById(ROOT_ID);
    if(root) root.hidden=true;
    document.documentElement.classList.remove("xmm-vs-on");
    listening=false;
    stopRec();
    stopMic();
    if(pollTimer){ clearInterval(pollTimer); pollTimer=null; }
    try{ if(window.XMM_CLONE && XMM_CLONE.closeVoice) XMM_CLONE.closeVoice(); }catch(e){}
    try{ if(window.XMM_VOICE && XMM_VOICE.holdEnd) XMM_VOICE.holdEnd(); }catch(e){}
    try{ if(window.XMM_VOICE && XMM_VOICE.close) XMM_VOICE.close(); }catch(e){}
    stripOldLayers();
    // restore voice button icons if they were swapped to keyboard
    try{
      document.querySelectorAll("#x815v,#k79v,#gWave").forEach(function(x){
        if(x.dataset && x.dataset.wav) x.innerHTML=x.dataset.wav;
      });
    }catch(e){}
  }

  function holdStart(){
    var b=$("#"+ROOT_ID+" .vs-mic");
    if(b) b.classList.add("on");
    setStatus("Listening…");
    var go=function(){ startListening(); };
    if(!micStream) requestMic().then(go).catch(function(){});
    else go();
  }

  function holdEnd(){
    var b=$("#"+ROOT_ID+" .vs-mic");
    if(b) b.classList.remove("on");
    // finalize any interim text
    finalizeLive("user");
    // keep recognition running so continuous conversation works; status only
    setStatus("");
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
        '<div class="vs-log" aria-live="polite"></div>'+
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
    stripOldLayers();
    killHoldToSpeak();
    var root=build();
    root.hidden=false;
    document.documentElement.classList.add("xmm-vs-on");
    lastAi="";
    // clear previous session log? keep history for this open
    requestMic().then(function(){ startListening(); }).catch(function(){});
    if(pollTimer) clearInterval(pollTimer);
    pollTimer=setInterval(pollAi, 400);
    setTimeout(stripOldLayers, 50);
    setTimeout(stripOldLayers, 300);
  }

  setInterval(killHoldToSpeak, 500);

  function watch(){
    document.addEventListener("click", function(e){
      var t=e.target.closest && e.target.closest(
        "#gWave, #x815v, #k79v, [aria-label='Voice mode'], [aria-label=\"Voice mode\"], #vbtn, [data-act='voice']"
      );
      if(!t) return;
      setTimeout(openSimple, 0);
      setTimeout(openSimple, 40);
    }, true);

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
