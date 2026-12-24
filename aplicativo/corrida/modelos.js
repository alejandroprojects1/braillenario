// Peças 3D do jogo: tampinha, placas, obstáculos e enfeites. Medidas: 1 unidade = raio de uma tampinha.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Mundo curvo: longe, a pista desce. Só na câmera (projeção em perspectiva); a sombra usa a posição verdadeira.
export const CURVA=.0016,INI=14;
T.ShaderChunk.project_vertex+=`
#ifndef RETO
if(projectionMatrix[2][3]<-.5){float dz_=max(0.,-mvPosition.z-${INI.toFixed(1)});mvPosition.y-=dz_*dz_*${CURVA};gl_Position=projectionMatrix*mvPosition;}
#endif
`;
export const CORES={azul:0x1266e3,verm:0xdf2a22,amar:0xf7b500,verde:0x139a58},NOMES=['azul','amar','verm','verde'];
const mat=(cor,o={})=>new T.MeshStandardMaterial({color:cor,roughness:.42,...o});
export const M={branco:mat(0xf6f7f5,{roughness:.55}),tinta:mat(0x14161b,{roughness:.6}),papel:mat(0xfbfaf5,{roughness:.9}),lapis:mat(0xf7b500,{roughness:.35}),pau:mat(0xe9c79a,{roughness:.85}),grafite:mat(0x2b2d33,{roughness:.5}),rosa:mat(0xee6f9d,{roughness:.75}),metal:mat(0xcfd6d8,{roughness:.25,metalness:.9}),verdeCerto:mat(0x0a7d55),cinza:mat(0x9aa3a0)};
for(const n of NOMES)M[n]=mat(CORES[n],{roughness:.3,side:T.DoubleSide});

/* ---- tampinha: tampo para cima em y=+H/2, boca para baixo. Mesmo perfil da apostila ---- */
export const R=1,H=.87;
function corpo(seg,riscos){const k=1/1.4,h=1.22;const P=[[.01,0],[1.204,0],[1.302,.018],[1.372,.07],[1.4,.17],[1.4,h-.3],[1.4,h-.25],[1.295,h-.215],[1.295,h-.19],[1.337,h-.16],[1.337,h-.03],[1.316,h],[1.239,h],[1.218,h-.03],[1.218,h-.42],[1.17,h-.52],[1.218,h-.62],[1.218,.2],[1.176,.13],[.01,.13]].map(([r,z])=>new T.Vector2(r*k,H/2-z*k));
 const g=new T.LatheGeometry(P,seg),a=g.attributes.position,n=P.length;
 if(riscos)for(let i=0;i<a.count;i++){const l=i%n;if(l<4||l>6)continue;const x=a.getX(i),z=a.getZ(i),t=Math.pow(.5+.5*Math.cos(Math.atan2(z,x)*riscos),1.4),r=Math.hypot(x,z),q=(r-.042*t)/r;a.setX(i,x*q);a.setZ(i,z*q)}
 g.computeVertexNormals();const N=g.attributes.normal; // costura do torno
 for(let l=0;l<n;l++){const f=seg*n+l;N.setXYZ(f,N.getX(l),N.getY(l),N.getZ(l))}return g}
