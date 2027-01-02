"""Крыса — временный рисунок для проверки механики: тело из шаров, восемь сторон, все движения. → crypt/assets/foes/rat.png, crypt/js/rat-art.js
Настоящий облик заменит эти два файла; поведение (js/rat.js) трогать не придётся. python eskiz.py [проверка.png]"""
import numpy as np, math, json, sys, os, hashlib
from PIL import Image
S=3; W,H=112,92; CX,CY=56,62; KY,KZ=.62,.82            # S — запас чёткости; ступни в CX, CY; пол сжат по глубине, высота — по наклону взгляда
VIEWS=dict(s=90,se=45,e=0,ne=-45,n=-90,nw=-135,w=180,sw=135)
MAT=dict(fur=['#2b1f1e','#4b3630','#735444','#9c7a62'],skin=['#4a2a2e','#74464a','#a06a68','#c9958c'],bone=['#6a5f4a','#9a8d6c','#cfc39a','#efe6c0'],eye=['#0b0808','#0b0808','#1a0e0c','#ff9a3c'],maw=['#1a090b','#2a0e11','#3a1418','#50201f'])
NAMES=list(MAT); PAL=np.array([[tuple(int(c[i:i+2],16) for i in (1,3,5)) for c in MAT[m]] for m in NAMES],np.uint8)
L=np.array([-.45,-.35,.82]); L/=np.linalg.norm(L)     # свет слева сверху, как у остальных
lerp=lambda a,b,t:tuple(x+(y-x)*t for x,y in zip(a,b))
def rat(hips=(-9,8),chest=(7,8),head=(16,11),nose=(23,9),fat=1,hind=((-8,0),(-8,0)),fore=((8,0),(8,0)),tail=(0,0,0),roll=0,yaw=0,ears=0,jaw=0,bend=0,knee=1):
    """Вид сбоку: (вперёд, вверх). hind и fore — ступни левой и правой: (вперёд, вверх). tail — (вбок, вверх, изгиб). roll — завален на бок."""
    B=[]; add=lambda p,r,m:B.append((p,r,m)); H3=(hips[0],0,hips[1]); C3=(chest[0],0,chest[1]); D=(head[0],yaw,head[1]); N=(nose[0],yaw*1.5,nose[1])
    for i in range(9): t=i/8; x,y,z=lerp(H3,C3,t); add((x,y,z+bend*math.sin(math.pi*t)),(7.4*(1-t)+5.6*t+.5*math.sin(math.pi*t))*fat,'fur')
    for i in range(4): t=i/3; add(lerp(C3,D,t),5.2-1.0*t,'fur')
    for i in range(6): t=i/5; add(lerp(D,N,t),4.3-2.7*t,'fur' if t<.75 else 'skin')
    add((N[0]+.6,N[1],N[2]),1.1,'eye')
    for s in (-1,1):
        add((D[0]+1.5,D[1]+s*3.0,D[2]+1.9),1.15,'eye'); 
        for i in range(3): add((D[0]-2.2-ears*i*.9,D[1]+s*(3.2+.5*i),D[2]+3.2+(1-ears)*i*1.3),1.9-.25*i,'skin')
        add((N[0]-.6,N[1]+s*.7,N[2]-1.9-jaw),.85,'bone')
    if jaw: 
        for i in range(3): add(lerp((D[0]+2,D[1],D[2]-3),(N[0]-2,N[1],N[2]-2.4-jaw*1.3),i/2),1.5,'maw')
    for k,s in enumerate((-1,1)):
        f=hind[k]; kn=(hips[0]+4*knee,s*6.4,max(3.4,hips[1]*.62)); hp=(hips[0]-.5,s*4.6,hips[1]); hk=(f[0]-4.5,s*6.3,f[1]+2.6)
        for i in range(5): add(lerp(hp,kn,i/4),4.6-.28*i,'fur')
        for i in range(4): add(lerp(kn,hk,i/3),2.6-.35*i,'fur')
        for i in range(5): add(lerp(hk,(f[0]+2.5,s*6.6,f[1]+.9),i/4),1.5,'skin')
        f=fore[k]; sh=(chest[0]+.5,s*3.9,chest[1]-1.5)
        for i in range(6): t=i/5; add(lerp(sh,(f[0],s*4.5,f[1]+1),t),2.5-1.2*t,'fur' if t<.6 else 'skin')
        add((f[0]+1.6,s*4.6,f[1]+.8),1.25,'skin')
    x,y,z=hips[0]-6.5,0,hips[1]-1; a=math.pi; e=tail[1]
    for i in range(22):
        t=i/21; add((x,y,max(.8,z)),2.1-1.35*t,'skin'); a+=tail[0]/21+tail[2]*math.sin(t*6.3)/21; e_=e*(1-t)-.55*t*(1 if e<=.9 else .1); x+=math.cos(a)*1.45; y+=math.sin(a)*1.45; z+=e_*1.1
    if roll:
        c,s=math.cos(roll),math.sin(roll); mz=6*(1-.28*min(1,abs(roll)/1.4)); B=[((p[0],(p[1])*c-(p[2]-6)*s,max(r*.6,(p[1])*s+(p[2]-6)*c+mz)),r,m) for p,r,m in B]
    return B
