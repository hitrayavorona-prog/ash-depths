#!/usr/bin/env python3
# «Герой Б» (опыт 2026-12-25): движения PixelLab как есть, только вправо. Собирает кадры из docs/design/hero/pixellab/geroi-b/ в один лист → src/js/17k3-herob.js
import os,io,base64,json
from PIL import Image
R=os.path.join(os.path.dirname(__file__),'..','docs','design','hero','pixellab','geroi-b')
ROWS=[('idle','breathing-idle'),('w1','walk'),('w6','walking-3'),('w10','walking-7'),('w16','walking-8-frames'),('atk','strike-pmm'),('st','fight-stance-idle-8-frames'),('hurt','taking-punch'),('die','falling-back-death')]
F={k:[Image.open(os.path.join(R,n,f)).convert('RGBA') for f in sorted(os.listdir(os.path.join(R,n)))] for k,n in ROWS}
bb=[96,96,0,0]
for fr in F.values():
    for im in fr:
        b=im.split()[3].getbbox();bb=[min(bb[0],b[0]),min(bb[1],b[1]),max(bb[2],b[2]),max(bb[3],b[3])]
cw,ch=bb[2]-bb[0],bb[3]-bb[1];n=max(len(v) for v in F.values())
S=Image.new('RGBA',(cw*n,ch*len(ROWS)),(0,0,0,0))
for r,(k,_) in enumerate(ROWS):
    for c,im in enumerate(F[k]):S.paste(im.crop(tuple(bb)),(c*cw,r*ch))
b=io.BytesIO();S.save(b,'PNG',optimize=True)
meta={'cw':cw,'ch':ch,'px':44-bb[0],'py':79-bb[1],'rows':{k:[r,len(F[k])] for r,(k,_) in enumerate(ROWS)},'names':{k:n for k,n in ROWS},'hit':6,'len':44}
out="/* собрано tools/herobpack.py — руками не править */\nconst FP_HB="+json.dumps(meta,ensure_ascii=False)+";FP_HB.src='data:image/png;base64,"+base64.b64encode(b.getvalue()).decode()+"';\n"
open(os.path.join(os.path.dirname(__file__),'..','src','js','17k3-herob.js'),'w').write(out)
print('лист',S.size,'ячейка',cw,ch,'байт',len(b.getvalue()))
