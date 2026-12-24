# Пробные циклы «вверх-вправо» и «вниз-влево» в единой позе меча (pose8: 35° вниз, 20° наружу). Исходники — ab/, результат — ab2/
import os,sys,math;sys.path.insert(0,'.')
from arms import *
import pose8draw as pd,nearm
from pose8 import pr
TH,PS=35,15;pd.PM,pd.GD=4.9,4.0
HX={-1:36,0:37,1:37,2:36,3:35,4:34,5:34,6:34,7:34,8:34,9:35,10:36,11:36} # середина кулака продолжает предплечье кадра
def wrist(im,h,xs):
    for x,c in zip(xs,'MLDE'):im.putpixel((h[0]+x,h[1]-3),C[c])
SWAY={i:round(1.5*math.sin(2*math.pi*(i+.5)/12)) for i in range(12)} # покачивание клинка за кистью, градусы ×2, ступенями
def th(i):return TH+(2*SWAY[i] if i>=0 else 0)
def do_sw2():
    keep=sw3v.blade;sw3v.blade=lambda k,n:{};L=do_sw();sw3v.blade=keep;o=[];g0=dict(sw45all.J)
    for n,im in L:
        i=int(n[5:]) if n!='idle' else -1;g=g0[n];dx,dy=g[0]-34,g[1]-55;p=im.load();leg=Image.open('sw_base/%s.png'%n).convert('RGBA').load()
        for x in range(20,42):
            for y in range(47,62):
                if x<=32 and y>=50:p[x+dx,y+dy]=T
                elif 33<=x<=40 and 49<=y<=51:p[x+dx,y+dy]=K
        h=(HX[i]+(dx if i<0 else 0),53+dy);S=pd.sword(h,pr(th(i),PS,135));q=im.copy().load()
        for (x,y),c in S.items():
            if q[x,y][3]>40 and y>=57+dy and x>=33+dx:continue # правая нога ближе к зрителю, чем меч
            p[x,y]=c
        paste(im,pd.fist(h));wrist(im,h,(-1,0,1,2));o.append((n,im))
    return o
NEH={-1:-2,0:-2,1:-2,2:-2,3:-2,4:-2,5:-3,6:-3,7:-3,8:-3,9:-2,10:-2,11:-2}
def do_ne2():
    o=[]
    for n,im in load('ne'):
        i=int(n[5:]) if n!='idle' else -1
        if i>=0:im=nearm.fix(i)
        hx,hy,ex,ey,_=NE[i];d=NEH[i];p=im.load()
        for y in range(ey,66):
            for x in range(ex,76):
                if not(y>61 and i in(0,1,2,11)):p[x,y]=T
        move(im,43,61,[(43,54),(50,55),(57,57),(61,57)],[(43,65),(50,68),(57,70),(61,70)],[(43,0),(47,d/2),(55,d),(61,d)])
        if i in(5,6,7,8): # бурые точки прежней руки на плаще
            for y in range(38,56):
                for x in range(35,50):
                    if p[x,y][0]>p[x,y][2]:p[x,y]=p[x,y-1] if p[x,y-1][2]>=p[x,y-1][0]+8 else (40,49,71,255)
        for y in range(hy+1,63): # остатки прежней кисти между плащом и кулаком
            for x in range(hx+d-7,hx+d+3):
                c=p[x,y]
                if c[3]>40 and (sum(c[:3])>190 or c[0]>c[2]) and not(i in(0,1,2,11,10,-1) and y>59):p[x,y]=K if p[x-1,y][3]>40 and p[x-1,y][2]>50 and x<hx+d-3 else T
        h=(hx+d,hy);paste(im,pd.sword(h,pr(th(i),PS,315)));paste(im,pd.fist(h));o.append((n,im))
    return o
if __name__=='__main__':
    for d,f,b in(('sw',do_sw2,(4,14,72,84)),('ne',do_ne2,(22,14,90,82))):
        L=f();os.makedirs('ab2/%s/wide'%d,exist_ok=True);[im.save('ab2/%s/%s.png'%(d,n)) for n,im in L];grid(L,'m_%s.png'%d,b,5,7)
