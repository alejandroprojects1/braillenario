// Leitor da folha. ler({data,width,height}) -> {estado:'nada'|'parte'|'folha', id, H, bits:[24 x 1|0|null], cantos}
// Medidas em mm na folha A4 deitada. Não usa a cor da tampinha: lê o desenho do adesivo (0 tem furo no meio, 1 não tem).
const CANTOS=[[10,10],[287,10],[287,200],[10,200]];
const lugar=(c,k)=>[27+70*c+(k/3|0)*33,65+(k%3)*37.5];
function homog(P,Q){const M=[];for(let i=0;i<4;i++){const[x,y]=P[i],[u,v]=Q[i];M.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v])}
 for(let i=0;i<8;i++){let p=i;for(let r=i+1;r<8;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;[M[i],M[p]]=[M[p],M[i]];const d=M[i][i];if(Math.abs(d)<1e-9)return null;for(let c=i;c<9;c++)M[i][c]/=d;for(let r=0;r<8;r++)if(r!==i){const f=M[r][i];if(f)for(let c=i;c<9;c++)M[r][c]-=f*M[i][c]}}
 return M.map(r=>r[8]).concat(1)}
const proj=(H,x,y)=>{const w=H[6]*x+H[7]*y+H[8];return[(H[0]*x+H[1]*y+H[2])/w,(H[3]*x+H[4]*y+H[5])/w]};
// manchas escuras com área e momentos (varredura com pilha)
function manchas(B,w,h,min,max){const L=new Int32Array(w*h),st=new Int32Array(w*h),out=[];let id=0;
 for(let s=0;s<w*h;s++)if(B[s]&&!L[s]){id++;let n=0,t=0,sx=0,sy=0,xx=0,yy=0,xy=0,x0=w,x1=0,y0=h,y1=0;st[t++]=s;L[s]=id;const X0=s%w,Y0=s/w|0;
  while(t){const p=st[--t],x=p%w,y=(p/w)|0,a=x-X0,b=y-Y0;n++;sx+=a;sy+=b;xx+=a*a;yy+=b*b;xy+=a*b;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
   if(x&&B[p-1]&&!L[p-1]){L[p-1]=id;st[t++]=p-1}if(x<w-1&&B[p+1]&&!L[p+1]){L[p+1]=id;st[t++]=p+1}if(y&&B[p-w]&&!L[p-w]){L[p-w]=id;st[t++]=p-w}if(y<h-1&&B[p+w]&&!L[p+w]){L[p+w]=id;st[t++]=p+w}}
  if(n>=min&&n<=max){const mx=sx/n,my=sy/n;out.push({id,n,x:mx+X0,y:my+Y0,cxx:xx/n-mx*mx+1/12,cyy:yy/n-my*my+1/12,cxy:xy/n-mx*my,x0,x1,y0,y1})}}
 return{L,out}}
