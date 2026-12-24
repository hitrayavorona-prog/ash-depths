# Широкий шаг по диагоналям: локти ближе к корпусу, плечи спокойнее, меч по варианту 1. Ноги, шлем и плащ не меняются. Исходники — ab/<сторона>
import os,sys,glob
sys.path.insert(0,'.')
from PIL import Image,ImageDraw
import sw3v,sw45all
K=(0,0,0,255);T=(0,0,0,0)
def lerp(P,y): # P=[(y,x),…] — ломаная по строкам
    if y<=P[0][0]:return P[0][1]
    for (a,u),(b,v) in zip(P,P[1:]):
        if y<=b:return u+(v-u)*(y-a)/(b-a)
    return P[-1][1]
def move(im,y0,y1,xa,xb,dx): # полоса [xa..xb] каждой строки сдвигается на dx; за ней открывается то, что было дальше: плащ или пустота
    p=im.load();s=im.copy().load()
    for y in range(y0,y1+1):
        d=int(round(lerp(dx,y)));a,b=int(round(lerp(xa,y))),int(round(lerp(xb,y)))
        if not d:continue
        f=s[b+1,y] if d<0 else (K if s[a,y][3]>40 else T)
        for k in range(abs(d)):
            x=b-k if d<0 else a+k;p[x,y]=f if f[3]>40 and sum(f[:3])>0 else (K if f[3]>40 else T)
        op=[x for x in range(a,b+1) if s[x,y][3]>40]
        if not op:continue
        for x in range(a,b+1):
            if s[x,y][3]>40 or (x>op[-1] if d<0 else x<op[0]):p[x+d,y]=s[x,y] # пустота снаружи руки стирает её старый контур, просвет у корпуса — нет
    return im
