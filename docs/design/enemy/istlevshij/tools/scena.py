# Истлевший в настоящей комнате пробы боя: кадры сцены, видео (ffmpeg), раскадровки. Игру не трогает, генераций не тратит.
# Подложка src/fon-komnata.png — вырезка снимка игры (../knight/tools/room_shot.js, кадр l2: герой в (12.6;14.0) смотрит влево), точки экрана телефона.
# Свет: та же формула, что в игре (src/js/15-render.js): темнота от 2 до 6,5 клетки от героя до 0,7 цвета (14,9,7) и тёплый свет (255,170,90) 0,16 в пределах 2,6 клетки.
# Никаких вспышек, следов и тряски: только тело, меч и тень под ногами.
import os,sys,math,json,subprocess,shutil
import numpy as np
from PIL import Image,ImageDraw,ImageFont
import oruzhie as O
T=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(T);SHOW=R+'/show'
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';FN='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
F=lambda n,b=1:ImageFont.truetype(FB if b else FN,n)
Z=3;CELL=47*Z;HERO=(944,465);LIGHT_C=(944,423);FLOOR=465      # в точках подложки: середина героя и низ его стоп; пол врага — та же линия
AX,AY=O.PAD[0]+45,O.PAD[1]+81                                   # опорная точка на холсте слоя: середина тела и низ стоп
VR=np.array((14,9,7),np.float32);LT=np.array((255,170,90),np.float32);MG=260
_bg=None
def bg():
    global _bg
    if _bg is None:
        b=Image.open(R+'/src/fon-komnata.png').convert('RGBA');_bg=Image.new('RGBA',(b.width+2*MG,b.height+2*MG),(10,8,8,255));_bg.paste(b,(MG,MG))
    return _bg
_built=set();_sp={}
def spr(clip,i):
    if clip not in _built:O.build(clip);_built.add(clip)
    k=(clip,i)
    if k not in _sp:
        im=Image.open(f'{R}/out/{clip}/{i:02d}.png').convert('RGBA');_sp[k]=im.resize((im.width*Z,im.height*Z),Image.NEAREST)
    return _sp[k]
def lit(s,px,py):
    a=np.asarray(s).astype(np.float32);h,w=a.shape[:2];yy,xx=np.mgrid[0:h,0:w]
    r=np.hypot(xx+px-LIGHT_C[0],yy+py-LIGHT_C[1])/CELL
    d=(0.7*np.clip((r-2)/4.5,0,1))[...,None];t=(0.16*np.clip(1-r/2.6,0,1))[...,None]
    rgb=a[...,:3]*(1-d)+VR*d;rgb=rgb*(1-t)+LT*t;a[...,:3]=rgb
    return Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA')
def frame(items,crop):
    """items: [(clip,i,x)] — x в точках подложки (середина тела); crop — рамка в точках подложки"""
    im=bg().copy()
    for clip,i,x in items:
        s=spr(clip,i);px=int(round(x-AX*Z));py=int(round(FLOOR-AY*Z))
        sa=84 if clip!='A-smert-nazad' else max(0,84-22*i)          # упавшее тело тени под ногами не оставляет
        if sa:sh=Image.new('RGBA',(104,40),(0,0,0,0));ImageDraw.Draw(sh).ellipse((2,4,102,36),fill=(0,0,0,sa));im.alpha_composite(sh,(int(x)-56+MG,FLOOR-25+MG))
        im.alpha_composite(lit(s,px,py),(px+MG,py+MG))
    return im.crop((crop[0]+MG,crop[1]+MG,crop[2]+MG,crop[3]+MG)).convert('RGB')
# ---------- расписания ----------
TEMPO={'быстрый':dict(w=[60,70,170,35],k=60,hit=[70,90],miss=[60,90,180,110,100]),
       'средний':dict(w=[90,110,300,50],k=70,hit=[90,110],miss=[80,110,280,140,120]),
       'тяжёлый':dict(w=[130,160,560,60],k=80,hit=[110,140],miss=[100,130,420,170,140])}
AT='B3-ataka-a';ST='B2-stoika';WK='C5-nastup-12'
def ataka(x,tempo='средний',hit=True):
    """[(clip,i,x,мс,подпись)] — от стойки до возврата в стойку. Кадры клипа: 1 стойка, 2 отвод, 3 замах, 4 задержка, 5 начало удара, 6 КОНТАКТ, 7 пронос, 8 провал, 9 зависание, 10–11 подъём, 12 стойка"""
    p=TEMPO[tempo];w=p['w'];L=[(AT,1,x,w[0],'замах'),(AT,2,x,w[1],'замах'),(AT,3,x,w[2],'замах'),(AT,4,x,w[3],'удар'),(AT,5,x,p['k'],'удар: кадр контакта')]
    if hit:L+=[(AT,6,x,p['hit'][0],'возврат'),(AT,10,x,p['hit'][1],'возврат')]
    else:
        m=p['miss'];L+=[(AT,6,x,m[0],'промах: пронос'),(AT,7,x,m[1],'промах: провалился'),(AT,8,x,m[2],'промах: открыт'),(AT,9,x,m[3],'промах: поднимается'),(AT,10,x,m[4],'промах: поднимается')]
    return L
