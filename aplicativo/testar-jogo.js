// node testar-jogo.js <saida> : joga as 40 fases na tela, com erro e dica, e tira fotos
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),o=process.argv[2];
(async()=>{const s=http.createServer((q,r)=>{const f=__dirname+'/..'+(q.url==='/'?'/index.html':q.url);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('.webmanifest')?'application/manifest+json':'image/png');r.end(fs.readFileSync(f))}).listen(0);const u=`http://localhost:${s.address().port}/`;
const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>console.log('ERRO',e.message));
const F=n=>p.screenshot({path:`${o}/j-${n}.png`});await p.goto(u);await F('ini');await p.click('#bjogar');await p.click('[data-f]');
const D=JSON.parse(fs.readFileSync(__dirname+'/../gerador/fases.json')),A={...D.alfabeto,...D.acentos};let ok=0;
for(const f of D.fases){const jn=await p.textContent('#jn');if(jn!==`Mundo ${f.mundo}, fase ${f.fase}`)console.log('fora de ordem',jn,f.palavra);
 if(f.fase===1){await p.click('#bconf');const e=await p.textContent('#jm');await p.click('#bjd');console.log(f.mundo,'|',e,'|',await p.textContent('#jm'))}
 for(let i=0;i<f.palavra.length;i++){await p.click(`#abas [data-i="${i}"]`);for(let k=0;k<6;k++){const q=p.locator(`#mesa [data-k="${k}"]`),on=(await q.getAttribute('aria-pressed'))==='true';if(on!==A[f.palavra[i]].includes(k+1))await q.click()}
  if(f.fase===2&&i===2)await F('m'+f.mundo);if(f.tipo==='some')await p.click(`#alfa [data-l="${f.palavra[i]}"]`)}
 await p.click('#bconf');if(await p.$eval('#fim',d=>d.open)&&(await p.textContent('#ftit')).toLowerCase()===f.palavra+'!')ok++;else{console.log('FALHOU',f.palavra,await p.textContent('#jm'));break}
 if(f.fase===3)await F('fim'+f.mundo);await p.click(f===D.fases.at(-1)?'#bfases':'#bprox')}
console.log('fases vencidas',ok,await p.textContent('#tot'));await p.waitForTimeout(100);await F('map');await p.reload();console.log('largura sobrando',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
await p.goto(u+'#');await p.reload();await p.click('#bofi');await p.fill('#pal','João 3');await F('nome');console.log('nome',await p.$$eval('#nome li',l=>l.map(e=>e.ariaLabel).join(' / ')));
await p.setViewportSize({width:1280,height:800});await p.goto(u+'#m3f4');await p.reload();await p.keyboard.press('d');await p.keyboard.press('j');await p.keyboard.press('ArrowRight');await p.keyboard.press('f');console.log('teclado',await p.evaluate(()=>J.c.map(c=>c.b.join('')).join(' ')));await F('pc');await p.click('[data-ir=map]');await F('pcmap');await p.click('[data-ir=ini]');await F('pcini');
await p.setViewportSize({width:320,height:568});await p.goto(u+'#m2f10');await p.reload();console.log('sobra em 320:',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await F('320');await b.close();s.close()})()
