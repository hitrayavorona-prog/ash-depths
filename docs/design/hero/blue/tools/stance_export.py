# Перенос правой стороны (новая стойка, удар, щит как съёмный слой) в игру — слои для комнаты пробы боя.
# Шаг 1 (на каждое оружие): WPN=a|b|c python3 stance_export.py layers <папка>  → кадры слоёв по ключам
# Шаг 2: python3 stance_export.py js <папка>  → src/js/17k5-stance.js (листы: тело без щита / тело со щитом / щит Ордена / круглый щит / оружие ×3 ×2)
# Слои считаются разницей готовых кадров эскиза (stance_motion5), поэтому сборка «тело → щит → оружие» даёт тот же рисунок точка в точку (проверяется здесь же).
import os,sys,json,hashlib,base64,io
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageChops
CW,CH,PX,PY=176,136,80,112 # рабочая клетка с запасом; опорная точка (между стоп) — в одном месте у всех кадров
def keys(M):
    K=[('run',i) for i in range(6)]+[('in',0),('in',1)] # покой и шаг в игре — прежний герой 1.2 (владелец 2026-12-26: «нужно вернуть тот шаг»), щит к ним — отдельный спрайт (ash ниже)
    st=[('st',M.ph(t),1 if M.ph(t-6)==2 else 0,1 if M.ph(t-14)==2 else 0) for t in range(150)];K+=list(dict.fromkeys(st))
    for m in 'hm':
        for i,t in enumerate(M.TK):K+=[('atk',i+1,m,s) for s in range(t)]
    return K,st
def kn(k):return '_'.join(str(x) for x in k)
if sys.argv[1]=='layers':
    import stance_motion5 as M5;M=M5.M;out=sys.argv[2]+'/'+M.WPN;os.makedirs(out,exist_ok=True);ON={'sw':1,'sh':1}
    def wrap(f,flag):
        def g(*a,**k):
            if ON[flag]:return f(*a,**k)
        return g
    M5.sword=wrap(M5.sword,'sw');M.sword=wrap(M.sword,'sw');sh=wrap(M5.shield,'sh');M5.shield=sh;M.shield=sh
    def cell(shk,key,sw,shd):
        ON['sw']=sw;ON['sh']=shd;im,pv=M5.Col(shk).render(key);c=Image.new('RGBA',(CW,CH));c.alpha_composite(im,(PX-int(pv[0]),PY-int(pv[1])));return c
    def diff(a,b): # точки a, которые отличаются от b
        m=ImageChops.difference(a,b).convert('RGBA');m=Image.eval(Image.merge('L',[ImageChops.lighter(ImageChops.lighter(m.getchannel(0),m.getchannel(1)),ImageChops.lighter(m.getchannel(2),m.getchannel(3)))]),lambda v:255 if v else 0)
        o=Image.new('RGBA',a.size);o.paste(a,(0,0),m);return o,m
    def put(base,lay,mask):o=base.copy();o.paste(lay,(0,0),mask);return o
    K,st=keys(M);bad=0
    for key in K:
        n=kn(key);BN=cell(None,key,0,0);FN=cell(None,key,1,0);WN,mN=diff(FN,BN)
        BS=cell('order',key,0,0);F0=cell('order',key,1,0);W0,m0=diff(F0,BS);U=m0;WS=W0;SH={}
        for kind in('order','round'):
            b=cell(kind,key,0,1);f=cell(kind,key,1,1);s,ms=diff(b,BS);w,mw=diff(f,b);SH[kind]=(s,ms);U=ImageChops.lighter(U,mw);WS=put(WS,f,mw)
        for kind in('order','round'): # проверка: тело → щит → оружие = готовый кадр эскиза
            f=cell(kind,key,1,1);g=put(put(BS,SH[kind][0],SH[kind][1]),WS,U)
            if ImageChops.difference(f.convert('RGBa'),g.convert('RGBa')).getbbox():bad+=1;print('НЕ СОВПАЛО',key,kind)
        if ImageChops.difference(FN.convert('RGBa'),put(BN,WN,mN).convert('RGBa')).getbbox():bad+=1;print('НЕ СОВПАЛО',key)
        BN.save('%s/bn_%s.png'%(out,n));BS.save('%s/bs_%s.png'%(out,n));WN.save('%s/wn_%s.png'%(out,n));WS.save('%s/ws_%s.png'%(out,n));SH['order'][0].save('%s/so_%s.png'%(out,n));SH['round'][0].save('%s/sr_%s.png'%(out,n))
    print(M.WPN,len(K),'ключей, несовпадений:',bad)
