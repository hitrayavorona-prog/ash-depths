from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
M='/tmp/claude-0/s/447826742143/scratchpad/m3d/';FB=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
K=0.97
def prep(p):
    sp=Image.open(p).convert('RGBA');sp=sp.resize((int(sp.width*K),int(sp.height*K)),Image.LANCZOS)
    a=sp.getchannel('A');rgb=ImageEnhance.Color(ImageEnhance.Contrast(sp.convert('RGB')).enhance(1.15)).enhance(1.2).filter(ImageFilter.UnsharpMask(2,90,2));sp=rgb.convert('RGBA');sp.putalpha(a)
    o=a.filter(ImageFilter.MaxFilter(5));ol=Image.new('RGBA',sp.size,(12,10,16,255));ol.putalpha(o);ol.paste(sp,(0,0),sp);return ol
g=Image.open(M+'game.png').convert('RGB')
def put(p,fx,fy=1418):
    sp=prep(p);sh=Image.new('RGBA',g.size,(0,0,0,0));ImageDraw.Draw(sh).ellipse((fx-66,fy-24,fx+66,fy+24),fill=(0,0,0,120));sh=sh.filter(ImageFilter.GaussianBlur(8));g.paste(sh,(0,0),sh)
    # опорная точка: центр кадра по x, земля = низ кадра минус поле
    cx=sp.width//2;gy=int(sp.height*0.5+ (1.85*0.5*0.835)*sp.height/(1.85*2.1))  # проекция уровня пола
    g.paste(sp,(fx-cx,fy-gy),sp)
put(M+'big/st.png',160);put(M+'big/w.png',400);put(M+'big/h.png',1010)
c=g.crop((0,1080,1290,1600));d=ImageDraw.Draw(c)
for x,t in((70,'стойка'),(320,'замах'),(590,'пиксельный'),(940,'удар')):d.text((x,470),t,font=FB(24),fill=(240,230,200))
c.save('/home/user/ash-depths/docs/design/hero/3d/proba-4-v-igrovom-razmere.png');print(c.size)