const GEO={fina:corpo(288,72),media:corpo(160,40),leve:corpo(40,0),roda:corpo(80,20)},DISCO=new T.CircleGeometry(.755,40);
export const fonte=(px,p=800)=>`${p} ${px}px Gabarito`;
export function tela(w,h,des){const c=document.createElement('canvas');c.width=w;c.height=h;des(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
let ADES;const adesivos=()=>ADES||(ADES=[0,1].map(b=>new T.MeshStandardMaterial({roughness:.65,map:tela(256,256,(g,w)=>{g.fillStyle='#fdfdfb';g.fillRect(0,0,w,w);g.fillStyle='#14161b';if(b){g.beginPath();g.moveTo(108,64);g.lineTo(154,64);g.lineTo(154,196);g.lineTo(108,196);g.lineTo(108,108);g.lineTo(74,122);g.lineTo(74,86);g.fill()}else{g.lineWidth=27;g.strokeStyle='#14161b';g.beginPath();g.ellipse(128,130,41,56,0,0,7);g.stroke()}})})));
export function tampinha(cor='azul',tipo='media'){const o=new T.Group(),c=new T.Mesh(GEO[tipo],M[cor]),[a0,a1]=adesivos(),um=new T.Mesh(DISCO,a1),ze=new T.Mesh(DISCO,a0);um.rotation.x=-Math.PI/2;um.position.y=H/2+.004;ze.rotation.x=Math.PI/2;ze.position.y=H/2-.098;c.castShadow=true;c.receiveShadow=tipo!=='leve';ze.receiveShadow=true;o.add(c,um,ze);return o}

/* ---- junta as partes fixas de um objeto: um desenho por tipo de material, em vez de um por parte ---- */
const TINTAS={};function tinta(m){const a=m.roughness>.7?.85:.42,k=a+'_'+m.side;return TINTAS[k]||(TINTAS[k]=new T.MeshStandardMaterial({vertexColors:true,roughness:a,side:m.side}))}
export function funde(o){o.updateWorldMatrix(true,true);const inv=o.matrixWorld.clone().invert(),L=new Map();
 o.traverse(m=>{if(!m.isMesh)return;const a=m.material,liso=a.type==='MeshStandardMaterial'&&!a.map&&!a.transparent&&!a.metalness&&!a.flatShading,k=liso?tinta(a):a,ch=k.uuid+m.castShadow+m.receiveShadow;let g=new T.BufferGeometry();for(const n of['position','normal','uv'])g.setAttribute(n,m.geometry.attributes[n]);const n=g.attributes.position.count;g.setIndex(m.geometry.index||Array.from({length:n},(_,i)=>i));g=g.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));
  if(liso){const c=new Float32Array(n*3);for(let i=0;i<n;i++)a.color.toArray(c,i*3);g.setAttribute('color',new T.BufferAttribute(c,3))}if(!L.has(ch))L.set(ch,{k,m,g:[]});L.get(ch).g.push(g)});
 const f=new T.Group();f.position.copy(o.position);f.quaternion.copy(o.quaternion);f.scale.copy(o.scale);for(const{k,m,g}of L.values()){const q=new T.Mesh(g.length>1?mergeGeometries(g):g[0],k);q.castShadow=m.castShadow;q.receiveShadow=m.receiveShadow;f.add(q)}return f}
// moedas: todas num desenho só (corpo, 1 e 0)
export function moedas(n){return[[GEO.leve,M.amar],[D1,adesivos()[1]],[D0,adesivos()[0]]].map(([g,m],i)=>{const o=new T.InstancedMesh(g,m,n);o.count=0;o.frustumCulled=false;o.castShadow=!i;return o})}

/* ---- cartão branco arredondado ---- */
const memo={};export const caixa=(w,h,d,r=.18,s=3)=>memo[[w,h,d,r,s]]||(memo[[w,h,d,r,s]]=new RoundedBoxGeometry(w,h,d,s,Math.min(r,d/2-.001,w/2,h/2)));
export const malha=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
export function letreiro(w,h,des,px=128){const t=tela(Math.round(w*px),Math.round(h*px),des),o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));o.userData.redesenha=d=>{const c=t.image,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);d(g,c.width,c.height);t.needsUpdate=true};o.userData.solta=()=>{t.dispose();o.geometry.dispose();o.material.dispose()};return o}
// cela 2 x 3 de tampinhas viradas para a câmera; bits na ordem 1,2,4,8,16,32
export function cela(bits,esc,dx,dy,tipo='leve',desvio=0){const g=new T.Group();g.userData.tampas=bits.map((b,k)=>{const e=new T.Group(),t=tampinha(NOMES[(desvio+k*3+(k/3|0))%4],tipo);e.add(t);e.rotation.x=Math.PI/2;t.rotation.x=b?0:Math.PI;e.scale.setScalar(esc);e.position.set(((k/3|0)-.5)*dx,(1-k%3)*dy,0);g.add(e);return e});return g}

