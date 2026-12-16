import sys
def lct(path):
    b=open(path,'rb').read();gct=bool(b[10]&0x80);i=13+((3<<((b[10]&7)+1)) if gct else 0)
    n=0;l=0;dl=set()
    while i<len(b):
        t=b[i]
        if t==0x21:
            if b[i+1]==0xF9: dl.add(b[i+4]|b[i+5]<<8)
            i+=2
            while b[i]: i+=b[i]+1
            i+=1
        elif t==0x2C:
            n+=1;f=b[i+9];i+=10
            if f&0x80: l+=1;i+=3<<((f&7)+1)
            i+=1
            while b[i]: i+=b[i]+1
            i+=1
        else: break
    return dict(global_ct=gct,frames=n,local_ct=l,delays=sorted(dl))
for f in sys.argv[1:]: print(f,lct(f))
