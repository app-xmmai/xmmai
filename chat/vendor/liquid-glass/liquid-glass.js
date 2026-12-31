/* Liquid Glass from https://github.com/archisvaze/liquid-glass (commit dd9e4ac), MIT, see LICENSE beside this file.
   The refraction maps and the SVG filter are copied unchanged; only the glue at the bottom connects them to our input.
   Chrome, Edge and Brave bend the live page behind the input. Firefox and WebKit (Safari, WebKitGTK) cannot do that
   (no SVG-filter backdrop-filter there), so there the same filter bends a copy of the messages placed inside the input. */
(function(){
"use strict";
        const SURFACE_FNS = {
            convex_squircle: (x) => Math.pow(1 - Math.pow(1 - x, 4), 0.25),
            convex_circle: (x) => Math.sqrt(1 - (1 - x) * (1 - x)),
            concave: (x) => 1 - Math.sqrt(1 - (1 - x) * (1 - x)),
            lip: (x) => {
                const convex = Math.pow(1 - Math.pow(1 - Math.min(x * 2, 1), 4), 0.25);
                const concave = 1 - Math.sqrt(1 - (1 - x) * (1 - x)) + 0.1;
                const t = 6 * x ** 5 - 15 * x ** 4 + 10 * x ** 3;
                return convex * (1 - t) + concave * t;
            },
        };

        function calculateRefractionProfile(glassThickness, bezelWidth, heightFn, ior, samples) {
            samples = samples || 128;
            const eta = 1 / ior;
            function refract(nx, ny) {
                const dot = ny;
                const k = 1 - eta * eta * (1 - dot * dot);
                if (k < 0) return null;
                const sq = Math.sqrt(k);
                return [-(eta * dot + sq) * nx, eta - (eta * dot + sq) * ny];
            }
            const profile = new Float64Array(samples);
            for (let i = 0; i < samples; i++) {
                const x = i / samples;
                const y = heightFn(x);
                const dx = x < 1 ? 0.0001 : -0.0001;
                const y2 = heightFn(x + dx);
                const deriv = (y2 - y) / dx;
                const mag = Math.sqrt(deriv * deriv + 1);
                const ref = refract(-deriv / mag, -1 / mag);
                if (!ref) {
                    profile[i] = 0;
                    continue;
                }
                profile[i] = ref[0] * ((y * bezelWidth + glassThickness) / ref[1]);
            }
            return profile;
        }

        function generateDisplacementMap(w, h, radius, bezelWidth, profile, maxDisp) {
            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            const ctx = c.getContext('2d');
            const img = ctx.createImageData(w, h);
            const d = img.data;
            for (let i = 0; i < d.length; i += 4) {
                d[i] = 128;
                d[i + 1] = 128;
                d[i + 2] = 0;
                d[i + 3] = 255;
            }

            const r = radius,
                rSq = r * r,
                r1Sq = (r + 1) ** 2;
            const rBSq = Math.max(r - bezelWidth, 0) ** 2;
            const wB = w - r * 2,
                hB = h - r * 2,
                S = profile.length;

            for (let y1 = 0; y1 < h; y1++) {
                for (let x1 = 0; x1 < w; x1++) {
                    const x = x1 < r ? x1 - r : x1 >= w - r ? x1 - r - wB : 0;
                    const y = y1 < r ? y1 - r : y1 >= h - r ? y1 - r - hB : 0;
                    const dSq = x * x + y * y;
                    if (dSq > r1Sq || dSq < rBSq) continue;
                    const dist = Math.sqrt(dSq);
                    const fromSide = r - dist;
                    const op = dSq < rSq ? 1 : 1 - (dist - Math.sqrt(rSq)) / (Math.sqrt(r1Sq) - Math.sqrt(rSq));
                    if (op <= 0 || dist === 0) continue;
                    const cos = x / dist,
                        sin = y / dist;
                    const bi = Math.min(((fromSide / bezelWidth) * S) | 0, S - 1);
                    const disp = profile[bi] || 0;
                    const dX = (-cos * disp) / maxDisp,
                        dY = (-sin * disp) / maxDisp;
                    const idx = (y1 * w + x1) * 4;
                    d[idx] = (128 + dX * 127 * op + 0.5) | 0;
                    d[idx + 1] = (128 + dY * 127 * op + 0.5) | 0;
                }
            }
            ctx.putImageData(img, 0, 0);
            return c.toDataURL();
        }

        function generateSpecularMap(w, h, radius, bezelWidth, angle) {
            angle = angle != null ? angle : Math.PI / 3;
            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            const ctx = c.getContext('2d');
            const img = ctx.createImageData(w, h);
            const d = img.data;
            d.fill(0);

            const r = radius,
                rSq = r * r,
                r1Sq = (r + 1) ** 2;
            const rBSq = Math.max(r - bezelWidth, 0) ** 2;
            const wB = w - r * 2,
                hB = h - r * 2;
            const sv = [Math.cos(angle), Math.sin(angle)];

            for (let y1 = 0; y1 < h; y1++) {
                for (let x1 = 0; x1 < w; x1++) {
                    const x = x1 < r ? x1 - r : x1 >= w - r ? x1 - r - wB : 0;
                    const y = y1 < r ? y1 - r : y1 >= h - r ? y1 - r - hB : 0;
                    const dSq = x * x + y * y;
                    if (dSq > r1Sq || dSq < rBSq) continue;
                    const dist = Math.sqrt(dSq);
                    const fromSide = r - dist;
                    const op = dSq < rSq ? 1 : 1 - (dist - Math.sqrt(rSq)) / (Math.sqrt(r1Sq) - Math.sqrt(rSq));
                    if (op <= 0 || dist === 0) continue;
                    const cos = x / dist,
                        sin = -y / dist;
                    const dot = Math.abs(cos * sv[0] + sin * sv[1]);
                    const edge = Math.sqrt(Math.max(0, 1 - (1 - fromSide) ** 2));
                    const coeff = dot * edge;
                    const col = (255 * coeff) | 0;
                    const alpha = (col * coeff * op) | 0;
                    const idx = (y1 * w + x1) * 4;
                    d[idx] = col;
                    d[idx + 1] = col;
                    d[idx + 2] = col;
                    d[idx + 3] = alpha;
                }
            }
            ctx.putImageData(img, 0, 0);
            return c.toDataURL();
        }


/* ---- XMM glue ---- */
var ua=navigator.userAgent;
var FF=/Firefox\//.test(ua);
var CHROME=/(Chrome|Chromium)\//.test(ua)&&!/(CriOS|FxiOS|EdgiOS|OPiOS)/.test(ua);
var WEBKIT=/AppleWebKit\//.test(ua)&&!CHROME&&!/(Edg|OPR|SamsungBrowser)\//.test(ua); /* Safari and WebKitGTK (desktop app) */
var MIRROR=FF||WEBKIT; /* no SVG backdrop-filter: bend a copy of the messages, like Firefox */
if(!MIRROR&&!CHROME)return;
var d=document,dock=d.getElementById("dock");if(!dock)return;
/* the demo defaults with shine off (flat look), gentler bending and a light blur */
var glassThick=80,bezelW=60,ior=3,scaleRatio=.6,blurAmt=2,specOpacity=0,specSat=1;
var svg=d.createElementNS("http://www.w3.org/2000/svg","svg");
svg.setAttribute("width","0");svg.setAttribute("height","0");svg.setAttribute("color-interpolation-filters","sRGB");
svg.setAttribute("aria-hidden","true");svg.style.cssText="position:absolute;overflow:hidden";
var defs=d.createElementNS("http://www.w3.org/2000/svg","defs");svg.appendChild(defs);d.body.appendChild(svg);
var box,last="",topLayers=new Map();
var topSel="#top button";
function build(){
  if(!box||!box.isConnected)return;
  var w=box.offsetWidth,h=box.offsetHeight;if(w<2||h<2)return;
  var radius=Math.floor(Math.min(parseFloat(getComputedStyle(box).borderTopLeftRadius)||24,w/2,h/2));
  if(last===w+","+h+","+radius)return;last=w+","+h+","+radius;
  var heightFn=SURFACE_FNS.convex_squircle;
  var clampedBezel=Math.max(1,Math.min(bezelW,radius-1,Math.min(w,h)/2-1));
  var profile=calculateRefractionProfile(glassThick,clampedBezel,heightFn,ior,128);
  var maxDisp=Math.max.apply(null,Array.from(profile).map(Math.abs))||1;
  var dispUrl=generateDisplacementMap(w,h,radius,clampedBezel,profile,maxDisp);
  var specUrl=generateSpecularMap(w,h,radius,clampedBezel*2.5);
  var scale=maxDisp*scaleRatio;
            const markup = `<filter id="liquid-glass-filter" x="0%" y="0%" width="100%" height="100%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="${blurAmt}" result="blurred_source" />
      <feImage href="${dispUrl}" x="0" y="0" width="${w}" height="${h}" result="disp_map" />
      <feDisplacementMap in="blurred_source" in2="disp_map"
        scale="${scale}" xChannelSelector="R" yChannelSelector="G"
        result="displaced" />
      <feColorMatrix in="displaced" type="saturate" values="${specSat}" result="displaced_sat" />
      <feImage href="${specUrl}" x="0" y="0" width="${w}" height="${h}" result="spec_layer" />
      <feComposite in="displaced_sat" in2="spec_layer" operator="in" result="spec_masked" />
      <feComponentTransfer in="spec_layer" result="spec_faded">
        <feFuncA type="linear" slope="${specOpacity}" />
      </feComponentTransfer>
      <feBlend in="spec_masked" in2="displaced" mode="normal" result="with_sat" />
      <feBlend in="spec_faded" in2="with_sat" mode="normal" />
    </filter>`;
  defs.innerHTML=markup;d.documentElement.classList.add(MIRROR?"xlg-ff":"xlg");if(MIRROR)mirror();
}
/* ---- Firefox / WebKit: the copy of the messages ---- */
var view=d.getElementById("view"),layer,copy,builtAt=0,timer=0,raf=0;
function mirror(){
  timer=0;if(!box||!view)return;
  if(layer)layer.remove();
  layer=d.createElement("div");layer.setAttribute("aria-hidden","true");layer.setAttribute("inert","");layer.inert=true;
  layer.style.cssText="position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:-1";
  var bent=d.createElement("div");
  /* WebKitGTK (DMABUF renderer off in the desktop app) leaves a stuck strip at the bottom of this filtered
     layer when the copy scrolls; promoting it to its own layer makes WebKit repaint the whole filter. */
  bent.style.cssText="position:absolute;inset:0;overflow:hidden;background:#22232a;filter:url(#liquid-glass-filter)"+(WEBKIT?";transform:translateZ(0);will-change:transform":"");
  copy=view.cloneNode(true);
  var r=box.getBoundingClientRect();prune(view,copy,r.top-600,r.bottom+600);
  copy.querySelectorAll("script,iframe,video,audio").forEach(function(n){n.remove()});
  copy.removeAttribute("aria-live");
  bent.appendChild(copy);layer.appendChild(bent);box.insertBefore(layer,box.firstChild);
  builtAt=view.scrollTop;place();topMirrorAll();
}
/* leave out whatever is far from the input, keeping its height, so copying stays quick */
function prune(o,c,top,bottom){
  for(var i=0;i<o.children.length;i++){
    var a=o.children[i],b=c.children[i],r=a.getBoundingClientRect();
    if(!r.height)continue;
    if(r.bottom<top||r.top>bottom){b.textContent="";b.style.cssText+=";box-sizing:border-box!important;height:"+r.height+"px!important;min-height:"+r.height+"px!important;visibility:hidden!important"}
    else if(r.height>bottom-top)prune(a,b,top,bottom);
  }
}
function place(){
  if(!layer||!layer.isConnected)return;
  var v=view.getBoundingClientRect(),b=layer.getBoundingClientRect();
  var o={position:"absolute",left:(v.left-b.left)+"px",top:(v.top-b.top)+"px",width:v.width+"px",height:v.height+"px",
    "max-height":"none",margin:"0",overflow:"hidden","scroll-behavior":"auto",opacity:".55"};
  for(var k in o)copy.style.setProperty(k,o[k],"important");
  copy.scrollTop=view.scrollTop;
  topPlace();
}
/* ---- Firefox / WebKit: bent mirror copy under each top bar button ---- */
function topMirrorAll(){
  if(!MIRROR||!view)return;
  topLayers.forEach(function(l){l.remove()});
  topLayers.clear();
  d.querySelectorAll(topSel).forEach(function(b){
    if(!b||!b.isConnected||b.offsetWidth<2||b.offsetHeight<2)return;
    var r=b.getBoundingClientRect();
    if(getComputedStyle(b).position==="static")b.style.position="relative";
    var layer=d.createElement("div");layer.className="xlg-top";layer.setAttribute("aria-hidden","true");layer.setAttribute("inert","");layer.inert=true;
    layer.style.cssText="position:absolute;inset:0;z-index:-1;border-radius:inherit;overflow:hidden;pointer-events:none";
    var bent=d.createElement("div");
    bent.style.cssText="position:absolute;inset:0;overflow:hidden;background:#22232a;filter:url(#liquid-glass-filter)"+(WEBKIT?";transform:translateZ(0);will-change:transform":"");
    var copy=view.cloneNode(true);
    copy.querySelectorAll("script,iframe,video,audio").forEach(function(n){n.remove()});
    copy.removeAttribute("aria-live");
    var vr=view.getBoundingClientRect();
    var o={position:"absolute",left:(vr.left-r.left)+"px",top:(vr.top-r.top)+"px",width:vr.width+"px",height:vr.height+"px","max-height":"none",margin:"0",overflow:"hidden",opacity:".55"};
    for(var k in o)copy.style.setProperty(k,o[k],"important");
    copy.scrollTop=view.scrollTop;
    bent.appendChild(copy);layer.appendChild(bent);b.appendChild(layer);
    topLayers.set(b,layer);
  });
  topPlace();
}
function topPlace(){
  if(!MIRROR)return;
  topLayers.forEach(function(layer,b){
    if(!layer.isConnected)return;
    var r=b.getBoundingClientRect();if(r.width<2||r.height<2){layer.remove();topLayers.delete(b);return}
    var bent=layer.firstElementChild,copy=bent&&bent.firstElementChild;
    if(copy){copy.style.left=(view.getBoundingClientRect().left-r.left)+"px";copy.style.top=(view.getBoundingClientRect().top-r.top)+"px";copy.scrollTop=view.scrollTop;}
  });
}
function later(){if(MIRROR&&!timer)timer=setTimeout(mirror,250)}
if(MIRROR&&view){
  view.addEventListener("scroll",function(){if(Math.abs(view.scrollTop-builtAt)>400)later();if(!raf)raf=requestAnimationFrame(function(){raf=0;place()})},{passive:true});
  new MutationObserver(later).observe(view,{childList:true,subtree:true,characterData:true});
  addEventListener("resize",function(){later();topPlace();});
  var topRoot=d.getElementById("top");if(topRoot)new MutationObserver(function(ms){ /* ignore our own layers, or this loops forever */
    if(ms.some(function(m){return [].concat([].slice.call(m.addedNodes),[].slice.call(m.removedNodes)).some(function(n){return n.className!=="xlg-top"})}))later();
  }).observe(topRoot,{childList:true,subtree:true});
}
var ro=new ResizeObserver(build);
function find(){var b=dock.querySelector(".ds-box");if(b&&b!==box){ro.disconnect();box=b;last="";ro.observe(b);build()}}
new MutationObserver(find).observe(dock,{childList:true,subtree:true});find();
})();
