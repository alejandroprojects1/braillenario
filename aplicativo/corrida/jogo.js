import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {LAD,altura,ladeira,DESCE,QUEDA,zona,ZONA,tunel,ponte,TRECHO,PRANCHA,FUNDO,tampinha,cela,linha,bincarro,celaFixa,letreiro,caixa,malha,fonte,tela,moedas,aviao,bolha,M,H,OBST,RAMPA,ENFEITES,CORES,CURVA,INI} from './modelos.js';
const D=JSON.parse(document.getElementById('fases').textContent),AL={...D.alfabeto,...D.acentos},FASES=D.fases,VAL=[1,2,4,8,16,32];
const $=i=>document.getElementById(i),bit=(l,k)=>+AL[l].includes(k+1),seis=l=>VAL.map((_,k)=>bit(l,k)),soma=b=>b.reduce((s,v,k)=>s+(v?VAL[k]:0),0),valor=l=>soma(seis(l));
const sorte=(a,b)=>a+Math.random()*(b-a),um=a=>a[Math.random()*a.length|0],lim=(v,a,b)=>Math.max(a,Math.min(b,v)),suave=t=>t*t*(3-2*t),chega=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),mistura=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mini=l=>`<svg viewBox="0 0 8 11.5" aria-hidden="true">${seis(l).map((v,k)=>`<circle cx="${(k/3|0)*3.6+2.2}" cy="${k%3*3.6+2.1}" r="${v?1.4:.45}" fill="currentColor"${v?'':' opacity=".45"'}/>`).join('')}</svg>`;
/* ---------- som: a mesma marimba do jogo ---------- */
let ac=null,saida=null,eco=null,som=true;try{som=localStorage.getItem('som')!=='nao'}catch(e){}
function audio(){if(!som)return null;try{if(!ac){ac=new(window.AudioContext||webkitAudioContext);const l=ac.createDynamicsCompressor();saida=ac.createGain();saida.connect(l).connect(ac.destination);const d=ac.createDelay(.5),f=ac.createGain();eco=ac.createGain();d.delayTime.value=.13;f.gain.value=.38;eco.gain.value=0;saida.connect(eco).connect(d).connect(l);d.connect(f).connect(d)}if(ac.state!=='running')ac.resume();return ac}catch(e){return null}}
function toca(f,q=0,v=.16,d=.5){const a=audio();if(!a)return;const t=a.currentTime+q;for(const[m,g,l]of[[1,1,d],[3.93,.28,d*.28],[9.1,.08,d*.1]]){const o=a.createOscillator(),n=a.createGain();o.frequency.value=f*m;n.gain.setValueAtTime(0,t);n.gain.linearRampToValueAtTime(v*g,t+.004);n.gain.exponentialRampToValueAtTime(.0001,t+l);o.connect(n).connect(saida);o.start(t);o.stop(t+l+.02)}}
function ruido(q,v,f,d=.04,f2=f){const a=audio();if(!a)return;const n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n)**2;const s=a.createBufferSource(),l=a.createBiquadFilter(),g=a.createGain();s.buffer=b;l.type='bandpass';l.Q.value=1;l.frequency.setValueAtTime(f,a.currentTime+q);l.frequency.linearRampToValueAtTime(f2,a.currentTime+q+d);g.gain.value=v;s.connect(l).connect(g).connect(saida);s.start(a.currentTime+q)}
const NOTA=[261.6,293.7,329.6,392,440,523.3],certo=()=>[783.99,1174.66].forEach((f,i)=>toca(f,i*.09,.2,.5)),errado=()=>{toca(196,0,.18,.3);toca(155.6,.13,.18,.45)};
let passoM=0,proxM=0;const BAIXO=[130.8,130.8,174.6,196],ARP=[0,2,4,5,4,2,3,2]; // acompanhamento leve, no ritmo da corrida
function musica(){const a=som&&ac;if(!a||a.state!=='running'||E.modo!=='corre')return;const p=lim(.235-E.vel*.0035,.14,.2)*(1-.18*E.embalo);if(proxM<a.currentTime)proxM=a.currentTime+.03;while(proxM<a.currentTime+.12){const q=proxM-a.currentTime,c=BAIXO[(passoM>>3)%4];if(passoM%4===0)toca(c,q,.07,.4);if(passoM%2)ruido(q,.018,6200,.03);if(!E.des||E.des.rel>12)toca(NOTA[ARP[passoM%8]]*(c===196?1.122:1)*(noAr()?2:1),q,noAr()?.04:.022,.22);if(E.serie>=3&&passoM%4===2)ruido(q,.05,1800,.05);passoM++;proxM+=p}}
function pintaSom(){$('som').setAttribute('aria-pressed',som)}$('som').onclick=()=>{som=!som;try{localStorage.setItem('som',som?'sim':'nao')}catch(e){}if(saida)saida.gain.value=+som;pintaSom();if(som)toca(NOTA[3]);if(E.modo==='corre')$('som').blur()};pintaSom();
/* ---------- cena ---------- */
const MUNDO=[null,{cor:0x1266e3,nome:'Vire'},{cor:0x0a7d55,nome:'Some'},{cor:0xcf2a20,nome:'Mensagem secreta'},{cor:0x6b4bd6,nome:'Detetive'}],PISTA=2.55,LARG=8.5,FIM=135;
let rd;try{rd=new T.WebGLRenderer({canvas:$('cena'),antialias:true,powerPreference:'high-performance'})}catch(e){}
if(!rd){$('inicio').hidden=true;$('sem3d').hidden=false;throw new Error('sem WebGL')}
rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;rd.toneMapping=T.NeutralToneMapping;rd.toneMappingExposure=1.08;
const cena=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.1,220),ceu=new T.Color(MUNDO[1].cor),chaoCor=new T.Color(MUNDO[1].cor);
cena.background=new T.Color();cena.fog=new T.Fog(0,52,FIM-12);
{const p=new T.PMREMGenerator(rd);cena.environment=p.fromScene(new RoomEnvironment(),.04).texture;cena.environmentIntensity=.42;p.dispose()}
const sol=new T.DirectionalLight(0xfff1dc,3.5);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-15,right:15,top:44,bottom:-14,near:1,far:70});sol.shadow.bias=-.0004;sol.shadow.normalBias=.035;sol.shadow.radius=3.5;sol.position.set(-15,19,5);sol.target.position.set(0,0,-1);cena.add(sol,sol.target,new T.HemisphereLight(0xffffff,0xbcc8de,.42));
const carrega=(u,rx,ry,srgb)=>{const t=new T.TextureLoader().load(u);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=rd.capabilities.getMaxAnisotropy();if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
const COMP=FIM+24,plano=(w,c,sx,sz)=>{const g=new T.PlaneGeometry(w,c,sx,sz);g.rotateX(-Math.PI/2);g.translate(0,0,-c/2+20);return g};
const mad=carrega(document.getElementById('madeira').src,1.4,COMP/7,true),madB=mad.clone();madB.colorSpace=T.NoColorSpace;
const pista=new T.Mesh(plano(LARG,COMP,2,110),zona(new T.MeshStandardMaterial({map:mad,bumpMap:madB,bumpScale:.7,roughness:.6})));pista.receiveShadow=true;cena.add(pista);
const borda=zona(new T.MeshStandardMaterial({color:0xe2b67c,roughness:.6,map:mad}));
for(const l of[-1,1]){const g=new T.BoxGeometry(.5,1,COMP,1,1,110);g.translate(l*(LARG/2+.22),-.25,-COMP/2+20);const m=new T.Mesh(g,borda);m.castShadow=m.receiveShadow=true;cena.add(m)}
// sulcos entre as três pistas e emendas de trilho de brinquedo
const sulco=zona(new T.MeshBasicMaterial({color:0x7a4a1c,transparent:true,opacity:.42}));for(const x of[-.5,.5]){const g=plano(.1,COMP,1,110);g.translate(x*PISTA,.012,0);cena.add(new T.Mesh(g,sulco))}
const EMENDA=9,emendas=new T.InstancedMesh(new T.PlaneGeometry(LARG,.09).rotateX(-Math.PI/2),sulco,18);emendas.frustumCulled=false;cena.add(emendas);const m4=new T.Matrix4();
// chão colorido com pontos braille em relevo
const pontos=tela(256,256,(g,w)=>{g.fillStyle='#777';g.fillRect(0,0,w,w);for(const[x,y,r]of[[64,64,26],[192,64,26],[64,192,26],[192,192,9]]){const q=g.createRadialGradient(x,y,1,x,y,r);q.addColorStop(0,'#fff');q.addColorStop(.6,'#ddd');q.addColorStop(1,'#777');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()}});pontos.colorSpace=T.NoColorSpace;pontos.wrapS=pontos.wrapT=T.RepeatWrapping;pontos.repeat.set(320/7,COMP/7);
const chaoM=zona(new T.MeshStandardMaterial({bumpMap:pontos,bumpScale:5,roughness:.55})),chao=new T.Mesh(plano(320,COMP,8,110),chaoM);chao.position.y=-.75;chao.receiveShadow=true;cena.add(chao);
// céu em degradê, mais claro no horizonte
const domo=new T.Mesh(new T.SphereGeometry(170,24,16),new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,fog:false,depthWrite:false,toneMapped:false}));domo.material.defines={RETO:''};domo.frustumCulled=false;domo.renderOrder=-1;cena.add(domo);const domoC=new T.Color;let domoU='';
function pintaCeu(){const u=chaoCor.getHexString();if(u===domoU)return;domoU=u;const g=domo.geometry,p=g.attributes.position,velho=g.attributes.color,a=velho?velho.array:new Float32Array(p.count*3);for(let i=0;i<p.count;i++){domoC.copy(cena.background).lerp(chaoCor,lim(p.getY(i)/85,0,1)*.9);domoC.toArray(a,i*3)}if(velho)velho.needsUpdate=true;else g.setAttribute('color',new T.BufferAttribute(a,3))}
const TRE=[],emTrecho=(s,f=0)=>TRE.find(t=>s>t.a-f&&s<t.b+f),enfeites=[];ENFEITES.concat(ENFEITES).forEach((f,i)=>{const o=f(),l=i%2?1:-1;o.traverse(m=>m.frustumCulled=false);cena.add(o);enfeites.push({o,l,s:-14+i*(COMP/28),k:o.scale.y});poe(enfeites[i])});
// perto do túnel os enfeites ficam do lado de fora; na ponte ficam lá embaixo, no vale
function poe(e){const t=emTrecho(e.s,5);e.t=!!t;e.o.position.set(e.l*(t&&t.tipo==='tunel'?sorte(16,24):sorte(7.6,17)),t&&t.tipo==='ponte'&&emTrecho(e.s,-6)?FUNDO:-.75,0);if(t&&t.tipo==='ponte'&&!emTrecho(e.s,-6))e.o.position.x=e.l*30;e.o.rotation.y=sorte(-.7,.7)}
/* ---------- túnel e ponte ---------- */
const TUN=tunel([...'vire'].map(seis)),PON=ponte(),LDR=ladeira();TUN.visible=PON.visible=LDR.visible=false;cena.add(TUN,PON,LDR);let folga=0,toco=0;
// o trecho nasce além da neblina e chega andando. Alternam, com um descanso entre um e outro
function novoTrecho(tipo,a=E.dist+142){const t={tipo,a,b:a+(tipo==='ladeira'?DESCE:TRECHO)};TRE.push(t);if(tipo!=='ladeira')E.ultimo=tipo;folga=sorte(70,130);if(tipo==='ponte')PON.userData.inteira();return t}
function trechos(dt){const s=E.dist,u=TRE[TRE.length-1];if(E.modo==='corre'&&(!u||u.b+folga<s+142))novoTrecho(E.ultimo?(E.ultimo==='tunel'?'ponte':'tunel'):um(['tunel','ponte']));if(TRE.length&&TRE[0].b<s-26)TRE.shift();
 for(const[tipo,o,z]of[['tunel',TUN,ZONA.uT.value],['ponte',PON,ZONA.uG.value]]){const t=TRE.find(t=>t.tipo===tipo);o.visible=!!t&&t.a-s<FIM+4;if(t){o.position.z=s-t.a;z.set(s-t.a,s-t.b)}else z.set(-1e6,-1e6)}
 {const t=TRE.find(t=>t.tipo==='ladeira'),u=LAD.value;LDR.visible=!!t&&t.a-s<FIM+4;if(t){LDR.position.z=s-t.a;u.set(s-t.a,s-t.b,QUEDA,0);u.w=altura(0);const S=LDR.userData.setas,c=domoC;for(let i=0;i<S.count;i++){const k=.5+.5*Math.sin(E.tempo*9-i*1.1);S.setColorAt(i,c.setRGB(1,.16+.5*k,.02+.04*k))}S.instanceColor.needsUpdate=true}else u.set(0,-1,0,0);
  const embalo=t&&E.modo==='corre'&&s>t.a+6&&s<t.b-4&&!(E.des&&!E.des.feito);if(embalo&&!t.foi){t.foi=1;ruido(0,.3,320,1.3,2600);[392,523.3,659.3,784].forEach((f,i)=>toca(f,i*.07,.1,.4))}E.embalo=chega(E.embalo,embalo?1:0,embalo?1.7:2.4,dt)}
 PON.userData.vale.color.copy(chaoCor).multiplyScalar(.62);const aqui=emTrecho(s),dentro=!!aqui&&aqui.tipo==='tunel'&&E.modo==='corre';if(eco)eco.gain.setTargetAtTime(dentro?.34:0,ac.currentTime,.12);
 if(aqui&&aqui.tipo==='ponte'&&E.modo==='corre'&&!E.ar&&!noAr()){const k=(s-aqui.a)/(PRANCHA*2)|0;if(k!==toco){toco=k;ruido(0,.07,k%2?420:520,.05)}}}
