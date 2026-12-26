from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
M='/tmp/claude-0/s/447826742143/scratchpad/m3d/'
FB=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
def prep(p,tune):
    sp=Image.open(p).convert('RGBA');sp=sp.crop(sp.getbbox());k=200/sp.height
    if tune:sp=sp.resize((int(sp.width*k*1.12),200),Image.LANCZOS)
    else:sp=sp.resize((int(sp.width*k),200),Image.LANCZOS)
    if tune:
        a=sp.getchannel('A');rgb=ImageEnhance.Color(ImageEnhance.Contrast(sp.convert('RGB')).enhance(1.3)).enhance(1.35)
        rgb=rgb.filter(ImageFilter.UnsharpMask(2,120,2));sp=rgb.convert('RGBA');sp.putalpha(a)
        pad=8;c=Image.new('RGBA',(sp.width+2*pad,sp.height+2*pad),(0,0,0,0));c.paste(sp,(pad,pad),sp)
        o=c.getchannel('A').filter(ImageFilter.MaxFilter(7));ol=Image.new('RGBA',c.size,(14,12,18,255));ol.putalpha(o);ol.paste(c,(0,0),c);sp=ol
    else:sp=ImageEnhance.Brightness(sp).enhance(.82)
    return sp
g=Image.open(M+'game.png').convert('RGB')
def put(sp,fx,fy=1418):
    sh=Image.new('RGBA',g.size,(0,0,0,0));ImageDraw.Draw(sh).ellipse((fx-62,fy-22,fx+62,fy+22),fill=(0,0,0,120));sh=sh.filter(ImageFilter.GaussianBlur(8));g.paste(sh,(0,0),sh)
    g.paste(sp,(fx-sp.width//2-10,fy-sp.height+8),sp)
put(prep(M+'r_tripo25b/g0.png',0),150);put(prep(M+'r_tripo25b/t0.png',1),395)
c=g.crop((0,1100,1290,1560));d=ImageDraw.Draw(c)
for x,t in((40,'объёмный как есть'),(290,'объёмный: свет и обводка'),(570,'пиксельный')):d.text((x,340 if x!=290 else 380),t,font=FB(24),fill=(240,230,200))
c.save(M+'game3.png');c.resize((430,153),Image.LANCZOS).save(M+'game3s.png');print(c.size)
