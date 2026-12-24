# «Вниз-влево»: меч низко и вперёд по ходу, остриё вниз-влево под 45° (расчёт: наклон меча к полу тот же, что во «влево»; клинок сокращён перспективой)
import glob,sys
from PIL import Image,ImageDraw,ImageFont
sys.path.insert(0,'.')
import swd
H=lambda h:tuple(int(h[i:i+2],16) for i in(0,2,4))+(255,)
C={'K':H('000000'),'R':H('edf6f9'),'L':H('aec0c6'),'M':H('818f9f'),'D':H('606b7b'),'E':H('41415f'),'.':(0,0,0,0)}
HAND='''
.KLRLMK..
KLRRLDK..
KMLKLMDK.
KLLMKLDK.
KDMLMKEK.
.KDMDEK..
..KKKK...'''.strip('\n').split('\n') # левый верх (29,51): кулак в латной перчатке, тёмная черта — между пальцами, поперёк рукояти
A1,A2,CAP=3,8,0 # с какого расстояния до острия клинок набирает ширину; CAP=0 — перед самой точкой острия контура нет
def blade(N=18): # симметричный клинок вниз-влево: ось — прямая диагональ, u — отступ от оси, r — сколько до острия; обе кромки сужаются одинаково и сходятся в одной точке
    c1=N+1;P={}
    col={-2:swd.LI,-1:swd.LI,0:swd.RI,1:swd.DK,2:swd.DK} # грань к свету, ребро, грань в тени — одинаковы по всей длине
    for y in range(0,c1+1):
        for x in range(-c1-1,2):
            u=x+y;r=2*c1-(y-x)
            if y-x>=4 and r>=0 and abs(u)<=2 and r>={0:0,1:A1,2:A2}[abs(u)]:P[(x,y)]=col[u]
    B=swd.outline(P)
    if not CAP:
        for q in((-c1-1,c1),(-c1,c1+1)):B.pop(q,None)
    return B
def put(im,g,N=18,leg=None): # leg — нога, которую раньше закрывал клинок: рисуется до меча
    p=im.load();dx,dy=g[0]-34,g[1]-55 # g — середина прежней гарды
    for y in range(g[1]-5,min(95,g[1]+27)):
        for x in range(g[0]-8,g[0]+3):
            if y<g[1]-3 and x>=g[0]-4:continue
            if x==g[0]+2 and p[x+1,y][3]>40:p[x,y]=C['K'];continue
            p[x,y]=(0,0,0,0)
    for x in range(36,40): # остаток прежней гарды у бедра
        for y in(54,55,56):
            if sum(p[x+dx,y+dy][:3])>200 and p[x+dx,y+dy][3]:p[x+dx,y+dy]=H('151526')
    for q,c in (leg or {}).items():p[q]=c
    for x in range(30,36):p[x+dx,50+dy]=C['K']
    B=blade(N);cx,cy=30+dx,57+dy
    for (x,y),c in B.items():p[cx+x,cy+y]=c
    gd={(cx+k,cy+k):C['R'] if abs(k)<=1 else C['L'] if k<0 else C['M'] for k in range(-3,4)}
    gd.update({(cx+k-1,cy+k):C['D'] for k in range(-2,4)})
    for (x,y) in gd:
        for a,b in((1,0),(-1,0),(0,1),(0,-1)):
            q=(x+a,y+b)
            if q not in gd and B.get((q[0]-cx,q[1]-cy),swd.K)==swd.K:p[q]=C['K']
    for q,c in gd.items():p[q]=c
    for j,r in enumerate(HAND):
        for i,ch in enumerate(r):
            if ch!='.':p[29+dx+i,51+dy+j]=C[ch]
    for q,c in gd.items():p[q]=c
    for x,y,c in((37,50,'L'),(38,49,'R'),(38,50,'M'),(37,49,'K'),(38,48,'K'),(39,49,'K'),(39,50,'K'),(38,51,'K'),(37,51,'K'),(36,51,'K'),(36,50,'K')):p[x+dx,y+dy]=C[c]
    return im
if __name__=='__main__':
    D='/home/user/ash-depths/docs/design/hero/blue/';f=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],26)
    a=Image.open(D+'sw/wide/04.png').convert('RGBA');b=put(a.copy(),(34,55));b.save('sw45_04.png');Z=9;w,h=62,72
    W=Image.new('RGB',(w*Z*2+20,h*Z+50),'#5b4636');d=ImageDraw.Draw(W);d.rectangle((0,0,W.width,49),fill='#17120e')
    for i,(im,t) in enumerate(((a,'Сейчас'),(b,'Предложение'))):
        s=im.crop((8,12,8+w,12+h)).resize((w*Z,h*Z),0);X=i*(w*Z+20);dr=ImageDraw.Draw(W);dr.ellipse((X+(48-8-20)*Z,50+(78-12-5)*Z,X+(48-8+20)*Z,50+(78-12+3)*Z),fill='#3b2d23');W.paste(s,(X,50),s);d.text((X+14,9),t+': широкий вниз-влево, кадр 4',font=f.font_variant(size=20),fill='#f0c060')
    W.save('/home/user/ash-depths/docs/design/hero/show/mech-vniz-vlevo.png')
