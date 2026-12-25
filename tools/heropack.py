# Собирает листы героя для «Пробы боя» из кадров PixelLab и пишет src/js/17k0-looks.js.
# Запуск: python3 tools/heropack.py  (кадры лежат в docs/design/hero/blue/<движение>/<сторона>/*.png)
# Строки листа — стороны по кругу от «вправо» по часовой: В, ЮВ, Ю, ЮЗ, З, СЗ, С, СВ. Столбцы — кадры.
import base64,glob,io,os
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');SRC=os.path.join(R,'docs/design/hero/blue')
DIRS=['east','south-east','south','south-west','west','north-west','north','north-east']
# len — длина полного цикла (два шага) в точках рисунка, off — сдвиг фазы, чтобы во всех листах в фазе 0 ставилась ближняя (правая) нога.
# Общие листы — все стороны, кроме «вправо». Лист «вправо» (E*) нарисован по расчёту: опорная стопа едет назад ровно на len/n за кадр
# (docs/design/hero/blue/right/gait.py). st — столбцы опорных ног в каждом кадре: их игра держит на месте между кадрами.
ANIM={'idle':{},'walk':{'len':44,'off':.8},'wide':{'len':55,'off':.8},'run':{'len':58,'off':.9}}
EAST={'walk':{'len':47,'duty':.58,'near':[55,51,47,44,40,36,32,31,34,40,46,52],'far':[34,32,36,42,48,54,57,53,49,45,42,38]},
 'wide':{'len':56,'duty':.55,'near':[57,53,48,43,39,34,31,30,35,41,48,54],'far':[33,32,37,43,50,56,59,54,50,45,41,36]},
 'run':{'len':80,'duty':.35,'near':[57,50,42,34,32,35,41,49,56,58],'far':[37,43,51,57,60,59,52,44,36,34]}}
# «Влево»: дальняя нога правая (фаза 0 — её постановка), ближняя левая. Стопа смотрит влево. «Лицом»: удерживать нечего, стопы идут к игроку
WEST={'walk':{'len':47,'duty':.58,'near':[38,42,46,50,53,57,61,63,59,54,47,41],'far':[63,65,61,55,49,43,40,44,48,52,55,59]},
 'wide':{'len':56,'duty':.55,'near':[36,41,45,50,54,59,62,63,59,52,45,39],'far':[64,65,60,54,47,41,38,42,47,52,56,61]},
 'run':{'len':80,'duty':.35,'near':[36,44,51,59,61,58,52,44,38,35],'far':[60,54,46,39,37,38,45,53,61,63]}}
SOUTH={'walk':{'len':47},'wide':{'len':56}}
# Диагонали: near — правая нога, far — левая. Обычного шага вверх-вправо ещё нет: игра берёт широкий
SE_={'walk':{'len':47,'duty':.58,'near':[51,48,45,42,39,37,35,34,36,40,45,49],'far':[43,42,44,48,53,58,60,57,55,52,49,47]},
 'wide':{'len':56,'duty':.55,'near':[52,48,45,42,39,36,34,34,37,41,46,50],'far':[42,42,45,49,54,59,61,58,55,52,49,45]}}
SW_={'walk':{'len':47,'duty':.58,'near':[36,38,41,44,46,49,52,54,52,47,43,38],'far':[61,62,60,55,51,47,45,48,51,54,56,59]},
 'wide':{'len':56,'duty':.55,'near':[34,37,41,44,47,51,54,54,51,46,41,37],'far':[62,62,59,54,49,46,44,47,51,54,57,60]}}
NW_={'walk':{'len':47,'duty':.58,'near':[47,50,53,56,58,61,63,64,62,58,53,49],'far':[55,56,54,49,45,40,38,40,43,46,48,51]},
 'wide':{'len':56,'duty':.55,'near':[46,49,53,56,59,62,64,64,61,56,51,48],'far':[56,56,53,48,43,39,36,39,43,46,49,53]}}
NE_={'wide':{'len':56,'duty':.55,'near':[59,56,53,50,46,43,40,40,43,47,52,57],'far':[32,31,35,39,44,48,50,46,43,40,37,34]}}
BACK_={'wide':{'len':56}} # спиной: стопы идут от игрока, удерживать нечего
OWN=[('E',0,'right',EAST),('A',1,'se',SE_),('S',2,'front',SOUTH),('B',3,'sw',SW_),('W',4,'left',WEST),('C',5,'nw',NW_),('D',7,'ne',NE_),('N',6,'back',BACK_)] # свои листы: буква, строка в общих листах, папка
PIVOT=(48,78) # опора на исходном холсте 96×96: середина, линия земли под стопами
def rot(d): # стойка — один рисунок стороны: дышит он в игре (17k-trial.js), ноги и меч стоят
    own={'east':'right','west':'left','south':'front','south-east':'se','south-west':'sw','north-west':'nw','north-east':'ne','north':'back'}.get(d)
    if own:return Image.open(os.path.join(SRC,own,'idle.png')).convert('RGBA') # с эталонным мечом
    im=Image.open(os.path.join(SRC,'rotations',d+'.png')).convert('RGBA');c=Image.new('RGBA',(96,96));c.paste(im,(16,16));return c
fr={a:[[Image.open(f).convert('RGBA') for f in sorted(glob.glob(os.path.join(SRC,a,d,'*.png')))] for d in DIRS] for a in ANIM if a!='idle'}
fr['idle']=[[rot(d)] for d in DIRS]
for k,row,dr,T in OWN:
    for a in T:
        fr[a][row]=[Image.new('RGBA',(96,96))]*len(fr[a][1]) # строка в общем листе пустая: для неё свой лист
        ld=lambda q:[Image.open(f).convert('RGBA') for f in sorted(glob.glob(os.path.join(SRC,dr,q,'*.png')))]
        fr[k+a]=[ld(a+'_b') or ld(a)]
        if ld(a+'_s'):fr[k+a+'M']=[ld(a+'_s')] # клинок ниже колен — отдельный лист: его не тянет опорная нога
