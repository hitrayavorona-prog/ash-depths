# Сверка: куда приходит клинок в кадре контакта и где манекен, для всех мест, откуда игра разрешает удар «вправо»
import json,math,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFont
import glob
R='/home/user/ash-depths/';CS=47;REACH=1.45;NEAR=0.80
A=np.asarray(Image.open('A.png').convert('RGB')).astype(int);B=np.asarray(Image.open('B.png').convert('RGB')).astype(int)
M=(np.abs(A-B).sum(2)>24)            # манекен (с полоской здоровья) в окне 3×3,5 клетки; центр клетки манекена = (1.5*CS, 2*CS)
ys,xs=np.nonzero(M);print('манекен: точки x',xs.min()-1.5*CS,xs.max()-1.5*CS,'y',ys.min()-2*CS,ys.max()-2*CS)
# полоску здоровья убираем: она выше головы — берём строки, где ширина > 0, начиная с первой строки после разрыва
rows=np.nonzero(M.any(1))[0];gap=[i for i in range(1,len(rows)) if rows[i]-rows[i-1]>1];top=rows[gap[-1]] if gap else rows[0];M[:top]=False
ys,xs=np.nonzero(M);bx=(xs.min()-1.5*CS,xs.max()-1.5*CS,ys.min()-2*CS,ys.max()-2*CS);print('манекен без полоски: x %.0f..%.0f y %.0f..%.0f (от центра клетки)'%bx)
# клинок в кадре контакта (холст 96, опора 48,78): кулак (71,47), угол −14°, длина меча 28.62; лезвие — от гарды (≈5 точек от кулака) до острия
FIST=(71,47);ANG=-14;L=32.62   # остриё — 32,62 точки от кулака (сверено с кадром 05.png: x=103, y=55)
def blade(hx,hy,t0=5):   # точки лезвия на экране, в точках; (hx,hy) — место героя в клетках относительно центра манекена
    fx=hx*CS+(FIST[0]-48);fy=(hy+.46)*CS+(FIST[1]-78);P=[]
    for t in np.arange(t0,L+.01,.5):P.append((fx+t*math.cos(math.radians(ANG)),fy-t*math.sin(math.radians(ANG))))
    return P
def test(hx,hy):
    P=blade(hx,hy);hit=0;best=1e9
    for x,y in P:
        ix,iy=int(round(x+1.5*CS)),int(round(y+2*CS))
        if 0<=ix<M.shape[1] and 0<=iy<M.shape[0] and M[iy,ix]:hit+=1
    if not hit:
        tx,ty=P[-1];d=np.hypot(xs-(tx+1.5*CS),ys-(ty+2*CS));best=d.min()
    return hit/2,best          # сколько точек лезвия легло на манекен; иначе — зазор от острия до манекена
out=[]
print('прямо слева (угол 0):')
for d in (0.8,0.9,1.0,1.1,1.2,1.3,1.4,1.45):h,g=test(-d,0);print('  дистанция %.2f: на манекене %4.1f точек лезвия%s'%(d,h,'' if h else ', зазор %.1f точки'%g))
print('по краям сектора:')
for a in (-22.5,-15,-7.5,0,7.5,15,22.5):
    s=[]
    for d in (0.8,1.0,1.2,1.45):
        h,g=test(-d*math.cos(math.radians(a)),-d*math.sin(math.radians(a)));s.append('%.2f: %s'%(d,('%.0f т.'%h) if h else ('мимо %.0f'%g)))
    print('  угол %+5.1f° (%s): '%(a,'цель ниже героя' if a>0 else 'цель выше героя' if a<0 else 'прямо'),' | '.join(s))
# карта: каждое место героя, откуда удар считается «вправо»
Z=6;G=Image.new('RGB',(int(3.4*CS*Z),int(3*CS*Z)+90),'#17120e');d=ImageDraw.Draw(G);FN=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],20)
ox,oy=int(2.2*CS*Z),int(1.5*CS*Z)+90   # центр клетки манекена на картинке
tot=ok=edge=0
for iy in range(-70,71,2):
    for ix in range(-150,-70,2):
        hx,hy=ix/100,iy/100;dist=math.hypot(hx,hy);ang=math.degrees(math.atan2(-hy,-hx))
        if dist>REACH or dist<NEAR or abs(ang)>22.5:continue
        h,g=test(hx,hy);tot+=1;c='#3fa34d' if h>=4 else '#d9a441' if (h>0 or g<=2) else '#c0392b';ok+=h>=4;edge+=(0<h<4 or (h==0 and g<=2))
        d.rectangle((ox+hx*CS*Z-5,oy+hy*CS*Z-5,ox+hx*CS*Z+5,oy+hy*CS*Z+5),fill=c)
dm=Image.fromarray((A*M[:,:,None]).astype('uint8')).convert('RGBA');dm.putalpha(Image.fromarray((M*255).astype('uint8')));dm=dm.resize((dm.width*Z,dm.height*Z),0);G.paste(dm,(ox-int(1.5*CS*Z),oy-2*CS*Z),dm)
d.ellipse((ox-REACH*CS*Z,oy-REACH*CS*Z,ox+REACH*CS*Z,oy+REACH*CS*Z),outline='#f0c060',width=2)
d.text((12,10),'Удар вправо: откуда клинок на рисунке достаёт манекен',font=FN.font_variant(size=26),fill='#f0c060')
d.text((12,44),'Квадрат — место героя. Зелёный: клинок лёг на манекен. Жёлтый: едва касается.',font=FN.font_variant(size=16),fill='#d8ccb8')
d.text((12,66),'Красный: на рисунке мимо, а урон проходит. Дуга — граница зоны попадания (1,45 клетки).',font=FN.font_variant(size=16),fill='#d8ccb8')
G.save('zona.png');print('мест всего',tot,'клинок на манекене',ok,'едва',edge,'мимо',tot-ok-edge,'| доля: %.0f%% / %.0f%% / %.0f%%'%(100*ok/tot,100*edge/tot,100*(tot-ok-edge)/tot))