/* ---------- jogador ---------- */
const eu=new T.Group(),tampa=tampinha('azul','fina'),giro=new T.Group();const carro=bincarro(),CU=carro.userData;carro.position.y=-H/2;giro.add(tampa,carro);eu.add(giro);cena.add(eu);
const anel=new T.Mesh(new T.RingGeometry(.86,1,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));anel.position.y=.04;cena.add(anel);
const escudo=bolha(1.32),aviaoz=aviao();escudo.position.y=.5;escudo.visible=aviaoz.visible=false;aviaoz.scale.setScalar(.01);eu.add(escudo,aviaoz);
const longe=[0,1].map(i=>{const a=aviao();a.scale.setScalar(.9);a.castShadow=false;a.frustumCulled=false;cena.add(a);return a}); // aviõezinhos no céu
// rastro: uma fita que segue o caminho da tampinha; a cor mostra a sequência de acertos
const NR=26,rasG=new T.BufferGeometry(),rasP=new Float32Array(NR*6),rasC=new Float32Array(NR*8),HIST=Array.from({length:NR},()=>({x:0,y:0}));{const ix=[];for(let i=0;i<NR-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}rasG.setIndex(ix);rasG.setAttribute('position',new T.BufferAttribute(rasP,3));rasG.setAttribute('color',new T.BufferAttribute(rasC,4))}
const rastro=new T.Mesh(rasG,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}));rastro.frustumCulled=false;cena.add(rastro);let rasD=0,rasF=0;const RC=[0xffffff,0xffffff,0xffd75e,0xff9d3c,0xff6fae].map(c=>new T.Color(c));
function pintaRastro(){const s=E.dist,passoR=.34;let q=lim((s-rasD)/passoR|0,0,NR);if(s<rasD||s-rasD>20){rasD=s;HIST.forEach(h=>{h.x=E.x;h.y=E.y});q=0}while(q-->0){const h=HIST.pop();h.x=E.x;h.y=E.y;HIST.unshift(h);rasD+=passoR}const c=RC[noAr()?2:E.embalo>.3?3:Math.min(4,1+(E.serie/3|0))],fr=s-rasD;
 for(let i=0;i<NR;i++){const h=i?HIST[i-1]:E,t=i/(NR-1),w=.74*(1-t*.75),z=i?.25+fr+(i-1)*passoR:.1,a=rasF*(1-t)*.62,j=i*6,k=i*8;rasP[j]=h.x-w;rasP[j+3]=h.x+w;rasP[j+1]=rasP[j+4]=h.y+.07;rasP[j+2]=rasP[j+5]=z;for(const d of[k,k+4]){rasC[d]=c.r;rasC[d+1]=c.g;rasC[d+2]=c.b;rasC[d+3]=a}}rasG.attributes.position.needsUpdate=rasG.attributes.color.needsUpdate=true;rastro.visible=rasF>.02}
