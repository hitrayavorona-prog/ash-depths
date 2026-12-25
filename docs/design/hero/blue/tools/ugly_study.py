# Исследование (в игру не идёт): сколько углов нужно оружию. Меч — свободный угол (hold.sword) против 48 и 24 заготовок; топор — три способа поворота.
import sys,math,os;sys.path.insert(0,'/home/user/ash-depths/docs/design/hero/blue/tools')
from PIL import Image,ImageDraw,ImageFont
import hold,strike_build as sb
L=28.62;st=hold.ST[hold.KIND];F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20);BG=(120,105,90)
def sword(h,ang):
    t=math.radians(ang);return hold.sword(h,(L*math.cos(t),-L*math.sin(t)),st)
def q(a,n):s=360/n;return round(a/s)*s
# --- топор: описан в своих осях (a вдоль древка от кулака, d поперёк; лезвие в сторону +d)
K=(8,7,10,255);WD=(92,62,40,255);WL=(128,90,56,255);S1=(214,220,228,255);S2=(150,160,176,255);S3=(96,104,122,255)
def axe_px(a,d):
    if -5<=a<=21 and abs(d)<=.9:return WL if d<0 else WD
    if 13<=a<=22:
        w=1.2+(d-0)*.75 if d>=0 else 0 # лезвие расширяется к кромке
        if 0<=d<=8.5 and abs(a-17.5)<=2.2+d*.55:return S1 if d>7 else (S2 if a>17.5 else S3)
        if -2.5<=d<0 and abs(a-17.5)<=2.2:return S3
    return None
def axe_free(h,ang,flip=1):
    t=math.radians(ang);U=(math.cos(t),-math.sin(t));N=(-U[1]*flip,U[0]*flip);P={}
    for x in range(int(h[0])-34,int(h[0])+35):
        for y in range(int(h[1])-34,int(h[1])+35):
            a=(x-h[0])*U[0]+(y-h[1])*U[1];d=(x-h[0])*N[0]+(y-h[1])*N[1];c=axe_px(a,d)
            if c:P[(x,y)]=c
    O={(x+i,y+j) for x,y in P for i,j in((1,0),(-1,0),(0,1),(0,-1))}-set(P)
    for p in O:P[p]=K
    return P
def to_im(P,c=(40,40),s=80):
    im=Image.new('RGBA',(s,s))
    for (x,y),v in P.items():
        if 0<=x-c[0]+s//2<s and 0<=y-c[1]+s//2<s:im.putpixel((x-c[0]+s//2,y-c[1]+s//2),v)
    return im
BASE=to_im(axe_free((40,40),0))
def axe_nn(ang):return BASE.rotate(ang,Image.NEAREST)
def axe_rs(ang): # «RotSprite по-простому»: увеличить в 8 раз, повернуть, уменьшить по самому частому цвету
    b=BASE.resize((640,640),0).rotate(ang,Image.NEAREST);o=Image.new('RGBA',(80,80));p=b.load()
    for x in range(80):
        for y in range(80):
            cnt={}
            for i in range(1,8,2):
                for j in range(1,8,2):c=p[x*8+i,y*8+j];cnt[c]=cnt.get(c,0)+1
            o.putpixel((x,y),max(cnt,key=cnt.get))
    return o
if __name__=='__main__':
    z=4;rows=[]
    # 1. меч в 9 кадрах удара вправо: свободный угол, 48, 24
    W=Image.new('RGB',(9*104*z,3*100*z+3*30+40+3*90*z+3*30),BG);d=ImageDraw.Draw(W);y=0
    for name,n in(('МЕЧ, удар вправо, кадры 1–9 — свободный угол (как сейчас)',0),('МЕЧ — 48 заготовок (шаг 7,5°)',48),('МЕЧ — 24 заготовки (шаг 15°)',24)):
        d.text((8,y+4),name,font=F,fill=(255,255,255));y+=30
        for i in range(1,10):
            b=Image.open('/home/user/ash-depths/docs/design/hero/blue/right/strike_src/%02d.png'%i).convert('RGBA');im=Image.new('RGBA',(128,112));im.paste(b,(0,16));h,a=sb.POSE[i];h=(h[0],h[1]+16);aq=q(a,n) if n else a
            for p,c in sword(h,aq).items():
                if 0<=p[0]<128 and 0<=p[1]<112:im.putpixel(p,c)
            c=im.crop((12,6,116,106)).resize((104*z,100*z),0);W.paste(c,((i-1)*104*z,y),c)
            if n:d.text(((i-1)*104*z+6,y+4),'%+.1f° / остриё %.0f тчк'%(aq-a,abs(2*L*math.sin(math.radians(aq-a)/2))),font=F,fill=(255,230,120))
        y+=100*z
    y+=40
    for name,fn in(('ТОПОР (черновик), 12 углов — рисуется под любой угол прямо по сетке',lambda a:to_im(axe_free((40,40),a))),('ТОПОР — та же заготовка, простой поворот картинки',axe_nn),('ТОПОР — поворот с увеличением ×8 и возвратом («RotSprite»)',axe_rs)):
        d.text((8,y+4),name,font=F,fill=(255,255,255));y+=30
        for k in range(12):
            c=fn(k*30+7).resize((80*z,80*z),0);W.paste(c,(k*78*z,y+5*z),c)
        y+=90*z
    W.save('/home/user/ash-depths/docs/design/hero/show/ugly-oruzhiya-sravnenie.png');BASE.save('axe0.png')
