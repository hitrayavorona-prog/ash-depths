# Удар мечом вправо: скелет по кадрам для PixelLab (animate-with-skeleton-v3). Тело рисуется без меча — меч ставится отдельно одним рисунком (strike_sw.py).
# Кадры: 0 стойка · 1-3 замах · 4 взмах · 5 КОНТАКТ · 6-7 провод · 8-10 возврат · 11 стойка
import sys,json,math,base64;sys.path.insert(0,'.')
import api,gait
from PIL import Image
R=gait.R;ik=gait.ik
# pel — таз вперёд, low — присед, lean — наклон корпуса вперёд, tw — поворот плеч (+ правое плечо вперёд), hand — кисть правой руки, ang — угол меча (0 вправо, + вверх),
# eb — куда смотрит локоть (+1 вниз-назад, -1 вверх-вперёд), step — ближняя стопа вперёд, lift — её подъём, heel — подъём пятки дальней ноги, lh — левая кисть (dx,dy)
POSE=[ # hr — кисть относительно правого плеча
 dict(n='стойка',   pel=0,   low=0,  lean=0,   tw=0,   hr=(2.7,18.0), ang=-27,eb=1, step=0,lift=0,  heel=0,  lh=(0,0)),
 dict(n='замах 1',  pel=-.5, low=.7, lean=-.6, tw=-1.4,hr=(-1.0,11.0),ang=15, eb=1, step=0,lift=0,  heel=0,  lh=(1,-1)),
 dict(n='замах 2',  pel=-1.0,low=1.4,lean=-1.2,tw=-2.6,hr=(-4.5,1.5), ang=78, eb=-1,step=0,lift=0,  heel=0,  lh=(3,-3)),
 dict(n='замах 3',  pel=-1.2,low=1.8,lean=-1.5,tw=-3.0,hr=(-3.5,-6.5),ang=118,eb=-1,step=0,lift=0,  heel=0,  lh=(4,-4)),
 dict(n='взмах',    pel=.8,  low=1.6,lean=1.4, tw=.8,  hr=(4.5,-9.5), ang=58, eb=1, step=3.5,lift=0,  heel=0.5, lh=(1,-2)),
 dict(n='КОНТАКТ',  pel=3.2, low=2.4,lean=3.8, tw=3.6, hr=(16.0,7.0), ang=-12,eb=1, step=5.5,lift=0,  heel=1.6,lh=(-4,2)),
 dict(n='провод 1', pel=3.6, low=2.9,lean=4.4, tw=4.2, hr=(11.0,14.0),ang=-44,eb=1, step=5.5,lift=0,  heel=1.8,lh=(-5,3)),
 dict(n='провод 2', pel=3.3, low=2.6,lean=4.0, tw=3.6, hr=(8.0,16.0), ang=-40,eb=1, step=5.5,lift=0,  heel=1.6,lh=(-4,3)),
 dict(n='возврат 1',pel=2.2, low=1.7,lean=2.6, tw=2.2, hr=(5.5,17.2), ang=-34,eb=1, step=4.5,lift=0,  heel=1.0,lh=(-2,2)),
 dict(n='возврат 2',pel=1.0, low=.8, lean=1.2, tw=1.0, hr=(4.0,17.8), ang=-30,eb=1, step=2.5,lift=0,  heel=0.4, lh=(-1,1)),
 dict(n='возврат 3',pel=.3,  low=.2, lean=.3,  tw=.3,  hr=(3.0,18.0), ang=-28,eb=1, step=0.5,lift=0,  heel=0,  lh=(0,0)),
 dict(n='стойка',   pel=0,   low=0,  lean=0,   tw=0,   hr=(2.7,18.0), ang=-27,eb=1, step=0,lift=0,  heel=0,  lh=(0,0)),
]
# сколько кадр держится на экране, мс (60 кадров в секунду): замах виден, взмах быстрый, после контакта короткая задержка
DUR=[0,50,50,67,33,67,50,50,50,50,50,0]
def ik2(a,b,l1,l2,s): # локоть: s=+1 — ниже и позади прямой плечо-кисть
    dx,dy=b[0]-a[0],b[1]-a[1];d=math.hypot(dx,dy);m=(l1+l2)*.99
    if d>m:d=m
    c=max(-1,min(1,(l1*l1+d*d-l2*l2)/(2*l1*d)));t=math.atan2(dy,dx)+s*math.acos(c);return (a[0]+l1*math.cos(t),a[1]+l1*math.sin(t))
