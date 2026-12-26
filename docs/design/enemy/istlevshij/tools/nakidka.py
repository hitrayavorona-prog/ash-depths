# Замер накидки по кадрам: сколько рыжих точек и как далеко ткань уходит за спину. python3 nakidka.py <клип> [<клип> ...]
# Ровная накидка = малый разброс. Нужен для выбора лучшей из нескольких проб рисунка одной и той же походки.
import sys,glob,colorsys,statistics as st
from PIL import Image
R=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
def cloth(im):
    px=im.load();P=[]
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=px[x,y]
            if a<128:continue
            h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255)
            if 0.02<h<0.11 and s>0.55 and v>0.30:P.append((x,y))
    return P
def measure(clip):
    N=[];L=[];B=[]
    for f in sorted(glob.glob(f'{R}/src/telo/anim/{clip}/east/*.png')):
        im=Image.open(f).convert('RGBA');P=cloth(im);bb=im.getbbox();cx=(bb[0]+bb[2])/2
        N.append(len(P));L.append(cx-min(x for x,y in P) if P else 0);B.append(max(y for x,y in P) if P else 0)
    return N,L,B
if __name__=='__main__':
    for c in sys.argv[1:]:
        N,L,B=measure(c);print(c,'точек ткани:',' '.join(map(str,N)),'| разброс %.0f%%'%(100*st.pstdev(N)/st.mean(N)),'| уход назад от середины %.0f..%.0f'%(min(L),max(L)),'| низ %d..%d'%(min(B),max(B)))
