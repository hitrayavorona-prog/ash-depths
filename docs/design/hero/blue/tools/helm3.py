# Один шлем на все кадры цикла: берётся из чистого кадра, место — по кадру
from PIL import Image
import glob
S={'er41':3,'ew41':1,'wr41':1,'ww41':1,'wv41':1,'sev41':3,'sew41':3,'swv41':9,'sww41':3,'nwv41':3,'nww41':3,'nev41':3}
for n,k in S.items():
    L=sorted(glob.glob('st/%s/*.png'%n));s=Image.open(L[k]).convert('RGBA');q=s.load();op=lambda p,x,y:p[x,y][3]>40
    t=min(y for y in range(5,40) for x in range(96) if op(q,x,y));h=13;xs=[x for x in range(96) for y in range(t,t+11) if op(q,x,y)];a,b=min(xs),max(xs)
    H={(x,y):q[x,y] for x in range(a,b+1) for y in range(t,t+h) if op(q,x,y)};o=[]
    for f in L:
        im=Image.open(f).convert('RGBA');p=im.load()
        B=min((sum(sum(abs(u-v) for u,v in zip(c[:3],p[x+i,y+j][:3])) if p[x+i,y+j][3]>40 else 500 for (x,y),c in H.items() if y>t+2),i,j) for i in range(-8,9) for j in range(-4,5));_,i,j=B
        for x in range(a+i-3,b+i+4):
            for y in range(max(0,t+j-5),t+j+7):
                if 0<=x<96:p[x,y]=(0,0,0,0)
        for (x,y),c in H.items():p[x+i,y+j]=c
        im.save(f);o.append((i,j,B[0]//len(H)))
    print(n,o)
# серый мусор слева в sew41, кадр 7
im=Image.open('st/sew41/07.png');p=im.load()
for x in range(20,33):
    for y in range(47,60):
        c=p[x,y]
        if c[3] and max(c[:3])-min(c[:3])<40 and 60<sum(c[:3])/3<190 and x<32:p[x,y]=(0,0,0,0)
im.save('st/sew41/07.png')
