# python arte.py <pasta dos k_*.png do capa.py> : põe fundo branco e salva em arte/
import cv2,numpy as np,sys,os
for n in('capa','m1','m2','m3','m4'):
    f=f'{sys.argv[1]}/k_{n}.png'
    if not os.path.exists(f): f=f'{sys.argv[1]}/k_m1.png'
    i=cv2.imread(f,-1).astype('float32'); a=i[...,3:]/255; a=np.clip((a-.05)/.95,0,1)
    h,w=a.shape[:2]; m=int(h*.05); r=np.minimum.reduce([np.minimum(np.arange(w),np.arange(w)[::-1])[None].repeat(h,0),np.minimum(np.arange(h),np.arange(h)[::-1])[:,None].repeat(w,1)])[...,None]/m; esc=i[...,:3].max(2,keepdims=True)<8
    a=np.where(esc,a*np.clip(r,0,1),a); cv2.imwrite(f'arte/{n}.jpg',np.clip(i[...,:3]*a+255*(1-a),0,255).astype('uint8'),[1,90])
