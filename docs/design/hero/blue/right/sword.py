# Один меч на все кадры «вправо»: форма, длина, угол и тона заданы здесь по точкам, в кадре меняется только место руки.
# Клинок: ось ровно 1 точка вниз на 4 вправо, ребро — самая светлая строка по оси, над ним светлая грань, под ним тёмная, ширина сужается к острию одинаково сверху и снизу.
import sys,glob,os
from PIL import Image
C=lambda h:tuple(int(h[i:i+2],16) for i in(0,2,4))+(255,)
K,RI,LI,MI,DK,ED=map(C,('000000','edf6f9','aec0c6','818f9f','606b7b','41415f'))
VAR=int(os.environ.get('V','8'))
N=22 # длина клинка от гарды до острия, как у прежнего
def sword():
    """точки меча относительно середины гарды (0,0); клинок начинается со столбца 2"""
    P={};ax=lambda x:x//4 # ось клинка
    for i in range(N):
        x=i+2;y=ax(x);P[(x,y)]=RI if i<N-1 else LI
        if i<18:P[(x,y-1)]=LI if i<12 else MI;P[(x,y+1)]=DK if i<12 else ED # грани: к острию темнеют обе
        if i<VAR:P[(x,y-2)]=ED;P[(x,y+2)]=ED # у гарды клинок шире на полточки: вместо чёрного контура — тёмная сталь
    G={}
    for dy in range(-4,5):G[(-((dy+1)//4),dy)]=RI if abs(dy)<=1 else LI if dy<0 else MI # гарда поперёк клинка
    P={**P,**G};O={}
    for (x,y) in P:
        for a,b in((1,0),(-1,0),(0,1),(0,-1)):
            if (x+a,y+b) not in P:O[(x+a,y+b)]=K
    return {**O,**P}
SW=sword()
A=os.path.dirname(os.path.abspath(__file__))
RUN=[(51,56),(51,57),(53,58),(54,57),(55,56),(56,56),(56,57),(55,58),(54,57),(52,56)] # середина гарды в беге — по кулаку в кадре
def main():
    raw=os.path.join(A,'raw') # кадры до замены меча
    q=Image.open(raw+'/walk/00.png').convert('RGBA').load();OLD=[(x-73,y-65) for x in range(50,74) for y in range(50,70) if q[x,y][3]>40 and abs(y-(60+(x-62)*.25+1.5))<=3.2] # пятно прежнего клинка
    J=[(f,os.path.join(A,f.split('raw/')[1])) for f in sorted(glob.glob(raw+'/*/*.png'))]+[(os.path.join(A,'../rotations/east.png'),os.path.join(A,'idle.png'))]
    for f,o in J:
        im=Image.open(f).convert('RGBA')
        if im.width==64:c=Image.new('RGBA',(96,96));c.paste(im,(16,16));im=c
        p=im.load();tx,ty=max((x,y) for x in range(96) for y in range(44,72) if p[x,y][3]>40)
        gx,gy=RUN[int(f[-6:-4])] if '/run/' in f else (tx-24,ty-6)
        new={(gx+x,gy+y):c for (x,y),c in SW.items()}
        lum=lambda c:sum(c[:3])/3 if c[3]>40 else 0
        M={(tx+x,ty+y) for x,y in OLD if tx+x>=gx+2}-set(new)
        up=lambda x,y:y<gy+(x-gx+1)//4
        for x,y in sorted(M,key=lambda m:abs(m[1]-gy)): # что осталось от прежнего клинка — закрасить тем, что рядом: фоном или ногой
            k=-1 if up(x,y) else 1;yy=y
            while (x,yy) in M or (x,yy) in new:yy+=k
            p[x,y]=p[x,yy] if p[x,yy][3]>40 else (0,0,0,0)
        for dy in range(-7,8): # прежняя гарда: светлые точки вокруг новой гасим в контур
            for x in range(gx-2,gx+4):
                if (x,gy+dy) not in new and lum(p[x,gy+dy])>95 and not(x<gx-1-(dy+1)//4 and abs(dy)<=3):p[x,gy+dy]=K
        for (x,y),c in new.items():p[x,y]=c
        # контур нового меча поверх пустоты — только у самого меча; одиночные точки убираем
        for _ in range(3):
            for x in range(gx+3,95):
                for y in range(44,72):
                    if p[x,y][3]>40 and (x,y) not in new and lum(p[x,y])<60 and sum(p[x+a,y+b][3]>40 and (x+a,y+b) not in new for a in(-1,0,1) for b in(-1,0,1))<=3:p[x,y]=(0,0,0,0)
        im.save(o)
        # проверка: меч в кадре — точь-в-точь эталон
        assert all(p[x,y]==c for (x,y),c in new.items()),o
    print('кадров',len(J),'меч одинаков во всех; длина',max(x for x,_ in SW)-min(x for x,_ in SW)+1)
if __name__=='__main__':main()
