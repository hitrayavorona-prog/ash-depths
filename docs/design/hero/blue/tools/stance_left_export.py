# Перенос стороны ВЛЕВО (стойка, вход и выход, удар, бег; оружие и щит — съёмные слои) в игру, для комнаты пробы боя.
# Шаг 1 (на каждое оружие): WPN=a|b|c python3 stance_left_export.py layers <папка>   Шаг 2: python3 stance_left_export.py js <папка>  → src/js/17k6-stance-left.js
# Порядок слоёв влево: оружие (+след клинка) → тело → щит. Оружие в ПРАВОЙ руке (дальняя, за телом), щит в ЛЕВОЙ (ближняя, поверх тела). Слои берутся прямо из stance_left2.cell — зеркала героя нет.
import os,sys,json,hashlib,base64,io,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageChops
CW,CH,PX,PY=176,152,88,124
def keys(M): # те же ключи и тот же счёт тиков, что у правой стороны (stance_export.keys)
    K=[('run',i) for i in range(6)]+[('in',0),('in',1)]
    st=[('st',M.ph(t),1 if M.ph(t-6)==2 else 0,1 if M.ph(t-14)==2 else 0) for t in range(150)];K+=list(dict.fromkeys(st))
    for m in 'hm':
        for i,t in enumerate(M.TK):K+=[('atk',i+1,m,s) for s in range(t)]
    return K,st
def kn(k):return '_'.join(str(x) for x in k)
def b64(im):
    q=im.quantize(255,method=Image.FASTOCTREE,dither=0) if len(im.getcolors(100000) or [])>255 else im
    if ImageChops.difference(q.convert('RGBA').convert('RGBa'),im.convert('RGBa')).getbbox():q=im
    b=io.BytesIO();q.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
if sys.argv[1]=='layers':
    import stance_left2 as L2;M=L2.M;out=sys.argv[2]+'/'+M.WPN;os.makedirs(out,exist_ok=True);K,st=keys(M)
    def put(im,pv):c=Image.new('RGBA',(CW,CH));c.alpha_composite(im,(PX-int(pv[0]),PY-int(pv[1])));return c
    for key in K:
        n=kn(key);u,b,s,pv=L2.cell(key,None);put(u,pv).save('%s/wn_%s.png'%(out,n));put(b,pv).save('%s/bn_%s.png'%(out,n))
        u,b,s,pv=L2.cell(key,'order');put(u,pv).save('%s/ws_%s.png'%(out,n));put(b,pv).save('%s/bs_%s.png'%(out,n));put(s,pv).save('%s/so_%s.png'%(out,n))
        u2,b2,s2,pv2=L2.cell(key,'round');assert u2.tobytes()==u.tobytes() and b2.tobytes()==b.tobytes() and pv2==pv,key;put(s2,pv).save('%s/sr_%s.png'%(out,n))
    if M.WPN!='a': # оружие к прежнему герою 1.2 влево (покой и шаг): один спрайт на месте меча слоя 1.1 (кулак и наклон сняты с него: left2.json «carry»), рисуется ЗА телом
        M.WLm.CTX[0]='carry';M.WLm.MIR[0]=-1;im=Image.new('RGBA',(77,71));p=im.load();cr=L2.CF['carry']
        for (x,y),c in L2.R5.hold.sword(tuple(cr['fist']),tuple(cr['v']),L2.R5.hold.ST[L2.R5.hold.KIND]).items():
            if 0<=x<77 and 0<=y<71:p[x,y]=c
        im.save('%s/carry.png'%out)
    print(M.WPN,len(K),'ключей')