// as seis tampinhas em linha, como o número binário: o maior valor à esquerda
export function linha(bits,esc,dx,tipo='media',desvio=0){const g=new T.Group();g.userData.tampas=bits.map((b,k)=>{const e=new T.Group(),t=tampinha(NOMES[(desvio+k)%4],tipo);e.add(t);e.rotation.x=Math.PI/2;t.rotation.x=b?0:Math.PI;e.scale.setScalar(esc);e.position.set((2.5-k)*dx,0,0);g.add(e);return e});return g}
// a mesma cela, parada, em 3 desenhos: corpos, adesivos 1 e adesivos 0. Nada é montado na hora
const CORPO=new T.MeshStandardMaterial({roughness:.3,side:T.DoubleSide}),D1=DISCO.clone().rotateX(-Math.PI/2).translate(0,H/2+.004,0),D0=DISCO.clone().rotateX(Math.PI/2).translate(0,H/2-.098,0);
export function celaFixa(bits,esc,dx,dy,desvio=0){const g=new T.Group(),o=new T.Object3D,L=[[GEO.leve,CORPO],[D1,adesivos()[1]],[D0,adesivos()[0]]].map(([q,m],i)=>{const n=new T.InstancedMesh(q,m,6);n.castShadow=!i;n.receiveShadow=i===2;n.userData.solta=()=>n.dispose();g.add(n);return n});
 bits.forEach((b,k)=>{o.position.set(((k/3|0)-.5)*dx,(1-k%3)*dy,0);o.rotation.x=Math.PI/2+(b?0:Math.PI);o.scale.setScalar(esc);o.updateMatrix();for(const n of L)n.setMatrixAt(k,o.matrix);L[0].setColorAt(k,M[NOMES[(desvio+k*3+(k/3|0))%4]].color)});return g}

