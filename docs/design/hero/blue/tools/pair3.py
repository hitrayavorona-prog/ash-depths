# было / стало рядом, 60 кадров в секунду
import sys,os
from PIL import Image,ImageDraw
from vidf import f,N
A,B,ds,out=sys.argv[1],sys.argv[2],[int(x) for x in sys.argv[3].split(',')],sys.argv[4];os.makedirs(out,exist_ok=True)
for i in range(144):
    o=Image.new('RGB',(1082,len(ds)*478),'#17120e');D=ImageDraw.Draw(o)
    for c,d in enumerate(ds):
        for r,q in enumerate((A,B)):
            o.paste(Image.open('%s/0%d-%d.jpg'%(q,d,i)).crop((0,30,270,250)).resize((540,440),0),(r*542,c*478+38));D.text((r*542+10,c*478+5),N[d]+(': стало' if r else ': было'),font=f,fill='#f0c060' if r else '#a09078')
    o.save('%s/%03d.jpg'%(out,i),quality=93)
