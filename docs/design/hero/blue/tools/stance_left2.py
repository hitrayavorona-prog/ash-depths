# Сторона ВЛЕВО, рабочий инструмент: оружие в ПРАВОЙ руке (она дальняя — слой оружия ПОД телом), щит в ЛЕВОЙ (ближняя — слой щита ПОВЕРХ тела). Зеркала готового героя нет:
# тела — отдельные кадры PixelLab влево (stance_new/w*, gibrid/src_w), оружие и щит — те же слои, что вправо. Порядок слоёв: оружие (+след) → тело → щит.
# Положение кулака по кадрам удара — зеркало таблицы правой стороны (тела влево заказаны теми же позами), поправки по кадрам — left2.json «pose». Режимы: board <png>, video <папка>, check.
import os,sys,math,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw
import shield3d as S3,stance_motion5 as R5
M=R5.M;R=M.R;C=M.C;K=M.K;SB=M.SB;GW='../../pixellab/gibrid/';KW=json.load(open(R+'skelet_west.json'));KO=json.load(open(GW+'skelet_w.json'));CF=json.load(open(R+'left2.json'));PV=tuple(CF['pv']);PVL=tuple(CF['pvl']);OF=(16,16) # тело на холсте 128x112 сдвинуто на OF: над головой есть место для замаха
BC={}
def body(src,i):
    if (src,i) not in BC:BC[src,i]=Image.open('%s%s/frame_%03d.png'%(R,src,i)).convert('RGBA')
    return BC[src,i]
def shield(c,yaw,roll,kind): # щит влево: тот же объёмный щит, отражён по своей оси — к зрителю лицевая сторона
    im=Image.new('RGBA',(128,112));p=im.load();cx=int(round(c[0]))
    for (x,y),col in S3.draw((cx,int(round(c[1]))),yaw,roll=roll,kind=kind).items():
        x=2*cx-x
        if 0<=x<128 and 0<=y<112:p[x,y]=col
    return im
def sword(h,ang,fs=1.): # оружие без кулака: кисть — часть тела, рукоять уходит под неё
    im=Image.new('RGBA',(128,112));R5.sword(im,h,ang,False,fs);return im
def breathe(b,ph,cape=0): # как вправо: 1 — плечи и голова на точку ниже, 2 — всё выше пояса на точку ниже; край плаща (он справа) отстаёт на точку
    o=b.copy()
    if ph:o.paste(b.crop((0,0,96,CF['chest' if ph==1 else 'belt'])),(0,1))
    if cape:
        q=o.copy()
        for y in range(CF['capey'][0],CF['capey'][1]):o.paste(q.crop((CF['capex'],y,96,y+1)),(CF['capex']+1,y))
    return o
def shpos(kp,s,off,dy=0):lw=kp['LEFT ARM'];return [lw[0]+s[0]+off[0],lw[1]+s[1]+off[1]+dy,s[2],s[3]]
def pose(sfx,i): # кулак и угол кадра удара: кулак — по кисти на кадре тела (таблица left2.json), угол — зеркало угла правой стороны
    return CF[sfx]['pose'][str(i)],180-C['S']['pose'][str(i)][1]
def trail(sfx,i,mode,sub): # след клинка: та же дуга, что вправо, по кулакам левой стороны
    tr=None;P={k:((pose(sfx,k)[0][0]+OF[0],pose(sfx,k)[0][1]+OF[1]),pose(sfx,k)[1]) for k in range(1,10)};im=Image.new('RGBA',(128,112))
    if i==4:c=CF['tr4'];tr=(4,(3,(c[0]+OF[0],c[1]+OF[1]),.3),False)
    if mode=='m' and str(i) in CF['trm'] and sub==0:j,c,s0=CF['trm'][str(i)];tr=(i,(j,(c[0]+OF[0],c[1]+OF[1]),s0),True)
    if tr and M.WPN=='a':
        o=(SB.OY,SB.POSE);SB.OY=0;SB.POSE=P;SB.trail(im,tr[0],{},tr[1],tr[2]);SB.OY,SB.POSE=o
    return im
