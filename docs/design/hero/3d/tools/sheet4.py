from PIL import Image,ImageDraw,ImageFont
M='/tmp/claude-0/s/447826742143/scratchpad/m3d/';F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
rows=[('stance','Боевая стойка'),('slash','Удар мечом правой рукой'),('push','Толчок щитом'),('back','Шаг назад'),('hit','Получил удар'),('fall','Падение')]
C=200;W=Image.new('RGB',(C*8,90+len(rows)*(C+26)+60+2*(C+26)),(52,48,50));d=ImageDraw.Draw(W)
d.text((14,10),'Проба 4 · герой из трёх частей: тело + меч + щит · движения Meshy · направление вниз-вправо',font=F(22),fill=(240,230,200))
d.text((14,42),'Меч жёстко в правой кисти, щит жёстко на левом предплечье. Кадры 1–8 слева направо.',font=F(16),fill=(200,200,200))
y=80
def cell(p):
    im=Image.open(M+'set1/'+p+'.png');return im.resize((C,C),Image.LANCZOS)
for k,t in rows:
    d.text((10,y+2),t,font=F(17),fill=(240,230,200));y+=26
    for i in range(8):
        im=cell('%s_%d'%(k,i));W.paste(im,(i*C,y),im);d.text((i*C+6,y+4),str(i+1),font=F(13),fill=(150,150,150))
    y+=C
dn=['вниз','вниз-вправо','вправо','вверх-вправо','вверх','вверх-влево','влево','вниз-влево']
for k,t in (('dir','Стойка · восемь сторон с одной модели'),('hitdir','Середина удара · восемь сторон')):
    d.text((10,y+6),t,font=F(17),fill=(240,230,200));y+=30
    for i in range(8):
        im=cell('%s_%d'%(k,i));W.paste(im,(i*C,y),im);d.text((i*C+6,y+4),dn[i],font=F(13),fill=(170,170,170))
    y+=C
W.crop((0,0,C*8,y+6)).save('/home/user/ash-depths/docs/design/hero/3d/proba-4-geroj-iz-chastej.png');print(W.size,y)
