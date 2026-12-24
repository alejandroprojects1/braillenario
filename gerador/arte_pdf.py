# python arte_pdf.py <pasta com os k_*.png do capa.py> : figuras com fundo transparente para a capa e as aberturas da apostila
import cv2,numpy as np,sys
for n in('capa','m1','m2','m3','m4'):
    i=cv2.imread(f'{sys.argv[1]}/k_{n}.png',-1).astype('float32'); a=i[...,3]/255; h,w=a.shape; so=i[...,:3].max(2)<14
    y,x=np.mgrid[:h,:w]; d=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y))/70; d=np.minimum(d,(w-1-x)/(420 if n=='capa' else 70)); a=np.where(so,np.clip(a-.07,0,1)*.7*np.clip(d,0,1)**1.3,a); i[...,3]=a*255
    k=min(1,(2400 if n=='capa' else 1300)/w); i[...,:3]*=a[...,None]; i=cv2.resize(i,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); i[...,:3]=np.where(i[...,3:]>0,i[...,:3]*255/np.maximum(i[...,3:],1e-3),0)
    cv2.imwrite(f'arte/{n}_t.webp',np.clip(i,0,255).astype('uint8'),[64,88]); print(n,(w,h),i.shape)
