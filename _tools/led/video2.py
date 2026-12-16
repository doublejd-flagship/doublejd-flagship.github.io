import numpy as np,cv2,glob
from PIL import Image
from scipy import ndimage as ndi
from key2 import key
from make import led,save_gif
fs=sorted(glob.glob('vf/f*.png'));H,W=360,640
K=[];B=[]
for f in fs:
    a=cv2.imread(f)[:,:,::-1];o=key(a)
    m=o.sum(2)>40;lab,n=ndi.label(m)
    if n:
        af=a.astype(np.float32);mx=af.max(2);mn=af.min(2);sat=(mx-mn)/np.maximum(mx,1)
        sz=ndi.sum(m,lab,range(1,n+1));ms=ndi.mean(sat,lab,range(1,n+1))
        ok=[k for k in range(n) if ms[k]>.16 and sz[k]>=120];big=max([sz[k] for k in ok],default=0)
        keep=[k+1 for k in ok if sz[k]>=big*.1];m=np.isin(lab,keep)
        o=o*m[...,None]
    K.append(o.clip(0,255).astype(np.uint8))
    ys,xs=np.where(m)
    if len(xs)>50:
        x0,x1=np.percentile(xs,[1,99]);y0,y1=np.percentile(ys,[1,99]);B.append([x0,y0,x1,y1])
    else: B.append(B[-1] if B else [W/2-60,H/2-60,W/2+60,H/2+60])
B=np.array(B,float)
cx=(B[:,0]+B[:,2])/2;cy=(B[:,1]+B[:,3])/2;s=np.maximum(B[:,2]-B[:,0],B[:,3]-B[:,1])*1.3
s=np.clip(s,105,H)
def smooth(v,a=.08):
    f=v.copy()
    for i in range(1,len(v)): f[i]=f[i-1]+(v[i]-f[i-1])*a
    for i in range(len(v)-2,-1,-1): f[i]=f[i+1]+(f[i]-f[i+1])*(1-a)+0*0 if False else f[i+1]+(f[i]-f[i+1])*1
    g=f.copy()
    for i in range(len(v)-2,-1,-1): g[i]=g[i+1]+(f[i]-g[i+1])*a
    return (f+g)/2
cx,cy,s=smooth(cx),smooth(cy),smooth(s)
def crop(i):
    S=min(H,s[i]);x=np.clip(cx[i]-S/2,0,W-S);y=np.clip(cy[i]-S/2+S*.04,0,H-S)
    return Image.fromarray(K[i]).crop((int(x),int(y),int(x+S),int(y+S)))
for fps,name in ((4,'real'),(8,'smooth')):
    idx=[min(len(fs)-1,round(t*24/fps)) for t in range(int(len(fs)/24*fps))]
    fr=[led(crop(i)) for i in idx]
    save_gif(fr,f'out_video_{name}_{len(fr)}f.gif',round(1000/fps));print(name,len(fr))
