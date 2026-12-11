/* voice-simple.js – replace old voice mode with a 2-button screen: Hold to talk + Cancel */
(function(){
  "use strict";
  var STYLE_ID = "xmm-voice-simple-css";
  var ROOT_ID = "xmmVoiceSimple";

  function ensureCss(){
    if(document.getElementById(STYLE_ID)) return;
    var s = document.createElement("style");
    s.id = STYLE_ID;
    s.textContent = [
      "#"+ROOT_ID+"{position:fixed;inset:0;z-index:200000;background:#0b0b10;color:#fff;",
      "display:flex;flex-direction:column;align-items:center;justify-content:flex-end;",
      "padding:0 24px calc(env(safe-area-inset-bottom,0px) + 36px);font-family:-apple-system,BlinkMacSystemFont,system-ui,sans-serif}",
      "#"+ROOT_ID+"[hidden]{display:none!important}",
      "#"+ROOT_ID+" .vs-hint{margin-bottom:28px;font-size:15px;color:#8d8d93;letter-spacing:.01em}",
      "#"+ROOT_ID+" .vs-row{display:flex;align-items:center;justify-content:center;gap:28px;width:100%;max-width:360px}",
      "#"+ROOT_ID+" .vs-mic{",
      "width:88px;height:88px;border-radius:50%;border:0;padding:0;cursor:pointer;",
      "background:#f4f4f5;color:#111;display:grid;place-items:center;",
      "box-shadow:0 10px 32px rgba(0,0,0,.45);-webkit-user-select:none;user-select:none;",
      "touch-action:none;-webkit-touch-callout:none}",
      "#"+ROOT_ID+" .vs-mic svg{width:36px;height:36px;pointer-events:none}",
      "#"+ROOT_ID+" .vs-mic.on, #"+ROOT_ID+" .vs-mic:active{",
      "background:linear-gradient(135deg,#2f8bff,#8a5bff);color:#fff;",
      "box-shadow:0 0 0 10px rgba(80,140,255,.2),0 12px 36px rgba(60,120,255,.45);transform:scale(1.06)}",
      "#"+ROOT_ID+" .vs-mic.on svg, #"+ROOT_ID+" .vs-mic:active svg{stroke:#fff}",
      "#"+ROOT_ID+" .vs-cancel{",
      "width:64px;height:64px;border-radius:50%;border:0;padding:0;cursor:pointer;",
      "background:rgba(255,255,255,.1);color:#fff;display:grid;place-items:center;",
      "border:1px solid rgba(255,255,255,.14)}",
      "#"+ROOT_ID+" .vs-cancel svg{width:26px;height:26px;pointer-events:none}",
      "#"+ROOT_ID+" .vs-cancel:active{background:rgba(255,70,90,.9);transform:scale(.96)}",
      /* kill every old voice layer while simple screen is open */
      "html.xmm-vs-on #clVoice,",
      "html.xmm-vs-on #clVoice *,",
      "html.xmm-vs-on #vo,",
      "html.xmm-vs-on #vo *,",
      "html.xmm-vs-on #vcap,",
      "html.xmm-vs-on #vst,",
      "html.xmm-vs-on .v6bar,",
      "html.xmm-vs-on .v6pill,",
      "html.xmm-vs-on .v6p,",
      "html.xmm-vs-on .v6t,",
      "html.xmm-vs-on .v6b,",
      "html.xmm-vs-on .v6c,",
      "html.xmm-vs-on #vtalk,",
      "html.xmm-vs-on #vback,",
      "html.xmm-vs-on .cl-vglow,",
      "html.xmm-vs-on .cl-vmid,",
      "html.xmm-vs-on .cl-vhint,",
      "html.xmm-vs-on .cl-vdock,",
      "html.xmm-vs-on .cl-vptt,",
      "html.xmm-vs-on .cl-vx,",
      "html.xmm-vs-on #cvX,",
      "html.xmm-vs-on #cvPtt{",
      "opacity:0!important;visibility:hidden!important;pointer-events:none!important;",
      "display:none!important;z-index:-1!important}",
      "html.xmm-vs-on #clVoice, html.xmm-vs-on #vo{",
      "position:fixed!important;inset:auto!important;width:0!important;height:0!important;",
      "overflow:hidden!important;clip:rect(0,0,0,0)!important}"
    ].join("");
    document.head.appendChild(s);
  }

  function micSvg(){
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v4"/></svg>';
  }
  function xSvg(){
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  }

  function exit(){
    var root = document.getElementById(ROOT_ID);
    if(root) root.hidden = true;
    document.documentElement.classList.remove("xmm-vs-on");
    try{ if(window.XMM_CLONE && XMM_CLONE.closeVoice) XMM_CLONE.closeVoice(); }catch(e){}
    try{ var x=document.getElementById("cvX"); if(x) x.click(); }catch(e){}
    try{
      var v=document.getElementById("clVoice");
      if(v){ v.classList.remove("on","hold","talk","speak","conn"); v.style.cssText=""; }
    }catch(e){}
    try{
      var vo=document.getElementById("vo");
      if(vo){ vo.classList.remove("on"); }
      var vb=document.getElementById("vback"); if(vb) vb.click();
    }catch(e){}
    try{ if(window.XMM_VOICE && XMM_VOICE.holdEnd) XMM_VOICE.holdEnd(); }catch(e){}
    try{ if(window.XMM_VOICE && XMM_VOICE.close) XMM_VOICE.close(); }catch(e){}
  }

  function holdStart(){
    var b=document.querySelector("#"+ROOT_ID+" .vs-mic");
    if(b) b.classList.add("on");
    try{ if(window.XMM_VOICE && XMM_VOICE.holdStart) XMM_VOICE.holdStart(); }catch(e){}
    // also drive the old ptt if present so backend still works
    try{
      var pp=document.getElementById("cvPtt");
      if(pp){
        var ev=new PointerEvent("pointerdown",{bubbles:true,cancelable:true,pointerId:1});
        pp.dispatchEvent(ev);
      }
    }catch(e){}
  }
  function holdEnd(){
    var b=document.querySelector("#"+ROOT_ID+" .vs-mic");
    if(b) b.classList.remove("on");
    try{ if(window.XMM_VOICE && XMM_VOICE.holdEnd) XMM_VOICE.holdEnd(); }catch(e){}
    try{
      var pp=document.getElementById("cvPtt");
      if(pp){
        var ev=new PointerEvent("pointerup",{bubbles:true,cancelable:true,pointerId:1});
        pp.dispatchEvent(ev);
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
      mic.addEventListener("pointerleave", function(e){ if(mic.classList.contains("on")) holdEnd(); });
      mic.addEventListener("contextmenu", function(e){ e.preventDefault(); });
      // swipe up to exit
      var sy=0,track=false;
      root.addEventListener("touchstart", function(e){ sy=e.touches[0].clientY; track=true; }, {passive:true});
      root.addEventListener("touchend", function(e){
        if(!track) return; track=false;
        var dy=sy-e.changedTouches[0].clientY;
        if(dy>70) exit();
      }, {passive:true});
    }
    return root;
  }

  function openSimple(){
    var root=build();
    root.hidden=false;
    document.documentElement.classList.add("xmm-vs-on");
    // actively neutralize old layers so nothing peeks through
    ["clVoice","vo"].forEach(function(id){
      var el=document.getElementById(id);
      if(!el) return;
      el.setAttribute("aria-hidden","true");
      el.style.setProperty("display","none","important");
      el.style.setProperty("opacity","0","important");
      el.style.setProperty("visibility","hidden","important");
      el.style.setProperty("pointer-events","none","important");
      el.style.setProperty("z-index","-1","important");
    });
  }

  // When old voice UI opens, swap to simple screen
  function watch(){
    var obs=new MutationObserver(function(){
      var cl=document.getElementById("clVoice");
      var vo=document.getElementById("vo");
      var clOn=cl && cl.classList.contains("on");
      var voOn=vo && (vo.classList.contains("on") || getComputedStyle(vo).display!=="none" && vo.style.opacity!=="0");
      // also check gWave click path – if #clVoice gets .on
      if(clOn || (vo && vo.classList.contains("on"))){
        openSimple();
      }
    });
    obs.observe(document.documentElement, {subtree:true, attributes:true, attributeFilter:["class","style"]});

    // intercept wave / voice buttons
    document.addEventListener("click", function(e){
      var t=e.target.closest && e.target.closest("#gWave, [aria-label='Voice mode'], [aria-label=\"Voice mode\"], #vbtn");
      if(!t) return;
      // let original open, then show simple on next frame
      setTimeout(openSimple, 30);
    }, true);
  }

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", watch);
  else watch();

  // expose for debugging
  window.XMM_VOICE_SIMPLE={open:openSimple, exit:exit};
})();
