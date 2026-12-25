# ЭСКИЗ (в игру не идёт): одна постановка новой боевой стойки вправо (на основе «вес вперёд») и четыре состояния: без щита; щит ребром; небольшой разворот; умеренный разворот.
# Тела — PixelLab по нашему скелету (pixellab/stance_new), меч — наш (hold.sword), щит — объёмный (shield3d.py). Порядок слоёв: тело → щит → правое предплечье (маска) → меч и кисть.
import os,sys,math,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw,ImageFont
import hold,pose8draw as pd,shield3d as S3
R='../../pixellab/stance_new/';L=28.62;BG=(86,66,48);NB=(58,60,66)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22);f2=F.font_variant(size=16)
def pivot(src):
    b=Image.open('%s%s/frame_000.png'%(R,src)).getbbox();return ((b[0]+min(b[2],b[0]+30))//2+16,b[3]+8)
def make(c,sh=None,i=0,shadow=True): # c: {src,fist,ang,elbow}; sh: {yaw,at} или None
    body=Image.open('%s%s/frame_%03d.png'%(R,c['src'],i)).convert('RGBA');pv=pivot(c['src']);im=Image.new('RGBA',(128,112))
    if shadow:sd=Image.new('RGBA',(128,112));ImageDraw.Draw(sd).ellipse((pv[0]-17,pv[1]-9,pv[0]+21,pv[1]+2),fill=(20,14,10,110));im.alpha_composite(sd)
    im.alpha_composite(body,(16,8));p=im.load();h=(c['fist'][0]+16,c['fist'][1]+8)
    if sh:
        for q,col in S3.draw((sh['at'][0]+16,sh['at'][1]+8),sh['yaw']).items():
            if 0<=q[0]<128 and 0<=q[1]<112:p[q]=col
        e=c['elbow'];b=body.load();ax,ay,bx,by=e[0],e[1],c['fist'][0],c['fist'][1] # правое предплечье ближе к зрителю, чем щит: возвращаем его точки поверх
        for x in range(min(ax,bx)-5,max(ax,bx)+6):
            for y in range(min(ay,by)-5,max(ay,by)+6):
                t=max(0,min(1,((x-ax)*(bx-ax)+(y-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2)));d=math.hypot(x-ax-t*(bx-ax),y-ay-t*(by-ay))
                if d<=c.get('arm',3.6) and 0<=x<96 and 0<=y<96 and b[x,y][3]>0:p[x+16,y+8]=b[x,y]
    t=math.radians(c['ang']);V=(L*math.cos(t),-L*math.sin(t));st=hold.ST[hold.KIND]
    for (x,y),col in hold.sword(h,V,st).items():
        if 0<=x<128 and 0<=y<112:p[x,y]=col
    Fi=pd.fist(h)
    for q,col in Fi.items():p[q]=col
    hold.leather(im,h,h,V,st,Fi);return im
ROOM=[None]
def room(sprite,pv):
    if ROOM[0] is None:ROOM[0]=Image.open(R+'room.jpg').convert('RGB')
    k=4/1.93;x0,y0,w,h=236,176,250,170;bg=ROOM[0].crop((x0,y0,x0+w,y0+h)).resize((round(w*k),round(h*k)),Image.BICUBIC).convert('RGBA')
    s=sprite.resize((sprite.width*4,sprite.height*4),0);bg.alpha_composite(s,(round((304-x0)*k)-pv[0]*4,round((314-y0)*k)-pv[1]*4));return bg.convert('RGB')
def zoom(im,pv,z,bg=BG):
    q=im.crop((pv[0]-30,pv[1]-72,pv[0]+58,pv[1]+8)).resize((88*z,80*z),0);o=Image.new('RGB',q.size,bg);o.paste(q,(0,0),q);return o
def sheet(C,out,title):
    z=5;cw,ch=88*z,80*z;rw,rh=round(250*4/1.93),round(170*4/1.93);g2w=88*2+10;n=len(C['rows'])
    W=Image.new('RGB',(16+n*(cw+12)+8,60+ (ch+34) + (80*2+40) + (rh+34) + 20),(30,26,22));d=ImageDraw.Draw(W);d.text((12,8),title,font=F,fill=(240,192,96))
    for i,(name,key,sh) in enumerate(C['rows']):
        ox=16+i*(cw+12);oy=60
        if key=='idle':
            im=Image.new('RGBA',(128,112));sd=Image.new('RGBA',(128,112));ImageDraw.Draw(sd).ellipse((64-17,86-9,64+21,86+2),fill=(20,14,10,110));im.alpha_composite(sd);im.alpha_composite(Image.open('../right/idle.png').convert('RGBA'),(16,8));pv=(64,86);ns=Image.new('RGBA',(128,112));ns.alpha_composite(Image.open('../right/idle.png').convert('RGBA'),(16,8))
        elif key=='old':im=Image.open(os.environ['OLD']).convert('RGBA');pv=(63,95);ns=im
        else:c=C['body'][key];im=make(c,sh);pv=pivot(c['src']);ns=make(c,sh,shadow=False)
        d.text((ox,oy-4),name,font=f2,fill=(255,255,255));W.paste(zoom(im,pv,z),(ox,oy+18))
        y2=oy+18+ch+10;W.paste(zoom(im,pv,2,NB),(ox,y2));d.text((ox+88*2+8,y2+4),'игровой масштаб,',font=f2,fill=(200,190,170));d.text((ox+88*2+8,y2+24),'нейтральный фон',font=f2,fill=(200,190,170))
        y3=y2+80*2+14;r=room(ns,pv);r=r.crop((30,0,30+cw,r.height)) if r.width>cw else r;W.paste(r,(ox,y3))
    W.save(out);print(W.size)
if __name__=='__main__':
    C=json.load(open(R+(sys.argv[1] if len(sys.argv)>1 else 'var4.json')))
    sheet(C,'../../show/'+(sys.argv[2] if len(sys.argv)>2 else 'stoika-shchit-4.png'),'Новая боевая стойка вправо (на основе «вес вперёд»): без щита и три разворота щита. Статичные кадры, наш меч')
