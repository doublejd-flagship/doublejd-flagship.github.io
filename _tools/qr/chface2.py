import json, hashlib
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
M=json.load(open('m.json')); N=len(M)
P5=(153,108,172); PK=(231,78,109); D5=(98,52,130); DK=(196,36,80)
def g(t,a,b): t=max(0,min(1,t)); return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))+(255,)
def finder(r,c): return (r<7 and c<7) or (r<7 and c>=N-7) or (r>=N-7 and c<7)
def rnd(r,c): return int(hashlib.md5(f'{r},{c}'.encode()).hexdigest()[:4],16)/65535
yy,xx=np.mgrid[0:512,0:512]
face=((xx-256)/150.)**2+((yy-150)/112.)**2<=1
earL=(xx-142)**2+(yy-58)**2<=52**2; earR=(xx-370)**2+(yy-58)**2<=52**2
head=face|earL|earR
EARS=[(142,58),(370,58)]
ys,xs=np.where(head); bx0,by0,bx1,by1=xs.min(),ys.min(),xs.max(),ys.max()
# 가장 큰 정사각형
ii=cv2.integral(face.astype(np.uint8)); best=None
for s in range(150,330,2):
    f=None
    for y in range(by0,by1-s,2):
        for x in range(bx0,bx1-s,2):
            if ii[y+s,x+s]-ii[y,x+s]-ii[y+s,x]+ii[y,x]==s*s: f=(x,y);break
        if f:break
    if f: best=(s,)+f
    else: break
print('square',best,(bx0,by0,bx1,by1))
import math
def shape(d,x,y,m,kind,fill):
    cx,cy=x+m/2,y+m/2
    if kind=='round': d.rounded_rectangle([x+m*.06,y+m*.06,x+m*.94,y+m*.94],radius=m*.24,fill=fill)
    elif kind=='square': d.rectangle([x+m*.04,y+m*.04,x+m*.96,y+m*.96],fill=fill)
    elif kind=='dot': R=m*.46; d.ellipse([cx-R,cy-R,cx+R,cy+R],fill=fill)
    elif kind=='diamond': R=m*.56; d.polygon([(cx,cy-R),(cx+R,cy),(cx,cy+R),(cx-R,cy)],fill=fill)
    elif kind=='star':
        pts=[]; 
        for i in range(10):
            a=-math.pi/2+i*math.pi/5; r=m*(.56 if i%2==0 else .27); pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
        d.polygon(pts,fill=fill)
    elif kind=='heart':
        d.ellipse([cx-m*.47,cy-m*.40,cx+m*.02,cy+m*.10],fill=fill); d.ellipse([cx-m*.02,cy-m*.40,cx+m*.47,cy+m*.10],fill=fill)
        d.polygon([(cx-m*.45,cy-m*.08),(cx+m*.45,cy-m*.08),(cx,cy+m*.48)],fill=fill)
    elif kind=='bear':
        R=m*.36; d.ellipse([cx-R,cy-R+m*.08,cx+R,cy+R+m*.08],fill=fill); e=m*.17
        d.ellipse([cx-m*.42,cy-m*.44,cx-m*.42+2*e,cy-m*.44+2*e],fill=fill); d.ellipse([cx+m*.42-2*e,cy-m*.44,cx+m*.42,cy-m*.44+2*e],fill=fill)
    elif kind=='blob':  # 가로로 이어지는 몽글몽글
        d.rounded_rectangle([x+m*.02,y+m*.12,x+m*.98,y+m*.88],radius=m*.38,fill=fill)
