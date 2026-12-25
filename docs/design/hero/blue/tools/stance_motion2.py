# ЭСКИЗ «Было / Стало» (в игру не идёт), сторона ВПРАВО. Было: нынешние кадры игры (покой → боевая стойка → удар → шаг). Стало: новая стойка, удар, перерисованный из новой стойки
# (PixelLab по своему скелету: стопы стоят на месте все 9 кадров), вход в стойку и выход двумя кадрами, дыхание, щит с небольшим ходом левой руки. Длительности кадров удара — как в игре: 2,2,3,2,4,3,3,3,3 по 1/60 с, контакт через 150 мс.
import os,sys,math,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw,ImageFont
import hold,pose8draw as pd,shield3d as S3,stance_sketch4 as K,strike_build as SB
R='../../pixellab/stance_new/';WL=os.environ.get('WL','/tmp/claude-0/s/447826742143/scratchpad/wl/a/');L=28.62
C=json.load(open(R+'var6.json'));PV=(67,89);TK=[2,2,3,2,4,3,3,3,3]
def sword(im,h,ang,trail=None,S0=None):
    p=im.load();t=math.radians(ang);V=(L*math.cos(t),-L*math.sin(t));st=hold.ST[hold.KIND];S={(x+20,y):c for (x,y),c in hold.sword((h[0]-20,h[1]),V,st).items()} # hold.sword рисует только до x=105: считаем со сдвигом
    if trail:SB.trail(im,*trail[:1],S,trail[1],trail[2])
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
def breathe(b,d,yb): # выдох: всё выше пояса на точку ниже (строка пояса уходит), стопы и ноги на месте
    if not d:return b
    o=b.copy();o.paste(b.crop((0,0,96,yb)),(0,1));return o
def new_stance(sh,d_body=0,d_eq=0):
    c=C['S' if sh else 'N'];im=Image.new('RGBA',(128,112))
    if sh:shield(im,c['sh'],d_eq)
    im.alpha_composite(breathe(body(c['st'],0),d_body,C['belt']),(16,8));h=c['fist'];sword(im,(h[0]+16,h[1]+8+d_eq),c['ang']);return im,PV
def new_in(sh,i): # i=0,1 — два кадра входа в стойку (и выхода, в обратном порядке)
    c=C['S' if sh else 'N'];e=c['in'][i];im=Image.new('RGBA',(128,112))
    if sh:shield(im,e['sh'])
    im.alpha_composite(body(c['insrc'],i),(16,8));sword(im,(e['fist'][0]+16,e['fist'][1]+8),e['ang']);return im,(PV[0]-e['dx'],PV[1]-1)
def new_atk(sh,i,mode): # i=1..9; mode: '', 'h' попадание, 'm' промах
    c=C['S' if sh else 'N'];P=c['pose'];im=Image.new('RGBA',(128,112))
    if sh:shield(im,c['atksh'][i-1])
    im.alpha_composite(body(c['atk'],i-1),(16,8));h,a=P[str(i)];a=c.get('pose_'+mode,{}).get(str(i),a) if mode else a
    SB.OY=8;SB.POSE={int(k):((v[0][0]+16,v[0][1]),v[1]) for k,v in P.items()};tr=None
    if i==4:tr=(4,(3,(C['tr4'][0]+16,C['tr4'][1]),.3),False)
    if mode=='m' and str(i) in C['trm']:j,cc,s0=C['trm'][str(i)];tr=(i,(j,(cc[0]+16,cc[1]),s0),True)
    sword(im,(h[0]+16,h[1]+8),a,tr);return im,PV
def old(kind,i,sh=False):
    if kind=='atk':return Image.open(WL+'atk/'+i+'.png').convert('RGBA'),(48,94)
    a=Image.open('%shy/%s/%02d.png'%(WL,{'idle':'breathing-idle','st':'stance2-near','walk':'walking-7'}[kind],i)).convert('RGBA')
    if sh: # щит в покое и на шаге — черновая заглушка: на опущенной левой руке за корпусом, изнанкой к зрителю
        im=Image.new('RGBA',(128,112));shield(im,C['idlesh'],0,(0,0));im.alpha_composite(a);a=im
    return a,(63,95)
