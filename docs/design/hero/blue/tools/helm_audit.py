# Аудит шлема (только чтение кадров): насколько шлем в каждом кадре — тот же рисунок, что в покое, только сдвинутый
import glob,os,sys
from PIL import Image
def load(f):
    im=Image.open(f).convert('RGBA')
    return im
def top(im):
    b=im.getbbox();return b[1]
def patch(im,rows=12):
    b=im.getbbox();t=b[1];q=im.load();P={}
    for y in range(t,t+rows):
        for x in range(im.width):
            if q[x,y][3]>128:P[(x,y)]=q[x,y][:3]
    xs=[x for x,y in P];cx=sum(xs)/len(xs)
    P={k:v for k,v in P.items() if abs(k[0]-cx)<=9} # только шлем, без поднятой руки/меча рядом
    return P
def match(P,im,R=9):
    q=im.load();best=(9e9,0,0);W,H=im.size
    for dy in range(-R,R+1):
        for dx in range(-R,R+1):
            m=0
            for (x,y),c in P.items():
                X,Y=x+dx,y+dy
                if not(0<=X<W and 0<=Y<H):m+=1;continue
                d=q[X,Y]
                if d[3]<128 or abs(d[0]-c[0])+abs(d[1]-c[1])+abs(d[2]-c[2])>48:m+=1
            if m<best[0]:best=(m,dx,dy)
    return best[0]/len(P),best[1],best[2]
def run(name,tmpl,files,R=9):
    P=patch(load(tmpl));res=[match(P,load(f),R) for f in files]
    if not res:return
    mm=[r[0] for r in res];dx=[r[1] for r in res];dy=[r[2] for r in res]
    print('%-34s кадров %2d  шлем %3d тчк  несовпадение: среднее %3.0f%%  худшее %3.0f%%  сдвиг x %+d..%+d  y %+d..%+d'%(name,len(res),len(P),100*sum(mm)/len(mm),100*max(mm),min(dx),max(dx),min(dy),max(dy)))
    return res
B='blue/'
for d in['right','se','front','sw','left','nw','back','ne']:
    for g in['walk','wide','run']:
        F=sorted(glob.glob(B+'%s/%s/[0-9]*.png'%(d,g)))
        if F:run(d+' '+g,B+d+'/idle.png',F)
run('right удар (тело)',B+'right/idle.png',sorted(glob.glob(B+'right/strike_src/*.png')),14)
run('left удар (тело)',B+'left/idle.png',sorted(glob.glob(B+'left/strike_src/*.png')),14)
G='pixellab/gibrid/src/'
for a in sorted(os.listdir(G)):
    F=sorted(glob.glob(G+a+'/*.png'))
    if F:run('гибрид вправо '+a[:18],G+'breathing-idle/00.png',F,14)
# зеркальность: шлем вправо против зеркала шлема влево и т.д.
from PIL import ImageOps
for a,b in(('right','left'),('se','sw'),('ne','nw')):
    A=load(B+a+'/idle.png');Bm=ImageOps.mirror(load(B+b+'/idle.png'));P=patch(A);print('зеркало %s ↔ %s: несовпадение %.0f%%, сдвиг %s'%(a,b,100*match(P,Bm)[0],match(P,Bm)[1:]))
