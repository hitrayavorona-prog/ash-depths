# стык кулака и меча: гарда цельной планкой вплотную к кулаку, между ними рукоять. Иначе два чёрных контура подряд — кулак «отвязан» от меча (владелец 2026-12-24)
import math
GRIP=(104,66,44,255)
def joint(im,h,hs,v,GD,GL,F,swd,ok=lambda x,y:1):
    """h — кулак, hs — точка, от которой построен меч; F — точки кулака"""
    n=math.hypot(*v);u=(v[0]/n,v[1]/n);w=(-u[1],u[0]);p=im.load();out=set()
    if w[1]>0 or (w[1]==0 and w[0]>0):w=(-w[0],-w[1])
    body={q for q,c in F.items() if sum(c[:3])>0}
    for x in range(int(h[0])-10,int(h[0])+11):
        for y in range(int(h[1])-10,int(h[1])+11):
            if (x,y) in body or not ok(x,y):continue
            dx,dy=x-hs[0],y-hs[1];a=dx*u[0]+dy*u[1]-GD;b=dx*w[0]+dy*w[1]
            if abs(a+.35)<=.78 and abs(b)<=GL:c=swd.RI if abs(b)<1.3 else swd.LI if b>0 else swd.DK
            elif -GD<a<-.4 and abs(b)<=1.3:c=GRIP
            else:continue
            p[x,y]=c;out.add((x,y))
    for x,y in out: # контур вокруг гарды
        for q in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if p[q][3]<40:p[q]=(0,0,0,255)
    return out