// riscos de vento
const NV=26,vento=new T.InstancedMesh(new T.BoxGeometry(.05,.05,5),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}),NV),VT=Array.from({length:NV},(_,i)=>({x:(i%2?1:-1)*sorte(4.8,12),y:sorte(.8,9),z:-sorte(0,70)}));vento.frustumCulled=false;cena.add(vento);
// moedas em conjunto
const NM=90,MOE=moedas(NM);cena.add(...MOE);
/* ---------- confete e poeira: discos e anéis em 3D ---------- */
const NP=150,partG=new T.CylinderGeometry(.16,.16,.05,14),part=new T.InstancedMesh(partG,new T.MeshStandardMaterial({roughness:.4}),NP),PT=Array.from({length:NP},()=>({t:0}));part.frustumCulled=false;part.castShadow=true;cena.add(part);let ip=0;const qt=new T.Quaternion,eul=new T.Euler,v3=new T.Vector3,esc=new T.Vector3,PALETA=[0x1266e3,0xf7b500,0xdf2a22,0x139a58,0xffffff].map(c=>new T.Color(c));
function solta(x,y,z,n,f=1,cor){if(calmo)n=n/4|0;for(let i=0;i<n;i++){const p=PT[ip],a=sorte(0,6.3);Object.assign(p,{x,y,z,vx:Math.cos(a)*sorte(1,6)*f,vy:sorte(3,10)*f,vz:Math.sin(a)*sorte(1,5)*f,a,r:sorte(-9,9),t:sorte(.7,1.25),e:sorte(.7,1.5)*(cor?.6:1)});part.setColorAt(ip,cor||um(PALETA));ip=(ip+1)%NP}part.instanceColor.needsUpdate=true}
/* ---------- estado ---------- */
const E={modo:'inicio',dist:0,vel:0,vidas:3,pontos:0,fichas:0,serie:0,palavras:0,certas:0,volta:0,lane:0,x:0,y:0,vy:0,ar:false,lado:1,giroT:1,imune:0,treme:0,mundo:1,itens:[],moedas:[],des:null,fila:[],pal:null,prox:0,limpo:0,erros:{},tempo:0,ritmo:1,morre:0,vx:0,giros:1,giroD:.62,ama:0,amaV:0,anelT:1,voo:null,ima:0,bolha:false,cad:0,cadT:0,tl:-9,la:0};
const noAr=()=>!!(E.voo&&E.voo.on);E.embalo=0;E.ultimo='';E.semLad=0;
let reco={pontos:0,viu:0,quem:'bincarro'};try{const r=JSON.parse(localStorage.getItem('corrida'))||{};reco={pontos:r.pontos|0,viu:r.viu|0,quem:r.q&&r.quem==='tampinha'?'tampinha':'bincarro'}}catch(e){}const guarda=()=>{try{localStorage.setItem('corrida',JSON.stringify({...reco,q:1}))}catch(e){}};
const some=o=>{o.traverse(m=>{if(m.userData.solta)m.userData.solta()});cena.remove(o)};
let bonus=0,resp=0;function limpa(){clearTimeout(bonus);clearTimeout(resp);$('alvo').className='';$('alvo').innerHTML='';const d0=E.dist;TRE.length=0;E.embalo=0;E.ultimo='';E.semLad=1;LAD.value.set(0,-1,0,0);enfeites.forEach(e=>{e.s-=d0;if(e.t)poe(e)});Object.assign(E,{dist:0,x:0,y:0,vy:0,lane:0,ar:false,pulo:0,lado:1,giroT:1,troca:0,pontosD:0,imune:0,treme:0,vx:0,giros:1,giroD:.62,ama:0,amaV:0,anelT:1,voo:null,ima:0,bolha:false,cad:0,cadT:0,tl:-9});aviaoz.scale.setScalar(.01);aviaoz.visible=false;poder();$('voa').innerHTML='';$('aviso').className=$('dica').className='';$('tempo').parentNode.className='';E.itens.forEach(i=>some(i.o));if(E.des)some(E.des.o);E.itens=[];E.moedas=[];E.des=null;PT.forEach(p=>p.t=0)}
// a corrida segue os mundos: duas palavras de cada um e recomeça mais rápido
function filaNova(){const f=[];for(const m of[1,2,3,4]){const a=mistura(FASES.filter(x=>x.mundo===m&&x.palavra.length<=4));f.push(a[0],a[1])}return f}
function comeca(){audio();limpa();Object.assign(E,{modo:'corre',dist:0,vel:13,vidas:3,pontos:0,fichas:0,serie:0,palavras:0,certas:0,volta:0,lane:0,x:0,y:0,vy:0,ar:false,lado:1,giroT:1,imune:0,treme:0,erros:{},tempo:0,ritmo:.2,morre:0,fila:filaNova(),pal:null});palavra();plantar(26);$('inicio').hidden=$('fim').hidden=true;document.body.classList.add('joga');hud();toca(392,0,.2,.4);toca(523.3,.1,.2,.4);toca(784,.2,.2,.7);if(reco.quem==='bincarro')setTimeout(buzina,450);if(!(reco.viu&1))dica(matchMedia('(pointer:coarse)').matches?'Deslize para os lados. Toque para pular.':'Setas mudam de pista. Espaço pula.',5)}
function palavra(){if(!E.fila.length){E.fila=filaNova();E.volta++}const f=E.fila.shift();E.pal={f,i:0,l:[...f.palavra],ok:[]};E.mundo=f.mundo;const p=(f.texto.match(/^Pista: (.*?)\. Faça/)||[])[1];aviso(MUNDO[f.mundo].nome,p?p[0].toUpperCase()+p.slice(1)+'.':['','Copie os pontos.','Some as fechadas.','','Uma tampinha está errada.'][f.mundo]);hud()}
/* ---------- pista: fileiras com sempre uma saída ---------- */
function poeObst(tipo,lane,s){const c=OBST[tipo],o=c.faz();o.traverse(m=>m.frustumCulled=false);if(!c.larga)o.position.x=lane*PISTA;cena.add(o);const i={o,c,lane,s,tipo,f:0};E.itens.push(i);return i}
function poeMoedas(lane,s,n,fy,fx,passoS=1.7){const g={n,p:0};for(let i=0;i<n;i++)E.moedas.push({x:(fx?fx(i/(n-1)):lane)*PISTA,s:s+i*passoS,y:fy?fy(i/n,i*passoS):.9,g})}
const salto=t=>.9+Math.sin(Math.PI*(t+.1))*1.9;
function plantar(de,semLadeira){const n=3+Math.min(3,E.palavras/2|0),gap=Math.max(12,E.vel*(1.12-Math.min(.22,E.palavras*.02)));let s=E.dist+de,livre=0;const dificil=E.palavras,rampaEm=Math.random()<.75?Math.random()*n|0:-1;
 // ladeira: só entre desafios e longe da vista, para o chão não mudar de repente. As fileiras continuam até chegar nela
 let lad=null;if(!semLadeira&&++E.semLad>=2&&(E.semLad>3||Math.random()<.6)){const u=TRE[TRE.length-1],a=Math.max(s+(n+1)*gap,E.dist+144,u?u.b+16:0);if(a<E.dist+215){lad=novoTrecho('ladeira',a);E.semLad=0}}
 for(let i=0;lad?s<lad.a-26:i<n;i++,s+=gap){const r=Math.random();
  if(i===rampaEm){ // rampa: sobe, passa por cima dos livros e pega as moedas no alto. As outras pistas ficam livres
   const l=um([-1,0,1]),v=E.vel;poeObst('rampa',l,s);poeObst(um(['livros','copo']),l,s+RAMPA.meio+v*.45);poeMoedas(l,s+RAMPA.meio+v*.1,7,(_,x)=>{const t=.1+x/v;return RAMPA.alto+16.5*t-18*t*t+.7},null,v*.11);s+=gap*.75;livre=l;continue}
  const pt=emTrecho(s,-5);if(pt&&pt.tipo==='ponte'&&r<.6){ // faltam dois palitos na ponte: tem que pular
   const k=Math.round((s-pt.a)/PRANCHA),sb=pt.a+k*PRANCHA;poeObst('buraco',0,sb);PON.userData.fura(k);poeMoedas(um([-1,0,1]),sb-3.4,5,salto)}
  else if(r<.24){poeObst('lapis',0,s);poeMoedas(um([-1,0,1]),s-3.4,5,salto)}
  else if(r<.55||dificil<1){const l=um([-1,0,1]);poeObst(um(['livros','copo','borracha']),l,s);const m=um([-1,0,1].filter(x=>x!==l));poeMoedas(m,s-3.4,5);livre=m}
  else if(r<.76||dificil<2){livre=lim(livre+um([-1,0,1]),-1,1);for(const l of[-1,0,1])if(l!==livre)poeObst(um(['livros','copo']),l,s);poeMoedas(livre,s-3.4,5)}
  else if(r<.9){ // a bolinha quica entre duas pistas vizinhas; a terceira fica livre
   const l=um([-1,1]),o=poeObst('papel',l,s);o.lane2=0;o.f=Math.random()*6;poeMoedas(-l,s-3.4,5);livre=-l}
  else{const l=um([-1,0,1]);poeObst('gude',l,s+40*7/(E.vel+7))/* começa a rolar a 40 e cruza com a tampinha em s, junto da borracha: a terceira pista fica livre */;poeObst('borracha',um([-1,0,1].filter(x=>x!==l)),s);s+=gap*.5/* a gude nasce além da fileira: a próxima vem depois dela */}}
 if(lad){ // na descida não há obstáculo: só moedas em curva
  poeMoedas(0,lad.a+10,30,null,t=>Math.sin(t*Math.PI*4),2.6);s=lad.b+E.vel*1.1;E.prox=s+4}
 if(Math.random()<.65)premiar(E.dist+de+4,(lad?lad.a-12:s-gap));E.prox=s+4}
