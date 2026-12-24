# Шлем кадра n — из кадра m: у кадра n рисунок шлема сбит
from PIL import Image
def fix(n,a,b,x0,x1,h):
    s=Image.open('st/%s/%02d.png'%(n,a)).convert('RGBA');q=s.load();t=min(y for x in range(x0,x1) for y in range(10,40) if q[x,y][3]>40)
    H={(x,y):q[x,y] for x in range(x0,x1) for y in range(t,t+h) if q[x,y][3]>40}
    d=Image.open('st/%s/%02d.png'%(n,b)).convert('RGBA');p=d.load()
    B=min((sum(sum(abs(u-v) for u,v in zip(c,p[x+i,y+j])) for (x,y),c in H.items() if y>t+3),i,j) for i in range(-3,4) for j in range(-3,4));_,i,j=B
    for x in range(x0-3,x1+3):
        for y in range(8,t+j+3):p[x,y]=(0,0,0,0)
    for (x,y),c in H.items():p[x+i,y+j]=c
    d.save('st/%s/%02d.png'%(n,b));print(n,b,B)
fix('ww21',4,5,40,55,14);fix('ww21',6,7,38,53,14);fix('sw21',0,1,41,54,17);fix('sw21',4,5,41,54,17)
