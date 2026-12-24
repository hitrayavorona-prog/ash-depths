from PIL import Image,ImageDraw,ImageFont
import glob,os,sys
F=lambda s:ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],s)
f,g=F(24),F(20);N=['Вправо','Вниз-вправо','Лицом','Вниз-влево','Влево','Вверх-влево','Спиной','Вверх-вправо']
def a():
    os.makedirs('vF',exist_ok=True)
    for i in range(144):
        o=Image.new('RGB',(1082,4*478),'#17120e');D=ImageDraw.Draw(o)
        for r,d in enumerate((2,1,3,5)):
            for c,q in enumerate(('fP','fR')):
                o.paste(Image.open('%s/0%d-%d.jpg'%(q,d,i)).crop((0,30,270,250)).resize((540,440),0),(c*542,r*478+38));D.text((c*542+10,r*478+5),N[d]+(': стало' if c else ': было'),font=f,fill='#f0c060' if c else '#a09078')
        o.save('vF/%03d.jpg'%i,quality=95)
def b():
    os.makedirs('vN',exist_ok=True)
    P=[(5,0,0),(6,1,0),(7,2,0),(4,0,1),(0,2,1),(3,0,2),(2,1,2),(1,2,2)]
    for i in range(144):
        o=Image.new('RGB',(816,3*252),'#17120e');D=ImageDraw.Draw(o)
        for d,c,r in P:o.paste(Image.open(sys.argv[2]+'/0%d-%d.jpg'%(d,i)).crop((0,30,270,250)),(c*273,r*252+30));D.text((c*273+8,r*252+4),N[d],font=g,fill='#f0c060')
        o.save('vN/%03d.jpg'%i,quality=96)
{'a':a,'b':b}[sys.argv[1]]()
