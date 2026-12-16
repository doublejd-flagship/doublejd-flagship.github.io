import json,sys,numpy as np,cv2
from PIL import Image
def isfunc(r,c,N):
    if (r<8 and c<8) or (r<8 and c>=N-8) or (r>=N-8 and c<8): return 'finder'
    if r==6 or c==6: return 'timing'
    return None
def align_centers(N):
    v=(N-17)//4
    tbl={6:[6,34],8:[6,24,42],10:[6,28,50]}
    return tbl.get(v,[])
def make(v,src,crop,out,mode='color',K=3,u=8,Q=3,boost=.0,dot=1,clamp=None):
    M=json.load(open(f'm{v}.json'));N=len(M)
    ac=align_centers(N); al=set()
    for a in ac:
        for b in ac:
            if (a<9 and b<9) or (a<9 and b>N-10) or (a>N-10 and b<9): continue
            for dr in range(-2,3):
                for dc in range(-2,3): al.add((a+dr,b+dc))
    im=Image.open(src).convert('RGBA')
    if crop: im=im.crop(crop)
    bg=Image.new('RGBA',im.size,(255,255,255,255)); bg.alpha_composite(im); im=bg.convert('RGB')
    S=N*K
    # fit image square
    w,h=im.size; s=max(w,h); sq=Image.new('RGB',(s,s),(255,255,255)); sq.paste(im,((s-w)//2,(s-h)//2))
    px=np.array(sq.resize((S,S),Image.LANCZOS)).astype(float)
    if mode=='dither':
        g=px.mean(2)/255.; g=np.clip((g-.15)/.75,0,1)
        out_b=np.zeros_like(g)
        e=g.copy()
        for y in range(S):
            for x in range(S):
                o=1. if e[y,x]>.5 else 0.; out_b[y,x]=o; err=e[y,x]-o
                if x+1<S: e[y,x+1]+=err*7/16
                if y+1<S:
                    if x>0: e[y+1,x-1]+=err*3/16
                    e[y+1,x]+=err*5/16
                    if x+1<S: e[y+1,x+1]+=err*1/16
        INK=np.array([74,38,110.]); PAP=np.array([255,255,255.])
        px=out_b[...,None]*PAP+(1-out_b[...,None])*INK
    DARK=np.array([34,16,44.]);LIGHT=np.array([255,255,255.])
    for r in range(N):
        for c in range(N):
            d=M[r][c]=='1'; f=isfunc(r,c,N)
            blk=px[r*K:(r+1)*K,c*K:(c+1)*K]
            if f or (r,c) in al:
                blk[:]=DARK if d else LIGHT; continue
            if boost: blk[:]=blk*(1-boost)+(DARK if d else LIGHT)*boost
            if clamp:
                Td,Tl=clamp; lum=(blk*[.299,.587,.114]).sum(2,keepdims=True)
                if d:
                    sc=np.minimum(1,Td/np.maximum(lum,1)); blk[:]=blk*sc
                else:
                    t=np.clip((Tl-lum)/np.maximum(255-lum,1),0,1); blk[:]=blk+(255-blk)*t
            m=K//2; rr=slice(m-(dot//2),m+(dot+1)//2)
            blk[rr,rr]=DARK if d else LIGHT
    img=Image.fromarray(px.clip(0,255).astype(np.uint8)).resize((S*u,S*u),Image.NEAREST)
    q=Q*K*u; can=Image.new('RGB',(img.width+2*q,img.height+2*q),(255,255,255)); can.paste(img,(q,q)); can.save('half/'+out)
    gi=np.array(can.convert('L'))
    res=[int(bool(cv2.QRCodeDetectorAruco().detectAndDecode(cv2.resize(gi,None,fx=z,fy=z,interpolation=cv2.INTER_AREA))[0]))+int(bool(cv2.QRCodeDetector().detectAndDecode(cv2.resize(gi,None,fx=z,fy=z,interpolation=cv2.INTER_AREA))[0])) for z in (1,.6,.4,.3,.22)]
    print(out,N,res,sum(res)); return can
