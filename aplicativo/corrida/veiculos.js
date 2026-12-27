// Os veículos: Bincarro, Binmoto e Binbike. Tudo é tampinha, garrafa PET, canudo e palito.
// Chão em y=0, frente em -z. userData diz ao jogo o que gira, o que inclina, de onde sai o fogo e o tamanho do veículo.
// caixas: [meia largura, de y, até y, de z, até z]. São elas que decidem a batida, por isso acompanham o desenho.
import * as T from 'three';
import {padrao,conj,tampinha,malha,caixa,funde,tela,mat,adesivos,chama,M,H,GEO,D1,D0,DISCO,CAPAS,CORES,NOMES} from './modelos.js';
const PI=Math.PI,cil=(r,h,n=12,r2=r)=>new T.CylinderGeometry(r,r2,h,n);
const poe=(p,c,tipo,s,x,y,z,rx=0,rz=0)=>{const t=tampinha(c,tipo);t.scale.setScalar(s);t.position.set(x,y,z);t.rotation.set(rx,0,rz);p.add(t);return t};
// canudo de um ponto a outro
const CIMA=new T.Vector3(0,1,0);function canudo(p,a,b,r,m){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),o=malha(cil(r,d.length(),10),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(CIMA,d.normalize());p.add(o);return o}
const plast={};const PET=c=>plast[c]||(plast[c]=padrao({color:c,transparent:true,opacity:.46,roughness:.05,side:T.DoubleSide,depthWrite:false}));
// garrafa PET deitada: fundo em z=0, gargalo para -z (ou para +z, se virar). r é o raio, k estica
const PERFIL=[[.01,.12],[.5,0],[.86,0],[1,.17],[1,1.1],[.91,1.22],[1,1.34],[1,2.62],[.91,2.74],[1,2.86],[.98,3.3],[.8,3.95],[.5,4.5],[.37,4.75],[.37,5.05]],COMP=5.05;
function pet(r,k,cor,rotulo,vira,tampa){const g=new T.Group(),v=malha(new T.LatheGeometry(PERFIL.map(([x,y])=>new T.Vector2(x,y*k)),26),PET(cor));v.receiveShadow=false;g.add(v);if(rotulo!=null)g.add(malha(new T.CylinderGeometry(1.015,1.015,1.16*k,26,1,true),CAPAS[rotulo],0,1.98*k),malha(new T.CylinderGeometry(1.025,1.025,.26*k,26,1,true),mat(0xffffff,{side:T.DoubleSide}),0,1.98*k));
 g.add(malha(new T.TorusGeometry(.42,.07,6,18).rotateX(PI/2),PET(cor),0,4.72*k));if(tampa){const t=tampinha(tampa,'leve');t.scale.setScalar(.5);t.position.y=COMP*k+.06;g.add(t)}g.scale.setScalar(r);g.rotation.x=vira?PI/2:-PI/2;const o=new T.Group();o.add(g);return o}
