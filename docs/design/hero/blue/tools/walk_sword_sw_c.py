# Шаг вниз-влево: меч несётся так же, как в покое (владелец 2026-12-25, «Было/Стало»). Причина расхождения: в шаге кулак стоял на 4 точки выше покоя,
# клинок был круче на 4°, перчатка видна (в покое рукоять уходит за бедро). Теперь: кулак = кулак покоя (36,51) + ровный ход по таблице (до 2 точек), угол 226° постоянный,
# видимость частей меча — как в покое (рукоять за бедром, гарда и клинок перед телом). Старый меч и перчатка стираются.
import sys,math,os;sys.path.insert(0,'.')
from PIL import Image
import hold,pose8draw as pd,sw2
L=28.62;st=hold.ST[hold.KIND];T=(0,0,0,0);H0=(36,51);A0=226;SRC=os.environ.get('SRC','swold/');IDLE=os.environ.get('IDLE','../sw/idle.png')
SX=[-1,-1,-1,-1,-1,-1,-2,-2,-1,-1,0,0];SY=[1,1,1,0,0,1,1,1,1,0,0,1]
def ax(a):t=math.radians(a);return (math.cos(t),-math.sin(t))
def top(q):
    y0=min(y for y in range(96) for x in range(96) if q[x,y][3]>40);xs=[x for x in range(96) if q[x,y0+6][3]>40];return min(xs),y0
idle=Image.open(IDLE).convert('RGBA');ip=idle.load();U0=ax(A0);S0=hold.sword(H0,(U0[0]*L,U0[1]*L),st);IT=top(ip)
VIS={};
for (x,y),c in S0.items():VIS[(round((x-H0[0])*U0[0]+(y-H0[1])*U0[1]),round((x-H0[0])*-U0[1]+(y-H0[1])*U0[0]))]=ip[x,y]==c
def vis(a,d):
    k=(round(a),round(d))
    if k in VIS:return VIS[k]
    return min(VIS.items(),key=lambda kv:(kv[0][0]-a)**2+(kv[0][1]-d)**2)[1]
SW0={q for q,c in S0.items() if ip[q]==c} # видимый меч покоя
def edge(y): # левый край тела покоя в строке (без меча)
    xs=[x for x in range(96) if ip[x,y][3]>40 and (x,y) not in SW0];return min(xs) if xs else 99
def one(i):
    real=hold.sword;rf=pd.fist;rl=hold.leather;hold.sword=lambda *a:{};pd.fist=lambda h:{};hold.leather=lambda *a,**k:None
    sw2.DX=sw2.DY=0;im,h0,_=sw2.one(SRC+'%02d.png'%i);hold.sword=real;pd.fist=rf;hold.leather=rl;p=im.load()
    tx,ty=top(p);bx,by=tx-IT[0],ty-IT[1]
    # перчатка: светлое пятно у старого кулака и его обводка
    br=lambda x,y:p[x,y][3]>40 and sum(p[x,y][:3])>300
    G=set();stack=[(x,y) for x in range(h0[0]-4,h0[0]+5) for y in range(h0[1]-4,h0[1]+5) if br(x,y)]
    while stack:
        q=stack.pop()
        if q in G or not br(*q) or abs(q[0]-h0[0])>7 or abs(q[1]-h0[1])>7:continue
        G.add(q);stack+=[(q[0]+1,q[1]),(q[0]-1,q[1]),(q[0],q[1]+1),(q[0],q[1]-1)]
    G|={(x+a,y+b) for x,y in G for a in(-1,0,1) for b in(-1,0,1)}
    for x,y in sorted(G):
        if not(0<=x<96 and 0<=y<96) or p[x,y][3]==0:continue
        sx,sy=x-bx,y-by
        if 0<=sx<96 and 0<=sy<96 and ip[sx,sy][3]>40 and (sx,sy) not in SW0:p[x,y]=ip[sx,sy]
        elif 0<=sy<96 and sx<edge(sy):p[x,y]=T
        else:
            r=[q for q in range(x+1,x+8) if (q,y) not in G and p[q,y][3]>40];p[x,y]=p[r[0],y] if r else T
    # ход кулака — ровный, по таблице (25k: шёл за верхом шлема и синусом с округлением, угол менялся каждый кадр — клинок «переползал» по сетке и дёргался).
    # Теперь меч — один жёсткий рисунок под 226°, как в остальных сторонах; сдвиг не больше точки за кадр
    h=(H0[0]+SX[i],H0[1]+SY[i]);U=ax(A0);S=hold.sword(h,(U[0]*L,U[1]*L),st)
    body={(x,y) for x in range(96) for y in range(96) if p[x,y][3]>40}
    for (x,y),c in S.items():
        if not(0<=x<96 and 0<=y<96):continue
        a=(x-h[0])*U[0]+(y-h[1])*U[1];d=(x-h[0])*-U[1]+(y-h[1])*U[0]
        if vis(a,d) or (x,y) not in body:p[x,y]=c
    return im
if __name__=='__main__':
    os.makedirs('sw5',exist_ok=True);z=6;W=Image.new('RGB',(7*60*z,2*80*z),(120,105,90));c=idle.crop((4,14,64,94)).resize((60*z,80*z),0);W.paste(c,(0,0),c)
    for i in range(12):
        im=one(i);im.save('sw5/%02d.png'%i);c=im.crop((4,14,64,94)).resize((60*z,80*z),0);k=i+1 if i<6 else i+2;W.paste(c,((k%7)*60*z,(k//7)*80*z),c)
    W.save('sw5.png')
