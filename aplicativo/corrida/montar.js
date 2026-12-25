// npm i && node montar.js : gera ../../corrida/index.html
const fs=require('fs'),P=require('path'),A=f=>P.join(__dirname,f);
const js=require('esbuild').buildSync({entryPoints:[A('jogo.js')],bundle:true,minify:true,format:'esm',target:'es2020',write:false,legalComments:'inline'}).outputFiles[0].text.replace(/<\/script/g,'<\\/script');
let h=fs.readFileSync(A('pagina.html'),'utf8');const t=(a,b)=>{if(!h.includes(a))throw new Error('falta '+a);h=h.split(a).join(b)};
t('/*FONTE*/',fs.readFileSync(A('../../gerador/gabarito.woff2')).toString('base64'));t('/*MADEIRA*/',fs.readFileSync(A('img/madeira.webp')).toString('base64'));t('/*FASES*/',JSON.stringify(JSON.parse(fs.readFileSync(A('../../gerador/fases.json')))).replace(/</g,'\\u003c'));t('/*JOGO*/',js);
// fotos dos veículos (node fotos.js tira de novo). Sem elas a página monta com um quadradinho vazio
for(const q of['bincarro','binmoto','binbike','tampinha']){const f=A(`fotos/${q}.webp`);t(`/*FOTO-${q}*/`,fs.existsSync(f)?'data:image/webp;base64,'+fs.readFileSync(f).toString('base64'):'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==')}
fs.mkdirSync(A('../../corrida'),{recursive:true});fs.writeFileSync(A('../../corrida/index.html'),h);console.log(Math.round(h.length/1024)+' KB');