# ---------- сценарий: список (ключ кадра, тики, подпись, сдвиг по x) для «было» и «стало»
def exh(t):return 1 if (t%150)>=75 else 0
def scenario(new,slow=False):
    T=[];add=lambda key,n,lab,dx=0:T.append((key,n,lab,dx))
    def stance(n,lab='боевая стойка: ожидание, дыхание'):
        for t in range(n):
            add(('st',exh(t),exh(t-6)) if new else ('ost',(t//7)%8),1,lab)
    def strike(mode,lab):
        N=['01','02','03','04','05'+('m' if mode=='m' else ''),'06'+mode,'07'+mode,'08'+('h' if mode=='h' else ''),'09']
        nm=['замах 1','замах 2','замах 3','мах','КОНТАКТ' if mode=='h' else 'промах','после 1','после 2','возврат 1','возврат 2']
        for i,(n,t) in enumerate(zip(N,TK)):add(('atk',i+1,mode) if new else ('oatk',n),t+(3 if mode=='h' and i==4 else 0),'%s · кадр %d · %s'%(lab,i+1,nm[i]))
    if not slow:
        for t in range(72):add(('idle',(t//18)%4),1,'обычная стойка')
        if new:add(('in',0),5,'переход в боевую стойку');add(('in',1),5,'переход в боевую стойку')
        else:add(('ost',0),10,'переход в боевую стойку (сейчас — мгновенно)')
        stance(170)
    else:stance(30)
    strike('h','удар, попадание');stance(45,'возврат в боевую стойку');strike('m','удар, промах');stance(45,'возврат в боевую стойку')
    if not slow:
        for r in range(3):strike('h','три удара подряд, %d-й'%(r+1));stance(22,'три удара подряд')
        stance(40)
        if new:add(('in',1),5,'выход из стойки');add(('in',0),5,'выход из стойки')
        else:add(('idle',0),10,'выход из стойки (сейчас — мгновенно)')
        for t in range(36):add(('walk',(t//10)%6),1,'начало движения',round(t*.5))
    return [(k,lab,dx) for k,n,lab,dx in T for _ in range(n)]
def cell(key,new,sh):
    k=key[0]
    if k=='idle':return old('idle',key[1],sh and new)
    if k=='walk':return old('walk',key[1],sh and new)
    if k=='ost':return old('st',key[1])
    if k=='oatk':return old('atk',key[1])
    if k=='st':return new_stance(sh,key[1],key[2])
    if k=='in':return new_in(sh,key[1])
    if k=='atk':return new_atk(sh,key[1],key[2])
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20);f2=F.font_variant(size=15)
BGR=[None];CA={}
def panel(key,dx,new,sh,z=4,zr=3):
    ck=(key,dx,new,sh)
    if ck in CA:return CA[ck]
    im,pv=cell(key,new,sh);o=Image.new('RGBA',im.size);ImageDraw.Draw(o).ellipse((pv[0]-17,pv[1]-9,pv[0]+21,pv[1]+2),fill=(20,14,10,110));o.alpha_composite(im)
    cv=Image.new('RGBA',(124,96),K.BG+(255,));cv.alpha_composite(o,(38-pv[0]+dx,84-pv[1]));zo=cv.resize((124*z,96*z),0).convert('RGB')
    if BGR[0] is None:
        x0,y0,w,h=196,190,320,150;k=zr/1.93;BGR[0]=(Image.open(R+'room.jpg').convert('RGB').crop((x0,y0,x0+w,y0+h)).resize((round(w*k),round(h*k)),Image.BICUBIC).convert('RGBA'),x0,y0,k)
    bg,x0,y0,k=BGR[0];r=bg.copy();s=im.resize((im.width*zr,im.height*zr),0);r.alpha_composite(s,(round((304-x0)*k)+(dx-pv[0])*zr,round((314-y0)*k)-pv[1]*zr))
    r=r.convert('RGB').crop((0,0,124*z,r.height))
    CA[ck]=(zo,r);return CA[ck]
COLS=(('БЫЛО (сейчас в игре)',False,False),('СТАЛО — без щита',True,False),('СТАЛО — со щитом',True,True))
def frame(states,speed):
    P=[panel(k,dx,new,sh) for (k,lab,dx),(_,new,sh) in zip(states,COLS)];w,h=P[0][0].size;rh=P[0][1].height
    W=Image.new('RGB',(12+3*(w+12),64+h+10+rh+12),(30,26,22));d=ImageDraw.Draw(W)
    d.text((12,6),'Боевая стойка и удар вправо: БЫЛО / СТАЛО. Эскиз',font=F,fill=(240,192,96));d.text((12,34),'%s   ·   скорость: %s'%(states[1][1],speed),font=f2,fill=(255,255,255))
    for i,((zo,r),(t,_,_)) in enumerate(zip(P,COLS)):
        x=12+i*(w+12);W.paste(zo,(x,64));W.paste(r,(x,64+h+10));d.text((x+8,70),t,font=f2,fill=(255,255,255))
    return W
def pad(A,n):return A+[A[-1]]*(n-len(A))
if __name__=='__main__':
    mode=sys.argv[1]
    if mode=='board': # раскадровка: режим, сторона, номер кадра
        z=4;cw,ch=112*z,96*z;rows=[]
        for sh in(False,True):
            for m in('h','m'):rows.append(('%s, %s' % ('со щитом' if sh else 'без щита','попадание' if m=='h' else 'промах'),[(('in',0),'вход 1'),(('in',1),'вход 2'),(('st',0,0),'стойка')]+[(('atk',i,m),'удар %d'%i) for i in range(1,10)]+[(('st',0,0),'стойка')],sh))
        W=Image.new('RGB',(12+13*(cw+6),50+len(rows)*(ch+26)),(30,26,22));d=ImageDraw.Draw(W);d.text((12,8),'Раскадровка: НОВАЯ боевая стойка и НОВЫЙ удар мечом (перерисован из новой стойки), сторона ВПРАВО. Длительности кадров удара: 2,2,3,2,4,3,3,3,3 по 1/60 с; контакт — кадр 5',font=F,fill=(240,192,96))
        for j,(name,T,sh) in enumerate(rows):
            for i,(key,lab) in enumerate(T):
                im,pv=cell(key,True,sh);o=Image.new('RGBA',im.size);ImageDraw.Draw(o).ellipse((pv[0]-17,pv[1]-9,pv[0]+21,pv[1]+2),fill=(20,14,10,110));o.alpha_composite(im)
                cv=Image.new('RGBA',(112,96),K.BG+(255,));cv.alpha_composite(o,(38-pv[0],84-pv[1]));x,y=12+i*(cw+6),50+j*(ch+26);W.paste(cv.resize((cw,ch),0).convert('RGB'),(x,y+20));d.text((x,y),'%s · %s'%(name,lab) if i==0 else lab,font=f2,fill=(255,255,255))
        W.save(sys.argv[2]);print(W.size)
    else:
        out=sys.argv[2];os.makedirs(out,exist_ok=True);n=0;last=None
        for speed,slow,k in(('обычная',False,1),('в 4 раза медленнее',True,4)):
            A=[scenario(False,slow),scenario(True,slow),scenario(True,slow)];m=max(map(len,A));A=[pad(a,m) for a in A]
            for t in range(m):
                st=(A[0][t],A[1][t],A[2][t]);key=(st,speed)
                if key!=last:W=frame(st,speed);W.save('%s/%05d.png'%(out,n));src=n;last=key;n+=1;rep=k-1
                else:rep=k
                for _ in range(rep):os.link('%s/%05d.png'%(out,src),'%s/%05d.png'%(out,n));n+=1
        print(n,W.size)
