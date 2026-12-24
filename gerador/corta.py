import cv2,numpy as np,glob,os
for f in sorted(glob.glob('bit/[a-z]*[01].png')):
    n=os.path.basename(f)
    if n.startswith('r_'): continue
    im=cv2.imread(f,-1); a=im[...,3]; v=im[...,:3].max(2)
    m=((a>200)&(v>12)).astype('uint8'); k,l,s,_=cv2.connectedComponentsWithStats(m); i=1+s[1:,4].argmax()
    h=cv2.convexHull(cv2.findNonZero((l==i).astype('uint8'))); M=np.zeros((a.shape[0]*4,a.shape[1]*4),'uint8'); cv2.fillConvexPoly(M,h*4,255)
    M=cv2.resize(M,a.shape[::-1],interpolation=cv2.INTER_AREA); im[...,3]=np.where(M>0,M,0)
    x,y,w,hh=cv2.boundingRect(h); cv2.imwrite('bit/r_'+n,im[y:y+hh,x:x+w]); print(n,w,hh)
