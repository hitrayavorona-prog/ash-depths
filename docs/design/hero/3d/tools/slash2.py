# Удар мечом, пересобранный под честную геометрию: клинок идёт горизонтально на уровне груди и дотягивается
# ровно до дальности удара из паспорта; ступни стоят (ноги пересчитаны под уменьшенный выпад таза).
# Основа — движение slash из библиотеки (корпус, ноги, левая рука со щитом остаются), правая рука и меч — по ключам ниже.
# Запуск: python -I slash2.py -- slash.glb out.glb [report.json]
import bpy,sys,math,json
from mathutils import Vector,Matrix,Quaternion
a=sys.argv[sys.argv.index('--')+1:];P='mixamorig:';STEP=.5;KEEP=0.0;TW=.6;POLEZ=.35;WLK=1.0;LFOL=.35;import os;LXY=float(os.environ.get('LXY',.7));LZ=float(os.environ.get('LZ',.4));LUP=float(os.environ.get('LUP',.08));LDN=.15;LROT=float(os.environ.get('LROT',.65));LPK=float(os.environ.get('LPK',.5));NB0=float(os.environ.get('NB0',20.5))
# ключи: кадр исходного движения, кисть (влево, вперёд, вверх; метры модели), азимут клинка (° от «вперёд», + влево), подъём острия (°)
# ключи: кадр исходного движения, (не используется), азимут клинка (° от «вперёд», + влево), подъём острия (°), высота кисти над плечом (м модели)
KEYS=[(10.5,(0,0,.14),-160,40),(11.3,(0,0,.10),-130,25),(12.0,(0,0,.07),-92,8),(12.6,(0,0,.055),-50,-6),(13.0,(0,0,.05),-18,-13),
      (13.3,(0,0,.05),4,-14),(13.6,(0,0,.05),26,-14),(14.2,(0,0,.045),48,-12),(15.0,(0,0,.04),60,-8),(16.0,(0,0,.04),66,-1),(17.0,(0,0,.05),68,8)]
OA,OB=.15,.16   # запястье относительно плеча: OA — по ходу клинка, OB — вдоль клинка (предплечье ложится поперёк груди, кисть без излома)
W_IN=(9.5,11.3);W_OUT=(60,61);RC=(15.4,23.5)   # после проводки рука с мечом возвращается прямо в стойку (раньше возвращалась через позу исходного движения — меч взлетал над головой)
def sm(x,a_,b_):
    t=max(0,min(1,(x-a_)/(b_-a_)));return t*t*(3-2*t)
