# Удар вправо: кадры тела (PixelLab, gen/at5) -> плащ спокойнее -> меч одним рисунком в кулаке. Результат atk/out/NN.png, холст 128x96
# 2026-12-25: кадр 4 (замах над целью) — кулак правее и ниже, (57,36),60° -> (60,37),55°: гарда сливалась со шлемом, клинок выглядел оторванным (владелец)
import sys,math,os;sys.path.insert(0,'.')
from PIL import Image
import hold,pose8draw as pd
T=(0,0,0,0);K=(0,0,0,255);OY=16;W,Hh=128,96+OY;L=28.62 # холст выше и шире кадра тела: клинок на взмахе уходит вверх и вправо
SRC=os.environ.get('SRC','gen/at5')
# кулак (середина) и угол меча: 0 — вправо, + — вверх
POSE={1:((43,51),40),2:((33,42),82),3:((28,38),116.6),4:((60,37),55),5:((71,47),-14),6:((69,51),-42),7:((65,56),-40),8:((58,56),-33.7),9:((50,57),-29)}
# плащ: до какого столбца в строке идёт плащ (дальше тело), сжатие к телу k и провис d
XB={5:[(0,43,49),(44,49,50),(50,99,44)],6:[(0,43,50),(44,49,51),(50,52,46),(53,99,44)],7:[(0,43,49),(44,49,50),(50,54,48),(55,99,44)],8:[(0,37,47),(38,42,46),(43,57,47),(58,99,44)]}
CAPE={5:(.5,.5),6:(.55,.45),7:(.6,.3),8:(.72,.15)}
CB=(44,51,69,255)
def xb(i,y):
    for a,b,x in XB[i]:
        if a<=y<=b:return x
def cape(im,i):
    k,dr=CAPE[i];p=im.load();src=im.copy().load()
    C={(x,y) for y in range(96) for x in range(0,xb(i,y)) if src[x,y][3]>40}
    for q in C:p[q]=T
    N={}
    for y in range(96):
        X=xb(i,y)
        for x in range(0,X):
            u=X-1-x;ys=int(round(y-dr*u));
            if not 0<=ys<96:continue
            xs=xb(i,ys)-1-int(round(u/k))
            if (xs,ys) in C and p[x,y][3]<40:
                c=src[xs,ys];N[x,y]=CB if sum(c[:3])<78 else c
    # раздвоенный «хвост» плаща: убираем крайние столбцы, пока в столбце два отдельных зубца
    for x in sorted({x for x,y in N}):
        col=sorted(y for xx,y in N if xx==x)
        if len(col)==col[-1]-col[0]+1 and len(col)>=5:break
        for y in col:N.pop((x,y))
    for _ in range(2): # ровный край: без одиночных зубцов и дырок
        for q in [q for q in N if sum((q[0]+a,q[1]+b) in N for a,b in((1,0),(-1,0),(0,1),(0,-1)))<=1]:N.pop(q)
        for y in range(1,95):
            for x in range(1,xb(i,y)):
                if (x,y) not in N and p[x,y][3]<40 and sum((x+a,y+b) in N for a,b in((1,0),(-1,0),(0,1),(0,-1)))>=3:N[x,y]=CB
    for (x,y),c in N.items():
        edge=any((x+a,y+b) not in N and p[x+a,y+b][3]<40 for a,b in((1,0),(-1,0),(0,1),(0,-1)))
        p[x,y]=K if edge else c
