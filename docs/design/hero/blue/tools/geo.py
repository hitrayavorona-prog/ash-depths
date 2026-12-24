# где должна быть правая кисть у бедра в каждом ракурсе: радиус руки берём из ракурсов «вправо» и «вниз-вправо», которые владелец принял
import math,sys;sys.path.insert(0,'.')
import arms2 as b,arms3 as a
from PIL import Image
g={d:[q[2] for q in a.bare(d)] for d in('se','right','front')}
hand={d:[(q[0]+a.H[d][0],q[1]+a.H[d][1]) for q in g[d]] for d in g}
hand['sw']=[(b.SWH[i][2],b.SWH[i][1]+b.EXT+4) for i in range(-1,12)]
hand['ne']=[(b.NE[-1][0]+b.NEH[-1],b.NE[-1][1])]+list(zip((58,58,58,59,59,59,59,59,59,59,59,58),(57,57,57,56,56,57,57,57,57,56,56,57)))
S=math.sin(math.radians(35))
ang={'right':0,'se':45,'front':90,'sw':135,'left':180,'nw':225,'ne':315}
for R in(9,11,13):
    print('радиус',R,{d:(round(48-R*math.sin(math.radians(t))),round(53+R*math.cos(math.radians(t))*S)) for d,t in ang.items()})
for d in hand:print(d,'стойка',hand[d][0],'среднее в шаге',tuple(round(sum(q[k] for q in hand[d][1:])/12,1) for k in(0,1)))
from arm import sh
F=[Image.open('ab2/ne/wide/%02d.png'%i).convert('RGBA') for i in range(12)]
fa=[sh(F[0],f,(54,42,63,52))[1:] for f in F];h=hand['ne'][1:]
print('ne предплечье',fa);print('ne кисть−предплечье',[(h[i][0]-h[0][0]-fa[i][0],h[i][1]-h[0][1]-fa[i][1]) for i in range(12)])
F=[Image.open('ab2/sw/wide/%02d.png'%i).convert('RGBA') for i in range(12)]
fa=[sh(F[0],f,(33,42,40,49))[1:] for f in F];h=hand['sw'][1:]
print('sw предплечье',fa);print('sw кисть−предплечье',[(h[i][0]-h[0][0]-fa[i][0],h[i][1]-h[0][1]-fa[i][1]) for i in range(12)])
