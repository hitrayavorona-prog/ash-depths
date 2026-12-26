# Походка Истлевшего: расчёт поз шага (для PixelLab) и черновой скелет движения (палочки) — до платной отрисовки.
# python3 pohodka.py skelet            → show/20-skelet-pohodki.mp4 и лист: три варианта рядом, пол движется со скоростью тела
# Единицы — как в позах PixelLab: доли холста (0,01 ≈ 1 точка), от таза: [вправо, вперёд, вверх].
# Цикл: кадр 1 — правая стопа встала впереди; через полцикла — левая. Опорная стопа едет назад ровно, с постоянной скоростью:
# поэтому при скорости тела S точек за цикл стопы по полу не скользят.
import math,sys,os
sys.dont_write_bytecode=True
HERE=os.path.dirname(os.path.abspath(__file__));SHOW=os.path.join(HERE,'..','show')
REST=dict(neck=(0.0,0.109,0.276),rsh=(0.159,0.037,0.257),lsh=(-0.165,0.05,0.255),rwr=(0.283,0.034,-0.076),lwr=(-0.313,0.047,-0.067),ran=(0.143,-0.012,-0.283),lan=(-0.161,-0.002,-0.283),floor=-0.283)
THIGH,SHIN,UARM,FARM,HIPW=0.165,0.150,0.19,0.185,0.085
# Три варианта. step — вынос стопы вперёд/назад (полшага), lift — подъём стопы в переносе, late — насколько стопа «висит» и запаздывает за коленом,
# bob — подъём таза над опорной ногой, drop — просадка после постановки, sway — уход таза к опорной ноге, hips/chest — развороты,
# lean — наклон вперёд и его качание, tilt — завал к опорной ноге, nod — кивок головы с запаздыванием, la/ra — мах свободной и вооружённой руки, lag — запаздывание рук
V={
 'A':dict(n=12,st=7,step=0.190,lift=0.130,late=1.9,bob=0.016,drop=0.020,sway=0.022,hips=12,chest=9,lean=(3,4),tilt=7,nod=(4,9),head_lag=0.13,la=0.38,ra=0.18,lag=0.14,lz=0.03,word='walks forward with a loose-jointed lurching gait of an animated skeleton, knees lifting high, feet dangling, arms hanging limp and swinging, short torn rags hanging down from the belt'),
 'B':dict(n=12,st=7,step=0.175,lift=0.085,late=1.5,bob=0.010,drop=0.030,sway=0.026,hips=9,chest=7,lean=(5,6),tilt=6,nod=(6,10),head_lag=0.17,la=0.28,ra=0.10,lag=0.18,lz=0.02,gl=((0,0),(0.3,0.9),(0.5,1),(0.7,0.45),(1,0)),word='trudges forward with a heavy loose-jointed gait of an armored skeleton, each step landing with weight, arms hanging limp, short torn rags hanging down from the belt'),
 'B1':dict(n=12,st=7,step=0.175,lift=0.100,lift_l=0.122,lift_r=0.098,late=1.5,bob=0.012,drop=0.030,sway=0.026,hips=10,chest=10,chest_lag=0.9,lean=(5,6),tilt=7,tilt0=3,nod=(6,10),head_lag=0.17,la=0.36,ra=0.10,lag=0.18,lz=0.02,gf=((0,0),(0.35,0.38),(0.6,0.52),(1,1)),word='trudges forward with a heavy loose-jointed gait of an armored skeleton, each step landing with weight, arms hanging limp, short torn rags hanging down from the belt'),
 'B2':dict(n=12,st=7,step=0.175,lift=0.100,lift_l=0.122,lift_r=0.098,late=1.5,bob=0.012,drop=0.030,sway=0.026,hips=10,chest=10,chest_lag=0.9,lean=(5,6),tilt=7,tilt0=3,nod=(6,10),head_lag=0.17,la=0.36,ra=0.10,lag=0.18,lz=0.02,gf=((0,0),(0.35,0.38),(0.6,0.52),(1,1)),word='trudges forward with a heavy loose-jointed gait of an armored skeleton, each step landing with weight, arms hanging limp, a short ragged cloth hangs straight down behind the hips and stays the same in every frame'),
 'B4':dict(n=12,st=7,step=0.175,lift=0.100,lift_l=0.122,lift_r=0.098,late=1.5,bob=0.012,drop=0.030,sway=0.026,hips=10,chest=10,chest_lag=0.9,lean=(5,6),tilt=7,tilt0=3,nod=(6,10),head_lag=0.17,la=0.36,ra=0.10,lag=0.18,lz=0.02,track=0.02,kout=0.03,gf=((0,0),(0.35,0.38),(0.6,0.52),(1,1)),word='trudges forward with a heavy loose-jointed gait of an armored skeleton, each step landing with weight, arms hanging limp, a short ragged cloth hangs straight down behind the hips and stays the same in every frame'),
 'B5':dict(n=12,st=7,step=0.175,lift=0.100,lift_l=0.122,lift_r=0.098,late=1.5,bob=0.012,drop=0.030,sway=0.026,hips=10,chest=10,chest_lag=0.9,lean=(5,6),tilt=7,tilt0=3,nod=(6,10),head_lag=0.17,la=0.36,ra=0.10,lag=0.18,lz=0.02,gf_r=((0,0),(0.2,0.14),(0.4,0.40),(0.6,0.70),(0.8,0.88),(1,1)),gl_r=((0,0),(0.2,0.7),(0.4,1),(0.6,0.9),(0.8,0.45),(1,0)),gf=((0,0),(0.35,0.38),(0.6,0.52),(1,1)),word='trudges forward with a heavy loose-jointed gait of an armored skeleton, each step landing with weight, arms hanging limp, a short ragged cloth hangs straight down behind the hips and stays the same in every frame'),   # ближняя нога проходит мимо опорной быстрее и выше — чтобы ноги не сливались в кадре 11
 'B3':dict(n=12,st=7,step=0.175,lift=0.100,lift_l=0.108,lift_r=0.094,late=1.5,bob=0.011,drop=0.030,sway=0.026,hips=9,chest=8,chest_lag=0.7,lean=(5,6),tilt=6,tilt0=2,nod=(6,10),head_lag=0.17,la=0.32,ra=0.10,lag=0.18,lz=0.02,word='trudges forward with a heavy loose-jointed gait of an armored skeleton, each step landing with weight, arms hanging limp, short torn rags hanging down from the belt'),
 'V':dict(n=12,st=7,step=0.200,lift=0.100,late=1.6,bob=0.012,drop=0.022,sway=0.018,hips=13,chest=9,lean=(10,4),tilt=5,nod=(-9,6),head_lag=0.10,la=0.32,ra=0.15,lag=0.10,lz=0.03,gf=((0,0),(0.35,0.5),(0.6,0.7),(1,1)),word='stalks forward with a relentless loose-jointed gait of an animated skeleton, body pitched forward, head up staring ahead, arms hanging limp, short torn rags hanging down from the belt',lh_fwd=0.2),
}
def foot(ph,p,side=''):
    """вынос и подъём стопы по фазе её собственного цикла: 0 — встала впереди"""
    n=p['n'];k=p['st']/n;A=p['step']
    if ph<=k+1e-9:return A*(1-2*ph/k),0.0                      # опора: ровно назад
    s=(ph-k)/(1-k)                                               # перенос: колено рывком вверх и вперёд, голень висит, потом стопа выносится
    g=lin(s,p.get('gf_'+side,p.get('gf',((0,0),(0.35,0.42),(0.6,0.55),(1,1)))));h=lin(s,p.get('gl_'+side,p.get('gl',((0,0),(0.3,0.85),(0.5,1),(0.75,0.6),(1,0)))))
    return -A+2*A*g,p.get('lift_'+side,p['lift'])*h          # lift_r / lift_l — разный подъём ног (нарушенная координация); шаг у обеих ног одинаковый, иначе стопа поедет