// prêmio só onde há espaço: longe de qualquer obstáculo da mesma pista, fora do caminho da gude e sem cobrir moeda
function cabe(l,s){return!E.itens.some(o=>{const d=o.s-s;return o.c.larga?Math.abs(d)<4.5:(o.lane===l||o.lane2===l)&&(o.c.anda?d>-6&&d<24:Math.abs(d)<6.5)})&&!E.moedas.some(m=>Math.abs(m.x-l*PISTA)<1.3&&Math.abs(m.s-s)<1.5)}
function premiar(a,b){const q=[!E.ima&&!E.itens.some(o=>o.tipo==='ima')&&'ima',!E.bolha&&!E.itens.some(o=>o.tipo==='bolha')&&'bolha'].filter(Boolean);if(q.length)for(let i=0;i<40;i++){const l=um([-1,0,1]),s=sorte(a,b);if(cabe(l,s)){poeObst(um(q),l,s);return}}}
// palavra perfeita: um aviãozinho de papel leva a tampinha por cima da pista
function voar(){const v=E.vel,de=E.dist+v*.55,L=v*4.4,a=um([-1,1]);E.voo={de,ate:de+L};poeMoedas(0,de+v*.7,26,t=>5.1+Math.sin(t*9)*.25,t=>{const q=t*3,i=Math.min(2,q|0),P=[0,a,-a,0];return P[i]+(P[i+1]-P[i])*suave(lim((q-i)*1.7-.35,0,1))},(L-v*.8)/26);plantar(v*.55+L+v*1.5,true)}
function poder(){const p=$('poder');p.hidden=!!E.des;p.innerHTML=(E.ima>0?'<span>Ímã<i id="pima"></i></span>':'')+(E.bolha?'<span>Bolha</span>':'')}
function impulso(vy,giros,dur){E.ar=true;E.vy=vy;E.giroT=0;E.giros=giros;E.giroD=dur;E.amaV=3.4}
/* ---------- desafios ---------- */
const PILL=(g,w,h,cor,txt,c2='#fff')=>{g.fillStyle=cor;g.beginPath();g.roundRect(2,2,w-4,h-4,h/2);g.fill();g.fillStyle=c2;g.font=fonte(h*.72);g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h*.545)};
const css=c=>'#'+c.toString(16).padStart(6,'0');
function desafio(){const f=E.pal.f,l=E.pal.l[E.pal.i],m=f.mundo,errada=f.montada&&f.montada[E.pal.i]!==l;let tipo;if(m===4)tipo=errada?'muro':'porta';else tipo=(m===1?['porta','muro']:m===2?['fita','porta','muro']:['fita','muro','porta'])[(E.pal.i+E.palavras)%(m===1?2:3)];tipo==='porta'?porta(l,m):tipo==='fita'?fita(l,m):muro(l,m,errada?f.montada[E.pal.i]:null)}
const POSTE1=new T.CylinderGeometry(.16,.18,.9,14),POSTE=new T.CylinderGeometry(.13,.16,5.8,16);function porta(l,m){const base=m===1?[...'abcdefghij']:Object.keys(D.alfabeto),v=valor(l),out=mistura(base.filter(x=>x!==l)).sort((a,b)=>m===1?0:Math.abs(valor(a)-v)-Math.abs(valor(b)-v)).slice(0,m===1?2:5),op=mistura([l,...mistura(out).slice(0,2)]),o=new T.Group(),placas=[],letras=m===3;
 op.forEach((x,i)=>{const g=new T.Group(),q=malha(caixa(2.36,3.25,.3,.22),M.branco,0,4.15),mo=malha(caixa(2.52,3.41,.2,.26),new T.MeshStandardMaterial({color:MUNDO[m].cor,roughness:.4}),0,4.15,-.08);g.add(mo,q);
  if(letras){const t=letreiro(2.1,3,(c,w,h)=>{c.fillStyle='#14161b';c.font=fonte(h*.56);c.textAlign='center';c.textBaseline='middle';c.fillText(x.toUpperCase(),w/2,h*.33);seis(x).forEach((b,k)=>{c.beginPath();c.arc(w/2+((k/3|0)-.5)*h*.14,h*(.68+k%3*.115),b?h*.043:h*.013,0,7);c.fill()})});t.position.set(0,4.15,.17);g.add(t)}
  else{const c=celaFixa(seis(x),.45,1.02,1,i*5);c.position.set(0,4.15,.37);g.add(c)}
  g.position.x=(i-1)*PISTA;o.add(g);placas.push({g,mo:mo.material,l:x})});
 for(const x of[-1.5,-.5,.5,1.5])o.add(malha(POSTE,M.branco,x*PISTA,2.9,-.12));
 pronto({tipo:'porta',o,placas,l,m,rel:92,T:m===1?5.5:m===3?7.5:8.5,perto:8.4,fim:5});}
const mostra=d=>d&&d.tipo==='muro'&&d.feito==='errado'&&d.sai<1.5; // o tempo acabou: tudo para e a muralha mostra a resposta
function muro(l,m,erradaL){const o=new T.Group(),w=6.9,h=10.2,cor=MUNDO[m].cor;o.add(malha(caixa(w+.4,h+.4,.4,.7,4),new T.MeshStandardMaterial({color:cor,roughness:.4}),0,h/2,-.15),malha(caixa(w,h,.5,.6,4),M.branco,0,h/2));
 const b=erradaL?seis(erradaL):[0,0,0,0,0,0],c=cela(b,1.12,3.05,2.62,'media',E.pal.i);c.position.set(0,h/2-.02,.78);o.add(c);
 VAL.forEach((v,k)=>{const t=letreiro(.9,.6,(g,a,e)=>{g.fillStyle='#14161b';g.font=fonte(e*.86,700);g.textAlign='center';g.textBaseline='middle';g.fillText(v,a/2,e*.54)},96);t.position.set(((k/3|0)-.5)*3.05+((k/3|0)?1.38:-1.38)*1.02,h/2+(1-k%3)*2.62+.95,.27);o.add(t)});
 const alvo=letreiro(2.6,1.35,(g,a,e)=>PILL(g,a,e,css(cor),m===1?l.toUpperCase():valor(l)));alvo.position.set(0,h-.05,.42);const tot=letreiro(3,.95,()=>{});tot.position.set(0,.62,.27);o.add(alvo,tot);
 const d={tipo:'muro',o,c,cy:h/2-.02,b,l,m,tot,erradaL,alvoB:seis(l),rel:92,T:erradaL?14:m===1?14:17,perto:9.5,fim:5.5,anim:[0,0,0,0,0,0].map((_,k)=>({t:1,de:0,b:b[k]}))};pintaTot(d);pronto(d)}
// escrever o número em 0 e 1: seis tampinhas em linha. No mundo Some a conta vem aberta (8 + 4 + 1), depois só o número
const conta=l=>VAL.filter((_,k)=>bit(l,k)).reverse().join(' + '),bin=l=>seis(l).reverse().join('');
function fita(l,m){const o=new T.Group(),w=7.3,h=5.2,cor=MUNDO[m].cor,b=[0,0,0,0,0,0],c=linha(b,.53,1.13,'media',E.pal.i),txt=m===2?conta(l):''+valor(l);o.add(malha(caixa(w+.35,h+.35,.4,.7,4),new T.MeshStandardMaterial({color:cor,roughness:.4}),0,h/2+.4,-.15),malha(caixa(w,h,.5,.6,4),M.branco,0,h/2+.4));
 for(const x of[-2.6,2.6])o.add(malha(POSTE1,M.branco,x,.3,-.1));c.position.set(0,2.75,.62);o.add(c);
 VAL.forEach((v,k)=>{const t=letreiro(1.1,.62,(g,a,e)=>{g.fillStyle='#14161b';g.font=fonte(e*.92,700);g.textAlign='center';g.textBaseline='middle';g.fillText(v,a/2,e*.54)},96);t.position.set((2.5-k)*1.13,3.85,.27);o.add(t)});
 const L=Math.min(6.6,1.9+txt.length*.36),alvo=letreiro(L,1.3,(g,a,e)=>{PILL(g,a,e,css(cor),'');g.fillStyle='#fff';let f=e*.7;g.font=fonte(f);const q=g.measureText(txt).width;if(q>a*.86)g.font=fonte(f*a*.86/q);g.textAlign='center';g.textBaseline='middle';g.fillText(txt,a/2,e*.545)});alvo.position.set(0,h+.35,.42);const tot=letreiro(3,.95,()=>{});tot.position.set(0,1.15,.27);o.add(alvo,tot);
 const d={tipo:'muro',fita:true,o,c,cy:2.75,b,l,m,tot,erradaL:null,alvoB:seis(l),rel:92,T:18,perto:9.5,fim:5.5,anim:b.map(()=>({t:1,de:0,b:0}))};pintaTot(d);pronto(d)}
function pintaTot(d){const s=soma(d.b),v=valor(d.l);if(d.m===1)return;d.tot.userData.redesenha((g,w,h)=>{g.fillStyle=s===v?'#0a7d55':'#59606b';g.font=fonte(h*.8);g.textAlign='center';g.textBaseline='middle';g.fillText('= '+s,w/2,h*.55)})}
function pronto(d){d.t0=d.T=d.T*Math.max(.62,1-E.volta*.14-E.palavras*.012);d.o.traverse(m=>m.frustumCulled=false);cena.add(d.o);E.des=d;$('poder').hidden=true;const n=valor(d.l),L=d.l.toUpperCase();
 $('alvo').className='';$('alvo').innerHTML=d.tipo==='porta'?(d.m===1?`Ache o <b>${L}</b>${mini(d.l)}`:d.m===3?`<b>${n}</b> é qual letra?`:`Qual soma dá <b>${n}</b>?`):d.fita?`<b class="conta">${d.m===2?conta(d.l):n}</b> em binário`:(d.m===1?`Monte o <b>${L}</b>${mini(d.l)}`:d.erradaL?`Conserte. Tem que dar <b>${n}</b>`:`Faça a soma dar <b>${n}</b>`);$('vivo').textContent=$('alvo').textContent;const v1=d.tipo==='porta'?2:d.fita?32:4;if(!(reco.viu&v1)){reco.viu|=v1;guarda();dica(d.tipo==='porta'?'Vá para a placa certa e pule.':d.fita?'Vire para 1 os valores que entram na soma.':'Toque nas tampinhas para virar.',5)}}
