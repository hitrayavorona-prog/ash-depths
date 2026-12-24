# сколько стопа проезжает по полу за время опоры (кадры 0-5): было / стало
import sys,numpy as np,glob
from PIL import Image
import feet
n=dict(se=3.3,sw=3.3,nw=3.3,ne=3.3,front=4.67,back=4.67)
for d in n:
    r=[]
    for O in (feet.B,sys.argv[1]+'/'):
        k,_=feet.files(d);F=[np.array(Image.open(f).convert('RGBA'))[...,3]>40 for f in sorted(glob.glob(O+d+'/'+k+'/*.png'))]
        if d=='front':
            so,SM=feet.sword([np.array(Image.open(f).convert('RGBA')) for f in feet.files(d)[1]]);F=[a&~np.roll(SM,o,(0,1)) for a,o in zip(F,so)]
        t=[]
        for nm,o in(('near',0),('far',6)):
            y=[]
            for q in range(5):
                f=(o+q)%12;x=feet.X[d][nm][f];w=np.where(F[f][60:92,x-4:x+5].any(1))[0];y.append(w.max()+60)
            t.append(y)
        r.append(t)
    print(d,'надо %.0f'%(n[d]*4),'| было',*[abs(int(y[4])-int(y[0])) for y in r[0]],'| стало',*[abs(int(y[4])-int(y[0])) for y in r[1]],r[1])
