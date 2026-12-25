# ЭСКИЗ, заход доводки (в игру не идёт), сторона ВПРАВО: новая стойка и новый удар. Отличия от stance_motion2: плащ на ударе спокойнее на ~35 % (SB.cape), щит виден в покое и на шаге,
# меч в возврате идёт плавно по тикам (тело то же, меняется только угол клинка), дыхание в две ступени + край плаща, проверка топора и второго меча (WPN=b|c).
# Длительности кадров удара — как в игре: 2,2,3,2,4,3,3,3,3 по 1/60 с, контакт через 150 мс.
import os,sys,math,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw,ImageFont
import hold,pose8draw as pd,shield3d as S3,stance_sketch4 as K,strike_build as SB
WPN=os.environ.get('WPN','a')
if WPN!='a':
    import weapon_layers as WLm;WLm.use(WPN);WLm.CTX[0]='new' # хват: общие настройки класса и предмета ('*'), без поправок старой стойки
R='../../pixellab/stance_new/';WL=os.environ.get('WL','/tmp/claude-0/s/447826742143/scratchpad/wl/%s/'%os.environ.get('WPN','a'));L=28.62
C=json.load(open(R+'var8.json'));PV=(67,89);TK=[2,2,3,2,4,3,3,3,3]
def sword(im,h,ang,trail=None,S0=None):
    p=im.load();t=math.radians(ang);V=(L*math.cos(t),-L*math.sin(t));st=hold.ST[hold.KIND];S={(x+20,y):c for (x,y),c in hold.sword((h[0]-20,h[1]),V,st).items()} # hold.sword рисует только до x=105: считаем со сдвигом
    if trail and WPN=='a':SB.trail(im,*trail[:1],S,trail[1],trail[2])
    for (x,y),c in S.items():
        if 0<=x<128 and 0<=y<112:p[x,y]=c
    F=pd.fist(h);kq=int(round((ang+27)/90))%4
    for _ in range(kq):F={(int(h[0])+(y-int(h[1])),int(h[1])-(x-int(h[0]))):c for (x,y),c in F.items()}
    for q,c in F.items():
        if 0<=q[0]<128 and 0<=q[1]<112:p[q]=c
    hold.leather(im,h,h,V,st,F)
def shield(im,e,dy=0,off=(16,8)):
    p=im.load()
    for q,col in S3.draw((e[0]+off[0],e[1]+off[1]+dy),e[2] if len(e)>2 else C['yaw'],roll=e[3] if len(e)>3 else C['roll']).items():
        if 0<=q[0]<128 and 0<=q[1]<112:p[q]=col
def body(src,i):return Image.open('%s%s/frame_%03d.png'%(R,src,i)).convert('RGBA')
def breathe(b,ph,cape=0): # ph: 0 вдох; 1 — плечи и голова на точку ниже (сжатие по линии груди); 2 — выдох: всё выше пояса на точку ниже. Стопы и ноги на месте
    o=b.copy()
    if ph:o.paste(b.crop((0,0,96,C['chest' if ph==1 else 'belt'])),(0,1))
    if cape: # край плаща отстаёт: нижняя половина плаща на точку назад
        q=o.copy()
        for y in range(C['capey'][0],C['capey'][1]):
            row=q.crop((0,y,C['capex']+1,y+1));o.paste(row,(-1,y))
    return o
def new_stance(sh,ph=0,d_eq=0,cape=0):
    c=C['S' if sh else 'N'];im=Image.new('RGBA',(128,112))
    if sh:shield(im,c['sh'],d_eq)
    im.alpha_composite(breathe(body(c['st'],0),ph,cape),(16,8));h=c['fist'];sword(im,(h[0]+16,h[1]+8+d_eq),c['ang']);return im,PV
def new_in(sh,i): # i=0,1 — два кадра входа в стойку (и выхода, в обратном порядке)
    c=C['S' if sh else 'N'];e=c['in'][i];im=Image.new('RGBA',(128,112))
    if sh:shield(im,e['sh'])
    im.alpha_composite(body(c['insrc'],i),(16,8));sword(im,(e['fist'][0]+16,e['fist'][1]+8),e['ang']);return im,(PV[0]-e['dx'],PV[1]-1)
CB={}
def atk_body(c,i):
    k=(c['atk'],i)
    if k not in CB:
        src=c if str(i) not in c.get('from_n',[]) else C['N'] # кадры контакта и проводки со щитом берём из серии «без щита»: левая рука там скрыта корпусом, а плащ один и тот же
        b=body(src['atk'],i-1)
        if str(i) in src.get('cape',{}):
            xb,kk,dr=src['cape'][str(i)];SB.XB={i:[tuple(q) for q in xb]};SB.CAPE={i:(kk,dr)};SB.cape(b,i)
        CB[k]=b
    return CB[k]
