import json, math
from PIL import Image, ImageDraw, ImageFilter
A='/home/claude/doublejd-flagship.github.io/assets/'
M=json.load(open('/home/claude/qr/m.json')); N=len(M)
S=4  # supersample
def finder(r,c): return (r<7 and c<7) or (r<7 and c>=N-7) or (r>=N-7 and c<7)
def qr_layer(mod, ox, oy, col, style='dot', fcol=None, eye=None, clear=None, grad=None):
    """mod: px per module (already supersampled). draw onto RGBA layer."""
    W=int(mod*N); im=Image.new('RGBA',(W,W),(0,0,0,0)); d=ImageDraw.Draw(im)
    for r in range(N):
        for c in range(N):
            if M[r][c]!='1' or finder(r,c): continue
            cx,cy=(c+.5)*mod,(r+.5)*mod
            if clear and clear(cx/W, cy/W): continue
            cc = grad(c/N, r/N) if grad else col
            if style=='dot': rr=mod*.43; d.ellipse([cx-rr,cy-rr,cx+rr,cy+rr],fill=cc)
            elif style=='sq': d.rounded_rectangle([c*mod+mod*.06,r*mod+mod*.06,(c+1)*mod-mod*.06,(r+1)*mod-mod*.06],radius=mod*.18,fill=cc)
            elif style=='heart':
                rr=mod*.25; d.ellipse([cx-mod*.42,cy-mod*.36,cx,cy+mod*.06],fill=cc); d.ellipse([cx,cy-mod*.36,cx+mod*.42,cy+mod*.06],fill=cc); d.polygon([(cx-mod*.42,cy-mod*.12),(cx+mod*.42,cy-mod*.12),(cx,cy+mod*.42)],fill=cc)
    fc=fcol or col
    for (r,c) in [(0,0),(0,N-7),(N-7,0)]:
        x,y=c*mod,r*mod
        if eye=='bear':   # 곰 귀 달린 눈
            d.rounded_rectangle([x,y,x+7*mod,y+7*mod],radius=.9*mod,outline=fc,width=int(mod))
            d.rounded_rectangle([x+2*mod,y+2*mod,x+5*mod,y+5*mod],radius=.6*mod,fill=fc)
        else:
            d.rounded_rectangle([x,y,x+7*mod,y+7*mod],radius=.6*mod,outline=fc,width=int(mod))
            d.rounded_rectangle([x+2*mod,y+2*mod,x+5*mod,y+5*mod],radius=.3*mod,fill=fc)
    return im
def paste_center(base, path, box_w, cx, cy, circle_bg=None, pad=0):
    im=Image.open(path).convert('RGBA'); r=box_w/max(im.size); im=im.resize((int(im.width*r),int(im.height*r)),Image.LANCZOS)
    if circle_bg:
        R=int(box_w/2+pad); d=ImageDraw.Draw(base); d.ellipse([cx-R,cy-R,cx+R,cy+R],fill=circle_bg)
    base.alpha_composite(im,(int(cx-im.width/2),int(cy-im.height/2)))
def save(im,name):
    out=im.resize((im.width//S,im.height//S),Image.LANCZOS); out.save('/home/claude/qr/out/'+name)

mod=34*S; Q=mod*N; pad=4*mod   # quiet zone 4 modules

# 1. 곰돌이 모양(귀 달린 프레임) + 곰 라인 얼굴
W=Q+2*pad; H=W+int(4*mod)
im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im); top=int(4*mod)
ink=(20,20,24,255); bg=(255,255,255,255)
for ex in [pad*1.6, W-pad*1.6]:
    d.ellipse([ex-4.6*mod,top-3*mod,ex+4.6*mod,top+6.2*mod],fill=ink); d.ellipse([ex-2.6*mod,top-1*mod,ex+2.6*mod,top+4.2*mod],fill=(255,190,205,255))
d.rounded_rectangle([0,top,W,H],radius=int(6*mod),fill=bg,outline=ink,width=int(1.2*mod))
cl=lambda x,y:(x-.5)**2+(y-.5)**2<(4.5/N)**2
im.alpha_composite(qr_layer(mod,0,0,ink,'sq',clear=cl),(pad,top+pad))
paste_center(im,A+'bear-line.png',8.2*mod,W/2,top+pad+Q/2)
save(im,'01_곰돌이.png')

# 2. 천호 (퍼플-핑크 점 + 가운데 천호)
W=Q+2*pad; im=Image.new('RGBA',(W,W),(255,255,255,255)); d=ImageDraw.Draw(im)
def g(x,y):
    t=(x+y)/2; a=(153,108,172); b=(231,78,109); return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))+(255,)
