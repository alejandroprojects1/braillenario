// Céu de cada mundo: manhã, tarde, pôr do sol e noite. O sol é uma tampinha fechada (1) e a lua é uma tampinha oca (0).
// A câmera da corrida mostra só uma faixa do céu, de uns -11 a +14 graus: tudo fica nela.
import * as T from 'three';
import {tela,fonte,malha,tampinha} from './modelos.js';
// sol: direção, altura (radianos) e raio; luz: cor e força do sol de verdade, que ilumina a pista
const CEUS=[null,
 {alto:0x1c69e0,meio:0x6fb2ff,baixo:0xc5e2ff,longe:0xa3cdfb,perto:0x6ea9f2,nuvem:0xffffff,no:.95,sol:[.14,.085,8],so:1,lo:0,eo:0,luz:0xfff1dc,li:3.5,brilho:0xfff0b8,bo:.5},
 {alto:0x0c8f86,meio:0x6fd3b4,baixo:0xe9f4c4,longe:0xbfe3ae,perto:0x6cc394,nuvem:0xfffbe6,no:.92,sol:[-.14,.08,8],so:1,lo:0,eo:0,luz:0xfff3cf,li:3.5,brilho:0xfff6b0,bo:.55},
 {alto:0x4b2470,meio:0xe4566a,baixo:0xffc58c,longe:0xf09a7c,perto:0xc0566a,nuvem:0xffb59c,no:.9,sol:[-.05,.012,20],so:1,lo:0,eo:.25,luz:0xffd3a4,li:3.4,brilho:0xffd27a,bo:.95},
 {alto:0x0f0c36,meio:0x33267e,baixo:0x8871e2,longe:0x6a55c6,perto:0x43339a,nuvem:0x8f7ce0,no:.5,sol:[.13,.08,8.5],so:0,lo:1,eo:1,luz:0xdcdcff,li:3.1,brilho:0xc9c4ff,bo:.4}];
const CORS=['alto','meio','baixo','longe','perto','nuvem','luz','brilho'],NUMS=['no','so','lo','eo','li','bo'];
for(const c of CEUS)if(c)for(const k of CORS)c[k]=new T.Color(c[k]);
const RETO={RETO:''},lugar=(az,el,r,v=new T.Vector3)=>v.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)).multiplyScalar(r);
const plano=(map,o={})=>{const m=new T.MeshBasicMaterial({map,transparent:true,fog:false,depthWrite:false,toneMapped:false,...o});m.defines={...RETO};return m};
let ale=7;const sorte=(a,b)=>{ale=(ale*16807)%2147483647;return a+(b-a)*ale/2147483647}; // sempre o mesmo céu
function astro(um){return tela(512,512,(g,w)=>{const c=w/2,q=g.createRadialGradient(c,c,w*.2,c,c,c);q.addColorStop(0,um?'#ffe27acc':'#cfc8ff99');q.addColorStop(.45,um?'#ffd86b44':'#b9b0ff33');q.addColorStop(1,'#ffffff00');g.fillStyle=q;g.fillRect(0,0,w,w);
 g.beginPath();for(let i=0;i<=360;i++){const a=i*Math.PI/180,r=w*(.262+.007*Math.cos(a*30));g.lineTo(c+Math.cos(a)*r,c+Math.sin(a)*r)}g.fillStyle=um?'#ffc933':'#e9e6ff';g.fill();
 if(um){g.fillStyle='#ffe59a';g.beginPath();g.arc(c,c,w*.2,0,7);g.fill()}else{g.fillStyle='#b7b0e8';g.beginPath();g.arc(c,c,w*.218,0,7);g.fill();g.fillStyle='#d3cdf6';g.beginPath();g.arc(c+w*.012,c+w*.014,w*.2,0,7);g.fill()}
 g.fillStyle=um?'#f0a400':'#8e84cf';g.font=fonte(w*.27);g.textAlign='center';g.textBaseline='middle';g.fillText(um?1:0,c,c+w*.015)})}
