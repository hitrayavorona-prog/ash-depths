# Широкий шаг спиной и стойка. Ноги и плащ — gen/nv41 (PixelLab по расчёту north.py, 12 кадров). Шлем, плечи и руки — из утверждённой стойки, одни на весь шаг.
# Владелец 2026-12-24: «плечи гуляют вверх-вниз, раньше было лучше». Со спины противоход плеч читается как пожимание, поэтому плечи стоят ровно и качаются вместе с телом.
import os,sys;sys.path.insert(0,'.')
from PIL import Image
import arms2
from arms import grid
K=(0,0,0,255);T=(0,0,0,0);OP=lambda c:c[3]>40
HY=[1,1,0,-1,-1,0,1,1,0,-1,-1,0] # качание тела: 2 точки в такт с остальными сторонами (владелец 2026-12-24: «рассинхрон» лицом и спиной)
from rhythm import TW
SW=([0,0,0,1,1,1,1,1,1,1,1,0],[1,1,1,1,1,0,0,0,0,1,1,1]) # рука ниже наплечника: левая, правая — наоборот; не больше точки
cape=lambda c:OP(c) and c[1]>=c[0]+5 and 25<c[2]<118 and c[2]>c[0]+12
Y0,Y1,YJ=29,60,42 # плечи и руки; ниже YJ рука, выше — наплечник
def sides(im): # всё, что снаружи плаща, слева и справа
    p=im.load();R=({},{})
    for s in(0,1):
        for y in range(Y0,Y1):
            xs=range(18,48) if s==0 else range(80,47,-1);run=0;row=[]
            for x in xs:
                c=p[x,y]
                if not OP(c):
                    if row and run==0 and (x>40 if s==0 else x<56):break
                    continue
                if cape(c):
                    run+=1
                    if run>=2:break
                else:run=0
                row.append((x,y,c))
            while row and cape(row[-1][2]):row.pop()
            for x,y_,c in row:R[s][x,y_]=c
    return R
def main():
    I=Image.open('refn_n.png').convert('RGBA');F=[Image.open('gen/nv41/%02d.png'%i).convert('RGBA') for i in range(1,13)]
    S=sides(I);ip=I.load();H={(x,y):ip[x,y] for x in range(26,72) for y in range(12,Y0+6) if OP(ip[x,y])} # верх целиком: шлем, ворот, край капюшона
    for i,f in enumerate(F):
        p=f.load();old=sides(f)
        for y in range(10,Y0):
            for x in range(20,80):p[x,y]=T
        for D in old:
            for k in D:p[k]=T
        N={}
        for (x,y),c in H.items():N[x,y+HY[i]]=c
        for s in(0,1):
            d=SW[s][i];t=TW[i] if s==0 else 1-TW[i] # поворот плеч: на точку, как в остальных сторонах
            for lay in(0,1): # сначала рука, сверху наплечник
                for (x,y),c in S[s].items():
                    if y<YJ if lay else y>=YJ-2:N[x,y+HY[i]+t+(0 if lay else d)]=c
        for y in range(Y0-2,Y1+2): # между плащом и рукой — ткань
            for s in(0,1):
                a=[x for x in range(20,48) if (x,y) in N] if s==0 else [x for x in range(48,80) if (x,y) in N]
                q=1 if s==0 else -1;inn=(max(a) if s==0 else min(a)) if a else None
                if inn is None:continue
                last=None
                for x in range(47 if s==0 else 48,inn,-q):
                    if cape(p[x,y]):last=p[x,y]
                    elif not OP(p[x,y]) and (x,y) not in N:p[x,y]=last or K
                for x in range(inn,18 if s==0 else 82,-q):
                    if (x,y) not in N:p[x,y]=T
        for k,c in N.items():p[k]=c
        for y in range(Y1-4,Y1+6): # край плаща ниже кисти обведён
            for x in range(24,74):
                if cape(p[x,y]) and (x,y) not in N:
                    for q in(-1,1):
                        if not OP(p[x+q,y]):p[x+q,y]=K
        for y in range(Y0,66): # обрывки прежней руки и меча в воздухе
            C_=[x for x in range(24,74) if cape(p[x,y])]
            for x in range(18,84):
                if C_ and (x<min(C_)-1 or x>max(C_)+1) and (x,y) not in N:p[x,y]=T
        arms2.specks(f)
    os.makedirs('ab2/back/wide',exist_ok=True);I.save('ab2/back/idle.png')
    for i,f in enumerate(F):f.save('ab2/back/wide/%02d.png'%i)
    grid([('idle',I.crop((22,14,82,82)))]+[('%02d'%i,f.crop((22,14,82,82))) for i,f in enumerate(F)],'m_back.png',(0,0,60,68),6,5)
if __name__=='__main__':main()
