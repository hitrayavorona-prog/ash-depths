# проверка: ездит ли кисть по предплечью в готовых кадрах (отпечатки ищутся в самих рисунках)
import sys;sys.path.insert(0,'.')
from PIL import Image
from arm import sh
import arms3 as a
FA={'se':(33,49,40,54),'right':(43,49,50,54),'front':(27,46,34,52)}
for d in FA:
    F=[Image.open('%s/%s/wide/%02d.png'%(sys.argv[1],d,i)).convert('RGBA') for i in range(12)];h=[q[2] for q in a.bare(d)][1];h=(h[0]+a.H[d][0],h[1]+a.H[d][1]+int(sys.argv[2]) )
    fa=[sh(F[0],f,FA[d])[1:] for f in F];fi=[sh(F[0],f,(h[0]-2,h[1]-2,h[0]+4,h[1]+3))[1:] for f in F]
    print(d,'кисть',fi,'\n   кисть−предплечье',[(p[0]-q[0],p[1]-q[1]) for p,q in zip(fi,fa)])