def points(view,*P): A=math.radians(VIEWS[view]); c,s=math.cos(A),math.sin(A); return [[round(x*c-y*s),round((x*s+y*c)*KY-z*KZ)] for x,y,z in P]
def render(B,view):
    A=math.radians(VIEWS[view]); c,s=math.cos(A),math.sin(A); w,h=W*S,H*S; Z=np.full((h,w),-1e9); M=np.full((h,w),-1,int); T=np.zeros((h,w),int); cam=np.array([0,KZ,KY]) # глубина к зрителю
    for (x,y,z),r,m in B:
        X=x*c-y*s; Y=x*s+y*c; sx=(CX+X)*S; sy=(CY+Y*KY-z*KZ)*S; R=r*S; x0,x1=max(0,int(sx-R)),min(w,int(sx+R)+2); y0,y1=max(0,int(sy-R)),min(h,int(sy+R)+2)
        if x0>=x1 or y0>=y1: continue
        gx,gy=np.meshgrid((np.arange(x0,x1)+.5-sx)/R,(np.arange(y0,y1)+.5-sy)/R); q=gx*gx+gy*gy; k=q<1; nz=np.sqrt(np.clip(1-q,0,1)); d=(Y*KZ+z*KY)*S+nz*R
        n=NAMES.index(m); u=gx*L[0]+gy*-L[2]*.72+nz*.62-gy*.0; tone=np.digitize(u,[.12,.52,.86]); 
        if m=='eye': tone=np.where((gx<-.1)&(gy<-.1),3,0) if r>1.12 else np.zeros_like(tone)
        b=k&(d>Z[y0:y1,x0:x1]); Z[y0:y1,x0:x1][b]=d[b]; M[y0:y1,x0:x1][b]=n; T[y0:y1,x0:x1][b]=tone[b]
    out=np.zeros((H,W,4),np.uint8); zz=np.full((H,W),-1e9)
    for j in range(H):
        for i in range(W):
            m=M[j*S:j*S+S,i*S:i*S+S].ravel(); ok=m>=0
            if ok.sum()<5: continue
            key=m[ok]*4+T[j*S:j*S+S,i*S:i*S+S].ravel()[ok]; v=np.bincount(key).argmax() if NAMES.index('eye')*4+3 not in key else NAMES.index('eye')*4+3; out[j,i,:3]=PAL[v//4,v%4]; out[j,i,3]=255; zz[j,i]=Z[j*S:j*S+S,i*S:i*S+S].ravel()[ok].max()
    a=out[...,3]>0; step=np.zeros((H,W),bool)
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)): step|=a&np.roll(a,(dy,dx),(0,1))&(np.roll(zz,(dy,dx),(0,1))-zz>4.2*S) # часть тела позади другой — тёмная кромка
    out[step,:3]=(out[step,:3]*.5).astype(np.uint8); e=np.zeros((H,W),bool)
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)): e|=~a&np.roll(a,(dy,dx),(0,1))
    out[e]=(12,10,14,255); return out
def run(p):
    a=2*math.pi*p; g=math.sin(a); o=lambda q,f,l:( f+l*math.cos(a+q), max(0,3.2*math.sin(a+q)) )
    return dict(hips=(-9+2.6*g,8.4-1.0*g),chest=(8-2.0*g,8+1.1*g),head=(17-2*g,10.5+1.2*g),nose=(24-2*g,8.4+1.0*g),bend=2.4*g,hind=(o(3.5,-6,10),o(4.1,-6,10)),fore=(o(.3,9,8),o(1.0,9,8)),tail=(.5*math.sin(a),.35,.9*math.cos(a)),ears=.6)
