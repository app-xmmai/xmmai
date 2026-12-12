// node icons/apply-icon.js [monogram|geometric|tech]  — rewrites every app icon file in place (same names/sizes).
const {execSync}=require('child_process'),fs=require('fs'),path=require('path');
const v=process.argv[2]||'geometric',root=path.join(__dirname,'..'),I=__dirname;
if(!['monogram','geometric','tech'].includes(v))throw new Error('pick monogram|geometric|tech');
const skip=/^(\.git|xmmai-[^/]*|media\/old-icons|icons)(\/|$)/;
function walk(d,o=[]){for(const f of fs.readdirSync(d)){const p=path.join(d,f),r=path.relative(root,p);if(skip.test(r))continue;const s=fs.statSync(p);s.isDirectory()?walk(p,o):o.push(r)}return o}
const files=walk(root).filter(r=>/(^|\/)(icon[^/]*|favicon[^/]*|pwa-[^/]*|apple-touch-icon[^/]*|xmmai-ring|cloud-512|cloud-favicon)\.(png|ico|svg)$/i.test(r));
const sh=c=>execSync(c,{stdio:'pipe'});
let n=0;
for(const r of files){
  const abs=path.join(root,r),ext=path.extname(r).toLowerCase(),isMap=r.startsWith('map/');
  const k=(isMap?v+'-map-':v+'-');
  if(ext==='.svg'){const m=/full|flat/.test(r)?'full':'rounded';fs.copyFileSync(path.join(I,k+m+'.svg'),abs);n++;continue}
  if(ext==='.ico'){const src=path.join(I,k+'rounded-1024.png');sh(`convert "${src}" -define icon:auto-resize=16,32,48 "${abs}"`);n++;continue}
  let alpha=false,w=0;
  try{const o=sh(`identify -format "%[channels] %w" "${abs}"`).toString().split(' ');alpha=/a/.test(o[0]);w=+o[1]}catch(e){continue}
  const mode=/maskable/.test(r)?'maskable':(alpha?'rounded':'full');
  const src=path.join(I,k+mode+'-1024.png');
  sh(`convert "${src}" -filter Lanczos -resize ${w}x${w} "${abs}"`);n++;
}
console.log('updated',n,'icon files with',v);