/* ---- obstáculos de escola ---- */
function lapis(comp){const g=new T.Group(),r=.34,c=new T.CylinderGeometry(r,r,comp-1.7,6),m=malha(c,M.lapis);const p=malha(new T.CylinderGeometry(r*.98,.12,.75,24),M.pau,0,-(comp-1.7)/2-.375),q=malha(new T.CylinderGeometry(.12,.02,.24,12),M.grafite,0,-(comp-1.7)/2-.87),v=malha(new T.CylinderGeometry(r*1.02,r*1.02,.36,24),M.metal,0,(comp-1.7)/2+.18),b=malha(new T.CylinderGeometry(r*.95,r*.95,.42,24),M.rosa,0,(comp-1.7)/2+.55);const i=new T.Group();i.add(m,p,q,v,b);i.rotation.z=Math.PI/2;i.position.set(.1,r*.9,0);g.add(i);return g}
const CAPAS=[0x1266e3,0xcf2a20,0x0a7d55,0x6b4bd6,0xf4661b].map(c=>mat(c,{roughness:.5}));
function livro(w,h,d,m){const g=new T.Group();g.add(malha(caixa(w,.07,d,.03,2),m,0,h-.035),malha(caixa(w,.07,d,.03,2),m,0,.035),malha(caixa(.09,h,d,.04,2),m,-w/2+.045,h/2),malha(new T.BoxGeometry(w-.16,h-.12,d-.12),M.papel,.03,h/2));return g}
function livros(n=4){const g=new T.Group();let y=0;for(let i=0;i<n;i++){const h=.42+((i*7)%3)*.1,l=livro(1.95-(i%2)*.18,h,1.5,CAPAS[(i*2+n)%5]);l.position.y=y;l.rotation.y=[.06,-.1,.14,-.04,.08][i%5];g.add(l);y+=h}return g}
function copo(){const g=new T.Group(),p=new T.LatheGeometry([[.01,0],[.72,0],[.76,.05],[.86,1.75],[.8,1.75],[.7,.1],[.01,.1]].map(a=>new T.Vector2(...a)),40);g.add(malha(p,new T.MeshStandardMaterial({color:0x139a58,roughness:.35,side:T.DoubleSide})));[[0,.3,.1,0xf7b500],[.3,-.2,-.16,0xdf2a22],[-.32,-.1,.18,0x1266e3],[.05,-.36,-.05,0xf4661b]].forEach(([x,z,a,c])=>{const l=new T.Group();l.add(malha(new T.CylinderGeometry(.13,.13,2.1,6),mat(c,{roughness:.35}),0,1.25),malha(new T.CylinderGeometry(.03,.13,.34,12),M.pau,0,2.47),malha(new T.SphereGeometry(.045,8,8),M.grafite,0,2.64));l.position.set(x,.15,z);l.rotation.set(a*.6,0,-a);g.add(l)});return g}
function borracha(){const g=new T.Group();g.add(malha(caixa(1.7,.62,.95,.14),M.branco,0,.31),malha(caixa(1.05,.66,1,.06),CAPAS[0],-.28,.33));return g}
const GUDE=[0x4fb4f0,0xf4661b,0x139a58].map(c=>new T.MeshPhysicalMaterial({color:c,roughness:.06,clearcoat:1,metalness:.1}));let ng=0;
function gude(){const g=new T.Group(),e=malha(new T.SphereGeometry(.8,36,28),GUDE[ng++%3],0,.8);const f=malha(new T.TorusGeometry(.79,.05,8,40,4),M.branco);f.castShadow=false;e.add(f);g.add(e);g.userData.rola=e;return g}
// bolinha de papel amassado
function papel(){const g=new T.IcosahedronGeometry(.82,3),p=g.attributes.position,v=new T.Vector3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=Math.sin(v.x*5.1+v.y*3.7)*Math.sin(v.y*6.3-v.z*4.4)+Math.sin(v.z*8.1+v.x*7.3)*.6;v.multiplyScalar(1+n*.085);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();const o=new T.Group();o.add(malha(g,new T.MeshStandardMaterial({color:0xfbfaf5,roughness:.95,flatShading:true})));return o}
// régua apoiada numa borracha: rampa
export const RAMPA={alto:1.25,meio:2.1};
function rampa(){const o=new T.Group(),t=tela(256,512,(g,w,h)=>{g.fillStyle='#12a35c';g.fillRect(0,0,w,h);g.fillStyle='#fff';for(let i=0;i<=20;i++){const y=14+i*(h-28)/20;g.fillRect(0,y-2,i%5?34:62,4)}g.fillStyle='#fff';for(const y of[150,270,390]){g.beginPath();g.moveTo(100,y+42);g.lineTo(162,y-20);g.lineTo(224,y+42);g.lineTo(224,y+80);g.lineTo(162,y+20);g.lineTo(100,y+80);g.fill()}}),c=Math.hypot(RAMPA.meio*2,RAMPA.alto),lado=new T.MeshStandardMaterial({color:0x0a7d55,roughness:.4}),q=new T.Mesh(new T.BoxGeometry(2.2,.12,c),[lado,lado,new T.MeshStandardMaterial({map:t,roughness:.4}),lado,lado,lado]);q.castShadow=q.receiveShadow=true;q.rotation.x=Math.atan2(RAMPA.alto,RAMPA.meio*2);q.position.y=RAMPA.alto/2;const b=borracha();b.scale.set(1.05,1.45,1);b.position.z=-1.35;o.add(funde(b),q);return o}
// prêmios da pista
function ima(){const o=new T.Group(),g=new T.Group(),v=new T.MeshStandardMaterial({color:0xdf2a22,roughness:.3});g.add(malha(new T.TorusGeometry(.5,.2,14,28,Math.PI),v));for(const x of[-.5,.5])g.add(malha(new T.CylinderGeometry(.2,.2,.4,18),v,x,-.2),malha(new T.CylinderGeometry(.205,.205,.3,18),M.metal,x,-.55));g.rotation.z=Math.PI;g.position.y=-.05;o.add(funde(g));return o}
export const SABAO=new T.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.3,roughness:.02,metalness:.1,iridescence:1,iridescenceIOR:1.6,depthWrite:false});
export const bolha=r=>{const m=new T.Mesh(new T.SphereGeometry(r,32,24),SABAO);return m};
function premioBolha(){const o=new T.Group(),t=funde(tampinha('azul','leve'));t.scale.setScalar(.5);t.rotation.x=.9;o.add(t,bolha(.8));return o}
export function aviao(){const g=new T.BufferGeometry(),n=[0,0,-2.7],P=(...a)=>a.flat(),v=[];for(const l of[-1,1]){const as=[2.1*l,.42,1.5],m=[.2*l,.12,1.5],q=[0,-.75,1.35];v.push(...P(n,as,m),...P(n,m,q))}g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(24).fill(0),2));g.computeVertexNormals();const m=malha(g,new T.MeshStandardMaterial({color:0xffffff,roughness:.8,side:T.DoubleSide,flatShading:true}));return m}
// alt: pular acima disso; meio: metade do comprimento na pista
export const OBST={lapis:{faz:()=>lapis(8.3),alt:.75,meio:.35,larga:true},borracha:{faz:borracha,alt:.72,meio:.5},livros:{faz:()=>livros(4),alt:2.5,meio:.75},copo:{faz:copo,alt:2.9,meio:.7},gude:{faz:gude,alt:1.7,meio:.7,anda:7},papel:{faz:papel,alt:9,meio:.6,quica:true},rampa:{faz:rampa,rampa:true},ima:{faz:ima,pega:true},bolha:{faz:premioBolha,pega:true}};

