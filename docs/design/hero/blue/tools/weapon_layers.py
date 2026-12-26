# Сменяемое оружие, опыт вправо (2026-12-25). Все сборщики кадров рисуют меч одним вызовом hold.sword(кулак, вектор, стиль) — здесь он подменяется:
# «0» — без оружия (кулак остаётся), «a» — наш меч (проверка: тело + слой = прежний кадр точка в точку), «b» — топор, «c» — меч-картинка из PixelLab.
# Слой оружия = точки, которыми кадр с оружием отличается от кадра без оружия: перекрытие телом и пальцами получается само, тело не перерисовывается, генерации не нужны.
# Выход: листы тел без оружия и листы-слои в той же раскладке, что FP_HY и FP_ATK[0] → src/js/17k4-weapons.js; картинка-проверка ../../show/oruzhie-sloi-vpravo.png
import os,sys,math,json,io,base64,glob,shutil
H=os.path.dirname(os.path.abspath(__file__));os.chdir(H);os.environ.setdefault('SRC','../right/strike_src')
sys.path.insert(0,'.');sys.path.insert(0,'../../pixellab')
from PIL import Image
import hold,strike_build as SB,gibrid_build as G,gibrid_stance2 as G2,ugly_study as U,weapon_sprite as WS
REAL,LEA,SNAP=hold.sword,hold.leather,SB.snap;L=28.62;deg=lambda V:math.degrees(math.atan2(-V[1],V[0]))
PL=WS.Weapon(Image.open('../../weapons/proba-legendarnyi-mech.png'),(15.5,13.2),(15.5,62.5),(62.5-20.5)/L)
def small_guard(im,k=.82): # гарда меча-картинки уже на 18 %: строки гарды (17–24) сжаты к оси клинка
    im=im.convert('RGBA');o=im.copy();a,b=im.load(),o.load()
    for y in range(17,25):
        for x in range(im.width):b[x,y]=(0,0,0,0)
        for x in range(im.width):
            sx=int(round(15.5+(x-15.5)/k-.001))
            if 0<=sx<im.width and a[sx,y][3]>127:b[x,y]=a[sx,y]
    return o
PL2=WS.Weapon(small_guard(Image.open('../../weapons/proba-legendarnyi-mech.png')),(15.5,13.2),(15.5,62.5),(62.5-20.5)/L)
# рисовальщики: (кулак, угол, сторона лезвия) → точки. Предмет-вариант = (чей рисовальщик, свои поправки)
AXK=1.3 # топор крупнее в 1,3 раза: дальний край головки на той же длине от кулака, что остриё меча (28,6) — удар приходится в ту же точку
def axe_big(h,ang,flip=1,k=AXK):
    t=math.radians(ang);Ux=(math.cos(t),-math.sin(t));N=(-Ux[1]*flip,Ux[0]*flip);P={};R=int(24*k)+12
    for x in range(int(h[0])-R,int(h[0])+R+1):
        for y in range(int(h[1])-R,int(h[1])+R+1):
            a=(x-h[0])*Ux[0]+(y-h[1])*Ux[1];d=(x-h[0])*N[0]+(y-h[1])*N[1]
            c=U.axe_px(a/k,d/k) if a>4*k or abs(d)>.9 else U.axe_px(a,d) # древко у кулака прежней толщины
            if c and not(abs(d)>.95 and a<12*k):P[(x,y)]=c
    for q in {(x+i,y+j) for x,y in P for i,j in((1,0),(-1,0),(0,1),(0,-1))}-set(P):P[q]=U.K
    return P
FN={'0':lambda h,a,f:{},'b0':lambda h,a,f:U.axe_free(h,a,f),'b':axe_big,'c0':lambda h,a,f:PL.draw(h,a,f),'c':lambda h,a,f:PL2.draw(h,a,f)}
# Настройки хвата: сначала КЛАСС оружия (топоры, мечи...), поверх — поправки конкретного ПРЕДМЕТА. Ключ — движение: carry (покой и шаг), idle, walk, run, st (боевая стойка), atk, hurt, die.
# ang — угол вместо того, что задан движением; da — добавка к углу; slide — сдвиг оружия вдоль рукояти (хват дальше от головки); dx, dy — сдвиг; flip — сторона лезвия (1 — по ходу удара)
AXE={'*':{'slide':4},'run':{'flip':-1,'slide':4},'st':{'ang':97,'slide':4}} # '*' — для всех движений: хват у конца топорища, тогда головка бьёт туда же, куда остриё меча; класс «топор»: на бегу отведён назад — лезвием вниз; в боевой стойке топорище почти отвесно, головка выше шлема (слово владельца)
CLASS={'b':AXE,'b0':AXE,'c':{},'c0':{}}
ITEM={'b':('b',{}),'b0':('b0',{'*':{'slide':0},'run':{'flip':-1},'st':{'ang':97,'slide':2}}),'c':('c',{}),'c0':('c0',{})} # c — меч 2 с гардой уже на 18 % (принято владельцем); c0, b0 — как было, для сравнения
NAME={'breathing-idle':'idle','walking-7':'walk','running-6-frames':'run','taking-punch':'hurt','falling-back-death':'die'};CTX=[''];MIR=[1] # MIR −1 — сторона ВЛЕВО: оружие отражено относительно своей оси (лезвие топора смотрит по ходу удара), сдвиги по x — в другую сторону
TMP=os.environ.get('WTMP','/tmp/claude-0/s/447826742143/scratchpad/wl');CUR=['a'];LAST={}
def use(k):
    CUR[0]=k
    base,own=ITEM.get(k,(k,{}));adj=dict(CLASS.get(base,{}));adj.update(own)
    def sw(h,V,st):
        if k=='a':LAST['S']=REAL(h,V,st);return LAST['S']
        a=dict(adj.get('*',{}));a.update(adj.get(CTX[0],{}));ang=a.get('ang',deg(V)+a.get('da',0));t=math.radians(ang);sl=a.get('slide',0)
        LAST['S']=FN[base]((h[0]+a.get('dx',0)*MIR[0]+math.cos(t)*sl,h[1]+a.get('dy',0)-math.sin(t)*sl),ang,a.get('flip',1)*MIR[0]);return LAST['S']
    hold.sword=sw;hold.leather=LEA if k=='a' else (lambda *a,**kw:None)
