/* XMM Maps service worker: network first, cached app shell as the offline fallback */
const C="xmm-maps-467";
const SHELL=["/map/index.html","/map/maps.css?v=546","/map/ui.css?v=546","/map/icons.js?v=546","/map/coords.js?v=546","/map/places.js?v=546","/map/nav.js?v=546","/map/app.js?v=546","/map/icon-192.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}))});
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("xmm-maps-")&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=="GET"||u.origin!==location.origin)return;
 e.respondWith(fetch(r).then(res=>{if(res.ok){const x=res.clone();caches.open(C).then(c=>c.put(r,x))}return res})
  .catch(async()=>(await caches.match(r))||(r.mode==="navigate"?await caches.match("/map/index.html"):Response.error())))});