def make(gap, light, name, S=3, OUT=1500, kind='round'):
    s,x0,y0=best
    k=OUT/ (bx1-bx0+40) * S   # px per source px
    mod=s*k/(N+2*gap)
    W=int((bx1-bx0+40)*k); H=int((by1-by0+40)*k)
    ox=-(bx0-20)*k; oy=-(by0-20)*k
    qx=ox+x0*k+gap*mod; qy=oy+y0*k+gap*mod
    hp=np.pad(head.astype(np.uint8)*255,20)
    crop=hp[by0:by1+40, bx0:bx1+40]
    big=cv2.resize(crop,(W,H),interpolation=cv2.INTER_LINEAR)
    big=(big>127)
    im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
    im.paste(Image.new('RGBA',(W,H),(255,255,255,255)),(0,0),Image.fromarray(big.astype(np.uint8)*255))
    for r in range(-60,N+60):
        for c in range(-60,N+60):
            if -gap<=r<N+gap and -gap<=c<N+gap: continue
            cx,cy=qx+(c+.5)*mod,qy+(r+.5)*mod; ix,iy=int(cx),int(cy)
            if not(0<=ix<W and 0<=iy<H) or not big[iy,ix]: continue
            ok=all(0<=int(iy+dy*mod*.5)<H and 0<=int(ix+dx*mod*.5)<W and big[int(iy+dy*mod*.5),int(ix+dx*mod*.5)] for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)))
            if not ok or rnd(r,c)>=.5: continue
            t=(cx/W+cy/H)/2
            shape(d,cx-mod*.45,cy-mod*.45,mod*.9,kind,g(t,P5,PK) if light else g(t,D5,DK))
    CR=3.4
    for r in range(N):
        for c in range(N):
            if M[r][c]!='1' or finder(r,c): continue
            if (c+.5-N/2)**2+(r+.5-N/2)**2<CR*CR: continue
            x,y=qx+c*mod,qy+r*mod
            shape(d,x,y,mod,kind,g((c+r)/(2*N),D5,DK))
    for (r,c) in [(0,0),(0,N-7),(N-7,0)]:
        x,y=qx+c*mod,qy+r*mod
        d.rounded_rectangle([x,y,x+7*mod,y+7*mod],radius=.6*mod,outline=(52,28,72,255),width=int(mod))
        d.rounded_rectangle([x+2*mod,y+2*mod,x+5*mod,y+5*mod],radius=.3*mod,fill=g(.9,D5,DK))
    cx0,cy0=qx+N/2*mod,qy+N/2*mod
    d.ellipse([cx0-1.7*mod,cy0-1.9*mod,cx0+1.7*mod,cy0-.1*mod],fill=(40,22,40,255))
    d.line([cx0,cy0-.2*mod,cx0,cy0+1.2*mod],fill=(40,22,40,255),width=int(mod*.35))
    d.arc([cx0-1.6*mod,cy0+.2*mod,cx0,cy0+1.9*mod],0,150,fill=(40,22,40,255),width=int(mod*.35))
    d.arc([cx0,cy0+.2*mod,cx0+1.6*mod,cy0+1.9*mod],30,180,fill=(40,22,40,255),width=int(mod*.35))
    for (ex,ey) in EARS:
        X=ox+ex*k; Y=oy+ey*k; R=30*k
        d.ellipse([X-R,Y-R,X+R,Y+R],fill=(255,200,218,255))
    k2=int(mod*.7)|1; dil=cv2.dilate(big.astype(np.uint8)*255,np.ones((k2,k2),np.uint8))
    rim=Image.fromarray(((dil>0)&(~big)).astype(np.uint8)*255)
    im.paste(Image.new('RGBA',(W,H),g(.5,P5,PK)),(0,0),rim)
    im=im.crop(Image.fromarray(dil).getbbox()); im=im.resize((im.width//S,im.height//S),Image.LANCZOS); im.save('out/'+name)
    flat=Image.new('RGB',im.size,(255,255,255)); flat.paste(im,(0,0),im); gi=np.array(flat.convert('L'))
    res=[int(bool(cv2.QRCodeDetectorAruco().detectAndDecode(cv2.resize(gi,None,fx=z,fy=z,interpolation=cv2.INTER_AREA))[0]))+int(bool(cv2.QRCodeDetector().detectAndDecode(cv2.resize(gi,None,fx=z,fy=z,interpolation=cv2.INTER_AREA))[0])) for z in (1,.7,.5,.35,.25)]
    print(name,kind,res)
    return sum(1 for v in res if v)
for k in ['round','square','dot','diamond','star','heart','bear','blob']:
    make(1,True,'s_'+k+'.png',kind=k)
