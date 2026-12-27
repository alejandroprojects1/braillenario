# python3 logos.py : desenha os nomes dos dois jogos em SVG (precisa de fonttools e brotli)
# A bolinha do i é uma tampinha fechada, com 1. O o final é uma tampinha oca, o 0. As letras saem da Gabarito
import math,os,sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
A=os.path.dirname(os.path.abspath(__file__));f=instantiateVariableFont(TTFont(A+'/gabarito.woff2'),{'wght':800});G=f.getGlyphSet();C=f.getBestCmap()
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.boundsPen import BoundsPen
def contornos(ch):
    p=DecomposingRecordingPen(G);G[C[ord(ch)]].draw(p);L=[];a=[]
    for op in p.value:
        a.append(op)
        if op[0] in('closePath','endPath'):L.append(a);a=[]
    return L
def caixa(c):
    b=BoundsPen(None)
    for n,a in c:getattr(b,n)(*a)
    return b.bounds
def risca(cs,x):
    p=SVGPathPen(None,lambda v:str(round(v)))
    t=TransformPen(p,(1,0,0,-1,x,0))
    for c in cs:
        for n,a in c:getattr(t,n)(*a)
    return p.getCommands()
CORES={'amar':('#ffc62e','#c98600'),'verm':('#ee3a30','#a3130c'),'mel':('#ffd75e','#b87f00')}
def onda(r,n=26,k=.045):
    P=[];
    for i in range(n*2):
        a=math.pi*i/n;q=r*(1+(k if i%2 else -k)*.5);P.append((q*math.cos(a),q*math.sin(a)))
    d='M%.1f %.1f'%((P[-1][0]+P[0][0])/2,(P[-1][1]+P[0][1])/2)
    for i,(x,y) in enumerate(P):
        X,Y=P[(i+1)%len(P)];d+='Q%.1f %.1f %.1f %.1f'%(x,y,(x+X)/2,(y+Y)/2)
    return d+'z'
def tampa(cls,x,y,r,cor,v,fundo):
    c,e=CORES[cor];o=onda(r);um=contornos(str(v));L=[caixa(q) for q in um];x0,y0,x1,y1=min(b[0] for b in L),min(b[1] for b in L),max(b[2] for b in L),max(b[3] for b in L);k=r*(.98 if v else .8)/(y1-y0)
    n=f'<path transform="scale({k:.3f}) translate({-(x0+x1)/2:.0f} {(y0+y1)/2:.0f})" fill="#14161b" d="{risca(um,0)}"/>'
    if v:m=f'<circle r="{r*.76:.1f}" fill="#fff"/>'+n
    else:m=f'<circle r="{r*.7:.1f}" fill="{e}"/><circle cy="{r*.07:.1f}" r="{r*.6:.1f}" fill="#fff"/><circle cy="{r*.07:.1f}" r="{r*.6:.1f}" fill="{e}" opacity=".16"/>'+n.replace('scale(',f'translate(0 {r*.07:.1f}) scale(')
    return f'<g transform="translate({x:.1f} {y:.1f})"><g class="{cls}"><path fill="{e}" transform="translate(0 {r*.13:.1f})" d="{o}"/><g class="giro"><path fill="{c}" d="{o}"/>{m}</g></g></g>'
def nome(txt,partes,tampas,fundo,incl=0,aperto=-34):
    # partes: [(quantas letras, cor)]; tampas: {posição da letra: (cor, valor)}
    x=0;letras=[];caps=[];cor=[c for n,c in partes for _ in range(n)];fim=0
    for i,ch in enumerate(txt):
        w=f['hmtx'][C[ord(ch)]][0];cs=contornos(ch)
        if i in tampas:
            q,v=tampas[i]
            if ch=='i':
                cs.sort(key=lambda c:-caixa(c)[3]);b=caixa(cs[0]);cs=cs[1:];r=(b[2]-b[0])/2*1.55;y=caixa(cs[0])[3]+r*1.02+22;caps.append(('um',x+(b[0]+b[2])/2,-y,r,q,1))
                letras.append((cor[i],risca(cs,x)))
            else:
                b=[caixa(c) for c in cs];x0=min(k[0] for k in b);x1=max(k[2] for k in b);y0=min(k[1] for k in b);y1=max(k[3] for k in b);r=(y1-y0)/2*1.07;caps.append(('zero',x+x0+r*.99,-(y0+y1)/2,r,q,0));w=x0+r*2
        else:letras.append((cor[i],risca(cs,x)))
        x+=w+aperto
    por={}
    for c,d in letras:por[c]=por.get(c,'')+d
    tudo=''.join(por.values());E=46
    s=''.join(f'<use href="#{ID}" y="{k}"/>' for k in range(10,E+1,9));corpo=f'<g fill="{fundo}"><path id="{ID}" d="{tudo}"/>{s}</g>'+''.join(f'<path fill="{c}" d="{d}"/>' for c,d in por.items())
    W=x-aperto+14;alto=max([780]+[-c[2]+c[3] for c in caps])+12;b=E+22
    skew=f' transform="skewX({-incl})"' if incl else '';dx=math.tan(math.radians(incl))*alto
    fora=''.join(tampa(k[0],k[1]-math.tan(math.radians(incl))*k[2] if incl else k[1],k[2],k[3],k[4],k[5],fundo) for k in caps)
    x0=min(caixa(c)[0] for c in contornos(txt[0]))-math.tan(math.radians(incl))*E;x1=max(k[1]-math.tan(math.radians(incl))*k[2]+k[3] for k in caps) # encosta nas duas beiradas, para alinhar com o slogan
    return f'<svg viewBox="{x0:.0f} {-alto:.0f} {x1-x0+3:.0f} {alto+b:.0f}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g{skew}>{corpo}</g>{fora}</svg>'
ID='';L={}
ID='lb';L['bincarro']=nome('Bincarro',[(8,'#fff')],{1:('verm',1),7:('amar',0)},'#0b3f9e',incl=8)
ID='ln';L['braillenario']=nome('Braillenário',[(7,'#fff'),(5,'#ffd75e')],{3:('mel',1),10:('mel',1),11:('mel',0)},'#0000004d',incl=0)
for k,v in L.items():open(f'{A}/arte/logo-{k}.svg','w').write(v);print(k,len(v))
