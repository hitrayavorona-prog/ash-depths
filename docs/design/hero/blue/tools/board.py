import glob
from PIL import Image,ImageDraw,ImageFont
D='/home/user/ash-depths/docs/design/hero/blue/';f=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],20)
N={'right':'вправо','left':'влево','se':'вниз-вправо','sw':'вниз-влево','nw':'вверх-влево','ne':'вверх-вправо'};M={'walk':'Шаг','wide':'Широкий шаг','run':'Бег'}
def sheet(R,out):
    Z=2;W,H=78*Z,72*Z;im=Image.new('RGB',(12*W+10,len(R)*(H+30)),'#5b4636');d=ImageDraw.Draw(im)
    for j,(k,g) in enumerate(R):
        y=j*(H+30);d.rectangle((0,y,im.width,y+29),fill='#17120e');d.text((8,y+3),M[g]+' '+N[k],font=f,fill='#f0c060')
        for i,p in enumerate(sorted(glob.glob(D+k+'/'+g+'/[0-9]*.png'))):
            s=Image.open(p).convert('RGBA').crop((9,12,87,84)).resize((W,H),0);im.paste(s,(i*W+5,y+30),s);d.text((i*W+12,y+34),str(i),font=f,fill='#d8c7a4')
    im.save(out)
O='/home/user/ash-depths/docs/design/hero/show/'
sheet([('right','walk'),('left','walk'),('right','wide'),('left','wide'),('right','run'),('left','run')],O+'boka-24e.png')
sheet([(k,g) for k in('se','sw','nw','ne') for g in('walk','wide') if (k,g)!=('ne','walk')],O+'diagonali-24e.png')
