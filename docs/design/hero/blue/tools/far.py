# дальнее плечо: край силуэта на высоте плеч, в точках от кадра 0
import sys;sys.path.insert(0,'.')
import rhythm
from PIL import Image
B=sys.argv[1]
for d,s in(('se',1),('sw',-1),('ne',-1),('nw',1),('left',-1),('right',1)):
    R=[]
    for i in range(12):
        p=Image.open(B+d+'/wide/%02d.png'%i).convert('RGBA').load();e=[]
        for y in range(35,46):
            x=[x for x in range(96) if p[x,y+rhythm.BOB[i]][3]>40];e.append(max(x) if s>0 else min(x))
        R.append(sorted(e)[5])
    print(d,'дальнее плечо',[v-R[0] for v in R],'размах',max(R)-min(R))
for d in('ne','sw'):
    n=0
    for i in range(12):
        w,b,s=[Image.open(B+d+'/%s/%02d.png'%(k,i)).convert('RGBA') for k in('wide','wide_b','wide_s')]
        c=b.copy();c.alpha_composite(s);e=s.copy();e.alpha_composite(b);n+=min(sum(x!=y for x,y in zip(w.tobytes(),q.tobytes())) for q in(c,e))
    print(d,'слои',n)