def snap(im): # палитра героя не должна перекрашивать чужое оружие
    if CUR[0] in'0a':return SNAP(im)
    pre=im.copy();SNAP(im);p=im.load();q=pre.load()
    for (x,y),c in LAST.get('S',{}).items():
        if 0<=x<im.width and 0<=y<im.height and q[x,y]==c:p[x,y]=c
    return im
SB.snap=snap
ROWS=[('idle','breathing-idle'),('walk','walking-7'),('run','running-6-frames'),('st','stance2-near'),('hurt','taking-punch'),('die','falling-back-death')]
ATK=[('%02d'%i,i,0,0) for i in range(1,10)]+[('%02dm'%i,i,1,0) for i in(5,6,7)]+[('%02dh'%i,i,0,1) for i in(6,7,8)]
def build(k):
    use(k);G.OUT=os.path.join(TMP,k,'hy')
    for n in G.RULE:
        if any(q.startswith(n+'/') for q in G.KP):CTX[0]=NAME.get(n,n);G.build(n)
    CTX[0]='st';G2.near();o=os.path.join(TMP,k,'atk');os.makedirs(o,exist_ok=True);CTX[0]='atk'
    for n,i,m,h in ATK:SB.frame(i,bool(m),bool(h)).save('%s/%s.png'%(o,n))
    CTX[0]='carry';t=LAY['right'];S=hold.sword((t['h'][0][0]+t['frac'][0],t['h'][0][1]+t['frac'][1]),(25.6,12.8),hold.ST[hold.KIND]);im=Image.new('RGBA',(96,96));p=im.load()
    for (x,y),c in S.items():
        X,Y=48+x-t['h'][0][0],48+y-t['h'][0][1]
        if 0<=X<96 and 0<=Y<96:p[X,Y]=c
    im.save(os.path.join(TMP,k,'sw.png'))
def frames(k):
    hy=[[Image.open(f).convert('RGBA') for f in sorted(glob.glob(os.path.join(TMP,k,'hy',n,'*.png')))] for _,n in ROWS]
    return hy,[Image.open(os.path.join(TMP,k,'atk',n+'.png')).convert('RGBA') for n,*_ in ATK]
def diff(F,B):
    o=Image.new('RGBA',F.size);a,b,c=F.load(),B.load(),o.load()
    for x in range(F.width):
        for y in range(F.height):
            if a[x,y]!=b[x,y] and a[x,y][3]>0:c[x,y]=a[x,y]
    return o
def b64(im):
    b=io.BytesIO();im.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode(),len(b.getvalue())
