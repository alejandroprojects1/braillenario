// O traçado da pista: curvas, morros, ladeira, subida e montanha-russa. Cada um tem um lugar na pista e chega andando.
// A pista de verdade continua reta; a câmera é que vê tudo deslocado (modelos.js, project_vertex). Por isso a sombra e as batidas não mudam.
import {PER,NPER,DPER,CURVA} from './modelos.js';
const Z0=4; // amostras atrás do jogador
const sm=u=>u<=0?0:u>=1?1:u*u*(3-2*u),dsm=u=>u<=0||u>=1?0:6*u*(1-u),lim=(v,a,b)=>Math.max(a,Math.min(b,v));
// trechos com subida ou descida grande. h: altura; d: inclinação. saltos: onde o carro decola sozinho, a força e o tempo no ar
const ONDA=42,ALT=4.2;
export const FORMA={
 ladeira:{L:96,h:x=>-25*sm(x/96),d:x=>-25*dsm(x/96)/96,saltos:[]},
 subida:{L:96,h:x=>23*sm(x/96),d:x=>23*dsm(x/96)/96,saltos:[{x:79,v:14.5,giros:2,t:.8}]},
 ondas:{L:ONDA*3,h:x=>x<=0||x>=ONDA*3?0:ALT/2*(1-Math.cos(x/ONDA*Math.PI*2)),d:x=>x<=0||x>=ONDA*3?0:ALT*Math.PI/ONDA*Math.sin(x/ONDA*Math.PI*2),saltos:[0,1,2].map(k=>({x:ONDA*(k+.5)-2.5,v:10.5,giros:1,t:.58}))}};
export const PF={c:[],h:[],g:0,incl:0,mola:0}; // curvas, morros, quanto aparecem (0 no desafio) e a inclinação debaixo do carro
let lc=1,lh=1;
export function plano(){PF.c.length=PF.h.length=0;PF.g=PF.incl=PF.mola=0;PER.value.fill(0)}
// dentro do túnel a curva é mais aberta, para a parede não esconder a pista
const teto=(s,TRE)=>{let m=1;for(const t of TRE)if(t.tipo==='tunel')m=Math.min(m,1-lim(Math.min(s-t.a+16,t.b+16-s)/16,0,1));return .0024+m*.01};
function curva(s,TRE){let k=0;for(const c of PF.c)if(s>c.a&&s<c.b)k+=c.k*sm(Math.min(s-c.a,c.b-s)/((c.b-c.a)*.34));if(!k)return 0;const t=teto(s,TRE);return t>.01?k:lim(k,-t,t)}
// refaz as amostras em volta do jogador: começa em zero, sem inclinação para o lado, e soma para a frente e para trás
export function perfil(s,TRE){const V=PER.value,g=PF.g,E=[];PF.c=PF.c.filter(c=>c.b>s-26);PF.h=PF.h.filter(c=>c.b>s-26);const T=TRE.filter(t=>FORMA[t.tipo]);
 const alt=q=>{let h=0;for(const m of PF.h)h+=m.q*sm((q-m.a)/(m.b-m.a));h*=g;for(const t of T)h+=FORMA[t.tipo].h(q-t.a);return h},inc=q=>{let h=0;for(const m of PF.h)h+=m.q*dsm((q-m.a)/(m.b-m.a))/(m.b-m.a);h*=g;for(const t of T)h+=FORMA[t.tipo].d(q-t.a);return h};
 const h0=alt(s);for(const d of[1,-1]){let x=0,th=0;for(let i=Z0;i>=0&&i<NPER;i+=d){const q=(i-Z0)*DPER,j=i*4;if(i!==Z0){const k=2*g*curva(s+q-d*DPER/2,TRE);x+=d*th*DPER+k*DPER*DPER/2;th+=d*k*DPER}V[j]=x;V[j+1]=alt(s+q)-h0;V[j+2]=th;V[j+3]=inc(s+q)}}
 PF.incl=V[Z0*4+3];PF.mola=(inc(s+2)-inc(s-2))/4;return g*curva(s,TRE)}
// a mesma conta que a placa de vídeo faz: quanto a pista desvia para o lado (0) ou para cima (1) num ponto z
const le=(z,n)=>{const V=PER.value,q=lim(-z/DPER+Z0,0,NPER-1.001),i=q|0,f=q-i,f2=f*f,f3=f2*f,a=i*4+n,b=a+4;return V[a]*(2*f3-3*f2+1)+V[b]*(3*f2-2*f3)+DPER*(V[a+2]*(f3-2*f2+f)+V[b+2]*(f3-f2))};
export const altura=z=>le(z,1),lateral=z=>le(z,0);
// desenha o traçado até o próximo desafio. Perto do loop e da pista dividida é reto e plano
export function relevo(de,ate,v,TRE){const sorte=(a,b)=>a+Math.random()*(b-a),fora=(a,b,L)=>L.find(([x,y])=>b>x&&a<y);
 const reto=TRE.filter(t=>t.tipo==='loop'||t.tipo==='divide').map(t=>[t.a-(t.tipo==='loop'?34:58),t.b+10]),raso=TRE.filter(t=>FORMA[t.tipo]).map(t=>[t.a-14,t.b+8]).concat(reto);
 for(let p=Math.max(de,...PF.c.map(c=>c.b)),n=0;n<40&&p<ate-34;n++){const L=Math.min(ate-p,Math.max(40,v*sorte(1.6,2.7))),f=fora(p,p+L,reto);if(f){if(f[0]-p>36){PF.c.push({a:p,b:f[0],k:lc*sorte(.0016,.003)});lc=-lc}p=f[1];continue}PF.c.push({a:p,b:p+L,k:lc*sorte(.0019,.0043)*(v>27?.86:1)});if(Math.random()<.86)lc=-lc;p+=L+(Math.random()<.4?0:sorte(3,v*.5))}
 // morro: quanto mais rápido, mais suave, para sempre dar tempo de ver o que vem atrás dele
 const q=lim(25/Math.pow(1.42*v+10,2)-2*CURVA,.005,.018);
 for(let p=Math.max(de,...PF.h.map(c=>c.b)),n=0;n<40&&p<ate-40;n++){let L=Math.min(ate-p,Math.max(46,v*2.2)*sorte(.9,1.25));const f=fora(p,p+L,raso);if(f){if(f[0]-p<40){p=f[1];continue}L=f[0]-p}PF.h.push({a:p,b:p+L,q:lh*Math.min(q*L*L/6*sorte(.75,1),.27*L/1.5)});lh=-lh;p+=L+(Math.random()<.5?0:sorte(2,12))}}
