// Guarda o jogo no aparelho para abrir com internet fraca. Mude o número ao publicar arquivos novos.
const CACHE='braillenario-v21',CORE=['./','./corrida/','./manifest.webmanifest','./icon-192.png','./icon-512.png',...['exemplo.jpg',...['capa','folha','corrida','m1','m2','m3','m4',...['azul','amar','verm','verde'].flatMap(c=>['giro_'+c,c+0,c+1])].map(n=>n+'.webp')].map(n=>'./arte/'+n)],RAIZ=new URL('./',self.location).pathname;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('braillenario-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,p=new URL(r.url).pathname;if(r.method!=='GET')return;
 if(r.mode==='navigate'){const pag=p===RAIZ||p===RAIZ+'index.html'?'./':p===RAIZ+'corrida/'||p===RAIZ+'corrida/index.html'?'./corrida/':'';if(!pag)return; // só as páginas dos jogos são guardadas
  const rede=fetch(r.url,{cache:'no-cache'}).then(async x=>{if(x.ok)await(await caches.open(CACHE)).put(pag,x.clone());return x});e.waitUntil(rede.catch(()=>{}));
  // internet lenta: depois de 1,5 segundo abre a versão guardada
  return e.respondWith(Promise.race([rede,new Promise((_,n)=>setTimeout(n,1500))]).catch(async()=>await caches.match(pag)||rede))}
 if(CORE.some(c=>new URL(c,self.location).pathname===p))e.respondWith(caches.match(r).then(h=>h||fetch(r)))});