def stoika(x,ms,cap='боевая стойка'):
    L=[];seq=[4,5,6,5];t=0;k=0
    while t<ms:
        d=min(180,ms-t);L.append((ST,seq[k%4],x,d,cap));t+=d;k+=1
    return L
def walk(x0,x1,tf,step_px,cap='сближение',clip=None):
    """шаг без скольжения: за один кадр рисунка тело проходит step_px точек рисунка (из замера стоп по скелету)"""
    clip=clip or WK;v=step_px*Z/tf;n=len(O.frames(clip));dur=(x1-x0)/v;L=[];t=0
    while t<dur:
        d=min(1000/60,dur-t);L.append((clip,int(t/tf)%n,x0+v*t,d,cap));t+=d
    return L
def cap_bar(w,text,sub=''):
    b=Image.new('RGB',(w,54),(20,18,22));d=ImageDraw.Draw(b);d.text((14,8),text,font=F(26),fill=(240,214,150))
    if sub:
        fs=20
        while fs>12 and 14+d.textlength(text,font=F(26))+20+d.textlength(sub,font=F(fs,0))+14>w:fs-=1
        tw=d.textlength(sub,font=F(fs,0));d.text((w-tw-14,15+(20-fs)//2),sub,font=F(fs,0),fill=(170,160,150))
    return b
def expand(tl,slow=1,fps=60):
    """расписание → по одному ключу на кадр видео"""
    L=[];t=0.0;acc=0.0
    for clip,i,x,ms,cap in tl:
        acc+=ms*slow
        while t<acc-1e-6:L.append((clip,i,x,cap));t+=1000/fps
    return L
def video(name,tl,crop,slow=1,scale=1,note='',fps=60):
    video_multi(name,[('',tl,crop)],slow=slow,scale=scale,note=note,fps=fps)
def video_multi(name,panels,slow=1,scale=1,note='',fps=60,vertical=True,head=''):
    """panels: [(заголовок,расписание,рамка)] — несколько сцен в одном видео (друг под другом), каждая со своим расписанием"""
    tmp=f'/tmp/claude-0/s/447826742143/scratchpad/ist/v_{name}';shutil.rmtree(tmp,ignore_errors=True);os.makedirs(tmp)
    E=[expand(tl,slow,fps) for _,tl,_ in panels];N=max(len(e) for e in E);cache=[{} for _ in panels]
    def pim(p,key):
        c=cache[p]
        if key not in c:
            if len(c)>40:c.clear()
            clip,i,x,cap=key;ttl,_,crop=panels[p];im=frame([(clip,i,x)],crop)
            if scale!=1:im=im.resize((im.width*scale,im.height*scale),Image.NEAREST)
            n=len(O.frames(clip));sub=' · '.join(v for v in ((f'кадр {i+1} из {n}' if clip==AT else ''),(f'замедление ×{slow}' if slow!=1 else ''),note) if v)
            fr=Image.new('RGB',(im.width,im.height+54+(40 if ttl else 0)),(20,18,22));y=0
            if ttl:ImageDraw.Draw(fr).text((14,6),ttl,font=F(24),fill=(236,226,204));y=40
            fr.paste(im,(0,y));fr.paste(cap_bar(im.width,cap,sub),(0,y+im.height));c[key]=fr
        return c[key]
    k=0;last=None;lastim=None
    for f in range(N):
        keys=tuple((e[f] if f<len(e) else e[-1]) for e in E);keys=tuple((c,i,round(x),cp) for c,i,x,cp in keys)
        if keys!=last:
            ims=[pim(p,kk) for p,kk in enumerate(keys)];hh=54 if head else 0
            W=max(i.width for i in ims);H=sum(i.height for i in ims)+hh;W+=W%2;H+=H%2;fr=Image.new('RGB',(W,H),(20,18,22));y=hh
            if head:ImageDraw.Draw(fr).text((14,10),head,font=F(26),fill=(240,214,150))
            for i in ims:fr.paste(i,(0,y));y+=i.height
            last=keys;lastim=fr
        lastim.save(f'{tmp}/{k:05d}.png',compress_level=1);k+=1
    out=f'{SHOW}/{name}.mp4'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(fps),'-i',f'{tmp}/%05d.png','-c:v','libx264','-pix_fmt','yuv420p','-crf','15','-preset','medium','-movflags','+faststart',out],check=True)
    shutil.rmtree(tmp,ignore_errors=True);print(out,lastim.size,k,'кадров',round(k/fps,1),'сек.',os.path.getsize(out)//1024,'КБ')
if __name__=='__main__':
    xa=HERO[0]-int(1.35*CELL)
    frame([(ST,5,xa)],(120,120,1180,640)).save('/tmp/claude-0/s/447826742143/scratchpad/ist/sc1.png')
    frame([('A-pokoj',0,xa-3*CELL),(ST,5,xa)],(120,120,1180,640)).save('/tmp/claude-0/s/447826742143/scratchpad/ist/sc2.png');print('ok')
