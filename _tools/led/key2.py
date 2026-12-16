import numpy as np,cv2
from scipy import ndimage as ndi
def key(a):
    a=a.astype(np.float32)
    mx=a.max(2);mn=a.min(2);sat=(mx-mn)/np.maximum(mx,1);L=a.mean(2)
    cand=((sat<.075)&(L<222)).astype(np.float32)
    # 1차 바탕 추정 → 차이 큰 것 빼고 다시
    for it in range(2):
        w=cv2.GaussianBlur(cand,(0,0),22);bg=cv2.GaussianBlur(a*cand[...,None],(0,0),22)/np.maximum(w[...,None],1e-4)
        d=np.abs(a-bg).sum(2)
        cand=cand*(d<30)
    d=cv2.GaussianBlur(d,(0,0),1.0)
    fg=(d>34)|(sat>.2)
    fg=ndi.binary_opening(fg,iterations=1)
    fg=ndi.binary_closing(fg,iterations=3)
    fg=ndi.binary_fill_holes(fg)
    lab,n=ndi.label(fg)
    if n:
        sz=ndi.sum(fg,lab,range(1,n+1));keep=[i+1 for i,s in enumerate(sz) if s>600]
        fg=np.isin(lab,keep)
    al=cv2.GaussianBlur(fg.astype(np.float32),(0,0),1.2)
    return a*al[...,None]
if __name__=='__main__':
    from PIL import Image
    c=Image.new('RGB',(5*240,2*240))
    for j,i in enumerate((1,40,80,120,150,200,250,300,330,361)):
        a=cv2.imread('v/f%03d.png'%i)[:,:,::-1];o=key(a).clip(0,255).astype(np.uint8)
        c.paste(Image.fromarray(o).resize((240,240)),((j%5)*240,(j//5)*240))
    c.save('ksheet2.png')