# Версия 1.1 (2026-12-25): меч отдельным слоем. Тело без меча (кулак на месте) — листы *L; меч и кулак поверх рукояти — лист sw11.
# Данные — lay11.json (tools/layer11.py): тело + меч + кулак = кадр 1.0 точка в точку. Пока вправо, вниз-вправо, лицом, влево; шаг Walk и покой
import json
LAY=json.load(open(os.path.join(SRC,'lay11.json')));LK={'E':'right','A':'se','S':'front','W':'left'};LROW={'E':0,'A':1,'S':2,'W':4}
fr['idleL']=[[im.copy() for im in row] for row in fr['idle']]
def spr(L):
    im=Image.new('RGBA',(96,96));p=im.load()
    for x,y,*c in L:p[48+x,48+y]=tuple(c)
    return im
fr['sw11']=[[]]
for k,dr in LK.items():
    fr[k+'walkL']=[[Image.open(f).convert('RGBA') for f in sorted(glob.glob(os.path.join(SRC,dr,'walk_l','*.png')))]]
    fr['idleL'][LROW[k]]=[Image.open(os.path.join(SRC,dr,'idle_l.png')).convert('RGBA')]
    fr['sw11'][0]+=[spr(LAY[dr]['sw']),spr(LAY[dr]['top'])]
x0=y0=999;x1=y1=0
for a in fr:
    for row in fr[a]:
        assert row and len(row)==len(fr[a][0]),a
        for im in row:
            b=im.getbbox()
            if not b:continue
            x0=min(x0,b[0]);y0=min(y0,b[1]);x1=max(x1,b[2]);y1=max(y1,b[3])
x0-=1;y0-=1;x1+=1;y1+=1;cw,ch=x1-x0,y1-y0
o="// Герой «Пробы боя» (PixelLab, 2026-12-24): латы, закрытый шлем, синий плащ. Собрано tools/heropack.py из docs/design/hero/blue — руками не править.\n"
o+="const FP_HERO={cw:%d,ch:%d,px:%d,py:%d,\n"%(cw,ch,PIVOT[0]-x0,PIVOT[1]-y0)
def wide(im,a,b): # граница не режет сапог: сдвигается наружу до пустого столбца у пола, но не дальше 5 точек
    A=im.getchannel('A').load();full=lambda x:any(A[x,y]>40 for y in range(70,80))
    def go(x,s):
        for i in range(6):
            if not full(x+s*i):return x+s*i
        return x
    return [go(a-1,-1)+1-x0,go(b,1)-x0]
def ste(e,F,l,r_): # опорные столбцы кадра: от пятки до носка; обе ноги на земле — от края до края; в полёте пусто
    r=[];n=len(F)
    for i in range(n):
        q=[v[i] for v,k in((e['near'],i/n),(e['far'],(i/n+.5)%1)) if k<e['duty']];r.append(wide(F[i],min(q)-l,max(q)+r_) if q else 0)
    return str(r).replace(' ','')
JOB=list(ANIM.items())+[(k+a,dict({'len':e['len'],'off':0},**({'st':ste(e,fr[k+a][0],*((6,12) if k=='E' else (12,6) if k=='W' else (6,9) if k in 'AD' else (9,6)))} if 'near' in e else {}))) for k,_,_,T in OWN for a,e in T.items()]+[(a,{}) for a in fr if a[-1]=='M' or a[-1]=='L' or a=='sw11']
for a,p in JOB:
    n=len(fr[a][0]);S=Image.new('RGBA',(cw*n,ch*len(fr[a])))
    for r,row in enumerate(fr[a]):
        for c,im in enumerate(row):S.paste(im.crop((x0,y0,x1,y1)),(c*cw,r*ch))
    cols=[c for _,c in S.getcolors(1<<20)];assert len(cols)<=256,a # цветов меньше 256 — храним с палитрой, без потерь
    ix={c:i for i,c in enumerate(cols)};P=Image.new('P',S.size);P.putdata([ix[c] for c in S.getdata()])
    P.putpalette([v for c in cols for v in c[:3]]);b=io.BytesIO();P.save(b,'PNG',optimize=True,transparency=bytes(c[3] for c in cols))
    assert list(Image.open(io.BytesIO(b.getvalue())).convert('RGBA').getdata())==list(S.getdata());open(os.path.join(SRC,a+'.png'),'wb').write(b.getvalue())
    o+=" %s:{n:%d,%ssrc:'data:image/png;base64,%s'},\n"%(a,n,''.join('%s:%s,'%kv for kv in p.items()),base64.b64encode(b.getvalue()).decode())
    print(a,n,'кадров, лист',S.size,len(b.getvalue()),'байт')
o+="};\n// Версия 1.1: где кулак в каждом кадре (от середины листа sw11), b — меч за телом\nconst FP_L11={"+','.join("%s:{k:%d,b:%d,idle:%s,walk:%s}"%(k,i,dr=='left',json.dumps([LAY[dr]['h'][0][0]-48,LAY[dr]['h'][0][1]-48]),json.dumps([[x-48,y-48] for x,y in LAY[dr]['h'][1:]]).replace(' ','')) for i,(k,dr) in enumerate(LK.items()))+"};\n"
open(os.path.join(R,'src/js/17k0-looks.js'),'w').write(o);print('клетка',cw,ch,'опора',PIVOT[0]-x0,PIVOT[1]-y0)
