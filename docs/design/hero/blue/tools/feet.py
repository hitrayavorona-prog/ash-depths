# Опора стопы: в каждом кадре голень вытягивается или поджимается так, чтобы стоящая на полу стопа ехала назад по экрану ровнее и дальше.
# Вправо и влево не трогаем: там стопа уже стоит. Запуск: python3 feet.py <куда> [наклон диагоналей] [наклон вверх-вниз]
import sys,os,glob
import numpy as np
from collections import Counter
from PIL import Image
from feet0 import sword
B='/home/user/ash-depths/docs/design/hero/blue/'
src=open('/home/user/ash-depths/tools/heropack.py').read();i=src.index('EAST=');j=src.index('OWN=');exec(src[i:j])
X={'se':SE_['wide'],'sw':SW_['wide'],'nw':NW_['wide'],'ne':NE_['wide'],'front':{'near':[38]*12,'far':[57]*12},'back':{'near':[57]*12,'far':[38]*12}}
UP={'nw','ne','back'}
def files(d):
    for k in('wide_b','wide'):
        f=sorted(glob.glob(B+d+'/'+k+'/*.png'))
        if f:return k,f
def capecol():
    A=np.array(Image.open(B+'back/idle.png').convert('RGBA'));c=Counter(tuple(int(v) for v in p[:3]) for p in A[46:66,38:58].reshape(-1,4));tot=sum(c.values())
    return {k for k,n in c.items() if n>tot*.03 and k[2]-k[0]>=18}
CAPE=capecol()
W=[3,2,1,0,-1,-2,-3,-2,-1,0,1,2] # один закон на все стороны и обе ноги: стопа ставится дальше вперёд и уходит дальше назад, по точке за кадр
def comp(L,x0,y1,xa,xb): # связная нога от стопы вверх до колена
    c=[(y,x) for y in range(y1,96) for x in range(max(xa,x0-4),min(xb,x0+5)) if L[y,x]]
    if not c:return set()
    top=max(c);st=[top];seen={top}
    while st:
        y,x=st.pop()
        for u in(-1,0,1):
            for v in(-1,0,1):
                q=(y+u,x+v)
                if y1<=q[0]<96 and xa<=q[1]<xb and q not in seen and L[q]:seen.add(q);st.append(q)
    return seen
def run(d,amp):
    k0,fs=files(d);F=[np.array(Image.open(f).convert('RGBA')) for f in fs];sg=-1 if d in UP else 1;so,SM=sword(F) if d=='front' else (None,None);out=[];Y1=62
    for f,A in enumerate(F):
        op=A[...,3]>40;c=np.zeros((96,96),bool)
        for k in CAPE:c|=(A[...,:3]==k).all(2)
        c&=op;w=np.roll(SM,so[f],(0,1)) if SM is not None else np.zeros((96,96),bool)
        hem=np.zeros(96,int)
        if d in UP:
            low=[max(np.where(c[:,x])[0],default=0) if c[56:,x].sum()>3 else 0 for x in range(96)]
            for x in range(96):hem[x]=max(low[max(0,x-1):x+2]) and max(low[max(0,x-1):x+2])+1
        L=op&~w
        if d in UP:
            for x in range(96):L[:hem[x]+1,x]=L[:hem[x]+1,x]&(hem[x]==0)
        else:L&=~c
        xs={'near':X[d]['near'][f],'far':X[d]['far'][f]};of={'near':sg*W[f]*amp/3,'far':-sg*W[f]*amp/3};of={k:int(round(v)) for k,v in of.items()}
        R=A.copy()
        if abs(xs['near']-xs['far'])>5 and any(of.values()):
            mid=(xs['near']+xs['far'])/2;todo=[]
            for nm in('near','far'):
                lo,hi=(0,int(mid)+1) if xs[nm]<mid else (int(mid)+1,96);lo=max(lo,xs[nm]-12);hi=min(hi,xs[nm]+13)
                P=comp(L,xs[nm],Y1,max(0,xs[nm]-12),min(96,xs[nm]+13));xx=[x for y,x in P if y>=66]
                if xx and d in UP and max(xx)-min(xx)<=13: # видна одна нога целиком: чья она — решает её середина, пополам не режем
                    cx=sum(xx)/len(xx)
                    if min(xs,key=lambda q:abs(xs[q]-cx))!=nm:continue
                else:P=comp(L,xs[nm],Y1,lo,hi)
                if P:todo.append((of[nm],P))
            for dy,P in todo:
                for q in P:R[q]=(0,0,0,0)
            for dy,P in todo:
                xx_={x for y,x in P};um=sum(hem[x]>0 for x in xx_)*2>=len(xx_)
                bt=max(y for y,x in P);bo=max(Y1+5,bt-9)
                for x in {x for y,x in P}:
                    col={y:tuple(A[y,x]) for y,xx in P if xx==x};t=min(col);h=(hem[x] or t-1) if um else 0
                    for y in range(Y1,96):
                        if h: # из-под плаща: вниз — верх голени повторяется, вверх — уходит под плащ
                            if y<=h:continue
                            sy=y-dy if y-dy>=h+1 else (h+1 if dy>0 else y-dy)
                        else:sy=y-dy if y>=bo+dy else int(round(Y1+(y-Y1)*(bo-Y1)/max(1,bo+dy-Y1)))
                        if sy in col and not w[y,x]:R[y,x]=col[sy]
        out.append(R)
    return k0,fs,out
if __name__=='__main__':
    O=sys.argv[1]
    for d in X:
        k,fs,out=run(d,float(sys.argv[2]) if len(sys.argv)>2 else 3);os.makedirs(f'{O}/{d}/{k}',exist_ok=True)
        for f,R in zip(fs,out):Image.fromarray(R).save(f'{O}/{d}/{k}/'+os.path.basename(f))
