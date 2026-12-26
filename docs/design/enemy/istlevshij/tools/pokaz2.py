# Показ новой походки Истлевшего (по видеореференсу скелета). python3 pokaz2.py hodba|posled|krupno|sravn|skorosti|siluet|listy  [A B V]
# Всё в настоящем кадре комнаты, свет по формуле игры. Шаг без скольжения: тело за кадр рисунка проходит столько точек, сколько опорная стопа (замер по суставам).
import sys,os,json,math
sys.dont_write_bytecode=True
import scena as S,oruzhie as O,pohodka as PH
from PIL import Image,ImageDraw
K=O.K();NM={'A':'А. Близко к референсу','B':'Б. Скелет в остатках доспехов','V':'В. Агрессивная нежить'}
def step(k):
    """точек рисунка за кадр: ход ближней (правой) стопы за время опоры, кадры 1–8"""
    X=[K[f'telo/P2-{k}/{i:02d}']['RIGHT LEG'][0] for i in range(12)];return (X[0]-X[7])/7
U=75.7                                                    # точек рисунка на единицу позы (замер: 0,01 позы = 0,757 точки)
def tf_for(k,v):return step(k)/(v*47)*1000               # мс на кадр рисунка при скорости v клеток/сек.
def walk(k,x,nfr,tf,i0=0,cap='идёт'):
    """nfr кадров рисунка с индекса i0; возвращает (расписание, конечный x)"""
    L=[];d=step(k)*S.Z;sub=max(1,int(round(tf/(1000/60))))
    for j in range(nfr):
        for q in range(sub):L.append((f'P2-{k}',(i0+j)%12,x+d*(j+q/sub),tf/sub,cap))
    return L,x+d*nfr
def start(k,x,tf):
    """покой → пошёл: левая стопа на полу, тело уходит вперёд на её вынос"""
    P=__import__('clips').start(k);L=[];ms=[260,420,150,120,tf]
    caps=['заметил','поднял голову','переносит вес','первый шаг','первый шаг']
    for i,p in enumerate(P):L.append((f'T-start-{k}',i,x-p['left_foot'][1]*U*S.Z,ms[i],caps[i]))
    w1=PH.poses(k)[0];return L,x-w1['left_foot'][1]*U*S.Z-step(k)*S.Z   # x для кадра 1 шага (он сдвинется ещё на шаг кадра)
def vhod(k,x,side,tf):
    import clips;P=clips.vhod(k,side);W=PH.poses(k);key='left_foot' if side=='L' else 'right_foot';f0=W[6 if side=='L' else 0][key][1];L=[]
    for i,p in enumerate(P):L.append((f'T-vhod{side}-{k}',i,x+(f0-p[key][1])*U*S.Z,tf if i<len(P)-1 else S.TEMPO['средний']['w'][0],'последний шаг: меч уходит за плечо'))
    return L,x+(f0-P[-1][key][1])*U*S.Z
def udar(x,hit=True):
    A=S.ataka(x,'средний',hit);return A[1:]+[(S.AT,11,x,170,'после удара')]     # без кадра «отвод»: его уже показал последний шаг
def posled(k,v=0.9,scale=1,name=None,crop=None,big=0):
    tf=tf_for(k,v);XA=S.HERO[0]-int(1.35*S.CELL)
    # считаем назад: удар в XA ← последний шаг (L) ← шаг до кадра 7 ← старт
    _,dv=vhod(k,0,'L',tf);nfr=12*2+6;d=step(k)*S.Z;xw_end=XA-dv;xw0=xw_end-d*nfr;_,ds=start(k,0,tf);x0=xw0-ds-d
    tl=[('A-pokoj',j%8,x0,150,'покой: стоит сгорбленный') for j in range(8)]
    a,x1=start(k,x0,tf);tl+=a;b,x2=walk(k,x1+d,nfr,tf,0,'идёт на героя, меч опущен');tl+=b
    tl+=[(f'P2-{k}',6,x2,tf,'идёт на героя, меч опущен')];c,x3=vhod(k,x2,'L',tf);tl+=c;tl+=udar(x3,True)
    e,x4=walk(k,x3,5,tf,8,'снова идёт');tl+=e
    S.video(name or f'2{"ABV".index(k)+1}-{k}-pokoj-shag-udar',tl,crop or ((int(x0)-100,240,1066,496) if big else (max(0,int(x0)-150),150,1190,600)),scale=scale,note=NM[k][:2]+(' вдвое крупнее' if big else ' %.1f кл./сек.'%v))
def krupno(k,v=0.9):posled(k,v,scale=2,name=f'3{"ABV".index(k)+1}-{k}-krupno',big=1)
def hodba(k,v=0.9):
    S.FLOOR=606;tf=tf_for(k,v);d=step(k)*S.Z;x0=-30;n=int((1330-x0)/d);tl,_=walk(k,x0,n,tf,0,'ходьба · %.1f клетки/сек. · цикл %.2f сек.'%(v,tf*12/1000))
    S.video(f'2{"ABV".index(k)+1}-{k}-hodba',tl,(0,250,1290,700),note=NM[k]);S.FLOOR=465
def sravn(v=0.9):
    S.FLOOR=606;P=[]
    for k in 'ABV':
        tf=tf_for(k,v);d=step(k)*S.Z;n=int(1360/d);tl,_=walk(k,-30,n,tf,0,NM[k]);P.append(('',tl,(0,268,1290,650)))
    S.video_multi('40-sravnenie-variantov',P,head='Три варианта походки при одной скорости: %.1f клетки/сек.'%v);S.FLOOR=465
