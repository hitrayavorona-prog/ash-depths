# дребезг острия в готовом видео: ищем отпечаток последней трети клинка, путь в точках рисунка
import sys
from PIL import Image
import numpy as np
S={0:(20,8),1:(16,16),2:(16,16),3:(16,16),7:(18,8)}
def path(R,d):
    F=[np.asarray(Image.open('%s/0%d-%d.jpg'%(R,d,i)).convert('L').crop((0,30,270,250)).resize((90,73),0)).astype(int) for i in range(2,40)]
    f=F[0];ys,xs=np.where(f>185)
    if d==3:k=[(x,y) for x,y in zip(xs,ys) if x<32 and y>45];tx,ty=min(k)
    elif d==2:k=[(x,y) for x,y in zip(xs,ys) if y>55];tx,ty=max(k,key=lambda q:q[1])
    else:k=[(x,y) for x,y in zip(xs,ys) if y>40];tx,ty=max(k)
    w,h=S[d];x0=tx-(2 if d==3 else w-4);y0=ty-h+4
    x0=max(6,min(90-w-6,x0));y0=max(6,min(73-h-5,y0));t=f[y0:y0+h,x0:x0+w];o=[]
    for g in F:
        b=min((np.abs(g[y0+j:y0+j+h,x0+i:x0+i+w]-t).sum(),i,j) for i in range(-6,7) for j in range(-6,6) if g[y0+j:y0+j+h,x0+i:x0+i+w].shape==t.shape);o.append(b[1:])
    return o
for d,n in((1,'вниз-вправо'),(0,'вправо'),(2,'лицом'),(3,'вниз-влево'),(7,'вверх-вправо')):
    for R in('fQ','fR'):
        o=path(R,d);c=o[:18];st=[(b[0]-a[0],b[1]-a[1]) for a,b in zip(c,c[1:])]
        rv=sum(1 for ax in(0,1) for a,b in zip([s[ax] for s in st if s[ax]],[s[ax] for s in st if s[ax]][1:]) if a*b<0)
        print(n,'было ' if R=='fQ' else 'стало','путь',sum(abs(a)+abs(b) for a,b in st),'наибольший скачок',max(abs(a)+abs(b) for a,b in st),'смен направления',rv,c)
