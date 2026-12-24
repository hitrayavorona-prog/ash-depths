# Свободная (левая) рука: один рисунок на весь широкий шаг, идёт за наплечником, кисть качается на точку в общие кадры TW
# (владелец 2026-12-24: «вниз-влево, вверх-влево скорость и амплитуда плеч отличаются от всех»). Раньше рука от локтя складывалась по-своему в каждом кадре
import math,sys
import pauld,rhythm
from PIL import Image
K=(0,0,0,255);T=(0,0,0,0);OP=lambda c:c[3]>40
# сторона: (номер наплечника, кадр-образец, сдвиг кисти в кадрах TW, [локоть и кисть в каждом кадре], полуширина) — от угла (середина−13, середина−8)
A={'left':(0,8,(1,0),[((16.5,17),(9.5,28)),((16.5,17),(10,28)),((16.5,17),(11,29.5)),((16.5,17),(13.5,30)),((15.5,17),(14.5,30)),((15.5,17),(15,30)),((16,17),(15,30)),((16,17),(15,30)),((16,17),(14.5,30.5)),((15,17),(12.5,30)),((15,17),(11,30)),((16,17),(9,28))],3.7),
 'sw':(0,8,(1,0),[((17,18),(13,32)),((16.5,18),(12.5,32)),((17.5,18),(15,31)),((17.5,18),(15.5,31)),((18,18),(16,31)),((18.5,17),(16.5,30)),((18.5,16),(15.5,29.5)),((18,17),(15,30)),((18,18),(15,30.5)),((18,18),(15.5,31)),((18,18.5),(15.5,31)),((17,18),(13.5,32))],4.2),
 'front':(1,5,(0,-1),[((18,17),(17,29)),((18,17),(17.5,29)),((18.5,17),(17.5,29)),((18.5,17),(18.5,28)),((18.5,17),(18.5,28)),((18.5,16),(18.5,27)),((18.5,16),(18.5,27)),((18.5,16),(18.5,27)),((18.5,16),(18.5,27)),((18.5,17),(18.5,28)),((18,17),(18,28)),((18,17),(17.5,29))],3.4)}
SH0=(15,11) # откуда выходит рука под наплечником
def dist(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1];t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));return math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)
def mask(E,w):
    e,h=E;return {(x,y) for x in range(0,30) for y in range(11,40) if min(dist((x,y),SH0,e) if y>=12 else 9,dist((x,y),e,h))<=w and y<=h[1]+3}
def run(d,G):
    if d not in A:return G
    k,s,sw,E,w=A[d];c,r,X,Y=pauld.P[d][k];O=[(int(c[0])+X[i]-13,int(c[1])+Y[i]-8) for i in range(12)]
    t=G[s].load();o=O[s];M0=mask(E[s],w);M={q:t[q[0]+o[0],q[1]+o[1]] for q in M0 if OP(t[q[0]+o[0],q[1]+o[1]])}
    cape=lambda q:OP(q) and q[1]>=q[0]+5 and 25<q[2]<118 and q[2]>q[0]+12
    out=[]
    for i,g in enumerate(G):
        g=g.copy();p=g.load();q=g.copy().load();u=O[i];old=mask(E[i],w)
        dy=rhythm.BOB[i]-rhythm.BOB[s];N={}
        for (x,y),v in M.items():
            f=(rhythm.TW[i]-rhythm.TW[s]) if y>=19 else 0;N[x+u[0]+sw[0]*f,y+u[1]+sw[1]*f]=v
        if sw[1] and rhythm.TW[i]<rhythm.TW[s]: # кисть ниже на точку: строка локтя повторяется, чтобы не было щели
            for (x,y),v in M.items():
                if y==18:N[x+u[0],19+u[1]]=v
        for x,y in old: # под прежней рукой: то, что рядом с ней снаружи; воздух, если снаружи воздух
            z=(x+u[0],y+u[1])
            if z in N or not OP(q[z]):continue
            L=next((q[z[0]-j,z[1]] for j in range(1,12) if (x-j,y) not in old),T);R=next((q[z[0]+j,z[1]] for j in range(1,12) if (x+j,y) not in old),T)
            if d=='front':p[z]=T if z[0]>max((n[0] for n in N if n[1]==z[1]),default=0) else K
            elif not OP(L) and not OP(R):p[z]=T
            else:
                b=t[z[0],z[1]-dy] if (z[0]-o[0],z[1]-dy-o[1]) not in M0 else T # туловище из кадра-образца
                p[z]=b if OP(b) and (OP(L) or OP(R)) else R if cape(R) else K
        for z,v in N.items():p[z]=v
        out.append(g)
    return out
