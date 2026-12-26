# Герой ВВЕРХ и ВНИЗ: боевая стойка, вход в неё и удар. Тела — PixelLab, те же группы поз, что вправо (stance_new/{n,s}{atk,in,br}{S,N}); зеркала и перестановок нет.
# Меч и щит — отдельные слои, как вправо и влево: меч в ПРАВОЙ руке, щит в ЛЕВОЙ. Угол клинка по кадрам — тот же, что вправо (var8.json), на экран ложится проекцией (правило то же, что у Истлевшего).
# Порядок слоёв по кадрам (zo): вниз — щит перед телом, меч перед телом, в замахе за головой — за телом; вверх — щит за телом, меч перед телом в замахе и за телом в ударе от зрителя.
# python3 hero_ns.py board <png>          — лист для просмотра
# python3 hero_ns.py js                   — src/js/17k9-stance-ud.js (руками не править)
import os,sys,math,json,io,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw,ImageFont,ImageChops
import hold,pose8draw as pd,shield3d as S3
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../pixellab/stance_new/');C=json.load(open(R+'var8.json'));K=json.load(open(R+'skelet_ns.json'));CF=json.load(open(R+'ns.json'))
L=28.62;TK=[2,2,3,2,4,3,3,3,3];W,H=128,128;OF=(16,24);KY=.55;LAT=.16;KMIN=.34;MINK=.55
DEG={'s':90,'n':270};RU={'s':'вниз','n':'вверх'}
def proj(ang,d,lat=LAT):
    """угол клинка в теле → (угол на экране, укорочение, глубина острия: >0 — к зрителю). Укорочение — видимое, от ракурса: длина клинка не меняется."""
    f=math.cos(math.radians(ang));u=math.sin(math.radians(ang));a=math.radians(DEG[d]);fw=(math.cos(a),math.sin(a));rg=(-math.sin(a),math.cos(a))
    for s in (1,.8,.6,.45,.3,.2):
        n=math.hypot(f*s,u);ff,uu=f*s/n,u/n;gx=ff*fw[0]+lat*rg[0];gy=ff*fw[1]+lat*rg[1];sx=gx;sy=gy*KY-uu
        if abs(u)<0.3 or math.hypot(sx,sy)>=MINK:break
    return math.degrees(math.atan2(-sy,sx)),max(KMIN,min(1.0,math.hypot(sx,sy))),gy
def keys():
    k=[('in',0),('in',1)]+[('st',i) for i in range(8)]+[('atk',i,'m') for i in range(1,10)]+[('atk',i,'h') for i in range(6,10)];return k
def src(d,v,key):
    if key[0]=='in':return d+'in'+v,key[1]+1                              # кадры входа 1 и 2 из четырёх: 0 — ещё покой, 3 — уже стойка
    if key[0]=='st':return d+'br'+v,key[1]
    return d+'atk'+v,key[1]-1
def ang0(v,key):
    c=C[v]
    if key[0]=='in':return c['in'][key[1]]['ang']
    if key[0]=='st':return c['ang']
    i=str(key[1]);a=c['pose'][i][1]
    if key[2]=='h' and i in c['pose_h']:a=c['pose_h'][i]
    if key[2]=='m' and i in c['pose_m']:a=c['pose_m'][i]
    return a
def joints(d,v,key):
    f,i=src(d,v,key)
    if key[0]=='st':                                                     # дыхание: кисти — среднее по трём соседним кадрам, чтобы меч и щит не дрожали
        J=[K[f+'/%d'%((i+j)%8)] for j in(-1,0,1)];return {n:[sum(q[n][0] for q in J)/3,sum(q[n][1] for q in J)/3] for n in J[0] if all(n in q for q in J)}
    return K[f+'/%d'%i]
PX=75.7;PJ=json.load(open(R+'poses_round9.json'))['J']
def fist(d,v,key):
    j=joints(d,v,key);w=j['RIGHT ARM'];e=j['RIGHT ELBOW'];n=math.hypot(w[0]-e[0],w[1]-e[1]) or 1;g=[w[0]+(w[0]-e[0])/n*2+OF[0],w[1]+(w[1]-e[1])/n*2+OF[1]]
    if d=='n' and key[0]=='atk' and key[1]>=5:                            # вверх, удар от зрителя: кисть закрыта телом, оценка суставов гадает — берём кисть из самой позы (таз из оценки + кисть позы в проекции)
        h=PJ['atk'+v][1][key[1]-1]['right_hand'];a=math.radians(DEG[d]);fw=(math.cos(a),math.sin(a));rg=(-math.sin(a),math.cos(a));cx=(j['RIGHT HIP'][0]+j['LEFT HIP'][0])/2;cy=(j['RIGHT HIP'][1]+j['LEFT HIP'][1])/2
        g=[cx+(h[1]*fw[0]+h[0]*rg[0])*PX+OF[0],cy+(h[1]*fw[1]+h[0]*rg[1])*PX*KY-h[2]*PX+OF[1]]
    o=CF['fist'].get(d+v,{}).get('_'.join(map(str,key)));return [g[0]+o[0],g[1]+o[1]] if o else g
