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
 'run':{'len':68,'duty':.37,'near':[53,46,40,34,32,34,38,43,48,51],'far':[36,40,45,49,53,55,48,42,36,34]}}
PIVOT=(48,78) # опора на исходном холсте 96×96: середина, линия земли под стопами
def rot(d): # стойка — один рисунок стороны: дышит он в игре (17k-trial.js), ноги и меч стоят
    if d=='east':return Image.open(os.path.join(SRC,'right/idle.png')).convert('RGBA') # с эталонным мечом (right/sword.py)
    im=Image.open(os.path.join(SRC,'rotations',d+'.png')).convert('RGBA');c=Image.new('RGBA',(96,96));c.paste(im,(16,16));return c
fr={a:[[Image.open(f).convert('RGBA') for f in sorted(glob.glob(os.path.join(SRC,a,d,'*.png')))] for d in DIRS] for a in ANIM if a!='idle'}
fr['idle']=[[rot(d)] for d in DIRS]
for a in EAST:
    fr[a][0]=[Image.new('RGBA',(96,96))]*len(fr[a][1]) # строка «вправо» пустая: для неё свой лист
    fr['E'+a]=[[Image.open(f).convert('RGBA') for f in sorted(glob.glob(os.path.join(SRC,'right',a,'*.png')))]]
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
def ste(e,n): # опорные столбцы кадра: от пятки до носка; обе ноги на земле — от края до края; в полёте пусто
    r=[]
    for i in range(n):
        q=[v[i] for v,k in((e['near'],i/n),(e['far'],(i/n+.5)%1)) if k<e['duty']];r.append([min(q)-6-x0,max(q)+12-x0] if q else 0)
    return str(r).replace(' ','')
JOB=list(ANIM.items())+[('E'+a,{'len':e['len'],'off':0,'st':ste(e,len(fr['E'+a][0]))}) for a,e in EAST.items()]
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
open(os.path.join(R,'src/js/17k0-looks.js'),'w').write(o+"};\n");print('клетка',cw,ch,'опора',PIVOT[0]-x0,PIVOT[1]-y0)
