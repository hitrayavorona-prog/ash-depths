import sys;sys.path.insert(0,'.')
from sk import *
K=(0,0,0,255);T=(0,0,0,0)
# обрывки прежней гарды рядом с коленом: (x0,x1,y0,y1) на холсте
JUNK={'idle':(32,36,52,60),'wide/00':(32,35,54,58),'wide/01':(32,35,54,58),'wide/02':(31,35,54,58),'wide/09':(32,36,54,60),'wide/10':(32,35,54,59),'wide/11':(32,35,54,58)}
def dark(c,k=.72):return tuple(int(v*k) for v in c[:3])+(255,)
def sw2(n,hx,hy,g=5.0,v=(-20.1,20.1)):
    pre,A,h0,yb,ohx,xl=PRE[n];pre=pre.copy();p=pre.load()
    if n in JUNK:
        x0,x1,y0,y1=JUNK[n]
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                if OP(p[x,y]):p[x,y]=T
        for y in range(y0,y1+1): # контур бедра на месте среза
            if OP(p[x1+1,y]) and sum(p[x1+1,y][:3])>60:p[x1,y]=K
    B=Image.new('RGBA',(96,96));S=dict(SX,g=g);h=(hx,hy);hs=(hx+.5,hy);F={q:dark(c) for q,c in pd.fist(h).items()}
    put(B,hold.sword(hs,v,S))
    top=yb-2 # предплечье от локтя к кулаку, в тени
    for y in range(top,hy-2):
        t=(y-top)/max(1,hy-3-top);cx=xl+3+(hx-xl-3)*t
        for x in range(round(cx)-3,round(cx)+4):
            e=x-round(cx);B.putpixel((x,y),K if abs(e)==3 else dark((174,192,198,255)) if e==-1 else dark((96,107,123,255)) if e<1 else (50,50,72,255))
    put(B,F);hold.leather(B,h,hs,v,S,F);B.alpha_composite(pre);return B
if __name__=='__main__':
    N=('idle','wide/00','wide/03','wide/06','wide/09');Z=5;W=Image.new('RGB',(5*62*Z,4*66*Z),'#5b4636')
    for r,f in enumerate((lambda n:Image.open('ab2/sw/%s.png'%n).convert('RGBA'),lambda n:sw2(n,36,51),lambda n:sw2(n,36,53),lambda n:sw2(n,38,53,6))):
        for k,n in enumerate(N):q=f(n).crop((10,18,72,84)).resize((62*Z,66*Z),0);W.paste(q,(k*62*Z,r*66*Z),q)
    W.save('v.png')
