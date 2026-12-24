# Последний шаг сборки: один наплечник на цикл во всех ракурсах (pauld.py). Правит ab2/ab3 на месте; слой wide_b получает ту же верхнюю часть
import sys,os;sys.path.insert(0,'.')
import pauld,onearm
from PIL import Image
# шлем: в этих кадрах он выбивался из общего качания на точку
HELM={'sw':{2:-1,8:-1,9:-1,10:-1,11:-1},'ne':{0:1},'nw':{0:1,5:1,6:1}}
def helm(im,dy,n=17):
    s=im.copy().load();p=im.load();b=im.crop((0,0,96,30)).getbbox();t=b[1];R=im.crop((0,t,96,t+n-3)).getbbox();x0,x1=R[0],R[2]
    M={(x,y):s[x,y] for x in range(x0,x1) for y in range(t,t+n) if s[x,y][3]>40}
    for x,y in M: # углы прежнего контура
        if (x,y-dy) not in M and (y<t+9 if dy<0 else y<t+n-1):p[x,y]=(0,0,0,0)
    for (x,y),c in M.items():p[x,y+dy]=c
for r,d in(('ab3','front'),('ab3','se'),('ab3','right'),('ab3','left'),('ab3','nw'),('ab2','sw'),('ab2','ne')):
    f=lambda k,i:'%s/%s/%s/%02d.png'%(r,d,k,i)
    A=[Image.open(f('wide',i)).convert('RGBA') for i in range(12)];G,_=pauld.run(d,A)
    for i,dy in HELM.get(d,{}).items():helm(G[i],dy)
    if d=='right': # кадр 5: шлем нарисован с чёрной полосой на забрале — берём шлем кадра 8, высота та же
        p=G[5].load();q=G[8].load()
        for x in range(38,60):
            for y in range(10,32):
                if q[x,y][3]>40 or y<30:p[x,y]=q[x,y]
    G=onearm.run(d,G);onearm.headx(d,G);onearm.cloak(d,G);onearm.far(d,G)
    for i in range(12):
        if os.path.exists(f('wide_b',i)):
            b=Image.open(f('wide_b',i)).convert('RGBA');p,a,g=b.load(),A[i].load(),G[i].load()
            for x in range(96):
                for y in range(52 if d!='sw' else 72):
                    if a[x,y]!=g[x,y]:p[x,y]=g[x,y]
            b.save(f('wide_b',i))
        G[i].save(f('wide',i))
