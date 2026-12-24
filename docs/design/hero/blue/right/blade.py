import sys,glob
from PIL import Image
R='/home/user/ash-depths/docs/design/hero/blue/right'
G=lambda n:[Image.open(f).convert('RGBA') for f in sorted(glob.glob('gen/%s/*.png'%n))[1:-1]]
walk,run=G('xw21'),G('xj5')
lum=lambda c:c[3]>40 and sum(c[:3])/3>150
src=walk[0].load();B={}
for x in range(52,74):
    for y in range(50,70):
        if src[x,y][3]>40 and abs(y-(60+(x-62)*.25+1.5))<=3.2:B[(x-73,y-65)]=src[x,y]
def top(p,x,ty):
    ys=[y for y in range(ty-9,ty+2) if lum(p[x,y])];return min(ys) if ys else None
ct=[top(src,73-k,65)-65 for k in(17,15,13)];print('эталон',ct)
for i,im in enumerate(run):
    p=im.load();tx,ty=max((x,y) for x in range(96) for y in range(44,72) if p[x,y][3]>40)
    K=[k for k in range(18,11,-1) if top(p,tx-k,ty) is not None];t=[top(p,tx-k,ty) for k in K];d=sorted(a-(top(src,73-k,65)-65) for a,k in zip(t,K) if top(src,73-k,65) is not None);d=d[len(d)//3];sl=(ty-1-t[0])/K[0]
    for x in range(tx-21,tx+1):
        for y in range(44,72):
            if p[x,y][3]>40 and -2.5<=y-(t[0]+(x-tx+17)*sl)<=(5.2 if x>tx-17 else 3.6):p[x,y]=(0,0,0,0)
    if i in(4,5):d+=1 # клинок ближе к гарде
    for (x,y),c in B.items():
        if x>=-21:p[tx+x,d+y]=c
    print(i,(tx,ty),t,d)
    if i==5:
        for x in range(96):
            for y in range(75,82):p[x,y]=(0,0,0,0)
    # одиночные точки, оторванные от фигуры
    for x in range(1,95):
        for y in range(1,95):
            if p[x,y][3]>40 and sum(p[x+a,y+b][3]>40 for a in(-1,0,1) for b in(-1,0,1))<=2:p[x,y]=(0,0,0,0)
    if i==1:HD={(x,y):p[x,y] for x in range(36,64) for y in range(12,31) if p[x,y][3]>40}
    if i in(2,3): # шлем кадров 2 и 3 — из кадра 1: у своих чёрная макушка и светлые точки
        best=min(((sum(sum(abs(a-b) for a,b in zip(c,p[x+a0,y+b0])) for (x,y),c in HD.items() if y>=20),a0,b0) for a0 in range(-3,5) for b0 in range(-4,4)));_,a0,b0=best
        for x in range(36,68):
            for y in range(8,min(y for _,y in HD)+b0+3):p[x,y]=(0,0,0,0)
        for (x,y),c in HD.items():p[x+a0,y+b0]=c
        print('шлем',i,best)
    im.save('%s/run/%02d.png'%(R,i))
Z=6;W=Image.new('RGBA',(4*70*Z,3*44*Z),'#5b4636')
for i,im in enumerate(run):W.alpha_composite(im.crop((20,38,90,82)).resize((70*Z,44*Z),0),((i%4)*70*Z,(i//4)*44*Z))
W.convert('RGB').save('fin2.png')
