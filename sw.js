/* Con internet siempre trae la versión más nueva; sin internet usa la última guardada. */
const CACHE='pedido-v1';
const FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
const FONTS=['https://fonts.googleapis.com','https://fonts.gstatic.com'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url),own=u.href.startsWith(self.registration.scope);
  if(r.method!=='GET'||!(own||FONTS.includes(u.origin)))return;
  const key=r.mode==='navigate'?self.registration.scope:r;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    if(!own){const hit=await c.match(key);if(hit)return hit;}
    try{
      const net=await fetch(r,own?{cache:'no-cache'}:{});
      if(net.ok||net.type==='opaque')e.waitUntil(c.put(key,net.clone()));
      return net;
    }catch(err){return (await c.match(key))||Response.error();}
  })());
});
