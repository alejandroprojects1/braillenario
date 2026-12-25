// Peças 3D do jogo: tampinha, placas, obstáculos e enfeites. Medidas: 1 unidade = raio de uma tampinha.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Mundo curvo: longe, a pista desce. Só na câmera (projeção em perspectiva); a sombra usa a posição verdadeira.
export const CURVA=.0016,INI=14;
// curvas e morros: x puxa a pista ao longe para um lado; y é o quanto ela desce no horizonte. O jogo muda os dois aos poucos
export const CUR={value:new T.Vector2(0,CURVA)};
// Ladeira: a mesma conta para tudo o que é desenhado. LAD = começo, fim, altura da descida e altura de quem joga
export const LAD={value:new T.Vector4(0,-1,0,0)};T.Material.prototype.onBeforeCompile=function(s){s.uniforms.uLad=LAD;s.uniforms.uCur=CUR};
export const altura=z=>{const u=LAD.value,q=Math.max(0,Math.min(1,(u.x-z)/(u.x-u.y)));return-u.z*q*q*(3-2*q)-u.w};
T.ShaderChunk.common+='\nuniform vec4 uLad;uniform vec2 uCur;\n';
T.ShaderChunk.project_vertex+=`
#ifndef RETO
if(projectionMatrix[2][3]<-.5){if(uLad.z>0.){float z_=cameraPosition.z+dot(viewMatrix[2].xyz,mvPosition.xyz),q_=clamp((uLad.x-z_)/(uLad.x-uLad.y),0.,1.);mvPosition.xyz+=viewMatrix[1].xyz*(-uLad.z*q_*q_*(3.-2.*q_)-uLad.w);}float dz_=max(0.,-mvPosition.z-${INI.toFixed(1)});mvPosition.xy+=dz_*dz_*vec2(uCur.x,-uCur.y);gl_Position=projectionMatrix*mvPosition;}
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
const GEO={fina:corpo(288,72),media:corpo(160,40),leve:corpo(40,0),roda:corpo(60,20),mini:corpo(20,0)},DISCO=new T.CircleGeometry(.755,40);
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
function rampa(){const o=new T.Group(),t=tela(256,512,(g,w,h)=>{g.fillStyle='#12a35c';g.fillRect(0,0,w,h);g.fillStyle='#fff';for(let i=0;i<=8;i++){const y=20+i*(h-40)/8;g.fillRect(0,y-7,i%4?34:62,14)}g.fillStyle='#fff';for(const y of[150,270,390]){g.beginPath();g.moveTo(100,y+42);g.lineTo(162,y-20);g.lineTo(224,y+42);g.lineTo(224,y+80);g.lineTo(162,y+20);g.lineTo(100,y+80);g.fill()}}),c=Math.hypot(RAMPA.meio*2,RAMPA.alto),lado=new T.MeshStandardMaterial({color:0x0a7d55,roughness:.4}),q=new T.Mesh(new T.BoxGeometry(2.2,.12,c),[lado,lado,new T.MeshStandardMaterial({map:t,roughness:.4}),lado,lado,lado]);q.castShadow=q.receiveShadow=true;q.rotation.x=Math.atan2(RAMPA.alto,RAMPA.meio*2);q.position.y=RAMPA.alto/2;const b=borracha();b.scale.set(1.05,1.45,1);b.position.z=-1.35;o.add(funde(b),q);return o}
// prêmios da pista
function ima(){const o=new T.Group(),g=new T.Group(),v=new T.MeshStandardMaterial({color:0xdf2a22,roughness:.3});g.add(malha(new T.TorusGeometry(.5,.2,14,28,Math.PI),v));for(const x of[-.5,.5])g.add(malha(new T.CylinderGeometry(.2,.2,.4,18),v,x,-.2),malha(new T.CylinderGeometry(.205,.205,.3,18),M.metal,x,-.55));g.rotation.z=Math.PI;g.position.y=-.05;o.add(funde(g));return o}
export const SABAO=new T.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.3,roughness:.02,metalness:.1,iridescence:1,iridescenceIOR:1.6,depthWrite:false});
export const bolha=r=>{const m=new T.Mesh(new T.SphereGeometry(r,32,24),SABAO);return m};
function premioBolha(){const o=new T.Group(),t=funde(tampinha('azul','leve'));t.scale.setScalar(.5);t.rotation.x=.9;o.add(t,bolha(.8));return o}
export function aviao(){const g=new T.BufferGeometry(),n=[0,0,-2.7],P=(...a)=>a.flat(),v=[];for(const l of[-1,1]){const as=[2.1*l,.42,1.5],m=[.2*l,.12,1.5],q=[0,-.75,1.35];v.push(...P(n,as,m),...P(n,m,q))}g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(24).fill(0),2));g.computeVertexNormals();const m=malha(g,new T.MeshStandardMaterial({color:0xffffff,roughness:.8,side:T.DoubleSide,flatShading:true}));return m}
// alt: pular acima disso; meio: metade do comprimento na pista
export const OBST={lapis:{faz:()=>lapis(8.3),alt:.75,meio:.35,larga:true},borracha:{faz:borracha,alt:.72,meio:.5},livros:{faz:()=>livros(4),alt:2.5,meio:.75},copo:{faz:copo,alt:2.9,meio:.7},gude:{faz:gude,alt:1.7,meio:.7,anda:7},papel:{faz:papel,alt:9,meio:.6,quica:true},buraco:{faz:()=>new T.Group,alt:.3,meio:.5,larga:true,cai:true},rampa:{faz:rampa,rampa:true},ima:{faz:ima,pega:true},bolha:{faz:premioBolha,pega:true},turbo:{faz:pilhaTurbo,pega:true},tinta:{faz:poca,poca:true},seta:{faz:seta,poca:true,um:true},mola:{faz:mola,mola:true,um:true},pendulo:{faz:pendulo,alt:2.7,meio:.6,balanca:true,um:true}};

/* ---- Bincarro: capô é uma tampa fechada (1), a cabine é uma tampa oca (0), quatro tampas são as rodas e uma tampinha dirige ---- */
export function bincarro(){const o=new T.Group(),fixo=new T.Group(),poe=(p,c,tipo,s,x,y,z,rx=0,rz=0)=>{const t=tampinha(c,tipo);t.scale.setScalar(s);t.position.set(x,y,z);t.rotation.set(rx,0,rz);p.add(t);return t};
 poe(fixo,'verm','media',.86,0,.72,-.68);poe(fixo,'verm','media',.86,0,.72,.68,Math.PI);
 for(const z of[-.74,.74])fixo.add(malha(new T.CylinderGeometry(.09,.09,1.7,12).rotateZ(Math.PI/2),M.metal,0,.5,z));
 fixo.add(malha(caixa(.62,.16,2.5,.07,2),M.pau,0,.32,0));
 for(const l of[-1,1]){const w=new T.Group();w.position.set(l*.36,.98,-1.36);w.rotation.x=-1.25;w.add(malha(new T.CylinderGeometry(.31,.31,.2,28),M.branco),malha(new T.CylinderGeometry(.17,.17,.06,24),M.tinta,-l*.03,.1,-.04),malha(new T.CylinderGeometry(.055,.055,.03,12),M.branco,-l*.03+.06,.14,-.1));fixo.add(w)}
 fixo.add(malha(new T.TorusGeometry(.24,.045,8,20,Math.PI).rotateZ(Math.PI),M.tinta,0,.62,-1.545));
 const rodas=[],eixos=[];for(const z of[-.74,.74])for(const l of[-1,1]){const e=new T.Group(),r=new T.Group();e.position.set(l*.98,.5,z);poe(r,'azul','roda',.5,0,0,0,0,-l*Math.PI/2);e.add(r);o.add(e);rodas.push(r);if(z<0)eixos.push(e)}
 const banco=new T.Group(),piloto=tampinha('amar','media');piloto.scale.setScalar(.6);banco.position.set(0,1.42,.62);banco.rotation.x=1.05;banco.add(piloto);
 // placa de trás: a marcha em binário, com quatro tampinhas (8, 4, 2, 1). Cada uma vira quando o número muda
 fixo.add(malha(caixa(1.86,.52,.12,.1),M.branco,0,.66,1.52));const Q=new T.Object3D,ang=[0,0,0,0].map(()=>Math.PI),zero=new T.MeshStandardMaterial({roughness:.6,map:tela(128,128,(g,w)=>{g.fillStyle='#39404d';g.fillRect(0,0,w,w);g.lineWidth=15;g.strokeStyle='#fff';g.beginPath();g.ellipse(w/2,w/2,23,32,0,0,7);g.stroke()})}),placa=[[GEO.leve,M.amar],[D1,adesivos()[1]],[DISCO.clone().scale(1.08,1.08,1).rotateX(Math.PI/2).translate(0,-H/2-.012,0),zero]].map(([g,m],i)=>{const x=new T.InstancedMesh(g,m,4);x.castShadow=!i;return x});
 // aerofólio de régua: aparece nas marchas altas
 const asa=new T.Group();{const g=new T.Group();g.add(malha(caixa(2.3,.09,.52,.04,2),mat(0xffd75e,{roughness:.4}),0,1.5,1.5));for(const l of[-1,1])g.add(malha(caixa(.09,.6,.4,.04,2),M.azul,l*1.12,1.5,1.5),malha(caixa(.1,.55,.12,.04,2),M.metal,l*.5,1.22,1.4));for(let i=0;i<9;i++)g.add(malha(new T.BoxGeometry(.035,.012,i%4?.16:.28),M.tinta,-.96+i*.24,1.552,1.66));asa.add(funde(g))}asa.visible=false;
 const corpo=new T.Group();corpo.add(funde(fixo),banco,...placa,asa);o.add(corpo);
 o.userData.marcha=(n,dt)=>{let mexeu=dt==null;for(let k=0;k<4;k++){const al=n>>(3-k)&1?0:Math.PI,d=al-ang[k];if(dt==null)ang[k]=al;else if(Math.abs(d)>.001){ang[k]+=d*(1-Math.exp(-9*dt));mexeu=true}}if(mexeu)for(let k=0;k<4;k++){Q.position.set((k-1.5)*.43,.66,1.6+Math.sin(ang[k])*.12);Q.rotation.x=Math.PI/2+ang[k];Q.scale.setScalar(.2);Q.updateMatrix();for(const m of placa)m.setMatrixAt(k,Q.matrix)}if(mexeu)for(const m of placa)m.instanceMatrix.needsUpdate=true;
  const a=n>=6?1:0,q=asa.userData.q||0,z=dt==null?a:q+(a-q)*(1-Math.exp(-8*dt));asa.userData.q=z;asa.visible=z>.02;asa.scale.set(z,z,z);asa.position.set(0,1.2*(1-z),1.4*(1-z))};o.userData.marcha(1);
o.traverse(m=>m.frustumCulled=false);Object.assign(o.userData,{rodas,eixos,banco,piloto,corpo});return o}

/* ---- trechos da pista. O começo fica em z=0 e o fim em z=-comprimento ---- */
export const TRECHO=72,PRANCHA=1.5,FUNDO=-14,NERVURA=9;
// na faixa da ponte o chão e a pista somem; na faixa do túnel a pista escurece, com um clarão embaixo de cada arco
export const ZONA={uG:{value:new T.Vector2(-1e6,-1e6)},uT:{value:new T.Vector2(-1e6,-1e6)},uD:{value:new T.Vector2(-1e6,-1e6)}}; // uD: onde a pista se divide, some só o piso do meio
// piso: 1 some no meio da pista dividida; 2 é o chão da pista, que muda a cada mundo; 3 é o chão dos dois ramos
// PISO.uP: onde o piso novo começa, posição na pista, e se cada um dos dois pisos troca a madeira
export const PISO={uPa:{value:null},uPb:{value:null},uP:{value:new T.Vector4(-1e6,0,0,0)}},VOLTA=28;
export function zona(m,piso){m.onBeforeCompile=s=>{Object.assign(s.uniforms,ZONA);if(piso>1)Object.assign(s.uniforms,PISO);s.uniforms.uLad=LAD;s.uniforms.uCur=CUR;s.vertexShader='varying float vWZ,vWX;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
vec4 wz_=vec4(transformed,1.);
#ifdef USE_INSTANCING
wz_=instanceMatrix*wz_;
#endif
wz_=modelMatrix*wz_;vWZ=wz_.z;vWX=wz_.x;`);s.fragmentShader='varying float vWZ,vWX;uniform vec2 uG,uT,uD;'+(piso>1?'uniform sampler2D uPa,uPb;uniform vec4 uP;':'')+'\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
if(vWZ<uG.x&&vWZ>uG.y)discard;${piso===1||piso===2?'if(vWZ<uD.x&&vWZ>uD.y)discard;':''}
${piso>1?`{float x_=${piso===3?'(vMapUv.x-.02)/1.4':'vWX/8.5+.5'},l_=step(vWZ,uP.x);vec2 u_=vec2(x_,(uP.y-vWZ)/${VOLTA}.);vec4 a_=texture2D(uPa,u_),b_=texture2D(uPb,u_);if(mix(uP.z,uP.w,l_)>.5)diffuseColor.rgb=mix(a_,b_,l_).rgb;
float f_=uP.x-vWZ;if(f_>0.&&f_<1.7)diffuseColor.rgb=mix(vec3(.02),vec3(.95),mod(floor(x_*10.)+floor(f_/.85),2.));}`:''}
{float t_=smoothstep(0.,3.,uT.x-vWZ)*smoothstep(0.,3.,vWZ-uT.y)*step(abs(vWX),9.3),b_=.5+.5*cos((uT.x-vWZ)*${(Math.PI*2/NERVURA).toFixed(5)});diffuseColor.rgb*=mix(vec3(1.),vec3(.66,.62,.66)+vec3(.2,.17,.12)*b_*b_,t_);}`)};m.customProgramCacheKey=()=>'zona'+(piso|0);return m}
const TA=9.3,TB=12.6,TY=-.75;
export function tunel(celas){const o=new T.Group(),L=TRECHO,nz=36,na=14;
 // paredes: palavras em braille acesas, na ordem certa para quem olha cada lado
 const mapa=tela(1024,1024,(g,w)=>{g.fillStyle='#262d45';g.fillRect(0,0,w,w);const q=['#ffd75e','#ff8f7d','#7fe0a8','#8fc0ff'],u=w/18;celas.forEach((b,i)=>b.forEach((v,k)=>{const x=(i+.5)*w/4+((k/3|0)-.5)*2.1*u,y=w*.6+(k%3-1)*2.1*u;g.fillStyle=v?q[i]:'#465070';if(v){g.shadowColor=q[i];g.shadowBlur=34}g.beginPath();g.arc(x,y,(v?.74:.2)*u,0,7);g.fill();g.shadowBlur=0}))});mapa.wrapS=T.RepeatWrapping;
 for(const l of[-1,1]){const p=[],uv=[],ix=[];for(let i=0;i<=nz;i++)for(let j=0;j<=na;j++){const a=j/na*Math.PI/2,z=-i/nz*L;p.push(l*TA*Math.cos(a),TY+TB*Math.sin(a),z);uv.push(l<0?-z/18:z/18,j/na)}for(let i=0;i<nz;i++)for(let j=0;j<na;j++){const a=i*(na+1)+j,b=a+na+1;ix.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);o.add(new T.Mesh(g,new T.MeshBasicMaterial({map:mapa,side:T.DoubleSide,toneMapped:false})))}
 // arcos de luz
 const arco=new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:25},(_,i)=>{const a=i/24*Math.PI;return new T.Vector3((TA-.12)*Math.cos(a),TY+(TB-.12)*Math.sin(a),0)})),48,.13,6),luz=new T.InstancedMesh(arco,new T.MeshBasicMaterial({color:0xffedc2,toneMapped:false}),L/NERVURA+1),m=new T.Matrix4();for(let i=0;i<=L/NERVURA;i++)luz.setMatrixAt(i,m.makeTranslation(0,0,-i*NERVURA));o.add(luz);
 // portais: um arco de tampinhas, alternando 1 e 0
 const n=17,O=new T.Object3D,P=[[GEO.mini,CORPO],[D1,adesivos()[1]],[D0,adesivos()[0]]].map(([g,q])=>{const x=new T.InstancedMesh(g,q,n*2);o.add(x);return x});
 for(let e=0;e<2;e++)for(let i=0;i<n;i++){const a=(i+.35)/(n-.3)*Math.PI;O.position.set((TA+.5)*Math.cos(a),TY+(TB+.5)*Math.sin(a),e?-L-.3:.3);O.rotation.set(Math.PI/2+(i%2?Math.PI:0),0,0);O.scale.setScalar(1.12);O.updateMatrix();for(const q of P)q.setMatrixAt(e*n+i,O.matrix);P[0].setColorAt(e*n+i,M[NOMES[i%4]].color)}
 o.traverse(x=>x.frustumCulled=false);return o}
export function ponte(){const o=new T.Group(),L=TRECHO,n=L/PRANCHA,O=new T.Object3D;
 // palitos de picolé: são o próprio piso. Os riscos marcam as três pistas
 const cor=(g,c)=>{g=g.index?g.toNonIndexed():g;const q=new T.Color(c),a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3)q.toArray(a,i);g.setAttribute('color',new T.BufferAttribute(a,3));return g},pg=mergeGeometries([cor(new RoundedBoxGeometry(9.7,.24,PRANCHA-.13,1,.08),0xffffff),...[-.5,.5].map(x=>cor(new T.BoxGeometry(.12,.02,PRANCHA-.2).translate(x*2.55,.121,0),0x9a6a3a))]);
 const pal=new T.InstancedMesh(pg,new T.MeshStandardMaterial({vertexColors:true,roughness:.75}),n);pal.receiveShadow=true;pal.castShadow=false;o.add(pal);const c=new T.Color;
 const Q=new T.Object3D,buraco=(i,some)=>{/* objeto só dos palitos: o outro sai daqui inclinado */Q.position.set(0,-.11,-(i+.5)*PRANCHA);Q.scale.setScalar(some?0:1);Q.updateMatrix();pal.setMatrixAt(i,Q.matrix);pal.instanceMatrix.needsUpdate=true},pinta=(i,k)=>{pal.setColorAt(i,c.set(k));pal.instanceColor.needsUpdate=true};
 o.userData.palitos=pal;o.userData.inteira=()=>{for(let i=0;i<n;i++){buraco(i,0);pinta(i,[0xf0cf9f,0xe6bf8a,0xf5d9ae][i*7%3])}};o.userData.fura=k=>{buraco(k-1,1);buraco(k,1);for(const i of[k-2,k+1])if(i>=0&&i<n)pinta(i,0xffc21f)};o.userData.inteira();
 // torres de lápis, travessa de régua, cabos de barbante
 const fixo=new T.Group(),alt=12.2-FUNDO,Z1=12,Z2=L-12,TOPO=11.3,cabo=z=>z<Z1?.2+(TOPO-.2)*Math.pow(z/Z1,1.25):z>Z2?.2+(TOPO-.2)*Math.pow((L-z)/Z1,1.25):2.4+(TOPO-2.4)*((z-L/2)/(L/2-Z1))**2,corda=new T.MeshStandardMaterial({color:0xfdf3df,roughness:.9}),fio=new T.CylinderGeometry(.045,.045,1,5),fios=[];
 for(const l of[-1,1]){for(const z of[Z1,Z2])fixo.add(malha(new T.CylinderGeometry(.6,.6,alt,6),M.lapis,l*5.75,FUNDO+alt/2,-z),malha(new T.CylinderGeometry(.62,.62,.6,20),M.metal,l*5.75,12.5,-z),malha(new T.CylinderGeometry(.58,.58,.7,20),M.rosa,l*5.75,13.1,-z));
  fixo.add(malha(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:49},(_,i)=>new T.Vector3(l*5.2,cabo(i/48*L),-i/48*L))),96,.1,6),corda));for(let z=3;z<L;z+=3)fios.push([l*5.2,z,cabo(z)])}
 for(const z of[Z1,Z2])fixo.add(malha(caixa(12.4,.8,.3,.12),CAPAS[1],0,11.5,-z+.6));o.add(funde(fixo));
 const F=new T.InstancedMesh(fio,corda,fios.length);fios.forEach(([x,z,y],i)=>{O.position.set(x*.96,y/2,-z);O.scale.set(1,y,1);O.rotation.set(0,0,0);O.updateMatrix();F.setMatrixAt(i,O.matrix)});F.castShadow=true;o.add(F);
 // vale cheio de tampinhas
 const vm=new T.MeshStandardMaterial({roughness:.6}),fg=new T.PlaneGeometry(320,L,4,40).rotateX(-Math.PI/2).translate(0,FUNDO,-L/2);o.add(new T.Mesh(fg,vm),new T.Mesh(new T.PlaneGeometry(320,-FUNDO-.75,1,2).translate(0,(FUNDO-.75)/2,-L),vm));o.userData.vale=vm;
 const N=230,tc=new T.CylinderGeometry(1,1,.8,16),tm=new T.InstancedMesh(tc,new T.MeshStandardMaterial({roughness:.35}),N);let r=11;const R=()=>(r=r*16807%2147483647)/2147483647;for(let i=0;i<N;i++){const x=(R()-.5)*76;O.position.set(x,FUNDO+.5+R()*.8,-2-R()*(L-4));O.rotation.set((R()-.5)*.9,0,(R()-.5)*.9);O.scale.setScalar(1.2+R()*1.3);O.updateMatrix();tm.setMatrixAt(i,O.matrix);tm.setColorAt(i,i%5?M[NOMES[i%4]].color:M.branco.color)}o.add(tm);
 o.traverse(x=>x.frustumCulled=false);return o}

/* ---- loop: roda de palitos coloridos. Os palitos se montam na frente do carro e se soltam atrás dele ---- */
export const RAIO=9,NP_LOOP=40;
export function loop(){const o=new T.Group(),C=[0x1266e3,0xf7b500,0xdf2a22,0x139a58].map(c=>new T.Color(c)),pal=new T.InstancedMesh(new RoundedBoxGeometry(8.6,.26,Math.PI*2*RAIO/NP_LOOP-.14,1,.1),new T.MeshStandardMaterial({roughness:.5}),NP_LOOP);pal.castShadow=pal.receiveShadow=true;o.add(pal);
 const mo=[[GEO.leve,M.amar],[D1,adesivos()[1]],[D0,adesivos()[0]]].map(([g,m])=>{const x=new T.InstancedMesh(g,m,14);o.add(x);return x}),f=new T.Group();
 const poste=(g,l)=>g.add(malha(new T.CylinderGeometry(.5,.5,RAIO+3,6),M.lapis,l*5.4,(RAIO+3)/2-1.2,0),malha(new T.CylinderGeometry(.52,.52,.5,18),M.metal,l*5.4,RAIO+2,0),malha(new T.CylinderGeometry(.49,.49,.6,18),M.rosa,l*5.4,RAIO+2.5,0));
 for(const l of[-1,1])f.add(malha(new T.TorusGeometry(RAIO+.1,.2,10,72).rotateY(Math.PI/2).translate(l*4.55,RAIO,0),M.branco));poste(f,-1);{const g=new T.Group();poste(g,1);const p=funde(g);o.add(p);o.userData.frente=p} // o lápis do lado da câmera desce para não tapar o carro
 o.add(funde(f));
 const Q=new T.Object3D,li=(v)=>Math.max(0,Math.min(1,v)),G=Math.PI/180;for(let i=0;i<NP_LOOP;i++)pal.setColorAt(i,C[i%4]);
 // t: ângulo já percorrido; x: pista do carro
 o.userData.roda=(t,tempo)=>{for(let i=0;i<NP_LOOP;i++){const a=(i+.5)/NP_LOOP*Math.PI*2,g=a/G,tg=t/G,nasce=g>235?li((tg-(g-165))/55):1,cai=li((tg-(g+115))/60),e=nasce*(1-cai),r=RAIO+.14+(1-nasce)*5+cai*6;Q.position.set((1-e)*(i%2?3:-3),RAIO-r*Math.cos(a),-r*Math.sin(a));Q.rotation.set(a,0,(1-e)*(i%2?2:-2));Q.scale.setScalar(Math.max(e,.0001));Q.updateMatrix();pal.setMatrixAt(i,Q.matrix)}pal.instanceMatrix.needsUpdate=true;
  for(let i=0;i<14;i++){const a=(28+i*23.5)*G,r=RAIO-.95,v=a>t+.05?1:0;Q.position.set(0,RAIO-r*Math.cos(a),-r*Math.sin(a));Q.rotation.set(Math.PI/2+a,tempo*4+i,0);Q.scale.setScalar(v?.42:.0001);Q.updateMatrix();for(const m of mo)m.setMatrixAt(i,Q.matrix)}for(const m of mo)m.instanceMatrix.needsUpdate=true};
 o.userData.roda(0,0);o.traverse(x=>x.frustumCulled=false);return o}
/* ---- pista que se divide em duas e depois se junta ---- */
export const DIVIDE=104,ABRE=7.4;const ss=(a,b,x)=>{const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q)};
export const abertura=u=>ABRE*ss(12,42,u)*(1-ss(66,96,u));
export function divisa(mapa){const o=new T.Group(),m=zona(new T.MeshStandardMaterial({map:mapa,roughness:.6}),3),mb=new T.MeshStandardMaterial({color:0xe2b67c,roughness:.6,map:mapa}),ri=new T.MeshBasicMaterial({color:0x7a4a1c,transparent:true,opacity:.42,depthWrite:false}),U0=11,U1=97,n=86;
 // tira que acompanha a curva: x fixo em relação ao centro do ramo, largura w, do alto y até base
 const tira=(l,x,w,y,base,mat,vale=()=>true)=>{const p=[],uv=[],ix=[];for(let i=0;i<=n;i++){const u=U0+(U1-U0)*i/n,c=l*abertura(u)+x;p.push(c-w/2,base,-u,c-w/2,y,-u,c+w/2,y,-u,c+w/2,base,-u);for(const k of[0,.02,w/6.07+.02,w/6.07+.04])uv.push(k,u/7)}for(let i=0;i<n;i++){const u=U0+(U1-U0)*(i+.5)/n;if(!vale(u))continue;for(let k=0;k<3;k++){const a=i*4+k,b=a+4;ix.push(a,a+1,b,a+1,b+1,b)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const q=new T.Mesh(g.toNonIndexed(),mat);q.geometry.computeVertexNormals();q.receiveShadow=true;q.castShadow=mat===mb;return q};
 for(const l of[-1,1]){o.add(tira(l,0,8.5,l>0?0:-.012,-.7,m),tira(l,l*4.47,.5,.25,-.75,mb),tira(l,-l*4.47,.5,.25,-.75,mb,u=>abertura(u)>4.75));for(const x of[-.5,.5])o.add(tira(l,x*2.55,.1,.014,.013,ri,u=>abertura(u)>4.3))}
 const f=new T.Group();for(const[z,e]of[[46,1.05],[54,1.3],[62,1.05]]){const g=pilha();g.scale.setScalar(e);g.position.set(0,-.75,-z);f.add(g)}o.add(funde(f));
 // portal com as duas respostas
 const P=new T.Group(),q=new T.Group();for(const x of[-5.9,5.9])q.add(malha(new T.CylinderGeometry(.2,.24,8.6,16),M.branco,x,3.4,0));q.add(malha(caixa(12.4,.4,.3,.12),M.branco,0,7.75,-.1));for(const l of[-1,1])q.add(malha(caixa(3.5,4.3,.3,.3),M.branco,l*2.95,5.4,.05));P.add(funde(q));P.position.z=-8;o.add(P);o.userData.portal=P;o.userData.cs=[];
 o.userData.poe=(a,b)=>{for(const c of o.userData.cs){P.remove(c);c.traverse(x=>x.userData.solta&&x.userData.solta())}o.userData.cs=[a,b].map((bits,i)=>{const c=celaFixa(bits,.6,1.42,1.32,'',i*5);c.position.set(i?2.95:-2.95,5.4,.5);c.traverse(x=>x.frustumCulled=false);P.add(c);return c})};
 o.traverse(x=>x.frustumCulled=false);return o}
/* ---- tinta, turbo ---- */
export const TINTA=[0xff4f8b,0x7a4be0,0x12b5a6].map(c=>new T.Color(c));let nt=0;
function poca(){const g=new T.Group(),i=nt++%3,t=tela(256,256,(c,w)=>{c.fillStyle='#fff';const n=11,R=k=>78+26*Math.sin(k*2.4+i*2)+12*Math.sin(k*5.1);c.beginPath();for(let k=0;k<=n;k++){const a=k/n*6.283,b=(k+.5)/n*6.283,r=R(k%n),x=w/2+Math.cos(a)*r,y=w/2+Math.sin(a)*r;k?c.quadraticCurveTo(w/2+Math.cos(a-.285)*r*1.2,w/2+Math.sin(a-.285)*r*1.2,x,y):c.moveTo(x,y)}c.fill();for(const[x,y,r]of[[30,60,11],[226,84,14],[206,222,12],[44,214,16]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}}),m=new T.MeshPhysicalMaterial({color:TINTA[i],alphaMap:null,map:t,transparent:true,roughness:.08,clearcoat:1,depthWrite:false}),q=new T.Mesh(new T.PlaneGeometry(2.9,4.2,1,4).rotateX(-Math.PI/2),m);q.position.y=.035;q.receiveShadow=true;g.add(q);return g}
// faixa de aceleração, mola e pêndulo
function seta(){const g=new T.Group(),t=tela(256,512,(c,w,h)=>{c.fillStyle='#14161b';c.beginPath();c.roundRect(4,4,w-8,h-8,44);c.fill();c.lineWidth=10;c.strokeStyle='#ffc62e';c.beginPath();c.roundRect(14,14,w-28,h-28,36);c.stroke();[['#ff7a1a',352],['#ffab24',212],['#ffe680',72]].forEach(([q,y])=>{c.fillStyle=q;c.beginPath();c.moveTo(44,y+76);c.lineTo(128,y);c.lineTo(212,y+76);c.lineTo(212,y+122);c.lineTo(128,y+48);c.lineTo(44,y+122);c.fill()})}),q=new T.Mesh(new T.PlaneGeometry(2.3,4.6,1,4).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));q.position.y=.04;g.add(q);return g}
function mola(){const g=new T.Group(),p=[],n=90;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2*4;p.push(new T.Vector3(Math.cos(a)*.62,.1+i/n*.75,Math.sin(a)*.62))}const c=malha(new T.TubeGeometry(new T.CatmullRomCurve3(p),150,.075,8),M.metal),t=tampinha('verm','media');t.scale.setScalar(1.12);t.position.y=1;const b=malha(new T.CylinderGeometry(.95,1,.12,32),M.tinta,0,.06);const m=new T.Group();m.name='mola';m.add(c,t);g.add(b,m);return g}
export const CORDA=8.6;
function pendulo(){const g=new T.Group(),f=new T.Group();for(const l of[-1,1])f.add(malha(new T.CylinderGeometry(.24,.24,10.4,6),M.lapis,l*4.05,5,0),malha(new T.CylinderGeometry(.25,.25,.34,18),M.metal,l*4.05,10.3,0),malha(new T.CylinderGeometry(.24,.24,.4,18),M.rosa,l*4.05,10.65,0));f.add(malha(new T.CylinderGeometry(.17,.17,8.2,14).rotateZ(Math.PI/2),M.branco,0,9.8,0));g.add(funde(f));
 const b=new T.Group(),k=new T.Group();b.name='braco';k.add(malha(new T.CylinderGeometry(.05,.05,CORDA-1.2,8),M.branco,0,-(CORDA-1.2)/2,0));const e=new T.Group(),t=tampinha('azul','media');t.scale.setScalar(1.42);e.rotation.x=Math.PI/2;e.position.y=-CORDA+.15;e.add(t);k.add(e);b.add(k);b.position.y=9.8;g.add(b);return g}
// pisos de cada mundo: papel quadriculado, lousa e régua. Desenhos grandes e linhas macias, para não cintilar na corrida
export function pisos(){const W=512,A=1536,m=W/8.5,giz=(c,t,x,y,s,cor)=>{c.save();c.translate(x,y);c.rotate((x%7-3)*.02);c.font=fonte(s);c.fillStyle=cor;c.textAlign='center';c.textBaseline='middle';c.fillText(t,0,0);c.restore()};
 const papel=(c,w,h)=>{c.fillStyle='#f4f2e8';c.fillRect(0,0,w,h);c.fillStyle='#dbe7ee';for(let i=1;i<8;i++)c.fillRect(i*w/8-2.5,0,5,h);for(let i=0;i<24;i++)c.fillRect(0,i*h/24-2.5,w,5);c.fillStyle='#f0a9a4';c.fillRect(w*.055,0,7,h);[['1+2',.2,.09],['8+4',.8,.21],['16+1',.5,.35],['4+2',.2,.5],['8+1',.8,.62],['2+16',.5,.76],['4+8',.2,.9]].forEach(([t,x,y])=>giz(c,t,x*w,y*h,58,'#9fb9cf'))};
 const lousa=(c,w,h)=>{c.fillStyle='#2b4d43';c.fillRect(0,0,w,h);for(let i=0;i<26;i++){const x=(i*197)%w,y=(i*331)%h;for(const q of[0,-h,h]){const g=c.createRadialGradient(x,y+q,4,x,y+q,120);g.addColorStop(0,'#ffffff0d');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,w,h)}}c.fillStyle='#ffffff8c';for(const x of[.35,.65])for(let i=0;i<8;i++){c.beginPath();c.roundRect(x*w-4,(i+.2)*h/8,8,h/8*.6,4);c.fill()}
  [['101000',.2,.1],['110100',.8,.26],['100110',.5,.42],['111000',.2,.6],['101100',.8,.76],['010110',.5,.92]].forEach(([b,x,y])=>[...b].forEach((v,k)=>{c.beginPath();c.arc(x*w+((k/3|0)-.5)*44,y*h+(k%3-1)*44,15,0,7);if(+v){c.fillStyle='#f4e9b8a0';c.fill()}else{c.lineWidth=4;c.strokeStyle='#ffffff50';c.stroke()}}))};
 const regua=(c,w,h)=>{c.fillStyle='#c4ecdf';c.fillRect(0,0,w,h);const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#ffffff50');g.addColorStop(.18,'#ffffff00');g.addColorStop(.82,'#ffffff00');g.addColorStop(1,'#ffffff50');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#2b7a69';for(let i=0;i<30;i++){const y=(i+.5)*h/30,l=i%5===2?.115:.06;c.fillRect(0,y-3,w*l,6);c.fillRect(w*(1-l),y-3,w*l,6)}[1,2,4,8,16,32].forEach((v,i)=>giz(c,v,w*.5,h-(i+.5)*h/6,92,'#5fae9c'))};
 return[papel,lousa,regua].map(d=>{const t=tela(W,A,d);t.wrapS=T.ClampToEdgeWrapping;t.wrapT=T.RepeatWrapping;return t})}
function pilhaTurbo(){const o=new T.Group(),g=new T.Group();g.add(malha(new T.CylinderGeometry(.42,.42,1,24),mat(0x14161b,{roughness:.35})),malha(new T.CylinderGeometry(.425,.425,.36,24),mat(0xff8a1f,{roughness:.35}),0,.33),malha(new T.CylinderGeometry(.16,.16,.16,16),M.metal,0,.58));const s=new T.Shape([[.1,.5],[-.3,-.06],[-.04,-.06],[-.12,-.5],[.3,.1],[.04,.1]].map(a=>new T.Vector2(...a)));for(const l of[0,Math.PI]){const r=malha(new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false}),mat(0xffd75e,{roughness:.4}));r.scale.setScalar(.72);r.rotation.y=l;r.position.set(0,-.14,l?-.4:.4);g.add(r)}g.rotation.z=-.3;g.scale.setScalar(1.05);o.add(funde(g));return o}
export function chama(){const g=new T.Group();for(const l of[-1,1])for(const[r,h,c]of[[.24,1.5,0xff7a1a],[.13,1,0xffe680]]){const m=new T.Mesh(new T.ConeGeometry(r,h,14).rotateX(Math.PI/2).translate(0,0,h/2),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.92,toneMapped:false}));m.position.set(l*.5,.7,1.55);g.add(m)}return g}
/* ---- ladeira: portal com aviso no alto e setas no piso ---- */
export const DESCE=96,QUEDA=25;
export function ladeira(){const o=new T.Group(),f=new T.Group();for(const l of[-1,1])f.add(malha(new T.CylinderGeometry(.42,.42,10,6),M.lapis,l*5.7,4.2,0),malha(new T.CylinderGeometry(.44,.44,.5,18),M.metal,l*5.7,9.4,0),malha(new T.CylinderGeometry(.41,.41,.6,18),M.rosa,l*5.7,9.95,0));f.add(malha(caixa(10.6,1.9,.3,.14),M.papel,0,8,0));o.add(funde(f));
 const t=letreiro(10.2,1.6,()=>{},100);o.userData.escreve=()=>t.userData.redesenha((g,w,h)=>{g.fillStyle='#14161b';g.font=fonte(118);g.textAlign='center';g.textBaseline='middle';g.fillText('LADEIRA',w/2,h*.55);g.fillStyle='#df2a22';for(const x of[90,w-90]){g.beginPath();g.moveTo(x-46,46);g.lineTo(x+46,46);g.lineTo(x,122);g.fill()}});t.position.set(0,8,.17);o.add(t);
 const n=11,s=new T.InstancedMesh(new T.PlaneGeometry(7.4,3.2,2,4).rotateX(-Math.PI/2),new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,map:tela(512,220,(g,w,h)=>{g.fillStyle='#fff';for(const x of[.17,.5,.83]){const c=x*w;g.beginPath();g.moveTo(c-66,h*.72);g.lineTo(c,h*.2);g.lineTo(c+66,h*.72);g.lineTo(c+66,h*.95);g.lineTo(c,h*.43);g.lineTo(c-66,h*.95);g.fill()}})}),n),m=new T.Matrix4();for(let i=0;i<n;i++)s.setMatrixAt(i,m.makeTranslation(0,.02,-9-i*7.4));o.userData.setas=s;for(let i=0;i<n;i++)s.setColorAt(i,new T.Color(1,1,1));o.add(s);o.traverse(x=>x.frustumCulled=false);return o}

/* ---- enfeites ao lado da pista ---- */
function garrafa(){const g=new T.Group(),p=new T.LatheGeometry([[.01,0],[1.1,0],[1.3,.2],[1.3,1.6],[1.18,1.8],[1.3,2],[1.3,3.6],[1.18,3.8],[1.3,4],[1.25,4.9],[.95,5.8],[.55,6.5],[.5,6.8]].map(a=>new T.Vector2(...a)),40);const v=new T.Mesh(p,new T.MeshPhysicalMaterial({color:0xd8f3ff,transparent:true,opacity:.34,roughness:.05,side:T.DoubleSide,depthWrite:false}));v.castShadow=true;g.add(v,malha(new T.CylinderGeometry(1.315,1.315,1.35,40,1,true),CAPAS[1],0,2.8));const t=tampinha('verm','leve');t.scale.setScalar(.72);t.position.y=6.95;g.add(t);return g}
const deitada=(c,b)=>{const g=new T.Group(),t=tampinha(c,'leve');t.rotation.x=b?0:Math.PI;t.position.y=H/2;g.add(t);g.scale.setScalar(2.1);return g};
function pilha(){const g=new T.Group();['azul','amar','verm','verde','azul'].forEach((c,i)=>{const t=tampinha(c,'leve');t.position.set(Math.sin(i*2.1)*.1,H/2+i*H,Math.cos(i*3)*.1);t.rotation.y=i;g.add(t)});g.scale.setScalar(1.5);return g}
function lapisEmPe(){const g=lapis(9).children[0],o=new T.Group();g.rotation.set(0,0,Math.PI);g.position.set(0,5,0);o.add(g);o.scale.setScalar(1.3);return o}
function esquadro(){const s=new T.Shape([[0,0],[5,0],[0,7]].map(a=>new T.Vector2(...a)));s.holes.push(new T.Path([[.9,.9],[3.3,.9],[.9,4.3]].map(a=>new T.Vector2(...a))));const m=malha(new T.ExtrudeGeometry(s,{depth:.18,bevelEnabled:false}),new T.MeshPhysicalMaterial({color:0xf4661b,transparent:true,opacity:.72,roughness:.12}));const g=new T.Group();g.add(m);return g}
export const ENFEITES=[garrafa,()=>deitada('amar',1),pilha,()=>{const l=livros(5);l.scale.setScalar(2);return l},()=>deitada('verm',0),lapisEmPe,()=>{const c=copo();c.scale.setScalar(2.2);return c},garrafa,()=>deitada('azul',1),esquadro,()=>{const b=borracha();b.scale.setScalar(2.2);return b},()=>deitada('verde',0),pilha,()=>deitada('azul',0)];
// cada obstáculo tem 3 moldes e o resto é cópia que divide a mesma forma: sem isso a memória cresce a cada fileira
for(const[n,c]of Object.entries(OBST)){const faz=c.faz,moldes=[],junta=['lapis','borracha','livros','copo'].includes(n);const nm=c.pega||c.rampa||c.cai||c.um?1:3;c.faz=()=>{while(moldes.length<nm){const m=junta?funde(faz()):faz();m.userData={};moldes.push(m)}const o=moldes[Math.random()*nm|0].clone();if(c.anda)o.userData.rola=o.children[0];return o}}
ENFEITES.forEach((f,i)=>{let m;ENFEITES[i]=()=>(m||(m=funde(f()))).clone()});