// dois olhos em cima da beirada de uma tampa
function olhos(p,x,y,z,s=1,rx=-1.25){for(const l of[-1,1]){const w=new T.Group();w.position.set(l*x,y,z);w.rotation.x=rx;w.scale.setScalar(s);w.add(malha(cil(.31,.2,28),M.branco),malha(cil(.17,.06,24),M.tinta,-l*.03,.1,-.04),malha(cil(.055,.03),M.branco,-l*.03+.06,.14,-.1));p.add(w)}}
const boca=(p,x,y,z,s=1)=>{const m=malha(new T.TorusGeometry(.24,.045,8,20,PI).rotateZ(PI),M.tinta,x,y,z);m.scale.setScalar(s);p.add(m)};
// placa de trás: a marcha em binário, com quatro tampinhas (8, 4, 2, 1). Cada uma vira quando o número muda
let ZERO;const zero=()=>ZERO||(ZERO=[DISCO.clone().scale(1.08,1.08,1).rotateX(PI/2).translate(0,-H/2-.012,0),padrao({roughness:.6,map:tela(128,128,(g,w)=>{g.fillStyle='#39404d';g.fillRect(0,0,w,w);g.lineWidth=15;g.strokeStyle='#fff';g.beginPath();g.ellipse(w/2,w/2,23,32,0,0,7);g.stroke()})})]);
// k: tamanho. asa: régua que aparece nas marchas altas
function painel(fixo,corpo,y,z,k,asaY,asaZ,asaL){fixo.add(malha(caixa(1.86*k,.52*k,.12,.1),M.branco,0,y,z));const Q=new T.Object3D,ang=[PI,PI,PI,PI],placa=[[GEO.leve,M.amar],[D1,adesivos()[1]],zero()].map(([g,m],i)=>{const x=conj(g,m,4);x.castShadow=!i;return x});
 const asa=new T.Group();{const g=new T.Group();g.add(malha(caixa(asaL,.09,.52,.04,2),mat(0xffd75e,{roughness:.4})));for(const l of[-1,1])g.add(malha(caixa(.09,.5,.4,.04,2),M.azul,l*(asaL/2-.03)),malha(caixa(.1,.5,.12,.04,2),M.metal,l*asaL*.22,-.26,-.1));const n=Math.round(asaL/.24)-1;for(let i=0;i<n;i++)g.add(malha(new T.BoxGeometry(.035,.012,i%4?.16:.28),M.tinta,(i-(n-1)/2)*.24,.052,.16));asa.add(funde(g))}asa.visible=false;corpo.add(...placa,asa);let q=0;
 return Object.assign((n,dt)=>{let mexeu=dt==null;for(let i=0;i<4;i++){const al=n>>(3-i)&1?0:PI,d=al-ang[i];if(dt==null)ang[i]=al;else if(Math.abs(d)>.001){ang[i]+=d*(1-Math.exp(-9*dt));mexeu=true}}if(mexeu){for(let i=0;i<4;i++){Q.position.set((i-1.5)*.43*k,y,z+.08+Math.sin(ang[i])*.12);Q.rotation.x=PI/2+ang[i];Q.scale.setScalar(.2*k);Q.updateMatrix();for(const m of placa)m.setMatrixAt(i,Q.matrix)}for(const m of placa)m.instanceMatrix.needsUpdate=true}
  const a=n>=6?1:0;q=dt==null?a:q+(a-q)*(1-Math.exp(-8*dt));asa.visible=q>.02;asa.scale.setScalar(q||.001);asa.position.set(0,asaY-.3*(1-q),asaZ-.1*(1-q))},{placa})}
function pronto(o,d){o.traverse(m=>m.frustumCulled=false);Object.assign(o.userData,d);o.userData.marcha(1);return o}

/* ---- Bincarro: capô é uma tampa fechada (1), a cabine é uma tampa oca (0), quatro tampas são as rodas e uma tampinha dirige. Duas garrafinhas PET são os foguetes ---- */
export function bincarro(){const o=new T.Group(),fixo=new T.Group(),corpo=new T.Group();
 poe(fixo,'verm','media',.86,0,.72,-.68);poe(fixo,'verm','media',.86,0,.72,.68,PI);
 for(const z of[-.74,.74])fixo.add(malha(cil(.09,1.7).rotateZ(PI/2),M.metal,0,.5,z));fixo.add(malha(caixa(.62,.16,2.5,.07,2),M.pau,0,.32,0));olhos(fixo,.36,.99,-1.47);boca(fixo,0,.62,-1.545);
 for(const l of[-1,1]){const g=pet(.25,.72,0x9fe3ff,0,true);g.position.set(l*1.0,1.3,.34);fixo.add(g,malha(caixa(.5,.08,.16,.03,2),M.pau,l*.84,1.08,.62))}
 const rodas=[],eixos=[];for(const z of[-.74,.74])for(const l of[-1,1]){const e=new T.Group(),r=new T.Group();e.position.set(l*.98,.5,z);poe(r,'azul','roda',.5,0,0,0,0,-l*PI/2);r.rotation.x=-PI/2;/* 1 em pé na abertura */e.add(r);o.add(e);rodas.push(r);if(z<0)eixos.push(e)}
 const banco=new T.Group(),piloto=tampinha('amar','media');piloto.scale.setScalar(.6);banco.position.set(0,1.42,.62);banco.rotation.x=1.05;banco.add(piloto);const marcha=painel(fixo,corpo,.66,1.52,1,1.5,1.5,2.3),fogo=chama(1,1.3,1.28,.85);corpo.add(funde(fixo),banco,fogo);o.add(corpo);
 return pronto(o,{rodas,eixos,banco,piloto,corpo,marcha,fogo,raio:.5,larg:1.16,alt:1.42,base:.74,frente:1.6,tras:1.65,lado:1.22,topo:2.05,eixo:.74,caixas:[[1.22,.05,1.2,-1.3,1.3],[.62,.35,1.3,-1.6,1.6],[1.22,1.2,1.7,.3,1.2],[.5,1.2,2.05,0,.9]],meio:H/2,vira:2.55,empina:1})}

