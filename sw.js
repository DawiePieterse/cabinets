// Offline shell: pages from the network first, everything else from the cache first
const V='cabinets-v2',SHELL=['./','index.html','view3d.js','manifest.json','icon.svg','icon-192.png','icon-512.png'];
const CDN=['cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('cabinets-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||(u.origin!==location.origin&&!CDN.includes(u.hostname)))return;
  const put=x=>{if(x.ok||x.type==='opaque'){const c=x.clone();e.waitUntil(caches.open(V).then(q=>q.put(r,c)))}return x};
  // app files: network first, so a new version shows on the next load
  if(u.origin===location.origin)e.respondWith(fetch(r).then(put).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));
  else e.respondWith(caches.match(r).then(m=>m||fetch(r).then(put)));
});