function nuvens(){return tela(1536,256,(g,w,h)=>{const T0=[[[90,150,52],[165,112,74],[262,96,88],[352,128,66],[424,160,44]],[[80,166,40],[150,130,62],[236,140,54],[322,104,80],[414,152,54]],[[120,160,46],[206,122,70],[300,136,58],[380,162,42]]];T0.forEach((L,i)=>{const x0=i*512;g.save();g.beginPath();g.rect(x0,0,512,206);g.clip();g.fillStyle='#fff';for(const[x,y,r]of L){g.beginPath();g.arc(x0+x,y,r,0,7);g.fill()}g.beginPath();g.roundRect(x0+L[0][0]-L[0][2],150,L[L.length-1][0]-L[0][0]+L[0][2]+L[L.length-1][2],56,28);g.fill();g.globalCompositeOperation='source-atop';const q=g.createLinearGradient(0,70,0,206);q.addColorStop(0,'#c9d8ee00');q.addColorStop(1,'#c9d8eecc');g.fillStyle=q;g.fillRect(x0,0,512,206);g.restore()})})}
// constelação: a palavra "lua" em braille. Ponto cheio é estrela; vazio é só um pontinho
function constela(palavra){return tela(768,256,(g,w,h)=>{palavra.forEach((b,i)=>{const cx=w*(i+.5)/palavra.length,P=b.map((v,k)=>[cx+((k/3|0)-.5)*78,h/2+(k%3-1)*78,v]),L=P.filter(p=>p[2]);g.strokeStyle='#cfc9ff66';g.lineWidth=3;g.beginPath();L.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));g.stroke();for(const[x,y,v]of P){if(v){const q=g.createRadialGradient(x,y,2,x,y,30);q.addColorStop(0,'#fff');q.addColorStop(.3,'#fff8d8');q.addColorStop(.42,'#ffe9a055');q.addColorStop(1,'#ffe9a000');g.fillStyle=q;g.beginPath();g.arc(x,y,30,0,7);g.fill()}else{g.fillStyle='#ffffff40';g.beginPath();g.arc(x,y,5,0,7);g.fill()}}})})}
function estrelas(){return tela(2048,1024,(g,w,h)=>{for(let i=0;i<420;i++){const x=sorte(8,w-8),y=sorte(8,h-8),r=sorte(0,1)<.12?sorte(3.2,4.6):sorte(1.4,2.6),q=g.createRadialGradient(x,y,0,x,y,r*1.7);q.addColorStop(0,'#fff');q.addColorStop(.45,'#ffffffcc');q.addColorStop(1,'#ffffff00');g.fillStyle=q;g.beginPath();g.arc(x,y,r*1.7,0,7);g.fill()}})}
// pedaço de céu com imagem, visto por dentro
function faixa(az,el,la,al,r,nx=1,ny=1){const g=new T.PlaneGeometry(1,1,nx,ny),p=g.attributes.position,v=new T.Vector3;for(let i=0;i<p.count;i++){lugar(az+p.getX(i)*la,el+p.getY(i)*al,r,v);p.setXYZ(i,v.x,v.y,v.z)}return g}
// montanhas de papel dobrado: cada uma tem um lado claro e um lado na sombra
function montanhas(n,r,baixo,alto){const p=[],c=[],V=(az,el,s)=>{const x=Math.sin(az)*r,z=-Math.cos(az)*r;p.push(x,Math.tan(el)*r,z);c.push(s,s,s)},F=-.62;for(let i=0;i<n;i++){const a=(i+sorte(-.25,.25))/n*Math.PI*2,w=Math.PI*2/n*sorte(.75,1.25),t=sorte(baixo,alto),m=a+w*sorte(-.22,.22),e=a-w,d=a+w,b=-.3;V(e,b,1);V(m,b,1);V(m,t,1);V(m,b,.84);V(d,b,.84);V(m,t,.84)}
 for(let i=0;i<48;i++){const a=i/48*Math.PI*2,b=(i+1)/48*Math.PI*2;V(a,F,.92);V(b,F,.92);V(b,-.297,.92);V(a,F,.92);V(b,-.297,.92);V(a,-.297,.92)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false,side:T.DoubleSide});m.defines={...RETO};return new T.Mesh(g,m)}
function balao(a,b){const o=new T.Group(),g=new T.SphereGeometry(1,36,20),q=g.toNonIndexed(),p=q.attributes.position,c=[],A=new T.Color(a),B=new T.Color(b),v=new T.Vector3;
 for(let i=0;i<p.count;i+=3){let x=0,z=0;for(let k=0;k<3;k++){x+=p.getX(i+k);z+=p.getZ(i+k)}const s=Math.floor((Math.atan2(z,x)/Math.PI+1)*6)%2?A:B;for(let k=0;k<3;k++)c.push(s.r,s.g,s.b)}
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=v.y<0?1-.42*v.y*v.y:1;p.setXYZ(i,v.x*k,v.y*(v.y<0?1.32:1),v.z*k)}q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.computeVertexNormals();
 const m=new T.Mesh(q,new T.MeshStandardMaterial({vertexColors:true,roughness:.5}));o.add(m);const cesto=tampinha('amar','leve');cesto.scale.setScalar(.26);cesto.position.y=-1.82;cesto.rotation.x=Math.PI;o.add(cesto);for(const l of[-1,1])o.add(malha(new T.CylinderGeometry(.012,.012,.55,5),new T.MeshBasicMaterial({color:0xffffff}),l*.2,-1.5,0));o.traverse(x=>{x.castShadow=x.receiveShadow=false;x.frustumCulled=false});return o}