def cell(key,kind): # → (слой оружия, тело, слой щита или None, опора)
    k=key[0];sfx='S' if kind else 'N';c=CF[sfx];E=Image.new('RGBA',(128,112))
    if M.WPN!='a':M.WLm.CTX[0]='new' if k!='run' else 'run';M.WLm.MIR[0]=-1
    if k=='st':
        ph,eq,cp=key[1],key[2],key[3];b=E.copy();b.alpha_composite(breathe(body(c['st'],0),ph,cp),OF);h=c['fist']
        return sword((h[0]+OF[0],h[1]+OF[1]+eq),c['ang']),b,shield(shpos(KW[c['st']+'/00'],CF['S']['sh'],OF,eq)[:2],CF['S']['sh'][2],CF['S']['sh'][3],kind) if kind else None,PV
    if k=='in':
        e=c['in'][key[1]];b=E.copy();b.alpha_composite(body(c['insrc'],key[1]),OF);s=e.get('sh') or CF['S']['sh'];kp=KW['%s/%02d'%(c['insrc'],key[1])]
        return sword((e['fist'][0]+OF[0],e['fist'][1]+OF[1]),e['ang']),b,shield(shpos(kp,s,OF)[:2],s[2],s[3],kind) if kind else None,(PV[0]+e['dx'],OF[1]+body(c['insrc'],key[1]).getbbox()[3] if key[1]==0 else PV[1]) # первый кадр входа: стопа ещё не опущена — опора по нижней точке кадра
    if k=='atk':
        i,mode,sub=key[1],key[2],key[3];h,a=pose(sfx,i);E_=C['S'].get('ease_'+mode,{}).get(str(i))
        if E_:a=180-E_[min(sub,len(E_)-1)]
        b=E.copy();b.alpha_composite(body(c['atk'],i-1),OF);u=trail(sfx,i,mode,sub);u.alpha_composite(sword((h[0]+OF[0],h[1]+OF[1]),a));s=(CF[sfx].get('atksh') or {}).get(str(i)) or CF['S']['sh'];kp=KW['%s/%02d'%(c['atk'],i-1)]
        return u,b,shield(shpos(kp,s,OF)[:2],s[2],s[3],kind) if kind else None,PV
    if k=='run':
        i=key[1];n='running-6-frames'
        if kind:kp=KW['%s/%02d'%(c['run'],i)];bb=body(c['run'],i);KK=[KW['%s/%02d'%(c['run'],j)] for j in range(6)]
        else:kp=KO['%s/%02d'%(n,i)];bb=Image.open('%ssrc_w/%s/%02d.png'%(GW,n,i)).convert('RGBA');KK=[KO['%s/%02d'%(n,j)] for j in range(6)]
        fa=lambda q:math.degrees(math.atan2(-(q['RIGHT ARM'][1]-q['RIGHT ELBOW'][1]),q['RIGHT ELBOW'][0]-q['RIGHT ARM'][0]));A=[fa(q) for q in KK];m=sum(A)/6;e,w=kp['RIGHT ELBOW'],kp['RIGHT ARM'];d=math.hypot(w[0]-e[0],w[1]-e[1]) or 1
        h=(w[0]+(w[0]-e[0])/d*2.5+16,w[1]+(w[1]-e[1])/d*2.5+16);ang=180-(205+.3*(((fa(kp)-m+180)%360)-180));b=E.copy();b.alpha_composite(bb,(16,16));s=CF['runsh']
        im=Image.new('RGBA',(128,112));st=R5.hold.ST[R5.hold.KIND];t=math.radians(ang);V=(R5.L*math.cos(t),-R5.L*math.sin(t)) # как в принятых кадрах бега влево (gibrid_build)
        if M.WPN=='a':
            p=im.load()
            for (x,y),col in R5.hold.sword(h,V,st).items():
                if 0<=x<128 and 0<=y<112:p[x,y]=col
        else:im=sword(h,ang)
        return im,b,shield(shpos(kp,s,(16,16))[:2],s[2],s[3],kind) if kind else None,PVL
def flat(key,kind):
    u,b,s,pv=cell(key,kind);im=u.copy();im.alpha_composite(b)
    if s:im.alpha_composite(s)
    return im,pv
ATK=[('atk',i,'h',0) for i in range(1,10)]
if __name__=='__main__':
    mode=sys.argv[1]
    if mode=='board':
        keys=[(('in',0),'вход 1'),(('in',1),'вход 2'),(('st',0,0,0),'стойка')]+[(k,'удар %d'%k[1]) for k in ATK]+[(('atk',i,'m',0),'промах %d'%i) for i in(5,6,7)];z=3;cw,ch=104,108
        rows=[('щит Ордена','order'),('без щита',None),('круглый щит','round')];W=Image.new('RGB',(12+len(keys)*(cw*z+6),40+len(rows)*(ch*z+26)+ch*z+30),(30,26,22));d=ImageDraw.Draw(W)
        d.text((12,8),'ВЛЕВО · %s: вход в стойку, стойка, удар (попадание), промах 5–7; нижний ряд — бег со щитом и без'%M.WN,font=M.F,fill=(240,192,96))
        def put(im,pv,x,y,lab):
            o=Image.new('RGBA',im.size);ImageDraw.Draw(o).ellipse((pv[0]-19,pv[1]-9,pv[0]+19,pv[1]+2),fill=(20,14,10,110));o.alpha_composite(im);cv=Image.new('RGBA',(cw,ch),K.BG+(255,));cv.alpha_composite(o,(64-pv[0],100-pv[1]));W.paste(cv.resize((cw*z,ch*z),0).convert('RGB'),(x,y+20));d.text((x,y),lab,font=M.f2,fill=(255,255,255))
        for j,(name,kind) in enumerate(rows):
            for i,(key,lab) in enumerate(keys):im,pv=flat(key,kind);put(im,pv,12+i*(cw*z+6),40+j*(ch*z+26),'%s · %s'%(name,lab) if i==0 else lab)
        y=40+len(rows)*(ch*z+26)
        for i in range(6):im,pv=flat(('run',i),'order');put(im,pv,12+i*(cw*z+6),y,'бег со щитом %d'%(i+1))
        for i in range(6):im,pv=flat(('run',i),None);put(im,pv,12+(i+6)*(cw*z+6),y,'бег без щита %d'%(i+1))
        W.save(sys.argv[2]);print(W.size)
    elif mode=='check': # без щита с нашим мечом бег влево = принятые кадры
        bad=0
        for i in range(6):
            im,pv=flat(('run',i),None);a=Image.open('%sout_w/running-6-frames/%02d.png'%(GW,i)).convert('RGBA');bad+=im.tobytes()!=a.tobytes()
        print('бег влево без щита: отличается от принятых кадров',bad,'из 6')