/* ---- Bincarro: capô é uma tampa fechada (1), a cabine é uma tampa oca (0), quatro tampas são as rodas e uma tampinha dirige ---- */
export function bincarro(){const o=new T.Group(),fixo=new T.Group(),poe=(p,c,tipo,s,x,y,z,rx=0,rz=0)=>{const t=tampinha(c,tipo);t.scale.setScalar(s);t.position.set(x,y,z);t.rotation.set(rx,0,rz);p.add(t);return t};
 poe(fixo,'verm','media',.86,0,.72,-.68);poe(fixo,'verm','media',.86,0,.72,.68,Math.PI);
 for(const z of[-.74,.74])fixo.add(malha(new T.CylinderGeometry(.09,.09,1.7,12).rotateZ(Math.PI/2),M.metal,0,.5,z));
 fixo.add(malha(caixa(.62,.16,2.5,.07,2),M.pau,0,.32,0));
 for(const l of[-1,1]){const w=new T.Group();w.position.set(l*.36,.98,-1.36);w.rotation.x=-1.25;w.add(malha(new T.CylinderGeometry(.31,.31,.2,28),M.branco),malha(new T.CylinderGeometry(.17,.17,.06,24),M.tinta,-l*.03,.1,-.04),malha(new T.CylinderGeometry(.055,.055,.03,12),M.branco,-l*.03+.06,.14,-.1));fixo.add(w);poe(fixo,'amar','leve',.2,l*.5,.7,1.42,Math.PI/2)}
 fixo.add(malha(new T.TorusGeometry(.24,.045,8,20,Math.PI).rotateZ(Math.PI),M.tinta,0,.62,-1.545));
 const rodas=[],eixos=[];for(const z of[-.74,.74])for(const l of[-1,1]){const e=new T.Group(),r=new T.Group();e.position.set(l*.98,.5,z);poe(r,'azul','roda',.5,0,0,0,0,-l*Math.PI/2);e.add(r);o.add(e);rodas.push(r);if(z<0)eixos.push(e)}
 const banco=new T.Group(),piloto=tampinha('amar','media');piloto.scale.setScalar(.6);banco.position.set(0,1.42,.62);banco.rotation.x=1.05;banco.add(piloto);o.add(funde(fixo),banco);o.traverse(m=>m.frustumCulled=false);Object.assign(o.userData,{rodas,eixos,banco,piloto});return o}