def wof(f):return sm(f,*W_IN)*(1-sm(f,*W_OUT))
def key(f):
    K=KEYS
    if f<=K[0][0]:k=K[0];return Vector(k[1]),k[2],k[3]
    if f>=K[-1][0]:k=K[-1];return Vector(k[1]),k[2],k[3]
    for i in range(len(K)-1):
        if K[i][0]<=f<=K[i+1][0]:
            p0=K[max(0,i-1)];p1=K[i];p2=K[i+1];p3=K[min(len(K)-1,i+2)];t=(f-p1[0])/(p2[0]-p1[0])
            def cr(v0,v1,v2,v3,t0,t1,t2,t3):
                m1=(v2-v0)/(t2-t0)*(t2-t1) if t2>t0 else 0;m2=(v3-v1)/(t3-t1)*(t2-t1) if t3>t1 else 0
                return (2*t**3-3*t*t+1)*v1+(t**3-2*t*t+t)*m1+(-2*t**3+3*t*t)*v2+(t**3-t*t)*m2
            pos=Vector([cr(p0[1][j],p1[1][j],p2[1][j],p3[1][j],p0[0],p1[0],p2[0],p3[0]) for j in range(3)])
            return pos,cr(p0[2],p1[2],p2[2],p3[2],p0[0],p1[0],p2[0],p3[0]),cr(p0[3],p1[3],p2[3],p3[3],p0[0],p1[0],p2[0],p3[0])
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.fps=24
bpy.ops.import_scene.gltf(filepath=a[0])
for o in list(bpy.data.objects):
    if o.type=='MESH' and o.name.startswith('Icosphere'):bpy.data.objects.remove(o)
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];act=arm.animation_data.action;f0,f1=act.frame_range
AW=arm.matrix_world.copy();AI=AW.inverted();B=lambda n:arm.pose.bones[P+n];upd=lambda:bpy.context.view_layer.update()
WM=lambda n:AW@B(n).matrix
sw=max([o for o in bpy.data.objects if o.type=='MESH' and o.parent_type=='BONE' and 'RightHand' in o.parent_bone],key=lambda o:max(o.dimensions))
shl=max([o for o in bpy.data.objects if o.type=='MESH' and o.parent_type=='BONE' and 'LeftForeArm' in o.parent_bone],key=lambda o:max(o.dimensions));SB=(Vector([min(c[i] for c in shl.bound_box) for i in range(3)]),Vector([max(c[i] for c in shl.bound_box) for i in range(3)]));SHS=abs(shl.matrix_world.to_scale().x)
S.frame_set(0);upd()
Csw=WM('RightHand').inverted()@sw.matrix_world            # меч в осях кисти — постоянная связь
bb=[Vector(c) for c in sw.bound_box];zmn=min(v.z for v in bb);zmx=max(v.z for v in bb)
palm=WM('RightHand')@Vector((0,B('RightHand').length*.9,0));pl=sw.matrix_world.inverted()@palm;zg=pl.z
ztip=zmx if abs(zmx-zg)>abs(zmn-zg) else zmn;sgn=1 if ztip>zg else -1;SC=abs(sw.matrix_world.to_scale().x);BL=abs(ztip-zg)*SC
print('S2 хват на оси меча z=%.3f, остриё z=%.3f, от хвата до острия %.3f м модели (%.2f м игры), хват от оси %.3f'%(zg,ztip,BL,BL*1.12,math.hypot(pl.x,pl.y)*SC))
L=lambda n1,n2:(WM(n2).translation-WM(n1).translation).length
LA=(L('RightArm','RightForeArm'),L('RightForeArm','RightHand'));LLg={s:(L(s+'UpLeg',s+'Leg'),L(s+'Leg',s+'Foot')) for s in('Left','Right')}
def set_frame(f):
    arm.animation_data.action=act;S.frame_set(int(f),subframe=f-int(f));snap=[(pb.location.copy(),pb.rotation_quaternion.copy()) for pb in arm.pose.bones]
    arm.animation_data.action=None
    for pb,(l,q) in zip(arm.pose.bones,snap):pb.rotation_mode='QUATERNION';pb.location=l;pb.rotation_quaternion=q
    upd()
def setW(n,M):B(n).matrix=AI@M;upd()
def aim(n,target):
    M=WM(n);p=M.translation;y=(M.to_3x3()@Vector((0,1,0))).normalized();d=(target-p).normalized();R=y.rotation_difference(d).to_matrix()
    setW(n,Matrix.Translation(p)@(R@M.to_3x3()).to_4x4())
def ik(Sp,Wp,l1,l2,pole):
    d=Wp-Sp;dist=max(abs(l1-l2)+.01,min(l1+l2-.004,d.length));dr=d.normalized();a_=(l1*l1-l2*l2+dist*dist)/(2*dist);h=math.sqrt(max(0,l1*l1-a_*a_))
    pp=pole-dr*pole.dot(dr);pp=pp.normalized() if pp.length>1e-5 else Vector((0,0,-1))
    return Sp+dr*a_+pp*h,Sp+dr*dist,dist/(l1+l2)
