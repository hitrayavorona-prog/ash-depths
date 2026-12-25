# Исследование (в игру не идёт): готовая картинка оружия -> любой угол. Способ: снять обводку, увеличить x8 со сглаживанием лесенок (Scale2x три раза),
# для каждой точки экрана взять 16 проб в картинке-мастере (большинство), обводку нарисовать заново уже после поворота.
import math
from PIL import Image
K=(8,7,10,255)
def inner(im):
    p=im.load();w,h=im.size;o=im.copy();q=o.load()
    for x in range(w):
        for y in range(h):
            if p[x,y][3]>127 and sum(p[x,y][:3])<70 and any(not(0<=x+i<w and 0<=y+j<h) or p[x+i,y+j][3]<128 for i,j in((1,0),(-1,0),(0,1),(0,-1))):q[x,y]=(0,0,0,0)
            elif p[x,y][3]<128:q[x,y]=(0,0,0,0)
    return o
def s2x(im):
    p=im.load();w,h=im.size;o=Image.new('RGBA',(w*2,h*2));q=o.load();g=lambda x,y:p[min(w-1,max(0,x)),min(h-1,max(0,y))]
    for x in range(w):
        for y in range(h):
            P=g(x,y);A=g(x,y-1);B=g(x+1,y);C=g(x-1,y);D=g(x,y+1)
            q[2*x,2*y]=A if C==A and C!=D and A!=B else P;q[2*x+1,2*y]=B if A==B and A!=C and B!=D else P
            q[2*x,2*y+1]=C if D==C and D!=B and C!=A else P;q[2*x+1,2*y+1]=D if B==D and B!=A and D!=C else P
    return o
class Weapon:
    # grip — точка кулака в картинке, tip — остриё; scale — во сколько раз картинка крупнее игрового размера
    def __init__(s,im,grip,tip,scale):
        s.m=s2x(s2x(s2x(inner(im.convert('RGBA')))));s.p=s.m.load();s.g=grip;s.sc=scale;d=math.hypot(tip[0]-grip[0],tip[1]-grip[1]);s.u=((tip[0]-grip[0])/d,(tip[1]-grip[1])/d);s.len=d/scale
    def draw(s,h,ang,flip=1):
        t=math.radians(ang);U=(math.cos(t),-math.sin(t));N=(-U[1]*flip,U[0]*flip);P={};W,H=s.m.size;R=int(s.len)+14;u=s.u;n=(-u[1],u[0])
        for x in range(int(h[0])-R,int(h[0])+R+1):
            for y in range(int(h[1])-R,int(h[1])+R+1):
                cnt={};op=0
                for i in(.125,.375,.625,.875):
                    for j in(.125,.375,.625,.875):
                        dx,dy=x-.5+i+ .5-h[0]-.5,y-.5+j+.5-h[1]-.5;a=(dx*U[0]+dy*U[1])*s.sc;d=(dx*N[0]+dy*N[1])*s.sc
                        mx=int((s.g[0]+a*u[0]+d*n[0])*8);my=int((s.g[1]+a*u[1]+d*n[1])*8)
                        if 0<=mx<W and 0<=my<H:
                            c=s.p[mx,my]
                            if c[3]>127:op+=1;cnt[c]=cnt.get(c,0)+1
                if op>=7:P[(x,y)]=max(cnt,key=cnt.get)
        O={(x+i,y+j) for x,y in P for i,j in((1,0),(-1,0),(0,1),(0,-1))}-set(P)
        for q in O:P[q]=K
        return P