def lin(x,K):
    for (x0,y0),(x1,y1) in zip(K,K[1:]):
        if x<=x1:return y0+(y1-y0)*(x-x0)/(x1-x0)
    return K[-1][1]
def poses(name,over=None):
    p=dict(V[name]);p.update(over or {});n=p['n'];o=[]
    for f in range(1,n+1):
        ph=(f-1)/n;a=2*math.pi*ph;c=math.cos(a);s=math.sin(a)
        rf,rl=foot(ph,p,'r');lf,ll=foot((ph+0.5)%1,p,'l')
        up=p['bob']*(-math.cos(2*a-0.9))-p['drop']*max(0,math.cos(2*a-0.55))**2
        la=2*math.pi*(ph-p['lag']);ha=2*math.pi*(ph-p['head_lag'])
        d=dict(frame=f,pelvis=[round(p['sway']*s,4),0,round(up,4)],hips=round(p['hips']*c,1),chest=round(-p['chest']*math.cos(a-p.get('chest_lag',0.5)),1),
          lean=[round(p['lean'][0]+p['lean'][1]*math.cos(2*a-1.1),1),round(p.get('tilt0',0)+p['tilt']*math.sin(a-0.3),1)],
          head=[round(-4*math.sin(ha),1),round(p['nod'][0]+p['nod'][1]*math.cos(2*ha-1.4),1)],
          right_foot=[round(p.get('track',-0.03)+p.get('kout',0)*rl/p['lift'],4),round(rf,4),round(rl,4)],left_foot=[round(-p.get('track',-0.03)-p.get('kout',0)*ll/p['lift'],4),round(lf,4),round(ll,4)],   # track — ширина колеи, kout — колено и стопа в переносе уходят наружу
          left_hand=[0,0,0],right_hand=[0,0,0],left_elbow=[-1,-0.5,-0.4],right_elbow=[1,-0.6,-0.5])
        J=skel(d);pf,pu,_=J['pelvis']                               # руки — маятники от плеча: плечо уже наклонено и развёрнуто, предплечье отстаёт и висит
        for side,sh,amp,ph0,out in (('left','lsh',p['la'],0.0,-0.275),('right','rsh',p['ra'],math.pi,0.27)):
            th=p.get('arm0',-0.05)+amp*math.cos(la+ph0)+(p.get('lh_fwd',0) if side=='left' else 0);fo=th+p.get('bend',0.25)+0.35*amp*math.cos(la+ph0-1.0)
            x=J[sh][0]+UARM*math.sin(th)+FARM*math.sin(fo);y=J[sh][1]-UARM*math.cos(th)-FARM*math.cos(fo)
            d[side+'_hand']=[out,round(x-pf,4),round(y-pu,4)]
        o.append(d)
    return o
