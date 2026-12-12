/* XMM Maps service worker: network first, cached app shell as the offline fallback */
const C="xmm-maps-863";
const SHELL=["/map/index.html","/map/maps.css?v=551","/map/ui.css?v=551","/map/icons.js?v=551","/map/coords.js?v=551","/map/places.js?v=551","/map/nav.js?v=862","/map/app.js?v=862","/map/v862.js?v=862","/map/v862.css?v=862","/map/icon-192.png?v=863"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}))});
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("xmm-maps-")&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=="GET"||u.origin!==location.origin)return;
 e.respondWith(fetch(r).then(res=>{if(res.ok){const x=res.clone();caches.open(C).then(c=>c.put(r,x))}return res})
  .catch(async()=>(await caches.match(r))||(r.mode==="navigate"?await caches.match("/map/index.html"):Response.error())))});
