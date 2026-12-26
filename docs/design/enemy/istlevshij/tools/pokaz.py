# Показ Истлевшего: видео и листы в show/. python3 pokaz.py <что> [...]: posled | promah | uron | tempy | krupno | listy | vse
import sys,os
from PIL import Image,ImageDraw
import scena as S,oruzhie as O
AT,ST=S.AT,S.ST
GAIT=dict(clip='C5-nastup-12',step=3.4,tf=75)     # наступление в низкой стойке: точек рисунка за кадр (замер стоп по скелету: 27 за цикл) и длительность кадра, мс → 0,96 клетки/с
CALM=dict(clip='C-shag',step=2.95,tf=85)           # спокойный шаг: 23,6 точки за цикл → 0,74 клетки/с
XA=S.HERO[0]-int(1.35*S.CELL)                      # где враг встаёт для удара: 1,35 клетки от героя
def posled(slow=1,name='01-posledovatelnost'):
    x0=XA-int(2.9*S.CELL);tl=[('A-pokoj',k%8,x0,150,'покой: сгорблен, меч опущен') for k in range(9)]
    tl+=[(ST,0,x0,110,'заметил'),(ST,1,x0,520,'заметил: поднял голову'),(ST,2,x0,130,'собрался')]
    tl+=S.walk(x0,XA,GAIT['tf'],GAIT['step'],'сближение: наступает в низкой стойке',GAIT['clip'])
    tl+=[(ST,3,XA,130,'боевая стойка')]+S.stoika(XA,720)
    tl+=[(AT,0,XA,90,'боевая стойка')]+S.ataka(XA,'средний',True)+[(AT,11,XA,170,'боевая стойка')]+S.stoika(XA,900)
    S.video(name,tl,(110,120,1170,640),slow=slow)
def promah(name='02-promah'):
    xm=S.HERO[0]-int(2.0*S.CELL);tl=[]
    for r in range(2):tl+=S.stoika(xm,720)+[(AT,0,xm,90,'боевая стойка')]+S.ataka(xm,'средний',False)+[(AT,11,xm,170,'боевая стойка')]
    tl+=S.stoika(xm,720);S.video(name,tl,(360,150,1120,600),note='мимо')
def shag(name='07-shag-spokojnyj'):
    x0=S.HERO[0]-int(5.6*S.CELL);x1=S.HERO[0]-int(1.9*S.CELL);tl=S.walk(x0,x1,CALM['tf'],CALM['step'],'спокойный шаг: сгорблен, меч опущен',CALM['clip'])
    tl+=[('A-pokoj',k%8,x1,150,'покой') for k in range(6)];S.video(name,tl,(110,150,1170,600))
def uron(name='03-uron-gibel'):
    U='B2-uron';D='A-smert-nazad';tl=S.stoika(XA,720)
    for r in range(2):tl+=[(U,0,XA,70,'получил удар'),(U,1,XA,110,'получил удар: отшатнулся'),(U,2,XA,90,'возвращается в стойку'),(U,3,XA,90,'возвращается в стойку')]+S.stoika(XA,720)
    tl+=[(D,i,XA,(80 if i<4 else 95),'гибель: меч выпадает из руки') for i in range(12)]+[(D,11,XA,1500,'гибель: тело и меч остаются лежать')]
    S.video(name,tl,(360,150,1120,600))
def tempy(name='04-tempy'):
    P=[];cr=(XA-200,190,S.HERO[0]+130,520)
    for t in ('быстрый','средний','тяжёлый'):
        p=S.TEMPO[t];warn=sum(p['w']);tl=[]
        for r in range(3):tl+=S.stoika(XA,900)+[(AT,0,XA,90,'боевая стойка')]+S.ataka(XA,t,r!=2)+[(AT,11,XA,170,'боевая стойка')]
        tl+=S.stoika(XA,500)
        P.append((f'{t.capitalize()}: от первого движения до контакта '+f'{warn/1000:.2f}'.replace('.',',')+' сек.',tl,cr))
    S.video_multi(name,P,scale=2,head='Три темпа на одном рисунке (третий удар — промах)')
def krupno(slow=1,name='06-krupno'):
    cr=(XA-210,170,S.HERO[0]+150,540);tl=[]
    for hit in (True,False,True,False)[:(2 if slow!=1 else 4)]:
        tl+=S.stoika(XA,720 if slow==1 else 360)+[(AT,0,XA,90,'боевая стойка')]+S.ataka(XA,'средний',hit)+[(AT,11,XA,170,'боевая стойка')]
    tl+=S.stoika(XA,500 if slow==1 else 200);S.video(name,tl,cr,slow=slow,scale=2,note='попадание, затем промах')
if __name__=='__main__':
    a=sys.argv[1:] or ['vse'];on=lambda k:k in a or 'vse' in a
    if on('posled'):posled()
    if on('promah'):promah()
    if on('uron'):uron()
    if on('shag'):shag()
    if on('tempy'):tempy()
    if on('krupno'):krupno()
    if on('medlenno'):krupno(4,'05-medlenno')
