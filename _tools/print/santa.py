import json,random,math
from PIL import Image
import gifenc
d=json.load(open('santa64.json'));P=[tuple(c) for c in d['pal']];ch='0123456789abcdefghijklmnopqrstuvwxyz'
G=[[ch.index(c) for c in r] for r in d['rows']]
SKY,BLK,WHITE,YEL,GRN=2,1,0,7,8
# 1) 하늘 잡티 정리: 하늘 위 작은 흰 덩어리(8칸 미만) → 하늘색
seen=set()
for y in range(0,40):
    for x in range(64):
        if G[y][x]==WHITE and (x,y) not in seen:
            st=[(x,y)];comp=[];seen.add((x,y))
            while st:
                a,b=st.pop();comp.append((a,b))
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    u,v=a+dx,b+dy
                    if 0<=u<64 and 0<=v<64 and (u,v) not in seen and G[v][u]==WHITE: seen.add((u,v));st.append((u,v))
            near_sky=all(G[b][a]==WHITE or True for a,b in comp)
            if len(comp)<8:
                # 주변이 하늘이면 지움
                ok=all(any(0<=a+dx<64 and 0<=b+dy<64 and G[b+dy][a+dx]==SKY for dx,dy in ((1,0),(-1,0),(0,1),(0,-1))) for a,b in comp)
                if ok:
                    for a,b in comp: G[b][a]=SKY
# 2) X자 눈: 이마~눈 위치에 두 줄 교차
def line(x0,y0,x1,y1,c):
    dx=abs(x1-x0);dy=-abs(y1-y0);sx=1 if x0<x1 else -1;sy=1 if y0<y1 else -1;e=dx+dy
    while True:
        G[y0][x0]=c
        if x0==x1 and y0==y1: break
        e2=2*e
        if e2>=dy: e+=dy;x0+=sx
        if e2<=dx: e+=dx;y0+=sy
line(21,14,41,22,BLK);line(21,22,41,14,BLK);line(22,14,42,22,BLK);line(22,22,42,14,BLK)
base=[r[:] for r in G]
# 하늘 칸(눈이 지나갈 수 있는 곳)
sky=[[base[y][x]==SKY for x in range(64)] for y in range(64)]
# 3) 트리 전구 칸: 트리 영역(x<15,y 36~56)에서 초록·갈색이 아닌 칸
lights=[(x,y) for y in range(36,57) for x in range(0,15) if base[y][x] not in (SKY,GRN,BLK,22,21,WHITE,12)]
LC=[3,7,12,4,20]   # 빨강 노랑 하늘 핑크 주황
# 4) 손 흔드는 노란 선(왼쪽 위 7번)
wave=[(x,y) for y in range(14,24) for x in range(0,14) if base[y][x]==YEL]
random.seed(7)
flakes=[]
for i in range(26):
    sp=random.choice([1,1,2]);flakes.append([random.randrange(64),random.randrange(64),sp,random.choice([0,0,0,1]),random.random()*6.28])
N=64;frames=[]
for f in range(N):
    g=[r[:] for r in base]
    for (x,y) in wave:
        if (f//4)%2: g[y][x]=SKY
    for i,(x,y) in enumerate(lights): g[y][x]=LC[(i+f//4)%len(LC)]
    for (x0,y0,sp,big,ph) in flakes:
        y=(y0+f*sp)%64;x=int(round(x0+1.2*math.sin(ph+f*0.2)))%64
        pts=[(x,y)] if not big else [(x,y),(x-1,y),(x+1,y),(x,y-1),(x,y+1)]
        for (a,b) in pts:
            if 0<=a<64 and 0<=b<64 and sky[b][a]: g[b][a]=WHITE if not big or (a,b)==(x,y) else 19
    # 바닥 반짝임
    for (a,b) in ((6,61),(22,62),(40,61),(55,62),(31,63)):
        if (f//3+a)%5==0 and g[b][a]==WHITE: g[b][a]=12
    frames.append([c for r in g for c in r])
gifenc.write('/mnt/user-data/outputs/산타천호_LED64.gif',frames,P,64,64,[10]*N)
# 미리보기
im=Image.new('RGB',(64,64));im.putdata([P[c] for c in frames[0]]);im.resize((640,640),Image.NEAREST).save('/tmp/s0.png')
im.putdata([P[c] for c in frames[10]]);im.resize((640,640),Image.NEAREST).save('/tmp/s10.png')
print(len(lights),len(wave))
