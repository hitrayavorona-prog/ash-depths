# Версия 1.1: тело без меча + меч отдельным слоем. Проверяет, что тело+меч+кулак = кадр 1.0 точка в точку.
import sys,json,os;sys.path.insert(0,'.')
from PIL import Image
import arms3w as A,hold
REC={};real=hold.sword
def run(d,bare):
    REC.clear()
    def sw(h,v,st):
        REC.setdefault('h',[]).append(h);return {} if bare else real(h,v,st)
    hold.sword=sw;lt=hold.leather
    if bare:hold.leather=lambda *a,**k:None
    L=A.do(d);hold.sword=real;hold.leather=lt;return L,list(REC['h'])
OUT={}
for d in ['right','left','front','se']:
    F,H=run(d,0);B,_=run(d,1);st=hold.ST[hold.KIND];top=None;ok=1;os.makedirs('lay/'+d,exist_ok=True);hh=[]
    for (n,f),(_,b),hs in zip(F,B,H):
        S=real(hs,A.V[d],st);h0=(int(hs[0]),int(hs[1]));c=b.copy();p=c.load();fp=f.load();bp=b.load()
        for (x,y),col in S.items():
            if 0<=x<96 and 0<=y<96 and not(d=='left' and bp[x,y][3]>40):p[x,y]=col
        T={(x-h0[0],y-h0[1]):fp[x,y] for x in range(96) for y in range(96) if fp[x,y]!=p[x,y]}
        if top is None:top=T
        if T!=top:ok=0;print(d,n,'top differs',len(T),len(top),sorted(set(T.items())^set(top.items()))[:6])
        b.save('lay/%s/%s.png'%(d,n.replace('wide/','')));hh.append(h0)
    sp={(x-int(H[0][0]),y-int(H[0][1])):c for (x,y),c in real(H[0],A.V[d],st).items()}
    OUT[d]={'h':hh,'top':[[k[0],k[1]]+list(v) for k,v in top.items()],'sw':[[k[0],k[1]]+list(v) for k,v in sp.items()],'frac':[H[0][0]-int(H[0][0]),H[0][1]-int(H[0][1])]}
    print(d,'ok' if ok else 'DIFF','top',len(top),'h',hh[:3])
json.dump(OUT,open('lay/lay.json','w'))