def weapon(d,v,key):
    """слой оружия: клинок, кулак, оплётка. Возвращает (картинка, глубина острия)"""
    im=Image.new('RGBA',(W,H));p=im.load();h=fist(d,v,key);a,k,gy=proj(ang0(v,key),d);t=math.radians(a);V=(L*k*math.cos(t),-L*k*math.sin(t));st=hold.ST[hold.KIND]
    ix,iy=int(h[0])-50,int(h[1])-50;hh=(h[0]-ix,h[1]-iy);S=hold.sword(hh,V,st)                 # hold.sword считает только до 105-й точки: рисуем у середины и сдвигаем
    F=pd.fist(hh);kq=int(round((a+27)/90))%4
    for _ in range(kq):F={(int(hh[0])+(y-int(hh[1])),int(hh[1])-(x-int(hh[0]))):c for (x,y),c in F.items()}
    t_=Image.new('RGBA',(110,110));q=t_.load()
    for (x,y),c in {**S,**F}.items():
        if 0<=x<110 and 0<=y<110:q[x,y]=c
    hold.leather(t_,hh,hh,V,st,F);im.alpha_composite(t_,(max(0,ix),max(0,iy)),(max(0,-ix),max(0,-iy)))
    bd=body(d,v,key).load();p=im.load()
    for q,c in trail(d,v,key).items():                                    # след — только на пустом месте: героя и меч не закрывает
        if p[q][3]<40 and bd[q][3]<40:p[q]=c
    return im,gy
TC=((198,212,224,255),(118,136,158,255))
def trail(d,v,key):
    """след клинка — чёткий серп двух тонов, к хвосту сужается: путь острия от прошлого кадра удара к этому. Только кадры взмаха (CF['trail'])"""
    t=CF['trail'][d].get(str(key[1])) if key[0]=='atk' else None
    if not t:return {}
    k0=('atk',key[1]-1,'m');h0,h1=fist(d,v,k0),fist(d,v,key);a0,a1=ang0(v,k0),ang0(v,key);M={}
    for n in range(121):                                                   # вверх и вниз остриё идёт почти по одной линии — серпа не выходит, рисуем клин: у клинка шире, к хвосту сходит на нет
        s=n/120
        if s<t[0] or s>.97:continue
        hx,hy=h0[0]+(h1[0]-h0[0])*s,h0[1]+(h1[1]-h0[1])*s;a,k,_=proj(a0+(a1-a0)*s,d);tip=(L+3.0)*k;r_=math.radians(a);tx,ty=hx+tip*math.cos(r_),hy-tip*math.sin(r_);wd=.6+t[1]*((s-t[0])/(.97-t[0]))**1.2
        for ix in range(int(tx-wd-1),int(tx+wd+2)):
            for iy in range(int(ty-wd-1),int(ty+wd+2)):
                dd=math.hypot(ix-tx,iy-ty)
                if dd<=wd and 0<=ix<W and 0<=iy<H:M[ix,iy]=max(M.get((ix,iy),0),2 if dd<=wd*.45 else 1)
    return {q:(TC[0] if m==2 else TC[1]) for q,m in M.items()}
def shield(d,v,key,kind):
    im=Image.new('RGBA',(W,H))
    if v!='S':return im
    j=joints(d,v,key);w=j['LEFT ARM'];e=j['LEFT ELBOW'];s=CF['shield'][d];c=((w[0]+e[0])/2+OF[0]+s['off'][0],(w[1]+e[1])/2+OF[1]+s['off'][1]-12)
    o=CF['shield'].get(d+'_k',{}).get('_'.join(map(str,key)))
    if o:c=(c[0]+o[0],c[1]+o[1])
    p=im.load()
    for (x,y),col in S3.draw(c,s['yaw'],roll=s['roll'],kind=kind).items():
        if 0<=x<W and 0<=y<H:p[x,y]=col
    return im
def body(d,v,key):
    f,i=src(d,v,key);im=Image.new('RGBA',(W,H));im.alpha_composite(Image.open(R+f+'/frame_%03d.png'%i).convert('RGBA'),OF);return im
def order(d,v,key):
    """порядок слоёв кадра: b тело, s щит, w оружие"""
    f=math.cos(math.radians(ang0(v,key)));o=CF['zo'].get(d+v,{}).get('_'.join(map(str,key)))
    if o:return o
    if d=='s':return 'wbs' if f<-.2 else 'bsw'                             # вниз: клинок отведён за голову — он за телом; иначе перед телом и щитом
    return 'sbw' if f<.25 else 'swb'                                       # вверх: щит всегда за телом; клинок перед телом, пока поднят, и за телом, когда бьёт от зрителя
def cell(d,v,key,kind='order'):
    w,_=weapon(d,v,key);return {'b':body(d,v,key),'s':shield(d,v,key,kind),'w':w},order(d,v,key)
def pivot(d):
    j=[K[d+'brN/%d'%i] for i in range(8)];x=sum((q['RIGHT HIP'][0]+q['LEFT HIP'][0])/2 for q in j)/8;return (round(x)+OF[0]+CF['pv'][d][0],CF['pv'][d][1]+OF[1])