function tempoBonus(d){return Math.round(100*lim(d.T/d.t0,0,1))}
function ponto(n,x=0,y=3,z=0,c){E.pontos+=n;const e=document.createElement('b');e.className='mais';e.textContent='+'+n;v3.set(x,y+altura(z),z).project(cam);e.style.left=lim((v3.x*.5+.5)*100,12,88)+'%';e.style.top=lim((-v3.y*.5+.5)*100,18,80)+'%';if(c)e.style.color=c;$('voa').append(e);setTimeout(()=>e.remove(),900)}
function acertou(d){d.feito='certo';d.sai=0;E.certas++;E.serie++;const n=(100+tempoBonus(d))*Math.min(4,1+(E.serie/3|0));certo();navigator.vibrate&&navigator.vibrate([20,40,30]);[...AL[d.l]].forEach((k,q)=>toca(NOTA[k-1],.25+q*.06,.12,.5));ponto(n,0,4,-d.rel);E.pal.ok.push(1);seguinte(d);if(d.fita&&!E.troca)aviso(bin(d.l),`${valor(d.l)} é a letra ${d.l.toUpperCase()}`)}
function errou(d){d.feito='errado';d.sai=0;E.erros[d.l]=1;E.pal.ok.push(0);perde();if(E.modo==='corre')seguinte(d);const t=d.fita?`<b>${valor(d.l)}</b> em binário é <b>${bin(d.l)}</b>`:`<b>${valor(d.l)}</b> é <b>${d.l.toUpperCase()}</b>${mini(d.l)}`,a=$('alvo');a.innerHTML=t;a.className='erro';$('vivo').textContent=a.textContent;$('dica').className='';clearTimeout(resp);resp=setTimeout(()=>{if(a.className){a.innerHTML='';a.className=''}},3200)}
function seguinte(d){$('alvo').innerHTML='';E.pal.i++;hud();if(E.pal.i>=E.pal.l.length){const p=E.pal,tudo=p.ok.every(Boolean);E.palavras++;const n=tudo?500:200,cura=tudo&&E.vidas<3;if(cura)E.vidas++;bonus=setTimeout(()=>{if(E.modo!=='corre'&&E.modo!=='pausa')return;ponto(n,0,5,-6,'#ffd75e');aviso(p.f.palavra.toUpperCase()+'!',cura?'Palavra completa. Mais uma vida!':tudo?'Palavra completa':'Palavra revelada');hud();p.l.forEach((l,i)=>[...AL[l]].forEach((k,q)=>toca(NOTA[k-1]*(tudo?2:1),i*.17+q*.03,.08,.4)));solta(E.x,2,-3,40)},500);E.vel=Math.min(25,E.vel+1.1);E.troca=1.9;if(tudo){voar();return}}plantar(E.vel*1.7+10)}
function perde(){E.vidas--;E.serie=0;E.imune=E.des&&E.des.tipo==='muro'&&E.des.feito?3.4:1.7;E.treme=calmo?0:.5;errado();ruido(0,.5,300,.16,90);navigator.vibrate&&navigator.vibrate(120);solta(E.x,E.y+.6,-.5,12,.7,PALETA[4]);hud();$('golpe').animate([{opacity:.55},{opacity:0}],450);if(E.vidas<=0){E.modo='caiu';E.morre=0}}
const ESC=[523.3,587.3,659.3,784,880,1046.5,1174.7,1318.5,1568,1760]; // moedas seguidas sobem a escala
function pega(o){if(o.tipo==='ima')E.ima=9;else E.bolha=true;poder();[659.3,880,1318.5].forEach((f,i)=>toca(f,i*.06,.13,.35));solta(E.x,E.y+1.2,0,14,.6);const b=o.tipo==='ima'?8:16;if(!(reco.viu&b)){reco.viu|=b;guarda();dica(o.tipo==='ima'?'O ímã puxa as moedas.':'A bolha aguenta uma batida.',3.5)}}
function estoura(){E.bolha=false;E.imune=1;poder();toca(1046.5,0,.12,.1);ruido(0,.4,2600,.12,700);solta(E.x,E.y+.6,0,22,.8,PALETA[4]);E.treme=calmo?0:.2}
/* ---------- comandos ---------- */
const lado=d=>{if(E.modo!=='corre'||noMuro())return;const n=lim(E.lane+d,-1,1);if(n===E.lane)return;E.la=E.lane;E.tl=E.tempo;E.lane=n;ruido(0,.12,900,.12,2400);if(E.des&&E.des.tipo==='porta'&&E.des.rel<14)toca(NOTA[2+n*2],0,.1,.2)};
const pula=()=>{if(E.modo!=='corre'||noMuro()||noAr())return;if(E.des&&E.des.tipo==='porta'&&E.des.seg){E.des.solto=true}if(E.ar){E.pulo=.12;return}impulso(12.6,1,.62);ruido(0,.16,700,.2,1900);toca(330,0,.07,.2)};
const desce=()=>{if(E.modo!=='corre'||!E.ar||noAr())return;E.vy=Math.min(E.vy,-27);E.pulo=0;ruido(0,.14,1600,.14,500)}; // cai rápido
const noMuro=()=>E.des&&E.des.tipo==='muro'&&!E.des.feito&&E.des.rel<26;
function vira(k){const d=E.des;if(E.modo!=='corre'||!noMuro()||d.rel>19)return;d.b[k]^=1;d.anim[k]={t:0,b:d.b[k]};ruido(0,.12,3400);ruido(.2,.35,d.b[k]?1500:2300);toca(d.b[k]?NOTA[k]:NOTA[k]/2,.2,d.b[k]?.12:.06,.3);navigator.vibrate&&navigator.vibrate(10);pintaTot(d);if(d.b.every((v,i)=>v===d.alvoB[i])){d.abre=.42}else d.abre=0}
const dedo=new T.Vector2,ponta=o=>{o.getWorldPosition(v3);v3.y+=altura(v3.z);v3.applyMatrix4(cam.matrixWorldInverse);const dz=Math.max(0,-v3.z-INI);v3.y-=dz*dz*CURVA;const z=v3.z;v3.applyMatrix4(cam.projectionMatrix);return[(v3.x*.5+.5)*innerWidth,(-v3.y*.5+.5)*innerHeight,z]};
function qualTampa(x,y){const d=E.des;let m=null,q=1e9;d.c.userData.tampas.forEach((o,k)=>{const[a,b]=ponta(o),r=Math.hypot(a-x,b-y);if(r<q){q=r;m=k}});const[a]=ponta(d.c.userData.tampas[0]),[c]=ponta(d.c.userData.tampas[d.fita?1:3]);return q<Math.abs(c-a)*(d.fita?1:.56)?m:null}
let ini=null;const cv=$('cena');cv.addEventListener('pointerdown',e=>{if(E.modo!=='corre')return;if(noMuro()){const k=qualTampa(e.clientX,e.clientY);if(k!==null)vira(k);return}ini={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),foi:false};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!ini||ini.foi||ini.id!==e.pointerId)return;const dx=e.clientX-ini.x,dy=e.clientY-ini.y;if(Math.abs(dx)>26&&Math.abs(dx)>Math.abs(dy)){lado(Math.sign(dx));ini.x=e.clientX;ini.y=e.clientY;ini.mexeu=true;if(e.pointerType==='mouse')ini.foi=true}else if(dy<-28&&!ini.subiu){pula();ini.x=e.clientX;ini.y=e.clientY;ini.subiu=ini.mexeu=true}else if(dy>28&&E.ar){desce();ini.x=e.clientX;ini.y=e.clientY;ini.mexeu=true;ini.subiu=false}});
cv.addEventListener('pointerup',e=>{if(!ini||ini.id!==e.pointerId)return;if(!ini.foi&&!ini.mexeu&&performance.now()-ini.t<350)pula();ini=null});cv.addEventListener('pointercancel',()=>ini=null);cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.key.toLowerCase();if(t==='escape'||t==='p'){if(E.modo==='corre')pausa();else if(E.modo==='pausa')volta();return}if(e.repeat||E.modo!=='corre')return;if(noMuro()){const k=E.des.fita?('123456'.includes(t)?6-t:'lkjfds'.indexOf(t)):'fdsjkl'.indexOf(t);if(k>=0&&t.length===1){e.preventDefault();vira(k)}return}if(t==='arrowleft'||t==='a')lado(-1);else if(t==='arrowright'||t==='d')lado(1);else if(t===' '||t==='arrowup'||t==='w'){e.preventDefault();pula()}else if(t==='arrowdown'||t==='s'){e.preventDefault();desce()}});
function pausa(){if(E.modo!=='corre')return;E.modo='pausa';$('pausa').hidden=false;$('bvolta').focus()}function volta(){E.modo='corre';E.ritmo=0;$('pausa').hidden=true;audio()}
$('bpausa').onclick=pausa;$('bvolta').onclick=volta;$('bjoga').onclick=$('bnovo').onclick=comeca;$('bsai').onclick=$('binicio').onclick=()=>{limpa();E.modo='inicio';E.mundo=1;document.body.classList.remove('joga');$('fim').hidden=$('pausa').hidden=true;$('inicio').hidden=false;recorde();$('alvo').innerHTML='';$('bjoga').focus()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pausa()});
/* ---------- textos na tela ---------- */
function hud(){pv=E.pontos;$('pontos').textContent=E.pontos.toLocaleString('pt-BR');$('vidas').innerHTML=[0,1,2].map(i=>`<i class="${i<E.vidas?'':'foi'}"></i>`).join('');$('vidas').setAttribute('aria-label',`${E.vidas} vidas`);if(!E.pal)return;const m=E.mundo;$('pal').innerHTML=E.pal.l.map((l,i)=>i<E.pal.i?`<b class="${E.pal.ok[i]?'':'nao'}">${l.toUpperCase()}</b>`:`<span class="${i===E.pal.i?'vez':''}">${m===1?l.toUpperCase():m===4?E.pal.f.montada[i].toUpperCase():valor(l)}</span>`).join('');const x=Math.min(4,1+(E.serie/3|0));$('serie').textContent=x>1?`x${x}`:''}
let ta=0,td=0;function aviso(t,s){$('aviso').innerHTML=`<b></b><span></span>`;$('aviso').children[0].textContent=t;$('aviso').children[1].textContent=s||'';$('aviso').className='vem';clearTimeout(ta);ta=setTimeout(()=>$('aviso').className='',s&&s.length>30?3600:2300)}
function dica(h,s){$('dica').innerHTML=h;$('dica').className='vem';clearTimeout(td);td=setTimeout(()=>$('dica').className='',s*1000)}
const recorde=()=>{$('rec').textContent=reco.pontos?`Seu recorde: ${reco.pontos.toLocaleString('pt-BR')}`:''};
function fim(){E.modo='fim';document.body.classList.remove('joga');const antes=reco.pontos,novo=E.pontos>antes;reco={pontos:Math.max(reco.pontos,E.pontos),viu:reco.viu|1,quem:reco.quem};guarda();$('ftit').textContent=novo&&antes?'Novo recorde!':'Boa corrida!';$('fpon').textContent=E.pontos.toLocaleString('pt-BR');$('fres').innerHTML=`<div><b>${E.palavras}</b>${E.palavras===1?'palavra':'palavras'}</div><div><b>${E.certas}</b>${E.certas===1?'acerto':'acertos'}</div><div><b>${Math.round(E.dist)}</b>metros</div>`;const er=Object.keys(E.erros).slice(0,4);$('ftre').innerHTML=er.length?`<p>Para treinar</p><div>${er.map(l=>`<span>${mini(l)}<b>${l.toUpperCase()}</b>${valor(l)}</span>`).join('')}</div>`:'';$('fim').hidden=false;$('alvo').innerHTML='';$('bnovo').focus();if(novo&&antes)[523.3,659.3,784,1046.5].forEach((f,i)=>toca(f,.1+i*.13,.18,.7))}
// Bincarro: rodas giram, as da frente viram, o carro empina no pulo e dá a volta na rampa; o piloto vira 1 ou 0
let fumo=0;function dirige(dt,v,gt){const t=E.giroT;for(const r of CU.rodas)r.rotation.x-=v*dt/.5;for(const e of CU.eixos)e.rotation.y=chega(e.rotation.y,lim(-E.vx*.035,-.5,.5),14,dt);carro.rotation.x=t>=1?0:E.giros>1?(calmo?0:gt*Math.PI*2):calmo?0:Math.sin(t*Math.PI*2)*.3;const y=H/2;carro.position.set(0,-y*Math.cos(carro.rotation.x),-y*Math.sin(carro.rotation.x));
 CU.piloto.rotation.x=tampa.rotation.x;CU.banco.position.y=1.42+(t<1&&!calmo?Math.sin(t*Math.PI)*.75:0)+(E.modo==='corre'&&!calmo?Math.sin(E.tempo*31)*.018:0);
 if(E.modo==='corre'&&!E.ar&&!calmo&&(fumo-=dt)<0){fumo=.13;solta(E.x+sorte(-.3,.3),.35,1.6,1,.28,PALETA[4])}}