def HF(v):return Vector((v[0],-v[1],v[2]))          # (влево, вперёд, вверх) → оси Blender
set_frame(f0);hips0=WM('Hips').translation.copy()
RH0=WM('RightHand').copy();RP0=(WM('RightForeArm').translation-(WM('RightArm').translation+WM('RightHand').translation)/2).normalized()   # кисть с мечом в стойке: сюда рука возвращается после проводки
LH0=WM('LeftHand').copy();LS0=WM('LeftArm').translation.copy();LE0=WM('LeftForeArm').translation.copy();LAl=((LE0-LS0).length,(LH0.translation-LE0).length);LP0=(LE0-(LS0+LH0.translation)/2).normalized()   # рука со щитом в исходной стойке: где кисть, куда смотрит локоть
RA0=WM('LeftArm').to_3x3();RF0=WM('LeftForeArm').to_3x3();HL0=RF0.inverted()@WM('LeftHand').to_3x3();_sv=WM('RightArm').translation-WM('LeftArm').translation;YA=[math.atan2(_sv.y,_sv.x),0.0]
LK=float(os.environ.get('LK',1));PH=[];LAG=int(os.environ.get('LAG',2));EXT=math.radians(float(os.environ.get('EXT',25)));YMAX=math.radians(float(os.environ.get('YMAX',170)));LIN=float(os.environ.get('LIN',.14));LOUT=float(os.environ.get('LOUT',.06));LUP=float(os.environ.get('LUP',.06));LDN=float(os.environ.get('LDN',.12))
recs=[];rep=[];n=int(round((f1-f0)/STEP))
for i in range(n+1):
    f=f0+i*STEP;set_frame(f);w=wof(f)
    foot={s:WM(s+'Foot').copy() for s in('Left','Right')};knee={s:WM(s+'Leg').translation.copy() for s in('Left','Right')}
    sw0=sw.matrix_world.copy();el0=WM('RightForeArm').translation.copy();sh0=WM('RightArm').translation.copy();wr0=WM('RightHand').translation.copy()
    # таз: выпад вперёд уменьшен, ступни остаются на своих местах
    Mh=WM('Hips');dlt=Mh.translation-hips0;Mh.translation=Mh.translation-Vector((dlt.x,dlt.y,0))*(1-KEEP);setW('Hips',Mh)
    st=0
    for s in('Left','Right'):
        H=WM(s+'UpLeg').translation;A=foot[s].translation;l1,l2=LLg[s];K,A2,ext=ik(H,A,l1,l2,knee[s]-(H+A)/2);st=max(st,(A2-A).length)
        aim(s+'UpLeg',K);aim(s+'Leg',A2);Mf=foot[s].copy();Mf.translation=WM(s+'Foot').translation;setW(s+'Foot',Mf)
    # рука со щитом (владелец 2026-12-27: «естественная работа плеча, локтя и предплечья с ограничением чрезмерного вращения щита», щит не следит за противником сам по себе).
    # В исходном движении щита не было: предплечье в нём переворачивается (щит уходит на 134° от вертикали). Здесь рука целиком — плечо, локоть, предплечье, кисть — идёт за поворотом корпуса,
    # но с отставанием (LK) и мягким пределом (YMAX); наклоны корпуса на щит не передаются — он остаётся стоймя. Кисть идёт за плечом, локоть подбирается в ударе и чуть выпрямляется в замахе.
    # Щит закреплён на предплечье и отдельно от него не вращается: кисть сохраняет положение относительно предплечья из стойки.
    sv=WM('RightArm').translation-WM('LeftArm').translation;ya=math.atan2(sv.y,sv.x);dy_=(ya-YA[0]+math.pi)%(2*math.pi)-math.pi;YA[0]=ya;YA[1]+=dy_;PH.append(YA[1]);psi=PH[max(0,len(PH)-1-LAG)]   # рука отстаёт от корпуса на LAG шагов записи (по полкадра)
    pd=math.degrees(psi);thL=YMAX*math.tanh(LK*psi/YMAX)+EXT*sm(pd,55,115);Rz=Matrix.Rotation(thL,3,'Z');pd=math.degrees(psi)
    rr=1-LIN*sm(abs(pd),20,100)+LOUT*sm(abs(pd),4,30)*(1-sm(abs(pd),30,60))
    SpL=WM('LeftArm').translation;tg=SpL+(Rz@(LH0.translation-LS0))*rr;tg.z=max(LH0.translation.z-LDN,min(LH0.translation.z+LUP,tg.z))
    E_,W_,x_=ik(SpL,tg,LAl[0],LAl[1],Rz@LP0);stL=(W_-tg).length;wL=1
    for n_,R0_,t_ in(('LeftArm',RA0,E_),('LeftForeArm',RF0,W_)):
        p_=WM(n_).translation;Rb=Rz@R0_;y_=(Rb@Vector((0,1,0))).normalized();setW(n_,Matrix.Translation(p_)@((y_.rotation_difference((t_-p_).normalized()).to_matrix()@Rb).to_4x4()))
    Mq=(WM('LeftForeArm').to_3x3()@HL0).to_4x4();Mq.translation=WM('LeftHand').translation;setW('LeftHand',Mq)
    # правая рука и меч
    if w>0:
        pos,psi,eps=key(f);pr=math.radians(psi);er=math.radians(eps)
        d=HF((math.sin(pr)*math.cos(er),math.cos(pr)*math.cos(er),math.sin(er))).normalized()          # от хвата к острию
        e=HF((math.cos(pr),-math.sin(pr),0)).normalized();e=(e-d*e.dot(d)).normalized();nrm=d.cross(e).normalized()   # e — ширина клинка (лежит в плоскости удара), nrm — плоскость клинка смотрит вверх
        R0=sw0.to_3x3();N0=Matrix([c.normalized() for c in R0.transposed()]).transposed();hnd=1 if N0.determinant()>0 else -1;cand=[]
        for sx in(1,-1):
            X=e*sx;Z=d*sgn;Y=Z.cross(X)*hnd;Q=Matrix((X,Y,Z)).transposed()@N0.inverted();hy=(Q@R0@Csw.inverted().to_3x3()@Vector((0,1,0))).normalized();cand.append((hy.dot(e),Q.to_quaternion(),hy))
        cand.sort(key=lambda c:-c[0]);best=cand[0][1];HY=(round(cand[0][2].dot(e),2),round(cand[0][2].dot(nrm),2),round(cand[0][2].dot(d),2))   # кисть (от запястья к костяшкам) смотрит по ходу клинка
        Sp=WM('RightArm').translation;eh=Vector((e.x,e.y,0)).normalized();dh=Vector((d.x,d.y,0)).normalized()
        Wt=Vector((Sp.x,Sp.y,Sp.z+pos.z))+eh*OA+dh*OB;Md=(best.to_matrix()@R0).to_4x4();Mhd=Md@Csw.inverted();Mhd.translation=Wt;gdes=(Mhd@Csw)@Vector((0,0,zg))
        Qw=Quaternion().slerp(best,w).to_matrix();M3=Qw@R0;g0=sw0@Vector((0,0,zg));g=g0.lerp(gdes,w);Msw=M3.to_4x4();Msw.translation=g-M3@Vector((0,0,zg))
        Mhand=Msw@Csw.inverted();wr=Mhand.translation
        u=sm(f,*RC)
        if u>0:   # возврат в стойку — прямо, в мировых осях: кисть и клинок идут от конца проводки к положению стойки
            qa=Mhand.to_quaternion();qb=RH0.to_quaternion()
            if qa.dot(qb)<0:qb=-qb
            Mb=qa.slerp(qb,u).to_matrix().to_4x4();Mb.translation=Mhand.translation.lerp(RH0.translation,u);Mhand=Mb;wr=Mhand.translation
        pole0=(el0-(sh0+wr0)/2).normalized();pole=pole0.lerp((-eh+Vector((0,0,-POLEZ))).normalized(),w);pole=pole.lerp(RP0,u)
        E,W2,ext=ik(Sp,wr,LA[0],LA[1],pole);aim('RightArm',E);aim('RightForeArm',W2)
        Mn=Mhand.to_3x3().normalized().to_4x4();Mn.translation=WM('RightHand').translation
        # часть скручивания кисти отдаём предплечью (пронация/супинация)
        qf=WM('RightForeArm').to_quaternion();qr=qf.inverted()@Mn.to_quaternion();th=2*math.atan2(qr.y,qr.w);th=(th+math.pi)%(2*math.pi)-math.pi
        Mf=WM('RightForeArm');setW('RightForeArm',Mf@Matrix.Rotation(th*TW*w,4,'Y'));Mn.translation=WM('RightHand').translation;setW('RightHand',Mn)
    else:ext=(WM('RightHand').translation-WM('RightArm').translation).length/sum(LA)
    recs.append((f,[(pb.location.copy(),pb.rotation_quaternion.copy()) for pb in arm.pose.bones]))
    gp=sw.matrix_world@Vector((0,0,zg));tp=sw.matrix_world@Vector((0,0,ztip));fa=(WM('RightHand').translation-WM('RightForeArm').translation).normalized();bd=(tp-gp).normalized()
    hq=(WM('RightHand').to_3x3()@Vector((0,1,0))).angle(fa)
    la=WM('LeftForeArm').translation;lh=WM('LeftHand').translation;mid=(la+lh)/2;gp_=sw.matrix_world@Vector((0,0,zg));tp_=sw.matrix_world@Vector((0,0,ztip));dd=tp_-gp_;uu=max(0,min(1,(mid-gp_).dot(dd)/dd.dot(dd)));shd=(mid-(gp_+dd*uu)).length
    tpz=(sw.matrix_world@Vector((0,0,ztip))).z
    Mi=shl.matrix_world.inverted();bs=[Mi@(gp_+dd*(k_/12)) for k_ in range(13)];shp=min(((Vector((max(SB[0].x,min(SB[1].x,v.x)),max(SB[0].y,min(SB[1].y,v.y)),max(SB[0].z,min(SB[1].z,v.z))))-v).length*SHS) for v in bs)
    rep.append({'f':f,'tipz':round(tpz,2),'shd':round(shd,2),'shp':round(shp,3),'psi':round(pd),'th':round(math.degrees(thL)),'lh':[round(lh.x,2),round(-lh.y,2),round(lh.z,2)],'w':round(w,2),'grip':[round(gp.x,3),round(-gp.y,3),round(gp.z,3)],'tip':[round(tp.x,3),round(-tp.y,3),round(tp.z,3)],'ext':round(ext,2),'wrist':round(math.degrees(hq)),'fa_blade':round(math.degrees(fa.angle(bd))),'stretch':round(st,3),
                'elbow':round(math.degrees((WM('RightArm').translation-WM('RightForeArm').translation).angle(WM('RightHand').translation-WM('RightForeArm').translation)))})
