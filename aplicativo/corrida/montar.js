// npm i && node montar.js : gera ../../corrida/index.html
const fs=require('fs'),P=require('path'),A=f=>P.join(__dirname,f);
const js=require('esbuild').buildSync({entryPoints:[A('jogo.js')],bundle:true,minify:true,format:'esm',target:'es2020',write:false,legalComments:'inline'}).outputFiles[0].text.replace(/<\/script/g,'<\\/script');
let h=fs.readFileSync(A('pagina.html'),'utf8');const t=(a,b)=>{if(!h.includes(a))throw new Error('falta '+a);h=h.split(a).join(b)};
t('/*FONTE*/',fs.readFileSync(A('../../gerador/gabarito.woff2')).toString('base64'));t('/*MADEIRA*/',fs.readFileSync(A('img/madeira.webp')).toString('base64'));t('/*FASES*/',JSON.stringify(JSON.parse(fs.readFileSync(A('../../gerador/fases.json')))).replace(/</g,'\\u003c'));t('/*JOGO*/',js);
fs.mkdirSync(A('../../corrida'),{recursive:true});fs.writeFileSync(A('../../corrida/index.html'),h);console.log(Math.round(h.length/1024)+' KB');