def new_atk(sh,i,mode,sub=0): # i=1..9; mode: 'h' попадание, 'm' промах; sub — тик внутри кадра (угол клинка идёт плавно)
    c=C['S' if sh else 'N'];P=c['pose'];im=Image.new('RGBA',(128,112))
    if sh:shield(im,c['atksh'][i-1])
    im.alpha_composite(atk_body(c,i),(16,8));h,a=P[str(i)];E=c.get('ease_'+mode,{}).get(str(i))
    if E:a=E[min(sub,len(E)-1)]
    SB.OY=8;SB.POSE={int(k):((v[0][0]+16,v[0][1]),v[1]) for k,v in P.items()};tr=None
    if i==4:tr=(4,(3,(C['tr4'][0]+16,C['tr4'][1]),.3),False)
    if mode=='m' and str(i) in C['trm'] and sub==0:j,cc,s0=C['trm'][str(i)];tr=(i,(j,(cc[0]+16,cc[1]),s0),True)
    sword(im,(h[0]+16,h[1]+8),a,tr);return im,PV
KPS=json.load(open('../../pixellab/gibrid/skelet.json'));HYN={'idle':'breathing-idle','st':'stance2-near','walk':'walking-7','run':'running-6-frames'}
def old(kind,i,sh=False):
    if kind=='atk':return Image.open(WL+'atk/'+i+'.png').convert('RGBA'),(48,94)
    a=Image.open('%shy/%s/%02d.png'%(WL,HYN[kind],i)).convert('RGBA')
    if sh: # щит в покое, на шаге и на бегу: на левом предплечье, изнанкой к зрителю, идёт за левой кистью (оценка скелета), но с меньшим размахом — щит тяжёлый
        ks=sorted(k for k in KPS if k.startswith(HYN[kind]+'/'));W=[KPS[k]['LEFT ARM'] for k in ks];mx=sorted(w[0] for w in W)[len(W)//2];my=sorted(w[1] for w in W)[len(W)//2];w=W[i%len(W)];e=C['carry'][kind]
        im=Image.new('RGBA',(128,112));shield(im,[round(mx+(w[0]-mx)*e['k']+e['off'][0]),round(my+(w[1]-my)*e['k']+e['off'][1]),e['yaw'],e['roll']],0,(16,16));im.alpha_composite(a);a=im
    return a,(63,95)
# ---------- сценарий: список (ключ кадра, тики, подпись, сдвиг по x) для «было» и «стало»
def ph(t):
    p=t%150;return 0 if p<60 else 1 if p<75 else 2 if p<135 else 1
def scenario(slow=False):
    T=[];add=lambda key,n,lab,dx=0:T.append((key,n,lab,dx))
    def stance(n,lab='боевая стойка: ожидание, дыхание'):
        for t in range(n):add(('st',ph(t),1 if ph(t-6)==2 else 0,1 if ph(t-14)==2 else 0),1,lab)
    def strike(mode,lab):
        nm=['замах 1','замах 2','замах 3','мах','КОНТАКТ' if mode=='h' else 'промах','после 1','после 2','возврат 1','возврат 2']
        for i,t in enumerate(TK):
            for sub in range(t+(3 if mode=='h' and i==4 else 0)):add(('atk',i+1,mode,min(sub,t-1)),1,'%s · кадр %d · %s'%(lab,i+1,nm[i]))
    if not slow:
        for t in range(30):add(('run',(t//5)%6),1,'бег',round(-95+t*2.5))
        for t in range(40):add(('walk',(t//10)%6),1,'ходьба',round(-20+t*.5))
        for t in range(48):add(('idle',(t//18)%4),1,'остановка, обычная стойка')
        add(('in',0),5,'переход в боевую стойку');add(('in',1),5,'переход в боевую стойку');stance(165)
    else:stance(24)
    strike('h','удар, попадание');stance(48,'возврат в боевую стойку');strike('m','удар, промах');stance(48,'возврат в боевую стойку')
    if not slow:
        add(('in',1),5,'выход из стойки');add(('in',0),5,'выход из стойки')
        for t in range(40):add(('idle',(t//18)%4),1,'обычная стойка')
        for t in range(40):add(('walk',(t//10)%6),1,'ходьба дальше',round(t*.5))
    return [(k,lab,dx) for k,n,lab,dx in T for _ in range(n)]
def cell(key,new,sh):
    k=key[0]
    if k=='idle':return old('idle',key[1],sh and new)
    if k=='walk':return old('walk',key[1],sh and new)
    if k=='run':return old('run',key[1],sh and new)
    if k=='ost':return old('st',key[1])
    if k=='oatk':return old('atk',key[1])
    if k=='st':return new_stance(sh,key[1],key[2],key[3] if len(key)>3 else 0)
    if k=='in':return new_in(sh,key[1])
    if k=='atk':return new_atk(sh,key[1],key[2],key[3] if len(key)>3 else 0)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20);f2=F.font_variant(size=15)
BGR=[None];CA={}
def panel(key,dx,new,sh,z=4,zr=3):
    ck=(key,dx,new,sh)
    if ck in CA:return CA[ck]
    im,pv=cell(key,new,sh);o=Image.new('RGBA',im.size);ImageDraw.Draw(o).ellipse((pv[0]-17,pv[1]-9,pv[0]+21,pv[1]+2),fill=(20,14,10,110));o.alpha_composite(im)
    cv=Image.new('RGBA',(124,96),K.BG+(255,));cv.alpha_composite(o,(38-pv[0],84-pv[1]));zo=cv.resize((124*z,96*z),0).convert('RGB')
    if BGR[0] is None:
        x0,y0,w,h=196,190,320,150;k=zr/1.93;BGR[0]=(Image.open(R+'room.jpg').convert('RGB').crop((x0,y0,x0+w,y0+h)).resize((round(w*k),round(h*k)),Image.BICUBIC).convert('RGBA'),x0,y0,k)
    bg,x0,y0,k=BGR[0];r=bg.copy();s=im.resize((im.width*zr,im.height*zr),0);r.alpha_composite(s,(round((304-x0)*k)+(dx-pv[0])*zr,round((314-y0)*k)-pv[1]*zr))
    r=r.convert('RGB').crop((0,0,124*z,r.height))
    CA[ck]=(zo,r);return CA[ck]
WN={'a':'наш меч','b':'топор','c':'меч 2'}[WPN]
COLS=(('без щита · '+WN,True,False),('со щитом · '+WN,True,True))
def frame(states,speed):
    P=[panel(k,dx,new,sh) for (k,lab,dx),(_,new,sh) in zip(states,COLS)];w,h=P[0][0].size;rh=P[0][1].height
    W=Image.new('RGB',(12+len(COLS)*(w+12),64+h+10+rh+12),(30,26,22));d=ImageDraw.Draw(W)
    d.text((12,6),'Новая стойка и удар вправо, доводка. Эскиз',font=F,fill=(240,192,96));d.text((12,34),'%s   ·   скорость: %s'%(states[0][1],speed),font=f2,fill=(255,255,255))
    for i,((zo,r),(t,_,_)) in enumerate(zip(P,COLS)):
        x=12+i*(w+12);W.paste(zo,(x,64));W.paste(r,(x,64+h+10));d.text((x+8,70),t,font=f2,fill=(255,255,255))
    return W
def pad(A,n):return A+[A[-1]]*(n-len(A))
if __name__=='__main__':
    mode=sys.argv[1]
    if mode=='board': # раскадровка: режим, сторона, номер кадра
        z=4;cw,ch=112*z,96*z;rows=[]
        for sh in(False,True):
            for m in('h','m'):rows.append(('%s, %s' % ('со щитом' if sh else 'без щита','попадание' if m=='h' else 'промах'),[(('run',1),'бег'),(('walk',1),'шаг'),(('idle',0),'покой'),(('in',0),'вход 1'),(('in',1),'вход 2'),(('st',0,0),'стойка')]+[(('atk',i,m,0),'удар %d'%i) for i in range(1,10)]+[(('st',0,0),'стойка')],sh))
        W=Image.new('RGB',(12+16*(cw+6),50+len(rows)*(ch+26)),(30,26,22));d=ImageDraw.Draw(W);d.text((12,8),'Раскадровка: новая боевая стойка и новый удар, сторона ВПРАВО, оружие: %s. Длительности кадров удара: 2,2,3,2,4,3,3,3,3 по 1/60 с; контакт — кадр 5'%WN,font=F,fill=(240,192,96))
        for j,(name,T,sh) in enumerate(rows):
            for i,(key,lab) in enumerate(T):
                im,pv=cell(key,True,sh);o=Image.new('RGBA',im.size);ImageDraw.Draw(o).ellipse((pv[0]-17,pv[1]-9,pv[0]+21,pv[1]+2),fill=(20,14,10,110));o.alpha_composite(im)
                cv=Image.new('RGBA',(112,96),K.BG+(255,));cv.alpha_composite(o,(38-pv[0],84-pv[1]));x,y=12+i*(cw+6),50+j*(ch+26);W.paste(cv.resize((cw,ch),0).convert('RGB'),(x,y+20));d.text((x,y),'%s · %s'%(name,lab) if i==0 else lab,font=f2,fill=(255,255,255))
        W.save(sys.argv[2]);print(W.size)
    else:
        out=sys.argv[2];os.makedirs(out,exist_ok=True);n=0;last=None
        for speed,slow,k in(('обычная',False,1),('в 4 раза медленнее',True,4)):
            A=[scenario(slow),scenario(slow)];m=len(A[0])
            for t in range(m):
                st=(A[0][t],A[1][t]);key=(st,speed)
                if key!=last:W=frame(st,speed);W.save('%s/%05d.png'%(out,n));src=n;last=key;n+=1;rep=k-1
                else:rep=k
                for _ in range(rep):os.link('%s/%05d.png'%(out,src),'%s/%05d.png'%(out,n));n+=1
        print(n,W.size)