def cloak(d,G): # «влево»: плащ за плечом — ровный край без уступов и без чёрных щелей в ткани
    if d!='left':return
    cp=lambda q:OP(q) and q[1]>=q[0]+4 and 25<q[2]<118 and q[2]>q[0]+12
    for i,g in enumerate(G):
        p=g.load();q=g.copy().load();c,r,X,Y=pauld.P['left'][0];cx,cy=int(c[0])+X[i],int(c[1])+Y[i]
        R={}
        for y in range(cy-6,66):
            xs=[x for x in range(cx,92) if OP(q[x,y])]
            if xs:R[y]=max(xs)
        W=dict(R)
        for y in range(64,cy-3,-1):
            if y in W and y+1 in W and y<58:W[y]=max(W[y],W[y+1]-2)
        Z=[y for y in range(cy-6,cy+15) if y in R] # за плечом край прямой, без ступенек
        for m in Z:
            for u in Z:
                for v in Z:
                    if u<m<v:W[m]=max(W.get(m,0),int(R[u]+(R[v]-R[u])*(m-u)/(v-u)))
        for y in range(cy-2,66): # щели внутри ткани
            for x in range(cx+5,W.get(y,0)):
                if OP(p[x,y]) and sum(p[x,y][:3])<75:
                    a=next((j for j in range(1,4) if cp(q[x-j,y])),0);b=next((j for j in range(1,4) if cp(q[x+j,y])),0)
                    if a and b:p[x,y]=q[x+b,y]
        for y in range(cy-5,58): # край
            if y in R and W[y]>R[y]:
                src=next((q[x,k] for k in range(y,y+12) for x in range(R[y],R[y]-9,-1) if cp(q[x,k])),(36,46,66,255))
                for x in range(R[y]-1,W[y]):
                    if not OP(q[x,y]) or sum(q[x,y][:3])<75:p[x,y]=src
                p[W[y],y]=K
# шлем вбок не ездит
HX={'front':[0,1,1,1,1,1,0,0,0,0,0,0],'se':[0,0,0,1,1,0,0,0,0,0,0,0],'ne':[0]*7+[1]*5,'nw':[0]*7+[1]*5,'sw':[0,1,1,1,1,1,0,0,0,0,0,0]}
def headx(d,G,n=17):
    for i,dx in enumerate(HX.get(d,[])):
        if not dx:continue
        im=G[i];s=im.copy().load();p=im.load();b=im.crop((0,0,96,28)).getbbox();t=b[1]
        for y in range(t,t+n):
            r=[x for x in range(b[0],b[2]) if OP(s[x,y])]
            if not r or y>t+12:continue
            a,e=min(r),max(r)
            for x in range(a,e+1):
                if x+dx<=94 and OP(s[x,y]):p[x+dx,y]=s[x,y]
            p[a,y]=T if not OP(s[a-1,y]) else s[a,y]

# Дальнее плечо: тот же ход 2 точки, навстречу ближнему. Сейчас (замер far.py) -> нужно −A2
FAR={'se':(1,[0,0,0,-1,-1,-3,-4,-4,-2,-1,0,0],33,62),'ne':(-1,[0,0,0,-2,-3,-4,-4,-4,-4,-3,-2,-1],31,51),'nw':(1,[0,0,0,0,0,-1,-3,-3,-1,-1,0,0],30,60)}
def far(d,G,w=7):
    if d not in FAR:return
    cp=lambda q:OP(q) and q[1]>=q[0]+4 and 25<q[2]<118 and q[2]>q[0]+12
    side,cur,y0,y1=FAR[d]
    for i,g in enumerate(G):
        dl=-rhythm.A2[i]-cur[i]
        if not dl:continue
        p=g.load();q=g.copy().load()
        for y in range(y0+rhythm.BOB[i],y1+rhythm.BOB[i]):
            xs=[x for x in range(20,80) if OP(q[x,y])]
            if not xs:continue
            e=max(xs) if side>0 else min(xs)
            S=[(e-side*k,q[e-side*k,y]) for k in range(w)]
            if y>=46+rhythm.BOB[i] and sum(cp(c) for _,c in S[:4])>=2:continue # здесь край — плащ, его не трогаем
            if dl*side>0: # наружу: промежуток — тем, что было на стыке
                for k in range(1,abs(dl)+1):p[S[-1][0]+side*k,y]=S[-1][1]
            else:
                for k in range(abs(dl)):p[e-side*k,y]=T
            for x,c in S:
                if OP(c):p[x+dl,y]=c
