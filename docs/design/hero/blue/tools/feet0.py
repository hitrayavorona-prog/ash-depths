# путь стоп в рисунке: низ каждой ноги по кадрам (без клинка). Опора: 0-6 своя нога, чужая 6-12
import glob,sys
from collections import Counter
from PIL import Image
import numpy as np
B='/home/user/ash-depths/docs/design/hero/blue/'
def load(d):
    fs=sorted(glob.glob(B+d+'/wide_b/*.png')) or sorted(glob.glob(B+d+'/wide/*.png'));return [np.array(Image.open(f).convert('RGBA')) for f in fs]
BLADE=[(0xeb,0xf6,0xf9)]
def sword(F): # общий рисунок клинка «лицом»: сдвиг кадра подбирается, пиксель клинка — тот, что одинаков почти везде
    lig=lambda A:(A[...,:3].astype(int).min(2)>150)&(A[...,3]>40)
    ref=F[3];off=[]
    for A in F:
        best=None
        for dy in range(-4,5):
            for dx in range(-3,4):
                R=np.roll(ref,(dy,dx),(0,1));s=(lig(R)[56:88]&lig(A)[56:88]).sum()
                if best is None or s>best[0]:best=(s,dy,dx)
        off.append(best[1:])
    al=np.stack([np.roll(A,(-o[0],-o[1]),(0,1)) for A,o in zip(F,off)])
    M=np.zeros((96,96),bool)
    for y in range(52,92):
        for x in range(20,80):
            c,n=Counter(tuple(p) for p in al[:,y,x]).most_common(1)[0]
            if c[3]>40 and n>=8:M[y,x]=1
    return off,M
if __name__=='__main__':
    F=load('front');o,M=sword(F);print(o)
    for y in range(56,88):print(y,''.join('#' if M[y,x] else '.' for x in range(24,72)))
    for d in('front','back'):
        F=load(d)
        for nm,(a,b) in(('слева',(28,47)),('справа',(50,68))):
            r=[]
            for i,A in enumerate(F):
                q=A[...,3]>40
                if d=='front':q=q&~np.roll(M,o[i],(0,1))
                ys=np.where(q[60:90,a:b].any(1))[0];r.append(int(ys.max()+60) if len(ys) else 0)
            print(d,nm,r)
