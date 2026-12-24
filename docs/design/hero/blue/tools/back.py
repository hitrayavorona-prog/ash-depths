# Широкий шаг спиной и стойка: заготовка gen/nv41 (PixelLab по расчёту north.py), дальше правка: один шлем, один наплечник на сторону, чистые руки, кулак и меч.
import os,sys;sys.path.insert(0,'.')
from PIL import Image
import hold,pauld,arms2,pose8draw as pd
from arms import grid
K=(0,0,0,255);T=(0,0,0,0);OP=pauld.OP;C=arms2.C
LY=[0,0,0,0,1,1,2,2,1,1,0,0];RY=[0,0,-1,-1,-2,-2,-2,-2,-2,-1,-1,0];HY=[0,0,0,-1,-1,0,0,0,0,-1,-1,-1]
LC,RC=(35,36),(60,37)
pauld.P['back']=[(LC,(4.6,5),[0]*12,LY),(RC,(4.6,5),[0]*12,RY)]
cape=lambda c:OP(c) and c[1]>=c[0]+5 and 25<c[2]<118 and c[2]>c[0]+12
# рука висит ровно: плечо, предплечье, кулак прямо под ним (правая; левая — зеркально). b и c — навершие: меч смотрит от зрителя, поэтому навершие — на нас, у верхнего края кулака
ARM='''
.KEMLLDK.
.KDLRLDK.
.KKKKKKK.
.KEMLLMDK
.KDLRRLDK
.KEMzLMDK
..KKKKKKK
..KDLRLDK
..KDLRLDK
..KEMLLDK
..KEMLMEK
..KEDzDEK
...KbcKK.
..KMLLMDK
..KLRRLDK
..KMLLDDK
..KEMDDEK
...KKKKK.
'''.strip().split()
def arm(im,c,m,keep): # c — середина наплечника; m — зеркально (левая рука)
    p=im.load();s=-1 if m else 1;X=lambda x:c[0]+s*(x-c[0]);Y0=c[1]+2;Y1=Y0+len(ARM)
    for y in range(c[1]+3,c[1]+29): # прежняя рука и меч
        for x in range(c[0]-4,c[0]+17):
            k=(X(x),y);q=p[k]
            if k in keep or not OP(q) or cape(q) or y>=64:continue
            near=any(cape(p[k[0]+a,k[1]+b]) for a in(-1,0,1) for b in(-1,0,1))
            if y>=Y1-2 and near and sum(q[:3])<75:continue # край плаща ниже кулака остаётся
            if y<c[1]+7 and x<c[0]-1 and sum(q[:3])<75:continue # шов капюшона
            p[k]=T
    A={(X(c[0]-3+i),Y0+j):(K if q=='K' else (125,84,53,255) if q=='z' else hold.Z1 if q=='b' and not m else hold.Z2 if q=='c' and not m else K if q in 'bc' else C[q]) for j,row in enumerate(ARM) for i,q in enumerate(row) if q!='.'}
    for y in range(Y0,Y1): # между плащом и рукой — ткань, без чёрных полос и просветов
        L=[x for x in range(c[0]-9,c[0]+12) if (X(x),y) in A]
        if not L:continue
        last=None
        for x in range(c[0]-9,min(L)):
            k=(X(x),y)
            if cape(p[k]):last=p[k]
            elif k not in keep and last and not OP(p[k]):p[k]=last
    for k,q in A.items():
        if k not in keep:p[k]=q
    E={};YE=64
    for y in range(c[1]+5,YE):
        a=[x for x in range(c[0]-9,c[0]+17) if (X(x),y) in A];e=[x for x in range(c[0]-9,c[0]+17) if cape(p[X(x),y]) and (X(x),y) not in A]
        if a and y<Y1-1:
            for x in range(max(a)+1,c[0]+17):p[X(x),y]=T
        elif e:E[y]=max([x for x in e if not a or x<=max(a)] or [0])
    for y,o in list(E.items()): # край плаща ниже кулака: без дыр и зубцов, обведён одной линией, за ним пусто
        u,v=E.get(y-1,o),E.get(y+1,o);o=max(min(o,max(u,v)),min(u,v));last=None
        for x in range(c[0]-9,o+1):
            k=(X(x),y)
            if cape(p[k]):last=p[k]
            elif last and k not in A and k not in keep:p[k]=last
        for x in range(o+1,c[0]+17):
            if (X(x),y) not in A:p[X(x),y]=K if x==o+1 else T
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
