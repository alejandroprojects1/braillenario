// Guarda o jogo no aparelho para abrir com internet fraca. Mude o número ao publicar arquivos novos.
const CACHE='braillenario-v5',CORE=['./','./manifest.webmanifest','./icon-192.png','./icon-512.png'],RAIZ=new URL('./',self.location).pathname;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('braillenario-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,p=new URL(r.url).pathname;if(r.method!=='GET')return;
 if(r.mode==='navigate'){if(p!==RAIZ&&p!==RAIZ+'index.html')return; // só a página do jogo é guardada como página inicial
  const rede=fetch(r.url,{cache:'no-cache'}).then(async x=>{if(x.ok)await(await caches.open(CACHE)).put('./',x.clone());return x});e.waitUntil(rede.catch(()=>{}));
  // internet lenta: depois de 4 segundos abre a versão guardada
  return e.respondWith(Promise.race([rede,new Promise((_,n)=>setTimeout(n,4000))]).catch(async()=>await caches.match('./')||rede))}
 if(CORE.some(c=>new URL(c,self.location).pathname===p))e.respondWith(caches.match(r).then(h=>h||fetch(r)))});
