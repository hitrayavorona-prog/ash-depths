# ход плеч в широком шаге: где наплечник в каждом кадре, сам по себе и относительно шлема
import sys,math;sys.path.insert(0,'.')
from arm import sh
from PIL import Image
R='/home/user/ash-depths/docs/design/hero/blue/'
# рамки наплечников в кадре 0 (координаты рисунка), ближний и второй, если он виден целиком
BX={'right':[(38,34,50,42)],'se':[(33,32,44,41)],'front':[(33,32,41,40),(53,33,62,41)],'sw':[(50,35,59,43)],'left':[(41,34,51,42)],'nw':[(34,33,43,41)],'ne':[(49,34,57,43)]}
HB={d:(42,20,54,30) for d in BX}
def track(d,box):
    F=[Image.open(R+d+'/wide/%02d.png'%i).convert('RGBA') for i in range(12)]
    return [sh(F[0],f,box)[1:] for f in F]
if __name__=='__main__':
    for d in BX:
        hd=track(d,HB[d])
        for k,b in enumerate(BX[d]):
            p=track(d,b);rel=[(a[0]-h[0],a[1]-h[1]) for a,h in zip(p,hd)]
            def st(q):
                s=[(q[(i+1)%12][0]-q[i][0],q[(i+1)%12][1]-q[i][1]) for i in range(12)]
                return 'размах x %d y %d, путь %.1f, наиб. шаг %.1f'%(max(a[0] for a in q)-min(a[0] for a in q),max(a[1] for a in q)-min(a[1] for a in q),sum(math.hypot(*v) for v in s),max(math.hypot(*v) for v in s))
            print(d,'плечо',k+1,p,'\n    всего:',st(p),'\n    без качания тела:',rel,st(rel))
