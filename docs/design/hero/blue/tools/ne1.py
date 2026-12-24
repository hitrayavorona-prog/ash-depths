# Образец «вверх-вправо», широкий шаг, кадр 0: рука ближе к корпусу, вместо тёмного обрубка — настоящий меч (наклон 33°, по ходу, камера 35°)
import sys,glob
sys.path.insert(0,'.')
from PIL import Image,ImageDraw,ImageFont
import swd,sw45
from sw3v import sc,L0
C=sw45.C;T=(0,0,0,0)
def horiz(n,k): # клинок вправо: n точек, k — вниз на точку
    P={}
    for x in range(0,n+1):
        r=n-x;w=min(1.6,.3+r*.3);c=k*x
        for y in range(-4,12):
            u=y-round(c)
            if abs(u)<=w:P[(x,y)]=swd.RI if u==0 else swd.LI if u<0 else swd.DK
    return swd.outline(P)
def make():
    a=Image.open('/home/user/ash-depths/docs/design/hero/blue/ne/wide/00.png').convert('RGBA');b=a.copy();p=a.load();q=b.load()
    for y in range(54,64): # обрубок
        for x in range(64,75):q[x,y]=T
    s=b.copy().load()
    Y0,Y1=43,61;edge=lambda y:52+(y-Y0)*.45
    for y in range(Y0,Y1+1):
        d=round(3*(y-Y0)/14);d=min(3,d);xs=[x for x in range(int(edge(y)),66) if s[x,y][3]>40]
        if y>59:xs=[x for x in xs if x>58]
        for x in xs:q[x,y]=T
        for x in xs:q[x-d,y]=s[x,y]
    x,y=sc(33,-45);x=abs(x);n=round(x*L0);print('видимая длина',n,'точек, вниз на',round(y*L0))
    gx,gy=62,58
    for (x1,y1),c in horiz(n,y/x).items():
        if x1>=0:q[gx+x1,gy+y1]=c
    G={(gx+(j>0),gy+j):C['R'] if j<0 else C['L'] for j in range(-2,4)}
    for (x1,y1) in list(G):
        for e in((1,0),(-1,0),(0,1),(0,-1)):
            t=(x1+e[0],y1+e[1])
            if t not in G and not(t[0]>gx+1 and abs(t[1]-gy)<=1):q[t]=C['K']
    for t,c in G.items():q[t]=c
    return a,b
if __name__=='__main__':
    a,b=make();b.save('ne1.png');f=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],20);Z=9;w,h=66,72
    W=Image.new('RGB',(w*Z*2+12,h*Z+44),'#7a6a5a');d=ImageDraw.Draw(W)
    for i,(t,im) in enumerate((('Сейчас: вверх-вправо',a),('Черновик: меч вместо обрубка',b))):
        X=i*(w*Z+12);d.rectangle((X,0,X+w*Z,43),fill='#17120e');d.text((X+12,9),t,font=f,fill='#f0c060');s=im.crop((20,12,20+w,12+h)).resize((w*Z,h*Z),0);W.paste(s,(X,44),s)
    W.save('v.png')