/* ---- enfeites ao lado da pista ---- */
function garrafa(){const g=new T.Group(),p=new T.LatheGeometry([[.01,0],[1.1,0],[1.3,.2],[1.3,1.6],[1.18,1.8],[1.3,2],[1.3,3.6],[1.18,3.8],[1.3,4],[1.25,4.9],[.95,5.8],[.55,6.5],[.5,6.8]].map(a=>new T.Vector2(...a)),40);const v=new T.Mesh(p,new T.MeshPhysicalMaterial({color:0xd8f3ff,transparent:true,opacity:.34,roughness:.05,side:T.DoubleSide,depthWrite:false}));v.castShadow=true;g.add(v,malha(new T.CylinderGeometry(1.315,1.315,1.35,40,1,true),CAPAS[1],0,2.8));const t=tampinha('verm','leve');t.scale.setScalar(.72);t.position.y=6.95;g.add(t);return g}
const deitada=(c,b)=>{const g=new T.Group(),t=tampinha(c,'leve');t.rotation.x=b?0:Math.PI;t.position.y=H/2;g.add(t);g.scale.setScalar(2.1);return g};
function pilha(){const g=new T.Group();['azul','amar','verm','verde','azul'].forEach((c,i)=>{const t=tampinha(c,'leve');t.position.set(Math.sin(i*2.1)*.1,H/2+i*H,Math.cos(i*3)*.1);t.rotation.y=i;g.add(t)});g.scale.setScalar(1.5);return g}
function lapisEmPe(){const g=lapis(9).children[0],o=new T.Group();g.rotation.set(0,0,Math.PI);g.position.set(0,5,0);o.add(g);o.scale.setScalar(1.3);return o}
function esquadro(){const s=new T.Shape([[0,0],[5,0],[0,7]].map(a=>new T.Vector2(...a)));s.holes.push(new T.Path([[.9,.9],[3.3,.9],[.9,4.3]].map(a=>new T.Vector2(...a))));const m=malha(new T.ExtrudeGeometry(s,{depth:.18,bevelEnabled:false}),new T.MeshPhysicalMaterial({color:0xf4661b,transparent:true,opacity:.72,roughness:.12}));const g=new T.Group();g.add(m);return g}
export const ENFEITES=[garrafa,()=>deitada('amar',1),pilha,()=>{const l=livros(5);l.scale.setScalar(2);return l},()=>deitada('verm',0),lapisEmPe,()=>{const c=copo();c.scale.setScalar(2.2);return c},garrafa,()=>deitada('azul',1),esquadro,()=>{const b=borracha();b.scale.setScalar(2.2);return b},()=>deitada('verde',0),pilha,()=>deitada('azul',0)];
// cada obstáculo tem 3 moldes e o resto é cópia que divide a mesma forma: sem isso a memória cresce a cada fileira
for(const[n,c]of Object.entries(OBST)){const faz=c.faz,moldes=[],junta=['lapis','borracha','livros','copo'].includes(n);const nm=c.pega||c.rampa?1:3;c.faz=()=>{while(moldes.length<nm){const m=junta?funde(faz()):faz();m.userData={};moldes.push(m)}const o=moldes[Math.random()*nm|0].clone();if(c.anda)o.userData.rola=o.children[0];return o}}
ENFEITES.forEach((f,i)=>{let m;ENFEITES[i]=()=>(m||(m=funde(f()))).clone()});
