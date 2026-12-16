import struct
def lzw(idx,mn=8):
    clear=1<<mn;eoi=clear+1;out=bytearray();size=mn+1;nxt=eoi+1;cur=0;bits=0;d={}
    def emit(c):
        nonlocal cur,bits
        cur|=c<<bits;bits+=size
        while bits>=8: out.append(cur&255);cur>>=8;bits-=8
    emit(clear);pre=idx[0]
    for k in idx[1:]:
        key=pre<<8|k;v=d.get(key)
        if v is not None: pre=v;continue
        emit(pre)
        if nxt==4096: emit(clear);d={};nxt=eoi+1;size=mn+1
        else:
            if nxt>=1<<size: size+=1
            d[key]=nxt;nxt+=1
        pre=k
    emit(pre);emit(eoi)
    if bits>0: out.append(cur&255)
    return bytes(out)
def write(path,frames_idx,pal,w,h,delays_cs):
    B=bytearray(b'GIF89a')+struct.pack('<HHBBB',w,h,0xF7,0,0)
    for i in range(256): B+=bytes(pal[i] if i<len(pal) else (0,0,0))
    B+=b'\x21\xFF\x0BNETSCAPE2.0\x03\x01\x00\x00\x00'
    for idx,dc in zip(frames_idx,delays_cs):
        B+=b'\x21\xF9\x04\x04'+struct.pack('<H',dc)+b'\x00\x00'
        B+=b'\x2C'+struct.pack('<HHHHB',0,0,w,h,0)+b'\x08'
        data=lzw([int(x) for x in idx])
        for i in range(0,len(data),255): B+=bytes([min(255,len(data)-i)])+data[i:i+255]
        B+=b'\x00'
    B+=b'\x3B';open(path,'wb').write(B)
