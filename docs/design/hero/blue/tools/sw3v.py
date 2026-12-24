# Три положения меча «вниз-влево» на одном кадре. Направление клинка считается в пространстве: наклон к полу th, курс al (45° — по ходу, 90° — на зрителя), камера сверху 35°
import sys,math,glob
sys.path.insert(0,'.')
from PIL import Image,ImageDraw,ImageFont
import swd,sw45,sw45all
C=sw45.C;E=math.radians(35);L0=28.8 # L0 — настоящая длина от гарды до острия, одна на все варианты
def sc(th,al):
    t,a=map(math.radians,(th,al));return -math.cos(t)*math.cos(a),math.cos(t)*math.sin(a)*math.sin(E)+math.sin(t)*math.cos(E)
def blade(k,n): # k — сдвиг влево на строку, n — строк до острия
    P={};hw=1.75*math.hypot(1,k);snap=k>.6
    for y in range(0,n+1):
        r=n-y;w=min(2.1 if snap else hw,.35+r*.3)+1e-6;c=-math.floor(k*y+.5) if snap else -k*y
        for x in range(-n-3,6):
            u=x-c
            if abs(u)<=w:P[(x,y)]=swd.RI if -.5<=u<.5 or r==0 else swd.LI if u<0 else swd.DK
    B=swd.outline(P);t=max(y for x,y in P)
    return {q:c for q,c in B.items() if q in P or q[1]<=t}
F1='''
.KKKKK..
KLRRLMK.
KLRLMMDK
KEELMDDK
KLLEEDDK
KDMMEDK.
.KKKKK..'''.strip('\n').split('\n')
def draw(n,g,k,rows,h=(0,0),gl=(-3,2),pom=((36,49),),behind=True):
    i=n.replace('/0','').replace('/','');lg=sw45all.leg(i) or {}
    im=sw45.put(Image.open('sw_base/%s.png'%n).convert('RGBA'),g,leg=lg);p=im.load()
    # убрать прежний меч и кулак: берём чистую основу, стираем старый клинок, возвращаем ногу
    b=Image.open('sw_base/%s.png'%n).convert('RGBA');q=b.load();dx,dy=g[0]-34,g[1]-55
    for y in range(g[1]-5,min(95,g[1]+27)):
        for x in range(g[0]-8,g[0]+3):
            if y<g[1]-3 and x>=g[0]-4:continue
            if x==g[0]+2 and q[x+1,y][3]>40:q[x,y]=C['K'];continue
            q[x,y]=(0,0,0,0)
    for x in range(36,40):
        for y in(54,55,56):
            if sum(q[x+dx,y+dy][:3])>200 and q[x+dx,y+dy][3]:q[x+dx,y+dy]=C['K']
    for a,c in lg.items():q[a]=c
    cx,cy=32+dx+h[0],57+dy+h[1];keep=b.copy().load()
    B=blade(k,rows)
    for (x,y),c in B.items():
        a=(cx+x,cy+y)
        if behind and keep[a][3]>40 and a[1]>=58+dy:continue # нога ближе к зрителю, чем меч
        q[a]=c
    sl=lambda j:math.floor(j/2+.5) if k<.6 else math.floor(j*.75+.5) # гарда поперёк клинка
    G={(cx+j,cy-1+sl(j)):C['R'] if -2<=j<=0 else C['L'] if j<0 else C['M'] for j in range(-4,3)}
    G.update({(x,y+1):C['D'] for (x,y) in list(G) if (x,y+1) not in G and x>cx-4})
    fx,fy=30+dx+h[0],50+dy+h[1]
    for x in range(30+h[0],36):q[x+dx,50+dy]=C['K']
    for j,r in enumerate(F1):
        for i2,ch in enumerate(r):
            if ch!='.':q[fx+i2,fy+j]=C[ch]
    for x,c in((fx+2,'M'),(fx+3,'L'),(fx+4,'D'),(fx+5,'E')):q[x,fy]=C[c] # запястье: кулак продолжает предплечье
    for x,y,c in((6,-1,'K'),(7,-2,'K'),(8,-2,'K'),(9,-1,'K'),(8,0,'K'),(6,0,'K'),(7,1,'K'),(7,-1,'R'),(8,-1,'L'),(7,0,'M')):q[fx+x,fy+y]=C[c] # навершие с другой стороны кулака, на той же оси
    for (x,y) in list(G):
        for a in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if a not in G and B.get((a[0]-cx,a[1]-cy),swd.K)==swd.K:q[a]=C['K']
    for x in range(fx+1,fx+7): # просвет между кулаком и гардой
        for y in range(fy+6,cy+2):
            if q[x,y][3]<40 and any((x,y2) in G or keep[x,y2][3]>40 for y2 in range(y,y+3)):q[x,y]=C['K']
    for a,c in G.items():
        if not(behind and a[0]>cx+1 and h[0] and keep[a][3]>40 and a[1]>=58+dy):q[a]=c
    return b
V=[('1. Вперёд и вниз',dict(th=33,al=45)),('2. Низко, к полу',dict(th=39,al=55)),('3. У бедра, за ногой',dict(th=25,al=65,h=(3,1)))]
def make(n='wide/02',g=(34,54)):
    o=[]
    for t,v in V:
        x,y=sc(v['th'],v['al']);k=min((.75,.5,2/3),key=lambda z:abs(z+x/y));o.append((t,draw(n,g,k,round(y*L0)-(k>.6),v.get('h',(0,0)))));print(t,'наклон на экране %d°'%math.degrees(math.atan2(y,-x)),'видимая длина %d%%'%(100*math.hypot(x,y)),k,round(y*L0))
    return o
if __name__=='__main__':
    f=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],20)
    I=[('Сейчас в игре',Image.open('sw_new/wide/02.png').convert('RGBA'))]+make();Z=8;w,h=62,76
    W=Image.new('RGB',(w*Z*2+12,(h*Z+44)*2+12),'#5b4636');d=ImageDraw.Draw(W)
    for i,(t,im) in enumerate(I):
        X,Y=(i%2)*(w*Z+12),(i//2)*(h*Z+56);d.rectangle((X,Y,X+w*Z,Y+43),fill='#17120e');d.text((X+12,Y+9),t,font=f,fill='#f0c060')
        d.ellipse((X+(48-8-20)*Z,Y+44+(78-12-5)*Z,X+(48-8+20)*Z,Y+44+(78-12+3)*Z),fill='#3b2d23');s=im.crop((8,12,8+w,12+h)).resize((w*Z,h*Z),0);W.paste(s,(X,Y+44),s)
    W.save('v.png')
