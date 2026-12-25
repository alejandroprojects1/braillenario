// sons.js : a banda de tampinhas. Cada som é calculado aqui, sem arquivo de áudio e sem fala. Usado pelo Bincarro (corrida/som.js) e pelo Braillenário (pagina.html)
export const SR=32000,PI2=Math.PI*2;
let sem=7;const rnd=()=>(sem=sem*16807%2147483647)/1073741823.5-1; // o mesmo ruído sempre
export const faz=(d,f)=>{const n=d*SR|0,x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=f(i/SR,i/n);return x};
// filtro de segunda ordem; de f até f2 ao longo do som
export function filtra(x,tipo,f,q=.8,f2=f){const y=new Float32Array(x.length);let b0,b1,b2,a1,a2,x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){if(i%64===0&&(i===0||f!==f2)){const w=PI2*Math.min(f*Math.pow(f2/f,i/x.length),SR*.45)/SR,c=Math.cos(w),al=Math.sin(w)/2/q,a0=1+al;if(tipo==='baixo'){b0=b2=(1-c)/2/a0;b1=(1-c)/a0}else if(tipo==='alto'){b0=b2=(1+c)/2/a0;b1=-(1+c)/a0}else{b0=al/a0;b1=0;b2=-al/a0}a1=-2*c/a0;a2=(1-al)/a0}const v=x[i];y[i]=b0*v+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=v;y2=y1;y1=y[i]}return y}
// junta partes: [som, volume, quando]
const junta=(...L)=>{const n=Math.max(...L.map(([x,,t=0])=>x.length+(t*SR|0))),y=new Float32Array(n);for(const[x,g,t=0]of L){const o=t*SR|0;for(let i=0;i<x.length;i++)y[o+i]+=x[i]*g}return y};
const pico=(x,p=.9)=>{let m=0;const n=x.length;for(const v of x)m=Math.max(m,Math.abs(v));for(let i=0;i<n;i++)x[i]*=p/(m||1)*Math.min(1,(n-1-i)/160);return x}; // volume igual e fim sem estalo
// corpo que ressoa quando leva uma batida: [frequência, volume, tempo de sumir]
export function corpo(d,L){const n=d*SR|0,x=new Float32Array(n);for(const[f,a,s]of L){const w=PI2*f/SR,k=Math.exp(-1/(s*SR)),c=2*Math.cos(w)*k,r=k*k;let p=0,q=-Math.sin(w)/k;for(let i=0;i<n;i++){x[i]+=a*p;const v=c*p-r*q;q=p;p=v}}for(let i=1;i<=Math.min(n,256);i++)x[n-i]*=i/256;return x}
const chiado=(d,env,...f)=>{const x=faz(d,(t,u)=>rnd()*env(t,u));return f.length?filtra(x,...f):x},cai=s=>t=>Math.exp(-t/s),onda=(t,u)=>Math.sin(Math.PI*u)**2;
// tom que desliza: fq(t,u) dá a frequência; forma arredonda ou aperta a onda
const desliza=(d,fq,env,forma=0)=>{let p=0;return faz(d,(t,u)=>{p+=fq(t,u)/SR;const s=Math.sin(PI2*p);return(forma?Math.tanh(s*forma)/Math.tanh(forma):s)*env(t,u)})};
const sobe=(a,b)=>(t,u)=>a*Math.pow(b/a,u),toque=(s,a=.004)=>(t,u)=>Math.min(1,t/a)*Math.exp(-t/s)*Math.min(1,(1-u)*12);
const clac=(f=1500,s=.006)=>junta([corpo(.09,[[f,1,s],[f*1.72,.6,s*.7],[f*2.9,.35,s*.45],[f*.42,.5,s*1.8]]),1],[chiado(.03,cai(.0025),'banda',f*1.6,.7),.8]);
// corda puxada (Karplus-Strong)
const corda=(P,d,k)=>{const n=d*SR|0,x=new Float32Array(n);for(let i=0;i<P;i++)x[i]=rnd()*.8;const e=filtra(x.slice(0,P),'baixo',3400);for(let i=0;i<P;i++)x[i]=e[i];for(let i=P;i<n;i++)x[i]=k*.5*(x[i-P]+(x[i-P-1]||0));for(let i=0;i<800;i++)x[n-1-i]*=i/800;return x};
/* motores: pedacinhos que se repetem sem emenda. P é a volta do motor em amostras; tiros são os estouros de cada volta. Uma versão mansa e uma forte */
function motor(P,N,tiros,res,{rui=.3,duro=1.6,varia=.14,fr=1800}){const L=P*N,x=new Float32Array(L),r=res.map(a=>corpo(Math.min(.16,a[2]*7),[a])),c=chiado(.03,cai(.004),'banda',fr,.6);for(let v=0;v<N;v++)for(const[fase,a]of tiros){const o=(v+fase)*P|0,g=a*(1+varia*rnd());for(const y of r)for(let i=0;i<y.length;i++)x[(o+i)%L]+=g*y[i];for(let i=0;i<c.length;i++)x[(o+i)%L]+=g*rui*c[i]*(1+.4*rnd())}let m=0,e=0;for(const v of x)m+=v/L;for(let i=0;i<L;i++){x[i]=Math.tanh(duro*(x[i]-m));e+=x[i]*x[i]}e=.2/Math.sqrt(e/L);for(let i=0;i<L;i++)x[i]*=e;return x}
const M=(P,N,t,a,b,o)=>({manso:()=>motor(P,N,t,a,o),forte:()=>motor(P,N,t,b,{...o,rui:(o.rui||.3)*1.8,duro:3.2})});
export const MOTOR={
 // motorzinho de brinquedo, dois estouros por volta
 bincarro:M(960,34,[[0,1],[.5,.78]],[[132,.5,.011],[310,.9,.007],[660,.7,.0045],[1250,.25,.0025]],[[132,.45,.011],[330,1,.007],[740,1,.0045],[1400,.7,.0028]],{rui:.22}),
 // moto: dois estouros desencontrados, grave e com corpo
 binmoto:M(1900,17,[[0,1],[.4375,.88]],[[92,.55,.022],[190,.9,.013],[410,.9,.008],[820,.4,.0045]],[[92,.5,.022],[198,.9,.013],[450,1.1,.008],[930,.9,.0045],[1700,.45,.0025]],{rui:.34,varia:.1}),
 // bicicleta: a catraca estala e uma tampinha bate nos raios
 binbike:M(1240,26,[[0,1],[.5,.62]],[[1500,.8,.0016],[2700,.5,.001],[620,.5,.003]],[[1500,1,.0018],[2900,.7,.0011],[700,.6,.003]],{rui:.12,duro:1.2,varia:.2,fr:3200}),
 // tampinha: a serrilha rola na madeira
 tampinha:M(1450,22,[[0,1],[.23,.55],[.5,.9],[.71,.5]],[[850,.7,.003],[1900,.45,.0018],[330,.7,.006]],[[900,.9,.003],[2100,.6,.0018],[350,.7,.006]],{rui:.3,duro:1.2,varia:.45})};