new=bpy.data.actions.new('slash2');arm.animation_data.action=new;prev=None
for f,vals in recs:
    fr=round((f-f0)/STEP)
    for i,(pb,(l,q)) in enumerate(zip(arm.pose.bones,vals)):
        if prev and prev[i].dot(q)<0:q=-q
        vals[i]=(l,q);pb.rotation_quaternion=q;pb.keyframe_insert('rotation_quaternion',frame=fr)
        if pb.name.endswith('Hips'):pb.location=l;pb.keyframe_insert('location',frame=fr)
    prev=[q for l,q in vals]
for fc in (new.fcurves if hasattr(new,'fcurves') else []):
    for k in fc.keyframe_points:k.interpolation='LINEAR'
bpy.data.actions.remove(act);S.frame_start=0;S.frame_end=n;S.frame_set(0)
bpy.ops.export_scene.gltf(filepath=a[1],export_format='GLB',export_animations=True,export_animation_mode='ACTIVE_ACTIONS',export_force_sampling=True,export_frame_range=True)
if len(a)>2:json.dump(rep,open(a[2],'w'))
print('S2 записано кадров',n+1,'(шаг %.2f исходного кадра)'%STEP)
print('S2 кадр | w | хват (влево, вперёд, выс.) | остриё | рука выпрямлена | локоть | кисть^предплечье | предплечье^клинок | ноги тянет  [метры игры]')
for r in rep:
    if 10<=r['f']<=18 and r['f']*2%1==0:print('S2 %5.1f %.2f | %5.2f %5.2f %5.2f | %5.2f %5.2f %5.2f | %.2f | %3d° | %3d° | %3d° | %.3f'%(r['f'],r['w'],*[v*1.12 for v in r['grip']],*[v*1.12 for v in r['tip']],r['ext'],r['elbow'],r['wrist'],r['fa_blade'],r['stretch']))
print('S2 клинок — пластина щита, наименьшее расстояние (м модели):',min((r['shp'],r['f']) for r in rep if 6<=r['f']<=28),' поворот плеч/руки по кадрам:',[(r['f'],r['psi'],r['th']) for r in rep if r['f'] in (3,6,8,10,11,12,13,14,16,18,20,22,24,27,30)]);print('S2 кисть в осях клинка (по ходу, вверх, вдоль):',HY);print('S2 клинок — левое предплечье, наименьшее расстояние:',min((r['shd'],r['f']) for r in rep if 10<=r['f']<=19),' левая кисть по кадрам:',[(r['f'],r['lh']) for r in rep if r['f'] in (0,8,10,12,13,14,16,18)]);print('S2 высота острия по кадрам:',[(r['f'],r['tipz']) for r in rep if r['f'] in (0,13,15,16,17,18,19,20,21,22,23,24,26,30)]);print('S2 ноги: наибольший недотяг стопы %.3f м'%max(r['stretch'] for r in rep))
