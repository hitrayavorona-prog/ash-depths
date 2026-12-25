import sys,math;sys.path.insert(0,'/home/user/ash-depths/docs/design/hero/blue/tools')
from PIL import Image,ImageDraw,ImageFont
import hold,strike_build as sb,ugly_study as ang,weapon_sprite as spr
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20);z=4
# наш меч как готовая картинка 1:1 (остриём вниз)
P=ang.sword((16,8),270);own=Image.new('RGBA',(32,48))
for q,c in P.items():own.putpixel(q,c)
OWN=spr.Weapon(own,(16.5,8.5),(16.5,8.5+5+ang.L),1.0)
pl=Image.open('/home/user/ash-depths/docs/design/hero/weapons/proba-legendarnyi-mech.png');LEG=spr.Weapon(pl,(15.5,13.2),(15.5,62.5),(62.5-20.5)/ang.L)
ROWS=(('НАШ МЕЧ — рисуется программой (как сейчас в игре)',lambda h,a:ang.sword(h,a)),('НАШ МЕЧ — как готовая картинка, подставленная новым способом',lambda h,a:OWN.draw(h,a)),('«ЛЕГЕНДАРНЫЙ» МЕЧ из PixelLab (1 генерация) — готовая картинка, подставлена тем же способом',lambda h,a:LEG.draw(h,a)))
if __name__=='__main__':
    W=Image.new('RGB',(9*104*z+40*z,3*(104*z+30)),ang.BG);d=ImageDraw.Draw(W);y=0
    for name,fn in ROWS:
        d.text((8,y+4),name+' · удар вправо, кадры 1–9',font=F,fill=(255,255,255));y+=30
        for i in range(1,10):
            b=Image.open('/home/user/ash-depths/docs/design/hero/blue/right/strike_src/%02d.png'%i).convert('RGBA');im=Image.new('RGBA',(128,116));im.paste(b,(0,20));h,a=sb.POSE[i];h=(h[0],h[1]+20)
            for p,c in fn(h,a).items():
                if 0<=p[0]<128 and 0<=p[1]<116:im.putpixel(p,c)
            c=im.crop((12,6,116,110)).resize((104*z,104*z),0);W.paste(c,((i-1)*104*z,y),c)
        y+=104*z
    m=pl.resize((32*z,64*z),0);W.paste(m,(9*104*z+4*z,2*(104*z+30)+40),m);d.text((9*104*z+2,2*(104*z+30)+8),'исходник',font=F,fill=(255,230,120))
    W.save('/home/user/ash-depths/docs/design/hero/show/oruzhie-gotovaya-kartinka.png')
