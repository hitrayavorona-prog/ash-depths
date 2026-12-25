# ЭСКИЗ (в игру не идёт): отбор постановок новой боевой стойки вправо. Тела — PixelLab по НАШЕМУ скелету (pixellab/stance_new/<имя>), меч — наш (hold.sword), щит — кодом.
# Лист: увеличение без щита / со щитом + то же в комнате «Проба боя» рядом с манекеном (фон — снимок игры room.jpg) + наш обычный герой для сравнения роста.
import os,sys,math,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw,ImageFont
import hold,pose8draw as pd
R='../../pixellab/stance_new/';L=28.62;BG=(86,66,48)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22);f2=F.font_variant(size=16)
K=(8,7,10,255);B0=(21,21,38,255);B1=(30,35,54,255);B2=(42,49,70,255);B3=(65,65,95,255);G1=(214,160,64,255);G2=(150,104,40,255)
S1=(214,220,228,255);S2=(150,160,176,255);S3=(96,104,122,255);S4=(58,62,78,255)
def shield(c,w=7.0,h=25): # щит Ордена в три четверти: стальной обод, выпуклое синее поле, золотой шеврон; слева видна толщина (ребро) — щит стоит под углом к зрителю
    P={};cx,cy=c
    def inside(xx,yy):
        v=yy/h;hw=w if v<.42 else w*math.sqrt(max(0,1-((v-.42)/.58)**2.1));top=-(1-(xx/w)**2)*1.2+xx*.14
        return (yy>=top and yy<=h and abs(xx)<=hw),hw,top
    for yy in range(-2,h+2):
        for xx in range(-int(w)-4,int(w)+3):
            ok,hw,top=inside(xx,yy)
            if not ok:
                o2,_,_=inside(xx+2,yy-1) # ребро: тот же контур, сдвинутый влево-вниз
                if o2 and xx<0:P[(cx+xx,cy+yy)]=S4
                continue
            e=min(hw-abs(xx),yy-top)
            if e<1.7:col=S1 if (xx<0 and e<1.0) or yy-top<.9 else (S2 if xx<w*.4 else S3)
            else:
                u=xx/w;col=B3 if -.55<u<-.2 else (B2 if u<.25 else (B1 if u<.6 else B0))
                t=(yy-h*.52)-abs(xx)*.95
                if 0<=t<2.2 and abs(xx)<w-2.2:col=G1 if xx<1 else G2
            P[(cx+xx,cy+yy)]=col
    for q in {(x+i,y+j) for x,y in P for i,j in((1,0),(-1,0),(0,1),(0,-1))}-set(P):P[q]=K
    return P
def pivot(src):
    b=Image.open('%s%s/frame_000.png'%(R,src)).getbbox();return ((b[0]+min(b[2],b[0]+30))//2+16,b[3]+8)
def make(src,fist,ang,sh=None,i=0,shadow=True):
    body=Image.open('%s%s/frame_%03d.png'%(R,src,i)).convert('RGBA');pv=pivot(src);im=Image.new('RGBA',(128,112))
    if shadow:sd=Image.new('RGBA',(128,112));ImageDraw.Draw(sd).ellipse((pv[0]-17,pv[1]-9,pv[0]+19,pv[1]+2),fill=(20,14,10,110));im.alpha_composite(sd)
    im.alpha_composite(body,(16,8));p=im.load();h=(fist[0]+16,fist[1]+8)
    if sh:
        for q,c in shield((sh[0]+16,sh[1]+8)).items():
            if 0<=q[0]<128 and 0<=q[1]<112:p[q]=c
    t=math.radians(ang);V=(L*math.cos(t),-L*math.sin(t));st=hold.ST[hold.KIND]
    for (x,y),c in hold.sword(h,V,st).items():
        if 0<=x<128 and 0<=y<112:p[x,y]=c
    Fi=pd.fist(h)
    for q,c in Fi.items():p[q]=c
    hold.leather(im,h,h,V,st,Fi);return im
ROOM=None
def room(sprite,pv): # герой у манекена в комнате пробы боя: фон — снимок игры, спрайт в игровом размере (в снимке 1 точка героя = 1,93 точки; показано ×2)
    global ROOM
    if ROOM is None:ROOM=Image.open(R+'room.jpg').convert('RGB')
    k=4/1.93;x0,y0,w,h=236,196,250,150;bg=ROOM.crop((x0,y0,x0+w,y0+h)).resize((round(w*k),round(h*k)),Image.BICUBIC).convert('RGBA')
    s=sprite.resize((sprite.width*4,sprite.height*4),0);bg.alpha_composite(s,(round((304-x0)*k)-pv[0]*4,round((314-y0)*k)-pv[1]*4));return bg.convert('RGB')
def sheet(VAR,out,title):
    z=6;CW,CH=88,80;rw,rh=round(250*4/1.93),round(150*4/1.93);x0=16;colw=[CW*z,CW*z,rw,rw];gap=12
    W=Image.new('RGB',(x0+sum(colw)+gap*4+8,(len(VAR)+1)*(CH*z+48)+60),(30,26,22));d=ImageDraw.Draw(W);d.text((12,8),title,font=F,fill=(240,192,96))
    def put(im,c,oy,cap=None):
        ox=x0+sum(colw[:c])+gap*c;W.paste(im,(ox,oy+(CH*z-im.height)//2 if im.height<CH*z else oy))
        if cap:d.text((ox,oy-22),cap,font=f2,fill=(255,255,255))
    def zoom(im,pv):
        q=im.crop((pv[0]-30,pv[1]-72,pv[0]+58,pv[1]+8)).resize((CW*z,CH*z),0);bg=Image.new('RGB',q.size,BG);bg.paste(q,(0,0),q);return bg
    oy=60+26 # верхний ряд: действующий герой
    idle=Image.new('RGBA',(128,112));idle.alpha_composite(Image.open('../right/idle.png').convert('RGBA'),(16,8));old=Image.open(os.environ['OLD']).convert('RGBA')
    sd=Image.new('RGBA',(128,112));ImageDraw.Draw(sd).ellipse((64-17,86-9,64+19,86+2),fill=(20,14,10,110));sd.alpha_composite(idle);idle=sd
    put(zoom(idle,(64,86)),0,oy,'сейчас: обычная стойка (для сравнения роста)');put(zoom(old,(63,95)),1,oy,'сейчас: боевая стойка (резерв)')
    put(room(Image.open('../right/idle.png').convert('RGBA'),(48,78)),2,oy,'сейчас: обычная стойка в комнате');put(room(old,(63,95)),3,oy,'сейчас: боевая стойка в комнате')
    for r,(name,src,fist,ang,sh) in enumerate(VAR):
        oy=60+26+(r+1)*(CH*z+48);pv=pivot(src);d.text((x0,oy-44),name,font=F,fill=(240,192,96))
        a=make(src,fist,ang);b=make(src,fist,ang,sh);put(zoom(a,pv),0,oy,'без щита');put(zoom(b,pv),1,oy,'со щитом')
        put(room(make(src,fist,ang,shadow=False),pv),2,oy,'в комнате, без щита');put(room(make(src,fist,ang,sh,shadow=False),pv),3,oy,'в комнате, со щитом')
    W.save(out);print(W.size)
if __name__=='__main__':
    VAR=json.load(open(R+(sys.argv[1] if len(sys.argv)>1 else 'var3.json')))
    sheet(VAR,'../../show/'+(sys.argv[2] if len(sys.argv)>2 else 'stoika-otbor.png'),'Новая боевая стойка вправо — отбор: три постановки с разным распределением веса (статичные кадры, наш меч)')
