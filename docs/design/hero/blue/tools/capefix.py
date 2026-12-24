# Обычный шаг «вправо»: плащ поджат к спине (рисунок ткани тот же), плечо ходит на точку назад и вперёд в противоход ноге
import glob,math
from PIL import Image
B=[64,62,66,0,0,68,64,62,66,0,0,69];AX=38
for i,f in enumerate(sorted(glob.glob('st/ew41_0/*.png'))):
    im=Image.open(f).convert('RGBA');p=im.load();q=im.copy().load()
    if B[i]:
        for y in range(38,B[i]):
            k=1-.4*min(1,(y-38)/12)
            for x in range(5,AX):
                sx=AX-(AX-x)/k;a=int(math.floor(sx+.5));p[x,y]=q[a,y] if a>=0 else (0,0,0,0)
        # контур по левому краю и низу
        for _ in (0,):
            E=[(x,y) for y in range(40,B[i]+1) for x in range(5,AX) if p[x,y][3]>40 and sum(p[x,y][:3])>30 and any(p[x+dx,y+dy][3]<40 for dx,dy in((-1,0),(0,1),(0,-1)))]
            for e in E:p[e]=(0,0,0,255)
    s=-round(1.25*math.cos(2*math.pi*(i/12-.05)));s=max(-1,min(1,s))
    if s:
        r=im.copy().load()
        for y in range(33,50):
            for x in range(38,52):p[x,y]=r[x-s,y] if 38<=x-s<52 else r[x,y]
    im.save(f.replace('ew41_0','ew41'))
