/* XMM donate (app.xmm-ai.com only): /donate command, Donate button, and a once-a-day popup */
(()=>{
/* the Donate popup works everywhere (landing button); the daily popup, floating button and /donate only run on the app */
const isApp=/^(app|web)\.xmm-ai\.com$/.test(location.hostname);
const USDT="0xb5bd002c147f531008869ea4e1207cd722a65bb9",BTC="bc1qsxg93duquu043n3gh0nll3h9lnzs2tcvqcfxfw";
const st=document.createElement("style");st.textContent=`#dnBg{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:none;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif}
#dnBg.on{display:flex}#dnBox{background:#111;color:#fff;max-width:440px;width:100%;border-radius:22px;padding:24px;border:1px solid #333;animation:dnIn .3s ease}
@keyframes dnIn{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}
#dnBox h3{margin:0 0 8px;font-size:20px}#dnBox p{margin:0 0 14px;line-height:1.5;color:#ccc;font-size:14px}
.dnRow{background:#1c1c1c;border-radius:12px;padding:10px 12px;margin-bottom:10px;font-size:12px;word-break:break-all}
.dnRow b{display:block;font-size:12px;color:#f6851b;margin-bottom:4px}.dnRow button{margin-top:6px;background:#fff;color:#000;border:0;border-radius:99px;padding:6px 14px;font-weight:700;cursor:pointer}
#dnX{width:100%;margin-top:4px;background:transparent;color:#aaa;border:0;padding:8px;cursor:pointer;font-size:14px}
.dnFab{position:fixed;right:14px;bottom:14px;z-index:9990;background:#f6851b;color:#000;border:0;border-radius:99px;padding:9px 16px;font-weight:800;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.35)}`;
document.head.appendChild(st);
const bg=document.createElement("div");bg.id="dnBg";
bg.innerHTML=`<div id="dnBox"><h3>💛 Support XMM AI</h3><p>Hi, I'm XMM, a solo dev with no money. I will be really happy if you can donate me some crypto (USDT or Bitcoin). Thank you!</p>
<div class="dnRow"><b>USDT (use this wallet)</b><span>${USDT}</span><br><button data-c="${USDT}">Copy</button></div>
<div class="dnRow"><b>Bitcoin</b><span>${BTC}</span><br><button data-c="${BTC}">Copy</button></div>
<button id="dnX">Close</button></div>`;
const add=()=>document.body.appendChild(bg);document.body?add():addEventListener("DOMContentLoaded",add);
const open=()=>bg.classList.add("on"),shut=()=>bg.classList.remove("on");
window.XMM_DONATE=open;
bg.addEventListener("click",e=>{if(e.target===bg||e.target.id==="dnX")return shut();const c=e.target.dataset&&e.target.dataset.c;if(c){try{navigator.clipboard.writeText(c)}catch(_){}e.target.textContent="Copied ✓"}});
addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("[data-donate]");if(a){e.preventDefault();open()}});
if(isApp){
/* /donate in the chat box */
addEventListener("keydown",e=>{if(e.key!=="Enter"||e.shiftKey)return;const t=e.target;if(t&&t.id==="msg"&&t.value.trim().toLowerCase()==="/donate"){e.preventDefault();e.stopImmediatePropagation();t.value="";open()}},true);
/* chat page gets a floating Donate button */
if(/^\/chat/.test(location.pathname)||document.getElementById("msg")){const b=document.createElement("button");b.className="dnFab";b.textContent="Donate";b.setAttribute("data-donate","1");const f=()=>document.body.appendChild(b);document.body?f():addEventListener("DOMContentLoaded",f)}
/* once a day */
/* once a day, and only after you typed a message to the AI */
try{const d=new Date().toISOString().slice(0,10);if(localStorage.getItem("xmm_donate_day")!==d){let armed=false;const typed=()=>{const t=document.getElementById("ta");return t&&t.value.trim()&&t.value.trim()[0]!=="/"};const arm=()=>{if(armed)return;armed=true;try{localStorage.setItem("xmm_donate_day",d)}catch(_){}setTimeout(open,6000)};
addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&e.target&&e.target.id==="ta"&&typed())arm()},true);
addEventListener("click",e=>{if(e.target.closest&&e.target.closest("#go")&&typed())arm()},true)}}catch(_){}
}
})();