def flat(d,v,key,kind='order'):
    Lr,o=cell(d,v,key,kind);im=Image.new('RGBA',(W,H))
    for c in o:im.alpha_composite(Lr[c])
    return im
def b64(im):
    q=im.quantize(255,method=Image.FASTOCTREE,dither=0) if len(im.getcolors(100000) or [])>255 else im
    if ImageChops.difference(q.convert('RGBA').convert('RGBa'),im.convert('RGBa')).getbbox():q=im
    b=io.BytesIO();q.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
if __name__=='__main__':
    if sys.argv[1]=='board':
        Z=int(os.environ.get('Z','3'));cr=(20,8,116,124);cw,ch=(cr[2]-cr[0])*Z,(cr[3]-cr[1])*Z;F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
        rows=[(d,v,m) for d in os.environ.get('D','sn') for v in os.environ.get('V','SN') for m in('удар','стойка')]
        S=Image.new('RGB',(13*cw,len(rows)*(ch+18)),(58,54,56));dw=ImageDraw.Draw(S);y=0
        for d,v,m in rows:
            ks=[('atk',i,'m') for i in range(1,10)]+[('atk',i,'h') for i in range(6,10)] if m=='удар' else [('in',0),('in',1)]+[('st',i) for i in range(8)]
            dw.text((4,y+2),'герой · режим: %s · сторона: %s · %s'%(m,RU[d],'со щитом' if v=='S' else 'без щита'),fill=(235,215,150),font=F);y+=18
            for i,k in enumerate(ks):
                q=flat(d,v,k).crop(cr).resize((cw,ch),Image.NEAREST);S.paste(q,(i*cw,y),q);pv=pivot(d);dw.line(((i*cw+(pv[0]-cr[0])*Z-6,y+(pv[1]-cr[1])*Z),(i*cw+(pv[0]-cr[0])*Z+6,y+(pv[1]-cr[1])*Z)),fill=(90,200,90))
                dw.text((i*cw+4,y+2),('кадр %d'%k[1]+(' попал' if k[2]=='h' else '')) if k[0]=='atk' else ('вход %d'%(k[1]+1) if k[0]=='in' else 'стойка %d'%(k[1]+1)),fill=(255,255,255),font=F)
            y+=ch
        S.save(sys.argv[2]);print(sys.argv[2],S.size)
    else:
        ORD=['bsw','wbs','sbw','swb'];KS=keys();idx={k:i for i,k in enumerate(KS)};js='// Герой ВВЕРХ (U) и ВНИЗ (D): боевая стойка, вход и удар; меч и щит — съёмные слои. Файл собран docs/design/hero/blue/tools/hero_ns.py, руками не править.\n// Листы: тело (bn без щита, bs с рукой под щит), щит (so Ордена, sr круглый), оружие (wan, was — меч). zo — порядок слоёв по кадрам: 0 тело-щит-оружие, 1 оружие-тело-щит, 2 щит-тело-оружие, 3 щит-оружие-тело.\n'
        for d,nm in(('s','D'),('n','U')):
            I={}
            for k in KS:
                for v in 'NS':
                    Lr,o=cell(d,v,k);I['b'+v.lower(),k]=Lr['b'];I['wa'+v.lower(),k]=Lr['w']
                    if v=='S':I['so',k]=Lr['s'];I['sr',k]=shield(d,v,k,'round')
            bb=None
            for im in I.values():
                b=im.getbbox()
                if b:bb=b if bb is None else (min(bb[0],b[0]),min(bb[1],b[1]),max(bb[2],b[2]),max(bb[3],b[3]))
            cw,ch=bb[2]-bb[0],bb[3]-bb[1];COLS=10;rows=-(-len(KS)//COLS);pv=pivot(d)
            def sheet(n):
                S=Image.new('RGBA',(cw*COLS,ch*rows))
                for i,k in enumerate(KS):S.paste(I[n,k].crop(bb),(i%COLS*cw,i//COLS*ch))
                return b64(S)
            st=[[idx['st',i],19 if i%4!=3 else 18] for i in range(8)];assert sum(t for _,t in st)==150
            D={'cw':cw,'ch':ch,'px':pv[0]-bb[0],'py':pv[1]-bb[1],'cols':COLS,'n':len(KS),'in':[idx['in',0],idx['in',1]],'st':st,'inx':CF['inx'][d],
               'atk':{m:[[idx['atk',i+1,m if (m=='h' and i+1>=6) else 'm']]*t for i,t in enumerate(TK)] for m in 'hm'},
               'zo':{v.lower():[ORD.index(order(d,v,k)) for k in KS] for v in 'NS'}}
            js+='FP_NS.%s=%s;\nFP_NS.src%s=%s;\n'%(nm,json.dumps(D,separators=(',',':')),nm,json.dumps({n:sheet(n) for n in('bn','bs','so','sr','wan','was')},separators=(',',':')))
            print(RU[d],'клетка',cw,ch,'опора',D['px'],D['py'],'кадров',len(KS))
        open(os.environ.get('OUTJS','/home/user/ash-depths/src/js/17k9-stance-ud.js'),'w').write(js);print('js',len(js)//1024,'КБ')
