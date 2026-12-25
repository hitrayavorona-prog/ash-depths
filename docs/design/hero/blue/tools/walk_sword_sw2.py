# Шаг вниз-влево: кулак ближе к бедру (владелец 2026-12-25: гарда лежала над коленом). Старый тонкий меч стирается, эталонный ставится выше и ближе к телу
import sys,math,os;sys.path.insert(0,'.')
from PIL import Image
import hold,pose8draw as pd
DX,DY=int(os.environ.get('DX',3)),int(os.environ.get('DY',-4))
U=(-19/29.83,23/29.83);st=hold.ST[hold.KIND];L=28.62;T=(0,0,0,0)
def one(src):
    im=Image.open(src).convert('RGBA');p=im.load()
    br=lambda x,y:p[x,y][3]>40 and sum(p[x,y][:3])>450
    ty=max(y for y in range(60,90) for x in range(4,40) if br(x,y));tx=min(x for x in range(4,40) if br(x,ty));tip=(tx+1,ty)
    h0=(round(tip[0]-U[0]*(L+3.5)),round(tip[1]-U[1]*(L+3.5)))
    # стереть старый меч: всё в 3 точках от линии остриё—кулак, до самого кулака
    for x in range(96):
        for y in range(96):
            a=(x-tip[0])*-U[0]+(y-tip[1])*-U[1];d=abs((x-tip[0])*-U[1]-(y-tip[1])*-U[0])
            if -4<=a<=L+1 and d<=(5 if a<L-9 else 3.2) and p[x,y][3]>0:p[x,y]=T
    # остатки старого меча: островки, не связанные с телом
    seen=set();comps=[]
    for x in range(96):
        for y in range(96):
            if p[x,y][3]>0 and (x,y) not in seen:
                c=[(x,y)];seen.add((x,y));k=0
                while k<len(c):
                    cx,cy=c[k];k+=1
                    for q in((cx+1,cy),(cx-1,cy),(cx,cy+1),(cx,cy-1)):
                        if 0<=q[0]<96 and 0<=q[1]<96 and q not in seen and p[q][3]>0:seen.add(q);c.append(q)
                comps.append(c)
    for c in comps:
        if len(c)<200:
            for q in c:p[q]=T
    h=(h0[0]+DX,h0[1]+DY);V=(U[0]*L,U[1]*L)
    for (x,y),c in hold.sword(h,V,st).items():
        if 0<=x<96 and 0<=y<96:p[x,y]=c
    F=pd.fist(h)
    for q,c in F.items():p[q]=c
    hold.leather(im,h,h,V,st,F);return im,h0,h
if __name__=='__main__':
    os.makedirs('sw2',exist_ok=True);W=Image.new('RGB',(6*360,2*480),(120,105,90))
    for i in range(12):
        im,h0,h=one('swold/%02d.png'%i);im.save('sw2/%02d.png'%i);print(i,h0,h)
        z=im.crop((4,14,64,94)).resize((360,480),0);W.paste(z,((i%6)*360,(i//6)*480),z)
    W.save('sw2.png')
