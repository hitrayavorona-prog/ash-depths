import sys,math;sys.path.insert(0,'.')
from PIL import Image,ImageDraw,ImageFont
import glob,hold
import pose8draw as pd
src=open('arms2.py').read().replace("__name__=='__main__'","0")
src=src.replace("pre=im.copy()","pre=im.copy();PRE[n]=(pre,dict(A),h,yb,hx,xl)",1)
g={'__name__':'t','PRE':{}};exec(compile(src,'t','exec'),g)
g['do_sw2']();PRE=g['PRE']
OP=lambda c:c[3]>40
SX=dict(hold.ST['B'],p=1,pr=0,gl=3.8)
def put(im,D):
    p=im.load()
    for (x,y),c in D.items():
        if 0<=x<96 and 0<=y<96:p[x,y]=c
def sw(n,hx,hy,guard=5.0,v=(-20.1,20.1)):
    pre,A,h0,yb,ohx,xl=PRE[n];B=Image.new('RGBA',(96,96));h=(hx,hy);S=dict(SX,g=guard);F=pd.fist(h)
    put(B,hold.sword((hx+.5,hy),v,S))
    dy=hy-h0[1];n0=max(1,h0[1]-yb)
    put(B,{(x+round((hx-ohx)*max(0,min(1,(y-yb+5)/(h0[1]-yb+2)))),y+round(dy*max(0,min(1,(y-yb+7)/9)))):c for (x,y),c in A.items()})
    put(B,F);hold.leather(B,h,(hx+.5,hy),v,S,F)
    B.alpha_composite(pre);return B
def ne(n,ang,h):
    s=src.replace("vv=pr(th(i),PS,315)","vv=VV").replace("h=((58,58,58,59,59,59,59,59,59,59,59,58)[i],(57,57,57,56,56,57,57,57,57,56,56,57)[i]) if i>=0 else (hx+d,hy)","h=HH")
    L=25.0;g2={'__name__':'t','PRE':{},'VV':(L*math.cos(math.radians(ang)),L*math.sin(math.radians(ang))),'HH':h};exec(compile(s,'t','exec'),g2);return dict(g2['do_ne2']())[n]
if __name__=='__main__':
    f=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],22)
    Z=6;W=Image.new('RGB',(3*540,4*(66*Z+36)),'#5b4636');D=ImageDraw.Draw(W)
    c=lambda d,n:Image.open('ab2/%s/%s.png'%(d,n)).convert('RGBA')
    R=[[('Вниз-влево: сейчас',c('sw',n)),('1: кулак за бедром, гарда видна',sw(n,37,53)),('2: кулак и гарда глубже за телом',sw(n,40,52,6.5))] for n in('idle','wide/03')]+[[('Вверх-вправо: сейчас (15°)',c('ne',n)),('3: клинок 30° вниз',ne(n,30,h)),('4: клинок 42° вниз',ne(n,42,h))] for n,h in(('idle',(59,56)),('wide/03',(62,55)))]
    for r,row in enumerate(R):
        for k,(t,im) in enumerate(row):
            b=(4,16,94,82);q=im.crop(b).resize((90*Z,66*Z),0);W.paste(q,(k*540,r*(66*Z+36)+36),q);D.text((k*540+8,r*(66*Z+36)+5),t,font=f,fill='#f0c060' if k else '#c8b8a0')
    W.save('v.png')