TR={4:(3,(41,24),.3)} # след клинка: от какого кадра и через какую точку шла кисть. Только взмах: в кадре контакта следа нет (рецензия 2026-12-25)
# попадание по твёрдому (дерево, латы): клинок упёрся — корпус идёт дальше как был, а меч остаётся у линии контакта, чуть отдаёт назад и возвращается в стойку без низкого провода
POSE_H={6:((69,51),-9),7:((65,56),-17),8:((58,56),-26)}
# промах: провод чуть глубже обычного — клинок свободно уходит вниз
POSE_M={6:((69,51),-47),7:((65,56),-43)}
TRM={5:(4,(69,36),.5),6:(5,(74,52),.4)} # промах: клинок не встретил цель — след идёт дальше, через контакт и провод. Сдержанный: один тёмный тон, до двух точек
TC=((198,212,224,255),(118,136,158,255)) # светлая только кромка, тело следа серо-голубое: меч должен читаться лучше следа
def trail(im,i,sw,sp=None,dim=False):
    """чёткий серп: сплошные точки двух тонов, к хвосту сужается; рисуется только на пустом месте — героя и меч не закрывает"""
    j,c,s0=sp or TR[i];(h0,a0),(h1,a1)=POSE[j],POSE[i];h0,h1,c=[(q[0],q[1]+OY) for q in(h0,h1,c)];p=im.load();M={};tip=L+4.0
    for n in range(241):
        s=n/240
        if s<s0 or s>.97:continue
        u=1-s;hx,hy=u*u*h0[0]+2*u*s*c[0]+s*s*h1[0],u*u*h0[1]+2*u*s*c[1]+s*s*h1[1];t=math.radians(a0+(a1-a0)*s)
        wd=.8+(1.2 if dim else 2.4)*((s-s0)/(.97-s0))**1.3 # толщина серпа у этого места
        for r10 in range(int((tip-wd)*10),int(tip*10)+1,3):
            r=r10/10;q=(int(round(hx+r*math.cos(t))),int(round(hy-r*math.sin(t))))
            if 0<=q[0]<W and 0<=q[1]<Hh:M[q]=max(M.get(q,0),s+(1 if r>=tip-1.0 else 0)) # +1 — внешняя кромка
    for q,s in M.items():
        if p[q][3]<40 and q not in sw:p[q]=TC[0] if s>=1+s0+.32*(1-s0)/.7 and not dim else TC[1]
def clean(im):
    p=im.load()
    for x in range(70,96):
        for y in range(68,96):p[x,y]=T
def frame(i,miss=False,hit=False):
    if i in(0,10,11):
        a=Image.open('/home/user/ash-depths/docs/design/hero/blue/right/idle.png').convert('RGBA');im=Image.new('RGBA',(W,Hh));im.paste(a,(0,OY));return im
    a=Image.open('%s/%02d.png'%(SRC,i)).convert('RGBA');clean(a)
    if i in CAPE and not os.environ.get('RAWCAPE'):cape(a,i)
    im=Image.new('RGBA',(W,Hh));im.paste(a,(0,OY));p=im.load()
    h,ang=(POSE_H if hit else POSE_M if miss else {}).get(i,POSE[i]);h=(h[0],h[1]+OY);t=math.radians(ang);V=(L*math.cos(t),-L*math.sin(t));st=hold.ST[hold.KIND]
    S=hold.sword(h,V,st)
    if i in TR and not os.environ.get('NOTRAIL'):trail(im,i,S)
    if miss and i in TRM:trail(im,i,S,TRM[i],True)
    for (x,y),c in S.items():
        if 0<=x<W and 0<=y<Hh:p[x,y]=c
    F=pd.fist(h);kq=int(round((ang+27)/90))%4
    for _ in range(kq):F={(int(h[0])+(y-int(h[1])),int(h[1])-(x-int(h[0]))):c for (x,y),c in F.items()}
    for q,c in F.items():p[q]=c
    hold.leather(im,h,h,V,st,F)
    return snap(im)
PAL=None
def snap(im):
    """все точки — из палитры героя (стойка и широкий шаг вправо): без промежуточных мягких оттенков"""
    global PAL
    if PAL is None:
        import glob;B='/home/user/ash-depths/docs/design/hero/blue/right/';PAL=set()
        for f in [B+'idle.png']+glob.glob(B+'wide_b/*.png'):
            a=Image.open(f).convert('RGBA');q=a.load();PAL|={q[x,y][:3] for x in range(96) for y in range(96) if q[x,y][3]==255}
        PAL=list(PAL)
    p=im.load();memo={}
    for x in range(W):
        for y in range(Hh):
            c=p[x,y]
            if c[3]<128:p[x,y]=T;continue
            if c in TC:continue
            k=c[:3]
            if k not in memo:memo[k]=min(PAL,key=lambda q:(q[0]-k[0])**2+(q[1]-k[1])**2+(q[2]-k[2])**2)
            p[x,y]=memo[k]+(255,)
    return im
if __name__=='__main__':
    os.makedirs('atk/out',exist_ok=True);Z=5;X0,Y0,w,h=10,4,110,80+OY
    S=Image.new('RGB',(4*w*Z,3*h*Z),'#5b4636')
    for i in range(12):
        im=frame(i);im.save('atk/out/%02d.png'%i);
        if i in TRM or i in POSE_M:frame(i,True).save('atk/out/%02dm.png'%i)
        if i in POSE_H:frame(i,hit=True).save('atk/out/%02dh.png'%i)
        c=im.crop((X0,Y0,X0+w,Y0+h)).resize((w*Z,h*Z),0);S.paste(c,((i%4)*w*Z,(i//4)*h*Z),c)
    S=S.resize((S.width*2//5,S.height*2//5),0) if 0 else S
    S.save('atk/v.png');print(S.size)
