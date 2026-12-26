# Показ итоговой походки Истлевшего «Б с чертами А» и её переходов. python3 pokaz3.py itog|krupno|vhody|stop|sravn|siluet|list
# Скорость 1,0 клетки/сек.; тело за кадр рисунка проходит столько, сколько опорная стопа (замер по суставам) — стопы не скользят.
import sys,os
sys.dont_write_bytecode=True
import scena as S,oruzhie as O,pohodka as PH,clips as C
from PIL import Image,ImageDraw
K=O.K();G='P3-B5';U=75.7;V=1.0
def step(c=G):
    X=[K[f'telo/{c}/{i:02d}']['RIGHT LEG'][0] for i in range(12)];return (X[0]-X[7])/7
def TF(c=G,v=V):return step(c)/(v*47)*1000
def walk(x,nfr,i0=0,cap='идёт на героя, меч опущен',c=G,v=V):
    L=[];d=step(c)*S.Z;tf=TF(c,v);sub=max(1,int(round(tf/(1000/60))))
    for j in range(nfr):
        for q in range(sub):L.append((c,(i0+j)%12,x+d*(j+q/sub),tf/sub,cap))
    return L,x+d*nfr
def per(kind,i,x,cap):
    """переход из кадра шага i (с нуля), стоящего в x: kind 'udar' или 'stop'. Возвращает (расписание, x в конце)"""
    P=C.perehod(i,C.ATAKA3[1] if kind=='udar' else C.ATAKA3[0]);H=C.hod_px(i,P);tf=TF();L=[]
    key='RIGHT LEG' if C.TOCH[i][0]=='right' else 'LEFT LEG';f0=K[f'telo/{G}/{i:02d}'][key][0]     # поправка по замеру: если рисунок перехода сдвинут относительно расчёта, двигаем весь переход
    res=[f0-(K[f'telo/T2-{kind}-{i+1}/{j:02d}'][key][0]+H[j]*U) for j in range(len(P)-1)];fix=sum(res)/len(res);fix=fix if abs(fix)>1.5 else 0
    for j in range(len(P)):L.append((f'T2-{kind}-{i+1}',j,x+(H[j]*U+(fix if j<len(P)-1 else fix*0.5))*S.Z,tf if j<len(P)-1 else (S.TEMPO['средний']['w'][0] if kind=='udar' else 120),cap))
    return L,x+H[-1]*U*S.Z
def udar(x,hit=True):
    A=S.ataka(x,'средний',hit);return A[1:]+[(S.AT,11,x,170,'после удара: стойка')]
def go(x):
    P=C.go();s0=C.ATAKA3[0]['left_foot'][1];tf=TF();L=[('T2-go',j,x+(s0-p['left_foot'][1])*U*S.Z,tf,'снова пошёл') for j,p in enumerate(P[:-1])]
    return L,x+(s0-P[-1]['left_foot'][1])*U*S.Z            # x для кадра 10 шага (индекс 9)
def start(x):
    P=C.start(C.GK);ms=[260,420,150,120];caps=['заметил','поднял голову','переносит вес','первый шаг'];L=[('T2-start',i,x-P[i]['left_foot'][1]*U*S.Z,ms[i],caps[i]) for i in range(4)]
    return L,x-P[4]['left_foot'][1]*U*S.Z                   # x для кадра 12 шага (индекс 11)
def itog(scale=1,name='60-itog-pokoj-shag-udar',big=0):
    XA=S.HERO[0]-int(1.35*S.CELL);d=step()*S.Z;_,dv=per('udar',6,0,'');nfr=1+12+7       # кадр 12, цикл, кадры 1–7
    x12=XA-dv-d*(nfr-1);_,ds=start(0);x0=x12-ds
    tl=[('A-pokoj',j%8,x0,150,'покой: стоит сгорбленный') for j in range(8)];a,x=start(x0);tl+=a
    b,x=walk(x,nfr-1,11);tl+=b+[(G,6,x,TF(),'идёт на героя, меч опущен')];c,x=per('udar',6,x,'последний шаг: меч уходит за плечо');tl+=c+udar(x)
    tl+=S.stoika(x,500);e,x=go(x);tl+=e;f,x=walk(x,6,9,'снова идёт');tl+=f
    S.video(name,tl,((int(x0)-100,240,1066,496) if big else (max(0,int(x0)-150),150,1190,600)),scale=scale,note='итог: Б с чертами А · 1,0 клетки/сек.'+(' · вдвое крупнее' if big else ''))
def krupno():itog(scale=2,name='65-itog-krupno',big=1)
def vhody():
    """вход в удар с четырёх точек шага: до удара противник идёт до нужного кадра, дальше — переход и удар"""
    P=[];XA=S.HERO[0]-int(1.35*S.CELL);d=step()*S.Z
    for i in (0,3,6,9):
        _,dv=per('udar',i,0,'');n=12+i;x0=XA-dv-d*n;tl,x=walk(x0,n,0,'идёт');tl+=[(G,i,x,TF(),'идёт')];c,x=per('udar',i,x,'переход в удар с кадра %d'%(i+1));tl+=c+udar(x)+S.stoika(x,400)
        P.append(('Сигнал на кадре %d · на полу %s стопа'%(i+1,'правая' if C.TOCH[i][0]=='right' else 'левая'),tl,(430,250,1130,500)))
    S.video_multi('61-vhody-v-udar',P,slow=2.5,head='Вход в удар с четырёх точек шага')