def grid(L,out,box=(20,14,76,82),Z=8,c=7):
    w,h=box[2]-box[0],box[3]-box[1];S=Image.new('RGB',(c*w*Z,((len(L)+c-1)//c)*h*Z),'#7a6a5a');D=ImageDraw.Draw(S)
    for n,(t,im) in enumerate(L):
        q=im.crop(box).resize((w*Z,h*Z),0);X,Y=(n%c)*w*Z,(n//c)*h*Z;S.paste(q,(X,Y),q);D.text((X+30,Y+4),t,fill='yellow')
        for k in range(0,w,10):D.line((X+k*Z,Y,X+k*Z,Y+6),fill='white');D.text((X+k*Z+2,Y+h*Z-12),str(box[0]+k),fill='white')
        for k in range(0,h,10):D.text((X+2,Y+k*Z-5),str(box[1]+k),fill='cyan')
    S.save(out)
def sw():
    o=[]
    for n,g in sw45all.J:
        if n[:4]=='walk':continue
        x,y=sw3v.sc(33,45);o.append((n,sw3v.draw(n,g,.75,round(y*sw3v.L0)-1)))
    return o
import swd,sw45
C=sw45.C
load=lambda d:[(f,Image.open('ab/%s/%s.png'%(d,f)).convert('RGBA')) for f in ['idle']+['wide/%02d'%i for i in range(12)]]
def paste(im,D,over=True):
    p=im.load()
    for (x,y),c in D.items():
        if 0<=x<96 and 0<=y<96 and (over or p[x,y][3]<40):p[x,y]=c
def art(rows,x0,y0):return {(x0+i,y0+j):C[c] for j,r in enumerate(rows) for i,c in enumerate(r) if c!='.'}
def blade(x0,y0,dx,dy): # клинок от (x0,y0) до острия (+dx,+dy), пологий: по столбцам; обе кромки сходятся одинаково
    P={};n=abs(dx);s=1 if dx>0 else -1
    for i in range(n+1):
        r=n-i;c=y0+int(math_floor(dy*i/n+.5));w=0 if r<2 else 1
        for u in range(-w,w+1):P[(x0+s*i,c+u)]=swd.RI if u==0 else swd.LI if u<0 else swd.DK
    return swd.outline(P)
from math import floor as math_floor
# --- вниз-влево: свободная рука. n:(наплечник, локоть, кисть; сдвиг наплечника, локтя, кисти)
SW={0:(52,56,53,1,2,2),1:(52,56,53,1,2,2),2:(52,58,54,0,1,1),4:(54,62,57,0,-1,-1),5:(56,64,59,-1,-3,-2),6:(56,65,60,-1,-3,-3),7:(56,64,60,-1,-3,-3),8:(55,63,59,0,-2,-2),10:(53,58,55,0,1,1),11:(52,57,54,1,2,2)}
def do_sw():
    o=[]
    for n,im in sw():
        i=int(n[5:]) if n!='idle' else -1
        if i in SW:
            a,b,c,sa,sb,sc_=SW[i];dy=sw45all.AN['wide'][i][1]-54
            move(im,31+dy,60+dy,[(31,a-6),(39+dy,a-4),(43+dy,b-4),(50+dy,c-3),(60+dy,c-4)],[(31,a+6),(37+dy,a+7),(41+dy,b+4),(43+dy,b+5),(47+dy,b+5),(50+dy,b+2),(53+dy,c+4),(60+dy,c+3)],[(31,sa),(38+dy,sa),(41+dy,sb),(50+dy,sc_),(60+dy,sc_)])
            if sb<0: # плащ за рукой: от локтя ровно вниз к его нетронутому краю
                p=im.load();R=lambda y:max(x for x in range(40,80) if p[x,y][3]>40)
                y0,y1=48+dy,next(y for y in range(56+dy,66+dy) if R(y)-R(y-1)>=2 or y==65+dy);x0,x1=R(y0),R(y1)
                for y in range(y0,y1+1):
                    e=round(x0+(x1-x0)*(y-y0)/max(1,y1-y0));r=R(y)
                    for x in range(r+1,e+1):p[x,y]=K if x==e else (21,21,38,255)
        o.append((n,im))
    return o
# --- вниз-вправо: свободная рука не вылетает вперёд
SE={0:(-1,-3,-4),1:(-1,-3,-4),2:(0,-2,-3),10:(0,-1,-1),11:(-1,-3,-4)}
def do_se():
    o=[]
    for n,im in load('se'):
        i=int(n[5:]) if n!='idle' else -1
        if i in SE:
            a,b,c=SE[i];move(im,31,59,[(31,56),(42,56),(46,58),(59,60)],[(31,64),(40,67),(46,70),(50,72),(59,72)],[(31,a),(40,a),(45,b),(51,c),(59,c)])
        o.append((n,im))
    return o
FN='''
.KKKK.
KLRLMK
KLEMDK
KMMEDK
.KKKK.'''.strip('\n').split('\n')
# --- вверх-вправо: дальняя рука одной толщины (nearm.py), рука с мечом ближе к бедру, меч вместо обрубка. n:(кисть x,y; обрубок с x,с y; сдвиг кисти)
NE={-1:(61,56,60,58,0),0:(60,57,62,54,-2),1:(60,58,62,55,-2),2:(60,57,61,56,-2),3:(62,56,60,58,-2),4:(61,56,60,58,-2),5:(62,57,60,59,-3),6:(63,57,60,60,-3),7:(62,57,60,60,-3),8:(62,57,60,59,-3),9:(61,56,60,58,-2),10:(61,56,60,57,-2),11:(60,57,62,54,-2)}
def do_ne():
    import nearm
    o=[]
    for n,im in load('ne'):
        i=int(n[5:]) if n!='idle' else -1
        if i>=0:im=nearm.fix(i)
        hx,hy,ex,ey,d=NE[i];p=im.load()
        for y in range(ey,66):
            for x in range(ex,76):
                if not(y>61 and i in(0,1,2,11)):p[x,y]=T
        if d:move(im,43,61,[(43,54),(50,55),(57,57),(61,57)],[(43,65),(50,68),(57,70),(61,70)],[(43,0),(47,d/2),(55,d),(61,d)])
        hx+=d;B=blade(hx+4,hy+1,17,3);paste(im,B)
        G={(hx+3+(1 if j<-1 else 0),hy+1+j):C['R'] if j<0 else C['L'] for j in range(-3,4)}
        for (x,y) in list(G):
            for t in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
                if t not in G and B.get(t,K)==K:p[t]=K
        paste(im,G);paste(im,art(FN,hx-3,hy-2));o.append((n,im))
    return o
# --- вверх-влево: меч в дальней руке, спереди виден только его конец — теперь во всех кадрах одинаковый. n:(левее чего старый клинок; сдвиг плеча, локтя, кисти ближней руки; дальняя рука)
NW={-1:(31,0,0,0,0),0:(26,1,2,3,-1),1:(26,1,2,3,-1),2:(28,0,1,2,-1),3:(30,0,0,1,0),4:(33,0,0,0,0),5:(35,0,0,0,0),6:(34,0,0,0,0),7:(34,0,0,0,0),8:(32,0,0,0,0),9:(29,0,1,1,0),10:(28,0,1,2,0),11:(26,1,2,3,-1)}
BY={-1:0,0:1,1:2,2:1,3:0,4:0,5:0,6:1,7:2,8:1,9:0,10:0,11:1}
def do_nw():
    o=[]
    for n,im in load('nw'):
        i=int(n[5:]) if n!='idle' else -1;ex,a,b,c,f=NW[i];p=im.load()
        for y in range(54,68):
            for x in range(12,ex+1):
                if y>=57 or x<ex-1:p[x,y]=T
        if c:move(im,32,60,[(32,27),(42,26),(46,23),(60,18)],[(32,43),(41,42),(44,38),(50,36),(57,33),(60,33)],[(32,a),(42,a),(46,b),(54,c),(60,c)])
        if f:move(im,31,52,[(31,56),(52,58)],[(31,68),(52,68)],[(31,f),(52,f)])
        paste(im,blade(38,54+BY[i],-16,9),False);o.append((n,im))
    return o
if __name__=='__main__':
    for d,f,b in(('sw',do_sw,(8,14,72,84)),('se',do_se,(20,14,76,82)),('ne',do_ne,(22,14,86,82)),('nw',do_nw,(14,14,72,82))):
        L=f();os.makedirs('ab_new/%s/wide'%d,exist_ok=True);[im.save('ab_new/%s/%s.png'%(d,n)) for n,im in L];grid(L,'n_%s.png'%d,b,7)
