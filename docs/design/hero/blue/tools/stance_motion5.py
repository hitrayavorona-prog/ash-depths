# ЭСКИЗ (в игру не идёт), сторона ВПРАВО: щит как съёмный слой во всех состояниях + отдельное движение левой руки под щит (бег и шаг) + плавная смена положения меча и щита между состояниями.
# Три столбца: без щита / щит Ордена / круглый деревянный щит. Тело без щита — прежние утверждённые кадры шага, бега и покоя; со щитом — кадры runS / walkS (рука согнута, щит у корпуса).
# Меч и щит — отдельные слои: кулак и угол берутся из оценки скелета (как в gibrid_build), щит — по левой кисти. При смене состояния слои за TB тиков доходят до нового положения (тело меняется сразу — управление без задержки).
import os,sys,math,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw,ImageFont
import hold,pose8draw as pd,shield3d as S3,stance_motion4 as M
R=M.R;C=M.C;K=M.K;G='../../pixellab/gibrid/src/';KP=M.KPS;KS=json.load(open(R+'skelet_shield.json'));CF=json.load(open(R+'run9.json'));TB=CF['blend'];L=M.L
SK=['order']
WLEN={'a':33,'b':34,'c':33} # длина оружия от кулака до конца, точки; новое оружие добавляет сюда свою длину
def shield(im,e,dy=0,off=(16,8)):
    p=im.load()
    for q,col in S3.draw((e[0]+off[0],e[1]+off[1]+dy),e[2] if len(e)>2 else C['yaw'],roll=e[3] if len(e)>3 else C['roll'],kind=SK[0]).items():
        if 0<=q[0]<128 and 0<=q[1]<112:p[q]=col
