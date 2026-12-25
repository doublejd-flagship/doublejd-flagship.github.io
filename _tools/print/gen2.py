import json,calendar
from PIL import Image,ImageDraw,ImageFont
DPI=300; mm=lambda v:round(v/25.4*DPI)
U='_tools/print/src/'
SRC={'snow':U+'snow.jpg','tree':U+'tree.jpg'}
FOCUS={'snow':0.80,'tree':0.42}
NOTO='/usr/share/fonts/opentype/noto/NotoSansCJK-%s.ttc'
def F(w,s): return ImageFont.truetype(NOTO%w,s,index=1)
def A(s): return ImageFont.truetype('/home/claude/doublejd-flagship.github.io/assets/anton.woff',s)
PUR=(110,70,140); GRAY=(150,144,160); LINE=(214,208,222); PINK=(222,80,120)
O='/mnt/user-data/outputs/'
def cover(img,w,h,fy=0.5,fx=0.5):
    sw,sh=img.size; s=max(w/sw,h/sh); im=img.resize((round(sw*s),round(sh*s)),Image.LANCZOS)
    x=round((im.width-w)*fx); y=round((im.height-h)*fy); return im.crop((x,y,x+w,y+h))
def rounded(im,r):
    m=Image.new('L',im.size,0);ImageDraw.Draw(m).rounded_rectangle([0,0,im.width-1,im.height-1],radius=r,fill=255)
    o=Image.new('RGBA',im.size,(0,0,0,0));o.paste(im,(0,0),m);return o
def track(d,xy,text,font,fill,sp,anchor='l'):
    # 자간 넓힌 글자
    w=sum(d.textlength(c,font=font) for c in text)+sp*(len(text)-1);x,y=xy
    if anchor=='m': x-=w/2
    elif anchor=='r': x-=w
    for c in text: d.text((x,y),c,font=font,fill=fill,anchor='ls');x+=d.textlength(c,font=font)+sp
def qr(size,dark=(34,16,44)):
    M=json.load(open('_tools/print/qr.json'));N=len(M);q=4;n=N+2*q;u=40
    im=Image.new('RGB',(n*u,n*u),'white');d=ImageDraw.Draw(im)
    fz=lambda r,c:(r<7 and c<7) or (r<7 and c>=N-7) or (r>=N-7 and c<7)
    for r in range(N):
        for c in range(N):
            if M[r][c]=='1' and not fz(r,c): d.rounded_rectangle([(c+q)*u+2,(r+q)*u+2,(c+q+1)*u-2,(r+q+1)*u-2],radius=6,fill=dark)
    for (r,c) in [(0,0),(0,N-7),(N-7,0)]:
        x,y=(c+q)*u,(r+q)*u
        d.rounded_rectangle([x,y,x+7*u,y+7*u],radius=u*.6,outline=dark,width=u)
        d.rounded_rectangle([x+2*u,y+2*u,x+5*u,y+5*u],radius=u*.35,fill=dark)
    return im.resize((size,size),Image.LANCZOS)
