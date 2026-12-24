// Guarda o jogo no aparelho para abrir com internet fraca. Mude o número ao publicar arquivos novos.
const CACHE='braillenario-v1',CORE=['./','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('braillenario-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.url.endsWith('.pdf'))return;
 if(r.mode==='navigate')return e.respondWith(fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(CACHE).then(k=>k.put('./',c))}return x}).catch(()=>caches.match('./')));
 e.respondWith(caches.match(r).then(h=>h||fetch(r)))});
