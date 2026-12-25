# Гибридный герой (2026-12-25): тело — шаблоны PixelLab на облике без меча, меч — наш рисунок в кулаке (hold.py). Только вправо.
# Вход: gibrid/src/<движение>/NN.png (96x96) и gibrid/skelet.json (оценка скелета PixelLab). Выход: gibrid/out/<движение>/NN.png, холст 128x112, тело сдвинуто на (16,16)
import sys,os,json,math,glob
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(H,'..','blue','tools'))
from PIL import Image
import hold,pose8draw as pd
R=os.path.join(H,'gibrid');SIDE=os.environ.get('SIDE','e') # e — вправо; w — влево: меч остаётся в ПРАВОЙ руке (она дальняя от зрителя) и идёт за телом — решение владельца 2026-12-25
WS=SIDE in('w','wn');WN=SIDE=='wn' # wn — второй вариант влево на сравнение: меч в ближней к зрителю руке, поверх тела
SRC='src_w' if WS else 'src';OUT='out_wn' if WN else 'out_w' if WS else 'out';ARM=('LEFT ELBOW','LEFT ARM') if WN else ('RIGHT ELBOW','RIGHT ARM')
KP=json.load(open(os.path.join(R,'skelet_w.json' if WS else 'skelet.json')));OX=OY=16;W,Hh=128,112;L=28.62
# угол меча: base + k*(угол предплечья − средний по движению); 0 — вправо, + — вверх. fa — меч продолжает предплечье с поворотом
RULE={'walking-7':dict(base=-24,k=.35),'breathing-idle':dict(base=-24,k=0),'running-6-frames':dict(base=205,k=.3), # бег: меч отведён назад-вниз, вперёд не торчит (выбор владельца по листу 2026-12-25)
      'running-8-frames':dict(base=-8,k=.3),
      'fight-stance-idle-8-frames':dict(base=62,k=0),'taking-punch':dict(base=-12,k=.5),'falling-back-death':dict(fa=35)}
FIX={'falling-back-death/05':(8,(60,74)),'falling-back-death/06':(4,(62,76))} # упал: меч лежит на полу рядом, а не торчит вверх
FIXW={'falling-back-death/05':(8,(32,74)),'falling-back-death/06':(4,(34,76))} # влево: упал — меч лежит на полу перед телом
def fa(k):
    e,w=KP[k][ARM[0]],KP[k][ARM[1]];return math.degrees(math.atan2(-(w[1]-e[1]),(e[0]-w[0]) if WS else (w[0]-e[0]))),e,w # влево — угол в зеркальной системе «вперёд = 0»
def build(n,r=None,tag=None):
    ks=sorted(k for k in KP if k.startswith(n+'/'));A=[fa(k)[0] for k in ks];m=sum(A)/len(A);r=r or RULE[n];out=os.path.join(R,OUT,tag or n);os.makedirs(out,exist_ok=True)
    for k in ks:
        a,e,w=fa(k);d=math.hypot(w[0]-e[0],w[1]-e[1]) or 1;h=(w[0]+(w[0]-e[0])/d*2.5+OX,w[1]+(w[1]-e[1])/d*2.5+OY) # кулак — чуть дальше запястья по предплечью
        ang=a+r['fa'] if 'fa' in r else r['base']+r['k']*(((a-m+180)%360)-180)
        if k in FIX and not WS:ang=FIX[k][0];h=(FIX[k][1][0]+OX,FIX[k][1][1]+OY) if FIX[k][1] else h
        if WS and not WN and n in('walking-7','breathing-idle'): # дальняя рука скрыта телом, оценка скелета прыгает: держим кулак у медианы, качание ±3
            Wx=sorted(KP[q][ARM[1]][0] for q in ks);Wy=sorted(KP[q][ARM[1]][1] for q in ks);mx,my=Wx[len(Wx)//2],Wy[len(Wy)//2]
            h=(mx+max(-3,min(3,(w[0]-mx)*.5))-2.5+OX,my+max(-2,min(2,(w[1]-my)*.5))+2+OY);ang=r['base']
        if k in FIXW and WS:ang=FIXW[k][0];h=(FIXW[k][1][0]+OX,FIXW[k][1][1]+OY+(2 if WN else 0))
        if WS:ang=180-ang
        body=Image.open(os.path.join(R,SRC,k+'.png')).convert('RGBA');im=Image.new('RGBA',(W,Hh));p=im.load()
        bh=r.get('behind') or (WS and not WN)
        if not bh:im.paste(body,(OX,OY))
        t=math.radians(ang);V=(L*math.cos(t),-L*math.sin(t));st=hold.ST[hold.KIND];S=hold.sword(h,V,st)
        for (x,y),c in S.items():
            if 0<=x<W and 0<=y<Hh:p[x,y]=c
        if bh: # меч за телом (бег: клинок волочится сзади и не торчит вперёд)
            im.alpha_composite(body,(OX,OY));im.save(os.path.join(out,k.split('/')[1]+'.png'));continue
        F=pd.fist(h);kq=int(round((ang+27)/90))%4
        for _ in range(kq):F={(int(h[0])+(y-int(h[1])),int(h[1])-(x-int(h[0]))):c for (x,y),c in F.items()}
        for q,c in F.items():
            if 0<=q[0]<W and 0<=q[1]<Hh:p[q]=c
        hold.leather(im,h,h,V,st,F);im.save(os.path.join(out,k.split('/')[1]+'.png'))
if __name__=='__main__':
    for n in RULE:
        if any(k.startswith(n+'/') for k in KP):build(n)
    print('готово',list(RULE))