cl=lambda x,y:(x-.5)**2+(y-.5)**2<(4.5/N)**2
im.alpha_composite(qr_layer(mod,0,0,None,'dot',fcol=(153,108,172,255),clear=cl,grad=g),(pad,pad))
paste_center(im,A+'icon-chunho-512.png',9.6*mod,W/2,W/2)
save(im,'02_천호.png')

# 3. 덥제 (빨간 모자 곰, 모자 쓴 QR)
W=Q+2*pad; H=W+int(12*mod); im=Image.new('RGBA',(W,H),(0,0,0,0)); top=int(12*mod)
d=ImageDraw.Draw(im); d.rounded_rectangle([0,top,W,H],radius=int(1.2*mod),fill=(255,255,255,255),outline=(20,20,24,255),width=int(.6*mod))
red=(227,30,45,255)
im.alpha_composite(qr_layer(mod,0,0,(20,20,24,255),'sq',fcol=red),(pad,top+pad))
bc=Image.open(A+'bear-cap.png').convert('RGBA'); r=(17*mod)/bc.width; bc=bc.resize((int(bc.width*r),int(bc.height*r)),Image.LANCZOS)
im.alpha_composite(bc,(int(W/2-bc.width/2),int(top+pad*.55-bc.height)))
save(im,'03_덥제.png')

# 4. DOUBLEJD 로고 (네이비, 가운데 로고 띠)
W=Q+2*pad; H=W+int(5*mod); im=Image.new('RGBA',(W,H),(255,255,255,255)); d=ImageDraw.Draw(im)
navy=(18,74,140,255)
cl=lambda x,y: abs(y-.5)<1.9/N and abs(x-.5)<9.6/N
im.alpha_composite(qr_layer(mod,0,0,navy,'sq',clear=cl),(pad,pad))
lg=Image.open(A+'logo-blue.png').convert('RGBA'); r=(18.4*mod)/lg.width; lg=lg.resize((int(lg.width*r),int(lg.height*r)),Image.LANCZOS)
im.alpha_composite(lg,(int(W/2-lg.width/2),int(pad+Q/2-lg.height/2)))
f=Image.open(A+'logo-blue.png').convert('RGBA')
save(im,'04_로고.png')

# 5. 천호가 들고 있는 QR (QR 옆에서 천호가 빼꼼)
W=Q+2*pad+int(11*mod); H=Q+2*pad; im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
d.rounded_rectangle([0,0,Q+2*pad,H],radius=int(3*mod),fill=(255,255,255,255))
im.alpha_composite(qr_layer(mod,0,0,(43,26,58,255),'dot',fcol=(231,78,109,255)),(pad,pad))
ch=Image.open(A+'icon-chunho-512.png').convert('RGBA'); r=(15*mod)/ch.height; ch=ch.resize((int(ch.width*r),int(ch.height*r)),Image.LANCZOS)
im.alpha_composite(ch,(int(Q+2*pad-2.5*mod),H-ch.height))
save(im,'05_천호빼꼼.png')

# 6. 하트 점 (덥제사랑단)
W=Q+2*pad; im=Image.new('RGBA',(W,W),(255,240,245,255))
cl=lambda x,y:(x-.5)**2+(y-.5)**2<(4.5/N)**2
im.alpha_composite(qr_layer(mod,0,0,(200,40,90,255),'dot',fcol=(153,108,172,255),clear=cl),(pad,pad))
d=ImageDraw.Draw(im); R=4.2*mod; d.ellipse([W/2-R,W/2-R,W/2+R,W/2+R],fill=(255,255,255,255))
paste_center(im,A+'bear-cap.png',7.6*mod,W/2,W/2)
save(im,'06_하트_사랑단.png')
print('ok')
