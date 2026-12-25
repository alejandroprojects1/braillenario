// som.js : mistura os sons do Bincarro. Motor, pista e vento seguem a corrida; a música muda com o mundo, a marcha e o desafio
import {SR,SOM,MOTOR,BASE,faz} from '../sons.js';
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),le=(k,d)=>{try{return localStorage.getItem(k)||d}catch(e){return d}},grava=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const MIDI={C:0,D:2,E:4,F:5,G:7,A:9,B:11},freq=n=>440*2**((MIDI[n[0]]+(n[1]==='#')+12*(+n[n.length-1]+1)-69)/12),linha=t=>t.trim().split(/\s+/).map(n=>n==='-'?0:freq(n)),num=t=>[...t].map(c=>c==='.'?0:c/9);
/* As quatro músicas usam as mesmas notas dos efeitos (as teclas brancas), então moedas e acertos sempre combinam. Uma linha é um compasso; a segunda metade é a parte B */
export const MUS=[null,
 // Vire: marimba alegre
 {toca:'marimba',vol:.2,ginga:0,bumbo:num('9.....6.9...5...'),caixa:num('....8.......8..3'),choc:num('6353635363536353'),
  baixo:['C3 - - G3 - - C3 -','A2 - - E3 - - A2 -','F2 - - C3 - - F2 -','G2 - - D3 - - G2 B2','F2 - - C3 - - F2 -','G2 - - D3 - - G2 -','C3 - - G3 - - E3 -','G2 - - D3 - G2 A2 B2'].map(linha),
  canto:['E5 - G5 - E5 C5 D5 -','E5 - C5 - A4 - C5 -','F5 - A5 - F5 C5 D5 -','D5 - B4 - G4 - D5 -','A5 G5 F5 - C5 - F5 -','B5 A5 G5 - D5 - G5 -','C6 - G5 - E5 - G5 -','D5 - B4 - G4 - - -'].map(linha),
  acorde:['C4 E4 G4','C4 E4 A4','C4 F4 A4','D4 G4 B4','C4 F4 A4','D4 G4 B4','C4 E4 G4','D4 G4 B4'].map(linha)},
 // Some: a melodia ganha uma nota a cada compasso, como uma soma
 {toca:'kalimba',vol:.19,ginga:0,bumbo:num('9...5...9...5...'),caixa:num('......5...7.....'),choc:num('7..47.4.7..47.4.'),
  baixo:['G2 - G2 - D3 - G2 -','F2 - F2 - C3 - F2 -','C3 - C3 - G2 - C3 -','G2 - G2 - D3 - B2 -','C3 - C3 - G2 - C3 -','G2 - G2 - D3 - G2 -','F2 - F2 - C3 - F2 -','G2 - B2 - D3 - G3 -'].map(linha),
  canto:['G4 - B4 - - - - -','A4 - C5 - F5 - - -','G4 - C5 - E5 - G5 -','G4 B4 D5 G5 D5 - B4 -','E5 - - D5 C5 - G4 -','D5 - - C5 B4 - G4 -','C5 - - B4 A4 - C5 -','B4 - D5 - G5 - - -'].map(linha),
  acorde:['D4 G4 B4','C4 F4 A4','C4 E4 G4','D4 G4 B4','C4 E4 G4','D4 G4 B4','C4 F4 A4','D4 G4 B4'].map(linha)},
 // Mensagem secreta: baixo de espião e um recado em toques curtos e longos
 {toca:'corda',vol:.34,ginga:0,bumbo:num('9..6....9.6.....'),caixa:num('....7.......7...'),est:1,choc:num('4.5.4.5.4.5.4.55'),
  baixo:['D3 - D3 F3 - G3 G#3 A3','A3 - G3 F3 - E3 C3 -','G2 - G2 B2 - C3 C#3 D3','A2 - A2 C3 - D3 C#3 C3','D3 - D3 F3 - G3 G#3 A3','F2 - F2 A2 - C3 C#3 D3','G2 - G2 B2 - D3 F3 D3','A2 - E3 A2 - G2 A2 C3'].map(linha),
  canto:['A4 A4 A4 - D5 - - -','C5 C5 - A4 - - - -','B4 B4 B4 - D5 - - -','C5 B4 A4 - E4 - - -','D5 - F5 - A4 - C5 -','C5 - A4 - - - - -','B4 - D5 - F5 - D5 -','E5 - - - A4 - - -'].map(linha),
  acorde:['D4 F4 A4','D4 F4 A4','D4 G4 B4','C4 E4 A4','D4 F4 A4','C4 F4 A4','D4 G4 B4','C4 E4 A4'].map(linha)},
 // Detetive: baixo que caminha e estalo de dedos, com ginga
 {toca:'vibra',vol:.15,ginga:.62,bumbo:num('7.......5.....3.'),caixa:num('....9.......9...'),est:1,choc:num('7...6.4.7...6.4.'),
  baixo:['A2 - C3 - D3 - E3 -','D3 - F3 - E3 - D3 -','E3 - G3 - B2 - D3 -','A2 - E3 - G3 - E3 -','F2 - A2 - C3 - A2 -','C3 - E3 - G3 - E3 -','D3 - F3 - A3 - F3 -','E3 - D3 - B2 - G2 -'].map(linha),
  canto:['E5 - - D5 C5 - A4 -','F5 - - E5 D5 - A4 -','G5 - E5 - B4 - D5 -','C5 - - B4 A4 - - -','A5 - - G5 F5 - C5 -','G5 - - E5 C5 - G4 -','F5 - E5 - D5 - A4 -','E5 - - - B4 - - -'].map(linha),
  acorde:['C4 E4 A4','D4 F4 A4','B3 E4 G4','C4 E4 A4','C4 F4 A4','C4 E4 G4','D4 F4 A4','B3 E4 G4'].map(linha)}];