else:
    import stance_motion4 as M;src=sys.argv[2];K,st=keys(M);L=[('a','bn'),('a','bs'),('a','so'),('a','sr')]+[(w,v) for w in 'abc' for v in('wn','ws')]
    I={(w,v,kn(k)):Image.open('%s/%s/%s_%s.png'%(src,w,v,kn(k))).convert('RGBA') for w,v in L for k in K}
    for w in 'bc': # тело и щит от оружия не зависят
        for v in('bn','bs','so','sr'):
            for k in K:assert Image.open('%s/%s/%s_%s.png'%(src,w,v,kn(k))).convert('RGBA').tobytes()==I['a',v,kn(k)].tobytes(),(w,v,k)
    semi=0 # полупрозрачные точки слоя поверх непустого тела игра смешала бы иначе, чем эскиз — таких быть не должно
    for w,v in L[2:]:
        for k in K:
            im=I[w,v,kn(k)];base=I['a','bs' if v in('so','sr','ws') else 'bn',kn(k)]
            m=im.getchannel(3).point(lambda x:255 if 0<x<255 else 0);semi+=sum(1 for x,y in zip(m.getdata(),base.getchannel(3).getdata()) if x and y)
    print('полупрозрачных точек слоёв поверх тела:',semi)
    fr={};idx={}
    for k in K:
        h=hashlib.md5(b''.join(I[w,v,kn(k)].tobytes() for w,v in L)).hexdigest()
        if h not in fr:fr[h]=(len(fr),k)
        idx[k]=fr[h][0]
    F=[k for _,k in sorted(fr.values())];bb=None
    for (w,v,n),im in I.items():
        b=im.getbbox()
        if b:bb=b if bb is None else (min(bb[0],b[0]),min(bb[1],b[1]),max(bb[2],b[2]),max(bb[3],b[3]))
    cw,ch=bb[2]-bb[0],bb[3]-bb[1];COLS=10;rows=-(-len(F)//COLS)
    def sheet(w,v):
        S=Image.new('RGBA',(cw*COLS,ch*rows))
        for i,k in enumerate(F):S.paste(I[w,v,kn(k)].crop(bb),(i%COLS*cw,i//COLS*ch))
        q=S.quantize(255,method=Image.FASTOCTREE,dither=0) if len(S.getcolors(100000) or [])>255 else S
        if ImageChops.difference(q.convert('RGBA').convert('RGBa'),S.convert('RGBa')).getbbox():q=S
        b=io.BytesIO();q.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
    rle=[]
    for k in st:
        if rle and rle[-1][0]==idx[k]:rle[-1][1]+=1
        else:rle.append([idx[k],1])
    D={'cw':cw,'ch':ch,'px':PX-bb[0],'py':PY-bb[1],'cols':COLS,'n':len(F),'rows':{'run':[idx['run',0],6]},'in':[idx['in',0],idx['in',1]],'st':rle,
       'atk':{m:[[idx['atk',i+1,m,s] for s in range(t)] for i,t in enumerate(M.TK)] for m in 'hm'},'len':{'walk':30,'run':76}}
    for a in('run',):assert [idx[a,i] for i in range(D['rows'][a][1])]==list(range(D['rows'][a][0],D['rows'][a][0]+D['rows'][a][1])),a
    # щит к прежнему герою 1.2 (покой и шаг вправо): один спрайт на щит, рисуется ПОД телом; место — как у щита на шаге эскиза, качается вместе с головой героя
    import stance_motion5 as M5,re,subprocess;S3=M5.S3;HS=open('/home/user/ash-depths/src/js/17k0-looks.js').read();AX=-2
    def hero(k):m=re.search(r"\b%s:\{[^}]*?src:'data:image/png;base64,([^']+)'"%k,HS);return Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGBA')
    si=sorted((M5.loco('idle',i,True)['sh'] for i in range(4)),key=lambda v:v[1])[2];W6=[M5.loco('walkS',i,True)['sh'] for i in range(6)];sw=[sorted(v[k] for v in W6)[3] for k in range(4)]
    SP={k:S3.draw((40,40),sw[2],roll=sw[3],kind=k) for k in('order','round')};xs=[q[0] for d in SP.values() for q in d];ys=[q[1] for d in SP.values() for q in d];bx,by=min(xs),min(ys);sw_,sh_=max(xs)-bx+1,max(ys)-by+1
    def spr(k):
        im=Image.new('RGBA',(sw_,sh_))
        for q,c in SP[k].items():im.putpixel((q[0]-bx,q[1]-by),c)
        b=io.BytesIO();im.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
    ASH={'w':sw_,'h':sh_,'idle':[round(si[0])-63+38+AX-(40-bx),round(si[1])-95+64-(40-by)],'pos':{}}
    for g in('Ewalk','Ewide'):
        E=hero(g);n=E.width//77;tp=[E.crop((f*77,0,f*77+77,71)).getbbox()[1] for f in range(n)];mt=sorted(tp)[n//2];ASH['pos'][g]=[[round(sw[0])-63+38+AX-(40-bx),round(sw[1])-95+64-(40-by)+tp[f]-mt] for f in range(n)]
    it=hero('idle').crop((0,0,77,71)).getbbox()[1];E=hero('Ewalk');tp=sorted(E.crop((f*77,0,f*77+77,71)).getbbox()[1] for f in range(12));ASH['idle']=[ASH['pos']['Ewalk'][0][0],round(sw[1])-95+64-(40-by)+it-tp[6]] # покой — там же, где щит на шаге при той же высоте головы: при остановке щит не прыгает
    ASH['in0']={'r':[1,0]} # поправка предмета: маленький круглый щит на первом кадре входа целиком прятался за телом (мигал: виден в покое → пропал → поднят). На этом кадре он дорисовывается спрайтом покоя со сдвигом
    D['ash']=ASH
    D['inx']=[-4,-2] # кадры входа в стойку подогнаны к покою гибрида, а он стоит на 4–5 точек правее прежнего героя 1.2: без сдвига голова на входе дёргалась вперёд на 5 и назад на 3. Со сдвигом путь головы 0 → +1 → +2 → +2 (стойка)
    js='// Правая сторона: новая боевая стойка, удар из неё и щит как съёмный слой — для комнаты пробы боя. Файл собран docs/design/hero/blue/tools/stance_export.py, руками не править.\n'
    js+='// Слои одной раскладки: тело (n — без щита, s — рука под щит) → щит (o — Ордена, r — круглый) → оружие (a меч, b топор, c меч 2). Новый щит или оружие — ещё один лист, тела не меняются.\n'
    js+='const FP_NS='+json.dumps(D,separators=(',',':'))+';\n'
    js+='FP_NS.src='+json.dumps({'bn':sheet('a','bn'),'bs':sheet('a','bs'),'so':sheet('a','so'),'sr':sheet('a','sr'),'ao':spr('order'),'ar':spr('round'),**{'w'+w+v[1]:sheet(w,v) for w in 'abc' for v in('wn','ws')}},separators=(',',':'))+';\n'
    open(os.environ.get('OUTJS','/home/user/ash-depths/src/js/17k5-stance.js'),'w').write(js);print('кадров',len(F),'из',len(K),'клетка',cw,ch,'опора',D['px'],D['py'],'js',len(js))
