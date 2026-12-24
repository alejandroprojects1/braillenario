# python giro.py <quadros do gerador/giro.py> <k_*.png do gerador/capa.py> : monta as tiras do giro e as figuras transparentes em img/
import cv2,numpy as np,sys
def limpa(i,f,borda):
    i=i.astype('float32'); a=i[...,3]/255; h,w=a.shape; so=i[...,:3].max(2)<14 # sombra: preta; clareia, tira o véu e some na borda
    y,x=np.mgrid[:h,:w]; d=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y))/borda; a=np.where(so,np.clip(a-.07,0,1)*f*np.clip(d,0,1)**1.3,a); i[...,3]=a*255; return i
def menor(i,w,h):
    p=i.copy(); p[...,:3]*=p[...,3:]/255; p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA); p[...,:3]=np.where(p[...,3:]>0,p[...,:3]*255/np.maximum(p[...,3:],1e-3),0); return np.clip(p,0,255).astype('uint8')
for c in('azul','amar','verm','verde'):
    cv2.imwrite(f'img/giro_{c}.webp',np.hstack([menor(limpa(cv2.imread(f'{sys.argv[1]}/{c}{n:02d}.png',-1),.62,60),224,240) for n in range(11)]),[64,80])
for n in('capa','m1','m2','m3','m4'):
    i=limpa(cv2.imread(f'{sys.argv[2]}/k_{n}.png',-1),.7,70); w=1400 if n=='capa' else 460; cv2.imwrite('img/heroi.webp' if n=='capa' else f'img/{n}.webp',menor(i,w,int(w*i.shape[0]/i.shape[1])),[64,82])