if __name__=='__main__':
    LAY=json.load(open('../lay11.json'));shutil.rmtree(TMP,ignore_errors=True)
    KEYS=os.environ.get('KEYS','0,a,b,c').split(',')
    for k in KEYS:build(k)
    if os.environ.get('ONLYFRAMES'):sys.exit()
    hold.sword,hold.leather,SB.snap=REAL,LEA,SNAP
    # раскладка листов — как у прежних (tools/herobpack.py, tools/strikepack.py): рамка по прежним кадрам
    old=[[Image.open(f).convert('RGBA') for f in sorted(glob.glob('../../pixellab/gibrid/out/%s/*.png'%n))] for _,n in ROWS];bb=[999,999,0,0]
    for r in old:
        for im in r:b=im.split()[3].getbbox();bb=[min(bb[0],b[0]),min(bb[1],b[1]),max(bb[2],b[2]),max(bb[3],b[3])]
    olda=[Image.open('../right/strike/%s.png'%n).convert('RGBA') for n,*_ in ATK];ab=[999,999,0,0]
    for im in olda:b=im.getbbox();ab=[min(ab[0],b[0]),min(ab[1],b[1]),max(ab[2],b[2]),max(ab[3],b[3])]
    ab=[ab[0]-1,ab[1]-1,ab[2]+1,ab[3]+1];cw,ch=bb[2]-bb[0],bb[3]-bb[1];aw,ah=ab[2]-ab[0],ab[3]-ab[1]
    B_hy,B_atk=frames('0');n=max(len(r) for r in B_hy);J={};out=[]
    def sheet_hy(F):
        S=Image.new('RGBA',(cw*n,ch*len(ROWS)))
        for r,row in enumerate(F):
            for c,im in enumerate(row):S.paste(im.crop(tuple(bb)),(c*cw,r*ch))
        return S
    def sheet_atk(F):
        S=Image.new('RGBA',(aw*len(F),ah))
        for i,im in enumerate(F):S.paste(im.crop(tuple(ab)),(i*aw,0))
        return S
    J['hy0'],s1=b64(sheet_hy(B_hy));J['atk0'],s2=b64(sheet_atk(B_atk));print('тела без оружия: стойка/бег',s1,'байт, удар',s2,'байт')
    for k in'abc':
        Fh,Fa=frames(k);Dh=[[diff(f,b) for f,b in zip(rf,rb)] for rf,rb in zip(Fh,B_hy)];Da=[diff(f,b) for f,b in zip(Fa,B_atk)]
        if k=='a': # проверка: тело + слой нашего меча = прежние кадры
            bad=0
            for rb,rd,ro in zip(B_hy,Dh,old):
                for b,d,o in zip(rb,rd,ro):
                    c=b.copy();c.alpha_composite(d);bad+=c.tobytes()!=o.tobytes()
            for b,d,o in zip(B_atk,Da,olda):
                c=b.copy();c.alpha_composite(d);bad+=c.tobytes()!=o.tobytes()
            print('проверка нашего меча: кадров с отличием от прежних —',bad);continue
        # у слоя оружия своя клетка: оружие может выходить за клетку тела (длинный клинок на замахе). c = [ширина, высота, сдвиг влево, сдвиг вверх от клетки тела]
        def lay(D,box,cols,rows):
            u=list(box)
            for im in D:
                q=im.getbbox()
                if q:u=[min(u[0],q[0]),min(u[1],q[1]),max(u[2],q[2]),max(u[3],q[3])]
            w_,h_=u[2]-u[0],u[3]-u[1];S=Image.new('RGBA',(w_*cols,h_*rows))
            for i,im in enumerate(D):S.paste(im.crop(tuple(u)),((i%cols)*w_,(i//cols)*h_))
            return b64(S),[w_,h_,box[0]-u[0],box[1]-u[1]]
        flat=[(row[c] if c<len(row) else Image.new('RGBA',row[0].size)) for row in Dh for c in range(n)]
        (h,s1),hc=lay(flat,bb,n,len(ROWS));(a,s2),ac=lay(Da,ab,len(Da),1);sw=Image.open(os.path.join(TMP,k,'sw.png'));assert not diff(sw,sw.crop((10,14,87,85)).crop((-10,-14,86,82))).getbbox();w,s3=b64(sw.crop((10,14,87,85)))
        J[k]={'hy':h,'hyc':hc,'atk':a,'atkc':ac,'sw':w};print('оружие',k,': слои',s1,s2,s3,'байт; клетки',hc,ac)
        out.append((k,Fh,Fa))
    js="// Собирает docs/design/hero/blue/tools/weapon_layers.py — руками не править. Опыт «сменяемое оружие», только вправо: hy0/atk0 — тела без оружия (раскладка FP_HY и FP_ATK[0]), у предмета — слои оружия в той же раскладке и рисунок sw для покоя и шага\nconst FP_WPN="+json.dumps(J)+";\n"
    open(os.environ.get('OUTJS','/home/user/ash-depths/src/js/17k4-weapons.js'),'w').write(js);print('js',len(js))
    # картинка-проверка: по строке на предмет — бег, стойка, урон, удар
    z=3;pick=[(2,0),(2,3),(3,0),(4,2),(5,5)];W=Image.new('RGB',((len(pick)*cw+9*aw)*z,2*max(ch,ah)*z),(86,66,48))
    for r,(k,Fh,Fa) in enumerate(out):
        x=0
        for a,b in pick:
            c=Fh[a][min(b,len(Fh[a])-1)].crop(tuple(bb)).resize((cw*z,ch*z),0);W.paste(c,(x,r*max(ch,ah)*z+(max(ch,ah)-ch)*z),c);x+=cw*z
        for i in range(9):
            c=Fa[i].crop(tuple(ab)).resize((aw*z,ah*z),0);W.paste(c,(x,r*max(ch,ah)*z+(max(ch,ah)-ah)*z),c);x+=aw*z
    W.save('../../show/oruzhie-sloi-vpravo.png')
