# Единая поза меча в остальных ракурсах: снять старый меч, дорисовать тело под ним, поставить новый. Исходники ab3src/, результат ab3/
import os,sys,math;sys.path.insert(0,'.')
from PIL import Image
import pose8draw as pd,sw3v,swd
from pose8 import pr
from arms import grid
K=(0,0,0,255);T=(0,0,0,0);NM=['idle']+['wide/%02d'%i for i in range(12)]
OP=lambda c:c[3]>40
steel=lambda c:OP(c) and c[2]>=c[0]-6 and sum(c[:3])>225
# остриё стойки, вектор остриё→гарда, полудлина гарды, навершие относительно острия
G={'right':((74,63),(-23,-4),5,(-34,-8)),'se':((69,69),(-25,-11),8,(-39,-15)),'front':((57,76),(-20,-19),9,(-33,-25)),'left':((19,65),(21,-11),0,None),'nw':((21,64),(12,-7),0,None)}
def tip(d,im):
    p=im.load()
    if d in('right','se'):
        x=max(x for x in range(96) for y in range(50,76) if steel(p[x,y]) and sum(p[x,y][:3])>500);return x,[y for y in range(50,76) if sum(p[x,y][:3])>500][-1]
    if d in('left','nw'):
        x=min(x for x in range(96) for y in range(50,76) if steel(p[x,y]) and sum(p[x,y][:3])>300);return x,[y for y in range(50,76) if sum(p[x,y][:3])>300][-1]
    y=max(y for y in range(96) for x in range(50,64) if sum(p[x,y][:3])>600);return [x for x in range(48,66) if sum(p[x,y][:3])>600][-1],y
dark=lambda c:OP(c) and c[2]>c[0] and 150<sum(c[:3])<=225
def erase(d,im,mir=None):
    t=tip(d,im);_,v,gl,pm=G[d];g=(t[0]+v[0],t[1]+v[1]);n=math.hypot(*v);u=(-v[0]/n,-v[1]/n);w=(-u[1],u[0]);s=im.copy().load();im=im.copy();p=im.load();B={};Q={}
    for x in range(96):
        for y in range(96):
            a=(x-g[0])*u[0]+(y-g[1])*u[1];b=(x-g[0])*w[0]+(y-g[1])*w[1]
            if .5<=a<=n+1.5 and abs(b)<=(3.9 if d=='right' else 2.9) and (steel(s[x,y]) or dark(s[x,y])):B[x,y]=w
            if gl and abs(a)<=2.8 and abs(b)<=gl+1 and (steel(s[x,y]) or dark(s[x,y])):Q[x,y]=u
            if pm and math.hypot(x-t[0]-pm[0],y-t[1]-pm[1])<=2.9 and (steel(s[x,y]) or dark(s[x,y])) and (d!='front' or x<=27):Q[x,y]=u
    M={**B,**Q}
    for (x,y),r in list(M.items()):
        for i in(-1,0,1):
            for j in(-1,0,1):
                q=(x+i,y+j)
                if q not in M and OP(s[q]) and sum(s[q][:3])<40:M[q]=r
    for (x,y),r in M.items():
        if mir and y>52 and mir(x,y) is not None:
            c=mir(x,y)
            if OP(c) and y<64 and c[0]>c[2]+8:q=(c[0]*3+c[1]*6+c[2])//14;c=(q,q+6,q+20,255) # сумка и ремни чужого бока — сталью в тени
            if d=='se' and y<63 and OP(c) and sum(c[:3])>150:c=tuple(int(q*.62) for q in c[:3])+(255,) # бедро в тени руки: блики у клинка мигали
            p[x,y]=c;continue
        e=[]
        for sg in(1,-1):
            for k in range(1,16):
                q=(round(x+sg*k*r[0]),round(y+sg*k*r[1]))
                if q not in M:e.append((k,s[q]));break
        e.sort(key=lambda z:z[0])
        p[x,y]=T if len(e)<2 or any(not OP(c) for _,c in e) else e[0][1]
    for (x,y) in M: # край тела обведён
        if OP(p[x,y]) and any(not OP(p[x+i,y+j]) for i,j in((1,0),(-1,0),(0,1),(0,-1))):p[x,y]=K
    q=im.copy().load()
    for (x,y) in M:
        if not OP(q[x,y]) and any(OP(q[x+i,y+j]) and sum(q[x+i,y+j][:3])>60 for i,j in((1,0),(-1,0),(0,1),(0,-1))):p[x,y]=K
    q=im.copy().load();O={(0,0)};S=[(0,0)] # просветы внутри тела — тень
    while S:
        x,y=S.pop()
        for i,j in((1,0),(-1,0),(0,1),(0,-1)):
            c=(x+i,y+j)
            if 0<=c[0]<96 and 0<=c[1]<96 and c not in O and not OP(q[c]):O.add(c);S.append(c)
    for c in M:
        if not OP(q[c]) and c not in O:p[c]=K
    for c in M: # одиночные точки контура в воздухе
        if OP(p[c]) and sum(p[c][:3])<40 and not any(OP(p[c[0]+i,c[1]+j]) and sum(p[c[0]+i,c[1]+j][:3])>=40 for i in(-1,0,1) for j in(-1,0,1)) and any((c[0]+i,c[1]+j) in O for i,j in((1,0),(-1,0),(0,1),(0,-1))):p[c]=T
    return im,g,M
