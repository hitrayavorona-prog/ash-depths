# Эталонный меч для «влево» (w: ось 1 вниз на 2 влево) и «лицом» (s: ось по диагонали). Точки относительно середины гарды.
from PIL import Image
C=lambda h:tuple(int(h[i:i+2],16) for i in(0,2,4))+(255,)
K,RI,LI,MI,DK,ED=map(C,('000000','edf6f9','aec0c6','818f9f','606b7b','41415f'))
def outline(P):
    O={}
    for (x,y) in P:
        for a,b in((1,0),(-1,0),(0,1),(0,-1)):
            if (x+a,y+b) not in P:O[(x+a,y+b)]=K
    return {**O,**P}
def west(N=20):
    P={}
    for i in range(N):
        x=-(i+2);y=(i+2)//2
        P[(x,y)]=RI if i<N-1 else LI
        if i<N-4:P[(x,y-1)]=LI if i<N-9 else MI;P[(x,y+1)]=DK if i<N-9 else ED
        if i<7:P[(x,y-2)]=ED;P[(x,y+2)]=ED
    B=outline(P);G={}
    for dy in range(-4,5):G[(dy//2 if dy>=0 else -((-dy)//2),dy)]=RI if abs(dy)<=1 else LI if dy<0 else MI
    return B,G
def south(N=20):
    P={}
    for i in range(N):
        c=i+2;P[(c,c)]=RI if i<N-1 else LI
        if i<N-1:P[(c+1,c)]=LI if i<N-7 else MI;P[(c,c+1)]=DK if i<N-7 else ED
        if i<N-5:P[(c+1,c-1)]=LI if i<N-9 else MI;P[(c-1,c+1)]=DK if i<N-9 else ED
    B=outline(P);G={}
    for k in range(-3,4):G[(k,-k)]=RI if abs(k)<=1 else LI if k>0 else MI
    G2={}
    for (x,y),c in G.items():G2[(x,y)]=c;G2.setdefault((x,y+1),DK)
    return B,G2