export const SOM={
 /* instrumentos, com a nota de base em BASE */
 marimba:()=>pico(junta([corpo(.9,[[392,1,.17],[1562,.3,.05],[3610,.1,.018]]),1],[chiado(.012,cai(.0016),'baixo',2600),.22])),
 marimbaA:()=>pico(junta([corpo(.7,[[1046.5,1,.13],[4140,.2,.03],[9200,.05,.01]]),1],[chiado(.01,cai(.0012),'banda',4200),.18])),
 kalimba:()=>pico(junta([corpo(1.1,[[523.25,1,.24],[1052,.13,.16],[2930,.2,.026],[5750,.08,.011]]),1],[clac(1900,.003),.12])),
 corda:()=>pico(filtra(corda(109,.9,.992),'alto',150)),
 vibra:()=>pico(faz(1.5,t=>(1-.3*(.5-.5*Math.cos(PI2*5.2*t)))*Math.min(1,t/.003)*(Math.sin(PI2*523.25*t)*Math.exp(-t/.5)+.2*Math.sin(PI2*2093*t)*Math.exp(-t/.13)+.06*Math.sin(PI2*5340*t)*Math.exp(-t/.03))*Math.min(1,(1.5-t)*8))),
 // sopro na boca da garrafa
 garrafa:()=>{const e=(t,u)=>Math.min(1,t/.13)*Math.min(1,(1-u)*4.5);let p=0;return pico(junta([faz(1.9,(t,u)=>{p+=261.63*(1+.004*Math.sin(PI2*4.6*t)*Math.min(1,t*2))/SR;return(Math.sin(PI2*p)+.1*Math.sin(PI2*3*p)+.16*Math.sin(PI2*2*p))*e(t,u)}),1],[chiado(1.9,e,'banda',523,9),1.1],[chiado(1.9,e,'banda',2600,.6),.05]),.8)},
 baixo:()=>pico(filtra(faz(.62,(t,u)=>Math.tanh(1.5*(Math.sin(PI2*130.81*t)*Math.exp(-t/.2)+.55*Math.sin(PI2*261.63*t)*Math.exp(-t/.12)+.34*Math.sin(PI2*392.4*t)*Math.exp(-t/.07)+.14*Math.sin(PI2*523.2*t)*Math.exp(-t/.04)))*Math.min(1,t/.003)*Math.min(1,(1-u)*9)),'baixo',2200)),
 /* percussão */
 bumbo:()=>pico(junta([desliza(.24,t=>62+130*Math.exp(-t/.028),toque(.075,.002),1.6),1],[corpo(.1,[[236,.5,.02],[470,.25,.01]]),.6],[chiado(.012,cai(.002),'baixo',2400),.3])), // palma na garrafa vazia
 caixa:()=>pico(junta([clac(1250,.008),.8],[clac(1720,.006),.7,.011],[chiado(.11,cai(.028),'banda',2300,.7),.7])), // tampinhas batendo uma na outra
 chocalho:()=>pico(junta([chiado(.07,(t,u)=>Math.min(1,t/.012)*Math.exp(-t/.018),'alto',5200),1],[chiado(.05,cai(.012),'banda',3600,1.4),.3])), // tampinhas dentro da garrafa
 estalo:()=>pico(junta([chiado(.03,cai(.0018),'banda',1900,1),.6],[chiado(.12,cai(.02),'banda',1650,1.8),1,.009])),
 virada:()=>pico(junta(...[0,.07,.13,.18,.22].map((t,i)=>[clac(900+i*170,.007),.5+i*.13,t]),[chiado(.5,(t,u)=>u*Math.exp(-t/.4),'alto',4200),.35])),
 tique:()=>pico(corpo(.06,[[1960,1,.009],[2930,.4,.005],[980,.35,.008]])),
 /* pista */
 emenda:()=>pico(junta([corpo(.12,[[165,1,.016],[340,.7,.01],[760,.35,.005]]),1],[corpo(.12,[[185,.8,.014],[390,.5,.009],[880,.25,.004]]),.7,.045])),
 palito:()=>pico(corpo(.12,[[420,1,.018],[1010,.5,.008],[205,.6,.022]])),
 pouso:()=>pico(junta([corpo(.22,[[104,.6,.035],[215,.7,.024],[460,.8,.013],[980,.5,.007]]),1],[chiado(.05,cai(.008),'baixo',2400),.7],[clac(1300,.005),.4,.055],[clac(1600,.004),.22,.1])),
 passa:()=>pico(chiado(.34,(t,u)=>u<.35?(u/.35)**2:Math.exp(-(u-.35)*7),'banda',1500,.9,420)), // vulto ao lado
 risco:()=>pico(chiado(.24,onda,'banda',700,1.1,2600)),
 cai:()=>pico(chiado(.2,onda,'banda',2400,1,500)),
 sopro:()=>pico(chiado(.6,(t,u)=>Math.min(1,t/.08)*(1-u)**1.4,'banda',420,.8,2900)),
 papel:()=>pico(chiado(.09,t=>Math.exp(-t/.014)*(.6+.4*Math.sin(t*900)),'banda',2100,.9)),
 gude:()=>pico(filtra(faz(1.9,(t,u)=>u*u*Math.min(1,(1-u)*14)*(rnd()*.5+rnd()*(Math.sin(t*(60+90*u))>.55?1:.1))),'banda',620,2.2,1150)),
 /* jogador */
 pulo:()=>pico(junta([desliza(.2,sobe(250,690),toque(.09,.008),.9),1],[chiado(.18,onda,'banda',900,.8,2600),.5])),
 mola:()=>pico(junta([desliza(.62,(t,u)=>190*(1+1.5*u)*(1+.34*Math.exp(-t*4)*Math.sin(PI2*13*t)),toque(.2,.003),1.8),1],[corpo(.3,[[1240,.4,.05],[2210,.25,.035]]),.5])),
 bate:()=>pico(junta([corpo(.3,[[92,.6,.05],[210,.7,.03],[470,.8,.018],[820,.5,.01]]),1.1],[chiado(.16,cai(.03),'baixo',2600),1.1],...[.05,.13,.2,.29,.35,.43,.48,.52,.55].map((t,i)=>[clac(1050+(i*397)%700,.007),.95*Math.pow(.8,i),t]))), // tudo cai e quica
 entorta:()=>pico(filtra(junta([desliza(.24,sobe(392,330),toque(.16,.01),3),.8],[desliza(.44,sobe(330,208),(t,u)=>Math.min(1,t/.01)*(1-u)**.7*(1+.12*Math.sin(t*50)),3),.8,.2]),'banda',760,.55)), // errou: desce, sem susto
 quebra:()=>pico(junta([chiado(.05,cai(.008),'alto',1800),.8],...[0,.03,.07,.1,.15,.2].map((t,i)=>[corpo(.12,[[1300+(i*733)%1500,1,.02],[3100+(i*911)%1900,.4,.01]]),.5*Math.pow(.84,i),t]))),
 moeda:()=>pico(junta([corpo(.34,[[1046.5,1,.085],[2890,.42,.045],[5640,.2,.022],[8900,.08,.01]]),1],[chiado(.006,cai(.001)),.15])),
 brilho:()=>pico(junta(...[2093,2637,3136,3520,4186,5274].map((f,i)=>[corpo(.5,[[f,1,.1],[f*2.76,.16,.03]]),.6-.06*i,i*.042]))),
 bolha:()=>pico(junta([desliza(.13,sobe(330,1150),(t,u)=>onda(t,Math.min(1,u*.9+.08))),1],[desliza(.1,sobe(520,1500),(t,u)=>onda(t,u)),.5,.09])),
 poca:()=>pico(junta([chiado(.34,t=>Math.min(1,t/.004)*Math.exp(-t/.07),'baixo',2400,1.2,240),1],...[.05,.13,.2,.3].map((t,i)=>[desliza(.07,sobe(240+i*70,700+i*120),(t,u)=>onda(t,u)),.45-.07*i,t]))),
 estoura:()=>pico(junta([chiado(.03,cai(.003),'banda',1500,.6),1],[desliza(.1,sobe(900,240),toque(.03,.001)),.8],[desliza(.06,sobe(500,1300),(t,u)=>onda(t,u)),.4,.12],[desliza(.05,sobe(700,1700),(t,u)=>onda(t,u)),.25,.2])),
 zipe:()=>pico(junta([filtra(desliza(.42,sobe(130,760),(t,u)=>Math.min(1,t/.02)*(1-u)**.6,4),'baixo',700,1.4,5200),.8],[chiado(.42,onda,'banda',600,.9,3600),.6])),
 jato:()=>pico(junta([chiado(1,(t,u)=>Math.min(1,t/.03)*(1-u)**1.2,'banda',700,.7,2600),1],[desliza(.7,(t,u)=>260+900*(1-Math.exp(-t*6)),(t,u)=>Math.min(1,t/.06)*(1-u)**1.5,1.6),.32],[desliza(.2,t=>70+120*Math.exp(-t/.04),toque(.07,.002),2),.9])),
 ima:()=>pico(faz(.75,(t,u)=>(Math.sin(PI2*110*t)+.7*Math.sin(PI2*165*t)+.5*Math.sin(PI2*331*t)+.3*Math.sin(PI2*662*t))*(.55+.45*Math.sin(PI2*(5+16*u)*t))*Math.sin(Math.PI*u)**.8)),
 vira:()=>pico(junta([chiado(.17,(t,u)=>onda(t,u)*(.5+.5*Math.sin(t*330)),'banda',2100,1,3300),.35],[clac(1700,.006),1,.17],[clac(1980,.004),.4,.215],[corpo(.1,[[210,1,.014]]),.5,.17])), // roda no ar e bate na mesa
 solto:()=>pico(clac(2300,.005)),
 clique:()=>pico(clac(1450,.005)),
 /* veículos */
 buzina:()=>{const s=(t,u)=>Math.min(1,t/.012)*Math.min(1,(1-u)*9);let p=0,q=0;return pico(filtra(faz(.15,(t,u)=>{const k=1-.05*u;p+=415*k/SR;q+=523*k/SR;return(Math.tanh(3*Math.sin(PI2*p))+Math.tanh(3*Math.sin(PI2*q)))*s(t,u)}),'banda',1150,.75))}, // bi
 sino:()=>pico(junta(...Array.from({length:7},(_,i)=>[corpo(.75,[[2350,1,.15],[3480,.5,.1],[5210,.3,.05],[1190,.25,.12]]),i===6?1:.5,i*.036]))), // trim
 pedra:()=>pico(corpo(.2,[[700,1,.02]]))};
export const BASE={marimba:392,marimbaA:1046.5,kalimba:523.25,corda:SR/109.5,vibra:523.25,garrafa:261.63,baixo:130.81,moeda:1046.5};