const buzina=()=>{for(const q of[0,.17])for(const f of[440,554.4])toca(f,q,.13,.16)};
function escolhe(q){reco.quem=q;guarda();mostraQuem();if(q==='bincarro')buzina();else toca(NOTA[3],0,.15,.4)}
function mostraQuem(){for(const b of document.querySelectorAll('#quem button'))b.setAttribute('aria-pressed',b.dataset.q===reco.quem)}for(const b of document.querySelectorAll('#quem button'))b.onclick=()=>escolhe(b.dataset.q);mostraQuem();
/* ---------- um passo do mundo ---------- */
let fov0=60,fovX=0,camP=new T.Vector3(0,6,10),camA=new T.Vector3(0,1,-6);
function passo(dt){E.tempo+=dt;const corre=E.modo==='corre';
 const d=E.des,muro=noMuro();let v=0;
 if(corre){v=E.vel;if(d&&!d.feito&&d.rel<24)v*=muro?.45:.7;if(mostra(d))v=0;E.ritmo=chega(E.ritmo,v/E.vel,4,dt);v=E.vel*E.ritmo*(1+.6*E.embalo);E.dist+=v*dt;E.pontosD=(E.pontosD||0)+v*dt;if(E.pontosD>=1){const n=E.pontosD|0;E.pontosD-=n;E.pontos+=n}}
 else if(E.modo==='inicio'){v=5;E.dist+=v*dt}
 // jogador
 {const w=33,al=E.lane*PISTA,j=E.x-al,k=E.vx+w*j,e=Math.exp(-w*dt);E.x=al+(j+k*dt)*e;E.vx=(E.vx-w*k*dt)*e}
 const vo=E.voo;if(vo&&corre){if(!vo.on&&E.dist>=vo.de){vo.on=true;E.ar=false;E.pulo=0;E.giros=2;E.giroD=.8;E.giroT=0;ruido(0,.25,500,.5,2600);[523.3,659.3,784].forEach((f,i)=>toca(f,i*.08,.12,.4))}if(vo.on){E.y=chega(E.y,4.3+Math.sin(E.tempo*2.6)*.22,3.6,dt);if(E.dist>=vo.ate){E.voo=null;E.ar=true;E.vy=3;E.giros=1;E.giroD=.7;E.giroT=0}}}
 if(E.ar){E.vy-=36*(1-.3*E.embalo)*dt;E.y+=E.vy*dt;if(E.y<=0){const vq=E.vy;E.y=0;E.ar=false;E.vy=0;ruido(0,.3,E.lado?1500:2200);const q=lim(-vq/20,.5,1.4);E.amaV=-7*q;E.anelT=0;E.anelF=q;solta(E.x,.1,.4,5*q|0,.35,PALETA[4]);if(E.pulo>0){E.pulo=0;pula()}}}if(E.pulo>0)E.pulo-=dt;
 if(E.giroT<1){E.giroT=Math.min(1,E.giroT+dt/E.giroD);if(E.giroT===1&&E.giros&1)E.lado^=1}
 const gt=calmo?(E.giroT<.5?0:1):suave(E.giroT);tampa.rotation.x=-(E.lado?0:Math.PI)-(E.giroT<1?gt*Math.PI*E.giros:0);
 E.amaV+=(-E.ama*420-E.amaV*22)*dt;E.ama=calmo?0:lim(E.ama+E.amaV*dt,-.34,.34);giro.scale.set(1-E.ama*.5,1+E.ama,1-E.ama*.5);const dx=E.vx*.075,bc=reco.quem==='bincarro';tampa.visible=!bc;carro.visible=bc;if(bc)dirige(dt,v,gt);E.vira=chega(E.vira||0,bc&&E.modo==='inicio'?1:0,E.modo==='inicio'?9:6,dt);giro.rotation.z=-dx*(bc?.07:.2);giro.rotation.y=E.vira*2.55-dx*(bc?.3:.14)+(corre?Math.sin(E.tempo*9)*.012:Math.sin(E.tempo*.9)*.5);giro.position.y=H/2*(1+E.ama)+.02+(corre&&!E.ar?Math.abs(Math.sin(E.tempo*22))*.02:0);eu.position.set(E.x,E.y,0);if(E.imune>0)E.imune-=dt;giro.visible=!(E.imune>0&&corre)||Math.sin(E.tempo*32)>-.35;
 if(E.modo==='caiu'){E.morre+=dt;const m=E.morre;eu.position.set(E.x+m*2.5,Math.max(0,5*m*1.6-9*m*m),m*2);giro.rotation.z=-m*7;giro.position.y=H/2+.3;giro.visible=true;if(m>1.25)fim()}
 escudo.visible=E.bolha;if(E.bolha){const p=1+Math.sin(E.tempo*5)*.025;const k=reco.quem==='bincarro'?1.3:1;escudo.scale.set(p*k,(2-p)*k,p*k);escudo.position.y=k>1?.8:.5}{const al=noAr()?1:.01,q=chega(aviaoz.scale.x,al,noAr()?7:12,dt);aviaoz.scale.setScalar(q);aviaoz.visible=q>.03;aviaoz.rotation.z=giro.rotation.z*2.2;aviaoz.rotation.x=lim((4.3-E.y)*.09,-.1,.4)+Math.sin(E.tempo*2.6+1.2)*.05}
 if(E.anelT<1){E.anelT=Math.min(1,E.anelT+dt/.38);const t=E.anelT;anel.position.set(E.x,.04,(anel.position.z||0));anel.position.z=t===0?0:anel.position.z+v*dt;anel.scale.setScalar(1+t*1.7*E.anelF);anel.material.opacity=(1-t)*.55}else{anel.material.opacity=0;anel.position.z=0}anel.visible=E.anelT<1;
 if(E.ima>0&&corre&&!E.des){E.ima-=dt;if(E.ima<=0){E.ima=0;poder()}else{const b=$('pima');if(b)b.style.transform=`scaleX(${(E.ima/9).toFixed(3)})`}}
 rasF=chega(rasF,corre&&!calmo&&!(d&&!d.feito&&d.rel<24)?(noAr()||E.serie>=3||E.embalo>.3?1:.38):0,5,dt);pintaRastro();
 {const f=calmo||!corre||d&&!d.feito&&d.rel<40?0:noAr()?.5:Math.max(E.embalo*.6,lim((E.vel-16)/9,0,1)*.28),m=vento.material;m.opacity=chega(m.opacity,f,4,dt);vento.visible=m.opacity>.01;if(vento.visible){VT.forEach((p,i)=>{p.z+=v*1.9*dt;if(p.z>12)p.z-=82;m4.makeTranslation(p.x,p.y,p.z);vento.setMatrixAt(i,m4)});vento.instanceMatrix.needsUpdate=true}}
 longe.forEach((a,i)=>{const t=E.tempo*(.22+i*.07)+i*3;a.position.set(Math.sin(t)*17,15+i*3+Math.sin(t*2.3)*1.2,-44-i*14);a.rotation.set(0,-Math.cos(t)*1.1,-Math.cos(t)*.5)});
 // pista andando
 const s=E.dist;mad.offset.y=madB.offset.y=(s/7)%1;pontos.offset.y=(s/7)%1;for(let i=0;i<18;i++){m4.makeTranslation(0,.014,14-i*EMENDA+s%EMENDA);emendas.setMatrixAt(i,m4)}emendas.instanceMatrix.needsUpdate=true;
 trechos(dt);for(const e of enfeites){const z=s-e.s;if(z>20){e.s+=COMP;poe(e)}e.o.position.z=s-e.s;if(!calmo)e.o.scale.y=e.k*(1+.045*Math.max(0,Math.sin(E.tempo*8.4+e.s)))}
 // obstáculos
 let naRampa=false;const voando=noAr();
 for(let i=E.itens.length-1;i>=0;i--){const o=E.itens[i],c=o.c;if(c.anda&&corre&&o.s-s<40){o.s-=c.anda*dt;o.o.userData.rola.rotation.x+=c.anda*dt/.8+v*dt*.3}const r=o.s-s;o.o.position.z=-r;o.o.visible=r<FIM;
  if(c.quica&&!o.voa){const t=E.tempo*3.1+o.f,k=Math.sin(t*.5);o.px=o.lane*PISTA*(.5+.5*k);o.py=.75+Math.abs(Math.cos(t))*2;o.o.position.x=o.px;o.o.position.y=o.py;o.o.rotation.set(t,0,t*.8)}
  if(o.voa){o.voa+=dt;o.o.position.y+=(9-o.voa*22)*dt;o.o.position.x+=o.vx*dt;o.o.rotation.z+=6*dt;o.o.rotation.x+=4*dt}
  if(c.cai&&corre&&!(reco.viu&64)&&r<E.vel*1.6){reco.viu|=64;guarda();dica('Faltam palitos na ponte. Pule!',2.5)}
  const alvoX=c.quica?o.px:o.lane*PISTA,junto=Math.abs(E.x-alvoX)<1.45;
  if(c.pega){o.o.position.y=1.15+Math.sin(E.tempo*4)*.14;o.o.rotation.y=E.tempo*2.4;if(corre&&!voando&&junto&&Math.abs(r)<1.3&&E.y<2){pega(o);some(o.o);E.itens.splice(i,1);continue}}
  else if(c.rampa){if(corre&&!voando&&junto&&Math.abs(r)<=RAMPA.meio){const h=(RAMPA.meio-r)/(RAMPA.meio*2)*RAMPA.alto;if(!E.ar||E.vy<=0&&E.y<=h+.15){E.ar=false;E.y=h;naRampa=o.on=true}}else if(o.on&&corre&&junto&&!E.ar&&r<-RAMPA.meio){o.on=false;E.y=RAMPA.alto;impulso(16.5,3,.92);ruido(0,.25,600,.3,2400);[392,523.3,659.3].forEach((f,i)=>toca(f,i*.05,.1,.3))}}
  else if(corre&&!voando&&!o.voa&&E.imune<=0&&r<c.meio+.6&&r>-c.meio*.5-.2&&E.y<c.alt&&(c.larga||junto)&&(!c.quica||E.y+H>o.py-.7&&E.y<o.py+.7)){o.voa=.01;o.vx=(Math.sign(alvoX-E.x)||um([-1,1]))*5;if(E.bolha)estoura();else perde();if(c.cai&&E.modo==='corre')impulso(10.5,1,.6)}
  else if(corre&&!voando&&!o.voa&&!o.triz&&!c.larga&&r<-c.meio*.5-.2){o.triz=1;if(E.tempo-E.tl<.3&&E.la===o.lane&&E.lane!==o.lane&&E.y<1){ponto(25,E.x,2.4,0);toca(1318.5,0,.08,.16)}}
  if(r<-16){some(o.o);E.itens.splice(i,1)}}
 if(!E.ar&&E.y>0&&!naRampa&&!noAr()){E.ar=true;E.vy=Math.min(E.vy,0)}
 if(E.cadT>0){E.cadT-=dt;if(E.cadT<=0)E.cad=0}let nm=0;const puxa=E.ima>0||voando;
 for(let i=E.moedas.length-1;i>=0;i--){const o=E.moedas[i];let r=o.s-s;if(puxa&&corre&&(o.vem||r<(voando?5:15)&&r>-2&&(!voando||Math.abs(o.x-E.x)<1.9))){o.vem=(o.vem||0)+dt;const k=6+o.vem*40;o.x=chega(o.x,E.x,k,dt);o.y=chega(o.y,E.y+.7,k,dt);o.s=chega(o.s,s+v*dt,k,dt);r=o.s-s}
  if(corre&&Math.abs(r)<1.1&&Math.abs(E.x-o.x)<1.1&&Math.abs(E.y+.6-o.y)<1.15){E.fichas++;E.pontos+=10;toca(ESC[Math.min(ESC.length-1,E.cad)],0,.06,.18);E.cad++;E.cadT=.75;solta(o.x,o.y,-r,2,.4,PALETA[1]);if(++o.g.p===o.g.n){ponto(o.g.n*5,E.x,E.y+2.4,0,'#ffd75e');toca(1568,.06,.09,.4)}E.moedas.splice(i,1);continue}
  if(r<-12){E.moedas.splice(i,1);continue}
  if(r<90&&nm<NM){eul.set(Math.PI/2,E.tempo*4+o.s*.5,0,'YXZ');qt.setFromEuler(eul);m4.compose(v3.set(o.x,o.y,-r),qt,esc.setScalar(.42));for(const q of MOE)q.setMatrixAt(nm,m4);nm++}}
 eul.order='XYZ';for(const q of MOE){q.count=nm;q.instanceMatrix.needsUpdate=true}
 // desafio
 if(corre){if(!d&&s>E.prox-6&&!(E.troca>0))desafio();if(E.troca>0){E.troca-=dt;if(E.troca<=0)palavra()}}
 if(d){if(!d.feito){const perto=d.perto;if(corre){if(d.rel>perto)d.rel=Math.max(perto,d.rel-Math.max(v,26)*dt);else if(d.T>0&&!d.solto){d.seg=true;d.T-=dt;d.rel=d.fim+(perto-d.fim)*lim(d.T/d.t0,0,1)}else d.rel-=(d.solto?20:v)*dt}
   if(d.tipo==='porta'){const at=E.lane+1;d.placas.forEach((p,i)=>{p.g.scale.setScalar(chega(p.g.scale.x,i===at?1.07:.97,12,dt));p.g.position.z=chega(p.g.position.z,i===at?.35:0,12,dt)});if(d.rel<=.2){const p=d.placas[at];d.esc=at;p.l===d.l?acertou(d):errou(d)}}
   else{if(d.abre>0){d.abre-=dt;if(d.abre<=0){acertou(d);solta(0,5,-d.rel+1,60)}}else if(d.T<=0)errou(d)}
   const q=lim(d.T/d.t0,0,1);$('tempo').style.transform=`scaleX(${d.seg?q:1})`;$('tempo').parentNode.className=d.seg?(q<.3?'on fim':'on'):''}
  else{$('tempo').parentNode.className='';d.sai+=dt;d.rel-=v*dt;
   if(d.tipo==='porta'){d.placas.forEach((p,i)=>{const ok=p.l===d.l;if(ok){p.mo.color.lerp(M.verdeCerto.color,.2);if(d.feito==='certo'&&!d.fez){d.fez=1;solta(p.g.position.x,4.2,-d.rel,40)}}else{p.mo.color.lerp(M.cinza.color,.2);p.g.rotation.x=Math.min(1.5,d.sai*2.4);p.g.position.y=-d.sai*d.sai*7}})}
   else if(d.feito==='certo'){d.c.userData.tampas.forEach((o,k)=>{o.position.x+=((k/3|0)-.5)*14*dt;o.position.y+=(7+k%3*1.5-d.sai*16)*dt;o.position.z+=5*dt;o.rotation.z+=(k%2?5:-5)*dt});d.o.position.y=-Math.pow(d.sai,2)*26;d.c.position.y=d.cy-d.o.position.y}
   else{d.b.forEach((b,k)=>{if(b!==d.alvoB[k]){d.b[k]=d.alvoB[k];d.anim[k]={t:0,b:d.b[k]};pintaTot(d)}});d.o.position.y=-Math.pow(Math.max(0,d.sai-1.5),2)*30}}
  if(d.anim)d.anim.forEach((a,k)=>{if(a.t<1||a.b!==a.p){a.t=Math.min(1,a.t+dt/.3);a.p=a.t===1?a.b:undefined;const t=calmo?1:suave(a.t),e=d.c.userData.tampas[k];e.children[0].rotation.x=a.b?Math.PI+t*Math.PI:t*Math.PI;e.position.z=Math.sin(Math.PI*t)*1.5}});
  d.o.position.z=-d.rel;if(d.feito&&(d.rel<-14||d.sai>4)){some(d.o);E.des=null;$('poder').hidden=false}}
 // confete
 for(let i=0;i<NP;i++){const p=PT[i];if(p.t>0){p.t-=dt;p.vy-=20*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=(p.vz+v*.35)*dt;if(p.y<.05&&p.vy<0){p.vy*=-.35;p.y=.05}p.a+=p.r*dt;eul.set(p.a,p.a*.7,p.a*.4);qt.setFromEuler(eul);m4.compose(v3.set(p.x,p.y,p.z),qt,esc.setScalar(p.e*Math.min(1,p.t*4)))}else m4.makeScale(0,0,0);part.setMatrixAt(i,m4)}part.instanceMatrix.needsUpdate=true;
 // cor do mundo e câmera
 ceu.set(MUNDO[E.mundo].cor);chaoCor.lerp(ceu,1-Math.exp(-2.4*dt));chaoM.color.copy(chaoCor);cena.background.copy(chaoCor).lerp(PALETA[4],.2);cena.fog.color.copy(cena.background);pintaCeu();
 const as=cam.aspect,deita=as<1,tv=Math.tan(fov0*Math.PI/360),th=tv*as;let P,A;
 if(E.modo==='inicio'){P=v3.set(Math.sin(E.tempo*.25)*1.4,deita?3.6:3.1,deita?7.6:6.4);A=esc.set(deita?0:-1.9,deita?1.9:1.2,0)}
 else{const zb=Math.max(4.75/th,9.2);const sobe=noAr()?.62:.2;P=v3.set(E.x*.45,(deita?6.6:5.6)+E.y*sobe,zb);A=esc.set(E.x*.35,(deita?1.5:1.3)+E.y*sobe*1.1,-7);
  P.y+=altura(9)*.7;A.y+=altura(-14)*.6;
  if(d&&!d.feito&&d.tipo==='porta'&&d.rel<30){const q=suave(lim((30-d.rel)/20,0,1));P.z+=((deita?Math.max(2.9/th,8):9.4)-P.z)*q;A.y+=(deita?innerHeight<640?2.1:1.3:1.7)*q;P.x=E.x*(.45-.17*q);A.x=E.x*(.35-.2*q)}
  if(d&&d.tipo==='muro'&&(!d.feito||mostra(d))&&d.rel<30){const q=suave(lim((30-d.rel)/18,0,1)),dist=Math.max(3.95/th,deita?8.6/tv:6.1/tv);if(d.fita){P.lerp(tmp.set(0,deita?4.4:3.6,-d.rel+Math.max(3.95/th,4.35/tv)),q);A.lerp(tmp.set(0,deita?3.9:3.1,-d.rel),q)}else{P.lerp(tmp.set(0,deita?6.3:5.6,-d.rel+dist),q);A.lerp(tmp.set(0,deita?6.9:5.7,-d.rel),q)}}}
 const kc=E.modo==='inicio'?2:5;camP.x=chega(camP.x,P.x,kc,dt);camP.y=chega(camP.y,P.y,kc,dt);camP.z=chega(camP.z,P.z,kc,dt);camA.x=chega(camA.x,A.x,kc,dt);camA.y=chega(camA.y,A.y,kc,dt);camA.z=chega(camA.z,A.z,kc,dt);cam.position.copy(camP);{const f=calmo||!corre||d&&!d.feito&&d.rel<40?0:noAr()?9:lim((E.vel-13)*.4,0,5)+E.embalo*9,a=fovX;fovX=chega(fovX,f,3,dt);if(Math.abs(fovX-a)>1e-3){cam.fov=fov0+fovX;cam.updateProjectionMatrix()}}if(E.treme>0){E.treme-=dt;cam.position.x+=Math.sin(E.tempo*70)*E.treme*.35;cam.position.y+=Math.cos(E.tempo*83)*E.treme*.25}cam.lookAt(camA);domo.position.copy(cam.position);
 if(corre&&E.pontos!==pv){pv=E.pontos;$('pontos').textContent=pv.toLocaleString('pt-BR')}}let pv=-1;
