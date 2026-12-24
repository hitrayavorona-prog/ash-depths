# Три варианта пола и стен пробной комнаты. 1 точка = 1 точка героя; комната 9x11 клеток по 47 точек
import numpy as np,sys
from PIL import Image
C=47;RW,RH=9*C,11*C;PADX=4;TOP=78;BOT=40;WW,HH=430,TOP+RH+BOT
def hx(s):return [tuple(int(c[i:i+2],16) for i in(0,2,4)) for c in s.split()]
def vn(r,w,h,s,o=2): # мягкий шум пятнами
    t=np.zeros((h,w));a=1;n=0
    for k in range(o):
        q=max(2,s>>k);g=r.random((h//q+3,w//q+3));y=np.arange(h)/q;x=np.arange(w)/q;yi=y.astype(int);xi=x.astype(int);fy=(y-yi)[:,None];fx=(x-xi)[None]
        fy=fy*fy*(3-2*fy);fx=fx*fx*(3-2*fx)
        t+=a*((g[yi][:,xi]*(1-fx)+g[yi][:,xi+1]*fx)*(1-fy)+(g[yi+1][:,xi]*(1-fx)+g[yi+1][:,xi+1]*fx)*fy);n+=a;a*=.5
    return t/n
def pack(r,w,h,u,sizes): # кладка из плит разного размера без длинных сквозных швов
    gw,gh=w//u+1,h//u+1;G=-np.ones((gh,gw),int);R=[]
    for y in range(gh):
        for x in range(gw):
            if G[y,x]>=0:continue
            o=[s for s in sizes if x+s[0]<=gw and y+s[1]<=gh and (G[y:y+s[1],x:x+s[0]]<0).all()] or [(1,1)]
            o=[s for s in o if not(y and G[y-1,x]>=0 and x and G[y-1,x-1]!=G[y-1,x] and s[0]==R[G[y-1,x]][2])] or o
            s=o[r.integers(len(o))];G[y:y+s[1],x:x+s[0]]=len(R);R.append((x,y,s[0],s[1]))
    return [(x*u,y*u,a*u,b*u) for x,y,a,b in R]
def slab(I,r,x,y,w,h,N,base,seam=1,chip=.5,rough=1.0): # I — номер тона (0 шов … 7 блик)
    H_,W_=I.shape;j=lambda:int(r.integers(0,2))
    x0,y0,x1,y1=x+seam*0+j(),y+j(),x+w-seam-j(),y+h-seam-j()
    M=np.zeros((H_,W_),bool);M[max(0,y0):min(H_,y1),max(0,x0):min(W_,x1)]=1
    for cx,cy,sx,sy in((x0,y0,1,1),(x1-1,y0,-1,1),(x0,y1-1,1,-1),(x1-1,y1-1,-1,-1)):
        k=1+int(r.random()<.5)+(int(r.integers(2,5)) if r.random()<chip*.25 else 0)
        for a in range(k):
            for b in range(k-a):
                yy,xx=cy+sy*b,cx+sx*a
                if 0<=yy<H_ and 0<=xx<W_:M[yy,xx]=0
    if not M.any():return M
    v=base+(N-.5)*2.6*rough
    up=M&~np.roll(M,1,0);lf=M&~np.roll(M,1,1);dn=M&~np.roll(M,-1,0);rt=M&~np.roll(M,-1,1)
    wear=vn(r,W_,H_,9,1)
    v=np.where(up&(wear>.3),v+1.3,v);v=np.where(lf&(wear>.45),v+.8,v);v=np.where(dn,v-1.2,v);v=np.where(rt,v-.9,v)
    I[M]=np.clip(np.round(v[M]),1,7);return M
def crack(I,r,x,y,n,d=None):
    a=r.random()*6.28 if d is None else d
    for k in range(n):
        yy,xx=int(y),int(x)
        if 1<=yy<I.shape[0]-1 and 1<=xx<I.shape[1]-1 and I[yy,xx]>0:
            I[yy,xx]=max(0,min(I[yy,xx]-3,1))
            if I[yy+1,xx]>1 and r.random()<.5:I[yy+1,xx]=min(7,I[yy+1,xx]+1)
        a+=(r.random()-.5)*.9;x+=np.cos(a);y+=np.sin(a)
def floor(kind,r):
    I=np.zeros((RH,RW));N=vn(r,RW,RH,14,3);B=vn(r,RW,RH,90,2);E=None
    if kind=='A':
        for x,y,w,h in pack(r,RW,RH,12,[(3,2),(4,3),(3,3),(4,2),(2,2),(2,3),(5,3)]):
            slab(I,r,x,y,w,h,N,3.1+(r.random()-.5)*1.3+(B[min(RH-1,y),min(RW-1,x)]-.5)*2)
        for _ in range(16):crack(I,r,r.integers(RW),r.integers(RH),int(r.integers(9,24)))
    if kind=='B':
        E=np.zeros((RH,RW),bool);G=vn(r,RW,RH,64,3)
        for x,y,w,h in pack(r,RW,RH,12,[(3,2),(3,3),(2,2),(2,3),(4,2)]):
            g=G[min(RH-1,y+h//2),min(RW-1,x+w//2)]
            if g>.545+r.random()*.05:continue
            slab(I,r,x,y,w,h,N,3.2+(r.random()-.5)*1.2,seam=2,chip=1.6)
        e=I==0;E=e.copy();v=1.7+(N-.5)*2.4+(vn(r,RW,RH,5,2)-.5)*1.1;I[e]=np.clip(np.round(v[e]),0,3)
        # тень плиты на землю и мелкие камни
        s=e&np.roll(~e,1,0);I[s]=0
        for _ in range(150):
            x,y=r.integers(3,RW-6),r.integers(3,RH-5)
            if E[y-1:y+4,x-1:x+5].all():
                w=int(r.integers(2,5));h=2 if w<4 else 3;I[y:y+h,x:x+w]=4;I[y,x:x+w-1]=5;I[y+h-1,x:x+w]=3;I[y+h,x:x+w]=0
        for _ in range(12):crack(I,r,r.integers(RW),r.integers(RH),int(r.integers(9,20)))
    if kind=='C':
        for cy in range(11):
            for cx in range(9):
                x,y=cx*C,cy*C;b=3.0+(r.random()-.5)*.9+(B[y,x]-.5)*1.6
                if r.random()<.22:
                    if r.random()<.5:slab(I,r,x,y,C,23,N,b);slab(I,r,x,y+23,C,24,N,b+.4)
                    else:slab(I,r,x,y,23,C,N,b);slab(I,r,x+23,y,24,C,N,b-.3)
                else:slab(I,r,x,y,C,C,N,b,chip=.9)
        for _ in range(12):crack(I,r,r.integers(RW),r.integers(RH),int(r.integers(12,30)))
        yy,xx=np.mgrid[0:RH,0:RW];d=np.hypot(xx-RW/2,yy-RH/2);ang=np.arctan2(yy-RH/2,xx-RW/2);worn=vn(r,RW,RH,22,2)
        for R_,t in((150,3),(139,1)):
            g=np.abs(d-R_)<t/2+.2;k=g&(worn>.36);I[k]=np.clip(I[k]-2,0,7);k2=(np.abs(d-R_-t/2-.9)<.5)&(worn>.5)&(yy>RH/2);I[k2]=np.clip(I[k2]+1,0,7)
        for i in range(24): # насечки между кругами
            a=i*np.pi/12;q=(np.abs(np.sin(ang-a)*d)<.8)&(np.cos(ang-a)>0)&(d>139)&(d<150)&(worn>.38);I[q]=np.clip(I[q]-2,0,7)
    return I.astype(int),E
def wall(kind,r,w,h): # лицевая сторона стены
    I=np.zeros((h,w));N=vn(r,w,h,12,3);y=0;k=0
    rows={'A':[15,14,16,14,19],'B':[11,10,12,11,10,12,12],'C':[23,22,33]}[kind]
    for rh in rows:
        x=-int(r.integers(0,20)) if kind!='C' else -(k%2)*24
        while x<w:
            bw={'A':int(r.integers(22,44)),'B':int(r.integers(16,30)),'C':47}[kind];slab(I,r,x,y,bw,rh,N,3.4+(r.random()-.5)*1.4,chip=1.0);x+=bw
        y+=rh;k+=1
    for _ in range(7):crack(I,r,r.integers(w),r.integers(h),int(r.integers(6,18)))
    return I.astype(int)
PAL={'A':dict(f=hx('17151a 26242a 35333a 434148 504e55 5e5c62 706d72 8a8686'),w=hx('121015 201e24 2f2c33 3e3b42 4e4b52 5f5c62 74706f 928d88'),cap=hx('0d0d12 15161c')),
 'B':dict(f=hx('1a1310 2c211b 3e3027 4e3d32 5d4a3d 6c5748 806957 9a8069'),e=hx('18120e 261d17 31261e 3c2f25'),w=hx('130d0a 231914 34271f 45352b 564337 685244 7d6554 987e68'),cap=hx('0e0a08 16100d')),
 'C':dict(f=hx('121719 1f2729 2d3738 3a4646 475453 556361 687672 838f88'),w=hx('0e1315 1a2123 28312f 36413f 45514e 55625e 6a7771 879389'),cap=hx('0a0d10 12171b'))}
def paint(kind,seed):
    r=np.random.default_rng(seed);P=PAL[kind];O=np.zeros((HH,WW,3));O[:]=P['cap'][0]
    n=vn(r,WW,HH,10,2);O[n>.56]=P['cap'][1]
    I,E=floor(kind,r);F=np.array(P['f'])[np.clip(I,0,7)].astype(float)
    if E is not None:F[E]=np.array(P['e'])[np.clip(I[E],0,3)];s=E&(I>3);F[s]=np.array(P['f'])[I[s]]
    if kind in 'AC': # зелёный налёт в швах у стен, немного
        m=(I<=1)&(vn(r,RW,RH,26,2)>.6);F[m]=F[m]*.55+np.array((38,52,34))*.6
    O[TOP:TOP+RH,PADX:PADX+RW]=F[:, :WW-PADX]
    W=wall(kind,r,RW,TOP);w=np.array(P['w'])[np.clip(W,0,7)].astype(float);g=np.linspace(.62,1,TOP)[:,None,None];O[0:TOP,PADX:PADX+RW]=w*g
    # стык стены с полом: плинтус и мягкая тень ступенями
    O[TOP-3:TOP,PADX:PADX+RW]*=.6;O[TOP-4,PADX:PADX+RW]=np.minimum(255,O[TOP-4,PADX:PADX+RW]*1.35)
    for i,k in enumerate((.42,.42,.5,.5,.6,.6,.7,.7,.7,.8,.8,.8,.88,.88,.88,.94,.94)):O[TOP+i,PADX:PADX+RW]*=k
    for i,k in enumerate((.55,.7,.8,.88,.94)):O[TOP:TOP+RH,PADX+i]*=k;O[TOP:TOP+RH,PADX+RW-1-i]*=k
    # нижняя стена: верх кладки
    y=TOP+RH;O[y]=np.array(P['w'][5]);O[y+1]=np.array(P['w'][3]);b=wall(kind,r,WW,14 if kind!='C' else 22)[:12]
    O[y+2:y+14]=np.array(P['w'])[np.clip(b-1,0,7)]*.7;O[y+14]=P['cap'][0]
    for c in(2,6):pillar(O,kind,r,PADX+c*C,TOP+5*C)
    return O
def pillar(O,kind,r,x,y): # обломок колонны: квадратное основание, круглый ствол, скол сверху. Выше клетки на 14 точек
    P=np.array(PAL[kind]['w'],float)
    for i in range(7):O[y+C+i-1:y+C+i,x+2+i//2:x+C+4-i]*=(.5+.07*i) # тень
    def bl(x0,y0,w,h,b):
        I=np.zeros((h,w));slab(I,r,0,0,w,h,vn(r,w,h,8,2),b,seam=0,chip=.6);I=I.astype(int);m=I>0;O[y0:y0+h,x0:x0+w][m]=P[I[m]]
        O[y0:y0+h,x0:x0+w][~m]=P[0]
    bl(x,y+12,C,22,4.4);bl(x,y+34,C,13,2.6);O[y+33,x+2:x+C-2]=P[0];O[y+46,x+1:x+C-1]=P[0]
    cx=x+C/2;R=19.5;n=vn(r,C,70,7,2);sl=(-1 if x<200 else 1)*9 # скол наклонный: у левой колонны вправо, у правой влево
    for xx in range(C):
        d=(x+xx+.5-cx)/R
        if abs(d)>=1:continue
        e=np.sqrt(1-d*d);bt=y+22+int(6*e);nk=[0,0,1,1,1,0,-1,-1,0,0,0,2,2,1,0,0][(xx//2+x)%16];tp=int(y-12+6*e+sl*d+nk);yb=int(y-12-6*e+sl*d+nk)
        for yy in range(tp,bt):
            fl=(np.arcsin(d)*4.2+20)%1 # каннелюры
            t=4.7-3.3*abs(d+.35)**1.3+(n[yy-tp,xx]-.5)*1.8+(-1.1 if fl<.28 else .4 if fl<.5 else 0)
            if (yy-y-int(6*e))%19==0:t-=1.8
            O[yy,x+xx]=P[int(np.clip(round(t),1,7))]
        for yy in range(yb,tp):O[yy,x+xx]=P[int(np.clip(round(5.3+(n[(yy-yb)%50,xx]-.5)*2.6-.8*d),3,7))]
        O[yb-1,x+xx]=P[0];O[tp,x+xx]=P[2];O[bt,x+xx]=P[0];O[bt+1,x+xx]=O[bt+1,x+xx]*.6
if __name__=='__main__':
    for k,s in(('A',5),('B',8),('C',3)):Image.fromarray(np.clip(paint(k,s),0,255).astype('uint8')).save(k+'_raw.png')
    W=Image.new('RGB',(1290+20,HH))
    for i,k in enumerate('ABC'):W.paste(Image.open(k+'_raw.png'),(i*440,0))
    W.save('v.png')
