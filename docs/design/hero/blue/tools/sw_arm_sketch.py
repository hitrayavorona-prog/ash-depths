# Эскизы: рука с мечом вниз-влево. А — как сейчас; Б — кисть сбоку бедра, меч за телом; В — кисть к задней стороне бедра, гарда почти скрыта
import sys,os;sys.path.insert(0,'.')
from PIL import Image,ImageDraw
import hold,pose8draw as pd,sw2
U=sw2.U;L=sw2.L;st=sw2.st;T=(0,0,0,0)
def var(src,dx,dy,behind):
    os.environ['DX']='0';im,h0,_=None,None,None
    sw2.DX,sw2.DY=dx,dy
    if not behind:return sw2.one(src)[0]
    # тело без меча и без кулака: берём кадр «как сейчас» без рисования меча
    real=hold.sword;rf=pd.fist;rl=hold.leather
    hold.sword=lambda *a:{};pd.fist=lambda h:{};hold.leather=lambda *a,**k:None
    im,h0,h=sw2.one(src);hold.sword=real;pd.fist=rf;hold.leather=rl
    p=im.load();V=(U[0]*L,U[1]*L)
    for (x,y),c in real(h,V,st).items():
        if 0<=x<96 and 0<=y<96 and p[x,y][3]<40:p[x,y]=c
    return im
F=['02','08'];VS=[('A',3,-4,0),('Б',7,-5,1),('В',10,-7,1)];z=7
W=Image.new('RGB',(6*62*z,84*z+40),(120,105,90));d=ImageDraw.Draw(W)
for i,(n,dx,dy,b) in enumerate(VS):
    for j,f in enumerate(F):
        im=var('swold/%s.png'%f,dx,dy,b).crop((6,12,68,96)).resize((62*z,84*z),0);W.paste(im,((i*2+j)*62*z,40),im)
        d.text(((i*2+j)*62*z+10,10),'%s  kadr %s'%({'A':'A','Б':'B','В':'V'}[n],f),fill=(255,255,255))
W.save('sw3.png')
