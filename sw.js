// Modo sin conexión: guarda la página, las tipografías y los imprimibles para que todo abra sin internet.
const CACHE='navi-v1';
const PRECACHE=['./','./index.html','./imprimibles/palabras.pdf','./imprimibles/que-cambio.pdf','./imprimibles/trineo.pdf'];
const FONT_HOSTS=['fonts.googleapis.com','fonts.gstatic.com'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(PRECACHE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  // tipografías: primero la copia guardada
  if(FONT_HOSTS.includes(url.hostname)){
    e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(req);if(hit)return hit;
      const res=await fetch(req);if(res&&(res.ok||res.type==='opaque'))c.put(req,res.clone());return res}));
    return;
  }
  if(url.origin!==location.origin)return;
  // página y archivos propios: primero internet (para recibir cambios), y si no hay, la copia guardada
  e.respondWith(fetch(req).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp))}return res})
    .catch(()=>caches.match(req,{ignoreSearch:true}).then(hit=>hit||(req.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
