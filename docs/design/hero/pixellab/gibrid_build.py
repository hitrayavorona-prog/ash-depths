# Гибридный герой (2026-12-25): тело — шаблоны PixelLab на облике без меча, меч — наш рисунок в кулаке (hold.py). Только вправо.
# Вход: gibrid/src/<движение>/NN.png (96x96) и gibrid/skelet.json (оценка скелета PixelLab). Выход: gibrid/out/<движение>/NN.png, холст 128x112, тело сдвинуто на (16,16)
import sys,os,json,math,glob
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(H,'..','blue','tools'))
from PIL import Image
import hold,pose8draw as pd
R=os.path.join(H,'gibrid');KP=json.load(open(os.path.join(R,'skelet.json')));OX=OY=16;W,Hh=128,112;L=28.62
# угол меча: base + k*(угол предплечья − средний по движению); 0 — вправо, + — вверх. fa — меч продолжает предплечье с поворотом
RULE={'walking-7':dict(base=-24,k=.35),'breathing-idle':dict(base=-24,k=0),'running-6-frames':dict(base=205,k=.3), # бег: меч отведён назад-вниз, вперёд не торчит (выбор владельца по листу 2026-12-25)
      'running-8-frames':dict(base=-8,k=.3),
      'fight-stance-idle-8-frames':dict(base=62,k=0),'taking-punch':dict(base=-12,k=.5),'falling-back-death':dict(fa=35)}
FIX={'falling-back-death/05':(8,(60,74)),'falling-back-death/06':(4,(62,76))} # упал: меч лежит на полу рядом, а не торчит вверх
def fa(k):
    e,w=KP[k]['RIGHT ELBOW'],KP[k]['RIGHT ARM'];return math.degrees(math.atan2(-(w[1]-e[1]),w[0]-e[0])),e,w
def build(n,r=None,tag=None):
    ks=sorted(k for k in KP if k.startswith(n+'/'));A=[fa(k)[0] for k in ks];m=sum(A)/len(A);r=r or RULE[n];out=os.path.join(R,'out',tag or n);os.makedirs(out,exist_ok=True)
    for k in ks:
        a,e,w=fa(k);d=math.hypot(w[0]-e[0],w[1]-e[1]) or 1;h=(w[0]+(w[0]-e[0])/d*2.5+OX,w[1]+(w[1]-e[1])/d*2.5+OY) # кулак — чуть дальше запястья по предплечью
        ang=a+r['fa'] if 'fa' in r else r['base']+r['k']*(((a-m+180)%360)-180)
        if k in FIX:ang=FIX[k][0];h=(FIX[k][1][0]+OX,FIX[k][1][1]+OY) if FIX[k][1] else h
        body=Image.open(os.path.join(R,'src',k+'.png')).convert('RGBA');im=Image.new('RGBA',(W,Hh));p=im.load()
        if not r.get('behind'):im.paste(body,(OX,OY))
        t=math.radians(ang);V=(L*math.cos(t),-L*math.sin(t));st=hold.ST[hold.KIND];S=hold.sword(h,V,st)
        for (x,y),c in S.items():
            if 0<=x<W and 0<=y<Hh:p[x,y]=c
        if r.get('behind'): # меч за телом (бег: клинок волочится сзади и не торчит вперёд)
            im.alpha_composite(body,(OX,OY));im.save(os.path.join(out,k.split('/')[1]+'.png'));continue
        F=pd.fist(h);kq=int(round((ang+27)/90))%4
        for _ in range(kq):F={(int(h[0])+(y-int(h[1])),int(h[1])-(x-int(h[0]))):c for (x,y),c in F.items()}
        for q,c in F.items():
            if 0<=q[0]<W and 0<=q[1]<Hh:p[q]=c
        hold.leather(im,h,h,V,st,F);im.save(os.path.join(out,k.split('/')[1]+'.png'))
if __name__=='__main__':
    for n in RULE:build(n)
    build('running-6-frames',dict(base=-38,k=.3),'running-6-fwd') # второй вариант бега для сравнения: меч вперёд, но остриё опущено к полу и не торчит в соседнюю клетку
    print('готово',list(RULE))