M.shield=shield
LOCO={'idle':(G+'breathing-idle',KP,'breathing-idle',4),'walk':(G+'walking-7',KP,'walking-7',6),'run':(G+'running-6-frames',KP,'running-6-frames',6),'walkS':(R+'walkS',KS,'walkS',6),'runS':(R+'runS',KS,'runS',6)}
RULE={'idle':(-24,0),'walk':(-24,.35),'run':(205,.3),'walkS':(-24,.35),'runS':(205,.3)};LEN={'walk':30,'run':76};PVL=(63,95)
def fa(kp):e,w=kp['RIGHT ELBOW'],kp['RIGHT ARM'];return math.degrees(math.atan2(-(w[1]-e[1]),w[0]-e[0])),e,w
BC={}
def loco(kind,i,sh):
    d,KK,n,N=LOCO[kind];ks=['%s/%02d'%(n,j) for j in range(N)];A=[fa(KK[k])[0] for k in ks];m=sum(A)/N;a,e,w=fa(KK[ks[i]]);q=math.hypot(w[0]-e[0],w[1]-e[1]) or 1
    h=(w[0]+(w[0]-e[0])/q*2.5+16,w[1]+(w[1]-e[1])/q*2.5+16);b,k=RULE[kind];ang=b+k*(((a-m+180)%360)-180);s=None
    if sh:
        W=[KK[x]['LEFT ARM'] for x in ks];mx=sorted(v[0] for v in W)[N//2];my=sorted(v[1] for v in W)[N//2];v=W[i];c=(CF if kind in CF['carry'] else C)['carry'][kind]
        s=[mx+(v[0]-mx)*c['k']+c['off'][0]+16,my+(v[1]-my)*c['k']+c['off'][1]+16,c['yaw'],c['roll']]
    if (kind,i) not in BC:BC[kind,i]=Image.open('%s/%02d.png'%(d,i)).convert('RGBA')
    return dict(body=BC[kind,i],f=h,a=ang,sh=s)
def sword(im,h,ang,fist=True,fs=1.):
    p=im.load();t=math.radians(ang);V=(L*fs*math.cos(t),-L*fs*math.sin(t));st=hold.ST[hold.KIND]
    for (x,y),c in hold.sword((h[0]-20,h[1]),V,st).items():
        if 0<=x+20<128 and 0<=y<112:p[x+20,y]=c
    if not fist:return
    F=pd.fist(h);kq=int(round((ang+27)/90))%4
    for _ in range(kq):F={(int(h[0])+(y-int(h[1])),int(h[1])-(x-int(h[0]))):c for (x,y),c in F.items()}
    for q,c in F.items():
        if 0<=q[0]<128 and 0<=q[1]<112:p[q]=c
    hold.leather(im,h,h,V,st,F)
def mix(a,b,u):
    if a is None or b is None:return b
    d=((b['a']-a['a']+180)%360)-180;o=dict(f=b['f'],a=a['a']+d*u,sh=b['sh']);o['fs']=1-.42*math.sin(math.pi*u)*max(0,-math.sin(math.radians(o['a']))) # в середине доворота клинок смотрит на зрителя — он короче (камера сверху), остриё не уходит под пол # кулак — всегда на кисти текущего кадра тела (иначе рисованный кулак отрывается от руки); плавно идёт только угол клинка
    if a['sh'] and b['sh']:o['sh']=[a['sh'][j]+(b['sh'][j]-a['sh'][j])*u for j in range(4)]
    return o
class Col: # один столбец: помнит, где сейчас меч и щит, и ведёт их к новому положению
    def __init__(s,shk):s.shk=shk;s.kind=None;s.cur=None;s.frm=None;s.t=99
    def render(s,key):
        SK[0]=s.shk or 'order';k=key[0];sh=bool(s.shk)
        if k in('idle','walk','run'):
            kind=k+('S' if sh and k!='idle' else '')
            if M.WPN!='a':M.WLm.CTX[0]=k
            sp=loco(kind,key[1],sh);tg=dict(f=sp['f'],a=sp['a'],sh=sp['sh'])
            if kind!=s.kind:s.frm=s.cur;s.t=0;s.kind=kind
            s.t+=1;u=min(1,s.t/TB);u=u*u*(3-2*u);c=mix(s.frm,tg,u) if u<1 else tg;s.cur=c;im=Image.new('RGBA',(128,112))
            if u<1 and s.frm: # оружие любой длины: во время доворота остриё не опускается ниже линии стоп — клинок укорачивается ровно настолько (WLEN — длина оружия от кулака)
                sn=-math.sin(math.radians(c['a']))
                if sn>0:c['fs']=min(c.get('fs',1.),max(.35,(PVL[1]-2-c['f'][1])/(WLEN.get(M.WPN,33)*sn)))
            if c['sh']:shield(im,[int(round(c['sh'][0])),int(round(c['sh'][1])),c['sh'][2],c['sh'][3]],0,(0,0))
            h=(c['f'][0],c['f'][1])
            im.alpha_composite(sp['body'],(16,16));sword(im,h,c['a'],True,c.get('fs',1.)) # меч вправо всегда поверх тела — как в принятых кадрах
            return im,PVL
        if M.WPN!='a':M.WLm.CTX[0]='new'
        im,pv=M.cell(key,True,sh);s.kind=k;s.cur=None
        if k=='in' and key[1]==0: # из первого кадра выхода слои доводятся до покоя
            c=C['S' if sh else 'N'];e=c['in'][0];dx,dy=PVL[0]-pv[0],PVL[1]-pv[1];s.cur=dict(f=(e['fist'][0]+16+dx,e['fist'][1]+8+dy),a=e['ang'],sh=[e['sh'][0]+16+dx,e['sh'][1]+8+dy,e['sh'][2],e['sh'][3]] if sh else None)
        return im,pv
def spread(kind):
    d,KK,n,N=LOCO[kind];v=[KK['%s/%02d'%(n,j)]['RIGHT LEG'][0]-KK['%s/%02d'%(n,j)]['LEFT LEG'][0] for j in range(N)];m=max(abs(x) for x in v) or 1;return [x/m for x in v]
def match(a,i,b): # кадр нового движения с той же расстановкой ног (чтобы ноги не прыгали при смене бега и шага)
    A,B=spread(a),spread(b);tr=lambda S,j:S[(j+1)%len(S)]-S[j];return min(range(len(B)),key=lambda j:abs(B[j]-A[i])+(.3 if tr(A,i)*tr(B,j)<0 else 0))
V_RUN=2.4*47/60;V_WALK=.5 # бег — скорость 2,4 клетки в секунду (клетка = 47 точек героя); шаг — как в прошлых показах
def scenario(shk,slow=None):
    T=[];st={'k':None,'ph':0.,'i':0};sfx='S' if shk else ''
    def move(k,n,lab):
        v=V_RUN if k=='run' else V_WALK;N=6
        if st['k'] in('run','walk') and st['k']!=k:st['ph']=(match(st['k']+sfx,st['i'],k+sfx)+.05)/N
        elif st['k']!=k:st['ph']=.05
        st['k']=k
        for _ in range(n):st['i']=int(st['ph']*N)%N;T.append(((k,st['i']),lab,v));st['ph']=(st['ph']+v/LEN[k])%1
    def idle(n,lab='остановка, обычная стойка'):
        st['k']='idle'
        for t in range(n):T.append((('idle',(t//18)%4),lab,0))
    def stance(n,lab='боевая стойка'):
        st['k']='st'
        for t in range(n):T.append((('st',M.ph(t),1 if M.ph(t-6)==2 else 0,1 if M.ph(t-14)==2 else 0),lab,0))
    def strike(mode,lab):
        for i,t in enumerate(M.TK):
            for sub in range(t+(3 if mode=='h' and i==4 else 0)):T.append((('atk',i+1,mode,min(sub,t-1)),lab,0))
    def io(a,b,lab):
        st['k']='in'
        for j in(a,b):T.extend([(('in',j),lab,0)]*5)
    if slow=='rw':move('run',24,'бег');move('walk',36,'бег → ходьба');return T
    if slow=='rs':move('run',24,'бег');idle(30,'бег → остановка');return T
    if slow=='wr':move('walk',24,'ходьба');move('run',30,'ходьба → бег');return T
    move('run',210,'бег, скорость 2,4');move('walk',60,'бег → ходьба');move('run',90,'ходьба → бег');idle(50,'бег → остановка');move('run',80,'бег');move('walk',50,'бег → ходьба');idle(36,'ходьба → остановка')
    io(0,1,'переход в боевую стойку');stance(70);strike('h','удар, попадание');stance(40);strike('m','удар, промах');stance(40);io(1,0,'выход из стойки');idle(30,'обычная стойка');move('walk',40,'ходьба');move('run',90,'ходьба → бег')
    return T
F=M.F;f2=M.f2;COLS=(('без щита',None),('щит Ордена','order'),('круглый деревянный щит','round'));CW=112;Z=4;ZR=3
STRIP=[None]
def strip():
    if STRIP[0] is None:
        k=ZR/1.93;a=Image.open(R+'room.jpg').convert('RGB').crop((150,190,860,340));a=a.resize((round(a.width*k),round(a.height*k)),Image.BICUBIC);b=Image.new('RGB',(a.width*2,a.height));b.paste(a,(0,0));b.paste(a.transpose(Image.FLIP_LEFT_RIGHT),(a.width,0));STRIP[0]=(b,k)
    return STRIP[0]
DUMMY=425 # x манекена на снимке комнаты
def panels(im,pv,dist):
    o=Image.new('RGBA',im.size);ImageDraw.Draw(o).ellipse((pv[0]-17,pv[1]-9,pv[0]+21,pv[1]+2),fill=(20,14,10,110));o.alpha_composite(im)
    cv=Image.new('RGBA',(CW,96),K.BG+(255,));d=ImageDraw.Draw(cv)
    for x in range(-47,CW+47,47): # метки пола: клетка = 47 точек
        xx=x-int(dist)%47+20;d.rectangle((xx,88,xx+2,88),fill=(60,46,34,255))
    cv.alpha_composite(o,(44-pv[0],84-pv[1]));zo=cv.resize((CW*Z,96*Z),0).convert('RGB')
    b,k=strip();w=CW*Z;x0=int(round(dist*ZR))%b.width;r=Image.new('RGB',(w,b.height))
    for j in(0,1):r.paste(b,(-x0+j*b.width,0))
    r=r.convert('RGBA');s=im.resize((im.width*ZR,im.height*ZR),0);r.alpha_composite(s,(150-pv[0]*ZR,round((314-190)*k)-pv[1]*ZR));return zo,r.convert('RGB')
def frame(cells,lab,speed,dist):
    P=[panels(im,pv,dist) for im,pv in cells];w,h=P[0][0].size;rh=P[0][1].height
    W=Image.new('RGB',(12+len(COLS)*(w+12),64+h+10+rh+12),(30,26,22));d=ImageDraw.Draw(W)
    d.text((12,6),'Щит как съёмный слой, сторона ВПРАВО. Эскиз',font=F,fill=(240,192,96));d.text((12,34),'%s   ·   скорость показа: %s'%(lab,speed),font=f2,fill=(255,255,255))
    for i,((zo,r),(t,_)) in enumerate(zip(P,COLS)):
        x=12+i*(w+12);W.paste(zo,(x,64));W.paste(r,(x,64+h+10));d.text((x+8,70),t,font=f2,fill=(255,255,255))
    return W
if __name__=='__main__':
    mode=sys.argv[1]
    def cellimg(col,key,w=84,h=92,ax=36):
        im,pv=col.render(key);o=Image.new('RGBA',im.size);ImageDraw.Draw(o).ellipse((pv[0]-17,pv[1]-9,pv[0]+21,pv[1]+2),fill=(20,14,10,110));o.alpha_composite(im);cv=Image.new('RGBA',(w,h),K.BG+(255,));cv.alpha_composite(o,(ax-pv[0],84-pv[1]));return cv
    if mode=='trans': # увеличенная раскадровка переходов: каждый тик (1/60 с), три состояния щита
        z=4;cw,ch=84*z,92*z;TR=(('rw','бег → ходьба'),('rs','бег → остановка'),('wr','ходьба → бег'));N=11
        W=Image.new('RGB',(12+N*(cw+6),50+9*(ch+26)),(30,26,22));d=ImageDraw.Draw(W);d.text((12,8),'Переходы по тикам (1/60 с), сторона ВПРАВО: последний кадр прежнего движения и первые 10 тиков нового. Кулак — всегда на кисти тела, плавно идёт только угол клинка',font=F,fill=(240,192,96))
        for a,(tr,name) in enumerate(TR):
            for j,(cn,shk) in enumerate(COLS):
                A=scenario(shk,tr);c=Col(shk)
                for t in range(22):c.render(A[t][0])
                for i in range(N):
                    t=23+i;x,y=12+i*(cw+6),50+(a*3+j)*(ch+26);W.paste((cellimg(c,A[t][0])).resize((cw,ch),0).convert('RGB'),(x,y+20));d.text((x,y),('%s · %s · '%(name,cn) if i==0 else '')+('до' if i==0 else 'тик %d'%i),font=f2,fill=(255,255,255))
        W.save(sys.argv[2]);print(W.size)
    elif mode=='combo': # одна полоса на оружие: три состояния щита × покой, шаг, бег, стойка, замах, контакт
        keys=[(('idle',0),'покой'),(('walk',1),'шаг'),(('run',1),'бег'),(('run',4),'бег'),(('st',0,0,0),'стойка'),(('atk',3,'h',0),'замах'),(('atk',5,'h',0),'контакт'),(('atk',7,'h',0),'после')];z=3;cw,ch=112*z,96*z
        W=Image.new('RGB',(12+len(keys)*(cw+6),3*(ch+24)),(30,26,22));d=ImageDraw.Draw(W)
        for j,(cn,shk) in enumerate(COLS):
            for i,(key,lab) in enumerate(keys):
                x,y=12+i*(cw+6),j*(ch+24);W.paste(cellimg(Col(shk),key,112,96,38).resize((cw,ch),0).convert('RGB'),(x,y+20));d.text((x,y),'%s · %s · %s'%(M.WN,cn,lab) if i==0 else lab,font=f2,fill=(255,255,255))
        W.save(sys.argv[2]);print(W.size)
    elif mode=='check': # проверка устройства по коду: какие кадры тела читает каждый вариант щита
        import PIL.Image as PI;LOG=[];_o=PI.open
        def op(f,*a,**k):
            if str(f).endswith('.png'):LOG.append(os.path.relpath(str(f)))
            return _o(f,*a,**k)
        PI.open=op;Image.open=op;M.Image.open=op;keys=[('idle',0),('walk',2),('run',3),('in',0),('st',0,0,0),('atk',5,'h',0)];S3.KINDS['test3']=dict(r=7.0,thick=1.4,bulge=1.0,hold=(0,2));U={}
        for shk in(None,'order','round','test3'):
            BC.clear();M.CB.clear();LOG.clear()
            for k in keys:Col(shk).render(k)
            U[shk]=sorted(set(LOG))
        print('тело без щита:',U[None]);print('тело со щитом:',U['order']);print('Орден = круглый:',U['order']==U['round'],'· третий щит (одна строка описания) читает те же кадры:',U['order']==U['test3'],'· без щита — другие кадры шага и бега:',U[None]!=U['order'])
        z=4;W=Image.new('RGB',(len(keys)*112*z,96*z),(30,26,22))
        for i,k in enumerate(keys):W.paste(cellimg(Col('test3'),k,112,96,38).resize((112*z,96*z),0).convert('RGB'),(i*112*z,0))
        W.save(sys.argv[2])
    elif mode=='board':
        keys=[(('idle',0),'покой')]+[(('walk',i),'шаг %d'%(i+1)) for i in range(6)]+[(('run',i),'бег %d'%(i+1)) for i in range(6)];z=4;cw,ch=84*z,92*z
        W=Image.new('RGB',(12+len(keys)*(cw+6),50+3*(ch+26)),(30,26,22));d=ImageDraw.Draw(W);d.text((12,8),'Раскадровка: покой, шаг и бег, сторона ВПРАВО. Без щита — прежние кадры; со щитом — отдельное движение левой руки, щит — съёмный слой',font=F,fill=(240,192,96))
        for j,(name,shk) in enumerate(COLS):
            for i,(key,lab) in enumerate(keys):
                c=Col(shk);im,pv=c.render(key);o=Image.new('RGBA',im.size);ImageDraw.Draw(o).ellipse((pv[0]-17,pv[1]-9,pv[0]+21,pv[1]+2),fill=(20,14,10,110));o.alpha_composite(im)
                cv=Image.new('RGBA',(84,92),K.BG+(255,));cv.alpha_composite(o,(36-pv[0],84-pv[1]));x,y=12+i*(cw+6),50+j*(ch+26);W.paste(cv.resize((cw,ch),0).convert('RGB'),(x,y+20));d.text((x,y),'%s · %s'%(name,lab) if i==0 else lab,font=f2,fill=(255,255,255))
        W.save(sys.argv[2]);print(W.size)
    else:
        out=sys.argv[2];os.makedirs(out,exist_ok=True);n=0
        for speed,slow,k in(('обычная',None,1),('в 4 раза медленнее','rw',4),('в 4 раза медленнее','wr',4),('в 4 раза медленнее','rs',4)):
            A=[scenario(shk,slow) for _,shk in COLS];cols=[Col(shk) for _,shk in COLS];dist=0.
            if slow is None: # комната прокручена так, чтобы к остановке перед стойкой манекен стоял перед героем
                tot=sum(v for _,_,v in A[0][:A[0].index(next(x for x in A[0] if x[0][0]=='in'))]);k0=strip()[1];dist=((DUMMY-150)*k0/ZR-(150/ZR+33))-tot
            for t in range(len(A[0])):
                W=frame([c.render(a[t][0]) for c,a in zip(cols,A)],A[0][t][1],speed,dist);W.save('%s/%05d.png'%(out,n));src=n;n+=1;dist+=A[0][t][2]
                for _ in range(k-1):os.link('%s/%05d.png'%(out,src),'%s/%05d.png'%(out,n));n+=1
        print(n,W.size)
