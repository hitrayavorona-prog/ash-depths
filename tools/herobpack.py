#!/usr/bin/env python3
# «Герой Б» (опыт 2026-12-25): движения PixelLab как есть, только вправо. Собирает кадры из docs/design/hero/pixellab/geroi-b/ в один лист → src/js/17k3-herob.js
import os,io,base64,json
from PIL import Image
R=os.path.join(os.path.dirname(__file__),'..','docs','design','hero','pixellab','geroi-b')
def pack(ROWS,src,px,py,name,extra):
    F={k:[Image.open(f).convert('RGBA') for f in sorted(__import__('glob').glob(os.path.join(src,n,'*.png')))] for k,n in ROWS}
    bb=[999,999,0,0]
    for fr in F.values():
        for im in fr:
            b=im.split()[3].getbbox();bb=[min(bb[0],b[0]),min(bb[1],b[1]),max(bb[2],b[2]),max(bb[3],b[3])]
    cw,ch=bb[2]-bb[0],bb[3]-bb[1];n=max(len(v) for v in F.values());S=Image.new('RGBA',(cw*n,ch*len(ROWS)),(0,0,0,0))
    for r,(k,_) in enumerate(ROWS):
        for c,im in enumerate(F[k]):S.paste(im.crop(tuple(bb)),(c*cw,r*ch))
    b=io.BytesIO();S.save(b,'PNG',optimize=True)
    meta={'cw':cw,'ch':ch,'px':px-bb[0],'py':py-bb[1],'rows':{k:[r,len(F[k])] for r,(k,_) in enumerate(ROWS)},'names':{k:n for k,n in ROWS}};meta.update(extra)
    print(name,'лист',S.size,'ячейка',cw,ch,'байт',len(b.getvalue()))
    return "const "+name+"="+json.dumps(meta,ensure_ascii=False)+";"+name+".src='data:image/png;base64,"+base64.b64encode(b.getvalue()).decode()+"';\n"
P=os.path.join(os.path.dirname(__file__),'..','docs','design','hero','pixellab')
out="/* собрано tools/herobpack.py — руками не править */\n"
# «Герой Б»: PixelLab как есть (меч нарисован сервисом)
out+=pack([('idle','breathing-idle'),('walk','walking-7'),('atk','strike-pmm'),('st','fight-stance-idle-8-frames'),('hurt','taking-punch'),('die','falling-back-death')],os.path.join(P,'geroi-b'),46,79,'FP_HB',{'hit':6,'len':{'walk':44,'run':44}})
# гибрид: тело PixelLab без меча + наш меч в кулаке; удар — наш (FP_ATK)
out+=pack([('idle','breathing-idle'),('walk','walking-7'),('run','running-6-frames'),('st','stance2-near'),('hurt','taking-punch'),('die','falling-back-death')],os.path.join(P,'gibrid','out'),63,95,'FP_HY',{'len':{'walk':30,'run':76}})
# гибрид лицом влево (2026-12-25): те же движения, меч в ближней руке
out+=pack([('idle','breathing-idle'),('walk','walking-7'),('run','running-6-frames'),('st','stance2-near'),('hurt','taking-punch'),('die','falling-back-death')],os.path.join(P,'gibrid','out_w'),63,95,'FP_HYW',{'len':{'walk':30,'run':76}})
out+=pack([('idle','breathing-idle'),('walk','walking-7'),('run','running-6-frames'),('st','stance2-near'),('hurt','taking-punch'),('die','falling-back-death')],os.path.join(P,'gibrid','out_wn'),63,95,'FP_HYN',{'len':{'walk':30,'run':76}})
open(os.path.join(os.path.dirname(__file__),'..','src','js','17k3-herob.js'),'w').write(out)
