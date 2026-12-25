# Лист удара мечом для «Пробы боя»: кадры docs/design/hero/blue/right/strike/01..09.png -> src/js/17k2-strike.js
# Кадры шире и выше обычных (клинок уходит вверх и вправо), поэтому у листа своя клетка и своя опора.
import os,io,base64
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));D=R+'/docs/design/hero/blue/right/strike/'
PIVOT=(48,78+16) # опора героя на холсте удара: тот же низ стоп, холст выше на 16 точек
TK=[2,2,3,2,4,3,3,3,3] # сколько шестидесятых долей секунды кадр на экране; контакт — кадр с номером HIT
HIT=4
MISS={4:9,5:10,6:11} # при промахе вместо кадров контакта и провода — они же со следом клинка и чуть глубже (клинок прошёл свободно)
HITS={5:12,6:13,7:14} # при попадании по твёрдому — клинок упёрся: меч остаётся у линии контакта и возвращается без низкого провода
def pack(D,PIVOT):
    F=[Image.open(D+'%02d.png'%i).convert('RGBA') for i in range(1,10)]+[Image.open(D+n).convert('RGBA') for n in('05m.png','06m.png','07m.png','06h.png','07h.png','08h.png')]
    x0=y0=999;x1=y1=0
    for im in F:
        b=im.getbbox();x0=min(x0,b[0]);y0=min(y0,b[1]);x1=max(x1,b[2]);y1=max(y1,b[3])
    x0-=1;y0-=1;x1+=1;y1+=1;cw,ch=x1-x0,y1-y0
    S=Image.new('RGBA',(cw*len(F),ch))
    for i,im in enumerate(F):
        assert all(a in(0,255) for a in im.getchannel('A').getdata()),'полупрозрачные точки в кадре %d'%(i+1)
        S.paste(im.crop((x0,y0,x1,y1)),(i*cw,0))
    b=io.BytesIO();S.save(b,'PNG',optimize=True);b=b.getvalue()
    return "{cw:%d,ch:%d,px:%d,py:%d,n:%d,tk:%s,hit:%d,ms:%s,hs:%s,src:'data:image/png;base64,%s'}"%(cw,ch,PIVOT[0]-x0,PIVOT[1]-y0,len(TK),str(TK).replace(' ',''),HIT,str(MISS).replace(' ',''),str(HITS).replace(' ',''),base64.b64encode(b).decode())
o="// Собирает tools/strikepack.py — руками не править. Удар мечом по сторонам (0 — вправо, 4 — влево, правой рукой: tools/strike_left.py): клетка, опора, длительность кадров в 1/60 с, номер кадра контакта\n"
o+="const FP_ATK={0:%s,\n4:%s};\n"%(pack(D,PIVOT),pack(R+'/docs/design/hero/blue/left/strike/',(78,78+30)))
open(R+'/src/js/17k2-strike.js','w').write(o)