// cada mundo tem um piso: madeira, papel, lousa e régua de plástico
const CHAO=[null,{f:520,q:.8,g:1,e:1},{f:2200,q:.6,g:.55,e:1.25},{f:1100,q:.9,g:.9,e:.86},{f:2900,q:1.5,g:.45,e:1.6}];
// ronco: rotação em 16 e em 33 m/s; volume; brilho do escapamento
const RONCO={bincarro:{a:.95,b:1.72,v:.21,f:2700},binmoto:{a:.95,b:1.8,v:.26,f:2300},binbike:{a:.8,b:1.55,v:.11,f:5200},tampinha:{a:.85,b:1.5,v:.15,f:3800}};
export function fazSom(){
 let ac=null,N=null,ligado=le('som','sim')!=='nao',comMus=le('musica','sim')!=='nao',mudos=0;const B={},X={};
 // calcula uma vez só; o cálculo pode ser feito antes do primeiro toque na tela
 const calcula=n=>{if(X[n])return X[n];const[a,q,k]=n.split('-');return X[n]=a==='motor'?MOTOR[q][k]():a==='ar'?faz(2,(t,u)=>Math.random()*2-1):SOM[n]()},amostra=n=>{if(B[n])return B[n];const x=calcula(n),b=ac.createBuffer(1,x.length,SR);b.getChannelData(0).set(x);return B[n]=b};
 const vol=(v,p)=>{const g=ac.createGain();g.gain.value=v;if(p)g.connect(p);return g},vai=(p,v,s=.05)=>p.setTargetAtTime(v,ac.currentTime,s);
 // o caminho do som: efeitos, motor, ambiente e música; tudo passa por um volume único e por um limitador
 function monta(){const l=ac.createDynamicsCompressor();l.threshold.value=-12;l.knee.value=8;l.ratio.value=6;l.attack.value=.004;l.release.value=.16;l.connect(ac.destination);const sai=vol(+ligado),tudo=vol(.8,l),fx=vol(.95,sai),mot=vol(0,sai),amb=vol(0,sai),mus=vol(1,sai),
   abafa=ac.createBiquadFilter();abafa.type='lowpass';abafa.frequency.value=9000;const banda=vol(comMus*.86,abafa);abafa.connect(mus);sai.connect(tudo);
  // sala do túnel: só entra na conta lá dentro
  const sala=ac.createConvolver(),env=vol(0);sala.normalize=true;sala.connect(sai);for(const g of[fx,mot,amb,mus])g.connect(env);
  // um chiado só, com três filtros: rodas na pista, vento e borracha na curva
  const ar=ac.createBufferSource();ar.buffer=amostra('ar');ar.loop=true;const F={};for(const[n,t,f,q]of[['roda','bandpass',520,.8],['vento','bandpass',900,.7],['pneu','bandpass',1500,5],['jato','highpass',2600,.6]]){const b=ac.createBiquadFilter(),g=vol(0,amb);b.type=t;b.frequency.value=f;b.Q.value=q;ar.connect(b).connect(g);F[n]={f:b.frequency,q:b.Q,g:g.gain}}ar.start();
  const esc=ac.createBiquadFilter();esc.type='lowpass';esc.frequency.value=1500;esc.Q.value=.5;esc.connect(mot);N={sai,fx,mot,amb,mus,abafa,banda,sala,env,F,esc,motor:null,quem:''}}
 function audio(){if(!ligado)return null;try{if(!ac){ac=new(window.AudioContext||webkitAudioContext);monta()}if(ac.state!=='running')ac.resume();return ac}catch(e){return null}}
 // toca uma amostra: espera q, volume v, velocidade r, lado p (-1 a 1), e corta em d segundos
 function bate(n,{q=0,v=.3,r=1,p=0,d=0,bus}={}){const a=audio();if(!a)return;if(a.state!=='running'&&++mudos>8)return;if(a.state==='running')mudos=0;const s=a.createBufferSource(),t=a.currentTime+q,g=vol(v);s.buffer=amostra(n);s.playbackRate.value=r;s.connect(g);let o=g;if(p&&a.createStereoPanner){const w=a.createStereoPanner();w.pan.value=lim(p,-1,1);g.connect(w);o=w}o.connect(bus||N.fx);s.start(t);if(d){g.gain.setValueAtTime(v,t+d*.3);g.gain.setTargetAtTime(0,t+d*.3,d*.2);s.stop(t+d*1.5)}return s}
 const nota=(inst,f,q=0,v=.2,d=0,bus)=>{const n=inst==='marimba'&&f>620?'marimbaA':inst;bate(n,{q,v,r:f/BASE[n],d,bus})};
 const toca=(f,q=0,v=.16,d=.5)=>nota('marimba',f,q,v*1.15,d),notas=(L,passo,v,d,q=0)=>L.forEach((f,i)=>toca(f,q+i*passo,v,d));
 // a música abaixa um instante para o efeito importante aparecer
 let livre=0;const abaixa=(k=.35,s=.7)=>{if(!ac)return;const g=N.mus.gain,t=ac.currentTime;livre=t+s;g.cancelScheduledValues(t);g.setTargetAtTime(k,t,.02);g.setTargetAtTime(1,t+s,.25)};
 /* ---------- motor, pista e vento ---------- */
 let giro=0,carga=0,cambio=0,arranque=0,relogio=0,k0=0,m0=0,vivo=false;
 function poeMotor(q){if(N.quem===q&&N.motor)return;tiraMotor(.08);const L=['manso','forte'].map(k=>{const s=ac.createBufferSource(),g=vol(0,N.esc);s.buffer=amostra(`motor-${q}-${k}`);s.loop=true;s.connect(g);s.start(0,Math.random()*.5);return{s,g:g.gain}});N.motor=L;N.quem=q}
 function tiraMotor(s=.15){if(!N||!N.motor)return;for(const{s:o,g}of N.motor){vai(g,0,s/3);o.stop(ac.currentTime+s*2)}N.motor=null}
 const gira=(r,c,q,s=.06)=>{const R=RONCO[q],[a,b]=N.motor;for(const o of N.motor)vai(o.s.playbackRate,r,s);vai(a.g,R.v*(1-c*.75),s);vai(b.g,R.v*c*.95,s);vai(N.esc.frequency,R.f*(.75+1.5*c)*(.8+.35*r),s)};
 // e: o que está acontecendo na corrida neste quadro
 function passo(dt,e){if(!ac||!ligado||ac.state!=='running')return;if(!e.corre){if(vivo)para();return}
  if(!vivo){vivo=true;giro=0;m0=e.marcha;vai(N.mot.gain,1,.05);vai(N.amb.gain,.6,.12)}poeMotor(e.quem);
  const R=RONCO[e.quem],x=e.v/33;if(e.marcha>m0)cambio=1;m0=e.marcha;cambio=Math.max(0,cambio-dt/.42);arranque=Math.max(0,arranque-dt/.8);
  // rotação: segue a velocidade. Ao trocar de marcha cai e sobe de novo; no ar gira solta; no fim do turbo assobia
  const voa=e.voo,vivo1=1+.012*Math.sin(e.t*1.7)+.009*Math.sin(e.t*4.3)+.05*lim((Math.abs(e.vx)-5)/20,0,1),alvo=lim(vivo1*(R.a+(R.b-R.a)*(x-.48)/.52)*(1-.24*Math.sin(Math.PI*Math.min(1,cambio*1.15)))*(e.ar?1.14:1)+.55*arranque,.42,3),forca=lim(.28+e.ac*.022+.6*Math.max(e.forca,e.embalo*.5,e.vai*.8)+(e.loop?.25:0)+.5*arranque-(cambio>.6?.35:0)-(e.ar?.15:0)+lim(e.incl*1.5,-.2,.3),0,1);
  giro=giro?giro+(alvo-giro)*(1-Math.exp(-14*dt)):alvo;carga+=(forca-carga)*(1-Math.exp(-9*dt));
  // poeira de toques: emendas da pista e palitos da ponte
  const k=Math.floor(e.dist/(e.ponte?3.1:9));if(k!==k0){if(k===k0+1&&!e.ar&&!voa&&!e.loop&&e.v>3)e.ponte?bate('palito',{v:.13,r:k%2?1:1.12,bus:N.amb}):bate('emenda',{v:.1+.05*x,r:CHAO[e.piso].e*(.96+.08*Math.random()),bus:N.amb});k0=k}
  if((relogio-=dt)>0)return;relogio=.045;
  gira(giro,carga,e.quem);vai(N.mot.gain,(voa?.12:1)*(e.pensa?.5:1),.12);
  const C=CHAO[e.piso],F=N.F,chao=e.ar||voa?0:1,arco=e.tunel>.05?1+.45*e.tunel*Math.sin(e.dist*.7):1;
  vai(F.roda.f,C.f*(.7+.55*x));vai(F.roda.q,C.q);vai(F.roda.g,chao*C.g*.1*lim(x*1.15,0,1.2)*(e.pensa?.6:1)*(e.ponte?1.25:1),.03);
  vai(F.vento.f,480+1150*x+(voa?500:0)+260*Math.sin(e.dist*.05));vai(F.vento.g,(.012+.085*lim(x-.35,0,1.4)**1.4+(voa?.1+.04*Math.sin(e.dist*2.1):0)+(e.loop?.07*(1+Math.sin(e.loop*2)):0))*arco,.05);
  vai(F.pneu.f,1250+30*Math.abs(e.vx),.03);vai(F.pneu.g,chao*(e.quem==='tampinha'?.4:1)*.2*lim((Math.abs(e.vx)-7)/16+Math.max(0,e.curva-.0022)*400,0,.8),.025);
  vai(F.jato.g,.035*Math.max(e.forca,e.vai*.6,e.embalo*.35),.06);
  const den=e.tunel>.02;if(den&&!N.ecoa){N.ecoa=true;if(!N.sala.buffer){const r=ac.sampleRate,b=ac.createBuffer(1,r,r),c=b.getChannelData(0);let p=0;for(let i=0;i<r;i++){const t=i/r;p+=(Math.random()*2-1-p)*.45;c[i]=p*Math.exp(-t/.2)*Math.min(1,t/.006)}N.sala.buffer=b}N.env.connect(N.sala)}vai(N.env.gain,.5*e.tunel,.1);if(!den&&N.ecoa&&N.env.gain.value<.002){N.ecoa=false;N.env.disconnect()}}
 function para(s=.12){vivo=false;if(!ac)return;vai(N.mot.gain,0,s/2);vai(N.amb.gain,0,s/2);tiraMotor(s*3);cambio=0}
 // uma acelerada parada, para apresentar o veículo
 function acelerada(q,L=[[0,.5,.2],[.05,1.5,.9],[.3,.8,.2],[.42,2,1],[.8,.7,.1],[1.05,.5,0]]){if(!audio()||vivo)return;tiraMotor(.03);poeMotor(q);N.quem='';const t=ac.currentTime,[a,b]=N.motor,R={...RONCO[q],v:RONCO[q].v*1.4};N.motor=null;N.mot.gain.cancelScheduledValues(t);N.mot.gain.setTargetAtTime(1,t,.01);for(const[d,r,c]of L){for(const o of[a,b])o.s.playbackRate.setTargetAtTime(r,t+d,.07);a.g.setTargetAtTime(d>1?0:R.v*(1-c*.6),t+d,.05);b.g.setTargetAtTime(d>1?0:R.v*c,t+d,.05);N.esc.frequency.setTargetAtTime(R.f*(.8+1.6*c),t+d,.05)}for(const o of[a,b])o.s.stop(t+1.5)}
 /* ---------- música ---------- */
 let ps=0,prox=0,mu=1,volta=0,pensou=false,pe=-99;
 function musica(e){if(!ac||!ligado||!comMus||ac.state!=='running'||!e.corre)return;const t=ac.currentTime;if(prox<t-.3){prox=t+.06}while(prox<t+.16){compasso(prox-t,e);const bpm=(102+e.marcha*2.7)*(1+.1*Math.max(e.embalo,e.forca));prox+=15/bpm;ps++}}
 function compasso(q,e){const st=ps%16,p=15/(102+e.marcha*2.7);if(st===0&&mu!==e.mundo){mu=e.mundo;ps-=ps%128;volta=0}const M=MUS[mu],bar=(ps>>4)%8,oi=st>>1,s=N.banda,pensa=e.pensa,voa=e.voo,quente=e.serie>=3||e.forca>.3,g=M.ginga&&st%4===2?M.ginga*p:0,A=M.acorde[bar];q+=g;
  if(st===0&&bar===0&&ps)volta++;const entra=pensa&&!pensou;if(pensa!==pensou||st===0)vai(N.abafa.frequency,pensa?1500:voa?6500:9000,.2);pensou=pensa;
  if(pensa){ // na hora de pensar a banda quase para: só baixo, sopro de garrafa e, no fim do tempo, um tique
   if(entra||st===0&&ps-pe>7){pe=ps;A.forEach((f,i)=>nota('garrafa',f,q+i*.02,.06,0,s))}const b=M.baixo[bar][0];if(st%8===0)nota('baixo',b,q,.16,.5,s);if(e.pressa>0&&st%4===0)bate('tique',{q,v:.05+.1*e.pressa,r:st%8?1:1.12});return}
  if(voa){if(st===0)A.forEach((f,i)=>nota('garrafa',f*(i?1:2),q,.07,0,s));nota('kalimba',A[(st*2+(st>>2))%3]*(st%8<4?2:4),q,.09,.5,s);if(st%4===2)bate('chocalho',{q,v:.09,bus:s});return}
  if(st%2===0){const b=M.baixo[bar][oi],c=M.canto[bar][oi];if(b)nota('baixo',b,q,.19,p*3.4,s);
   if(c&&ps>=16&&!(volta%3===2&&bar<4)){nota(M.toca,c,q,M.vol*(st%8?.85:1),0,s);if(quente&&e.serie>=6)nota(M.toca,c*2,q,M.vol*.3,.4,s)}}
  if(quente&&!M.ginga&&st%2)nota('kalimba',A[(st*5>>1)%3]*2,q,.05,.3,s);
  if(quente&&st===0)A.forEach(f=>nota('garrafa',f,q,.03,0,s));
  const x=v=>v&&bate('chocalho',{q,v:v*.11,r:.94+.12*(st%4===0),bus:s});x(M.choc[st]);
  if(ps>=12){if(M.bumbo[st]||e.forca>.3&&st%4===0)bate('bumbo',{q,v:.21*(M.bumbo[st]||.8),bus:s});if(bar===7&&st>=12)bate('caixa',{q,v:.09+.03*(st-12),r:.9+.07*(st-12),bus:s});else if(M.caixa[st])bate(M.est?'estalo':'caixa',{q,v:.17*M.caixa[st],bus:s})}}
 /* ---------- acontecimentos ---------- */
 const S={bate,toca,nota,notas,abaixa,passo,musica,para,acelerada,audio,
  get ac(){return ac},get nos(){return N},get ligado(){return ligado},get comMus(){return comMus},get giro(){return giro},
  liga(v){ligado=v;grava('som',v?'sim':'nao');if(N){N.sai.gain.value=+v;if(!v)para(.03)}},
  ligaMus(v){comMus=v;grava('musica',v?'sim':'nao');if(N)vai(N.banda.gain,v*.86,.04)},
  // calcula um som por vez, nas folgas do navegador, para nada atrasar na corrida
  prepara(quem){if(!ligado)return false;const L=[`motor-${quem}-manso`,`motor-${quem}-forte`,...Object.keys(SOM)];const n=L.find(n=>!X[n]);if(!n)return false;calcula(n);return true},
  largada(q){ps=0;pensou=false;pe=-99;prox=0;volta=0;mu=1;arranque=1.25;cambio=0;k0=0;notas([392,523.3,784],.1,.2,.6);if(q==='binbike')bate('sino',{q:.34,v:.2});if(q==='bincarro')for(const w of[.36,.55])bate('buzina',{q:w,v:.22});if(q==='tampinha')bate('vira',{q:.1,v:.5})},
  apresenta(q){if(q==='bincarro'){for(const w of[0,.19])bate('buzina',{q:w,v:.26});acelerada(q,[[0,.5,.1],[.36,1.6,.9],[.7,.8,.2],[1.05,.5,0]])}if(q==='binmoto')acelerada(q);if(q==='binbike'){bate('sino',{v:.26});bate('sino',{q:.42,v:.2});acelerada(q,[[0,.6,.2],[.5,1.2,.5],[1.05,.5,0]])}if(q==='tampinha'){bate('vira',{v:.6});toca(523.3,.2,.14,.5)}},
  clique(){bate('clique',{v:.3})},
  lado(d){bate('risco',{v:.17,p:d*.5,r:.95+.1*Math.random()})},pulo(){bate('pulo',{v:.2})},cai(){bate('cai',{v:.24})},
  pouso(k,piso){bate('pouso',{v:.3*lim(k,.4,1.4),r:CHAO[piso].e**.4*(.95+.1*Math.random())})},
  sopro(v=.3,r=1){bate('sopro',{v,r})},
  decola(L){bate('sopro',{v:.19});notas(L,.05,.11,.35)},
  desce(){bate('sopro',{v:.2,r:.62});notas([392,523.3,659.3,784],.07,.11,.45)},
  mola(){bate('mola',{v:.19});notas([523.3,784,1046.5],.05,.09,.3,.05)},
  seta(){bate('zipe',{v:.12});notas([330,494,659.3,880],.045,.1,.3)},
  arranca(){bate('sopro',{v:.17,r:.85})},
  turbo(){abaixa(.6,.35);bate('jato',{v:.27});notas([261.6,392,523.3,784],.05,.13,.4)},cheio(){notas([659.3,880,1318.5],.07,.12,.4,.08);bate('brilho',{q:.2,v:.06})},
  tinta(){bate('poca',{v:.38});notas([523.3,466.2,415.3],.08,.07,.22,.05)},
  ima(){bate('ima',{v:.24});notas([659.3,880],.09,.1,.35)},bolha(){bate('bolha',{v:.2});notas([659.3,880,1318.5],.06,.1,.35,.08)},pilha(){bate('zipe',{v:.16,r:1.3});toca(1046.5,.05,.12,.3)},
  estoura(){bate('estoura',{v:.42})},derruba(p){bate('bate',{v:.26,r:1.25,p})},
  bate2(p){abaixa(.25,.55);bate('bate',{v:.75,p:p*.4});bate('entorta',{q:.09,v:.17})},
  moeda(f){const t=ac?ac.currentTime:0;if(t-S.um<.03)return;S.um=t;nota('moeda',f,0,.3)},um:-1,fila(){nota('moeda',1568,.06,.3);nota('moeda',2093,.13,.26)},
  triz(p){bate('passa',{v:.34,p,r:1.2});toca(1318.5,.02,.08,.18)},passou(p,k){bate('passa',{v:.26*k,p,r:.9+.3*Math.random()})},
  pendulo(p,k){bate('risco',{v:.16*k,p,r:.62})},papel(p,k){bate('papel',{v:.5*k,p})},gude(p,s){bate('gude',{v:.24,p,r:lim(1.75/s,.6,2)})},
  // certo: duas notas que sobem e um brilho, sempre iguais; a música abre espaço
  certo(){abaixa(.3,.8);notas([783.99,1174.66],.09,.23,.6);bate('brilho',{q:.16,v:.13})},erro(){abaixa(.3,.5);bate('entorta',{v:.3})},
  virou(k,v,f){bate('vira',{v:.62,r:v?1:1.16});toca(v?f:f/2,.17,v?.13:.06,.35)},
  loop(){bate('sopro',{v:.21,r:.7});notas([392,494,587.3,784],.08,.11,.4)},voo(){abaixa(.5,.4);bate('sopro',{v:.21,r:.8});notas([523.3,659.3,784,1046.5],.08,.12,.45)},
  mundo(){bate('virada',{v:.4})},vida(){notas([523.3,784,1046.5],.1,.13,.6,.5)},
  caiu(){para(.1);abaixa(0,1.2);bate('cai',{v:.3,r:.6});bate('bate',{q:.5,v:.34,r:.85})},
  fim(novo){prox=0;const L=novo?[523.3,659.3,784,1046.5,784,1046.5]:[659.3,587.3,523.3,392,523.3];notas(L,.14,.18,.7,.1);[261.6,329.6,392].forEach(f=>nota('garrafa',f*(novo?2:1),.1+L.length*.14-.14,.07));if(novo)bate('brilho',{q:.8,v:.12})},
  pausa(v){if(!ac)return;if(v){para(.08);bate('clique',{v:.26});setTimeout(()=>{if(ac.state==='running'&&!vivo)ac.suspend()},400)}else audio()},
  dorme(){if(ac&&ac.state==='running')ac.suspend()}};return S}
