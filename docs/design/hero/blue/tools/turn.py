# повороты: где шлем, низ сапог и середина тела в каждой стороне в одном и том же кадре
from PIL import Image
B='/home/user/ash-depths/docs/design/hero/blue/'
D=['right','se','front','sw','left','nw','back','ne']
def m(p):
    im=Image.open(p).convert('RGBA');q=im.load();t=im.crop((20,0,80,40)).getbbox()[1]
    r=[x for y in range(t+2,t+8) for x in range(20,80) if q[x,y][3]>40];hx=(min(r)+max(r))/2
    f=max(y for y in range(60,96) for x in range(30,66) if q[x,y][3]>40)
    return hx,t,f
for n in ['idle']+['wide/%02d'%i for i in range(12)]:
    R=[m(B+d+'/'+n+'.png') for d in D]
    J=[(R[k][0]-R[(k+1)%8][0],R[k][1]-R[(k+1)%8][1]) for k in range(8)]
    print('%-8s'%n,'шлем x',[r[0] for r in R],'верх',[r[1] for r in R],'низ',[r[2] for r in R],'| скачок до x %.1f y %d'%(max(abs(j[0]) for j in J),max(abs(j[1]) for j in J)))
