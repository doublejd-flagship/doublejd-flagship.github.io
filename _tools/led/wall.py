from PIL import Image,ImageEnhance,ImageFilter
import numpy as np, gifenc
from make import led
src=[('subway','/mnt/user-data/uploads/58309234-image.jpg',(0,690,1080,1770)),
     ('snow','/mnt/user-data/uploads/9a3a3b26-image.jpg',(0,680,1080,1760)),
     ('keyring','/mnt/user-data/uploads/77ed9cd4-image.jpg',(110,600,990,1480))]
out=[]
for n,p,box in src:
    im=Image.open(p).convert('RGB').crop(box)
    s=led(im).filter(ImageFilter.UnsharpMask(radius=1,percent=60,threshold=2))
    s.save(f'out_wall_{n}.png')
    q=s.quantize(256,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
    pal=q.getpalette()[:768];P=[tuple(pal[i:i+3]) for i in range(0,768,3)]
    gifenc.write(f'out_wall_{n}.gif',[list(np.array(q).flatten())],P,64,64,[100])
    out.append(s)
c=Image.new('RGB',(3*520+40,520),(30,30,32))
for i,s in enumerate(out): c.paste(s.resize((512,512),Image.NEAREST),(i*530+4,4))
c.save('prev_wall.png')