def load(d):return [(n,Image.open('ab3src/%s/%s.png'%(d,n)).convert('RGBA')) for n in NM]
def fit(im,M,src,SM,full): # зеркальный кадр src, сдвинутый так, чтобы ноги совпали; None там, где источник сам закрыт мечом
    a,q=im.load(),src.load();best=None
    for dy in((0,) if full else (-2,-1,0,1,2)):
        for dx in((0,) if full else range(-5,6)):
            e=n=0
            for x in range(30,64):
                for y in range(58,80):
                    X,Y=95-x+dx,y+dy
                    if (x,y) in M or (X,Y) in SM:continue
                    u,v=a[x,y],q[X,Y];n+=1;e+=300 if OP(u)!=OP(v) else sum(abs(u[k]-v[k]) for k in range(3)) if OP(u) else 0
            if best is None or e/n<best[0]:best=(e/n,dx,dy)
    _,dx,dy=best
    def f(x,y):
        c=(95-x+dx,y+dy);return None if c in SM else q[c]
    return f
def bare(d): # кадры без меча: [(имя, кадр, гарда старого меча)]
    L=load(d);E=[erase(d,im) for _,im in L];R=[]
    if d in('left','nw'):return [(n,)+e[:2] for (n,_),e in zip(L,E)]
    if d=='front':S=[im for _,im in L];SM=[e[2] for e in E]
    elif d=='right':
        q=[erase('left',im) for _,im in load('left')];S=[a[0] for a in q];SM=[a[2] for a in q]
    else:S=[Image.open('ab2/sw/%s.png'%n).convert('RGBA') for n in NM];SM=[{(x,y):1 for x in range(0,38) for y in range(48,80) if x<28 or y<62}]*13
    for i,(n,im) in enumerate(L):
        j=0 if i==0 else (i-1+6)%12+1;R.append((n,)+erase(d,im,fit(im,E[i][2],S[j],SM[j],d=='front'))[:2])
    if d=='front':
        for n,im,g in R:
            p=im.load()
            for y in range(46,56):
                for x in range(20,30):
                    if x<28 or not OP(p[x-1,y]) and sum(p[x,y][:3])<40 and x<28:p[x,y]=T
                if not OP(p[28,y]) and OP(p[29,y]):p[28,y]=K
    return R
def islands(im,n=14): # мелкие обрывки, не связанные с телом
    p=im.load();seen=set()
    for x in range(96):
        for y in range(96):
            if OP(p[x,y]) and (x,y) not in seen:
                C=[(x,y)];seen.add((x,y))
                for a,b in C:
                    for i in(-1,0,1):
                        for j in(-1,0,1):
                            c=(a+i,b+j)
                            if 0<=c[0]<96 and 0<=c[1]<96 and c not in seen and OP(p[c]):seen.add(c);C.append(c)
                if len(C)<n:
                    for c in C:p[c]=T
