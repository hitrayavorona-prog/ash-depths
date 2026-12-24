# «Вверх-вправо», широкий шаг: дальняя (левая) рука в кадрах 5–8 берётся из кадра 4, где у неё верная толщина. Ноги, плащ, шлем и правая рука не меняются
import glob,os
from PIL import Image,ImageDraw,ImageFont
R='/tmp/claude-0/s/447826742143/scratchpad/hero2/ab/ne/wide/'
K=(0,0,0,255);T=(0,0,0,0)
F=[Image.open(R+'%02d.png'%i).convert('RGBA') for i in range(12)]
DY={4:0,5:1,6:2,7:2,8:1} # на сколько строк ниже корпус
def B(i,y): # чёрная линия между рукой и плащом
    y-=DY[i]
    if i==4:return 38 if y<=36 else 37 if y<=44 else 36
    return 38 if y<=35 else 36 if y<=50 else 35
def fix(i):
    im=F[i].copy()
    if i not in DY or i==4:return im
    p=im.load();s=F[4].load();dy=DY[i];top=30+dy
    for y in range(top,60):
        for x in range(18,B(i,y)):p[x,y]=T
    for y in range(30,54):
        Y=y+dy;d=B(i,Y)-B(4,y)
        for x in range(18,B(4,y)+1):
            if s[x,y][3]>40 and x+d<=B(i,Y):p[x+d,Y]=s[x,y]
    # ткань, которую раньше закрывала толстая рука: край плаща ровно идёт от кисти до нетронутого низа
    y1=next(y for y in range(56,66) if any(p[x,y][3]>40 for x in range(28,34)) and p[34,y][3]>40);x1=min(x for x in range(24,40) if p[x,y1][3]>40)
    for y in range(44+dy,y1):
        L=round(34+(x1-34)*(y-44-dy)/(y1-44-dy));b=B(i,y)
        c=next(p[x,y] for x in range(b+1,50) if p[x,y][3]>40 and p[x,y][2]>50)
        for x in range(L,b+2):
            if p[x,y][3]<40 or y>50+dy or (x>=b and sum(p[x,y][:3])<60):p[x,y]=K if x==L else c
    return im
if __name__=='__main__':
    G=[fix(i) for i in range(12)];os.makedirs('ne_new',exist_ok=True);[g.save('ne_new/%02d.png'%i) for i,g in enumerate(G)]
    f=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],18);Z=7;w,h=52,70
    W=Image.new('RGB',(6*w*Z,2*(h*Z+34)),'#7a6a5a');d=ImageDraw.Draw(W)
    for r,(t,L) in enumerate((('Сейчас',F),('Исправлено',G))):
        for c,i in enumerate(range(4,10)):
            X,Y=c*w*Z,r*(h*Z+34);d.rectangle((X,Y,X+w*Z,Y+33),fill='#17120e');d.text((X+8,Y+6),'%s, кадр %d'%(t,i),font=f,fill='#f0c060');s=L[i].crop((20,12,20+w,12+h)).resize((w*Z,h*Z),0);W.paste(s,(X,Y+34),s)
    W.save('v.png')
    A=[]
    for t in range(54): # цикл 0,6 с на скорости 2,0
        i=int(t/30/.598*12)%12;q=Image.new('RGB',(2*w*8+8,h*8+34),'#6a5645');e=ImageDraw.Draw(q)
        for c,(nm,L) in enumerate((('Сейчас',F),('Исправлено',G))):
            X=c*(w*8+8);e.rectangle((X,0,X+w*8,33),fill='#17120e');e.text((X+8,6),nm,font=f,fill='#f0c060');u=L[i].crop((20,12,20+w,12+h)).resize((w*8,h*8),0);q.paste(u,(X,34),u)
        q.save('film6/n%03d.png'%t)
