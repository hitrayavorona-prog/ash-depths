import glob,numpy as np
from PIL import Image
D='/home/user/ash-depths/docs/design/hero/blue/'
def F(k):return [np.asarray(Image.open(f).convert('RGBA')).astype(int) for f in sorted(glob.glob(D+k+'/[0-9]*.png'))]
def best(a,b,box,R=5):
    x0,y0,x1,y1=box;t=a[y0:y1,x0:x1,:3];B=None
    for dy in range(-4,5):
        for dx in range(-R,R+1):
            e=np.abs(b[y0+dy:y1+dy,x0+dx:x1+dx,:3]-t).sum()
            if B is None or e<B[0]:B=(e,dx,dy)
    return B[1],B[2]
sh={'right':(38,34,50,44),'left':(46,34,58,44),'se':(33,33,46,43),'sw':(51,33,64,43),'nw':(33,33,45,43),'ne':(52,33,64,43)}
hd=(38,16,60,28)
for d in sh:
    for g in('walk','wide','run'):
        L=F(d+'/'+g)
        if not L:continue
        s=[];
        for a in L:
            h=best(L[0],a,hd);q=best(L[0],a,sh[d]);s.append((q[0]-h[0],q[1]-h[1]))
        x=[i[0] for i in s];y=[i[1] for i in s];hy=[best(L[0],a,hd)[1] for a in L]
        cap=[]
        for a in L:
            m=(a[...,3]>40)&(a[...,2]-a[...,0]>10)&(a[...,:3].sum(2)<240);m[:40]=0;m[74:]=0;xx=np.where(m)[1];cap.append((int(xx.min()),int(xx.max())))
        w=[a for a in L]
        blade=[int(((a[...,:3].min(2)>225)&(a[...,3]>40))[54:].sum()) for a in L]
        print(d,g,'плечо гориз',max(x)-min(x),'верт',max(y)-min(y),'корпус верт',max(hy)-min(hy),'| плащ край лев',max(c[0] for c in cap)-min(c[0] for c in cap),'прав',max(c[1] for c in cap)-min(c[1] for c in cap))
