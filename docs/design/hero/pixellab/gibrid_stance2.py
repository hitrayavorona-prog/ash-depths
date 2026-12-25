# Проба стойки (владелец 2026-12-25): меч в поднятом переднем кулаке, клинок вверх-назад над шлемом, забрало открыто. Не в игре — только сравнение.
# Тело — шаблон стойки PixelLab как есть (рука не перерисована, пропорции шаблона), меч наш. Кулак ищется по самим пикселям кадра, чтобы меч не «плавал».
import sys,os,math
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);sys.path.insert(0,os.path.join(H,'..','blue','tools'))
from PIL import Image
import hold,pose8draw as pd,gibrid_build as G
N='fight-stance-idle-8-frames'
def fistpos(body):
    a=body.split()[3].load();P=[(x,y) for y in range(20,40) for x in range(96) if a[x,y]>128];mx=max(x for x,y in P);Q=[(x,y) for x,y in P if x>=mx-5]
    return (round(sum(x for x,y in Q)/len(Q)),round(sum(y for x,y in Q)/len(Q)))
def make(tag,ang,behind,dx=0,dy=0,glove=True):
    out=os.path.join(G.R,'out',tag);os.makedirs(out,exist_ok=True)
    for i in range(8):
        body=Image.open(os.path.join(G.R,'src',N,'%02d.png'%i)).convert('RGBA');f=fistpos(body);h=(f[0]+dx+16,f[1]+dy+16)
        im=Image.new('RGBA',(128,112));t=math.radians(ang);V=(G.L*math.cos(t),-G.L*math.sin(t));st=hold.ST[hold.KIND];S=hold.sword(h,V,st)
        if behind:
            p=im.load()
            for (x,y),c in S.items():
                if 0<=x<128 and 0<=y<112:p[x,y]=c
            im.alpha_composite(body,(16,16))
        else:
            im.paste(body,(16,16));p=im.load()
            for (x,y),c in S.items():
                if 0<=x<128 and 0<=y<112:p[x,y]=c
            if glove: # пальцы шаблона поверх рукояти
                b=body.load()
                for y in range(f[1]-2,f[1]+3):
                    for x in range(f[0]-2,f[0]+3):
                        if b[x,y][3]>128:p[x+16,y+16]=b[x,y]
        im.save(os.path.join(out,'%02d.png'%i))
    return fistpos
if __name__=='__main__':
    make('stance-a',112,False);make('stance-b',122,False,dx=1);make('stance-c',122,True,dx=1)