/* ---- Binmoto: o tanque é uma garrafa PET cheia de tampinhas, e a tampa dela é o farol. As rodas têm 1 de um lado e 0 do outro ---- */
export function binmoto(){const o=new T.Group(),tomba=new T.Group(),fixo=new T.Group(),corpo=new T.Group(),R=.72;o.add(tomba);
 const roda=(p,y,z)=>{const r=new T.Group();poe(r,'verm','roda',R,0,0,0,0,-PI/2);r.position.set(0,y,z);p.add(r);return r};
 // quadro de palitos, motor de tampinha e banco de borracha
 for(const l of[-1,1]){const p=malha(caixa(.08,.2,1.5,.03,2),M.pau,l*.44,.8,.42);p.rotation.x=.1;fixo.add(p)}fixo.add(malha(caixa(.5,.14,1.5,.06,2),M.pau,0,.98,-.1),malha(cil(.08,1.02).rotateZ(PI/2),M.metal,0,R,1));poe(fixo,'amar','media',.36,.16,.72,-.12,0,-PI/2);poe(fixo,'amar','media',.36,-.16,.72,-.12,0,PI/2);
 const tq=pet(.43,.86,0x57d68d,0,false);tq.position.set(0,1.28,.62);tq.rotation.x=.1;let a=5;const s=()=>(a=a*16807%2147483647)/2147483647;for(let i=0;i<9;i++){const t=poe(tq,NOMES[i%4],'mini',.13,(s()-.5)*.36,-.2+s()*.22,-.18-i*.15,s()*3,s()*3);t.children.length=1}fixo.add(tq);
 poe(fixo,'azul','media',.56,0,1.5,-1.38,-PI/2+.12).rotation.y=PI;olhos(fixo,.3,2.0,-1.42,.86,-1.3);
 fixo.add(malha(caixa(.66,.24,1.12,.1),M.rosa,0,1.72,.72),malha(caixa(.68,.25,.4,.1),M.branco,0,1.72,1.1));for(const l of[-1,1])canudo(fixo,[l*.22,1.0,.7],[l*.22,1.7,1.3],.05,M.metal);
 for(const l of[-1,1]){const g=pet(.2,.86,0x9fe3ff,1,true);g.position.set(l*.68,.66,.52);g.rotation.x=.1;fixo.add(g)}
 const banco=new T.Group(),piloto=tampinha('amar','media');piloto.scale.setScalar(.6);banco.position.set(0,2.2,.6);banco.rotation.x=1.05;banco.add(piloto);
 // garfo de canudos: vira junto com o guidão e a roda da frente
 const garfo=new T.Group(),g=new T.Group();garfo.position.z=-.86;for(const l of[-1,1]){canudo(g,[l*.44,R,-.34],[l*.36,2.02,.12],.065,M.metal);const m=poe(g,'verde','mini',.2,l*.84,2.42,.1,PI/2);m.children[0].castShadow=true;canudo(g,[l*.62,2.06,.14],[l*.8,2.34,.1],.03,M.tinta);poe(g,'verm','mini',.13,l*.82,2.06,.2,0,-l*PI/2)}canudo(g,[-.8,2.06,.2],[.8,2.06,.2],.055,M.metal);g.add(malha(cil(.08,1.02).rotateZ(PI/2),M.metal,0,R,-.34));garfo.add(funde(g));const r1=roda(garfo,R,-.34),r2=roda(tomba,R,1);
 const marcha=painel(fixo,corpo,1.5,1.72,.84,1.98,1.62,1.7),fogo=chama(.68,.54,1.45,.75);corpo.add(funde(fixo),banco,fogo);tomba.add(corpo,garfo);
 return pronto(o,{rodas:[r1,r2],eixos:[garfo],banco,piloto,corpo,tomba,marcha,fogo,raio:R,larg:.3,alt:2.2,base:1,frente:1.9,tras:1.85,lado:.92,topo:2.8,eixo:1.1,caixas:[[.34,.05,1.5,-1.9,1.75],[.58,.7,2.3,-1.75,-1.1],[.92,1.75,2.55,-.9,-.3],[.88,.35,.95,.3,1.5],[.55,1,2.8,0,.9],[.78,1.25,1.75,1.55,1.9]],meio:.9,vira:2.2,empina:1.5})}