export function fazCeu(lua){const o=new T.Group(),gira=new T.Group(),V=new T.Vector3,at={};
 const u={alto:{value:new T.Color},meio:{value:new T.Color},baixo:{value:new T.Color},brilho:{value:new T.Color},bo:{value:0},sol:{value:new T.Vector3(0,0,-1)}};
 const domo=new T.Mesh(new T.SphereGeometry(175,32,20),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 vD;uniform vec3 alto,meio,baixo,brilho,sol;uniform float bo;void main(){vec3 d=normalize(vD);float h=d.y;vec3 c=mix(baixo,meio,smoothstep(-.13,.07,h));c=mix(c,alto,smoothstep(.03,.36,h));float s=max(dot(d,sol),0.);c=mix(c,brilho,bo*(.55*pow(s,60.)+.35*pow(s,9.)*smoothstep(-.25,.0,h)));
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));domo.renderOrder=-10;
 const est=new T.Mesh(faixa(0,.42,4.4,1.3,172,28,10),plano(estrelas(),{side:T.DoubleSide})),con=new T.Mesh(faixa(-.12,.095,.27,.09,171,6,2),plano(constela(lua),{side:T.DoubleSide}));est.renderOrder=-9;con.renderOrder=-8;
 let ts=astro(1),tl=astro(0);const sol=new T.Mesh(new T.PlaneGeometry(2,2),plano(ts)),luaM=new T.Mesh(new T.PlaneGeometry(2,2),plano(tl));sol.renderOrder=luaM.renderOrder=-7;
 const ml=montanhas(30,166,-.13,.02),mp=montanhas(38,163,-.19,-.055);ml.renderOrder=-6;mp.renderOrder=-5;
 // duas camadas de nuvens, cada uma num desenho só, andando em velocidades diferentes
 const tn=nuvens(),mn=plano(tn,{side:T.DoubleSide}),cam=[[160,16,-.03,.2,.2,.3],[157,11,-.05,.16,.3,.42]].map(([r,n,e0,e1,l0,l1],j)=>{const P=[],U=[],I=[];for(let i=0;i<n;i++){const la=sorte(l0,l1),g=faixa((i+sorte(-.3,.3))/n*Math.PI*2,sorte(e0,e1),la,la*.42,r,3,1),k=P.length/3,q=i%3;P.push(...g.attributes.position.array);const uv=g.attributes.uv.array;for(let a=0;a<uv.length;a+=2)U.push((q+.004+uv[a]*.992)/3,uv[a+1]);for(const x of g.index.array)I.push(x+k)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);const m=new T.Mesh(g,mn);m.renderOrder=-4+j;return m});
 gira.add(est,con,sol,luaM,ml,mp,...cam);o.add(domo,gira);o.traverse(m=>m.frustumCulled=false);
 const bal=[[0xdf2a22,0xfdfdfb,3.4],[0xf7b500,0x1266e3,2.8]].map(([a,b,e])=>{const q=balao(a,b);q.scale.setScalar(e);return q});
 // m: mundo; g: quanto o céu já girou nas curvas. Sem dt, troca na hora
 o.userData={bal,at,letras(){for(const[m,n]of[[sol,1],[luaM,0]]){m.material.map.dispose();m.material.map=astro(n)}},passo(m,dt,tempo,g,capa=0){const c=CEUS[m],k=dt==null||!at.sol?1:1-Math.exp(-1.3*dt);if(!at.sol){at.sol=[...c.sol];for(const q of CORS)at[q]=c[q].clone();for(const q of NUMS)at[q]=c[q]}
  for(const q of CORS)at[q].lerp(c[q],k);for(const q of NUMS)at[q]+=(c[q]-at[q])*k;for(let i=0;i<3;i++)at.sol[i]+=(c.sol[i]-at.sol[i])*k;
  u.alto.value.copy(at.alto);u.meio.value.copy(at.meio);u.baixo.value.copy(at.baixo);u.brilho.value.copy(at.brilho);u.bo.value=at.bo;gira.rotation.y=g;lugar(at.sol[0]-g,at.sol[1],1,u.sol.value);
  for(const[q,p]of[[sol,at.so],[luaM,at.lo]]){lugar(at.sol[0],at.sol[1],169,q.position);q.scale.setScalar(at.sol[2]*1.9);q.lookAt(V.setFromMatrixPosition(o.matrixWorld));q.material.opacity=p;q.visible=p>.01}
  est.material.opacity=at.eo;con.material.opacity=lim(at.eo*1.4-.4);est.visible=at.eo>.01;con.visible=con.material.opacity>.01;ml.material.color.copy(at.longe);mp.material.color.copy(at.perto);mn.color.copy(at.nuvem);at.capa=(at.capa??capa)+(capa-(at.capa??capa))*k;mn.opacity=at.no*(1-.62*at.capa);cam[0].rotation.y=tempo*.004;cam[1].rotation.y=tempo*.009;
  bal.forEach((b,i)=>{const t=tempo*(.13+i*.05)+i*2.4;b.position.set((i?-1:1)*24+Math.sin(t)*7,(i?25:19)+Math.sin(t*1.7)*1.6,-76-i*24);b.rotation.y=t*1.4;b.rotation.z=Math.sin(t*1.3)*.06})}};return o}
const lim=v=>Math.max(0,Math.min(1,v));
