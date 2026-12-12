// XMM AI icon generator. node icons/build-icons.js  -> writes icons/*.svg and icons/*-1024.png (needs playwright)
const fs=require('fs'),path=require('path');
const W=1024;
function frame(bgDefs,bg,content,mode,extra=''){
  const r=mode==='rounded'?230:0;
  const sc=mode==='maskable'?0.8:1;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}" width="${W}" height="${W}">
<defs>${bgDefs}<clipPath id="cl"><rect width="${W}" height="${W}" rx="${r}"/></clipPath></defs>
<g clip-path="url(#cl)">${bg}
<g transform="translate(512 512) scale(${sc}) translate(-512 -512)">${content}</g>${extra}</g></svg>`;
}
// ---------- 1. Monogram ----------
function monogram(mode,extra){
  const L=`<g fill="none" stroke="#fff" stroke-width="40" stroke-linejoin="bevel" stroke-linecap="butt">
<path d="M254 876V758L322 812L390 758V876"/><path d="M420 876V758L488 812L556 758V876"/>
<path d="M586 876L652 758L718 876M612 826H692"/><path d="M752 758V876"/></g>`;
  const X=`<g stroke-linecap="square" fill="none"><g stroke="#fff" stroke-width="130"><path d="M268 130L756 618M756 130L268 618"/></g></g>`;
  return frame('', `<rect width="${W}" height="${W}" fill="#000"/>`, X+L, mode, extra);
}
// ---------- 2. Geometric X ----------
function geometric(mode,extra){
  const MAP=extra==='__map__';if(MAP)extra='';
  const defs=`<filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<linearGradient id="ag" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".92"/><stop offset="1" stop-color="#e6f1ff"/></linearGradient>`;
  const hair=`<g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="9" stroke-linejoin="miter">
<path d="M122 492L158 540M158 492L122 540"/>
<path d="M176 540V492L194 516L212 492V540"/><path d="M230 540V492L248 516L266 492V540"/>
<path d="M756 540L774 492L792 540M762 525H786"/><path d="M816 492V540"/></g>`;
  const B=`<g fill="none" stroke="#fff" stroke-width="124" stroke-linecap="butt"><path d="M222 222L452 452"/><path d="M572 572L802 802"/></g>
<rect x="838" y="838" width="0" height="0"/>`;
  const bar2=`<g><path d="M212 812L742 282" stroke="#000" stroke-width="196" fill="none"/><path d="M212 812L742 282" stroke="url(#ag)" stroke-width="124" fill="none"/></g>`;
  const arrow=`<g filter="url(#gl)"><path d="M884 140L664 196L828 360Z" fill="#fff"/></g>`;
  const dot=`<rect x="786" y="786" width="40" height="40" fill="#000"/>`;
  if(MAP){const mp=`<rect width="${W}" height="${W}" fill="#0c1422"/>
<path d="M-20 700C200 640 330 800 520 740S860 560 1060 640V1060H-20Z" fill="#12304f"/>
<g fill="#10281f"><rect x="70" y="90" width="210" height="150" rx="26"/><rect x="740" y="760" width="220" height="170" rx="26"/><rect x="600" y="70" width="150" height="110" rx="22"/></g>
<g stroke="#5d7396" stroke-opacity=".5" fill="none" stroke-linecap="round"><g stroke-width="22"><path d="M-20 300H1060M-20 820H1060M180 -20V1060M850 -20V1060"/></g><g stroke-width="12"><path d="M-20 120H1060M-20 560H1060M-20 960H1060M420 -20V1060M640 -20V1060M40 -20V1060M960 -20V1060"/></g><g stroke-width="26" stroke="#8fa6cc" stroke-opacity=".6"><path d="M-20 980L1060 60"/></g></g>
<rect width="${W}" height="${W}" fill="#000" fill-opacity=".28"/>`;
 return frame(defs,mp,B+bar2.replace(/<path[^>]*stroke="#000"[^>]*\/>/,'')+arrow,mode,'');}
  return frame(defs,`<rect width="${W}" height="${W}" fill="#000"/>`, hair+B+bar2+arrow, mode, extra);
}
// ---------- 3. Tech / AI ----------
function tech(mode,extra){
  const defs=`<radialGradient id="bg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#14265e"/><stop offset=".55" stop-color="#0a1740"/><stop offset="1" stop-color="#040a22"/></radialGradient>
<filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="20" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="gs" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  const net=`<g fill="none" stroke="#5f86ff" stroke-opacity=".34" stroke-width="3.5" stroke-linejoin="round">
<path d="M0 214H150L206 158H330"/><path d="M0 468H112L170 410H260"/><path d="M0 760H136L196 820H300"/>
<path d="M1024 250H890L836 196H730"/><path d="M1024 520H920L866 574H770"/><path d="M1024 800H880L826 744H740"/>
<path d="M300 0V90L360 150"/><path d="M700 0V110L650 160"/><path d="M360 1024V930L420 880"/><path d="M670 1024V950L610 890"/>
<path d="M206 158L170 410M830 196L866 574M196 820L360 150M826 744L650 160" stroke-opacity=".16"/></g>
<g fill="#8fb0ff" fill-opacity=".7"><circle cx="330" cy="158" r="9"/><circle cx="260" cy="410" r="9"/><circle cx="300" cy="820" r="9"/><circle cx="730" cy="196" r="9"/><circle cx="770" cy="574" r="9"/><circle cx="740" cy="744" r="9"/><circle cx="360" cy="150" r="7"/><circle cx="650" cy="160" r="7"/><circle cx="420" cy="880" r="7"/><circle cx="610" cy="890" r="7"/><circle cx="206" cy="158" r="6"/><circle cx="836" cy="196" r="6"/></g>`;
  const mark=`<g filter="url(#gl)" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><path d="M296 226L728 658M728 226L296 658" stroke-width="104"/></g>
<g filter="url(#gs)" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" stroke-linejoin="round">
<path d="M300 836V756L350 806L400 756V836"/><path d="M432 836V756L482 806L532 756V836"/><path d="M572 836L622 756L672 836M590 806H654"/><path d="M718 756V836"/></g>`;
  return frame(defs,`<rect width="${W}" height="${W}" fill="url(#bg)"/>`+net, mark, mode, extra);
}
const pin=`<g transform="translate(800 790) scale(.66)"><circle cx="110" cy="110" r="118" fill="#000" fill-opacity=".92"/><path d="M110 40c-37 0-62 26-62 58 0 42 62 98 62 98s62-56 62-98c0-32-25-58-62-58z" fill="#ff4d3d"/><circle cx="110" cy="98" r="22" fill="#fff"/></g>`;
const V={monogram,geometric,tech};
module.exports={V,pin};
if(require.main===module){(async()=>{
  const {chromium}=require('playwright');const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:W}});
  const out=path.join(__dirname);
  for(const [n,f] of Object.entries(V)){
    for(const mode of ['rounded','full','maskable']){
      for(const map of [false,true]){
        const svg=f(mode,map?(n==='geometric'?'__map__':pin):'');
        const base=`${n}${map?'-map':''}-${mode}`;
        fs.writeFileSync(path.join(out,base+'.svg'),svg);
        await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
        await p.screenshot({path:path.join(out,base+'-1024.png'),omitBackground:true,clip:{x:0,y:0,width:W,height:W}});
      }}}
  await b.close();})();}