FACE={'right':0,'se':45,'front':90,'left':180};H={'right':(-4,-1),'se':(-6,-1),'front':(-6,-1),'left':(6,-2)}
TH=28;PS={'right':12,'se':-11,'front':24,'left':12}
from arms2 import wrist,split,save
import hold,rhythm
LAY={}
V={'right':(25.6,12.8),'se':(20.1,20.1),'front':(20.1,20.1),'left':(-24.9,8.3)} # один неизменный клинок на весь цикл; наклоны ровные — 1:2, 1:1, 1:1, 1:3, без рваных ступеней; лицом — наискось перед собой: вдоль предплечья читался как выкидной нож (владелец)
# вверх-влево: локоть по кадрам; предплечье и пустой кулак продолжают его (владелец: «кулак отрывается»)
NWE=[(36,47),(34,47),(33,47),(34,47),(35,46),(37,47),(39,48),(39,50),(38,50),(37,49),(36,47),(34,46),(34,47)]
# «Вверх-влево»: рука одна на весь шаг и идёт за наплечником («предплечье от плеча отрывается»), но живая, а не из одинаковых колец («как протез», владелец 2026-12-24).
# Образец — та же левая рука на виде «влево»: тёмный сустав, круглый налокотник, предплечье сужается к запястью. x = середина наплечника − 10 + столбец, y = середина + 4 + строка; s — тень, r — ремни, z — ржавчина
NWARM='''
.....KDLLMEsK.
.....KELMDsKK.
....KKsKMEKsK.
....KDLMKKEsKK
...KDzMRLKrrKK
...KEMRLMKrrK.
...KEMzDMKrKK.
....KEDDEKrKK.
...KsEEsKsrKK.
...KMRLDEKrKK.
..KDLRLDEKKK..
..KDLRzDEKK...
..KMLLzDEKK...
..KMLMDEKK....
..KDzMDEK.....
..KsEEEsK.....
.KDMLLMEK.....
.KMLRLDEK.....
.KDLLMDsK.....
.KEKMKDEK.....
..KKKKKK......
'''.strip().split()
NWEL=8 # с этой строки — предплечье и кисть: мах от локтя, по точке в те кадры, где наплечник стоит
NWSW=[-1,-1,-1,0,0,1,1,1,1,0,0,-1]
NWC=(39,37)
def nwarm(im,i,e=(0,0)):
    p=im.load();ex,ey=NWE[i];ex+=e[0];ey+=e[1];h0=(ex-1,ey+10);C=sw3v.C
    for y in range(ey+2,h0[1]+7): # прежнее предплечье и кулак
        for x in range(24,ex-2 if y<h0[1]+4 else h0[0]+4):
            if y<h0[1]+4 or i not in(5,6,7,8,9):p[x,y]=T
    c=(NWC[0]+1,NWC[1]-1) if i==0 else (NWC[0]+rhythm.TO['nw'][0][i-1],NWC[1]+rhythm.TO['nw'][1][i-1]);h=(c[0]-4,c[1]+20);A={}
    for j,row in enumerate(NWARM):
        for k,q in enumerate(row):
            if q!='.':A[c[0]-10+k+(NWSW[i-1] if i and j>=NWEL else 0),c[1]+4+j]={'K':K,'z':(125,84,53,255),'s':(34,34,51,255),'r':(51,20,22,255)}.get(q) or C[q]
    cp=lambda q:OP(q) and q[1]>=q[0]+5 and 25<q[2]<118 and q[2]>q[0]+12
    for y in range(c[1]+4,h[1]+4):
        r=[x for x in range(20,60) if (x,y) in A]
        if not r:continue
        for x in range(18,min(r)):p[x,y]=T
        for x in range(max(r)+1,max(r)+9): # между рукой и плащом — тень, без обрывков прежней руки
            if cp(p[x,y]):break
            if y<h[1]-2 or not OP(p[x,y]):p[x,y]=K if y<h[1]+1 else p[x,y]
    for y in range(c[1]+4,h[1]+3): # обрывки прежней кисти между рукой и плащом — в тень
        r=[x for x in range(20,60) if (x,y) in A]
        if r:
            for x in range(max(r)+1,max(r)+8):
                if cp(p[x,y]):break
                if OP(p[x,y]):p[x,y]=K
    if i in(0,1,2,3,4,10,11,12): # ноги под кулаком нет: обрывки прежней руки убрать, край плаща обвести
        pe=None
        for y in range(h[1]+3,h[1]+12):
            e=min((x for x in range(28,60) if all(cp(p[x+k,y]) for k in range(5))),default=None)
            if e is None or (pe is not None and e>pe+2):continue # тёмный подол не резать
            pe=e
            for x in range(18,e):p[x,y]=K if x==e-1 else T
    if i in(5,6,7,8,9): # тень от кисти на голени, чтобы рука не сливалась с ногой
        for y in range(c[1]+25,c[1]+29):
            for x in range(c[0]-11,c[0]+1):
                if OP(p[x,y]) and not cp(p[x,y]):p[x,y]=tuple(int(v*(.45+.12*(y-c[1]-25))) for v in p[x,y][:3])+(255,)
    for q,v in A.items():p[q]=v
    seen=set() # мелкие обрывки, ни к чему не прикреплённые
    for y in range(40,92):
        for x in range(18,80):
            if (x,y) in seen or not OP(p[x,y]):continue
            st=[(x,y)];comp=[];seen.add((x,y))
            while st:
                u,v=st.pop();comp.append((u,v))
                for w in((u+1,v),(u-1,v),(u,v+1),(u,v-1)):
                    if 0<=w[0]<96 and 0<=w[1]<96 and w not in seen and OP(p[w]):seen.add(w);st.append(w)
            if len(comp)<14:
                for w in comp:p[w]=T