const tmp=new T.Vector3;
/* ---------- tela e laço ---------- */
let dpr=Math.min(2,devicePixelRatio||1);function tam(){const w=innerWidth,h=innerHeight;rd.setPixelRatio(dpr);rd.setSize(w,h,false);cam.aspect=w/h;fov0=w<h?lim(62-(w/h-.46)*26,48,64):50;cam.fov=fov0+fovX;cam.updateProjectionMatrix()}addEventListener('resize',tam);tam();
let ult=0,q=0;function laco(t){requestAnimationFrame(laco);const dt=(t-ult)/1000;ult=t;if(document.hidden||window.CONGELA)return;if(E.modo!=='pausa'){/* tempo suavizado: um quadro atrasado não vira um tranco */if(dt>.1){med=1/60;dev=0}else{dev+=dt-med;med+=(dt-med)*.15}const n=dt>.1?.1:Math.max(0,med+dev*.12);if(dt<=.1)dev*=.88;for(let r=n;r>0;r-=.034)passo(Math.min(r,.034));musica()}if(AQUECE.length&&E.modo==='inicio'){aquece();soma80=q=0}rd.render(cena,cam);
 // aparelho fraco: baixa a resolução e depois a sombra. Se não ficar mais rápido, volta como estava e para de tentar
 if(dt<.4){soma80+=dt;q++}if(q>=80||q>=15&&soma80>2){const m=soma80/q;q=soma80=0;if(antesQ&&m>antesQ.m*.93){[dpr]=[antesQ.dpr];sombra(antesQ.s);tam();fixo=true}antesQ=null;if(!fixo&&m>.024){const s0=sol.shadow.mapSize.x;antesQ={m,dpr,s:s0};if(dpr>1)dpr=Math.max(1,dpr-.4);else if(s0>1024)sombra(1024);else if(dpr>.7)dpr=.7;else{antesQ=null;fixo=true}tam()}}}
