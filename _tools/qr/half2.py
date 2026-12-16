import json,numpy as np,cv2
from PIL import Image,ImageDraw
exec(open('half.py').read().split('def make')[0])
P5=np.array([110,60,150.]);PK=np.array([210,50,100.])
def make2(v,src,crop,out,K=3,u=8,Q=3,clamp=(110,160),dot=1,bgstyle='dot',scale=1.0,offy=0):
    M=json.load(open(f'm{v}.json'));N=len(M)
    ac=align_centers(N); al=set()
    for a in ac:
        for b in ac:
            if (a<9 and b<9) or (a<9 and b>N-10) or (a>N-10 and b<9): continue
            for dr in range(-2,3):
                for dc in range(-2,3): al.add((a+dr,b+dc))
    im=Image.open(src).convert('RGBA')
    if crop: im=im.crop(crop)
    w,h=im.size; s=int(max(w,h)/scale); sq=Image.new('RGBA',(s,s),(255,255,255,0)); sq.alpha_composite(im,((s-w)//2,(s-h)//2+int(offy*s)))
    S=N*K; arr=np.array(sq.resize((S,S),Image.LANCZOS)).astype(float)
    A=arr[...,3]/255.; px=arr[...,:3]*A[...,None]+255*(1-A[...,None])
    mask=A>.5
    DARK=np.array([34,16,44.]);LIGHT=np.array([255,255,255.])
    U=K*u; img=Image.new('RGB',(N*U,N*U),(255,255,255)); dr=ImageDraw.Draw(img)
    out_px=np.full_like(px,255.)
    inside=np.zeros((N,N),bool)
    for r in range(N):
        for c in range(N):
            d=M[r][c]=='1'; f=isfunc(r,c,N)
            blk=px[r*K:(r+1)*K,c*K:(c+1)*K].copy()
            mk=mask[r*K:(r+1)*K,c*K:(c+1)*K].mean()>.5
            if f or (r,c) in al: continue
            if not mk: continue
            inside[r,c]=True
            Td,Tl=clamp; lum=(blk*[.299,.587,.114]).sum(2,keepdims=True)
            if d: blk=blk*np.minimum(1,Td/np.maximum(lum,1))
            else: blk=blk+(255-blk)*np.clip((Tl-lum)/np.maximum(255-lum,1),0,1)
            m=K//2; rr=slice(m-(dot//2),m+(dot+1)//2); blk[rr,rr]=DARK if d else LIGHT
            out_px[r*K:(r+1)*K,c*K:(c+1)*K]=blk
    big=Image.fromarray(out_px.clip(0,255).astype(np.uint8)).resize((N*U,N*U),Image.NEAREST)
    img.paste(big)
    for r in range(N):
        for c in range(N):
            if inside[r,c] or M[r][c]!='1': continue
            f=isfunc(r,c,N)
            if f=='finder': continue
            t=(r+c)/(2*N); col=tuple(int(x) for x in (P5*(1-t)+PK*t)*.62)
            x,y=c*U,r*U
            if (r,c) in al: col=(34,16,44)
            if bgstyle=='dot' and f is None and (r,c) not in al: dr.ellipse([x+U*.06,y+U*.06,x+U*.94,y+U*.94],fill=col)
            else: dr.rounded_rectangle([x+U*.04,y+U*.04,x+U*.96,y+U*.96],radius=U*.2,fill=col)
    for (r,c) in [(0,0),(0,N-7),(N-7,0)]:
        x,y=c*U,r*U
        dr.rectangle([x,y,x+7*U,y+7*U],fill=(255,255,255))
        dr.rounded_rectangle([x,y,x+7*U,y+7*U],radius=.6*U,outline=(52,28,72),width=U)
        dr.rounded_rectangle([x+2*U,y+2*U,x+5*U,y+5*U],radius=.3*U,fill=(150,40,90))
    q=Q*U; can=Image.new('RGB',(img.width+2*q,img.height+2*q),(255,255,255)); can.paste(img,(q,q))
    can=can.resize((can.width*1200//can.width,1200),Image.LANCZOS); can.save('half/'+out)
    gi=np.array(can.convert('L'))
    res=[int(bool(cv2.QRCodeDetectorAruco().detectAndDecode(cv2.resize(gi,None,fx=z,fy=z,interpolation=cv2.INTER_AREA))[0]))+int(bool(cv2.QRCodeDetector().detectAndDecode(cv2.resize(gi,None,fx=z,fy=z,interpolation=cv2.INTER_AREA))[0])) for z in (1,.6,.4,.3,.22)]
    print(out,N,res,sum(res)); return can
