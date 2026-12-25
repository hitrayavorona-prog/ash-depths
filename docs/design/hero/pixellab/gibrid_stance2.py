# Боевая стойка гибрида (владелец 2026-12-25, выбран №3): меч в поднятом переднем кулаке шаблона, клинок 122° (вверх-назад над шлемом), забрало открыто.
# fix=True — поправка владельца: кисть на 2–3 точки вперёд от лица (наклон предплечья), рука высветлена под латную, чтобы читался хват.
# Тело — шаблон стойки PixelLab; кулак ищется по пикселям кадра, меч не «плавает». Пока только для показа, в игре нет.
import sys,os,math
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);sys.path.insert(0,os.path.join(H,'..','blue','tools'))
from PIL import Image
import hold,gibrid_build as G
N='fight-stance-idle-8-frames';ANG=122
def arm_fix(body):
    # дальняя рука — всё правее шлема (x>=59) выше локтя (y<=38): наклон вперёд до 3 точек у кулака и стальные тона вместо чёрной перчатки
    b=body.load();out=body.copy();o=out.load();Y0,Y1=22,38
    ys=[y for y in range(Y0,Y1+1) if any(b[x,y][3]>128 for x in range(59,96))];top=min(ys)
    for y in ys:
        for x in range(59,96):o[x,y]=(0,0,0,0)
    for y in ys:
        s=round(3*(Y1-y)/(Y1-top)) if y<Y1-2 else 0
        for x in range(59,93):
            c=b[x,y]
            if c[3]<=128:continue
            l=(c[0]*3+c[1]*6+c[2])/10
            k=5 if y<=top+6 else 14 # кулак в шаблоне почти чёрный — высветляем смелее
            if l>k: # не контур
                t=min(1,(l-k)/(40 if k==5 else 70))**.7;c=(int(58+t*120),int(64+t*122),int(88+t*112),255)
            o[x+s,y]=c
        if s: # зазор у шлема не оставляем дырой в плече: ниже середины дотягиваем контур
            if y>=32:
                for x in range(59,59+s):o[x,y]=b[59,y] if b[59,y][3]>128 else (0,0,0,0)
    return out
def fistpos(body):
    a=body.split()[3].load();P=[(x,y) for y in range(20,40) for x in range(96) if a[x,y]>128];mx=max(x for x,y in P);Q=[(x,y) for x,y in P if x>=mx-5]
    return (round(sum(x for x,y in Q)/len(Q)),round(sum(y for x,y in Q)/len(Q)))
def frame(i,ang=ANG,fix=False,dx=1,dy=0):
    body=Image.open(os.path.join(G.R,'src',N,'%02d.png'%i)).convert('RGBA')
    if fix:body=arm_fix(body)
    f=fistpos(body);h=(f[0]+dx+16,f[1]+dy+16);im=Image.new('RGBA',(128,112));im.paste(body,(16,16));p=im.load()
    t=math.radians(ang);V=(G.L*math.cos(t),-G.L*math.sin(t))
    for (x,y),c in hold.sword(h,V,hold.ST[hold.KIND]).items():
        if 0<=x<128 and 0<=y<112:p[x,y]=c
    b=body.load() # пальцы поверх рукояти
    for y in range(f[1]-2,f[1]+3):
        for x in range(f[0]-2,f[0]+3):
            if b[x,y][3]>128:p[x+16,y+16]=b[x,y]
    return im
def near(tag='stance2-near',ang=140,dx=2,dy=-3):
    # ВЫБОР ВЛАДЕЛЬЦА для игры (2026-12-25): меч в правой (ближней) руке, клинок назад над плечом, идёт перед шлемом.
    import pose8draw as pd
    if G.WS:ang=180-ang;dx=-dx
    ks=sorted(k for k in G.KP if k.startswith(N+'/'));W=[G.KP[k][G.ARM[1]] for k in ks];mx=sum(w[0] for w in W)/8;my=sum(w[1] for w in W)/8
    out=os.path.join(G.R,G.OUT,tag);os.makedirs(out,exist_ok=True)
    for k,w in zip(ks,W):
        h=(round(mx+(w[0]-mx)*.6)+dx+16,round(my+(w[1]-my)*.6)+dy+16) # кулак: сглаженное дыхание, без дрожи
        body=Image.open(os.path.join(G.R,G.SRC,k+'.png')).convert('RGBA');im=Image.new('RGBA',(128,112))
        bh=G.WS and not G.WN
        if not bh:im.paste(body,(16,16))
        p=im.load();t=math.radians(ang);V=(G.L*math.cos(t),-G.L*math.sin(t));st=hold.ST[hold.KIND]
        for (x,y),c in hold.sword(h,V,st).items():
            if 0<=x<128 and 0<=y<112:p[x,y]=c
        if bh: # влево: правая рука дальняя — меч за телом
            im.alpha_composite(body,(16,16));im.save(os.path.join(out,k.split('/')[1]+'.png'));continue
        F=pd.fist(h)
        for q,c in F.items():p[q]=c
        hold.leather(im,h,h,V,st,F);im.save(os.path.join(out,k.split('/')[1]+'.png'))
if __name__=='__main__':
    near() # стойки-пробы (№3 и др.) остались в истории; в игре — только эта
