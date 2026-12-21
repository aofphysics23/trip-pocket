// Network first: always use the newest app when online, cached copy when offline.
const C='harbill-v7';
const FILES=['./','index.html','qrcode.js','firebase-app-compat.js','firebase-firestore-compat.js','firebase-config.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!font)return;
  e.respondWith(caches.open(C).then(async c=>{
    if(font){const hit=await c.match(e.request);if(hit)return hit}
    try{
      const r=await fetch(e.request,font?{}:{cache:'no-cache'});
      if(r.ok||r.type==='opaque')c.put(e.request,r.clone());
      return r;
    }catch(err){
      return (await c.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'?c.match('index.html'):Response.error());
    }
  }));
});
