# Собирает листы героя для «Пробы боя» из кадров PixelLab и пишет src/js/17k0-looks.js.
# Запуск: python3 tools/heropack.py  (кадры лежат в docs/design/hero/blue/<движение>/<сторона>/*.png)
# Строки листа — стороны по кругу от «вправо» по часовой: В, ЮВ, Ю, ЮЗ, З, СЗ, С, СВ. Столбцы — кадры.
import base64,glob,io,os
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');SRC=os.path.join(R,'docs/design/hero/blue')
DIRS=['east','south-east','south','south-west','west','north-west','north','north-east']
# len — длина полного цикла (два шага) в клетках, замерена по ходу стопы на земле; off — сдвиг, чтобы шаг и бег ставили одну и ту же ногу
ANIM={'idle':{},'walk':{'len':1.15,'off':0},'run':{'len':1.5,'off':0}}
PIVOT=(48,78) # опора на исходном холсте 96×96: середина, линия земли под стопами
fr={a:[[Image.open(f).convert('RGBA') for f in sorted(glob.glob(os.path.join(SRC,a,d,'*.png')))] for d in DIRS] for a in ANIM}
x0=y0=999;x1=y1=0
for a in fr:
    for row in fr[a]:
        assert row and len(row)==len(fr[a][0]),a
        for im in row:
            b=im.getbbox();x0=min(x0,b[0]);y0=min(y0,b[1]);x1=max(x1,b[2]);y1=max(y1,b[3])
x0-=1;y0-=1;x1+=1;y1+=1;cw,ch=x1-x0,y1-y0
o="// Герой «Пробы боя» (PixelLab, 2026-12-24): латы, закрытый шлем, синий плащ. Собрано tools/heropack.py из docs/design/hero/blue — руками не править.\n"
o+="const FP_HERO={cw:%d,ch:%d,px:%d,py:%d,\n"%(cw,ch,PIVOT[0]-x0,PIVOT[1]-y0)
for a,p in ANIM.items():
    n=len(fr[a][0]);S=Image.new('RGBA',(cw*n,ch*8))
    for r,row in enumerate(fr[a]):
        for c,im in enumerate(row):S.paste(im.crop((x0,y0,x1,y1)),(c*cw,r*ch))
    cols=[c for _,c in S.getcolors(1<<20)];assert len(cols)<=256,a # цветов меньше 256 — храним с палитрой, без потерь
    ix={c:i for i,c in enumerate(cols)};P=Image.new('P',S.size);P.putdata([ix[c] for c in S.getdata()])
    P.putpalette([v for c in cols for v in c[:3]]);b=io.BytesIO();P.save(b,'PNG',optimize=True,transparency=bytes(c[3] for c in cols))
    assert list(Image.open(io.BytesIO(b.getvalue())).convert('RGBA').getdata())==list(S.getdata());open(os.path.join(SRC,a+'.png'),'wb').write(b.getvalue())
    o+=" %s:{n:%d,%ssrc:'data:image/png;base64,%s'},\n"%(a,n,''.join('%s:%s,'%kv for kv in p.items()),base64.b64encode(b.getvalue()).decode())
    print(a,n,'кадров, лист',S.size,len(b.getvalue()),'байт')
open(os.path.join(R,'src/js/17k0-looks.js'),'w').write(o+"};\n");print('клетка',cw,ch,'опора',PIVOT[0]-x0,PIVOT[1]-y0)
