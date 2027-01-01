# Позы Плевуна: к рисункам добавлено движение корпуса — рост, наклон, присед. Только целые строки и столбцы, без размытия.
from PIL import Image
import numpy as np,os,json
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=HERE+'/../../crypt/assets/foes/spit.png'
V=['s','se','e','ne','n','nw','w','sw']; DX=[0,.75,1,.75,0,-.75,-1,-.75]; DY=[1,.7,0,-.7,-1,-.7,0,.7]; F=74
def load(k,n):
    i=Image.open(f'{HERE}/src/{k}.png').convert('RGBA').crop((n*80,0,n*80+80,80))
    a=np.array(i); a[a[...,3]<128]=0; a[a[...,3]>0,3]=255; q=a.astype(int); a[(q[...,2]>q[...,0]+22)&(q[...,3]>0)]=(5,5,7,255); return a
def body(a,up,lean,n): # up — на сколько выше (+) или ниже (−); lean — сдвиг верха по ходу взгляда
    if up>0: # ноги и поясница вытягиваются: повтор строк
        for y in ([58,62,55,66,60,57][:up]): a=np.concatenate([a[1:y+1],a[y:y+1],a[y+1:]])
    for y in sorted([59,63,67,56,53,61][:max(0,-up)]): a=np.concatenate([a[:1]*0,a[:y],a[y+1:]])
    o=np.zeros_like(a)
    for y in range(80):
        k=max(0,min(1,(66-y)/46)); s=int(round(lean*DX[n]*k)); o[y]=np.roll(a[y],s,0)
    return o
def bright(a,k):
    r,g,b=[a[...,i].astype(float) for i in range(3)]; m=(a[...,3]>0)&(r-b>42)&(g>b*1.45+4)&(r>60); a=a.copy(); a[m,:3]=np.clip(a[m,:3]*np.array([k,k*1.02,k]),0,250); return a
def amber(a):
    r,g,b=[a[...,i].astype(float) for i in range(3)]; return (a[...,3]>0)&(r-b>42)&(g>b*1.45+4)&(r>60)
def dry(a): # пустая пасть: нити, повисшие в воздухе, убраны
    a=a.copy()
    for _ in range(8):
        o=np.pad(a[...,3]>0,1).astype(int); c=sum(o[1+i:81+i,1+j:81+j] for i in(-1,0,1) for j in(-1,0,1)); m=amber(a)&(c<6)
        if not m.any(): break
        a[m]=0
    return a
def head(a,n):
    from scipy import ndimage as N
    r,g,b=[a[...,i].astype(int) for i in range(3)]; m=(a[...,3]>0)&(r>95)&(g>70)&(r-b<75); m[46:]=0; m=N.binary_closing(m,np.ones((3,3))); L,c=N.label(m); z=np.bincount(L.ravel()); z[0]=0; ys,xs=np.where(L==z.argmax()); return int(round(xs.mean()))-40,int(round(ys.mean()))-F
ROWS=[('rest','rest',0,0,1),('alert','rest',3,-3,1),('wind','wind',2,-2,.86),('ready','wind',5,-6,1.06),('spit','spit',-4,9,1),('recoil','spit',2,-3,1),('spent','spit',0,2,1)]
W=Image.new('RGBA',(640,80*len(ROWS))); H={}
for r,(nm,k,up,lean,br) in enumerate(ROWS):
    H[nm]=[]
    for n in range(8):
        a=bright(body(load(k,n),up-(2 if nm=='spit' and abs(DX[n])<.5 else 0),lean,n),br); a=dry(a) if nm=='spent' else a; W.paste(Image.fromarray(a),(n*80,r*80)); H[nm].append(head(a,n))
W.save(OUT); print('HEAD для js/spit.js:',json.dumps([H[r[0]] for r in ROWS]))
A=np.array(W)[...,3]>0; c=lambda r,n:A[r*80:r*80+80,n*80:n*80+80]
for x,y in ((0,3),(3,4),(0,4)): print(ROWS[x][0],'→',ROWS[y][0],'силуэт изменился, %:',[round(100*(c(x,n)^c(y,n)).sum()/c(x,n).sum()) for n in range(8)])
