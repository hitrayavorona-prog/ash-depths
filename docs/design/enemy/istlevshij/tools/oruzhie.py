# Слой оружия Истлевшего: тело (кадры PixelLab без меча) + меч, нарисованный кодом (mech.py) в кисти.
# Кисть — из оценки скелета (src/skelet.json): запястье + 2,5 точки дальше по предплечью. Угол клинка на каждый кадр — в SPEC (для ударов — вручную по ключевым позам,
# для цикла ходьбы/покоя — от поворота предплечья). Меч не «вплавлен» в тело: слой можно убрать, заменить, уронить.
# python3 oruzhie.py <клип> [...]  → out/<клип>/NN.png (холст 176×136, кадр 96×96 лежит со сдвигом PAD) + out/<клип>/sloi.json (точки хвата, углы, порядок слоёв)
import sys,os,json,math,glob
from PIL import Image
import mech
T=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(T)
PAD=(40,24);CW,CH=176,136
def K():return json.load(open(R+'/src/skelet.json',encoding='utf-8'))
def fore(k):
    e=k['RIGHT ELBOW'];w=k['RIGHT ARM'];dx,dy=w[0]-e[0],w[1]-e[1];l=math.hypot(dx,dy) or 1
    return (w[0]+dx/l*2.5,w[1]+dy/l*2.5),math.degrees(math.atan2(-dy,dx))
# ---- что где держим: ang — угол клинка по кадрам (0 — вперёд/вправо, 90 — вверх, −90 — вниз); z — 'b' меч за телом; g — правка точки хвата {кадр:(dx,dy)} или {кадр:[x,y]}
SPEC={}
def frames(clip,st='telo'):return sorted(glob.glob(f'{R}/src/{st}/anim/{clip}/east/*.png'))
def plan(clip,st='telo'):
    """на каждый кадр: точка хвата, угол, порядок слоя"""
    sp=SPEC.get(clip,{});kk=K();fs=frames(clip,st);out=[]
    raw=[]
    for f in fs:
        k=kk.get(f'{st}/{clip}/{os.path.basename(f)[:-4]}')
        raw.append(fore(k) if k and 'RIGHT ARM' in k and 'RIGHT ELBOW' in k else None)
    n=len(fs)
    if sp.get('cycle'):     # цикл: сгладить дрожание оценки скелета по кругу (среднее по трём соседним кадрам)
        sm=[]
        for i in range(n):
            q=[raw[(i+d)%n] for d in (-1,0,1) if raw[(i+d)%n]]
            sm.append(((sum(p[0][0] for p in q)/len(q),sum(p[0][1] for p in q)/len(q)),sum(p[1] for p in q)/len(q)) if q else None)
        raw=sm
    fa=[r[1] for r in raw if r];mean=sum(fa)/len(fa) if fa else 0
    for i,f in enumerate(fs):
        g,fo=raw[i] if raw[i] else ((48,60),0)
        ov=sp.get('g',{}).get(i)
        if ov is not None:g=tuple(ov) if isinstance(ov,list) else (g[0]+ov[0],g[1]+ov[1])
        a=sp['ang'][i] if 'ang' in sp else sp.get('base',-20)+sp.get('kf',0.5)*(fo-mean)
        z=(sp.get('z') or 'f'*n)[i];fr=sp.get('free',{}).get(i)
        if fr is not None:g=tuple(fr)
        out.append(dict(f=f,g=[round(g[0],2),round(g[1],2)],ang=round(a,1),z=z,fore=round(fo,1),free=int(fr is not None)))
    return out
def compose(body,g,ang,z='f',hand=2.7):
    """кадр тела 96×96 + меч → холст CW×CH"""
    C=Image.new('RGBA',(CW,CH),(0,0,0,0));px=mech.draw((g[0]+PAD[0],g[1]+PAD[1]),ang)
    def sword():
        for (x,y),c in px.items():
            if 0<=x<CW and 0<=y<CH:C.putpixel((x,y),c)
    if z=='b':
        sword();C.alpha_composite(body,PAD)
    else:
        C.alpha_composite(body,PAD);sword()
        bp=body.load()                      # кисть поверх рукояти: точки тела вокруг середины ладони возвращаем наверх
        for x in range(int(g[0]-hand-1),int(g[0]+hand+2)):
            for y in range(int(g[1]-hand-1),int(g[1]+hand+2)):
                if 0<=x<96 and 0<=y<96 and math.hypot(x-g[0],y-g[1])<=hand and bp[x,y][3]>0:C.putpixel((x+PAD[0],y+PAD[1]),bp[x,y])
    return C
def build(clip,st='telo'):
    pl_=plan(clip,st);od=f'{R}/out/{clip}';os.makedirs(od,exist_ok=True);res=[]
    for i,p in enumerate(pl_):
        im=compose(Image.open(p['f']).convert('RGBA'),p['g'],p['ang'],p['z'],0 if p['free'] else 2.7);im.save(f'{od}/{i:02d}.png');res.append(im)
    json.dump([{k:v for k,v in p.items() if k!='f'} for p in pl_],open(f'{od}/sloi.json','w'),ensure_ascii=False)
    return res
