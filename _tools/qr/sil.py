import json, math, hashlib
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
M=json.load(open('m.json')); N=len(M)
A='/home/claude/doublejd-flagship.github.io/assets/icon-chunho-512.png'
S=3; OUT=1600; K=OUT/512*S
P5=(153,108,172); PK=(231,78,109); INK=(52,28,72)
D5=(98,52,130); DK=(196,36,80)
def dgrad(t): return tuple(int(D5[i]+(DK[i]-D5[i])*t) for i in range(3))+(255,)
def grad(t): return tuple(int(P5[i]+(PK[i]-P5[i])*t) for i in range(3))+(255,)
def finder(r,c): return (r<7 and c<7) or (r<7 and c>=N-7) or (r>=N-7 and c<7)
src=Image.open(A).convert('RGBA')
mask=src.getchannel('A').filter(ImageFilter.GaussianBlur(6)).point(lambda v:255 if v>110 else 0)
W=int(512*K); maskL=mask.resize((W,W),Image.LANCZOS).filter(ImageFilter.GaussianBlur(2*S)).point(lambda v:255 if v>128 else 0)
sq=252*K; x0=124*K; y0=44*K; mod=sq/(N+6); qx=x0+3*mod; qy=y0+3*mod
mk=np.array(maskL)>0
def rnd(r,c): return int(hashlib.md5(f'{r},{c}'.encode()).hexdigest()[:4],16)/65535
def draw(variant):
    im=Image.new('RGBA',(W,W),(0,0,0,0)); d=ImageDraw.Draw(im)
    if variant=='solid':
        im.paste(Image.new('RGBA',(W,W),grad(.35)),(0,0),maskL)
    else:
        # 바탕 연핑크 실루엣 + 실루엣 외곽선
        im.paste(Image.new('RGBA',(W,W),(255,236,244,255)),(0,0),maskL)
        edge=maskL.filter(ImageFilter.MaxFilter(int(mod*0.9)//2*2+1)); ring=Image.new('L',(W,W),0); ring.paste(edge); 
        e2=np.array(edge)>0; inner=np.array(maskL)>0; rim=Image.fromarray(((e2&~inner)*255).astype('uint8'))
        im.paste(Image.new('RGBA',(W,W),grad(.5)),(0,0),rim)
        # 장식 점(같은 간격, 실루엣 안, QR 칸 밖)
        cols=int(W/mod)+2
        for rr in range(-int(qy/mod)-2, cols):
            for cc in range(-int(qx/mod)-2, cols):
                cx=qx+(cc+.5)*mod; cy=qy+(rr+.5)*mod
                if -3<=rr<N+3 and -3<=cc<N+3: continue
                ix,iy=int(cx),int(cy)
                if not(0<=ix<W and 0<=iy<W) or not mk[iy,ix]: continue
                # 가장자리에서 반칸 안쪽만
                if not all(mk[min(W-1,max(0,int(iy+dy*mod*.45))),min(W-1,max(0,int(ix+dx*mod*.45)))] for dx,dy in ((1,0),(-1,0),(0,1),(0,-1))): continue
                if rnd(rr,cc)<.5:
                    R=mod*.36; d.ellipse([cx-R,cy-R,cx+R,cy+R],fill=grad(min(1,max(0,(cx+cy)/(2*W)))))
    # QR 패널(흰 바탕) + QR
    pad=3*mod
    d.rounded_rectangle([qx-pad,qy-pad,qx+N*mod+pad,qy+N*mod+pad],radius=mod*.8,fill=(255,255,255,255))
    for r in range(N):
        for c in range(N):
            if M[r][c]!='1' or finder(r,c): continue
            x,y=qx+c*mod,qy+r*mod
            d.rounded_rectangle([x+mod*.05,y+mod*.05,x+mod*.95,y+mod*.95],radius=mod*.22,fill=dgrad((c+r)/(2*N)))
    for (r,c) in [(0,0),(0,N-7),(N-7,0)]:
        x,y=qx+c*mod,qy+r*mod
        d.rounded_rectangle([x,y,x+7*mod,y+7*mod],radius=.6*mod,outline=INK+(255,),width=int(mod))
        d.rounded_rectangle([x+2*mod,y+2*mod,x+5*mod,y+5*mod],radius=.3*mod,fill=dgrad(.9))
    return im.resize((OUT,OUT),Image.LANCZOS)
for v,n in [('dots','07_천호실루엣_점.png'),('solid','08_천호실루엣_단색.png')]:
    draw(v).save('out/'+n)
print('ok')
