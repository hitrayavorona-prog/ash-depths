# Покой вниз-влево, вариант Б: меч и кулак за телом, как в шаге (tools/walk_sword_sw_b.py). Старый меч (кулак (36,51), 226°) убирается, тело под ним дорисовывается соседним цветом строки
import sys,math,os;sys.path.insert(0,'.')
from PIL import Image
import hold,pose8draw as pd,sw2
B='/home/user/ash-depths/docs/design/hero/blue/sw/';T=(0,0,0,0);L=28.62;st=hold.ST[hold.KIND]
def run(src,dst,h=(41,46)):
    im=Image.open(src).convert('RGBA');p=im.load();t=math.radians(226);V0=(L*math.cos(t),-L*math.sin(t));h0=(36,51)
    S=set(hold.sword(h0,V0,st))|set(pd.fist(h0));S|={(x+a,y+b) for x,y in S for a in(-1,0,1) for b in(-1,0,1) if abs((x-h0[0]))+abs(y-h0[1])>9 or 1}
    S={q for q in S if 0<=q[0]<96 and 0<=q[1]<96 and p[q][3]>0}
    for y in range(96):
        row=[x for x in range(96) if p[x,y][3]>40 and (x,y) not in S]
        for x in [x for x in range(96) if (x,y) in S]:
            if not row or x<min(row):p[x,y]=T
            else:p[x,y]=p[min(row,key=lambda r:abs(r-x)),y]
    U=sw2.U;V=(U[0]*L,U[1]*L);body={(x,y) for x in range(96) for y in range(96) if p[x,y][3]>40}
    D=dict(hold.sword(h,V,st));D.update(pd.fist(h))
    for (x,y),c in D.items():
        if 0<=x<96 and 0<=y<96 and (x,y) not in body:p[x,y]=c
    im.save(dst);return im
if __name__=='__main__':
    a=Image.open(B+'idle.png').convert('RGBA');b=run(B+'idle.png','idle_b.png');c=Image.open('sw4/00.png').convert('RGBA');z=8
    W=Image.new('RGB',(3*60*z,80*z),(120,105,90))
    for i,im in enumerate((a,b,c)):
        q=im.crop((4,14,64,94)).resize((60*z,80*z),0);W.paste(q,(i*60*z,0),q)
    W.save('idle_b_chk.png')
