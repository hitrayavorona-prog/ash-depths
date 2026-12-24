# Один наплечник на весь широкий шаг (владелец 2026-12-24: «подёргивания в наплечниках»). Раньше каждый кадр был нарисован заново: блики, ржавчина и контур прыгали.
import math
from PIL import Image
K=(0,0,0,255);T=(0,0,0,0);OP=lambda c:c[3]>40
A4=[0,0,1,2,2,3,4,4,3,2,2,1];A3=[0,0,1,1,2,2,3,3,2,2,1,1];Y4=[0,0,-1,-2,-2,-1,0,0,-1,-2,-2,-1];Y3=[0,0,0,-1,-1,0,1,1,0,-1,-1,0]
Z=[0]*12
from rhythm import YF,YB
# ракурс: [(середина в кадре 0, полуоси, ход x, ход y)]
P={'right':[((44,38),(6,5),A4,Y4)],'left':[((46,38),(6,5),A4,Y4)],'se':[((38.5,36.5),(5.8,5.8),A3,YF)],
 'sw':[((53,38.5),(6,5.8),A3,YB)],'nw':[((39,37),(5.4,5.2),A3,YF)],
 'ne':[((53,38.5),(5.2,5.4),A3,[v+1 for v in YB])],
 'front':[((37,36),(5.4,5.2),Z,YF),((57.5,37),(5.2,5.4),[0,0,0,0,0,0,1,1,1,1,1,0],YB)]}
def off(a,b,box,R=2): # точный сдвиг рисунка наплечника кадра b относительно a вокруг ожидаемого
    pa,pb=a.load(),b.load();o=None
    x0,y0,x1,y1,ex,ey=box
    for dx in range(-R,R+1):
        for dy in range(-R,R+1):
            e=.1*(abs(dx)+abs(dy))
            for x in range(x0,x1):
                for y in range(y0,y1):
                    u,v=pa[x,y],pb[x+ex+dx,y+ey+dy];e+=300 if OP(u)!=OP(v) else sum(abs(u[k]-v[k]) for k in(0,1,2))
            if o is None or e<o[0]:o=(e,ex+dx,ey+dy)
    return o
def plan(d,F): # F — 12 кадров; для каждого наплечника: где он сейчас, какой кадр взять образцом
    R=[]
    for c,r,X,Y in P[d]:
        q=(int(c[0]-r[0]),int(c[1]-r[1]),int(c[0]+r[0])+1,int(c[1]+r[1])+1)
        cur=[off(F[0],f,q+(X[i],Y[i]))[1:] for i,f in enumerate(F)]
        def err(i,j):
            a,b=F[i].load(),F[j].load();e=0
            for x in range(q[0],q[2]):
                for y in range(q[1],q[3]):
                    u,v=a[x+cur[i][0],y+cur[i][1]],b[x+cur[j][0],y+cur[j][1]];e+=sum(abs(u[k]-v[k]) for k in(0,1,2))
            return e
        S=[sum(err(i,j) for j in range(12)) for i in range(12)];s=S.index(min(S));R.append((c,r,X,Y,cur,s))
    return R
def cut(im,c,r,o): # рисунок наплечника образца: металл внутри овала и его тёмный контур
    p=im.load();M={}
    for x in range(int(c[0]-r[0])-2,int(c[0]+r[0])+3):
        for y in range(int(c[1]-r[1])-2,int(c[1]+r[1])+3):
            e=math.hypot((x-c[0])/r[0],(y-c[1])/r[1]);q=p[x+o[0],y+o[1]]
            if OP(q) and (e<=1 or (e<=1.3 and sum(q[:3])<75)):M[x,y]=q
    return M
def run(d,F):
    F=[f.copy() for f in F];log=[]
    for c,r,X,Y,cur,s in plan(d,F):
        M=cut(F[s],c,r,cur[s]);log.append((s,cur,[(X[i],Y[i]) for i in range(12)]))
        for i,f in enumerate(F):
            p=f.load();q=f.copy().load();o=cur[i];n=(X[i],Y[i]);N={(x+n[0],y+n[1]):v for (x,y),v in M.items()}
            for x in range(int(c[0]-r[0])-3,int(c[0]+r[0])+4): # остатки прежнего наплечника вокруг нового
                for y in range(int(c[1]-r[1])-3,int(c[1]+r[1])+4):
                    k=(x+o[0],y+o[1]);e=math.hypot((x-c[0])/r[0],(y-c[1])/r[1]);v=q[k]
                    if e<=1.12 and k not in N and OP(v) and sum(v[:3])>=75:
                        air=any(not OP(q[k[0]+a*j,k[1]+b*j]) for a,b in((1,0),(-1,0),(0,-1)) for j in(1,2))
                        p[k]=T if air and not any((k[0]+a,k[1]+b) in N for a,b in((1,0),(-1,0),(0,1),(0,-1))) else K
            for k,v in N.items():p[k]=v
            for _ in(0,1,2): # чёрный след прежнего контура: рядом воздух, а металла или ткани, которые он обводил бы, нет
                q=f.copy().load();dk=lambda c:OP(c) and sum(c[:3])<75
                for x in range(int(c[0]+n[0]-r[0])-5,int(c[0]+n[0]+r[0])+6):
                    for y in range(int(c[1]+n[1]-r[1])-4,int(c[1]+n[1]+r[1])+5):
                        if (x,y) in N or not dk(q[x,y]):continue
                        nb=[(x+a_,y+b_) for a_ in(-1,0,1) for b_ in(-1,0,1) if a_ or b_]
                        if any(not OP(q[x+a_,y+b_]) for a_,b_ in((1,0),(-1,0),(0,1),(0,-1))) and not any(OP(q[k]) and not dk(q[k]) for k in nb):p[x,y]=T
    return F,log
