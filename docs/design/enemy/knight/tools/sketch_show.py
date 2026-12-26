# Показ эскизов врага: (1) вклеены в настоящий кадр комнаты рядом с героем, в игровом масштабе (3 точки экрана на точку рисунка);
# (2) карточка на каждый замысел: крупно, 8 поворотов, силуэты. Генераций не тратит.
# python3 sketch_show.py <каталог снимков комнаты (room_shot.js)>
import sys,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
T=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(T);SK=R+'/sketch';OUT=R+'/show';CAP=sys.argv[1]
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';FN='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
F=lambda n,b=1:ImageFont.truetype(FB if b else FN,n)
NAMES={'A':'А. Страж','B':'Б. Пустые латы','V':'В. Истлевший','G':'Г. Таран','D':'Д. Алебардист','E':'Е. Полурыцарь'}
BEST={'A':'A2','B':'B2','V':'V1','G':'G2','D':'D2','E':'E2'}
DIRS=['south','south-east','east','north-east','north','north-west','west','south-west']
RU={'south':'к нам','south-east':'вправо-вниз','east':'вправо','north-east':'вправо-вверх','north':'от нас','north-west':'влево-вверх','west':'влево','south-west':'влево-вниз'}
def spr(k,d):return Image.open(f'{SK}/{k}/{d}.png').convert('RGBA')
def sil(im,c=(18,18,22)):
    o=Image.new('RGBA',im.size,c+(0,));o.putalpha(im.getchannel('A').point(lambda v:255 if v>40 else 0));return o
Z=3;CELL=47*Z
# привязка снимка: герой в (8.4;14.0) — середина тела x=344, низ стоп y=1615 (точки экрана)
def scr(x,y):return 344+(x-8.4)*CELL,1615+(y-14.0)*CELL
def lum(im,x,y,r=CELL):
    c=im.crop((int(x-r),int(y-r*.6),int(x+r),int(y+r*.6))).convert('L').filter(ImageFilter.GaussianBlur(20));h=c.histogram();n=sum(h);return sum(i*v for i,v in enumerate(h))/max(1,n)
def place(base,k,d,x,y,ref):
    s=spr(k,d);bb=s.getbbox();s=s.crop(bb);X,Y=scr(x,y)
    f=min(1.0,max(.72,lum(base,X,Y-40)/ref))  # свет от героя: дальние стоят темнее, как пол под ними
    s=s.resize((s.width*Z,s.height*Z),Image.NEAREST)
    r,g,b,a=s.split();s=Image.merge('RGBA',[c.point(lambda v:int(v*f)) for c in (r,g,b)]+[a])
    sh=Image.new('RGBA',base.size,(0,0,0,0));ImageDraw.Draw(sh).ellipse((X-66,Y-22,X+66,Y+16),fill=(0,0,0,95));base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)))
    base.alpha_composite(s,(int(X-s.width/2),int(Y-s.height)));return X,Y
def duel():
    b0=Image.open(CAP+'/r2.png').convert('RGBA');ref=lum(b0,*scr(9.2,14.0))
    W=4.4;H=2.5;cw=int(W*CELL);ch=int(H*CELL);pad=14;hd=54
    S=Image.new('RGB',(2*cw+3*pad,3*(ch+hd)+pad+70),(24,22,26));d=ImageDraw.Draw(S)
    d.text((pad,12),'Эскизы рядом с героем — настоящий кадр комнаты, игровой размер',font=F(26),fill=(236,226,204))
    for i,c in enumerate('ABVGDE'):
        b=b0.copy();place(b,BEST[c],'west',10.25,14.0,ref)
        x0,y0=scr(7.6,14.0);cr=b.crop((int(x0),int(y0-1.85*CELL),int(x0)+cw,int(y0-1.85*CELL)+ch)).convert('RGB')
        X=pad+(i%2)*(cw+pad);Y=70+(i//2)*(ch+hd);S.paste(cr,(X,Y+hd-8));d.text((X+4,Y+6),NAMES[c],font=F(30),fill=(240,214,150))
    S.save(OUT+'/eskizy-1-ryadom-s-geroem.png');print('duel',S.size)
def room():
    b=Image.open(CAP+'/r3.png').convert('RGBA');ref=lum(b,*scr(10.5,15.2));d=ImageDraw.Draw(b)
    P=[('A',7.4,8.9,'south-east'),('B',10.5,8.6,'south'),('V',13.6,8.9,'south-west'),('G',7.3,13.4,'south-east'),('D',13.7,13.4,'south-west'),('E',13.2,15.9,'west')]
    for c,x,y,dr in P:
        X,Y=place(b,BEST[c],dr,x,y,ref);t=NAMES[c];w=d.textlength(t,font=F(30));d.text((X-w/2+1,Y+13),t,font=F(30),fill=(0,0,0));d.text((X-w/2,Y+12),t,font=F(30),fill=(240,214,150))
    b=b.crop((0,150,1290,2040)).convert('RGB');b.save(OUT+'/eskizy-2-v-komnate.png');print('room',b.size)
def card(c):
    ks=[BEST[c]]+[k for k in sorted(os.listdir(SK)) if k[0]==c and k!=BEST[c]]
    Zc=5;cw=68*Zc;W=4*cw+40;rows=[]
    S=Image.new('RGB',(W,60+len(ks)*(2*cw+2*150+150)),(44,42,48));d=ImageDraw.Draw(S);y=14
    d.text((20,y),NAMES[c],font=F(40),fill=(240,214,150));y+=64
    for n,k in enumerate(ks):
        d.text((20,y),('Основной эскиз' if n==0 else 'Другая попытка')+' — 8 поворотов',font=F(24,0),fill=(220,214,200));y+=40
        for i,dr in enumerate(DIRS):
            im=spr(k,dr).resize((cw,cw),Image.NEAREST);X=20+(i%4)*cw;Y=y+(i//4)*(cw+30);S.paste(im,(X,Y),im);d.text((X+8,Y+cw-2),RU[dr],font=F(20,0),fill=(170,166,160))
        y+=2*(cw+30)+10
        d.text((20,y),'Силуэты',font=F(24,0),fill=(220,214,200));y+=36
        pan=Image.new('RGB',(W-40,150),(150,140,124));
        for i,dr in enumerate(DIRS):
            im=sil(spr(k,dr)).resize((136,136),Image.NEAREST);pan.paste(im,(8+i*((W-40)//8),8),im)
        S.paste(pan,(20,y));y+=170
    S=S.crop((0,0,W,y+10));S.save(OUT+f'/eskiz-{c}.png');print(c,S.size)
duel();room()
for c in 'ABVGDE':card(c)
