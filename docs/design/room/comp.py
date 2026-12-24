# комната + манекен + герой + свет факела по формуле игры + шапка и джойстик с настоящего экрана
import numpy as np,sys
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import glob
C=47;TOP=78;Y0=241-TOP;NOW=Image.open('now.png').convert('RGB') # пол начинается там же, где сейчас
B='/home/user/ash-depths/docs/design/hero/blue/'
def put(S,im,px,py,x,y): # опора (px,py) рисунка в точку комнаты
    S.alpha_composite(im,(int(x-px),int(y-py)))
def big(im,k):return im.resize((round(im.width*k),round(im.height*k)),0)
def scene(k,hero=('front','idle'),hp=(4.5,7.5),head=True):
    raw=Image.open(k+'_raw.png').convert('RGBA');S=Image.new('RGBA',(430,932),(8,6,5,255));S.paste(raw,(0,Y0))
    D=lambda cx,cy:(4+cx*C,241+cy*C);S=S.resize((1290,2796),0)
    def fig(im,px,py,x,y,z,sw,a):
        sh=Image.new('RGBA',S.size);ImageDraw.Draw(sh).ellipse(((x-sw)*3,(y-5)*3,(x+sw)*3,(y+3)*3),fill=(0,0,0,a));S.alpha_composite(sh);S.alpha_composite(big(im,3*z),(round((x-px*z)*3),round((y-py*z)*3)))
    d=Image.open('dum.png').convert('RGBA');b=d.getbbox();x,y=D(4.5,4.95);fig(d,(b[0]+b[2])/2,b[3],x,y,1.18,13,90)
    A=np.array(S.convert('RGB')).astype(float);yy,xx=np.mgrid[0:2796,0:1290]/3;cx,cy=D(*hp);r=np.hypot(xx-cx,yy-cy)/C
    a=np.clip((r-2)/4.5,0,1)[...,None]*.7;A=A*(1-a)+np.array((14,9,7))*a
    a=np.clip(1-r/2.6,0,1)[...,None]*.16;A=A*(1-a)+np.array((255,170,90))*a
    S=Image.fromarray(A.astype('uint8')).convert('RGBA')
    him=Image.open(B+hero[0]+'/'+hero[1]+'.png').convert('RGBA');x,y=D(hp[0],hp[1]+.46);sh=Image.new('RGBA',S.size);ImageDraw.Draw(sh).ellipse(((x-14)*3,(y-5)*3,(x+14)*3,(y+3)*3),fill=(0,0,0,90));S.alpha_composite(sh);S.alpha_composite(big(him,3),(round((x-48)*3),round((y-78)*3)))
    O=S.convert('RGB')
    if head:O.paste(NOW.crop((0,0,1290,182)),(0,0))
    return O
if __name__=='__main__':
    f=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],40)
    N={'A':'А. Старые плиты','B':'Б. Разбитый пол, земля','C':'В. Плиты Ордена и круг'};O={}
    for k in 'ABC':O[k]=scene(k);O[k].crop((0,0,1290,2340)).save('pol-%s.png'%k.lower())
    W=Image.new('RGB',(1300*2+20,2*1890),'#0c0906');D=ImageDraw.Draw(W)
    for i,(im,t) in enumerate([(NOW,'Сейчас')]+[(O[k],N[k]) for k in 'ABC']):
        x,y=i%2*1320,i//2*1890;W.paste(im.crop((0,480,1290,2300)),(x,y+64));D.text((x+16,y+8),t,font=f,fill='#f0c060')
    W.save('pol-vse.png');W.resize((W.width//2,W.height//2),Image.LANCZOS).save('v.png')
