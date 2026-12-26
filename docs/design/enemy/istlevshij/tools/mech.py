# Меч Истлевшего — отдельный слой, рисуется кодом в любом повороте: длина, ширина, зазубрины и ржавчина заданы в системе самого меча и не меняются от кадра к кадру.
# Вид — короткий тяжёлый тесак (фальшион) с эскиза: однолезвийный клинок, расширяется к концу, скошенное остриё, тонкая гарда, тёмная рукоять, круглое навершие.
import math
K=(0,0,0,255)
ST=dict(L=25.0,          # клинок от гарды до острия, точек
        grip=(-4.6,2.6), # рукоять вдоль оси: от навершия до гарды; 0 — середина ладони
        gl=4.0,          # половина длины гарды
        pr=1.7)         # радиус навершия
C=dict(edge=(232,240,244,255),hi=(188,204,212,255),mid=(140,156,172,255),lo=(98,110,128,255),sp=(74,80,100,255),
       rust=(150,92,58,255),rust2=(112,66,46,255),g1=(170,182,190,255),g2=(110,120,136,255),b1=(112,70,44,255),b2=(74,46,34,255))
NOTCH=((9.5,1.0),(16.5,1.3))          # зазубрины на лезвии: (место вдоль клинка, глубина)
RUST=((6,0.3,0),(7,0.9,1),(13,-0.2,0),(14,0.6,1),(20,0.4,0),(21,-0.6,1),(11,1.4,1))   # пятна ржавчины: (вдоль, поперёк, оттенок)
def profile(t):
    """полуширины клинка в доле длины t=0..1: (обух, лезвие). Обух — прямая спина, лезвие — «брюхо», к концу скос от обуха к острию"""
    spine=1.7 if t<.74 else 1.7-(t-.74)/.26*4.3            # скос острия: спина уходит вниз к лезвию
    belly=1.7+1.5*min(1.0,t/.70) if t<.90 else 3.2*(1-(t-.90)/.10*.35)
    return spine,belly
def draw(hand,ang,st=ST,k=1.0):
    """пиксели меча {(x,y):цвет}; hand — середина ладони на рукояти (точки кадра), ang — куда смотрит клинок: 0 вправо, 90 вверх. Лезвие — по часовой стрелке от оси (при 0° — вниз).
    k — видимое укорочение клинка (1 — без укорочения)."""
    a=math.radians(ang);u=(math.cos(a),-math.sin(a));e=(math.sin(a),math.cos(a));P={};L=st['L']*k;g0,g1=st['grip']
    x0=int(hand[0]-L-12);x1=int(hand[0]+L+12);y0=int(hand[1]-L-12);y1=int(hand[1]+L+12)
    for x in range(x0,x1+1):
        for y in range(y0,y1+1):
            dx,dy=x-hand[0],y-hand[1];s=dx*u[0]+dy*u[1];b=dx*e[0]+dy*e[1];c=None   # s — вдоль оси, b — поперёк (b>0 — сторона лезвия)
            if g1<s<=g1+L:
                t=(s-g1)/L;sp,be=profile(t);nb=be
                for ns,nd in NOTCH:
                    if abs((s-g1)/k-ns)<=.8:nb=be-nd
                if -sp<=b<=nb:
                    c=C['edge'] if b>nb-1.1 and nb==be else C['sp'] if b<-sp+1.0 else C['hi'] if b>0.9 else C['mid'] if b>-.3 else C['lo']
                    for rs,rb,rk in RUST:
                        if abs((s-g1)/k-rs)<.55 and abs(b-rb)<.55:c=C['rust2' if rk else 'rust']
            if c is None and g0<=s<=g1 and abs(b)<=1.3:c=C['b1'] if (int(round(s*1.0))%2==0) else C['b2']
            if c is None and abs(s-g1-.2)<=.75 and abs(b)<=st['gl']:c=C['g1'] if b<0.6 else C['g2']
            if c is None and math.hypot(s-g0+.4,b)<=st['pr']:c=C['g1'] if b<0 else C['g2']
            if c:P[x,y]=c
    o={}
    for x,y in P:
        for q in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if q not in P:o[q]=K
    o.update(P);return o
def tip(hand,ang,st=ST,k=1.0):
    a=math.radians(ang);d=st['grip'][1]+st['L']*k;return hand[0]+math.cos(a)*d,hand[1]-math.sin(a)*d
if __name__=='__main__':
    from PIL import Image
    A=[-150,-120,-90,-65,-45,-15,0,20,35,60,90,125,150,180];Z=6;W=Image.new('RGBA',(len(A)*64,64),(60,56,54,255))
    for i,a in enumerate(A):
        for (x,y),c in draw((i*64+32,32),a).items():
            if 0<=x<W.width and 0<=y<64:W.putpixel((x,y),c)
    W.resize((W.width*Z//2,64*Z//2),Image.NEAREST).save('/tmp/claude-0/s/447826742143/scratchpad/ist/mech.png');print(W.size)
