# Хват: рукоять проходит сквозь кулак (навершие — кожа — кулак — кожа — гарда — клинок), пальцы поперёк рукояти. Владелец 2026-12-24: «меч не в кулаке» — кулак был шаром, меч начинался за его краем
import math
K=(0,0,0,255);R,L,M,D,E=(237,246,249,255),(174,192,198,255),(129,143,159,255),(96,107,123,255),(65,65,95,255)
B1,B2=(150,94,54,255),(98,58,38,255) # кожа рукояти
Z1,Z2,Z3=(198,152,84,255),(146,100,54,255),(98,64,42,255) # старая бронза
def axes(v):
    n=math.hypot(*v);u=(v[0]/n,v[1]/n);w=(-u[1],u[0])
    if w[1]>0 or (w[1]==0 and w[0]>0):w=(-w[0],-w[1]) # b>0 — верхняя, светлая сторона
    return n,u,w
def sword(h,v,st):
    n,u,w=axes(v);g=st['g'];P={};top=n+4.0 # остриё там же, где было
    for x in range(-10,106):
        for y in range(-10,106):
            dx,dy=x-h[0],y-h[1];a=dx*u[0]+dy*u[1];b=dx*w[0]+dy*w[1]
            if g<a<=top+.5:
                if abs(b)<=min(2.0,.45+(top-a)*.3)+.05:P[x,y]=R if abs(b)<.55 or top-a<1.5 else L if b>0 else D
            if -st['p']<=a<=g and abs(b)<=st.get('gw',1.15):P[x,y]=B1 if b>.2 else B2
            if math.hypot(a+st['p'],b)<=st['pr']:P[x,y]=(Z1 if b>0 else Z2) if st['br'] else (L if b>0 else D)
            if abs(a-g)<=.8 and abs(b)<=st['gl']:P[x,y]=(Z1 if b>.5 else Z2 if b>-2 else Z3) if st['br'] else (R if abs(b)<1.2 else L if b>0 else D)
    o={}
    for x,y in P:
        for q in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if q not in P:o[q]=K
    return {**o,**P}
# Описание меча — отдельно от героя: g — от кулака до гарды, gl — половина длины гарды, p/pr — место и размер навершия (0 — закрыто), br — бронза или сталь.
# Задел под смену вида оружия: новый меч = новая строка здесь, герой не перерисовывается
ST={'A':dict(g=5.0,gl=4.4,p=5.4,pr=1.25,br=0),'B':dict(g=5.0,gl=4.4,p=5.4,pr=1.25,br=1),'C':dict(g=5.7,gl=4.4,p=5.4,pr=1.25,br=1)}
def leather(im,h,hs,v,st,F,ok=lambda x,y:1):
    """кожа рукояти поверх контура кулака: рука, рукоять и гарда — одна вещь, без чёрной щели"""
    n,u,w=axes(v);p=im.load();body={q for q,c in F.items() if sum(c[:3])>0}
    for x in range(int(h[0])-9,int(h[0])+10):
        for y in range(int(h[1])-9,int(h[1])+10):
            if (x,y) in body or not ok(x,y):continue
            dx,dy=x-hs[0],y-hs[1];a=dx*u[0]+dy*u[1];b=dx*w[0]+dy*w[1]
            if -st['p']+st['pr']<=a<=st['g']-.8 and abs(b)<=1.5:p[x,y]=B1 if b>-.3 else B2
KIND='B'
