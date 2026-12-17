/* XMM Maps service worker: network first, cached app shell as the offline fallback */
const C="xmm-maps-1082";
const SHELL=["/map/index.html","/map/m870.css?v=877","/map/m870.js?v=877","/map/app.js?v=870","/map/m877.js?v=889","/map/m877.css?v=877","/map/m889.css?v=889","/map/splash.js?v=1082","/map/icon-192.png?v=1082"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}))});
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("xmm-maps-")&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=="GET"||u.origin!==location.origin)return;
 e.respondWith(fetch(r).then(res=>{if(res.ok){const x=res.clone();caches.open(C).then(c=>c.put(r,x))}return res})
  .catch(async()=>(await caches.match(r))||(r.mode==="navigate"?await caches.match("/map/index.html"):Response.error())))});
