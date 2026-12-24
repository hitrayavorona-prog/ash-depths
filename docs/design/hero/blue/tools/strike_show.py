# Раскадровка и кадры для видео. Запуск: python3 atk/show.py
import sys,os,glob,math,subprocess;sys.path.insert(0,'.');sys.path.insert(0,'atk')
import numpy as np
from PIL import Image,ImageDraw,ImageFont
import build
FN=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],20);f=lambda n:FN.font_variant(size=n)
OUT='/home/user/ash-depths/docs/design/hero/show/';RM='/home/user/ash-depths/docs/design/room/'
NAME=['стойка','замах','замах','замах · верх','взмах','КОНТАКТ','провод','провод','возврат','возврат','стойка']
TK=[0,2,2,3,2,4,3,3,3,3,0] # сколько шестидесятых долей секунды кадр на экране
SEQ=[i for i in range(1,10) for _ in range(TK[i])];T0=sum(TK[1:5]) # до контакта
F=[build.frame(i) for i in range(11)]
dum=Image.open(RM+'dum.png').convert('RGBA');bb=dum.getbbox();dum=dum.crop(bb);dum=dum.resize((round(dum.width*1.18),round(dum.height*1.18)),0)
def cell(i,Z,ghost=True,bg='#5b4636',X0=8,Y0=2,w=118,h=96):
    OY=build.OY;S=Image.new('RGBA',(128,96+OY),(0,0,0,0));d=ImageDraw.Draw(S);d.ellipse((48-14,78+OY-5,48+14,78+OY+3),fill=(0,0,0,70))
    if ghost:
        g=dum.copy();
        if ghost!=1:g.putalpha(g.split()[3].point(lambda a:int(a*ghost)))
        d.ellipse((95-13,78+OY-5,95+13,78+OY+3),fill=(0,0,0,50));S.alpha_composite(g,(95-g.width//2,78+OY-g.height))
    S.alpha_composite(F[i]);c=S.crop((X0,Y0,X0+w,Y0+h)).resize((w*Z,h*Z),0);o=Image.new('RGB',c.size,bg);o.paste(c,(0,0),c);return o
def board():
    Z=3;cw,chh=118*Z,96*Z;hd=40;top=92;W=Image.new('RGB',(4*cw+5*8,top+3*(chh+hd+8)),'#17120e');d=ImageDraw.Draw(W)
    d.text((12,10),'Удар мечом · вправо · раскадровка, вторая версия',font=f(30),fill='#f0c060')
    d.text((12,52),'Контакт клинка с целью — кадр 5, через %d мс от начала. Весь удар — %d мс.'%(round(T0*1000/60),round(len(SEQ)*1000/60)),font=f(19),fill='#d8ccb8')
    for i in range(11):
        x,y=8+(i%4)*(cw+8),top+(i//4)*(chh+hd+8);hit=i==5
        d.rectangle((x,y,x+cw-1,y+hd-1),fill='#8a1f1a' if hit else '#2a211a')
        t='Кадр %d · %s'%(i,NAME[i]) if i<10 else 'Дальше · стойка';d.text((x+8,y+8),t,font=f(20),fill='#fff' if hit else '#f0c060')
        if 0<i<10:
            m='%d мс'%round(TK[i]*1000/60);d.text((x+cw-8-d.textlength(m,font=f(18)),y+10),m,font=f(18),fill='#fff' if hit else '#b8ac98')
        W.paste(cell(i,Z,ghost=1 if hit else .28),(x,y+hd))
        if hit:d.rectangle((x-3,y-3,x+cw+2,y+hd+chh+2),outline='#ff5a48',width=4)
    x,y=8+3*(cw+8),top+2*(chh+hd+8);d.text((x+10,y+16),'Тёмная фигура справа —\nманекен на расстоянии\nодной клетки.\n\nСерп — путь острия,\nтолько во взмахе\nи в контакте.\n\nМеч во всех кадрах —\nодин и тот же рисунок.',font=f(19),fill='#d8ccb8',spacing=6)
    W.save(OUT+'udar-2-raskadrovka.png');print(W.size)
def ff(dir_,out):subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','60','-i',dir_+'/%04d.jpg','-c:v','libx264','-threads','4','-pix_fmt','yuv420p','-movflags','+faststart','-crf','17',out],check=True)
def big():
    Z=7;C=[cell(i,Z,ghost=.55) for i in range(11)];w,h=C[0].size;D='atk/vb';os.makedirs(D,exist_ok=True);[os.remove(x) for x in glob.glob(D+'/*.jpg')];n=0
    def put(i,t1,t2,red=False):
        nonlocal n;S=Image.new('RGB',(w,h+96),'#17120e');S.paste(C[i],(0,96));d=ImageDraw.Draw(S);d.text((14,10),t1,font=f(30),fill='#f0c060');d.text((14,54),t2,font=f(26),fill='#ff6a58' if red else '#d8ccb8')
        if red:d.rectangle((0,96,w-1,h+95),outline='#ff5a48',width=6)
        S.save(D+'/%04d.jpg'%n,quality=93);n+=1
    PH={1:'замах',2:'замах',3:'замах',4:'взмах',5:'КОНТАКТ',6:'провод',7:'провод',8:'возврат',9:'возврат'}
    for k in range(4):
        for _ in range(20):put(0,'Обычная скорость','удар раз в секунду, как в игре')
        for i in SEQ:put(i,'Обычная скорость','удар раз в секунду, как в игре')
        for _ in range(40-len(SEQ)+0):put(0,'Обычная скорость','удар раз в секунду, как в игре')
    for k in range(2):
        for _ in range(30):put(0,'Замедление в 8 раз','стойка')
        t=0
        for i in SEQ:
            for _ in range(8):put(i,'Замедление в 8 раз','%s · кадр %d · %d мс от начала'%(PH[i],i,int(t*1000/60)),i==5)
            t+=1
        for _ in range(30):put(0,'Замедление в 8 раз','стойка')
    ff(D,OUT+'udar-2-krupno.mp4');print('big',n)
def game():
    base=Image.open(RM+'base.png').convert('RGBA');D_=lambda cx,cy:(4+cx*47,78+cy*47);Y1=92;Hh=380;K=2
    hx,hy=D_(3.5,4.96);dx,dy=D_(4.5,4.95)
    yy,xx=np.mgrid[0:Hh*K,0:430*K]/K;cx,cy=D_(3.5,4.5);r=np.hypot(xx-cx,yy+Y1-cy)/47
    a1=np.clip((r-2)/4.5,0,1)[...,None]*.7;a2=np.clip(1-r/2.6,0,1)[...,None]*.16
    def lit(S):
        A=np.array(S.convert('RGB')).astype(float);A=A*(1-a1)+np.array((14,9,7))*a1;A=A*(1-a2)+np.array((255,170,90))*a2;return Image.fromarray(A.astype('uint8')).convert('RGBA')
    B0=base.crop((0,Y1,430,Y1+Hh));d=ImageDraw.Draw(B0);B0=lit(B0.resize((430*K,Hh*K),0))
    def fig(S,im,px,py,x,y,sw,a):
        sh=Image.new('RGBA',S.size);ImageDraw.Draw(sh).ellipse(((x-sw)*K,(y-Y1-5)*K,(x+sw)*K,(y-Y1+3)*K),fill=(0,0,0,a));S.alpha_composite(sh);S.alpha_composite(im.resize((im.width*K,im.height*K),0),(round((x-px)*K),round((y-Y1-py)*K)))
    fr={}
    for i in range(11):
        S=B0.copy();fig(S,dum,dum.width/2,dum.height,dx,dy,13,90);fig(S,F[i],48,78+build.OY,hx,hy,14,90);fr[i]=S.convert('RGB')
    Dd='atk/vg';os.makedirs(Dd,exist_ok=True);[os.remove(x) for x in glob.glob(Dd+'/*.jpg')];n=0
    for k in range(8):
        for i in SEQ+[0]*(60-len(SEQ)):fr[i].save(Dd+'/%04d.jpg'%n,quality=93);n+=1
    ff(Dd,OUT+'udar-2-masshtab.mp4');fr[5].save('atk/g5.png');print('game',n,fr[0].size)
if __name__=='__main__':
    a=sys.argv[1:] or ['board','big','game']
    for k in a:globals()[k]()