else:
    import stance_motion4 as M;src=sys.argv[2];K,st=keys(M);L=[('a','bn'),('a','bs'),('a','so'),('a','sr')]+[(w,v) for w in 'abc' for v in('wn','ws')]
    I={(w,v,kn(k)):Image.open('%s/%s/%s_%s.png'%(src,w,v,kn(k))).convert('RGBA') for w,v in L for k in K}
    for w in 'bc':
        for v in('bn','bs','so','sr'):
            for k in K:assert Image.open('%s/%s/%s_%s.png'%(src,w,v,kn(k))).convert('RGBA').tobytes()==I['a',v,kn(k)].tobytes(),(w,v,k)
    semi=sum(1 for im in I.values() for a in im.getchannel(3).getdata() if 0<a<255);print('полупрозрачных точек в слоях:',semi)
    fr={};idx={}
    for k in K:
        h=hashlib.md5(b''.join(I[w,v,kn(k)].tobytes() for w,v in L)).hexdigest()
        if h not in fr:fr[h]=(len(fr),k)
        idx[k]=fr[h][0]
    F=[k for _,k in sorted(fr.values())];bb=None
    for im in I.values():
        b=im.getbbox()
        if b:bb=b if bb is None else (min(bb[0],b[0]),min(bb[1],b[1]),max(bb[2],b[2]),max(bb[3],b[3]))
    cw,ch=bb[2]-bb[0],bb[3]-bb[1];COLS=10;rows=-(-len(F)//COLS)
    def sheet(w,v):
        S=Image.new('RGBA',(cw*COLS,ch*rows))
        for i,k in enumerate(F):S.paste(I[w,v,kn(k)].crop(bb),(i%COLS*cw,i//COLS*ch))
        return b64(S)
    rle=[]
    for k in st:
        if rle and rle[-1][0]==idx[k]:rle[-1][1]+=1
        else:rle.append([idx[k],1])
    D={'cw':cw,'ch':ch,'px':PX-bb[0],'py':PY-bb[1],'cols':COLS,'n':len(F),'rows':{'run':[idx['run',0],6]},'in':[idx['in',0],idx['in',1]],'st':rle,
       'atk':{m:[[idx['atk',i+1,m,s] for s in range(t)] for i,t in enumerate(M.TK)] for m in 'hm'}}
    assert [idx['run',i] for i in range(6)]==list(range(D['rows']['run'][0],D['rows']['run'][0]+6))
    # прежний герой 1.2 влево: покой и шаг — его кадры; щит к ним — один спрайт на щит, рисуется ПОВЕРХ тела (левая рука ближе к зрителю), качается вместе с головой
    import shield3d as S3;HS=open('/home/user/ash-depths/src/js/17k0-looks.js').read();CF=json.load(open(M.R+'left2.json'));A=CF['ash']
    def hero(k):m=re.search(r"\b%s:\{[^}]*?src:'data:image/png;base64,([^']+)'"%k,HS);return Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGBA')
    SP={k:{(-x,y+A['dy'].get(k,0)):c for (x,y),c in S3.draw((0,0),A['yaw'],roll=A['roll'],kind=k).items()} for k in('order','round')};xs=[q[0] for d in SP.values() for q in d];ys=[q[1] for d in SP.values() for q in d];bx,by=min(xs),min(ys);sw_,sh_=max(xs)-bx+1,max(ys)-by+1
    def spr(k):
        im=Image.new('RGBA',(sw_,sh_))
        for q,c in SP[k].items():im.putpixel((q[0]-bx,q[1]-by),c)
        return b64(im)
    idl=hero('idleL').crop((0,4*71,77,5*71));it=idl.getbbox()[1];ASH={'w':sw_,'h':sh_,'pos':{}};mt=None
    for g in('Wwalk','Wwide'):
        E=hero(g);n=E.width//77;tp=[E.crop((f*77,0,f*77+77,71)).getbbox()[1] for f in range(n)];m=sorted(tp)[n//2];mt=m if mt is None else mt;ASH['pos'][g]=[[A['c'][0]+bx,A['c'][1]+by+tp[f]-m] for f in range(n)]
    ASH['idle']=[A['c'][0]+bx,A['c'][1]+by+it-mt];D['ash']=ASH
    # вход в стойку: голова идёт от покоя прежнего героя к стойке ровно, без рывка — сдвиг кадров входа считается по середине шлема
    def head(im,px):b=im.getbbox();t=im.crop((0,b[1],im.width,b[1]+10)).getbbox();return (t[0]+t[2])/2-px
    a=head(idl,38);hx=lambda k:head(I['a','bs',kn(k)],PX);s=hx(st[0]);D['inx']=[round(a+(s-a)*(i+1)/3-hx(('in',i))) for i in range(2)];print('голова: покой %.1f, вход %s, стойка %.1f, сдвиг входа %s'%(a,[hx(('in',i)) for i in range(2)],s,D['inx']))
    js='// Сторона ВЛЕВО: боевая стойка, вход и выход, удар, бег; оружие и щит — съёмные слои. Файл собран docs/design/hero/blue/tools/stance_left_export.py, руками не править.\n'
    js+='// Порядок слоёв влево: оружие (a меч, b топор, c меч 2; правая рука — дальняя) → тело (n — без щита, s — рука под щит) → щит (o — Ордена, r — круглый; левая рука — ближняя).\n'
    js+='FP_NS.L='+json.dumps(D,separators=(',',':'))+';\n'
    js+='FP_NS.srcL='+json.dumps({'bn':sheet('a','bn'),'bs':sheet('a','bs'),'so':sheet('a','so'),'sr':sheet('a','sr'),'ao':spr('order'),'ar':spr('round'),**{'w'+w+v[1]:sheet(w,v) for w in 'abc' for v in('wn','ws')},**{'k'+w:b64(Image.open('%s/%s/carry.png'%(src,w)).convert('RGBA')) for w in 'bc'}},separators=(',',':'))+';\n'
    open(os.environ.get('OUTJS','/home/user/ash-depths/src/js/17k6-stance-left.js'),'w').write(js);print('кадров',len(F),'из',len(K),'клетка',cw,ch,'опора',D['px'],D['py'],'js',len(js))
