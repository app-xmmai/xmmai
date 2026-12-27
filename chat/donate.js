/* XMM donate v693: full donate page (opens from the Donate buttons, /donate, or any [data-donate]) */
(()=>{
const isApp=/^app\.xmm-ai\.com$/.test(location.hostname);
const USDT="0xb5bd002c147f531008869ea4e1207cd722a65bb9",BTC="bc1qsxg93duquu043n3gh0nll3h9lnzs2tcvqcfxfw";
/* Set the USDT network here (for example "BEP-20" or "ERC-20") and it shows on the page. Left empty on purpose. */
const USDT_NET="";
const QR={usdt:{n:29,d:"M0 0h7v1h-7zM9 0h4v1h-4zM16 0h2v1h-2zM19 0h1v1h-1zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM9 1h1v1h-1zM11 1h2v1h-2zM15 1h1v1h-1zM18 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h2v1h-2zM14 2h1v1h-1zM19 2h2v1h-2zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h2v1h-2zM11 3h3v1h-3zM15 3h3v1h-3zM20 3h1v1h-1zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h3v1h-3zM12 4h1v1h-1zM14 4h1v1h-1zM18 4h2v1h-2zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h2v1h-2zM12 5h4v1h-4zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM8 7h2v1h-2zM0 8h1v1h-1zM2 8h5v1h-5zM9 8h1v1h-1zM11 8h3v1h-3zM15 8h3v1h-3zM19 8h2v1h-2zM22 8h5v1h-5zM1 9h1v1h-1zM3 9h2v1h-2zM7 9h1v1h-1zM11 9h2v1h-2zM14 9h1v1h-1zM18 9h2v1h-2zM22 9h1v1h-1zM24 9h2v1h-2zM28 9h1v1h-1zM0 10h1v1h-1zM2 10h1v1h-1zM4 10h1v1h-1zM6 10h7v1h-7zM14 10h3v1h-3zM18 10h1v1h-1zM24 10h2v1h-2zM27 10h1v1h-1zM0 11h1v1h-1zM2 11h1v1h-1zM5 11h1v1h-1zM11 11h1v1h-1zM14 11h1v1h-1zM16 11h1v1h-1zM22 11h4v1h-4zM27 11h2v1h-2zM1 12h2v1h-2zM5 12h2v1h-2zM8 12h3v1h-3zM12 12h9v1h-9zM23 12h1v1h-1zM26 12h2v1h-2zM0 13h2v1h-2zM3 13h1v1h-1zM7 13h1v1h-1zM11 13h2v1h-2zM19 13h1v1h-1zM21 13h2v1h-2zM24 13h1v1h-1zM27 13h2v1h-2zM2 14h3v1h-3zM6 14h2v1h-2zM12 14h2v1h-2zM15 14h1v1h-1zM23 14h2v1h-2zM26 14h1v1h-1zM1 15h1v1h-1zM3 15h1v1h-1zM7 15h1v1h-1zM9 15h1v1h-1zM15 15h2v1h-2zM18 15h1v1h-1zM21 15h2v1h-2zM24 15h2v1h-2zM27 15h1v1h-1zM1 16h2v1h-2zM4 16h1v1h-1zM6 16h3v1h-3zM10 16h2v1h-2zM13 16h3v1h-3zM17 16h1v1h-1zM20 16h2v1h-2zM23 16h1v1h-1zM26 16h3v1h-3zM0 17h3v1h-3zM5 17h1v1h-1zM7 17h2v1h-2zM11 17h1v1h-1zM16 17h1v1h-1zM18 17h2v1h-2zM22 17h1v1h-1zM24 17h2v1h-2zM28 17h1v1h-1zM0 18h1v1h-1zM4 18h5v1h-5zM11 18h3v1h-3zM15 18h2v1h-2zM23 18h1v1h-1zM0 19h1v1h-1zM2 19h3v1h-3zM11 19h2v1h-2zM24 19h1v1h-1zM27 19h1v1h-1zM0 20h1v1h-1zM3 20h1v1h-1zM5 20h2v1h-2zM8 20h4v1h-4zM13 20h1v1h-1zM15 20h1v1h-1zM17 20h2v1h-2zM20 20h8v1h-8zM8 21h7v1h-7zM16 21h1v1h-1zM19 21h2v1h-2zM24 21h1v1h-1zM28 21h1v1h-1zM0 22h7v1h-7zM9 22h1v1h-1zM15 22h2v1h-2zM18 22h3v1h-3zM22 22h1v1h-1zM24 22h1v1h-1zM27 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM8 23h2v1h-2zM12 23h1v1h-1zM14 23h1v1h-1zM16 23h1v1h-1zM20 23h1v1h-1zM24 23h1v1h-1zM27 23h2v1h-2zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM8 24h3v1h-3zM15 24h4v1h-4zM20 24h9v1h-9zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h2v1h-2zM13 25h1v1h-1zM19 25h1v1h-1zM21 25h1v1h-1zM27 25h2v1h-2zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM8 26h4v1h-4zM13 26h3v1h-3zM17 26h2v1h-2zM22 26h3v1h-3zM27 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM9 27h1v1h-1zM13 27h1v1h-1zM15 27h1v1h-1zM18 27h4v1h-4zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h1v1h-1zM11 28h3v1h-3zM15 28h4v1h-4zM22 28h1v1h-1zM24 28h3v1h-3z"},btc:{n:29,d:"M0 0h7v1h-7zM8 0h1v1h-1zM10 0h2v1h-2zM14 0h1v1h-1zM16 0h5v1h-5zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM14 1h1v1h-1zM18 1h1v1h-1zM20 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM9 2h3v1h-3zM13 2h3v1h-3zM19 2h1v1h-1zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h2v1h-2zM13 3h5v1h-5zM20 3h1v1h-1zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM10 4h2v1h-2zM14 4h3v1h-3zM19 4h2v1h-2zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM9 5h1v1h-1zM11 5h1v1h-1zM18 5h2v1h-2zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM8 7h2v1h-2zM11 7h1v1h-1zM15 7h1v1h-1zM17 7h1v1h-1zM20 7h1v1h-1zM0 8h1v1h-1zM2 8h2v1h-2zM5 8h3v1h-3zM9 8h1v1h-1zM14 8h1v1h-1zM16 8h3v1h-3zM22 8h1v1h-1zM25 8h1v1h-1zM27 8h2v1h-2zM2 9h2v1h-2zM5 9h1v1h-1zM11 9h1v1h-1zM16 9h5v1h-5zM22 9h3v1h-3zM28 9h1v1h-1zM1 10h1v1h-1zM4 10h1v1h-1zM6 10h8v1h-8zM17 10h2v1h-2zM21 10h1v1h-1zM25 10h3v1h-3zM0 11h1v1h-1zM3 11h1v1h-1zM9 11h5v1h-5zM20 11h3v1h-3zM27 11h2v1h-2zM2 12h2v1h-2zM5 12h3v1h-3zM9 12h1v1h-1zM13 12h6v1h-6zM23 12h1v1h-1zM25 12h3v1h-3zM0 13h1v1h-1zM3 13h1v1h-1zM5 13h1v1h-1zM7 13h1v1h-1zM9 13h5v1h-5zM15 13h5v1h-5zM21 13h2v1h-2zM26 13h3v1h-3zM0 14h4v1h-4zM6 14h1v1h-1zM8 14h2v1h-2zM11 14h1v1h-1zM13 14h1v1h-1zM16 14h2v1h-2zM19 14h5v1h-5zM26 14h1v1h-1zM28 14h1v1h-1zM1 15h1v1h-1zM4 15h2v1h-2zM7 15h2v1h-2zM19 15h1v1h-1zM23 15h3v1h-3zM28 15h1v1h-1zM0 16h3v1h-3zM4 16h1v1h-1zM6 16h3v1h-3zM11 16h3v1h-3zM16 16h1v1h-1zM18 16h1v1h-1zM24 16h2v1h-2zM1 17h1v1h-1zM3 17h3v1h-3zM12 17h2v1h-2zM15 17h3v1h-3zM21 17h1v1h-1zM23 17h1v1h-1zM25 17h2v1h-2zM0 18h1v1h-1zM2 18h1v1h-1zM4 18h3v1h-3zM9 18h2v1h-2zM12 18h5v1h-5zM18 18h1v1h-1zM21 18h1v1h-1zM24 18h1v1h-1zM2 19h1v1h-1zM5 19h1v1h-1zM8 19h1v1h-1zM10 19h2v1h-2zM14 19h2v1h-2zM17 19h1v1h-1zM19 19h1v1h-1zM25 19h2v1h-2zM28 19h1v1h-1zM1 20h3v1h-3zM5 20h3v1h-3zM11 20h1v1h-1zM14 20h1v1h-1zM17 20h1v1h-1zM20 20h7v1h-7zM28 20h1v1h-1zM8 21h1v1h-1zM10 21h3v1h-3zM14 21h1v1h-1zM16 21h2v1h-2zM20 21h1v1h-1zM24 21h2v1h-2zM27 21h2v1h-2zM0 22h7v1h-7zM8 22h1v1h-1zM10 22h2v1h-2zM13 22h1v1h-1zM17 22h1v1h-1zM19 22h2v1h-2zM22 22h1v1h-1zM24 22h2v1h-2zM27 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM8 23h1v1h-1zM11 23h6v1h-6zM18 23h1v1h-1zM20 23h1v1h-1zM24 23h2v1h-2zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM9 24h1v1h-1zM11 24h1v1h-1zM16 24h2v1h-2zM20 24h9v1h-9zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h1v1h-1zM12 25h5v1h-5zM19 25h1v1h-1zM23 25h2v1h-2zM28 25h1v1h-1zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM8 26h1v1h-1zM12 26h1v1h-1zM16 26h1v1h-1zM18 26h2v1h-2zM21 26h1v1h-1zM23 26h1v1h-1zM28 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM10 27h4v1h-4zM16 27h1v1h-1zM18 27h3v1h-3zM23 27h1v1h-1zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h2v1h-2zM12 28h2v1h-2zM15 28h1v1h-1zM18 28h1v1h-1zM20 28h1v1h-1zM23 28h1v1h-1zM25 28h1v1h-1zM27 28h1v1h-1z"}};
const qrSvg=k=>`<svg viewBox="-4 -4 ${QR[k].n+8} ${QR[k].n+8}" shape-rendering="crispEdges" role="img" aria-label="${k==="usdt"?"USDT":"Bitcoin"} wallet QR code"><rect x="-4" y="-4" width="${QR[k].n+8}" height="${QR[k].n+8}" fill="#fff"/><path d="${QR[k].d}" fill="#000"/></svg>`;
const st=document.createElement("style");st.textContent=`
#dnBg{--dn-bg:#08080a;--dn-tx:#f5f5f7;--dn-dim:#a1a1aa;--dn-card:rgba(255,255,255,.06);--dn-ln:rgba(255,255,255,.12);--dn-ac:#ff5a7a;--dn-ac2:#ffb36b;--dn-btn:#fff;--dn-btntx:#0b0b0d;
position:fixed;inset:0;z-index:2147483100;display:none;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background:var(--dn-bg);color:var(--dn-tx);font-family:var(--b-sans,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);-webkit-font-smoothing:antialiased}
html[data-theme="light"] #dnBg{--dn-bg:#f6f5f3;--dn-tx:#16161a;--dn-dim:#5f6068;--dn-card:rgba(255,255,255,.75);--dn-ln:rgba(0,0,0,.10);--dn-btn:#16161a;--dn-btntx:#fff}
#dnBg.on{display:block;animation:dnFade .25s ease}
@keyframes dnFade{from{opacity:0}to{opacity:1}}
#dnBg *{box-sizing:border-box}
#dnBg .dnGlow{position:absolute;inset:0 0 auto 0;height:520px;pointer-events:none;background:radial-gradient(60% 70% at 50% 0%,rgba(255,90,122,.28),transparent 70%),radial-gradient(40% 50% at 85% 10%,rgba(255,179,107,.16),transparent 70%)}
html[data-theme="light"] #dnBg .dnGlow{opacity:.7}
#dnBg .dnBar{position:sticky;top:0;z-index:3;display:flex;align-items:center;justify-content:space-between;padding:calc(12px + env(safe-area-inset-top,0px)) 16px 12px;background:linear-gradient(var(--dn-bg) 55%,transparent)}
#dnBg .dnBar b{font-weight:700;font-size:15px;letter-spacing:-.01em}
#dnBg .dnX{all:unset;cursor:pointer;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:var(--dn-card);border:1px solid var(--dn-ln);color:var(--dn-tx)}
#dnBg .dnX:hover{background:var(--dn-ln)}#dnBg .dnX:focus-visible,#dnBg button:focus-visible{outline:2px solid var(--dn-ac);outline-offset:2px}
#dnBg .dnX svg{width:16px;height:16px;stroke:currentColor;stroke-width:2.2;fill:none;stroke-linecap:round}
#dnBg .dnPage{position:relative;max-width:560px;margin:0 auto;padding:0 18px calc(40px + env(safe-area-inset-bottom,0px))}
#dnBg .dnHero{text-align:center;padding:14px 0 26px}
#dnBg .dnHeart{width:84px;height:84px;margin:0 auto 18px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,var(--dn-ac),var(--dn-ac2));box-shadow:0 0 0 10px rgba(255,90,122,.12),0 12px 44px rgba(255,90,122,.45);animation:dnBeat 2.4s ease-in-out infinite}
#dnBg .dnHeart svg{width:40px;height:40px;fill:#fff}
@keyframes dnBeat{0%,100%{transform:scale(1)}12%{transform:scale(1.09)}24%{transform:scale(1)}36%{transform:scale(1.06)}48%{transform:scale(1)}}
#dnBg h1{margin:0 0 10px;font-size:clamp(28px,7.4vw,38px);line-height:1.08;letter-spacing:-.035em;font-weight:800}
#dnBg h1 span{background:linear-gradient(90deg,var(--dn-ac),var(--dn-ac2));-webkit-background-clip:text;background-clip:text;color:transparent}
#dnBg .dnLead{margin:0 auto;max-width:440px;font-size:16px;line-height:1.55;color:var(--dn-dim)}
#dnBg .dnWhy{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:0 0 22px}
#dnBg .dnWhy div{padding:14px 12px;border-radius:18px;background:var(--dn-card);border:1px solid var(--dn-ln);text-align:center;font-size:12.5px;line-height:1.35;color:var(--dn-dim)}
#dnBg .dnWhy b{display:block;font-size:22px;margin-bottom:6px}#dnBg .dnWhy em{display:block;font-style:normal;color:var(--dn-tx);font-weight:650;font-size:13.5px;margin-bottom:2px}
#dnBg .dnCard{padding:18px;border-radius:26px;background:var(--dn-card);border:1px solid var(--dn-ln);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 20px 60px rgba(0,0,0,.25)}
#dnBg .dnTabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:999px;background:var(--dn-card);border:1px solid var(--dn-ln);margin-bottom:18px}
#dnBg .dnTabs button{all:unset;cursor:pointer;text-align:center;padding:10px 8px;border-radius:999px;font-weight:650;font-size:14.5px;color:var(--dn-dim);transition:background .2s,color .2s}
#dnBg .dnTabs button.on{background:var(--dn-btn);color:var(--dn-btntx)}
#dnBg .dnPane{display:none;text-align:center}#dnBg .dnPane.on{display:block;animation:dnFade .25s ease}
#dnBg .dnQr{width:208px;height:208px;margin:0 auto 14px;padding:8px;border-radius:20px;background:#fff;box-shadow:0 8px 30px rgba(0,0,0,.3)}
#dnBg .dnQr svg{display:block;width:100%;height:100%;border-radius:10px}#dnBg .dnQr svg path{fill:#000!important;stroke:none!important}
#dnBg .dnNet{display:inline-block;margin-bottom:10px;padding:4px 11px;border-radius:99px;font-size:12px;font-weight:650;background:rgba(255,90,122,.14);color:var(--dn-ac)}
#dnBg .dnAddr{all:unset;box-sizing:border-box;cursor:pointer;display:block;width:100%;padding:13px 14px;border-radius:16px;border:1px dashed var(--dn-ln);background:var(--dn-card);font:500 12.5px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;word-break:break-all;color:var(--dn-tx);text-align:center;margin-bottom:12px}
#dnBg .dnAddr:hover{border-color:var(--dn-ac)}
#dnBg .dnCopy{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:50px;border-radius:999px;background:var(--dn-btn);color:var(--dn-btntx);font-weight:700;font-size:15.5px;transition:transform .12s,background .2s}
#dnBg .dnCopy:active{transform:scale(.97)}#dnBg .dnCopy svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#dnBg .dnCopy.ok{background:#22c55e;color:#fff}
#dnBg .dnNote{margin:14px 4px 0;font-size:12.5px;line-height:1.5;color:var(--dn-dim);text-align:center}
#dnBg .dnFoot{margin:26px 0 0;text-align:center;color:var(--dn-dim);font-size:14px;line-height:1.6}
#dnBg .dnFoot b{color:var(--dn-tx)}
#dnBg .dnClose{all:unset;box-sizing:border-box;cursor:pointer;display:block;margin:16px auto 0;padding:10px 20px;color:var(--dn-dim);font-size:14px;border-radius:99px}
#dnBg .dnClose:hover{color:var(--dn-tx)}
#dnToast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translate(-50%,20px);opacity:0;pointer-events:none;z-index:2147483200;padding:11px 18px;border-radius:999px;background:#22c55e;color:#fff;font:650 14px system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35);transition:opacity .2s,transform .2s}
#dnToast.on{opacity:1;transform:translate(-50%,0)}
@media(max-width:420px){#dnBg .dnWhy{grid-template-columns:1fr}#dnBg .dnWhy div{display:flex;gap:12px;align-items:center;text-align:left;padding:12px 14px}#dnBg .dnWhy b{margin:0;font-size:24px}}
@media(prefers-reduced-motion:reduce){#dnBg *{animation:none!important;transition:none!important}}`;
document.head.appendChild(st);
const I={heart:'<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.7-9.2C.8 8.6 2.4 4.8 6 4.8c2.1 0 3.6 1.1 4.5 2.5.4.6 1.1.6 1.5 0 .9-1.4 2.4-2.5 4.5-2.5 3.6 0 5.2 3.8 3.7 7C19.5 16.4 12 21 12 21z"/></svg>',x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',cp:'<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="3"/><path d="M5 15V6a2 2 0 012-2h9"/></svg>'};
const pane=(k,name,addr,net,note)=>`<div class="dnPane" data-p="${k}"><div class="dnQr">${qrSvg(k)}</div>${net?`<div class="dnNet">${net}</div>`:""}<button class="dnAddr" type="button" data-c="${addr}" aria-label="Copy ${name} address">${addr}</button><button class="dnCopy" type="button" data-c="${addr}">${I.cp}<span>Copy ${name} address</span></button><p class="dnNote">${note}</p></div>`;
const bg=document.createElement("div");bg.id="dnBg";bg.setAttribute("role","dialog");bg.setAttribute("aria-modal","true");bg.setAttribute("aria-label","Donate to xmmgpt");
bg.innerHTML=`<div class="dnGlow"></div>
<div class="dnBar"><b>xmmgpt</b><button class="dnX" type="button" aria-label="Close">${I.x}</button></div>
<div class="dnPage">
<div class="dnHero"><div class="dnHeart">${I.heart}</div><h1>Help keep xmmgpt <span>free</span></h1>
<p class="dnLead">Hi, I'm XMM, a solo developer. XMMGPT has no ads and no paywall, and every donation, big or small, helps me keep it running and make it better. Thank you 💛</p></div>
<div class="dnWhy"><div><b>🆓</b><span><em>Free for everyone</em>Free for everyone</span></div><div><b>🖥️</b><span><em>Keeps it running</em>Servers cost money</span></div><div><b>🚀</b><span><em>Builds new things</em>Made by one person</span></div></div>
<div class="dnCard"><div class="dnTabs" role="tablist"><button type="button" role="tab" data-t="usdt" class="on">USDT</button><button type="button" role="tab" data-t="btc">Bitcoin</button></div>
${pane("usdt","USDT",USDT,USDT_NET,"Send only USDT to this address. Please double-check the network in your wallet and try a small test amount first.")}
${pane("btc","Bitcoin",BTC,"Bitcoin network","Send only Bitcoin (BTC) to this address. Scan the code or copy the address.")}</div>
<p class="dnFoot"><b>Can't donate right now?</b><br>No worries at all. Telling a friend about xmmgpt helps just as much.</p>
<button class="dnClose" type="button">Close</button></div>`;
const toast=document.createElement("div");toast.id="dnToast";toast.textContent="Address copied ✓";toast.setAttribute("role","status");
const add=()=>{document.body.appendChild(bg);document.body.appendChild(toast)};document.body?add():addEventListener("DOMContentLoaded",add);
let last=null,tt=0;
const tab=k=>{bg.querySelectorAll(".dnTabs button").forEach(b=>{const on=b.dataset.t===k;b.classList.toggle("on",on);b.setAttribute("aria-selected",on)});bg.querySelectorAll(".dnPane").forEach(p=>p.classList.toggle("on",p.dataset.p===k))};
const open=()=>{last=document.activeElement;tab("usdt");bg.classList.add("on");bg.scrollTop=0;document.documentElement.style.overflow="hidden";const x=bg.querySelector(".dnX");x&&x.focus({preventScroll:true})};
const shut=()=>{bg.classList.remove("on");document.documentElement.style.overflow="";if(last&&last.focus)try{last.focus({preventScroll:true})}catch(_){}};
window.XMM_DONATE=open;
const copy=async t=>{try{await navigator.clipboard.writeText(t);return true}catch(_){try{const a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();const ok=document.execCommand("copy");a.remove();return ok}catch(e){return false}}};
bg.addEventListener("click",async e=>{
 if(e.target.closest(".dnX,.dnClose"))return shut();
 const t=e.target.closest(".dnTabs button");if(t)return tab(t.dataset.t);
 const c=e.target.closest("[data-c]");if(c){const ok=await copy(c.dataset.c);toast.textContent=ok?"Address copied ✓":"Copy failed, select the address and copy it";toast.style.background=ok?"#22c55e":"#ef4444";toast.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove("on"),1800);
  const b=c.classList.contains("dnCopy")?c:c.parentNode.querySelector(".dnCopy"),s=b&&b.querySelector("span");if(s&&ok){const o=s.textContent;b.classList.add("ok");s.textContent="Copied ✓";setTimeout(()=>{b.classList.remove("ok");s.textContent=o},1800)}}
});
addEventListener("keydown",e=>{if(e.key==="Escape"&&bg.classList.contains("on")){e.stopPropagation();shut()}
 if(e.key==="Tab"&&bg.classList.contains("on")){const f=[...bg.querySelectorAll("button")].filter(b=>b.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}},true);
addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("[data-donate]");if(a){e.preventDefault();open()}});
if(isApp){
/* /donate in the chat box */
addEventListener("keydown",e=>{if(e.key!=="Enter"||e.shiftKey)return;const t=e.target;if(t&&(t.id==="msg"||t.id==="ta")&&t.value.trim().toLowerCase()==="/donate"){e.preventDefault();e.stopImmediatePropagation();t.value="";open()}},true);
}
})();
