import sys
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
M='/tmp/claude-0/s/447826742143/scratchpad/m3d/';D='/home/user/ash-depths/docs/design/hero/3d/'
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',s)
FB=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
BG=(34,32,36)
def fit(im,w,h):
    im=im.convert('RGBA');bb=im.getbbox();im=im.crop(bb) if bb else im
    k=min(w/im.width,h/im.height);return im.resize((max(1,int(im.width*k)),max(1,int(im.height*k))),Image.LANCZOS)
def cell(W,x,y,w,h,im,lab):
    d=ImageDraw.Draw(W);d.rectangle((x,y,x+w,y+h),fill=(46,43,48))
    t=fit(im,w-30,h-70);W.paste(t,(x+(w-t.width)//2,y+50+(h-70-t.height)//2),t)
    d.text((x+12,y+12),lab,font=FB(21),fill=(235,225,200))
R=sys.argv[1]
W=Image.new('RGB',(1640,2000),BG);d=ImageDraw.Draw(W)
d.text((24,18),'Герой в объёмной графике — первая проба',font=FB(40),fill=(255,240,200))
cw=314;y=90;h=500
ref=Image.open(D+'referens-speredi-bez-fona.png')
cells=[(ref,'Референс'),(Image.open(M+'meshy2/thumb.png'),'Meshy 7.5 — превью'),(Image.open(M+'tripo35b/thumb.png'),'Tripo 3.5 — превью'),(Image.open(M+R+'/v_fl.png'),'Tripo 2.5 — в Blender'),(Image.open(M+R+'/v_back.png'),'Tripo 2.5 — сзади')]
for i,(im,lab) in enumerate(cells):cell(W,20+i*(cw+8),y,cw,h,im,lab)
y+=h+16;d.text((24,y),'Tripo 2.5: восемь сторон под углом игры — одна модель, поворот без новых рисунков',font=FB(24),fill=(235,225,200));y+=40
names=['вниз','вниз-влево','влево','вверх-влево','вверх','вверх-вправо','вправо','вниз-вправо']
for i in range(8):
    im=fit(Image.open(M+R+'/g%d.png'%i),190,200);x=20+i*202;d.rectangle((x,y,x+196,y+250),fill=(46,43,48))
    W.paste(im,(x+(196-im.width)//2,y+10+(200-im.height)//2),im);d.text((x+10,y+218),names[i],font=F(20),fill=(200,195,180))
y+=270
d.text((24,y),'В игровом размере на экране телефона: слева объёмный, справа нынешний пиксельный',font=FB(24),fill=(235,225,200));y+=40
g=Image.open(M+'game.png').convert('RGB')
sp=Image.open(M+R+'/g0.png').convert('RGBA');bb=sp.getbbox();sp=sp.crop(bb)
k=200/sp.height;sp=sp.resize((int(sp.width*k),200),Image.LANCZOS)
sp=ImageEnhance.Brightness(sp).enhance(.82)
fx,fy=645-250,1418
sh=Image.new('RGBA',g.size,(0,0,0,0));ImageDraw.Draw(sh).ellipse((fx-62,fy-22,fx+62,fy+22),fill=(0,0,0,120));sh=sh.filter(ImageFilter.GaussianBlur(8));g.paste(sh,(0,0),sh)
g.paste(sp,(fx-sp.width//2-10,fy-sp.height+8),sp)
crop=g.crop((0,560,1290,1900));ph=g.resize((430,932),Image.LANCZOS)
W.paste(ph,(20,y));c2=crop.resize((1160,int(1340*1160/1290)),Image.LANCZOS);c2=c2.crop((0,150,1160,150+932));W.paste(c2,(460,y))
d.text((470,y+8),'тот же экран крупно',font=F(20),fill=(220,215,200))
W=W.crop((0,0,1640,y+932+20));W.save(sys.argv[2]);print(W.size)
