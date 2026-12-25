exec(open('_tools/print/gen2.py').read().split('# ---- 1.')[0])
from PIL import ImageDraw
W,H=mm(210),mm(297);pg=Image.new('RGB',(W,H),'white');d=ImageDraw.Draw(pg)
gap=mm(6);bl=mm(1.5);cols,rows=2,2
x0=(W-(cols*CW+(cols-1)*gap))//2;y0=(H-(rows*CH+(rows-1)*gap))//2
order=['tree','snow','tree','snow']
for i,k in enumerate(order):
    x=x0+(i%cols)*(CW+gap);y=y0+(i//cols)*(CH+gap)
    c=rounded(cover(Image.open(SRC[k]).convert('RGB'),CW,CH,FOCUS[k]),CR);pg.paste(c,(x,y),c)
L=mm(3);g=(160,160,160);w=2;o=mm(2)
xs=[x0+c*(CW+gap)+e for c in range(cols) for e in (0,CW)];ys=[y0+r*(CH+gap)+e for r in range(rows) for e in (0,CH)]
for X in xs:
    d.line([(X,ys[0]-o-L),(X,ys[0]-o)],fill=g,width=w);d.line([(X,ys[-1]+o),(X,ys[-1]+o+L)],fill=g,width=w)
for Y in ys:
    d.line([(xs[0]-o-L,Y),(xs[0]-o,Y)],fill=g,width=w);d.line([(xs[-1]+o,Y),(xs[-1]+o+L,Y)],fill=g,width=w)
pg.save(O+'포토카드_A4_2x2_라운딩.png',dpi=(300,300))
pg.save(O+'포토카드_A4_2x2_라운딩.pdf',resolution=300)
pg.resize((W//4,H//4)).save('/tmp/pv.png')