def skel(p):
    P={};px,low,ln,tw=p['pel'],p['low'],p['lean'],p['tw']
    rh=(R['RIGHT HIP'][0]+px+tw*.25,R['RIGHT HIP'][1]+low);lh=(R['LEFT HIP'][0]+px-tw*.25,R['LEFT HIP'][1]+low)
    an=(R['RIGHT LEG'][0]+p['step'],R['RIGHT LEG'][1]-p['lift']);kn,an,_=ik(rh,an,10,9.6);P['RIGHT HIP'],P['RIGHT KNEE'],P['RIGHT LEG']=rh,kn,an
    an=(R['LEFT LEG'][0]-p['heel']*.4,R['LEFT LEG'][1]-p['heel']*.5);kn,an,_=ik(lh,an,9.6,9.2);P['LEFT HIP'],P['LEFT KNEE'],P['LEFT LEG']=lh,kn,an
    U=lambda k,dx=0,dy=0:P.__setitem__(k,(R[k][0]+px+ln+dx,R[k][1]+low+dy))
    U('NECK');U('RIGHT SHOULDER',tw,-abs(tw)*.1);U('LEFT SHOULDER',-tw*.8)
    for k in('NOSE','LEFT EYE','RIGHT EYE','LEFT EAR','RIGHT EAR'):U(k,ln*.25+tw*.15,-low*.15)
    S=P['RIGHT SHOULDER'];p['hand']=(S[0]+p['hr'][0],S[1]+p['hr'][1]);P['RIGHT ARM']=p['hand'];P['RIGHT ELBOW']=ik2(S,p['hand'],10.1,8.5,p['eb'])
    U('LEFT ARM',p['lh'][0]-tw*.5,p['lh'][1]);U('LEFT ELBOW',p['lh'][0]*.5-tw*.7,p['lh'][1]*.4)
    return P
F=[skel(p) for p in POSE]
def nosword(): # образец для PixelLab: стойка без меча, кулак остаётся
    im=Image.open('/home/user/ash-depths/docs/design/hero/blue/right/idle.png').convert('RGBA');p=im.load();K=(0,0,0,255)
    for x in range(49,96):
        for y in range(48,74):
            if x>=53 or (y>=55 and y-55>=(52-x)*2-1):p[x,y]=(0,0,0,0)
    for x in range(38,46): # навершие за кулаком
        for y in range(52,60):
            c=p[x,y]
            if c[3] and c[0]>c[2]+25:p[x,y]=(40,42,58,255)
    for x in range(40,53): # контур там, где срезан меч
        for y in range(48,74):
            if p[x,y][3] and p[x,y]!=K and any(p[x+a,y+b][3]==0 for a,b in((1,0),(0,1),(0,-1))):p[x,y]=K
    im.save('ref_e_ns.png');return im
def send(name,seed):
    b=lambda f:{"type":"base64","base64":base64.b64encode(open(f,'rb').read()).decode(),"format":"png"}
    kp=lambda P:[{"label":k,"x":round(min(1,max(0,v[0]/96)),4),"y":round(min(1,max(0,v[1]/96)),4),"z_index":int(round(R[k][2]))} for k,v in P.items()]
    ref=[{"label":k,"x":v[0]/96,"y":v[1]/96,"z_index":int(round(v[2]))} for k,v in R.items()]
    r=api.call('POST','/animate-with-skeleton-v3',{"description":"knight in worn pale steel plate armor, closed great helm, heavy dark slate blue wool cape hanging down close to the back, bare empty hands in steel gauntlets, clenched fists, no weapon","action":"heavy overhand strike with the right arm, feet stay on the ground, short sliding step","direction":"east","view":"low top-down","first_frame":b('ref_e_ns.png'),"first_frame_keypoints":ref,"keypoints":[kp(P) for P in F],"seed":seed})
    print(name,json.dumps(r)[:300]);json.dump(r,open('job_%s.json'%name,'w'))
if __name__=='__main__':
    nosword();gait.draw(F,'atk/skel.png')
    for s in sys.argv[1:]:send('at%s'%s,int(s))
