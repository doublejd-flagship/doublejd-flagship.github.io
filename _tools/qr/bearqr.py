import json, math, hashlib, sys
import numpy as np, cv2
from PIL import Image, ImageDraw
M=json.load(open('m.json')); N=len(M)
S=3; mod=14*S
P5=(153,108,172); PK=(231,78,109)
D5=(98,52,130); DK=(196,36,80)
def g(t,a,b): t=max(0,min(1,t)); return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))+(255,)
def finder(r,c): return (r<7 and c<7) or (r<7 and c>=N-7) or (r>=N-7 and c<7)
def rnd(r,c): return int(hashlib.md5(f'{r},{c}'.encode()).hexdigest()[:4],16)/65535
def make(gap, R, ear_r, ear_off, deco_light, name):
    C=N/2  # center in module units
    span=int(R+ear_r+ear_off+6)
    W=int((2*span)*mod); off=span*mod - C*mod  # QR origin offset
    im=Image.new('RGBA',(W,W),(0,0,0,0)); d=ImageDraw.Draw(im)
    ears=[(-ear_off*.72, -ear_off*.72),(ear_off*.72,-ear_off*.72)]  # relative to center (unit modules)
    def inside(x,y):  # module-space coords relative to center
        if x*x+y*y<=R*R: return True
        for ex,ey in ears:
            if (x-ex)**2+(y-ey)**2<=ear_r*ear_r: return True
        return False
    # 바탕(흰) 곰 실루엣
    for ex,ey in ears+[(0,0)]:
        rr=(ear_r if (ex,ey)!=(0,0) else R)+.6
        cx,cy=off+(C+ex)*mod, off+(C+ey)*mod
        d.ellipse([cx-rr*mod,cy-rr*mod,cx+rr*mod,cy+rr*mod],fill=(255,255,255,255))
    # 장식 점
    lo=-span; hi=span
    for r in range(int(-span-C), int(span+C)):
        for c in range(int(-span-C), int(span+C)):
            if -gap<=r<N+gap and -gap<=c<N+gap: continue
            x,y=c+.5-C, r+.5-C
            if not inside(x,y): continue
            if rnd(r,c)<.48:
                cx,cy=off+(c+.5)*mod, off+(r+.5)*mod; rr=mod*.4
                col=g((x+y)/(2*R)+.5, P5, PK) if deco_light else g((x+y)/(2*R)+.5, D5, DK)
                d.ellipse([cx-rr,cy-rr,cx+rr,cy+rr],fill=col)
    # 귀 속 핑크
    for ex,ey in ears:
        cx,cy=off+(C+ex)*mod, off+(C+ey)*mod; rr=ear_r*.5*mod
        d.ellipse([cx-rr,cy-rr,cx+rr,cy+rr],fill=(255,196,214,255))
    # QR
    for r in range(N):
        for c in range(N):
            if M[r][c]!='1' or finder(r,c): continue
            cx,cy=off+(c+.5)*mod, off+(r+.5)*mod; rr=mod*.45
            d.ellipse([cx-rr,cy-rr,cx+rr,cy+rr],fill=g((c+r)/(2*N),D5,DK))
    for (r,c) in [(0,0),(0,N-7),(N-7,0)]:
        x,y=off+c*mod,off+r*mod
        d.rounded_rectangle([x,y,x+7*mod,y+7*mod],radius=.6*mod,outline=(52,28,72,255),width=int(mod))
        d.rounded_rectangle([x+2*mod,y+2*mod,x+5*mod,y+5*mod],radius=.3*mod,fill=g(.9,D5,DK))
    # 외곽선
    out=Image.new('L',(W,W),0); od=ImageDraw.Draw(out)
    for ex,ey in ears+[(0,0)]:
        rr=(ear_r if (ex,ey)!=(0,0) else R)+.6
        cx,cy=off+(C+ex)*mod, off+(C+ey)*mod
        od.ellipse([cx-rr*mod,cy-rr*mod,cx+rr*mod,cy+rr*mod],fill=255)
    a=np.array(out); k=int(mod*.7); dil=cv2.dilate(a,np.ones((k,k),np.uint8))
    rim=Image.fromarray(((dil>0)&(a==0)).astype('uint8')*255)
    im.paste(Image.new('RGBA',(W,W),g(.5,P5,PK)),(0,0),rim)
    bb=Image.fromarray(dil).getbbox(); im=im.crop(bb)
    im=im.resize((im.width//S,im.height//S),Image.LANCZOS); im.save('out/'+name)
    flat=Image.new('RGB',im.size,(255,255,255)); flat.paste(im,(0,0),im); gimg=np.array(flat.convert('L'))
    res=[]
    for s in (1,.7,.5,.35,.25):
        x=cv2.resize(gimg,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
        res.append(int(bool(cv2.QRCodeDetectorAruco().detectAndDecode(x)[0]))+int(bool(cv2.QRCodeDetector().detectAndDecode(x)[0])))
    print(name,gap,deco_light,res)
make(1,21.5,7,22,True,'09_곰모양QR_핑크퍼플.png')
make(1,21.5,7,22,False,'10_곰모양QR_진한톤.png')
