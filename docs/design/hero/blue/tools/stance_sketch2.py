# ЭСКИЗ (в игру не идёт): три постановки новой боевой стойки вправо (А, Б, В) — тела нарисованы PixelLab по НАШЕМУ скелету (pixellab/stance_new), меч — наш (hold.sword), щит — кодом.
import os,sys,math,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw,ImageFont
import hold,pose8draw as pd
R='../../pixellab/stance_new/';L=28.62;BG=(86,66,48)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22);f2=F.font_variant(size=15)
K=(8,7,10,255);B0=(21,21,38,255);B1=(30,35,54,255);B2=(42,49,70,255);B3=(65,65,95,255);G1=(214,160,64,255);G2=(150,104,40,255)
S1=(214,220,228,255);S2=(150,160,176,255);S3=(96,104,122,255)
def shield(c,w=7.0,h=25): # рыцарский щит Ордена в три четверти: стальной обод, выпуклое синее поле, золотой шеврон. c — центр верхнего края
    P={};cx,cy=c
    for yy in range(-2,h+2):
        v=yy/h
        hw=w if v<.42 else w*math.sqrt(max(0,1-((v-.42)/.58)**2.1)) # половина ширины: прямые бока, круглое сужение к острию
        for xx in range(-int(w)-2,int(w)+3):
            top=-(1-(xx/w)**2)*1.2+xx*.14 # верх чуть выгнут, дальний (правый) край выше — перспектива
            if yy<top or yy>h or abs(xx)>hw:continue
            e=min(hw-abs(xx),yy-top)
            if e<1.7:col=S1 if (xx<0 and e<1.0) or yy-top<.9 else (S2 if xx<w*.4 else S3) # стальной обод, блик слева и сверху
            else:
                u=xx/w;col=B3 if -.55<u<-.2 else (B2 if u<.25 else (B1 if u<.6 else B0)) # выпуклое поле: блик слева от середины, тень справа
                t=(yy-h*.52)-abs(xx)*.95
                if 0<=t<2.2 and abs(xx)<w-2.2:col=G1 if xx<1 else G2 # шеврон остриём вверх
            P[(cx+xx,cy+yy)]=col
    for q in {(x+i,y+j) for x,y in P for i,j in((1,0),(-1,0),(0,1),(0,-1))}-set(P):P[q]=K
    return P
def make(src,fist,ang,sh=None,i=0):
    body=Image.open('%s%s/frame_%03d.png'%(R,src,i)).convert('RGBA');b=body.getbbox();im=Image.new('RGBA',(128,112))
    sd=Image.new('RGBA',(128,112));ImageDraw.Draw(sd).ellipse((b[0]+16-3,b[3]+8-11,b[0]+16+33,b[3]+8+2),fill=(20,14,10,110));im.alpha_composite(sd) # тень на полу, как в игре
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
def sheet(VAR,out,title,old=None):
    z=6;CW,CH=92,80;gw=CW*2+12;cols=2;x0=16+(CW*2+CW*z+40 if old else 0)
    W=Image.new('RGB',(x0+cols*(CW*z+gw+16)+8,len(VAR)*(CH*z+44)+84),(30,26,22));d=ImageDraw.Draw(W);d.text((12,8),title,font=F,fill=(240,192,96))
    for c,t in enumerate(('без щита','со щитом')):d.text((x0+c*(CW*z+gw+16),46),t,font=F,fill=(255,255,255))
    if old:d.text((16,46),'как сейчас (резерв)',font=F,fill=(255,255,255))
    for r,(name,src,fist,ang,sh) in enumerate(VAR):
        oy=84+r*(CH*z+44);d.text((16,oy+CH*z+8),name,font=f2,fill=(240,230,210))
        if old and r==0:
            im=Image.open(old).convert('RGBA');im=im.crop((63-34,95-74,63+58,95+6));q=im.resize((CW*z,CH*z),0);bg=Image.new('RGB',q.size,BG);bg.paste(q,(0,0),q);g=im.resize((CW*2,CH*2),0);bg.paste(g,(4,CH*z-CH*2-8),g);W.paste(bg,(16,oy))
        for c in range(2):
            im=make(src,fist,ang,sh if c else None);b=Image.open('%s%s/frame_000.png'%(R,src)).getbbox();pv=((b[0]+min(b[2],b[0]+34))//2+16,b[3]+8)
            im=im.crop((pv[0]-30,pv[1]-74,pv[0]+62,pv[1]+6));ox=x0+c*(CW*z+gw+16)
            g=im.resize((CW*2,CH*2),0);bg=Image.new('RGB',(gw-8,CH*z),BG);bg.paste(g,(0,CH*z-CH*2-8),g);W.paste(bg,(ox,oy))
            q=im.resize((CW*z,CH*z),0);bg=Image.new('RGB',q.size,BG);bg.paste(q,(0,0),q);W.paste(bg,(ox+gw,oy))
    W.save(out);print(W.size)
if __name__=='__main__':
    VAR=json.load(open(R+'var.json'))
    sheet(VAR,'../../show/stoika-ABV-eskiz.png','Новая боевая стойка вправо — три постановки тела, наш меч (статичные кадры). В паре: слева игровой масштаб, справа увеличение',old=os.environ.get('OLD'))
