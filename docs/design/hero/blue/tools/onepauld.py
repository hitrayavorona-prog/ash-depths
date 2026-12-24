# Последний шаг сборки: один наплечник на цикл во всех ракурсах (pauld.py). Правит ab2/ab3 на месте; слой wide_b получает ту же верхнюю часть
import sys,os;sys.path.insert(0,'.')
import pauld
from PIL import Image
for r,d in(('ab3','front'),('ab3','se'),('ab3','right'),('ab3','left'),('ab3','nw'),('ab2','sw'),('ab2','ne')):
    f=lambda k,i:'%s/%s/%s/%02d.png'%(r,d,k,i)
    A=[Image.open(f('wide',i)).convert('RGBA') for i in range(12)];G,_=pauld.run(d,A)
    for i in range(12):
        if os.path.exists(f('wide_b',i)):
            b=Image.open(f('wide_b',i)).convert('RGBA');p,a,g=b.load(),A[i].load(),G[i].load()
            for x in range(96):
                for y in range(52):
                    if a[x,y]!=g[x,y]:p[x,y]=g[x,y]
            b.save(f('wide_b',i))
        G[i].save(f('wide',i))
