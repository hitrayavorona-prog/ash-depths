# ЭСКИЗ (в игру не идёт): новая боевая стойка вправо — кисть у пояса, оружие вперёд; со щитом и без. Тело — наш же кадр гибрида без оружия (taking-punch/01): ноги расставлены, правая кисть у пояса, левая рука вперёд.
# Генераций нет. Кадры тел без оружия берутся из weapon_layers.py (WTMP/0/...)
import os,sys,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw,ImageFont
import hold,pose8draw as pd,weapon_layers as WL
T=os.environ.get('WTMP','/tmp/claude-0/s/447826742143/scratchpad/wl');L=28.62;BG=(86,66,48)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22);f2=F.font_variant(size=15)
FIST=(69,67) # правая кисть у пояса в кадре taking-punch/01
ANG={'a':15,'c':15,'b':30} # угол оружия в новой стойке: мечи 15°, топор 30° (головка впереди и ниже шлема)
K=(8,7,10,255);B1=(30,35,54,255);B2=(42,49,70,255);B3=(58,55,86,255);G1=(214,160,64,255);G2=(150,104,40,255)
def shield(c=(81,66)): # рыцарский щит Ордена: тёмно-синий с золотой каймой и шевроном; виден в три четверти (узкий)
    P={};cx,cy=c
    for y in range(-12,14):
        w=5.2 if y<3 else 5.2*(1-((y-3)/11.5)**1.6) # сужение к острию
        sk=-y*.10 # лёгкий наклон: верх ближе к врагу
        for x in range(-8,9):
            d=x-sk
            if abs(d)<=w:
                e=w-abs(d);col=G1 if (e<1.05 or y<-10.9) else (B2 if d<-.5 else B1)
                if col!=G1 and abs((y-2)-abs(d)*.9)<.8 and abs(d)<3.4:col=G1 # шеврон остриём вверх, ниже клинка
                if col==G1 and d>1:col=G2
                P[(cx+x,cy+y)]=col
    for q in {(x+i,y+j) for x,y in P for i,j in((1,0),(-1,0),(0,1),(0,-1))}-set(P):P[q]=K
    return P
def new(k,sh):
    im=Image.new('RGBA',(128,112));im.paste(Image.open(T+'/0/hy/taking-punch/01.png').convert('RGBA'),(0,0));p=im.load()
    if sh:
        for q,c in shield().items():p[q]=c
    a=ANG[k];t=math.radians(a);V=(L*math.cos(t),-L*math.sin(t));st=hold.ST[hold.KIND]
    S=WL.REAL(FIST,V,st) if k=='a' else WL.FN[k]((FIST[0]+(math.cos(t)*4 if k=='b' else 0),FIST[1]-(math.sin(t)*4 if k=='b' else 0)),a,1)
    for (x,y),c in S.items():
        if 0<=x<128 and 0<=y<112:p[x,y]=c
    Fi=pd.fist(FIST)
    for q,c in Fi.items():p[q]=c
    if k=='a':hold.leather(im,FIST,FIST,V,st,Fi)
    return im
def old(k):return Image.open('%s/%s/hy/stance2-near/00.png'%(T,k)).convert('RGBA')
def crop(im,pv):return im.crop((pv[0]-34,pv[1]-76,pv[0]+62,pv[1]+6)) # 96×82, опора ног в одной точке
if __name__=='__main__':
    R=[('a','наш меч'),('c','декоративный меч (гарда уже)'),('b','топор')];z=6;CW,CH=96,82;gw=CW*2+16
    W=Image.new('RGB',(3*(CW*z+gw+16)+16,len(R)*(CH*z+40)+78),(30,26,22));d=ImageDraw.Draw(W)
    d.text((12,8),'Эскиз новой боевой стойки — вправо, статичный кадр (не анимация). Слева в каждой паре — игровой масштаб, справа — увеличение',font=F,fill=(240,192,96))
    for c,t in enumerate(('как сейчас (резерв)','новая — без щита','новая — со щитом')):d.text((16+c*(CW*z+gw+16),44),t,font=F,fill=(255,255,255))
    for r,(k,name) in enumerate(R):
        oy=78+r*(CH*z+40);d.text((16,oy+CH*z+8),name,font=f2,fill=(240,230,210))
        for c in range(3):
            im=crop(old(k),(63,95)) if c==0 else crop(new(k,c==2),(60,93));ox=16+c*(CW*z+gw+16)
            g=im.resize((CW*2,CH*2),0);bg=Image.new('RGB',(gw-8,CH*z),BG);bg.paste(g,(0,CH*z-CH*2-40),g);W.paste(bg,(ox,oy))
            q=im.resize((CW*z,CH*z),0);bg=Image.new('RGB',q.size,BG);bg.paste(q,(0,0),q);W.paste(bg,(ox+gw,oy))
    W.save('../../show/stoika-novaya-eskiz.png');print(W.size)