function ler(img){const w=img.width,h=img.height,D=img.data,V=new Uint8Array(w*h);
 for(let i=0,p=0;i<V.length;i++,p+=4)V[i]=Math.max(D[p],D[p+1],D[p+2]); // o canal mais claro: plástico colorido fica claro, tinta preta fica escura
 const at=(x,y)=>{x|=0;y|=0;return x<0||y<0||x>=w||y>=h?-1:V[y*w+x]};
 const I=new Float64Array((w+1)*(h+1));for(let y=0;y<h;y++){let s=0;for(let x=0;x<w;x++){s+=V[y*w+x];I[(y+1)*(w+1)+x+1]=I[y*(w+1)+x+1]+s}}
 let melhor=null,parte=0;const B=new Uint8Array(w*h),lado=Math.max(w,h);
 for(const[dv,k]of[[50,.72],[28,.8],[80,.6]]){const r=lado/dv|0;
  for(let y=0;y<h;y++){const a=Math.max(0,y-r),b=Math.min(h,y+r+1);for(let x=0;x<w;x++){const c=Math.max(0,x-r),d=Math.min(w,x+r+1);
   B[y*w+x]=V[y*w+x]<k*(I[b*(w+1)+d]-I[a*(w+1)+d]-I[b*(w+1)+c]+I[a*(w+1)+c])/((b-a)*(d-c))?1:0}}
  const cs=manchas(B,w,h,40,(lado/18)**2).out,S=[],T=[],X=[];
  for(const c of cs){const q=(c.cxx*c.cyy-c.cxy*c.cxy)*144/(c.n*c.n),e=(c.cxx+c.cyy)/2,g=Math.hypot((c.cxx-c.cyy)/2,c.cxy);if((e+g)/(e-g)>7)continue;
   if(q>.93&&q<1.2)S.push(c);else if(q>1.25&&q<2.9){let m=0;const i=c.x|0,j=c.y|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)m+=B[(j+a)*w+i+b]?0:1;(m>=5?T:X).push(c)}else if(q>=1.2&&q<=1.25)X.push(c)}
  parte=Math.max(parte,S.filter(s=>S.filter(o=>o!==s&&Math.abs(o.n/s.n-1)<.4).length).length?1:0);
  // com borrão o furo some: aí qualquer quadrado pode ser o primeiro canto, e o número da folha decide a posição
  for(const t of T.concat(X,S.slice().sort((a,b)=>b.n-a.n).slice(0,30))){const cheio=!T.includes(t);if(cheio&&melhor)break;const A=cheio?t.n:t.n/.84,P=S.filter(s=>s.n>A*.33&&s.n<A*3).sort((a,b)=>Math.abs(Math.log(a.n/A))-Math.abs(Math.log(b.n/A))).slice(0,22);
   for(const a of P)for(const b of P){if(a===b)continue;const ax=a.x-t.x,ay=a.y-t.y,bx=b.x-t.x,by=b.y-t.y,la=Math.hypot(ax,ay),lb=Math.hypot(bx,by),R=la/lb;
    if(R<.75||R>2.7||(ax*by-ay*bx)/(la*lb)<.5||lb<Math.sqrt(A)*12)continue;
    for(const c of P){if(c===a||c===b||Math.hypot(c.x-a.x-b.x+t.x,c.y-a.y-b.y+t.y)>lb*.7)continue;
     const Q=[t,a,c,b].map(p=>[p.x+.5,p.y+.5]),H=homog(CANTOS,Q);if(!H)continue;const v=confere(H,cheio);if(v&&(!melhor||v.nota>melhor.nota))melhor={...v,H,cantos:Q}}}}
  if(melhor&&melhor.id)break}
 function confere(H,cheio){const g=(x,y)=>at(...proj(H,x,y));let nota=0;
  for(let i=0;i<4;i++){const[x,y]=CANTOS[i],o=1.9,f=4.4,e=[[-1,-1],[1,-1],[1,1],[-1,1]];let s=0,c=0;const lad=[[0,-f],[0,f],[x<100?-f:f,0]].map(([a,b])=>g(x+a,y+b));if(lad.some(v=>v<0))return null;const cl=Math.max(...lad);
   for(const[a,b]of e)if(g(x+a*o*(i?1:1.25),y+b*o*(i?1:1.25))<cl*.68)s++;for(const l of lad)if(l>cl*.45)c++;if(s<3||c<2)return null;if(!i&&!cheio&&g(x,y)<cl*.45)return null;nota+=s+c}
  let c=0;for(let i=0;i<16;i++){const x=36+i*15,cl=Math.max(g(x-7,200),g(x+7,200),g(x,204)),m=(g(x,200)+g(x-.7,200)+g(x+.7,200)+g(x,199.2)+g(x,200.8))/5;c=c*2+(m<cl*.6?1:0)}
  const id=c>>6,ok=id>32&&id<162&&(id*37+11)%64===(c&63);return ok?{nota,id}:null}
 if(!melhor)return{estado:parte?'parte':'nada'};
 const bits=[],pos=[];for(let c=0;c<4;c++)for(let k=0;k<6;k++){const r=simbolo(melhor.H,...lugar(c,k));bits.push(r.bit);pos.push(r.pos)}
 function simbolo(H,X,Y){const mm=21,e=2.5,N=mm*2*e|0,p=new Uint8Array(N*N),F=0;
  const J=[[-.13,-.13],[.13,-.13],[-.13,.13],[.13,.13]];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){let s=0;for(const[a,b]of J)s+=Math.max(0,at(...proj(H,X-mm+(i+.5)/e+a,Y-mm+(j+.5)/e+b)));p[j*N+i]=s/4}
  const so=Uint8Array.from(p).sort(),cl=so[N*N*.95|0]||1,b=new Uint8Array(N*N),vt=[0,0],ce=[null,null];
  const J2=new Float64Array((N+1)*(N+1)),me=new Float32Array(N*N),z=9;for(let y=0;y<N;y++){let s=0;for(let x=0;x<N;x++){s+=p[y*N+x];J2[(y+1)*(N+1)+x+1]=J2[y*(N+1)+x+1]+s}}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=Math.max(0,y-z),d=Math.min(N,y+z+1),c=Math.max(0,x-z),f=Math.min(N,x+z+1);me[y*N+x]=(J2[d*(N+1)+f]-J2[a*(N+1)+f]-J2[d*(N+1)+c]+J2[a*(N+1)+c])/((d-a)*(f-c))}
  // 16 cortes pelo claro da folha e 9 cortes pela média ao redor (para sombra que passa no meio do adesivo)
  for(let q=0;q<25;q++){const t=cl*(.08+q*.036),u=.4+(q-16)*.055;let any=0;for(let i=0;i<N*N;i++)any|=b[i]=p[i]<(q<16?t:u*me[i])?1:0;if(!any)continue;const{L,out}=manchas(b,N,N,60,900);
   for(const m of out){if(m.x0<1||m.y0<1||m.x1>N-2||m.y1>N-2)continue;const dx=(m.x+.5)/e-mm,dy=(m.y+.5)/e-mm;if(Math.hypot(dx,dy)>12)continue;
    // enche o furo: tudo dentro da caixa que não chega na borda dela
    const bw=m.x1-m.x0+3,bh=m.y1-m.y0+3,f=new Uint8Array(bw*bh),st=[0];f[0]=2;for(let y=0;y<bh;y++)for(let x=0;x<bw;x++)if(L[(y+m.y0-1)*N+x+m.x0-1]===m.id)f[y*bw+x]=1;
    while(st.length){const s=st.pop(),x=s%bw;for(const o of[x?s-1:-1,x<bw-1?s+1:-1,s-bw,s+bw])if(o>=0&&o<bw*bh&&!f[o]){f[o]=2;st.push(o)}}
    let n=0,fu=0,sx=0,sy=0,xx=0,yy=0,xy=0,ti=0;for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const v=f[y*bw+x];if(v===2)continue;n++;if(!v)fu++;else ti+=p[(y+m.y0-1)*N+x+m.x0-1];sx+=x;sy+=y;xx+=x*x;yy+=y*y;xy+=x*y}
    ti/=n-fu;const mx=sx/n,my=sy/n,a=xx/n-mx*mx,d=yy/n-my*my,o=xy/n-mx*my,u=(a+d)/2,g=Math.hypot((a-d)/2,o),raz=Math.sqrt((u+g)/Math.max(.1,u-g)),comp=4*Math.sqrt(u+g)/e,qe=(a*d-o*o)*16*Math.PI**2/(n*n);
    if(comp<8||comp>20.5)continue;const an=[];for(let y=-4;y<bh+4;y++)for(let x=-4;x<bw+4;x++){const X=x+m.x0-1,Y=y+m.y0-1;if(X<0||Y<0||X>=N||Y>=N||(x>=0&&y>=0&&x<bw&&y<bh&&f[y*bw+x]!==2))continue;const z=((x-mx)**2*d-2*(x-mx)*(y-my)*o+(y-my)**2*a)/(a*d-o*o);if(z<9)an.push(p[Y*N+X])}
    an.sort((a,b)=>a-b);if(!an.length||ti>an[an.length*.75|0]*.62)continue;const ff=fu/n;let bit=-1;if(ff>.07&&ff<.65&&qe<1.15&&raz<1.9)bit=0;else if(ff<.02&&comp>10.8&&raz>1.75&&raz<6&&qe<2)bit=1;if(bit<0)continue;vt[bit]++;ce[bit]=[X+dx,Y+dy]}}
  const g=vt[0]>=2&&vt[0]*2.5>=vt[1]?0:1;return vt[g]>=2?{bit:g,pos:ce[g]}:{bit:null,pos:[X,Y]}}
 return{estado:'folha',id:melhor.id,H:melhor.H,cantos:melhor.cantos,bits,pos}}
