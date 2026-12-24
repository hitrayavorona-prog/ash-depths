# Широкий шаг спиной и стойка: заготовка gen/nv41 (PixelLab по расчёту north.py), дальше правка: один шлем, один наплечник на сторону, чистые руки, кулак и меч.
import os,sys;sys.path.insert(0,'.')
from PIL import Image
import hold,pauld,arms2,pose8draw as pd
from arms import grid
K=(0,0,0,255);T=(0,0,0,0);OP=pauld.OP;C=arms2.C
LY=[0,0,0,0,1,2,3,3,2,1,0,-1];RY=[0,0,-1,-2,-2,-3,-3,-2,-2,-2,-1,-1];HY=[0,0,0,-1,-1,0,0,0,0,-1,-1,-1]
LC,RC=(35,36),(60,37)
pauld.P['back']=[(LC,(4.6,5),[0]*12,LY),(RC,(4.6,5),[0]*12,RY)]
cape=lambda c:OP(c) and c[1]>=c[0]+5 and 25<c[2]<118 and c[2]>c[0]+12
def arm(im,c,m,keep): # c — середина наплечника; m — зеркально (левая рука)
    p=im.load();s=-1 if m else 1;X=lambda x:c[0]+s*(x-c[0])
    h=(c[0]+s*4,c[1]+17)
    for y in range(c[1]+3,c[1]+25): # прежняя рука
        for x in range(c[0]-5,c[0]+16):
            k=(X(x),y);q=p[k]
            if k in keep or not OP(q) or cape(q):continue
            if y>c[1]+19 and x<c[0]+1:continue
            out=x>c[0]+(y-c[1])//7-1
            p[k]=T if out else K
    for y in range(c[1]+25,c[1]+29): # хвост прежнего клинка сбоку от плаща
        for x in range(c[0]+3,c[0]+16):
            k=(X(x),y)
            if OP(p[k]) and not cape(p[k]) and not any(cape(p[k[0]+a,k[1]+b]) for a in(-1,0,1) for b in(-1,0,1)):p[k]=T
    for y in range(c[1]+3,c[1]+25): # край плаща обведён
        for x in range(c[0]-6,c[0]+8):
            k=(X(x),y)
            if cape(p[k]) and not OP(p[k[0]+s,y]):p[k]=K
    for j,row in enumerate(arms2.NEARM):
        for i,q in enumerate(row):
            k=(X(c[0]-3+i),c[1]+2+j)
            if q!='.' and k not in keep:p[k]=K if q=='K' else (125,84,53,255) if q=='z' else C[q]
    F=pd.fist((0,0))
    for (x,y),q in F.items():p[h[0]+s*x,h[1]+y]=q
    if not m: # меч закрыт телом (владелец 2026-12-24: «когда не видно меча со спины — лучше»): у кулака видно только навершие
        for (x,y),q in {(4,-1):hold.Z1,(5,-1):hold.Z1,(4,0):hold.Z2,(5,0):hold.Z2,(4,-2):K,(5,-2):K,(6,-1):K,(6,0):K,(4,1):K,(5,1):K}.items():p[h[0]+x,h[1]+y]=q
def stamp(c,r,im,o):return {(x+o[0],y+o[1]) for (x,y),q in pauld.cut(im,c,r,o).items() if y<c[1]+3 or (sum(q[:3])>110 and y<c[1]+5)}
def main():
    F=[Image.open('gen/nv41/%02d.png'%i).convert('RGBA') for i in range(1,13)];I=Image.open('refn_n.png').convert('RGBA')
    F0=F[0].copy();HM={(x,y):F0.load()[x,y] for x in range(40,56) for y in range(12,32) if OP(F0.load()[x,y]) and not cape(F0.load()[x,y])}
    F,log=pauld.run('back',F)
    for i,f in enumerate(F):
        p=f.load()
        for x in range(38,58):
            for y in range(12,29+HY[i]):
                if OP(p[x,y]) and not cape(p[x,y]):p[x,y]=T
        for (x,y),c in HM.items():p[x,y+HY[i]]=c
        for c,m,Y in((LC,1,LY),(RC,0,RY)):
            cc=(c[0],c[1]+Y[i]);arm(f,cc,m,stamp(c,(4.6,5),f,(0,Y[i])))
        arms2.specks(f)
    for c,m in((LC,1),(RC,0)):
        o=pauld.off(F0,I,(c[0]-4,c[1]-4,c[0]+4,c[1]+4,0,0),4)[1:];print('стойка',o);arm(I,(c[0]+o[0],c[1]+o[1]),m,stamp(c,(4.6,5),I,o))
    arms2.specks(I)
    os.makedirs('ab2/back/wide',exist_ok=True);I.save('ab2/back/idle.png')
    for i,f in enumerate(F):f.save('ab2/back/wide/%02d.png'%i)
    grid([('idle',I.crop((22,14,82,82)))]+[('%02d'%i,f.crop((22,14,82,82))) for i,f in enumerate(F)],'m_back.png',(0,0,60,68),6,5)
    for l in log:print(l)
if __name__=='__main__':main()
