# Щит как объёмный предмет (в игру пока не идёт): рыцарский щит Ордена считается в трёх измерениях и рисуется под нужным разворотом.
# yaw — на сколько градусов лицевая сторона повёрнута от направления «на врага» к зрителю: 0 — ребром к зрителю, 90 — лицом к зрителю. Камера сверху: то, что дальше от зрителя, рисуется выше (SP).
import math
K=(8,7,10,255);B0=(21,21,38,255);B1=(30,35,54,255);B2=(42,49,70,255);B3=(65,65,95,255);G1=(214,160,64,255);G2=(150,104,40,255)
S1=(214,220,228,255);S2=(150,160,176,255);S3=(96,104,122,255);S4=(58,62,78,255);W1=(92,62,40,255);W2=(64,44,30,255)
SP=.38 # наклон камеры: сдвиг вверх на единицу глубины
def hw(v,w):return w if v<.42 else w*math.sqrt(max(0,1-((v-.42)/.58)**2.1))
def front(u,v,w,h): # цвет лицевой стороны: u,v в точках щита (u поперёк, v вниз)
    e=min(hw(v/h,w)-abs(u),v+(1-(u/w)**2)*1.2)
    if e<1.6:return S1 if v<1.2 or u>w*.3 else S2
    t=(v-h*.5)-abs(u)*.95
    if 0<=t<2.3 and abs(u)<w-2.4:return G1 if u>-1 else G2
    k=u/w;return B3 if .2<k<.6 else (B2 if k>-.3 else B1)
def draw(c,yaw,w=7.0,h=25,thick=2.0,bulge=2.2,roll=0): # roll — наклон в плоскости экрана, градусы: плюс — верх щита вперёд (вправо)
    t=math.radians(yaw);st,ct=math.sin(t),math.cos(t);Z={};P={};cx,cy=c
    rr=math.radians(roll);cr,sr=math.cos(rr),math.sin(rr);my=cy+h/2
    def put(X,Y,d,col):
        X,Y=cx+(X-cx)*cr-(Y-my)*sr,my+(X-cx)*sr+(Y-my)*cr
        q=(int(math.floor(X+.5)),int(math.floor(Y+.5)))
        if q not in Z or d>Z[q]:Z[q]=d;P[q]=col
    n=5
    for iv in range(-n,h*n+1):
        v=iv/n;w2=hw(v/h,w)
        for iu in range(-int(w*n)-1,int(w*n)+2):
            u=iu/n
            if abs(u)>w2 or v< -(1-(u/w)**2)*1.2:continue
            edge=abs(u)>w2-.35 or v>h-.3 or v< -(1-(u/w)**2)*1.2+.3
            for layer in range(0,int(thick*n)+1):
                z=-bulge*(u/w)**2-layer/n # вдоль нормали: края отогнуты назад, слои — толщина
                if layer and not edge and layer<thick*n:continue
                X=cx-st*u+ct*z;D=ct*u+st*z;Y=cy+v+D*SP # D — близость к зрителю
                if layer==0:col=front(u,v,w,h)
                elif layer>=thick*n and not edge:col=W1 if u>0 else W2 # изнанка: дерево/кожа
                else:col=S3 if u>0 else S4 # ребро: стальной обод сбоку
                put(X,Y,D-layer*.01,col)
    for q in {(x+i,y+j) for x,y in P for i,j in((1,0),(-1,0),(0,1),(0,-1))}-set(P):P[q]=K
    return P
if __name__=='__main__':
    from PIL import Image
    z=10;A=[0,15,30,45,60,90];W=Image.new('RGB',(len(A)*30*z,40*z),(86,66,48))
    for i,a in enumerate(A):
        im=Image.new('RGBA',(30,40))
        for (x,y),col in draw((15,6),a).items():
            if 0<=x<30 and 0<=y<40:im.putpixel((x,y),col)
        q=im.resize((30*z,40*z),0);W.paste(q,(i*30*z,0),q)
    W.save('/tmp/claude-0/s/447826742143/scratchpad/sh3d.png')