CW,CH,CR=mm(55),mm(85),mm(3)   # 케이팝 포카 55x85, 모서리 R3
# ---- 1. 포토카드 A4 배치 (재단 여백 1.5mm, 재단 표시) ----
def a4_photocards():
    W,H=mm(210),mm(297);pg=Image.new('RGB',(W,H),'white');d=ImageDraw.Draw(pg)
    gap=mm(4);bl=mm(1.5);cols,rows=3,3
    x0=(W-(cols*CW+(cols-1)*gap))//2;y0=(H-(rows*CH+(rows-1)*gap))//2
    order=['snow','tree','snow','tree','snow','tree','snow','tree','snow']
    for i,k in enumerate(order):
        x=x0+(i%cols)*(CW+gap);y=y0+(i//cols)*(CH+gap)
        pg.paste(cover(Image.open(SRC[k]).convert('RGB'),CW+2*bl,CH+2*bl,FOCUS[k]),(x-bl,y-bl))
    # 재단 표시: 카드 모서리에서 바깥으로 짧은 선
    L=mm(1.2);g=(170,170,170);w=2
    xs=[x0+c*(CW+gap)+o for c in range(cols) for o in (0,CW)];ys=[y0+r*(CH+gap)+o for r in range(rows) for o in (0,CH)]
    for x in xs:
        d.line([(x,y0-bl-mm(1)-L),(x,y0-bl-mm(1))],fill=g,width=w);d.line([(x,ys[-1]+bl+mm(1)),(x,ys[-1]+bl+mm(1)+L)],fill=g,width=w)
    for y in ys:
        d.line([(x0-bl-mm(1)-L,y),(x0-bl-mm(1),y)],fill=g,width=w);d.line([(xs[-1]+bl+mm(1),y),(xs[-1]+bl+mm(1)+L,y)],fill=g,width=w)
    pg.save(O+'굿즈2_포토카드_A4배치.png',dpi=(300,300))
    # 완성 모습 미리보기(둥근 모서리)
    pv=Image.new('RGB',(CW*2+mm(10),CH+mm(6)),(236,236,240))
    for i,k in enumerate(('snow','tree')):
        c=rounded(cover(Image.open(SRC[k]).convert('RGB'),CW,CH,FOCUS[k]),CR);pv.paste(c,(mm(3)+i*(CW+mm(4)),mm(3)),c)
    pv.save(O+'굿즈2_포토카드_완성미리보기.png',dpi=(300,300))
# ---- 2. 배경화면 다운로드 카드 55x85 R3 (트리) ----
def dlcard():
    im=cover(Image.open(SRC['tree']).convert('RGB'),CW,CH,0.30).convert('RGBA')
    ov=Image.new('RGBA',im.size,(0,0,0,0));od=ImageDraw.Draw(ov)
    for y in range(CH-mm(30),CH): t=(y-(CH-mm(30)))/mm(30); od.line([(0,y),(CW,y)],fill=(14,10,22,round(200*t**1.4)))
    im=Image.alpha_composite(im,ov);d=ImageDraw.Draw(im)
    s=mm(16);x=(CW-s)//2;y=CH-mm(5.5)-s-mm(4)
    q=qr(s);m=Image.new('L',(s,s),0);ImageDraw.Draw(m).rounded_rectangle([0,0,s-1,s-1],radius=mm(1),fill=255);im.paste(q,(x,y),m)
    track(d,(CW/2,CH-mm(5)),'SCAN FOR WALLPAPER',A(mm(1.9)),(255,255,255),mm(.45),'m')
    out=rounded(im.convert('RGB'),CR);out.save(O+'굿즈2_배경화면카드_트리.png',dpi=(300,300));return out
# ---- 3. 엽서 100x148 (흰 여백 액자형) ----
def postcard():
    W,H=mm(100),mm(148);pg=Image.new('RGB',(W,H),'white');d=ImageDraw.Draw(pg)
    m=mm(6);iw=W-2*m;ih=mm(84)
    pg.paste(cover(Image.open(SRC['tree']).convert('RGB'),iw,ih,0.40),(m,m))
    y=m+ih+mm(10);fl=F('Light',mm(2.6))
    d.text((m,y),'To.',font=fl,fill=PUR,anchor='ls');d.line([(m+mm(8),y),(W-m,y)],fill=LINE,width=2)
    for i in range(1,4): yy=y+i*mm(8); d.line([(m,yy),(W-m,yy)],fill=LINE,width=2)
    yy=y+4*mm(8);d.text((W-m-mm(32),yy),'From.',font=fl,fill=PUR,anchor='ls');d.line([(W-m-mm(22),yy),(W-m,yy)],fill=LINE,width=2)
    track(d,(W/2,H-mm(4)),'DOUBLEJD  CHEONHO',A(mm(1.7)),GRAY,mm(.5),'m')
    pg.save(O+'굿즈2_엽서_트리.png',dpi=(300,300));return pg
# ---- 4. 미니 달력 100x148 (흰 바탕) ----
def calcard():
    W,H=mm(100),mm(148);pg=Image.new('RGB',(W,H),'white');d=ImageDraw.Draw(pg)
    m=mm(6);iw=W-2*m;ih=mm(64)
    pg.paste(cover(Image.open(SRC['tree']).convert('RGB'),iw,ih,0.42),(m,m))
    y=m+ih+mm(9)
    d.text((m,y),'2027',font=F('Light',mm(6)),fill=(40,30,50),anchor='ls')
    track(d,(W-m,y),'DOUBLEJD  CHEONHO',A(mm(1.7)),GRAY,mm(.5),'r')
    cal=calendar.Calendar(6);gap=mm(3.5);mw=(iw-3*gap)/4;cw=mw/7
    fm=F('Medium',mm(2.5));fw=F('Regular',mm(1.45));fd=F('Regular',mm(1.75));rh=mm(2.3)
    for i in range(12):
        cx=m+(i%4)*(mw+gap);cy=y+mm(5)+(i//4)*mm(22)
        d.text((cx+cw*0.5,cy+mm(2)),str(i+1),font=fm,fill=PUR,anchor='ls')
        for di,wd in enumerate('SMTWTFS'):
            d.text((cx+cw*di+cw/2,cy+mm(3.6)),wd,font=fw,fill=PINK if di==0 else GRAY,anchor='mt')
        for wi,wk in enumerate(cal.monthdayscalendar(2027,i+1)):
            for di,dd in enumerate(wk):
                if dd: d.text((cx+cw*di+cw/2,cy+mm(6.2)+wi*rh),str(dd),font=fd,fill=PINK if di==0 else (60,52,70),anchor='mt')
    pg.save(O+'굿즈2_미니달력_트리.png',dpi=(300,300));return pg
a4_photocards();a=dlcard();b=postcard();c=calcard()
pv=Image.new('RGB',(1900,900),(226,226,230))
x=20
for im in (a,b,c):
    t=im.copy();t.thumbnail((2000,860),Image.LANCZOS);bg=Image.new('RGB',t.size,(226,226,230));bg.paste(t,(0,0),t if t.mode=='RGBA' else None);pv.paste(bg,(x,20));x+=t.width+30
pv.save('/tmp/pv2.jpg',quality=88)