q=lambda k:k*k*(3-2*k)
def mix(a,b,t):
    f=lambda x,y:tuple(f(u,v) for u,v in zip(x,y)) if isinstance(x,tuple) else x+(y-x)*t
    K=set(a)|set(b); D=dict(roll=0,yaw=0,ears=0,jaw=0,bend=0,fat=1,knee=1); return {k:f(a.get(k,D.get(k)),b.get(k,D.get(k))) for k in K}
STAND=dict(hips=(-9,8),chest=(7,7.4),head=(15.5,10),nose=(22,7.6),hind=((-7,0),(-8,0)),fore=((8,0),(7,0)),tail=(.5,.05,.8),bend=1.5)
SLEEP=dict(hips=(-6,5.6),chest=(5,4.8),head=(11,4.2),nose=(15.5,2.6),yaw=5,hind=((-3,0),(-3,0)),fore=((8,0),(8,0)),tail=(3.6,0,.2),ears=1,bend=2.2,fat=1.05)
PRESS=dict(hips=(-9,5.6),chest=(7,3.9),head=(16,4.6),nose=(23,3.4),hind=((-5,0),(-6,0)),fore=((12,0),(11,0)),tail=(.15,0,.3),ears=1,bend=.3)
CROUCH=dict(hips=(-6,11.5),chest=(5,4.2),head=(13,4.4),nose=(20,4.2),hind=((-5,0),(-6,0)),fore=((11,0),(10,0)),tail=(.2,1.25,.3),ears=1,bend=3.6,jaw=1.2,fat=1.08)
FLY=dict(hips=(-12,8),chest=(9,9.2),head=(19,10.5),nose=(26.5,9.6),hind=((-23,5),(-22,6)),fore=((20,7),(21,6)),tail=(0,.25,.2),ears=1,jaw=2.4,bend=-.6,knee=-.6)
LAND=dict(hips=(-9,11),chest=(7,5),head=(15,4.6),nose=(21.5,3),hind=((-12,3),(-13,4)),fore=((13,0),(12,0)),tail=(.4,1.0,.9),ears=1,jaw=1,bend=1)
SPENT=dict(hips=(-8,5.8),chest=(7,4.9),head=(14.5,5.4),nose=(20.5,2.8),hind=((-4,0),(-10,0)),fore=((12,0),(9,0)),tail=(1.1,0,1.2),ears=.9,jaw=1.4,bend=.8)
DEAD=dict(hips=(-8,6),chest=(7,6),head=(14.5,5.2),nose=(21,4),hind=((-2,2),(-12,2)),fore=((12,2),(7,2)),tail=(-.9,0,.6),ears=.7,jaw=1.6,roll=1.45)
def acts():
    A={}; A['sleep']=[SLEEP,mix(SLEEP,dict(SLEEP,hips=(-6,6.1),bend=2.9),1)]
    A['idle']=[mix(STAND,dict(STAND,head=(15.8,11.2),nose=(22.4,9.4),bend=2),q(k)) for k in (0,.5,1,.6)]
    A['walk']=[run(i/8) for i in range(8)]
    UP=dict(STAND,head=(14,13.5),nose=(20.5,12.5),chest=(6.5,8.6)); A['notice']=[mix(SLEEP,UP,.55),UP,mix(UP,PRESS,.75),PRESS,dict(PRESS,hips=(-9,6),tail=(-.2,0,.3))]
    A['wind']=[mix(PRESS,CROUCH,q(k)) for k in (.15,.4,.65,.85,1)]
    A['hold']=[dict(CROUCH,hips=(-7.2,12.2),yaw=.5,tail=(.5,1.35,.4)),dict(CROUCH,hips=(-7.8,11.2),yaw=-.6,tail=(-.5,1.3,.4)),dict(CROUCH,hips=(-8.2,12),yaw=.3,tail=(.2,1.4,.5))]
    A['strike']=[mix(CROUCH,FLY,.7),FLY,dict(FLY,tail=(.3,.5,.3)),mix(FLY,LAND,.45)]
    A['recover']=[LAND,mix(LAND,SPENT,.6),dict(SPENT,yaw=2.5),dict(SPENT,yaw=-2.5,hips=(-8,6.4)),dict(SPENT,yaw=1),SPENT,mix(SPENT,STAND,.5),STAND]
    B=dict(STAND,hips=(-8,6.4),chest=(5,8.6),head=(11.5,11.5),nose=(17,13.5),bend=3.4,jaw=1.6,ears=1,tail=(1.4,.5,1)); A['hit']=[mix(STAND,B,k) for k in (.6,1,.7,.3)]; A['headhit']=[mix(STAND,dict(B,yaw=4),k) for k in (.7,1,.9,.6,.25)]
    A['die']=[mix(STAND,B,.8),dict(B,roll=.35),dict(mix(B,DEAD,.45),roll=.75),dict(mix(B,DEAD,.75),roll=1.2),dict(DEAD,roll=1.6),DEAD,dict(DEAD,tail=(-.6,0,.4)),DEAD]; return A
