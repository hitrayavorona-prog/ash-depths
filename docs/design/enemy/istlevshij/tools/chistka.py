# Чистка размытого кадра PixelLab: полупрозрачные точки убрать, цвета привести к палитре чистых кадров того же клипа, дорисовать тёмный контур там, где его нет.
# python3 chistka.py <клип> <номер кадра с 1> [...]  → правит файл в src/telo/anim/<клип>/east на месте, исходник кладёт рядом в _orig/
import sys,os,glob,shutil
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def palette(files,skip):
    C={}
    for f in files:
        if f in skip:continue
        im=Image.open(f).convert('RGBA')
        for c,(r,g,b,a) in im.getcolors(100000):
            if a>250:C[(r,g,b)]=C.get((r,g,b),0)+c
    return [k for k,v in sorted(C.items(),key=lambda kv:-kv[1]) if v>=6][:96]
def clean(clip,nums,y0=0):
    d=f'{R}/src/telo/anim/{clip}/east';files=sorted(glob.glob(d+'/*.png'));tg=[files[n-1] for n in nums];P=palette(files,set(tg));dark=min(P,key=lambda c:sum(c))
    os.makedirs(d+'/_orig',exist_ok=True)
    for f in tg:
        o=d+'/_orig/'+os.path.basename(f)
        if not os.path.exists(o):shutil.copy(f,o)
        im=Image.open(o).convert('RGBA');px=im.load();W,H=im.size
        for y in range(y0,H):
            for x in range(W):
                r,g,b,a=px[x,y]
                if a<110:px[x,y]=(0,0,0,0);continue
                px[x,y]=min(P,key=lambda c:(c[0]-r)**2+(c[1]-g)**2+(c[2]-b)**2)+(255,)
        src=im.copy().load()                                   # контур: непрозрачная точка на краю силуэта, если она не тёмная, — затемнить
        for y in range(y0,H):
            for x in range(W):
                if src[x,y][3]==0:continue
                edge=any(not(0<=x+dx<W and 0<=y+dy<H) or src[x+dx,y+dy][3]==0 for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)))
                if edge and sum(src[x,y][:3])>150:px[x,y]=dark+(255,)
        im.save(f);print('почищен',clip,os.path.basename(f))
if __name__=='__main__':clean(sys.argv[1],[int(x) for x in sys.argv[2:]],y0=58)
