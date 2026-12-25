# Проба стойки 2 (владелец 2026-12-25): меч поднят вверх-назад над правым плечом, 40° к горизонтали. Не в игре — только сравнение.
import sys,os,json,math
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);sys.path.insert(0,os.path.join(H,'..','blue','tools'))
from PIL import Image
import hold,pose8draw as pd,gibrid_build as G
N='fight-stance-idle-8-frames';ks=sorted(k for k in G.KP if k.startswith(N+'/'))
W=[G.KP[k]['RIGHT ARM'] for k in ks];mx=sum(w[0] for w in W)/8;my=sum(w[1] for w in W)/8
def make(tag,ang,behind,dx=2,dy=-3):
    out=os.path.join(G.R,'out',tag);os.makedirs(out,exist_ok=True)
    for k,w in zip(ks,W):
        h=(round(mx+(w[0]-mx)*.6)+dx+16,round(my+(w[1]-my)*.6)+dy+16) # кулак: сглаженное дыхание, без дрожи
        body=Image.open(os.path.join(G.R,'src',k+'.png')).convert('RGBA');im=Image.new('RGBA',(128,112));t=math.radians(ang);V=(G.L*math.cos(t),-G.L*math.sin(t));st=hold.ST[hold.KIND]
        if not behind:im.paste(body,(16,16))
        p=im.load()
        for (x,y),c in hold.sword(h,V,st).items():
            if 0<=x<128 and 0<=y<112:p[x,y]=c
        if behind:im.alpha_composite(body,(16,16));p=im.load()
        F=pd.fist(h)
        for q,c in F.items():p[q]=c
        if not behind:hold.leather(im,h,h,V,st,F)
        im.save(os.path.join(out,k.split('/')[1]+'.png'))
make('stance2-near',140,False);make('stance2-far',140,True)
