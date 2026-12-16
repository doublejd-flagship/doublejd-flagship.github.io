import json,math,sys
import numpy as np,cv2
from PIL import Image,ImageDraw
exec(open('chface2.py').read().split('import math')[0].split('yy,xx=')[0])  # M,N,colors,g,finder,rnd
src=open('chface2.py').read(); exec(src[src.index('def shape'):src.index('def make')])
def tile(kind,name,dark=True,Q=2,mod=40,S=3,CR=2.6,face=True,fscale=1.0):
    m=mod*S; W=(N+2*Q)*m
    im=Image.new('RGBA',(W,W),(255,255,255,255)); d=ImageDraw.Draw(im)
    q=Q*m; A,B=(D5,DK) if dark else (P5,PK)
    for r in range(N):
        for c in range(N):
            if M[r][c]!='1' or finder(r,c): continue
            if face and (c+.5-N/2)**2+(r+.5-N/2)**2<CR*CR: continue
            x,y=q+c*m,q+r*m
            if fscale!=1: x+=m*(1-fscale)/2; y+=m*(1-fscale)/2
            shape(d,x,y,m*fscale,kind,g((c+r)/(2*N),A,B))
    for (r,c) in [(0,0),(0,N-7),(N-7,0)]:
        x,y=q+c*m,q+r*m
        d.rounded_rectangle([x,y,x+7*m,y+7*m],radius=.6*m,outline=(52,28,72,255),width=int(m))
        d.rounded_rectangle([x+2*m,y+2*m,x+5*m,y+5*m],radius=.3*m,fill=g(.9,D5,DK))
    if face:
        cx0,cy0=q+N/2*m,q+N/2*m; k=.8
        d.ellipse([cx0-1.5*m*k,cy0-1.7*m*k,cx0+1.5*m*k,cy0-.1*m*k],fill=(40,22,40,255))
        w=int(m*.32); d.line([cx0,cy0-.2*m*k,cx0,cy0+1.1*m*k],fill=(40,22,40,255),width=w)
        d.arc([cx0-1.4*m*k,cy0+.1*m*k,cx0,cy0+1.7*m*k],0,150,fill=(40,22,40,255),width=w)
        d.arc([cx0,cy0+.1*m*k,cx0+1.4*m*k,cy0+1.7*m*k],30,180,fill=(40,22,40,255),width=w)
    im=im.resize((W//S,W//S),Image.LANCZOS); im.save('tiles/'+name)
    gi=np.array(im.convert('L'))
    res=[int(bool(cv2.QRCodeDetectorAruco().detectAndDecode(cv2.resize(gi,None,fx=z,fy=z,interpolation=cv2.INTER_AREA))[0]))+int(bool(cv2.QRCodeDetector().detectAndDecode(cv2.resize(gi,None,fx=z,fy=z,interpolation=cv2.INTER_AREA))[0])) for z in (1,.6,.4,.28,.2)]
    print(name,res,sum(res)); return res