# Кисть, предплечье и меч — одно целое: идут вместе с телом (качание шлема), шаг не больше точки. Нельзя сглаживать кисть отдельно от руки: она «отделяется» при ходьбе (владелец 2026-12-24)
PATH={'se':(rhythm.A3,[0,0,0,-1,-1,0,1,1,0,-1,-1,0]),'right':(rhythm.A4,[0,0,-1,-2,-2,-1,0,0,-1,-2,-2,-1]),
 'front':([0,0,0,-1,-1,-1,-1,0,0,0,0,0],[0,0,0,-1,-1,0,1,1,0,-1,-1,0]),'left':([-1-v for v in rhythm.A4],[-1,-1,-2,-3,-3,-2,-1,-1,-2,-3,-3,-2])}
FORE={'se':(32,48,41),'right':(42,48,51),'front':(25,43,35)} # предплечье в кадре 0: левый край, верх (ниже локтя), правый край
def forearm(im,d,g0,g,t):
    """двигает предплечье туда же, куда кисть: t — куда встал кулак, g — где он был"""
    dx,dy=t[0]-g[0],t[1]-g[1]
    if d not in FORE or not(dx or dy):return
    x0,y0,x1=FORE[d];ox,oy=g[0]-g0[0],g[1]-g0[1];s=im.copy().load();p=im.load()
    for y in range(y0+oy+min(dy,0),g[1]+H[d][1]):
        for x in range(x0+ox+min(dx,0),x1+ox+max(dx,0)+1):
            u,v=x-dx,y-dy
            if x0+ox<=u<=x1+ox and v>=y0+oy and OP(s[u,v]):p[x,y]=s[u,v]
            elif x0+ox<=x<=x1+ox and y>=y0+oy and OP(s[x,y]):p[x,y]=K
GDS={'front':4.0,'se':4.0,'right':3.7} # расстояние от кулака до гарды
def do(d):
    o=[];BB=bare(d);g0=BB[1][2]
    for n,im,g in BB:
        i=int(n[5:]) if n!='idle' else -1;islands(im);e=rhythm.apply(im,d,i);g=(g[0]+e[0],g[1]+e[1])
        if d=='se':
            p=im.load()
            for x in range(24,35):
                for y in range(47,56):
                    if OP(p[x,y]) and sum(p[x,y][:3])<60 and not OP(p[x,y-1]) and not OP(p[x,y+1]):p[x,y]=T
        if d=='nw':
            nwarm(im,i+1,e);islands(im)
        if d!='nw':
            
            if i>=0:
                t=(g0[0]+PATH[d][0][i],g0[1]+PATH[d][1][i]);(d,i)!=('front',10) and forearm(im,d,g0,g,t);g=t
            h=(g[0]+H[d][0],g[1]+H[d][1]);pd.GL,pd.GD,pd.PM=5.2 if d=='front' else 4.2,GDS.get(d,4.0),4.9;p=im.load()
            hs=(h[0]+(.5 if d in('se','front') else 0),h[1]);S=hold.sword(hs,V[d],hold.ST[hold.KIND])
            pre=im.copy()
            for (x,y),c in S.items():
                if 0<=x<96 and 0<=y<96 and not(d=='left' and OP(p[x,y])):p[x,y]=c
            if d!='left':
                for (x,y),c in pd.fist(h).items():p[x,y]=c
                hold.leather(im,h,hs,V[d],hold.ST[hold.KIND],pd.fist(h))
                wrist(im,h,(-1,0,1,2))
            if d in('se','right'):LAY[d,n]=split(im,pre,S)
        o.append((n,im))
    return o
if __name__=='__main__':
    BX={'front':(8,14,74,88),'se':(14,14,80,88),'right':(18,14,84,88),'left':(10,14,76,88),'nw':(10,14,76,88)}
    for d in sys.argv[2:]:
        if sys.argv[1]=='bare':grid([(n,im) for n,im,_ in bare(d)],'e_%s.png'%d,(BX[d][0],40,BX[d][2],82),7,7)
        else:
            L=do(d);save('ab3',d,L,{n:v for (k,n),v in LAY.items() if k==d})
            grid(L,'e_%s.png'%d,BX[d],5,7)
