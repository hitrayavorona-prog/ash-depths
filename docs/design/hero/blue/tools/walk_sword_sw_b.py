# Шаг вниз-влево, вариант Б (владелец 2026-12-25): кисть сбоку бедра, меч и кулак за телом — правая рука дальняя (правило 26)
import sys,os;sys.path.insert(0,'.')
from PIL import Image
import hold,pose8draw as pd,sw2
U=sw2.U;L=sw2.L;st=sw2.st
DX,DY=int(os.environ.get('BX',7)),int(os.environ.get('BY',-5))
def one(src):
    sw2.DX,sw2.DY=DX,DY;real=hold.sword;rf=pd.fist;rl=hold.leather
    hold.sword=lambda *a:{};pd.fist=lambda h:{};hold.leather=lambda *a,**k:None
    im,h0,h=sw2.one(src);hold.sword=real;pd.fist=rf;hold.leather=rl
    p=im.load();V=(U[0]*L,U[1]*L);body={(x,y) for x in range(96) for y in range(96) if p[x,y][3]>40}
    S=dict(real(h,V,st));F=rf(h);S.update(F)
    for (x,y),c in S.items():
        if 0<=x<96 and 0<=y<96 and (x,y) not in body:p[x,y]=c
    return im
if __name__=='__main__':
    os.makedirs('sw4',exist_ok=True);z=6;W=Image.new('RGB',(6*60*z,2*80*z),(120,105,90))
    for i in range(12):
        im=one('swold/%02d.png'%i);im.save('sw4/%02d.png'%i);c=im.crop((4,14,64,94)).resize((60*z,80*z),0);W.paste(c,((i%6)*60*z,(i//6)*80*z),c)
    W.save('sw4.png')