let med=1/60,dev=0,soma80=0,antesQ=null,fixo=false;function sombra(n){if(sol.shadow.mapSize.x===n)return;sol.shadow.mapSize.set(n,n);if(sol.shadow.map)sol.shadow.map.dispose();sol.shadow.map=null}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();pausa()});
window.CORRIDA={E,altura,TRE,novoTrecho,PON,giro,escolhe,cabe,cena,passo,comeca,lado,pula,desce,vira,voar,poeObst,moe:MOE,desenha:()=>rd.render(cena,cam),ponta,noMuro,valor,plantar,cam,enfeites,pausa,volta,pista:LARG/2,info:()=>({...rd.info.render,...rd.info.memory})}; // para os testes
// prepara uma peça por quadro, num canto minúsculo, com a tela inicial já aberta: assim nenhuma trava quando aparece pela primeira vez
const AQUECE=[...Object.values(OBST).map(c=>c.faz),()=>celaFixa([1,0,1,0,1,0],.45,1,1),()=>cela([1,0,1,0,1,0],1,3,2.6,'media'),()=>letreiro(1,1,()=>{}),()=>linha([1,0,1,0,1,0],.55,1.17),...[TUN,PON,LDR,carro,escudo,aviaoz,anel,vento,rastro].map(o=>()=>o),()=>MOE[0]];
function aquece(){const f=AQUECE.shift(),o=f(),meu=!o.parent,vis=o.visible;if(meu){o.position.set(0,1,-6);o.traverse(m=>m.frustumCulled=false);cena.add(o)}o.visible=true;if(o===MOE[0])for(const m of MOE){m.count=1;m.setMatrixAt(0,m4.makeTranslation(0,2,-5))}rd.setViewport(0,0,24,24);rd.render(cena,cam);tam();if(meu)some(o);else o.visible=vis;if(o===MOE[0])for(const m of MOE)m.count=0}
recorde();document.fonts.load('800 40px Gabarito').then(()=>LDR.userData.escreve()).then(()=>requestAnimationFrame(t=>{ult=t;document.body.classList.add('pronto');laco(t)}));
