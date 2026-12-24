# Эскиз: одна поза руки с мечом (наклон TH, наружу PS) в восьми ракурсах. Только для показа, кадры игры не меняет.
import sys,math,glob;sys.path.insert(0,'.')
from PIL import Image,ImageDraw,ImageFont
import sw3v,swd
from pose8 import pr
B='/home/user/ash-depths/docs/design/hero/blue/';K=swd.K;T=(0,0,0,0)
o=lambda d:Image.open(B+d+'/idle.png').convert('RGBA')
def wipe(im,f):
    p=im.load()
    for x in range(96):
        for y in range(96):
            if f(x,y):p[x,y]=T
    return im
def bodies():
    R={}
    im=wipe(o('right'),lambda x,y:x>=51 and 53<=y<=65);p=im.load()
    for y in range(54,63):p[50,y]=K
    for x in range(39,42):
        for y in range(54,57):p[x,y]=(24,24,40,255)
    R['вправо']=im
    keep=sw3v.blade;sw3v.blade=lambda k,n:{};s=sw3v.draw('idle',(34,55),.75,10);sw3v.blade=keep
    q=s.load()
    for x in range(20,42):
        for y in range(47,62):
            if x<=32 and y>=50:q[x,y]=T
            elif 33<=x<=40 and 49<=y<=51:q[x,y]=K
    m=s.transpose(Image.FLIP_LEFT_RIGHT).load();im=o('se');p=im.load()
    for y in range(49,96):
        for x in range(41,96):
            if y<57 and x>=56:continue
            p[x,y]=T if x>=60 and y<63 else m[x,y]
    for x in range(28,34):
        for y in range(50,56):p[x,y]=K if x==33 else T
    R['вниз-вправо']=im
    im=o('front');q=im.copy().load();p=im.load()
    for y in range(50,96):
        for x in range(33,48):
            if y<62 and x>=(42 if y<55 else 34):p[x,y]=q[95-x,y]
        for x in range(48,70):
            if y>=62:p[x,y]=q[95-x,y]
    for y in range(62,70):
        for x in range(43,48):
            if y<67:p[x,y]=q[95-x,y] if 95-x>51+(y-62) else (31,34,52,255) if y<65 else K
        for x in range(48,53):p[x,y]=p[95-x,y]
    for y in range(62,70):
        for x in range(43,53):p[x,y]=T if y>67 else K if y==67 or x in(43,52) else (31,34,52,255) if x%4==0 else (40,49,71,255)
    for x in range(43,53):
        for y in range(68,80):p[x,y]=T
    for x in range(20,28):
        for y in range(47,54):p[x,y]=T
    R['лицом']=im
    R['вниз-влево']=s
    R['влево']=wipe(o('left'),lambda x,y:x<41 and 49<=y<=66)
    R['вверх-влево']=wipe(o('nw'),lambda x,y:x<33 and y>=55)
    im=Image.new('RGBA',(96,96));im.paste(Image.open(B+'rotations/north.png').convert('RGBA'),(16,17));R['спиной']=im
    R['вверх-вправо']=wipe(o('ne'),lambda x,y:x>=62 and y>=53)
    return R
HAND={'вправо':(47,57),'вниз-вправо':(39,56),'лицом':(32,55),'вниз-влево':(36,53),'влево':(46,52),'вверх-влево':(62,50),'спиной':(65,55),'вверх-вправо':(60,56)}
BACK={'влево','вверх-влево','спиной'}
FACE={'вправо':0,'вниз-вправо':45,'лицом':90,'вниз-влево':135,'влево':180,'вверх-влево':225,'спиной':270,'вверх-вправо':315}
GL=4.2 # полудлина гарды
PM,GD=5.6,3.4 # навершие и гарда от середины кулака
def sword(h,v): # h — середина кулака, v — экранный вектор гарда→остриё полной длины
    n=math.hypot(*v);u=(v[0]/n,v[1]/n);w=(-u[1],u[0]);k=n/28.8;g=(h[0]+u[0]*GD*max(k,.5),h[1]+u[1]*GD*max(k,.5));P={}
    if w[1]>0 or (w[1]==0 and w[0]>0):w=(-w[0],-w[1]) # светлая сторона сверху
    for x in range(-10,106):
        for y in range(-10,106):
            dx,dy=x-g[0],y-g[1];a=dx*u[0]+dy*u[1];b=dx*w[0]+dy*w[1]
            if .5<=a<=n+.5:
                hw=min(2.0,.45+(n-a)*.3/max(k,.3))
                if abs(b)<=hw+.05:P[(x,y)]=swd.RI if abs(b)<.55 or n-a<1.5 else swd.LI if b>0 else swd.DK
            m=(x-h[0]+u[0]*PM*k,y-h[1]+u[1]*PM*k)
            if math.hypot(*m)<1.25:P[(x,y)]=swd.RI if m[1]<0 else swd.MI
            if abs(a+.35)<=.78 and abs(b)<=GL:P[(x,y)]=swd.RI if abs(b)<1.3 else swd.LI if b>0 else swd.DK
    return {**swd.outline(P)}
def fist(h):
    F=sw3v.F1;C=sw3v.C;return {(int(h[0])-3+i,int(h[1])-3+j):C[c] for j,r in enumerate(F) for i,c in enumerate(r) if c!='.'}
def make(th,ps,near={}):
    R={}
    for d,im in bodies().items():
        im=im.copy();p=im.load();h=HAND[d];S=sword(h,pr(th,ps+near.get(d,0),FACE[d]))
        for (x,y),c in S.items():
            if 0<=x<96 and 0<=y<96 and not(d in BACK and p[x,y][3]>40):p[x,y]=c
        if d not in BACK and d!='вниз-влево' or d=='вниз-влево':
            if d not in BACK:
                for (x,y),c in fist(h).items():p[x,y]=c
        R[d]=im
    return R
if __name__=='__main__':
    f=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],21);w,h,Z=78,76,6
    a=make(35,20,{'вниз-вправо':-17,'лицом':12});N={'вправо':'right','вниз-вправо':'se','лицом':'front','вниз-влево':'sw','влево':'left','вверх-влево':'nw','вверх-вправо':'ne'}
    O=['вниз-влево','лицом','вниз-вправо','вправо','вверх-влево','спиной','вверх-вправо','влево'];W=Image.new('RGB',(4*w*Z,4*(h*Z+36)),'#5b4636');D=ImageDraw.Draw(W)
    for i,d in enumerate(O):
        for k in(0,1):
            X,Y=(i%4)*w*Z,((i//4)*2+k)*(h*Z+36);im=a[d] if k else o(N[d]) if d in N else None
            D.rectangle((X,Y,X+w*Z-4,Y+35),fill='#17120e');D.text((X+10,Y+5),('Эскиз: ' if k else 'Сейчас: ')+d+('' if im else ' — старый герой'),font=f,fill='#f0c060' if k else '#a09078')
            if im:q=im.crop((9,14,9+w,14+h)).resize((w*Z,h*Z),0);W.paste(q,(X,Y+36),q)
    W.save(sys.argv[1])
