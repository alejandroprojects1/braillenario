# python estragar.py <entrada> <saida> : piora as fotos (borrão, ruído, pouca luz, estouro, baixa resolução, jpeg)
import cv2,numpy as np,glob,os,sys,shutil
a,b=sys.argv[1:3]; os.makedirs(b,exist_ok=True)
for n,f in enumerate(sorted(glob.glob(a+'/*.jpg'))):
    j=f[:-3]+'json'
    if not os.path.exists(j): continue
    r=np.random.default_rng(n); im=cv2.imread(f).astype('float32')/255
    im=cv2.resize(im,None,fx=r.uniform(.75,1),fy=1) if 0 else im; k=r.uniform(.7,1); im=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
    im=cv2.GaussianBlur(im,(0,0),r.uniform(.4,1.5))
    if n%3==0: m=r.integers(3,6); K=np.zeros((m,m),'float32'); np.fill_diagonal(K,1/m); im=cv2.filter2D(im,-1,K)
    im=np.clip(im*[.3,.55,1.35,1][n%4],0,1)*np.array([r.uniform(.75,1),1,r.uniform(.85,1)]); im+=r.normal(0,r.uniform(.01,.04),im.shape)
    s=os.path.basename(f); cv2.imwrite(f'{b}/{s}',np.clip(im*255,0,255),[1,int(r.integers(45,85))]); shutil.copy(j,b)
