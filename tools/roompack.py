# Комната «Пробы боя»: выбранный владельцем рисунок Б (разбитый пол и земля) → src/js/17k1-room.js
# Запуск: python3 tools/roompack.py. Рисунок — docs/design/room/room.py: 1 точка = 1 точка героя, клетка 47 точек.
import sys,os,io,base64
import numpy as np
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');sys.path.insert(0,os.path.join(R,'docs/design/room'))
import room
C,TOP,PADX=room.C,room.TOP,room.PADX;KIND,SEED='B',8;UP=30 # колонна выше своей клетки не больше чем на UP
over=[];orig=room.pillar
def pillar(O,kind,r,x,y): # та же колонна отдельно: рисуется поверх героя, когда он за ней
    st=r.bit_generator.state;Z=np.full(O.shape,-1000.);orig(Z,kind,r,x,y);r.bit_generator.state=st
    m=(Z[y-UP:y+C-1,x:x+C]>=0).all(2);assert not (Z[:y-UP]>=0).any();over.append((x,y,m));orig(O,kind,r,x,y)
room.pillar=pillar
O=np.clip(room.paint(KIND,SEED),0,255).astype('uint8');O=O[:TOP+room.RH+20]
def png(im,n):
    P=im.quantize(n,method=Image.Quantize.MEDIANCUT if im.mode=='RGB' else Image.Quantize.FASTOCTREE,dither=0);b=io.BytesIO();P.save(b,'PNG',optimize=True);return b.getvalue()
base=png(Image.fromarray(O),200)
Q=np.array(Image.open(io.BytesIO(base)).convert('RGB')) # колонны берём из готового листа: цвета совпадают точь-в-точь
over=[np.dstack([Q[y-UP:y+C-1,x:x+C],m*255]).astype('uint8') for x,y,m in over]
o=Image.new('RGBA',(C*2,UP+C-1));[o.paste(Image.fromarray(q),(i*C,0)) for i,q in enumerate(over)];_b=io.BytesIO();o.save(_b,'PNG',optimize=True);ob=_b.getvalue()
js="// Комната «Пробы боя» (владелец выбрал вариант Б, 2026-12-24): разбитый пол, земля, обломки колонн. Собрано tools/roompack.py из docs/design/room/room.py — руками не править.\n"
js+="const FP_ROOM={c:%d,top:%d,pad:%d,up:%d,\n src:'data:image/png;base64,%s',\n col:'data:image/png;base64,%s'};\n"%(C,TOP,PADX,UP,base64.b64encode(base).decode(),base64.b64encode(ob).decode())
open(os.path.join(R,'src/js/17k1-room.js'),'w').write(js);print(O.shape,len(base),len(ob),'байт')
o.resize((C*8,(UP+C-1)*4),0).save(os.path.join(R,'docs/design/room/kolonny.png'));Image.open(io.BytesIO(base)).convert('RGB').save(os.path.join(R,'docs/design/room/base.png'))
