import numpy as np,cv2,glob,json
from PIL import Image,ImageEnhance
from key2 import key
def led(img):  # PIL RGB → 64 enhanced
    im=img.resize((128,128),Image.LANCZOS).resize((64,64),Image.LANCZOS)
    im=ImageEnhance.Color(im).enhance(1.25);im=ImageEnhance.Contrast(im).enhance(1.15);return im
import gifenc
def save_gif(frames,path,ms):
    big=Image.new('RGB',(64,64*len(frames)))
    for i,f in enumerate(frames): big.paste(f,(0,64*i))
    pal=big.quantize(255,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).getpalette()[:255*3]
    P=[(0,0,0)]+[tuple(pal[i:i+3]) for i in range(0,len(pal),3)]
    pimg=Image.new('P',(1,1));pimg.putpalette([c for t in P for c in t]+[0]*(768-3*len(P)))
    idxs=[]
    for f in frames:
        a=np.array(f);arr=np.array(f.quantize(palette=pimg,dither=Image.Dither.NONE));arr[a.sum(2)<30]=0;idxs.append(arr.flatten().tolist())
    gifenc.write(path,idxs,P,64,64,[max(2,round(ms/10))]*len(frames))
def _old(frames,path,ms):
    big=Image.new('RGB',(64,64*len(frames)))
    for i,f in enumerate(frames): big.paste(f,(0,64*i))
    pal=big.quantize(255,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
    p=pal.getpalette()[:255*3]; p=[0,0,0]+p; p+= [0]*(768-len(p))
    pimg=Image.new('P',(1,1));pimg.putpalette(p)
    q=[]
    for f in frames:
        a=np.array(f);dark=a.sum(2)<30
        qi=f.quantize(palette=pimg,dither=Image.Dither.NONE);arr=np.array(qi);arr[dark]=0;qq=Image.fromarray(arr,'P');qq.putpalette(p);q.append(qq)
    q[0].save(path,save_all=True,append_images=q[1:],duration=ms,loop=0,disposal=1,optimize=False)
if __name__=='__main__':
  fs=sorted(glob.glob('v/f*.png'))
  K={}
  def frame(i):
      if i not in K: K[i]=Image.fromarray(key(cv2.imread(fs[i])[:,:,::-1]).clip(0,255).astype(np.uint8))
      return K[i]
  for fps,name in ((4,'real'),(8,'smooth')):
      idx=[min(len(fs)-1,round(t*24/fps)) for t in range(int(len(fs)/24*fps))]
      fr=[led(frame(i)) for i in idx]
      save_gif(fr,f'out_video_{name}_{len(fr)}f.gif',round(1000/fps))
      print(name,len(fr))
  