/* ---- Binbike: rodas são o anel que sobra no gargalo, o quadro é de canudos e uma garrafinha PET, e os pedais são tampinhas ---- */
export function binbike(){const o=new T.Group(),tomba=new T.Group(),fixo=new T.Group(),corpo=new T.Group(),R=.82,ama=mat(0xffc62e,{roughness:.35});o.add(tomba);
 const roda=(p,y,z)=>{const r=new T.Group(),g=new T.Group();g.add(malha(new T.TorusGeometry(R-.085,.085,12,44).rotateY(PI/2),M.verde));const aro=malha(new T.CylinderGeometry(R-.16,R-.16,.13,40,1,true).rotateZ(PI/2),M.verde);g.add(aro);for(let i=0;i<4;i++){const s=malha(cil(.024,R*2-.3,6),M.branco);s.rotation.x=i*PI/4;g.add(s)}poe(g,'azul','leve',.22,.03,0,0,0,-PI/2);poe(g,'azul','leve',.22,-.03,0,0,0,PI/2);r.add(funde(g));r.position.set(0,y,z);p.add(r);return r};
 const BB=[0,.74,.14],SE=[0,1.7,.5],CA=[0,1.86,-.6];canudo(fixo,BB,SE,.065,ama);canudo(fixo,SE,CA,.065,ama);for(const l of[-1,1]){canudo(fixo,[l*.2,R,1.08],[l*.07,BB[1],BB[2]],.045,ama);canudo(fixo,[l*.2,R,1.08],[l*.07,1.6,.48],.045,ama)}fixo.add(malha(cil(.05,.5).rotateZ(PI/2),M.metal,0,R,1.08));
 // a garrafinha faz a barra de baixo do quadro
 {const g=pet(.23,1,0x7fd4ff,2,false,'verm'),d=new T.Vector3(0,1.6-BB[1],-.66-BB[2]);g.position.set(...BB);g.quaternion.setFromUnitVectors(new T.Vector3(0,0,-1),d.normalize());fixo.add(g)}
 fixo.add(malha(caixa(.5,.16,.74,.07),M.rosa,0,1.8,.56));canudo(fixo,[0,1.72,.7],[0,1.72,1.5],.05,M.metal);for(const l of[-1,1]){const g=pet(.18,.86,0x9fe3ff,1,true);g.position.set(l*.42,1.04,.72);fixo.add(g);canudo(fixo,[0,1.7,.95],[l*.42,1.1,1.0],.03,M.metal)}
 const banco=new T.Group(),piloto=tampinha('amar','media');piloto.scale.setScalar(.6);banco.position.set(0,2.26,.5);banco.rotation.x=1.05;banco.add(piloto);
 const garfo=new T.Group(),g=new T.Group();garfo.position.z=-.62;for(const l of[-1,1]){canudo(g,[l*.2,R,-.46],[l*.14,1.76,-.08],.05,M.metal);canudo(g,[0,2.1,-.02],[l*.66,2.2,.12],.05,M.metal);poe(g,'verm','mini',.13,l*.72,2.21,.14,0,-l*PI/2)}canudo(g,[0,1.4,-.12],[0,2.12,0],.075,ama);g.add(malha(cil(.05,.5).rotateZ(PI/2),M.metal,0,R,-.46));poe(g,'amar','mini',.13,.34,2.3,.02);
 poe(g,'verm','media',.42,0,2.14,-.3,-PI/2+.12).rotation.y=PI;olhos(g,.24,2.52,-.32,.72,-1.3);boca(g,0,1.86,-.5,.6);garfo.add(funde(g));const r1=roda(garfo,R,-.46),r2=roda(tomba,R,1.08);
 // pedivela
 const pedal=new T.Group(),q=new T.Group();pedal.position.set(...BB);poe(q,'azul','leve',.27,.17,0,0,0,-PI/2);for(const l of[-1,1]){q.add(malha(caixa(.05,.36,.07,.02,2),M.metal,l*.3,l*.17,0));poe(q,NOMES[1],'mini',.16,l*.44,l*.34,0)}pedal.add(funde(q));
 const marcha=painel(fixo,corpo,1.76,1.56,.84,2.18,1.5,1.6),fogo=chama(.42,1.04,1.5,.7);corpo.add(funde(fixo),banco,fogo);tomba.add(corpo,garfo,pedal);
 return pronto(o,{rodas:[r1,r2],eixos:[garfo],banco,piloto,corpo,tomba,pedal,marcha,fogo,raio:R,larg:.07,alt:2.26,base:1.08,frente:1.88,tras:1.88,lado:.76,topo:2.85,eixo:1.08,caixas:[[.14,.05,1.3,-1.9,1.9],[.4,1.3,2.8,-1.2,-.6],[.78,2,2.35,-.9,-.3],[.55,.35,1.1,-.1,.6],[.6,.85,1.3,.3,1.5],[.55,1.7,2.85,0,.9],[.78,1.5,2,1.3,1.75]],meio:.95,vira:2.1,empina:1.25})}
