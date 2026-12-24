# Удар вправо: кадры тела (PixelLab, gen/at5) -> плащ спокойнее -> меч одним рисунком в кулаке. Результат atk/out/NN.png, холст 128x96
import sys,math,os;sys.path.insert(0,'.')
from PIL import Image
import hold,pose8draw as pd
T=(0,0,0,0);K=(0,0,0,255);W,Hh=128,96;L=28.62
SRC=os.environ.get('SRC','gen/at5')
# кулак (середина) и угол меча: 0 — вправо, + — вверх
POSE={1:((43,51),40),2:((33,42),82),3:((28,38),116.6),4:((57,36),60),5:((71,47),-14),6:((69,51),-42),7:((65,56),-40),8:((58,56),-33.7),9:((50,57),-29)}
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
    for _ in range(2): # ровный край: без одиночных зубцов и дырок
        for q in [q for q in N if sum((q[0]+a,q[1]+b) in N for a,b in((1,0),(-1,0),(0,1),(0,-1)))<=1]:N.pop(q)
        for y in range(1,95):
            for x in range(1,xb(i,y)):
                if (x,y) not in N and p[x,y][3]<40 and sum((x+a,y+b) in N for a,b in((1,0),(-1,0),(0,1),(0,-1)))>=3:N[x,y]=CB
    for (x,y),c in N.items():
        edge=any((x+a,y+b) not in N and p[x+a,y+b][3]<40 for a,b in((1,0),(-1,0),(0,1),(0,-1)))
        p[x,y]=K if edge else c
TR={4:(3,.6,(41,24),262),5:(4,1.,(69,36),250),6:(5,.45,(72,49),262)} # след клинка: от какого кадра, плотность, через какую точку шла кисть, с какого места клинка
def trail(im,i,sw):
    j,am,c,r0=TR[i];(h0,a0),(h1,a1)=POSE[j],POSE[i];p=im.load();M={}
    for n in range(161):
        s=n/160;u=1-s;hx,hy=u*u*h0[0]+2*u*s*c[0]+s*s*h1[0],u*u*h0[1]+2*u*s*c[1]+s*s*h1[1];t=math.radians(a0+(a1-a0)*s)
        for r10 in range(r0,330,4):
            r=r10/10;q=(int(round(hx+r*math.cos(t))),int(round(hy-r*math.sin(t))))
            if 0<=q[0]<W and 0<=q[1]<Hh:M[q]=max(M.get(q,0),s)
    for q,s in M.items():
        if p[q][3]<40 and q not in sw:
            a=am*(.62 if s>.7 else .36 if s>.4 else .16 if s>.12 else 0)
            if a>0:p[q]=(226,236,242,int(255*a))
def clean(im):
    p=im.load()
    for x in range(70,96):
        for y in range(68,96):p[x,y]=T
def frame(i):
    if i in(0,10,11):
        a=Image.open('/home/user/ash-depths/docs/design/hero/blue/right/idle.png').convert('RGBA');im=Image.new('RGBA',(W,Hh));im.paste(a,(0,0));return im
    a=Image.open('%s/%02d.png'%(SRC,i)).convert('RGBA');clean(a)
    if i in CAPE and not os.environ.get('RAWCAPE'):cape(a,i)
    im=Image.new('RGBA',(W,Hh));im.paste(a,(0,0));p=im.load()
    h,ang=POSE[i];t=math.radians(ang);V=(L*math.cos(t),-L*math.sin(t));st=hold.ST[hold.KIND]
    S=hold.sword(h,V,st)
    if i in TR and not os.environ.get('NOTRAIL'):trail(im,i,S)
    for (x,y),c in S.items():
        if 0<=x<W and 0<=y<Hh:p[x,y]=c
    F=pd.fist(h)
    for q,c in F.items():p[q]=c
    hold.leather(im,h,h,V,st,F)
    return im
if __name__=='__main__':
    os.makedirs('atk/out',exist_ok=True);Z=5;X0,Y0,w,h=10,4,110,80
    S=Image.new('RGB',(4*w*Z,3*h*Z),'#5b4636')
    for i in range(12):
        im=frame(i);im.save('atk/out/%02d.png'%i);c=im.crop((X0,Y0,X0+w,Y0+h)).resize((w*Z,h*Z),0);S.paste(c,((i%4)*w*Z,(i//4)*h*Z),c)
    S=S.resize((S.width*2//5,S.height*2//5),0) if 0 else S
    S.save('atk/v.png');print(S.size)
