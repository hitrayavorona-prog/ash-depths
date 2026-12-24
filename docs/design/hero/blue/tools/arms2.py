import sys;sys.path.insert(0,'.')
import pose8draw as _p;swd=_p.swd
# Пробные циклы «вверх-вправо» и «вниз-влево» в единой позе меча (pose8: 35° вниз, 20° наружу). Исходники — ab/, результат — ab2/
import os,sys,math;sys.path.insert(0,'.')
from arms import *
import pose8draw as pd,nearm
from pose8 import pr
TH,PS=35,15;pd.PM,pd.GD=4.9,4.0
HX={-1:36,0:37,1:37,2:36,3:35,4:34,5:34,6:34,7:34,8:34,9:35,10:36,11:36} # середина кулака продолжает предплечье кадра
def wrist(im,h,xs):
    for x,c in zip(xs,'MLDE'):im.putpixel((h[0]+x,h[1]-3),C[c])
SWAY={i:0 for i in range(12)} # покачивание убрано: ступени в 2° меняли ~80 точек клинка разом — мерцание (владелец 2026-12-24)
def th(i):return TH+(2*SWAY[i] if i>=0 else 0)
# вниз-влево правая рука дальняя: висит сбоку у бедра, навершие спрятано за телом, гарда — за кулаком (замечание владельца). n:(левый край предплечья, его нижняя строка, середина кулака)
SWH={-1:(32,49,34),0:(34,48,33),1:(34,48,33),2:(33,48,32),3:(31,49,32),4:(31,50,32),5:(29,50,31),6:(29,51,31),7:(30,51,32),8:(30,50,32),9:(31,49,32),10:(33,48,33),11:(34,48,33)}
EXT,SWTH,SWPS=3,28,12
# клинок ниже колен — отдельным слоем: игра придерживает опорную голень и стопу на полу и двигала вместе с ними нижнюю половину меча (дребезг, 2026-12-24)
SPLIT=64
def split(full,pre,S):
    b=full.copy();o=Image.new('RGBA',full.size);p,q,r,t=full.load(),pre.load(),b.load(),o.load()
    for (x,y),c in S.items():
        if 0<=x<96 and SPLIT<=y<96 and p[x,y]==c and q[x,y]!=c:r[x,y]=q[x,y];t[x,y]=c
    return b,o
def save(root,d,L,LAY):
    for n,im in L:
        os.makedirs('%s/%s/wide'%(root,d),exist_ok=True);im.save('%s/%s/%s.png'%(root,d,n))
        if n in LAY and n!='idle':
            for k,z in zip(('wide_b','wide_s'),LAY[n]):
                os.makedirs('%s/%s/%s'%(root,d,k),exist_ok=True);z.save('%s/%s/%s/%s.png'%(root,d,k,n[5:]))
import hold
LAYSW={}
def do_sw2():
    keep,kf=sw3v.blade,sw3v.F1;sw3v.blade=lambda k,n:{};sw3v.F1=['........']*7;L=do_sw();sw3v.blade,sw3v.F1=keep,kf;o=[];g0=dict(sw45all.J)
    for n,im in L:
        i=int(n[5:]) if n!='idle' else -1;xl,yb,hx=SWH[i];p=im.load();dy=yb-49
        for y in range(50+dy,66): # прежняя гарда
            for x in range(20,40):
                c=p[x,y]
                if x<=36 and y<62 and (x<33 or (x<xl+6 and c[3]>40 and c[2]>=c[0]>90 and i in(3,4,5,6,7,8))) :p[x,y]=T
        for y in range(yb-1,yb+3): # прежнее навершие на животе
            for x in range(36,42):
                if sum(p[x,y][:3])>560 and x<41:p[x,y]=K
        for x in range(20,{3:35,4:35,5:36,6:37,7:37,8:36}.get(i,20)):
            for y in range(yb+3,66):p[x,y]=T
        s=im.copy().load();h=(hx,yb+EXT+4);A={}
        for y in range(yb-7,yb+EXT+1):
            v=yb-7+int((y-yb+7)*8/(8+EXT));d=round((hx-3-xl)*max(0,y-yb+3)/(EXT+3))
            for x in range(xl,xl+7):
                c=s[x,v]
                if c[3]>40 and y>=yb-5:A[(x+d,y)]=c
            if y>yb-2:A[(xl+d,y)]=K;A[(xl+7+d,y)]=K
        for y in range(yb-1,yb+EXT+1):
            for x in range(xl-5,xl+1):
                if p[x,y][3]>40:p[x,y]=T
        pd.GL,pd.GD,pd.PM=3.2,3.6,1;SX=dict(hold.ST[hold.KIND],p=1,pr=0,gl=3.8);S=hold.sword((h[0]+.5,h[1]),(-20.1,20.1),SX)
        F={**pd.fist(h)};pre=im.copy()
        for D in(S,A,F):
            for (x,y),c in D.items():
                q=s[x,y]
                if D is not A and q[3]>40 and y>=yb+8 and sum(q[:3])>90 and x>=hx-1:continue # бедро и колено ближе к зрителю
                if D is S and q[3]>40 and x>=hx-1:continue
                p[x,y]=c
        hold.leather(im,h,(h[0]+.5,h[1]),(-20.1,20.1),SX,F,lambda x,y:x<hx-1)
        wrist(im,h,(-1,0,1,2))
        for y in range(yb-1,yb+EXT+6): # просвет в 1–3 точки между кистью и бедром мигал — закрыт тенью
            for x in range(hx+1,hx+8):
                if p[x,y][3]<40 and any(s[t,y][3]>40 for t in range(x+1,x+5)):p[x,y]=K
        LAYSW[n]=split(im,pre,{k:tuple(c) for k,c in S.items()});o.append((n,im))
    pd.GL,pd.GD,pd.PM=4.2,4.0,4.9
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
        h=((58,58,58,59,59,59,59,59,59,59,59,58)[i],(57,57,57,56,56,57,57,57,57,56,56,57)[i]) if i>=0 else (hx+d,hy);vv=pr(th(i),PS,315);paste(im,hold.sword(h,vv,hold.ST[hold.KIND]));paste(im,pd.fist(h));hold.leather(im,h,h,vv,hold.ST[hold.KIND],pd.fist(h));o.append((n,im))
    return o
if __name__=='__main__':
    for d,f,b in(('sw',do_sw2,(4,14,72,84)),('ne',do_ne2,(22,14,90,82))):
        L=f();save('ab2',d,L,LAYSW if d=='sw' else {});grid(L,'m_%s.png'%d,b,5,7)
