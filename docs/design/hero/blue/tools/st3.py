import sys,glob,os;sys.path.insert(0,'.')
import swd
from PIL import Image
AN={'ww21':[(42,56),(42,56),(41,55),(40,54),(39,54),(38,55),(37,56),(37,56),(38,55),(39,54),(40,54),(41,55)],
'wv21':[(42,57),(41,57),(40,56),(39,55),(38,55),(37,56),(37,57),(37,57),(37,56),(39,55),(40,55),(41,56)],
'sw21':[(37,56),(37,56),(37,56),(36,56),(36,56),(36,57),(36,58),(37,58),(37,57),(37,56),(37,55),(37,56)],
'sv21':[(37,57),(37,57),(37,57),(36,56),(36,56),(36,58),(36,59),(37,59),(37,58),(37,56),(37,55),(37,56)]}
lum=lambda c:sum(c[:3])/3 if c[3]>40 else 0
K=swd.K;CL=(0,0,0,0)
def west(im,g):
    p=im.load();B,_=swd.west();ax=lambda x:g[1]-(x-g[0])/2
    xb=None;miss=0 # где клинок уходит за бедро или колено: столбец без светлой стали
    for x in range(g[0]-12,46):
        m=max(lum(p[x,int(round(ax(x)))+k]) for k in(-2,-1,0,1,2));steel=m>112
        miss=0 if steel else miss+1
        if miss==2:xb=x-1;break
    xb=min(xb or 46,g[0]-1)
    new={(g[0]+x,g[1]+y):c for (x,y),c in B.items() if g[0]+x<xb}
    for x in range(8,xb):
        for y in range(44,76):
            if p[x,y][3]>0 and (x,y) not in new and abs(y-ax(x))<=5 and (y-ax(x)<4 or x<g[0]-14):p[x,y]=CL
    for k,c in new.items():p[k]=c
    # отдельные точки вокруг
    for x in range(8,xb):
        for y in range(44,76):
            if p[x,y][3]>40 and (x,y) not in new and sum(p[x+a,y+b][3]>40 and (x+a,y+b) not in new for a in(-1,0,1) for b in(-1,0,1))<=3:p[x,y]=CL
    return xb
def south(im,g):
    p=im.load();B,G=swd.south();new={(g[0]+x,g[1]+y):c for (x,y),c in B.items()}
    for (x,y),c in G.items():new[(g[0]+x,g[1]+y)]=c
    d=g[1]-g[0];old=[]
    for x in range(g[0]+1,g[0]+25):
        for y in range(g[1]+1,min(95,g[1]+25)):
            if (x,y) in new or p[x,y][3]<40:continue
            k=y-x-d;r,gg,b=p[x,y][:3]
            if abs(k)<=4 and lum(p[x,y])>105 and b>=r-4 and not(k<-2 and x>g[0]+15):old.append((x,y))
    for x,y in old:p[x,y]=K
    for k,c in new.items():p[k]=c
    for x in range(g[0]+4,g[0]+26):
        for y in range(g[1]+4,min(95,g[1]+26)):
            if p[x,y][3]>40 and (x,y) not in new and lum(p[x,y])<60 and sum(p[x+a,y+b][3]>40 and (x+a,y+b) not in new for a in(-1,0,1) for b in(-1,0,1))<=3:p[x,y]=CL
    return len(old)
def specks(im):
    p=im.load();seen=set();C=[]
    for x in range(96):
        for y in range(96):
            if p[x,y][3]>0 and (x,y) not in seen:
                q=[(x,y)];seen.add((x,y));c=[]
                while q:
                    a=q.pop();c.append(a)
                    for d in((1,0),(-1,0),(0,1),(0,-1)):
                        b=(a[0]+d[0],a[1]+d[1])
                        if 0<=b[0]<96 and 0<=b[1]<96 and b not in seen and p[b][3]>0:seen.add(b);q.append(b)
                C.append(c)
    C.sort(key=len)
    for c in C[:-1]:
        if len(c)<14:
            for a in c:p[a]=CL
    return [len(c) for c in C[:-1]]
if __name__=='__main__':
    for n,A in AN.items():
        os.makedirs('st/'+n,exist_ok=True);o=[]
        for i,f in enumerate(sorted(glob.glob('gen/%s/*.png'%n))[1:-1]):
            im=Image.open(f).convert('RGBA');o.append((west if n[0]=='w' else south)(im,A[i]));o[-1]=(o[-1],specks(im));im.save('st/%s/%02d.png'%(n,i))
        print(n,o)
    Z=5;L=sum([sorted(glob.glob('st/%s/*.png'%n)) for n in AN],[]);W=Image.new('RGBA',(12*30*Z,4*30*Z),'#5b4636')
    for i,f in enumerate(L):x0=38 if i<24 else 33;W.alpha_composite(Image.open(f).crop((x0,14,x0+30,44)).resize((30*Z,30*Z),0),((i%12)*30*Z,(i//12)*30*Z))
    W.convert('RGB').save('hd.png')
    L=[sorted(glob.glob('st/%s/*.png'%n)) for n in('ww21','wv21')];W=Image.new('RGBA',(6*46*7,2*30*7),'#5b4636')
    for j,l in enumerate(L):
        for i in range(6):W.alpha_composite(Image.open(l[i*2]).crop((10,46,56,76)).resize((46*7,30*7),0),(i*46*7,j*210))
    W.convert('RGB').save('b1.png')