# ---------- черновой скелет: вид сбоку (вправо), как рисует игра ----------
def ik(a,b,l1,l2,bend):
    dx,dy=b[0]-a[0],b[1]-a[1];d=min(max(math.hypot(dx,dy),1e-6),l1+l2-1e-6);q=math.atan2(dy,dx)
    al=math.acos(max(-1,min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))));t=q+bend*al
    return (a[0]+l1*math.cos(t),a[1]+l1*math.sin(t))
def skel(d):
    """суставы кадра: {имя:(вперёд,вверх,к зрителю)}; грубая модель движка PixelLab — только для чернового просмотра"""
    R=REST;pr,pf,pu=d.get('pelvis',[0,0,0]);hy=math.radians(d.get('hips',0));cy=math.radians(d.get('chest',d.get('hips',0)))
    lf,lr=[math.radians(x) for x in d.get('lean',[0,0])]
    ran=(R['ran'][1]+d['right_foot'][1],R['floor']+d['right_foot'][2],R['ran'][0]+d['right_foot'][0])
    lan=(R['lan'][1]+d['left_foot'][1],R['floor']+d['left_foot'][2],R['lan'][0]+d['left_foot'][0])
    rh=(pf+HIPW*math.sin(hy),pu,pr+HIPW);lh=(pf-HIPW*math.sin(hy),pu,pr-HIPW)
    for _ in range(2):                                           # нога не дотягивается — таз садится
        need=max(math.hypot(ran[0]-rh[0],ran[1]-rh[1]),math.hypot(lan[0]-lh[0],lan[1]-lh[1]))
        if need>THIGH+SHIN-0.002:pu-=need-(THIGH+SHIN-0.002);rh=(rh[0],pu,rh[2]);lh=(lh[0],pu,lh[2])
    def up(p3):                                                  # точка верха тела: разворот груди, наклон вперёд и вбок
        r,f,u=p3;f2=f*math.cos(cy)+r*math.sin(cy);r2=r*math.cos(cy)-f*math.sin(cy)
        f3=f2*math.cos(lf)+u*math.sin(lf);u3=u*math.cos(lf)-f2*math.sin(lf)
        r3=r2*math.cos(lr)+u3*math.sin(lr);u4=u3*math.cos(lr)-r2*math.sin(lr)
        return (pf+f3,pu+u4,pr+r3)
    nk=up(R['neck']);rs=up(R['rsh']);ls=up(R['lsh']);nod=math.radians(d.get('head',[0,0])[1])+lf
    hd=(nk[0]+0.055*math.cos(math.radians(62)-nod),nk[1]+0.055*math.sin(math.radians(62)-nod),nk[2])
    rw=d.get('right_hand');rw=(pf+rw[1],pu+rw[2],pr+rw[0]);lw=d.get('left_hand');lw=(pf+lw[1],pu+lw[2],pr+lw[0])
    J=dict(pelvis=(pf,pu,pr),neck=nk,head=hd,rsh=rs,lsh=ls,rwr=rw,lwr=lw,rhip=rh,lhip=lh,ran=ran,lan=lan)
    J['rkn']=ik(rh,ran,THIGH,SHIN,+1)+(rh[2],);J['lkn']=ik(lh,lan,THIGH,SHIN,+1)+(lh[2],)
    J['rel']=ik(rs,rw,UARM,FARM,-1)+(rs[2]+0.03,);J['lel']=ik(ls,lw,UARM,FARM,-1)+(ls[2]-0.03,)
    return J