def skorosti(k='B'):
    S.FLOOR=606;P=[]
    for v in (0.65,0.9,1.2,1.45):
        tf=tf_for(k,v);d=step(k)*S.Z;n=int(1360/d);tl,_=walk(k,-30,n,tf,0,'%.2f клетки/сек. · цикл %.2f сек. · %.1f шага/сек.'%(v,tf*12/1000,2000/(tf*12)));P.append(('',tl,(0,268,1290,650)))
    S.video_multi('41-skorosti',P,head='Одна походка (%s) на четырёх скоростях — стопы не скользят'%NM[k][:1]);S.FLOOR=465
def _ffm(tmp,out,fps=60):
    import subprocess;subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(fps),'-i',tmp+'/%05d.png','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart',out],check=True);print(out,os.path.getsize(out)//1024,'КБ')
def _sil(k,i,Z=4,col=(24,22,26)):
    im=Image.open(f'{O.R}/out/P2-{k}/{i:02d}.png').convert('RGBA').crop((40,24,160,124));a=im.split()[3].point(lambda v:255 if v>40 else 0)
    s=Image.new('RGBA',im.size,col+(255,));s.putalpha(a);return s.resize((im.width*Z,im.height*Z),Image.NEAREST)
def siluet(v=0.9,secs=8):
    """одноцветный движущийся силуэт: три варианта рядом, пол бежит со скоростью тела"""
    import shutil;tmp='/tmp/claude-0/s/447826742143/scratchpad/ist/v_sil';shutil.rmtree(tmp,ignore_errors=True);os.makedirs(tmp);Z=4;W=480;H=470
    for f in range(secs*60):
        t=f/60*1000;fr=Image.new('RGB',(3*W,H),(206,200,190));d=ImageDraw.Draw(fr)
        for j,k in enumerate('ABV'):
            tf=tf_for(k,v);i=int(t/tf)%12;s=_sil(k,i,Z);fr.paste(s,(j*W,40),s);gy=40+(O.PAD[1]+81-24)*Z+2;d.line((j*W,gy,j*W+W,gy),fill=(120,112,104),width=3)
            off=(t/tf*step(k)*Z)%80
            for x in range(-80,W+80,80):
                xx=j*W+x-off
                if j*W<xx<j*W+W-2:d.line((xx,gy,xx,gy+14),fill=(120,112,104),width=3)
            d.text((j*W+12,10),NM[k],font=S.F(20),fill=(40,36,34));d.text((j*W+12,H-30),'%.1f клетки/сек. · цикл %.2f сек.'%(v,tf*12/1000),font=S.F(16,0),fill=(70,64,60))
            if j:d.line((j*W,0,j*W,H),fill=(160,152,144),width=2)
        fr.save('%s/%05d.png'%(tmp,f),compress_level=1)
    _ffm(tmp,S.SHOW+'/42-siluety.mp4');shutil.rmtree(tmp,ignore_errors=True)
def listy():
    """раскадровка полного цикла: три варианта, 12 кадров, подписи режим · сторона · кадр и фазы"""
    Z=3;cw=104*Z;ch=96*Z;W=20+12*cw//2*2;BG=(28,26,30)
    PHZ={1:'правая встала',3:'левая оторвалась',5:'колено вверх, стопа висит',6:'вынос стопы',7:'левая встала',9:'правая оторвалась',11:'колено вверх, стопа висит',12:'вынос стопы'}
    im=Image.new('RGB',(20+6*cw,110+3*(2*(ch+44)+70)),BG);d=ImageDraw.Draw(im)
    d.text((20,14),'Истлевший · новая походка · сторона: вправо · полный цикл 12 кадров',font=S.F(30),fill=(238,214,150))
    d.text((20,58),'Под каждым кадром: режим · сторона · номер кадра. Тело рисует PixelLab по нашим позам, меч — отдельный слой.',font=S.F(18,0),fill=(210,205,195));y=104
    for k in 'ABV':
        st=step(k);d.text((20,y),NM[k]+'  ·  шаг за цикл %.0f точек = %.2f клетки  ·  без скольжения стоп: %.2f кл./сек. при цикле 1,2 сек., %.2f при 1,0 сек.'%(st*12,st*12/47,st*12/47/1.2,st*12/47),font=S.F(19),fill=(238,214,150));y+=34
        for i in range(12):
            X=20+(i%6)*cw;Y=y+(i//6)*(ch+44);d.rectangle((X+2,Y,X+cw-3,Y+ch),fill=(46,42,44))
            c=Image.open(f'{O.R}/out/P2-{k}/{i:02d}.png').convert('RGBA').crop((40,26,144,122)).resize((cw,ch),Image.NEAREST);im.paste(c,(X,Y),c)
            d.text((X+6,Y+ch+4),'ходьба %s · вправо · %d'%(NM[k][0],i+1),font=S.F(15),fill=(238,214,150))
            if i+1 in PHZ:d.text((X+6,Y+ch+22),PHZ[i+1],font=S.F(14,0),fill=(190,185,175))
        y+=2*(ch+44)+36
    im.save(S.SHOW+'/50-raskadrovka-pohodki.png');print('listy',im.size)
if __name__=='__main__':
    a=sys.argv[1:];ks=[x for x in a[1:] if x in 'ABV'] or list('ABV')
    if a[0] in ('posled','krupno','hodba'):
        for k in ks:globals()[a[0]](k)
    else:globals()[a[0]]()
