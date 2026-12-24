// node montar.js <foto de exemplo.jpg> : junta tudo em ../index.html
const fs=require('fs'),p=require('path'),G=p.join(__dirname,'../gerador/'),b=f=>fs.readFileSync(f).toString('base64');const L=f=>fs.readFileSync(p.join(__dirname,f),'utf8');
let h=L('pagina.html');const t=(a,v)=>{if(!h.includes(a))throw a;h=h.split(a).join(v)};
t('/*LEITOR*/',L('leitor.js'));t('/*FASES*/',JSON.stringify(JSON.parse(fs.readFileSync(G+'fases.json'))));t('/*FONTE*/',b(G+'gabarito.woff2'));t('/*EXEMPLO*/','data:image/jpeg;base64,'+b(p.join(__dirname,'exemplo.jpg')));const W=n=>'data:image/webp;base64,'+b(p.join(__dirname,'img',n+'.webp'));t('/*IMG:heroi*/',W('heroi'));t('/*IMM*/',[1,2,3,4].map(n=>`'${W('m'+n)}'`).join());t('/*GIRO*/',['azul','amar','verm','verde'].map(c=>`${c}:'${W('giro_'+c)}'`).join());t('/*IMGS*/',['azul','amar','verm','verde'].flatMap(c=>[0,1].map(v=>`${c}${v}:'${W(c+v)}'`)).join());
fs.writeFileSync(p.join(__dirname,'../index.html'),h);console.log((h.length/1024|0)+' KB')