def draw(dr,J,ox,oy,sc,blade=None,col=None):
    P=lambda k:(ox+J[k][0]*sc,oy-(J[k][1]-0.18*J[k][2])*sc)
    far=col or (110,120,150);near=col or (235,225,200);w=max(2,int(sc*0.018))
    for a,b in (('lhip','lkn'),('lkn','lan'),('lsh','lel'),('lel','lwr')):dr.line(P(a)+P(b),fill=far,width=w)
    dr.line(P('neck')+P('lsh'),fill=far,width=w)
    for a,b in (('pelvis','neck'),('neck','head')):dr.line(P(a)+P(b),fill=col or (190,185,170),width=w)
    dr.line(P('neck')+P('rsh'),fill=near,width=w)
    x,y=P('head');r=sc*0.045;dr.ellipse((x-r,y-r,x+r,y+r),outline=col or (235,225,200),width=w)
    for a,b in (('rhip','rkn'),('rkn','ran'),('rsh','rel'),('rel','rwr')):dr.line(P(a)+P(b),fill=near,width=w)
    for k in ('ran','lan'):
        x,y=P(k);lift=J[k][1]-REST['floor'];t=-min(1.0,lift/0.05)*0.9      # поднятая стопа свисает носком вниз
        dr.line((x,y,x+sc*0.05*math.cos(t),y-sc*0.05*math.sin(t)),fill=near if k=='ran' else far,width=w)
    if blade is not None:
        x,y=P('rwr');t=math.radians(blade);dr.line((x,y,x+sc*0.27*math.cos(t),y-sc*0.27*math.sin(t)),fill=col or (150,200,255),width=w)
def blade_ang(name,f,n):
    """клинок опущен, качается с запаздыванием за кистью"""
    a=2*math.pi*((f-1)/n-V[name]['lag']-0.12);return -62+{'A':9,'B':5,'V':7}[name]*math.cos(a)
def skelet_video():
    from PIL import Image,ImageDraw,ImageFont
    import subprocess,shutil
    F=lambda s,b=1:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),s)
    names=[('A','А. Близко к референсу'),('B','Б. Скелет в остатках доспехов'),('V','В. Агрессивная нежить')]
    sc=520;W,H=3*420,470;tmp='/tmp/claude-0/s/447826742143/scratchpad/ist/v_skel';shutil.rmtree(tmp,ignore_errors=True);os.makedirs(tmp)
    PS={k:poses(k) for k,_ in names};tf=5;cyc=2;fr=0
    for rep in range(6):
        for f in range(12):
            for sub in range(tf):
                im=Image.new('RGB',(W,H),(28,26,30));dr=ImageDraw.Draw(im)
                for j,(k,ttl) in enumerate(names):
                    ox=j*420+210;oy=250;p=V[k];S=2*p['step']*p['n']/p['st'];t=(rep*12+f+sub/tf)/12
                    dr.text((j*420+14,12),ttl,font=F(19),fill=(238,214,150));dr.text((j*420+14,40),'шаг за цикл %.0f точек = %.2f клетки'%(S*100,S*100/47),font=F(14,0),fill=(200,200,200))
                    gy=oy+0.283*sc+4;dr.line((j*420+10,gy,j*420+410,gy),fill=(90,90,90),width=2)
                    off=(t*S*sc)%60
                    for x in range(-60,480,60):
                        xx=j*420+x-off+30
                        if j*420+10<xx<j*420+410:dr.line((xx,gy,xx,gy+10),fill=(140,140,140),width=2)
                    draw(dr,skel(PS[k][f]),ox,oy,sc,blade_ang(k,f+1,12))
                    dr.text((j*420+14,H-26),'кадр %d из 12'%(f+1),font=F(14,0),fill=(170,170,170))
                im.save('%s/%05d.png'%(tmp,fr));fr+=1
    out=os.path.join(SHOW,'20-skelet-pohodki.mp4')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','60','-i',tmp+'/%05d.png','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart',out],check=True)
    # лист: 12 кадров каждого варианта
    im=Image.new('RGB',(12*150+20,3*230+20),(28,26,30));dr=ImageDraw.Draw(im)
    for j,(k,ttl) in enumerate(names):
        dr.text((12,j*230+8),ttl,font=F(16),fill=(238,214,150))
        for f in range(12):draw(dr,skel(PS[k][f]),f*150+85,j*230+130,270,blade_ang(k,f+1,12));dr.text((f*150+14,j*230+210),str(f+1),font=F(12,0),fill=(150,150,150))
    im.save('/tmp/claude-0/s/447826742143/scratchpad/ist/skel_sheet.png');print(out,fr,'кадров')
if __name__=='__main__':
    if sys.argv[1:]==['skelet']:skelet_video()
    else:
        import json;print(json.dumps(poses(sys.argv[1] if len(sys.argv)>1 else 'A'))[:1500])