def stop():
    P=[];XS=S.HERO[0]-int(2.6*S.CELL);d=step()*S.Z
    for i in (0,3,6,9):
        _,dv=per('stop',i,0,'');n=12+i;x0=XS-dv-d*n;tl,x=walk(x0,n,0,'идёт');tl+=[(G,i,x,TF(),'идёт')];c,x=per('stop',i,x,'остановка с кадра %d'%(i+1));tl+=c+S.stoika(x,700);e,x=go(x);tl+=e;f,x=walk(x,9,9,'снова пошёл');tl+=f
        P.append(('Остановка на кадре %d → стойка → шаг'%(i+1),tl,(300,250,1130,500)))
    S.video_multi('62-ostanovka-i-vozobnovlenie',P,slow=2.5,head='Остановка и возобновление шага')
def sravn():
    S.FLOOR=606;P=[]
    for c,t in (('P2-A','А. Близко к референсу (исходный)'),('P2-B','Б. Скелет в остатках доспехов (исходный)'),(G,'Итог: Б с чертами А')):
        d=step(c)*S.Z;tl,_=walk(-30,int(1360/d),0,t,c);P.append(('',tl,(0,268,1290,650)))
    S.video_multi('63-sravnenie-A-B-itog',P,head='Исходные А и Б и доработанная походка — скорость 1,0 клетки/сек.');S.FLOOR=465
def siluet(secs=8):
    import shutil,subprocess;tmp='/tmp/claude-0/s/447826742143/scratchpad/ist/v_sil3';shutil.rmtree(tmp,ignore_errors=True);os.makedirs(tmp);Z=4;W=480;H=470
    CL=(('P2-A','А (исходный)'),('P2-B','Б (исходный)'),(G,'Итог: Б с чертами А'))
    def sil(c,i):
        im=Image.open(f'{O.R}/out/{c}/{i:02d}.png').convert('RGBA').crop((40,24,160,124));a=im.split()[3].point(lambda v:255 if v>40 else 0);s=Image.new('RGBA',im.size,(24,22,26,255));s.putalpha(a);return s.resize((im.width*Z,im.height*Z),Image.NEAREST)
    for f in range(secs*60):
        t=f/60*1000;fr=Image.new('RGB',(3*W,H),(206,200,190));dr=ImageDraw.Draw(fr)
        for j,(c,nm) in enumerate(CL):
            tf=TF(c);s=sil(c,int(t/tf)%12);fr.paste(s,(j*W,40),s);gy=40+(O.PAD[1]+81-24)*Z+2;dr.line((j*W,gy,j*W+W,gy),fill=(120,112,104),width=3);off=(t/tf*step(c)*Z)%80
            for x in range(-80,W+80,80):
                xx=j*W+x-off
                if j*W<xx<j*W+W-2:dr.line((xx,gy,xx,gy+14),fill=(120,112,104),width=3)
            dr.text((j*W+12,10),nm,font=S.F(20),fill=(40,36,34));dr.text((j*W+12,H-30),'1,0 клетки/сек. · цикл %.2f сек.'%(tf*12/1000),font=S.F(16,0),fill=(70,64,60))
            if j:dr.line((j*W,0,j*W,H),fill=(160,152,144),width=2)
        fr.save('%s/%05d.png'%(tmp,f),compress_level=1)
    out=S.SHOW+'/64-siluety-A-B-itog.mp4';subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','60','-i',tmp+'/%05d.png','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart',out],check=True);shutil.rmtree(tmp,ignore_errors=True);print(out)
def list():
    Z=3;cw=104*Z;ch=96*Z;BG=(28,26,30);rows=[('ходьба',G,12),('старт из покоя','T2-start',5),('вход в удар с кадра 1','T2-udar-1',4),('с кадра 4','T2-udar-4',3),('с кадра 7','T2-udar-7',3),('с кадра 10','T2-udar-10',3),('остановка с кадра 1','T2-stop-1',4),('с кадра 4','T2-stop-4',3),('с кадра 7','T2-stop-7',3),('с кадра 10','T2-stop-10',3),('из стойки в шаг','T2-go',3)]
    cells=[(nm,c,i) for nm,c,n in rows for i in range(n)];per=6;R_=(len(cells)+per-1)//per
    im=Image.new('RGB',(20+per*cw,100+R_*(ch+30)),BG);d=ImageDraw.Draw(im);d.text((20,14),'Истлевший · итоговая походка «Б с чертами А» и переходы · сторона: вправо',font=S.F(28),fill=(238,214,150))
    d.text((20,56),'Подпись: режим · сторона · номер кадра. Меч — отдельный слой.',font=S.F(18,0),fill=(210,205,195))
    for q,(nm,c,i) in enumerate(cells):
        O.build(c) if not os.path.exists(f'{O.R}/out/{c}/{i:02d}.png') else None
        X=20+(q%per)*cw;Y=96+(q//per)*(ch+30);d.rectangle((X+2,Y,X+cw-3,Y+ch),fill=(46,42,44));s=Image.open(f'{O.R}/out/{c}/{i:02d}.png').convert('RGBA').crop((40,26,144,122)).resize((cw,ch),Image.NEAREST);im.paste(s,(X,Y),s)
        d.text((X+6,Y+ch+4),'%s · вправо · %d'%(nm,i+1),font=S.F(15),fill=(238,214,150))
    im.save(S.SHOW+'/70-raskadrovka-itog.png');print('list',im.size)
if __name__=='__main__':globals()[sys.argv[1]]()
