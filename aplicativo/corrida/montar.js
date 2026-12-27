// npm i && node montar.js : gera ../../corrida/index.html
const fs=require('fs'),P=require('path'),A=f=>P.join(__dirname,f);
const js=require('esbuild').buildSync({entryPoints:[A('jogo.js')],bundle:true,minify:true,format:'esm',target:'es2020',supported:{'top-level-await':true},write:false,legalComments:'inline'}).outputFiles[0].text.replace(/<\/script/g,'<\\/script');
let h=fs.readFileSync(A('pagina.html'),'utf8');const t=(a,b)=>{if(!h.includes(a))throw new Error('falta '+a);h=h.split(a).join(b)};
t('/*FONTE*/',fs.readFileSync(A('../../gerador/gabarito.woff2')).toString('base64'));t('/*MADEIRA*/',fs.readFileSync(A('img/madeira.webp')).toString('base64'));t('/*FASES*/',JSON.stringify(JSON.parse(fs.readFileSync(A('../../gerador/fases.json')))).replace(/</g,'\\u003c'));t('/*JOGO*/',`(async()=>{${js}})()`);t('/*LOGO*/',fs.readFileSync(A('../../gerador/arte/logo-bincarro.svg'),'utf8').trim());t('/*AMBIENTE*/',fs.readFileSync(A('img/ambiente.webp')).toString('base64'));
const existe=f=>fs.existsSync(A('fotos/'+f)),foto=f=>existe(f)?'data:image/webp;base64,'+fs.readFileSync(A('fotos/'+f)).toString('base64'):'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';t('/*RETRATO*/',foto('retrato.webp'));t('/*PAISAGEM*/',foto('paisagem.webp'));t('/*ONDE*/',existe('onde.json')?fs.readFileSync(A('fotos/onde.json'),'utf8'):'{}');
// fotos dos veículos (node fotos.js tira de novo). Sem elas a página monta com um quadradinho vazio
for(const q of['bincarro','binmoto','binbike','tampinha'])t(`/*FOTO-${q}*/`,foto(q+'.webp'));
fs.mkdirSync(A('../../corrida'),{recursive:true});fs.writeFileSync(A('../../corrida/index.html'),h);console.log(Math.round(h.length/1024)+' KB');