def sheet(out,clips,Z=4,per=6):
    from PIL import ImageDraw
    rows=[build(c) for c in clips];cr=(24,14,168,118);w=(cr[2]-cr[0])*Z;h=(cr[3]-cr[1])*Z
    nr=[(len(fr)+per-1)//per for fr in rows];S=Image.new('RGB',(per*w,sum(nr)*h+16*len(rows)),(52,48,46));d=ImageDraw.Draw(S);y=0
    for c,fr,n in zip(clips,rows,nr):
        d.text((4,y+2),c,fill=(235,215,150));y+=16
        for i,im in enumerate(fr):
            q=im.crop(cr).resize((w,h),Image.NEAREST);X=(i%per)*w;Y=y+(i//per)*h;S.paste(q,(X,Y),q);d.text((X+4,Y+2),str(i),fill=(255,255,255))
        y+=n*h
    S.save(out);print(out,S.size)
SPEC['B-promah']=dict(ang=[35,80,125,132,75,-15,-70,-130,-140,-60,0,35],z='fffffffbbfff')
# Общий клип атаки (третья редакция, вариант «а»): стойка → отвод → замах → задержка → начало удара → КОНТАКТ → пронос → провал → зависание → подъём → подъём → стойка
SPEC['B3-ataka-a']=dict(ang=[35,150,128,135,102,-12,-42,-28,-22,-10,12,35],z='fffffffbffff')
SPEC['A-pokoj']=dict(ang=[-30]*8,cycle=1)                                   # покой: меч опущен, остриё у самого пола
SPEC['C-shag']=dict(ang=[-29,-27,-28,-31,-33,-31,-29,-28],cycle=1)          # шаг: кисть почти неподвижна, клинок чуть покачивается в такт
SPEC['C5-nastup-12']=dict(ang=[30,31,32,31,30,29,28,29],cycle=1)   # наступление в низкой стойке: меч перед собой, кисть неподвижна
SPEC['B2-stoika']=dict(ang=[-30,-30,-6,28,36,35,34])                        # покой → голова поднялась → собрался → стойка
SPEC['B2-uron']=dict(ang=[22,-4,14,30,35])                                  # урон: отшатнулся, клинок мотнуло, вернулся в стойку
SPEC['A-smert-nazad']=dict(ang=[12,34,10,-50,-8,0,0,0,0,0,0,0],free={2:[72,49],3:[77,64],4:[79,78],**{i:[80,79] for i in range(5,12)}})   # гибель: меч вылетает из руки и остаётся лежать
if __name__=='__main__':
    sheet(sys.argv[1],sys.argv[2:])
# ---------- новая походка (по видеореференсу): кисть с мечом не закреплена, клинок опущен и качается по инерции за кистью ----------
def sway(clip,base=-30,c=3.0,lim=11,st='telo'):
    """углы клинка по кадрам цикла: остриё отстаёт от кисти — кисть идёт вперёд, клинок отклоняется назад-вниз, и наоборот"""
    k=K();n=len(frames(clip));X=[k[f'{st}/{clip}/{i:02d}']['RIGHT ARM'][0] for i in range(n)]
    X=[(X[i-1]+X[i]+X[(i+1)%n])/3 for i in range(n)];V=[(X[(i+1)%n]-X[i-1])/2 for i in range(n)]
    return [round(base-max(-lim,min(lim,c*V[i-1]))) for i in range(n)]        # запаздывание на кадр
for _c in ('P2-A','P2-B','P2-V'):
    try:
        SPEC[_c]=dict(ang=sway(_c,base=-26,c={'P2-A':3.0,'P2-B':2.0,'P2-V':2.6}[_c],lim=9),cycle=1);_k=_c[-1]
        SPEC['T-start-'+_k]=dict(ang=[-30,-30,-30,-28,SPEC[_c]['ang'][11]])            # стоит → поднял голову → перенёс вес → колено вверх → кадр 12 шага
        SPEC['T-vhodL-'+_k]=dict(ang=[-8,115,150])                                       # последний шаг: меч поднимается в отвод за плечо
        SPEC['T-vhodR-'+_k]=dict(ang=[-22,-4,100,150])
    except Exception as e:pass
# ---------- итоговая походка «Б с чертами А» и её переходы ----------
try:
    SPEC['P3-B5']=dict(ang=sway('P3-B5',base=-26,c=2.0,lim=9),cycle=1);_w=SPEC['P3-B5']['ang']
    for _i,_n in ((1,4),(4,3),(7,3),(10,3)):
        SPEC['T2-udar-%d'%_i]=dict(ang=[-22,-4,100,150] if _n==4 else [-8,115,150])      # меч поднимается в отвод за плечо
        SPEC['T2-stop-%d'%_i]=dict(ang=[-20,-5,18,35] if _n==4 else [-10,15,35])          # меч поднимается в стойку
    SPEC['T2-go']=dict(ang=[24,2,_w[9]]);SPEC['T2-start']=dict(ang=[-30,-30,-30,-28,_w[11]])
except Exception as e:pass
