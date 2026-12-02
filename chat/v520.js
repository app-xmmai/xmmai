/* XMM AI v520: PC UI like Kimi, phone UI like the new Siri app (iOS 27). Runs inside the v316 shadow root, on top of kui/kmob/xd/v510.
   Every button here calls a real app action. No demo content. */
(function(){
"use strict";
var D=document,H=D.documentElement,r,root,ta,st,query="",sig="";
function S(p){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
var P={
 plus:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
 map:'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
 note:'<path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><path d="M12 11v5M9.5 13.5h5"/>',
 plug:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0Z"/><path d="M12 16v5"/>',
 down:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
 chev:'<path d="m9 5 7 7-7 7"/>',
 back:'<path d="m15 5-7 7 7 7"/>',
 dots:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.2"/>',
 code:'<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
 img:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.6"/><path d="m21 15-4.5-4.5L5 21"/>',
 pen:'<path d="M4 20h4L19 9l-4-4L4 16Z"/>',
 chat:'<path d="M21 12a8 8 0 0 1-11.7 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>',
 bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z"/>',
 plane:'<path d="m3 11 18-7-7 18-2.5-7.5Z"/>'
};
function mk(tag,id,html,cls){var e=D.createElement(tag);if(id)e.id=id;if(cls)e.className=cls;if(html!=null)e.innerHTML=html;if(tag==="button")e.type="button";return e}
function $(s){return r.querySelector(s)}
function nav(n){var b=r.querySelector('#v3Nav [data-n="'+n+'"]');if(b)b.click()}
function newChat(){var b=$("#v3Prev");if(b)b.click()}
function type(t){if(!ta)return;ta.value=t;ta.dispatchEvent(new Event("input",{bubbles:true}));ta.focus()}
function isMobile(){return innerWidth<900}
function uname(){try{return String(JSON.parse(localStorage.getItem("xmm.name")||'""')||"").trim()}catch(e){return""}}
function api(){return window.XMM_API||{}}
function chats(){var a=api().S;return(a&&a.chats)||[]}
function notes(){var n=D.querySelector('.sidenav2 [data-k="notebooks"]');if(n)n.click();setTimeout(function(){var b=D.querySelector("#newNote");if(b&&!(api().S&&api().S.notes&&api().S.notes.length))b.click()},250)}

var CSS=`
@media(min-width:900px){
:host{--n-bg:#121212;--n-side:#181817;--n-card:#1f1f1f;--n-line:#2c2c2c;--n-line2:#3a3a3a;--n-tx:#ececec;--n-mu:#8c8c8c;--n-hov:#222;--n-act:#2a2a2a;--n-blue:#3b8cff;--n-bluebg:#131e2a}
:host([data-th="light"]){--n-bg:#fff;--n-side:#f7f7f6;--n-card:#fff;--n-line:#e6e6e4;--n-line2:#d4d4d2;--n-tx:#161616;--n-mu:#77777a;--n-hov:#efefee;--n-act:#ececea;--n-blue:#1f6fe0;--n-bluebg:#e8f0fd}
§{--sans:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--n-bg)!important}
§ #v3Ctr,§ #v3Main{background:transparent!important}
§ #v510bg,§ #k5Glow,§ #k5Feed,§ #k5Back,§ #v3Home,§ #xdChips,§ .v3-foot{display:none!important}
§ .k5off{display:none!important}
/* sidebar */
§ #v3Side{background:var(--n-side)!important;border-right:1px solid var(--n-line)!important;color:var(--n-tx)}
§ .v3-sh{height:56px!important;padding:0 14px!important}
§ #kLogo{width:28px!important;height:28px!important;order:0}
§ #kUser,§ #kNew,§ .v3-wm{display:none!important}
§ #v3Col{order:2;margin-left:auto!important;display:grid!important;color:var(--n-mu)}
§ #k5New{display:flex!important;align-items:center;gap:10px;height:40px;margin:0 10px 10px;padding:0 12px;border:1px solid var(--n-line2);border-radius:12px;background:var(--n-card);color:var(--n-tx);font:500 14px var(--sans);cursor:pointer;flex:none}
§ #k5New:hover{background:var(--n-hov)}
§ #k5New svg{width:19px;height:19px}
§ #k5New .sp{flex:1}
§ #k5New kbd{font:500 11px var(--sans);padding:2px 6px;border-radius:6px;background:var(--n-act);color:var(--n-mu)}
§ #v3Nav{display:flex!important;flex-direction:column;padding:0 0 6px!important}
§ #v3Nav button{height:36px!important;margin:1px 8px!important;width:calc(100% - 16px)!important;padding:0 10px!important;gap:12px!important;border-radius:10px!important;font:500 14px var(--sans)!important;color:var(--n-tx)!important;background:transparent!important;display:flex!important;align-items:center}
§ #v3Nav button svg{width:19px!important;height:19px!important;color:var(--n-mu)}
§ #v3Nav button:hover{background:var(--n-hov)!important}
§ #v3Nav button[data-n="new"]{display:none!important}
§ #v3Nav button[data-n="search"]{order:1}§ #v3Nav button[data-n="kmaps"]{order:2}§ #v3Nav button[data-n="kbuild"]{order:3}§ #v3Nav button[data-n="media"]{order:4}§ #v3Nav button[data-n="plugins"]{order:5}
§ #v3Nav button em{margin-left:2px;font:500 11px var(--sans);font-style:normal;color:var(--n-blue)!important;background:var(--n-bluebg)!important;border-radius:6px;padding:2px 7px}
§ #k5Nb{flex:none;padding:6px 0 4px}
§ #k5Nb .l{padding:6px 18px;font:500 12px var(--sans);color:var(--n-mu)}
§ #k5Nb button{display:flex;align-items:center;gap:12px;height:36px;margin:1px 8px;width:calc(100% - 16px);padding:0 10px;border:0;border-radius:10px;background:transparent;color:var(--n-tx);font:500 14px var(--sans);cursor:pointer}
§ #k5Nb button:hover{background:var(--n-hov)}
§ #k5Nb svg{width:19px;height:19px;color:var(--n-mu)}
§ .v3-lh{padding:6px 10px 2px 18px!important}
§ #v3Lbl span::before{content:"Chats"!important;font:500 12px var(--sans)!important;color:var(--n-mu)!important}
§ .v3-ci{height:36px!important;border-radius:10px!important;font-size:14px!important;color:var(--n-tx)}
§ .v3-ci:hover{background:var(--n-hov)!important}
§ .v3-ci.on{background:var(--n-act)!important}
§ #k5Card{display:flex!important;align-items:center;gap:12px;margin:8px 10px;padding:12px 14px;border:0;border-radius:14px;background:var(--n-card);color:var(--n-tx);text-align:left;cursor:pointer;flex:none;font-family:var(--sans)}
§ #k5Card:hover{background:var(--n-hov)}
§ #k5Card .t{flex:1;min-width:0}§ #k5Card b{display:block;font:600 14px var(--sans)}§ #k5Card small{display:block;margin-top:2px;font:400 12px var(--sans);color:var(--n-mu)}
§ #k5Card svg{width:18px;height:18px;color:var(--n-mu);flex:none}
§ .v3-user{padding:8px 10px 12px!important;gap:8px!important;align-items:center}
§ #kSearch,§ #v3Dev{display:none!important}
§ #v3Usr{display:flex!important;flex:1;min-width:0;align-items:center;gap:10px;height:40px;padding:0 6px!important;border:0!important;background:transparent!important;color:var(--n-tx)!important;border-radius:10px}
§ #v3Usr:hover{background:var(--n-hov)!important}
§ #v3Usr>svg{display:none!important}
§ #v3Usr .un b{font:500 14px var(--sans)}
§ #kSet{width:36px!important;height:36px!important;background:var(--n-act)!important;color:var(--n-tx)!important}
/* top bar */
§ #v3Top{height:56px!important}
§ #kModel{display:none!important}
§ #k5Get{position:absolute;left:50%;top:12px;transform:translateX(-50%);display:flex;align-items:center;gap:8px;height:34px;padding:0 16px;border:0;border-radius:99px;background:var(--n-bluebg);color:var(--n-blue);font:500 14px var(--sans);cursor:pointer;white-space:nowrap}
§ #k5Get svg{width:16px;height:16px}
§ #kActs{background:transparent!important;box-shadow:none!important;height:40px!important}
§ #kActs button{width:36px!important;height:36px!important;color:var(--n-tx)}
§ #v3Menu{background:var(--n-act)!important;box-shadow:none!important;color:var(--n-tx)!important;width:38px!important;height:38px!important}
§[data-empty="0"] #v3Title{display:flex!important;color:var(--n-tx);font:500 15px var(--sans)}
§[data-empty="1"] #k5Get{display:flex}
§[data-empty="0"] #k5Get{display:none}
/* empty state: centred wordmark + composer + strip + chips */
§ #k5Word,§ #k5Strip{display:none!important}
§[data-empty="1"] #v3Dock{position:absolute!important;top:50%!important;bottom:auto!important;left:0!important;right:0!important;transform:translateY(-56%);display:flex!important;flex-direction:column;align-items:center;gap:14px!important;padding:0 24px!important;background:none!important}
§[data-empty="1"] #k5Word{display:block!important;order:0;margin:0 0 10px;font:800 clamp(44px,6vw,64px)/1 var(--sans);letter-spacing:.07em;color:var(--n-tx);opacity:.82;text-align:center;user-select:none}
§[data-empty="1"] #v3Comp{order:1}
§[data-empty="1"] #k5Strip{display:flex!important;order:2;align-items:center;gap:6px;width:min(94%,720px);padding:6px 10px;border-radius:18px;background:var(--n-card);border:1px solid var(--n-line)}
§[data-empty="1"] #kChips{order:3;margin-top:6px}
§[data-empty="0"] #v3Dock{padding:0 24px 18px!important;background:linear-gradient(transparent,var(--n-bg) 45%)!important}
§ #k5Strip button{display:flex;align-items:center;gap:8px;height:34px;padding:0 10px;border:0;border-radius:10px;background:transparent;color:var(--n-mu);font:500 13px var(--sans);cursor:pointer}
§ #k5Strip button:hover{background:var(--n-hov);color:var(--n-tx)}
§ #k5Strip svg{width:17px;height:17px}
§ #k5Strip .sp{flex:1}
§ #kChips button{background:transparent!important;border:1px solid var(--n-line2)!important;height:36px!important;padding:0 16px!important;font:500 14px var(--sans)!important;color:var(--n-tx)!important;border-radius:99px!important}
§ #kChips button:hover{background:var(--n-hov)!important}
§ #kChips svg{width:16px!important;height:16px!important;color:var(--n-mu)!important}
/* composer card */
§ #v3Dock #v3Comp.v3-comp{display:grid!important;grid-template-columns:auto 1fr auto auto auto;grid-template-rows:auto auto auto;align-items:center;column-gap:6px!important;width:min(100%,768px)!important;max-width:768px!important;background:var(--n-card)!important;border:1px solid var(--n-line)!important;border-radius:24px!important;padding:10px 12px 10px!important;box-shadow:0 8px 30px rgba(0,0,0,.22)!important;overflow:visible!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
§ #v3Comp::before,§ #v3Comp::after{display:none!important}
§ #v3Comp ::slotted(#atts){grid-column:1/-1;grid-row:1}
§ #v3Comp .v3-row{display:contents!important}
§ #v3Dock #v3Comp #v3In{grid-column:1/-1!important;grid-row:2!important;width:100%!important;min-height:52px!important;margin:0!important;padding:10px 8px 6px!important;font-size:16px!important;line-height:1.5!important;color:var(--n-tx)!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
§ #v3Comp .v3-seg,§ #v3Comp .v3-sp,§ #v3Comp #v3Model{display:none!important}
§ #v3Dock #v3Comp #v3Add{grid-column:1!important;grid-row:3!important;position:static!important;width:36px!important;height:36px!important;margin:0!important;border-radius:50%!important;background:transparent!important;border:1px solid var(--n-line2)!important;color:var(--n-mu)!important;box-shadow:none!important;display:grid!important;place-items:center}
§ #v3Dock #v3Comp #v3Add svg{width:18px!important;height:18px!important}
§ #k5Model{grid-column:3;grid-row:3;display:flex!important;align-items:center;gap:6px;height:34px;padding:0 12px;border:0;border-radius:99px;background:transparent;color:var(--n-mu);font:500 14px var(--sans);cursor:pointer;white-space:nowrap}
§ #k5Model:hover{background:var(--n-hov);color:var(--n-tx)}
§ #k5Model b{color:var(--n-tx);font-weight:500}
§ #v3Dock #v3Comp #v3Mic{grid-column:4!important;grid-row:3!important;display:grid!important;position:static!important;width:36px!important;height:36px!important;margin:0!important;place-items:center;background:transparent!important;border:0!important;color:var(--n-mu)!important;box-shadow:none!important}
§ #v3Dock #v3Comp #v3Go,§ #v3Dock #v3Comp #v3Send{grid-column:5!important;grid-row:3!important;position:static!important;width:36px!important;height:36px!important;min-width:36px!important;margin:0!important;padding:0!important;border:0!important;border-radius:50%!important;display:grid!important;place-items:center;transform:none!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;transition:none!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;background:var(--n-act)!important;color:var(--n-tx)!important}
§ #v3Dock #v3Comp #v3Send{display:none!important}
§.ms #v3Dock #v3Comp #v3Send{display:grid!important;background:var(--n-tx)!important;color:var(--n-bg)!important}
§.ms #v3Dock #v3Comp #v3Go{display:none!important}
§ #v3Comp #v3Go svg,§ #v3Comp #v3Send svg,§ #v3Comp #v3Mic svg{width:18px!important;height:18px!important}
}
@media(max-width:899px){
:host{--s-glass:rgba(255,255,255,.1);--s-line:rgba(255,255,255,.14);--s-card:rgba(255,255,255,.07);--s-bar:rgba(28,28,30,.78);--s-fade:rgba(0,0,0,.66)}
:host([data-th="light"]){--s-glass:rgba(0,0,0,.06);--s-line:rgba(0,0,0,.1);--s-card:rgba(255,255,255,.85);--s-bar:rgba(255,255,255,.88);--s-fade:rgba(255,255,255,.85)}
§{--sans:-apple-system,"SF Pro Text","SF Pro Display",system-ui,"Segoe UI",sans-serif}
§ #v510bg,§ #k5New,§ #k5Nb,§ #k5Card,§ #k5Word,§ #k5Strip,§ #k5Get,§ #k5Model,§ #v3Home,§ #kChips,§ #xdChips,§ .v3-foot{display:none!important}
§ #k5Glow{display:block!important;position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:.55;background:radial-gradient(120% 45% at 50% 112%,rgba(154,92,255,.5),transparent 62%),radial-gradient(70% 34% at 8% 108%,rgba(255,79,139,.45),transparent 66%),radial-gradient(70% 34% at 94% 108%,rgba(61,123,255,.45),transparent 66%),radial-gradient(46% 26% at 56% 102%,rgba(255,154,61,.34),transparent 70%)}
§[data-empty="0"] #k5Glow{opacity:.3}
:host([data-th="light"]) § #k5Glow{opacity:.35}
/* top bar */
§ #v3Menu,§ .kpill{background:var(--s-glass)!important;border:1px solid var(--s-line)!important;box-shadow:none!important;-webkit-backdrop-filter:blur(22px) saturate(1.4);backdrop-filter:blur(22px) saturate(1.4);color:var(--ktx)!important}
§ #kActs{background:var(--s-glass)!important}
§[data-empty="0"] #v3Menu,§[data-empty="0"] #kModel{display:none!important}
§ #k5Back{display:none!important}
§[data-empty="0"] #k5Back{display:grid!important;place-items:center;width:46px;height:46px;border-radius:50%;border:1px solid var(--s-line);background:var(--s-glass);-webkit-backdrop-filter:blur(22px);backdrop-filter:blur(22px);color:var(--ktx);cursor:pointer;flex:none;padding:0}
§ #k5Back svg{width:22px;height:22px}
§[data-empty="0"] #v3Title{display:flex!important;flex:0 1 auto;max-width:52%;height:44px;padding:0 16px;margin:0 auto;border-radius:99px;background:var(--s-glass)!important;border:1px solid var(--s-line)!important;color:var(--ktx);font:600 15px var(--sans);-webkit-backdrop-filter:blur(22px);backdrop-filter:blur(22px)}
§[data-empty="0"] #v3Title svg{display:none}
/* home feed: greeting, suggestions, conversations */
§ #k5Feed{display:none!important}
§[data-empty="1"] #k5Feed{display:block!important;position:absolute;left:0;right:0;top:70px;bottom:calc(var(--mdh,96px) + 6px);overflow-y:auto;overflow-x:hidden;padding:6px 16px 22px;z-index:2;-webkit-overflow-scrolling:touch;color:var(--ktx);font-family:var(--sans)}
§ #k5Feed .g{padding:14px 2px 18px}
§ #k5Feed .g img{width:60px;height:60px;border-radius:50%;filter:drop-shadow(0 0 18px rgba(154,92,255,.55))}
§ #k5Feed .g p{margin:12px 0 2px;font:500 17px var(--sans);color:var(--kmu)}
§ #k5Feed .g h2{margin:0;font:700 32px/1.12 var(--sans);letter-spacing:-.02em;background:linear-gradient(90deg,#ff4f8b,#9a5cff 40%,#3d7bff 70%,#ff9a3d);-webkit-background-clip:text;background-clip:text;color:transparent}
§ #k5Feed .sg{display:flex;gap:10px;overflow-x:auto;margin:0 -16px;padding:0 16px 4px;scrollbar-width:none}
§ #k5Feed .sg::-webkit-scrollbar{display:none}
§ #k5Feed .sg button{flex:none;width:158px;min-height:98px;display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:14px;border:1px solid var(--s-line);border-radius:20px;background:var(--s-card);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);color:var(--ktx);text-align:left;cursor:pointer;font-family:var(--sans)}
§ #k5Feed .sg svg{width:22px;height:22px;color:#9a5cff}
§ #k5Feed .sg b{font:600 15px var(--sans)}§ #k5Feed .sg small{font:400 12.5px/1.3 var(--sans);color:var(--kmu)}
§ #k5Feed .hd{display:flex;align-items:center;justify-content:space-between;margin:24px 2px 10px;font:700 21px var(--sans);letter-spacing:-.01em}
§ #k5Feed .hd small{font:500 14px var(--sans);color:var(--kmu)}
§ #k5Feed .q{display:flex;align-items:center;gap:10px;height:44px;padding:0 14px;margin-bottom:12px;border-radius:99px;background:var(--s-glass);border:1px solid var(--s-line)}
§ #k5Feed .q svg{width:18px;height:18px;color:var(--kmu);flex:none}
§ #k5Feed .q input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:var(--ktx);font:400 16px var(--sans)}
§ #k5Feed .gr{display:grid;grid-template-columns:1fr 1fr;gap:10px}
§ #k5Feed .c{position:relative;display:flex;flex-direction:column;gap:6px;min-height:136px;padding:14px;border:1px solid var(--s-line);border-radius:22px;background:var(--s-card);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);text-align:left;color:var(--ktx);cursor:pointer;font-family:var(--sans)}
§ #k5Feed .c b{padding-right:22px;font:600 15px/1.25 var(--sans);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
§ #k5Feed .c span{font:400 13px/1.35 var(--sans);color:var(--kmu);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;flex:1}
§ #k5Feed .c small{font:500 12px var(--sans);color:var(--kmu);opacity:.8}
§ #k5Feed .c i{position:absolute;right:6px;top:6px;width:32px;height:32px;display:grid;place-items:center;border-radius:50%;color:var(--kmu);font-style:normal}
§ #k5Feed .c i svg{width:18px;height:18px}
§ #k5Feed .none{padding:14px 4px;font:400 14px var(--sans);color:var(--kmu)}
/* Ask bar with the Siri glow */
§ #v3Dock{top:auto!important;bottom:0!important;left:0!important;right:0!important;padding:0 14px calc(12px + env(safe-area-inset-bottom,0px))!important;background:none!important;z-index:5}
§[data-empty="0"] #v3Dock{padding-top:26px!important;background:linear-gradient(transparent,var(--s-fade) 55%)!important}
§ #v3Dock #v3Comp.v3-comp{display:grid!important;grid-template-columns:auto 1fr auto;grid-template-rows:auto auto;align-items:end;column-gap:6px!important;position:relative;width:100%!important;max-width:none!important;min-height:58px;padding:7px!important;border:0!important;border-radius:30px!important;background:var(--s-bar)!important;-webkit-backdrop-filter:blur(26px) saturate(1.5)!important;backdrop-filter:blur(26px) saturate(1.5)!important;box-shadow:0 0 26px rgba(154,92,255,.3),0 0 56px rgba(255,79,139,.16)!important;overflow:visible!important}
§ #v3Dock #v3Comp.v3-comp::before{content:""!important;display:block!important;position:absolute;inset:0;border-radius:inherit;padding:1.6px;background:conic-gradient(from var(--k5a),#ff4f8b,#ff9a3d,#9a5cff,#3d7bff,#ff4f8b)!important;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask-composite:exclude;pointer-events:none;animation:k5spin 6s linear infinite}
§ #v3Dock #v3Comp.v3-comp::after{display:none!important}
§ #v3Comp ::slotted(#atts){grid-column:1/-1;grid-row:1}
§ #v3Comp .v3-row{display:contents!important}
§ #v3Comp .v3-seg,§ #v3Comp .v3-sp,§ #v3Comp #v3Model,§ #v3Comp #v3Mic{display:none!important}
§ #v3Dock #v3Comp #v3In,§.mx #v3Dock #v3Comp #v3In{grid-column:2!important;grid-row:2!important;width:auto!important;min-height:44px!important;max-height:140px!important;margin:0!important;padding:11px 6px!important;font-size:17px!important;line-height:22px!important;color:var(--ktx)!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-sizing:border-box}
§ #v3Dock #v3Comp #v3Add,§ #v3Dock #v3Comp #v3Go,§ #v3Dock #v3Comp #v3Send{position:static!important;grid-row:2!important;width:44px!important;height:44px!important;min-width:44px!important;margin:0!important;padding:0!important;border:0!important;border-radius:50%!important;display:grid!important;place-items:center;transform:none!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;transition:none!important;box-shadow:none!important;background:var(--s-glass)!important;color:var(--ktx)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
§ #v3Dock #v3Comp #v3Add{grid-column:1!important}
§ #v3Dock #v3Comp #v3Go,§ #v3Dock #v3Comp #v3Send{grid-column:3!important}
§ #v3Dock #v3Comp #v3Send{display:none!important}
§.ms #v3Dock #v3Comp #v3Send{display:grid!important;background:linear-gradient(135deg,#3d7bff,#9a5cff)!important;color:#fff!important}
§.ms #v3Dock #v3Comp #v3Go{display:none!important}
§ #v3Comp #v3Add svg,§ #v3Comp #v3Go svg,§ #v3Comp #v3Send svg{width:22px!important;height:22px!important}
/* drawer */
§ #v3Side{background:rgba(14,14,16,.94)!important;-webkit-backdrop-filter:blur(30px);backdrop-filter:blur(30px)}
:host([data-th="light"]) § #v3Side{background:rgba(246,246,248,.95)!important}
}
`;

function build(){
 var R="#v3[data-k][data-k][data-k][data-v520]";
 st=mk("style","v520-sh");st.textContent=CSS.split("§").join(R);r.appendChild(st);
 root.setAttribute("data-v520","1");H.classList.add("v520");
 var mac=/Mac|iPhone|iPad/.test(navigator.platform||"");
 /* sidebar */
 var sh=r.querySelector(".v3-sh"),side=r.getElementById("v3Side");
 var nc=mk("button","k5New",S(P.plus)+'<span>New chat</span><span class="sp"></span><kbd>'+(mac?"⌘":"Ctrl")+'</kbd><kbd>K</kbd>');
 nc.onclick=newChat;sh.parentNode.insertBefore(nc,sh.nextSibling);
 var nb=mk("div","k5Nb",'<div class="l">Notebooks</div>');
 var nn=mk("button",null,S(P.note)+"<span>New note</span>");nn.onclick=notes;nb.appendChild(nn);
 var navEl=r.getElementById("v3Nav");navEl.parentNode.insertBefore(nb,navEl.nextSibling);
 var card=mk("button","k5Card",S(P.map)+'<span class="t"><b>XMM Maps</b><small>Explore places and routes</small></span>'+S(P.chev));
 card.onclick=function(){nav("kmaps")};
 var us=r.querySelector(".v3-user");us.parentNode.insertBefore(card,us);
 /* top bar */
 var top=r.getElementById("v3Top");
 var get=mk("button","k5Get",S(P.down)+"<span>Get the app</span>");
 get.onclick=function(){var b=$("#v3Dev");if(b)b.click()};top.appendChild(get);
 var bk=mk("button","k5Back",S(P.back));bk.setAttribute("aria-label","Back to conversations");bk.onclick=newChat;top.insertBefore(bk,top.firstChild);
 /* dock */
 var dock=r.getElementById("v3Dock"),comp=r.getElementById("v3Comp");
 dock.insertBefore(mk("div","k5Word","XMM AI"),dock.firstChild);
 var strip=mk("div","k5Strip");
 var s1=mk("button",null,S(P.note)+"<span>New note</span>");s1.onclick=notes;
 var s2=mk("button",null,S(P.plug)+"<span>MCP servers</span>");s2.onclick=function(){nav("plugins")};
 var s3=mk("button",null,S(P.search)+"<span>Search chats</span>");s3.onclick=function(){nav("search")};
 strip.appendChild(s1);strip.appendChild(s2);strip.appendChild(mk("span",null,"",null)).className="sp";strip.appendChild(s3);
 comp.parentNode.insertBefore(strip,comp.nextSibling);
 var mdl=mk("button","k5Model","<b></b><span></span>");mdl.onclick=function(){
  var k=$("#kModel");if(!k)return;k.click();
  var m=$("#kMenu");if(!m)return;var b=mdl.getBoundingClientRect();
  m.style.right="auto";m.style.left=Math.max(10,Math.min(innerWidth-m.offsetWidth-10,b.right-m.offsetWidth))+"px";
  if(b.top>m.offsetHeight+30){m.style.top=Math.max(10,b.top-m.offsetHeight-8)+"px"}else{m.style.top=(b.bottom+8)+"px"}
 };
 var row=r.querySelector("#v3Comp .v3-row"),mic=r.getElementById("v3Mic");row.insertBefore(mdl,mic);
 /* phone: glow + home feed */
 root.insertBefore(mk("div","k5Glow"),root.firstChild);
 r.getElementById("v3Ctr").appendChild(mk("div","k5Feed"));
 /* Siri-style auto-growing input on phones */
 window.XMM_MFIT=fit;addEventListener("resize",function(){setTimeout(fit,30)});
 ta.addEventListener("input",fit);fit();
}
function fit(){if(!ta)return;if(isMobile()){ta.style.height="auto";ta.style.height=Math.min(140,Math.max(44,ta.scrollHeight))+"px"}else ta.style.height=""}

function clean(t){return String(t||"").replace(/```[\s\S]*?```/g," ").replace(/!?\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/[#*_`>~|]/g," ").replace(/\s+/g," ").trim()}
function openById(id){var el=D.querySelector('#chatList .chat-i[data-id="'+(window.CSS&&CSS.escape?CSS.escape(id):id)+'"]');if(el)el.click()}
function dotsMenu(btn,id){var A=api(),its=[];try{if(window.XMM_TWIN&&XMM_TWIN.chatItems)its=XMM_TWIN.chatItems(id)||[]}catch(e){}
 its=its.concat([{label:"Delete chat",danger:1,fn:function(){try{A.delChat(id)}catch(e){}}}]);try{A.showMenu(btn,its,"right")}catch(e){}}

var SUG=[
 [P.plane,"Plan a trip","Day-by-day itinerary",function(){type("Plan a 3-day trip to ")}],
 [P.bulb,"Explain it","Clear, simple answers",function(){type("Explain in simple terms: ")}],
 [P.pen,"Write something","Emails, posts, letters",function(){type("Write ")}],
 [P.img,"Create an image","Describe it, get it",function(){type("Make an image of ")}],
 [P.code,"Build an app","Open Build and start",function(){nav("kbuild");type("Build ")}],
 [P.map,"Find places","Open XMM Maps",function(){nav("kmaps")}]
];
function feed(force){
 var f=r.getElementById("k5Feed");if(!f||!isMobile()||root.getAttribute("data-empty")!=="1")return;
 var list=chats(),n=uname(),s=n+"|"+query+"|"+list.map(function(c){return c.id+":"+(c.title||"")+":"+(c.msgs?c.msgs.length:0)+":"+(c.pin?1:0)}).join(",");
 if(!force&&s===sig&&f.firstChild)return;sig=s;
 var keep=f.querySelector(".q input"),hadFocus=keep&&r.activeElement===keep,top=f.scrollTop;
 f.textContent="";
 var g=mk("div",null,null,"g"),im=mk("img");im.src="icon.svg?v=550";im.alt="XMM AI";g.appendChild(im);
 g.appendChild(mk("p",null,"")).textContent=n?"Hi "+n+",":"Hi there,";
 g.appendChild(mk("h2",null,"")).textContent="How can I help?";f.appendChild(g);
 var sg=mk("div",null,null,"sg");SUG.forEach(function(x){var b=mk("button",null,S(x[0])+"<b></b><small></small>");b.children[1].textContent=x[1];b.children[2].textContent=x[2];b.onclick=x[3];sg.appendChild(b)});f.appendChild(sg);
 if(list.length){
  var hd=mk("div",null,"<span>Conversations</span><small></small>","hd");hd.lastChild.textContent=list.length+(list.length===1?" chat":" chats");f.appendChild(hd);
  var q=mk("label",null,S(P.search)+'<input type="search" placeholder="Search conversations" autocomplete="off">',"q");var qi=q.querySelector("input");qi.value=query;
  qi.oninput=function(){query=qi.value;feed(true)};f.appendChild(q);
  var ql=query.trim().toLowerCase(),shown=list.slice().sort(function(a,b){return(b.pin?1:0)-(a.pin?1:0)}).filter(function(c){return!ql||String(c.title||"").toLowerCase().indexOf(ql)>-1||(c.msgs||[]).some(function(m){return String(m.text||"").toLowerCase().indexOf(ql)>-1})});
  var gr=mk("div",null,null,"gr");
  shown.forEach(function(c){
   var last="";for(var i=(c.msgs||[]).length-1;i>=0;i--){if(c.msgs[i].role==="assistant"&&c.msgs[i].text){last=clean(c.msgs[i].text);break}}
   if(!last&&c.msgs&&c.msgs.length)last=clean(c.msgs[0].text);
   var el=mk("div",null,"<b></b><span></span><small></small><i></i>","c");el.setAttribute("role","button");el.tabIndex=0;
   el.children[0].textContent=(c.pin?"📌 ":"")+(c.title||"Untitled");el.children[1].textContent=last.slice(0,150);
   var k=(c.msgs||[]).length;el.children[2].textContent=k+(k===1?" message":" messages");
   var d=el.children[3];d.innerHTML=S(P.dots);d.setAttribute("aria-label","Chat options");
   d.onclick=function(e){e.stopPropagation();dotsMenu(d,c.id)};
   el.onclick=function(){openById(c.id)};el.onkeydown=function(e){if(e.key==="Enter")openById(c.id)};gr.appendChild(el)});
  f.appendChild(gr);if(!shown.length)f.appendChild(mk("div",null,"No matching conversations","none"));
 }
 f.scrollTop=top;if(hadFocus){var ni=f.querySelector(".q input");if(ni){ni.focus();try{ni.setSelectionRange(ni.value.length,ni.value.length)}catch(e){}}}
}
function effort(){try{var v=JSON.parse(localStorage.getItem("xmm.effort"));if(v)return v.charAt(0).toUpperCase()+v.slice(1)}catch(e){}return"Medium"}
function sync(){
 var m=r.getElementById("k5Model");if(m){var sp=$("#kModel span"),a=sp?sp.textContent.trim():"",e=effort();
  if(m.__s!==a+"|"+e){m.__s=a+"|"+e;m.children[0].textContent=a||"XMM";m.children[1].textContent=e}}
 var g=r.getElementById("k5Get");if(g){var inst=(window.matchMedia&&(matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches))||navigator.standalone===true||!!window.XMM_APP;g.classList.toggle("k5off",!!inst)}
 feed(false);
}
var tries=0,iv=setInterval(function(){
 var h=D.getElementById("v3host");r=h&&h.shadowRoot;root=r&&r.getElementById("v3");ta=r&&r.getElementById("v3In");
 if(!root||!ta||!root.hasAttribute("data-k")||!r.getElementById("mHome")||!r.getElementById("kModel")||!r.getElementById("v3Prev")){if(++tries>400)clearInterval(iv);return}
 clearInterval(iv);
 try{build();sync();setInterval(sync,400)}catch(e){try{console.error("v520",e)}catch(_){}}
},100);
})();