TIMES=dict(notice=[.05,.13,.22,.32,.44],wind=[.04,.13,.23,.33,.44],strike=[.03,.1,.18,.26],recover=[.03,.1,.2,.32,.46,.6,.78,.93],hit=[.03,.09,.17,.26],headhit=[.03,.09,.18,.3,.4],die=[.03,.09,.16,.24,.33,.43,.55,.8])
def main():
    A=acts(); K=list(A); flat=[p for k in K for p in A[k]]; cut,track={},{}; cells=[]
    for v in VIEWS:
        cut[v]=[]; track[v]=[]
        for p in flat:
            im=render(rat(**p),v); ys,xs=np.nonzero(im[...,3]); x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1; cells.append((v,im[y0:y1,x0:x1],x0-CX,y0-CY)); r=p.get('roll',0); c,s=math.cos(r),math.sin(r); mz=6*(1-.28*min(1,abs(r)/1.4))
            f=lambda x,y,z:(x,y*c-(z-6)*s,y*s+(z-6)*c+mz) if r else (x,y,z); hd=f(p['head'][0]+1.5,p.get('yaw',0),p['head'][1]); ch=f((p['hips'][0]+p['chest'][0])/2+1,0,(p['hips'][1]+p['chest'][1])/2+p.get('bend',0)*.6+1); a,b=points(v,hd,ch); track[v].append(a+b+[0,0])
    x=y=row=0; WID=1024; pos=[]
    for v,im,dx,dy in cells:
        h,w=im.shape[:2]
        if x+w+1>WID: x=0; y+=row+1; row=0
        pos.append((x,y)); x+=w+1; row=max(row,h)
    sheet=np.zeros((y+row,WID,4),np.uint8)
    for (v,im,dx,dy),(a,b) in zip(cells,pos): h,w=im.shape[:2]; sheet[b:b+h,a:a+w]=im; cut[v].append([int(a),int(b),int(w),int(h),int(dx),int(dy)])
    R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../crypt/'); Image.fromarray(sheet).save(R+'assets/foes/rat.png',optimize=True); tag=hashlib.md5(open(R+'assets/foes/rat.png','rb').read()).hexdigest()[:6]
    J=lambda o:json.dumps(o,separators=(',',':')); n=0; T=[]
    for k in K: T.append(f'  {k}: [{n},{len(A[k])}],'); n+=len(A[k])
    one=lambda o:'{\n'+''.join(f'    {v}: {J(o[v])},\n' for v in VIEWS)+'  },'
    open(R+'js/rat-art.js','w').write('// Собрано tools/krysa/eskiz.py — руками не править. Крыса, ВРЕМЕННЫЙ рисунок для проверки механики: восемь сторон.\n// Поля — как в js/dead.js.\nFOES.rat.art = {\n'+f'  src: "assets/foes/rat.png?v={tag}",\n  views: {J(list(VIEWS))},\n'+'\n'.join(T)+f'\n  fall: .8,\n  stride: 46,\n  times: {J(TIMES)},\n  skull: {J({v:5 for v in VIEWS})},\n  turn: {J({v:1 for v in VIEWS})},\n  upright: 0,\n  track: {one(track)}\n  cut: {one(cut)}\n}};\n')
    print(n,'кадров на сторону, лист',sheet.shape[1],sheet.shape[0])
    if len(sys.argv)>1:
        pick=[0,2,6,8,10,12,15,18,20,22,24,26,28,31,33,34,38,41,45,49,50]; Z=3; O=Image.new('RGBA',(len(pick)*62,8*52),(44,50,66,255))
        for r,v in enumerate(VIEWS):
            for c,i in enumerate(pick):
                if i<n: a,b,w,h,dx,dy=cut[v][i]; O.alpha_composite(Image.fromarray(sheet[b:b+h,a:a+w]),(max(0,c*62+31+dx),max(0,r*52+38+dy)))
        O.resize((O.width*2,O.height*2),0).save(sys.argv[1])
main()
