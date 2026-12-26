# Переиспользуемая система хвата: кости пальцев, позы кистей, крепление оружия и щита.
# Работает с любым персонажем на скелете Meshy/mixamo (кисть — раскрытая ладонь в позе «Т», пальцев-костей нет).
import bpy,math
from mathutils import Vector,Matrix
PRE='mixamorig:'
def clean_import(path):
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=path);n=[o for o in bpy.data.objects if o not in b]
    for o in list(n):
        if o.type=='MESH' and o.name.startswith('Icosphere'):n.remove(o);bpy.data.objects.remove(o)
    return n
def hand_frame(arm,side):
    """Система координат кисти в пространстве скелета: h — запястье, a — вдоль пальцев, s — к большому пальцу, n — из ладони."""
    b=arm.data.bones[PRE+side+'Hand'];h=b.head_local.copy();a=(b.tail_local-h).normalized()
    n=Vector((0,0,-1));n=(n-a*n.dot(a)).normalized();s=n.cross(a)
    if s.y>0:s=-s
    return h,a,s,n
def sm(x,a,b):
    t=max(0.0,min(1.0,(x-a)/(b-a)));return t*t*(3-2*t)
DEF=dict(finger_len=.11,seg=(.045,.035,.03),thumb_base=(.065,.045,.03),thumb_tip=(.135,.135,.06),thumb_v0=.04)
def add_fingers(arm,mesh,side,P=None):
    """Добавляет кости: Fingers1-3 (четыре пальца вместе) и Thumb1-2; веса берутся из веса кисти по геометрии."""
    P=dict(DEF,**(P or {}));h,a,s,n=hand_frame(arm,side);Mi=arm.matrix_world.inverted()@mesh.matrix_world
    gi=mesh.vertex_groups[PRE+side+'Hand'].index;vs=[]
    for v in mesh.data.vertices:
        for g in v.groups:
            if g.group==gi and g.weight>.02:
                d=Mi@v.co-h;vs.append((v.index,g.weight,d.dot(a),d.dot(s),d.dot(n)))
    umax=max(x[2] for x in vs if x[1]>.5);uK=umax-P['finger_len'];l1,l2,l3=P['seg']
    tb=Vector(P['thumb_base']);tt=Vector(P['thumb_tip']);td=(tt-tb);tl=td.length;td.normalize()
    def P3(u,v,w):return h+a*u+s*v+n*w
    bpy.context.view_layer.objects.active=arm;bpy.ops.object.mode_set(mode='EDIT');eb=arm.data.edit_bones;par=eb[PRE+side+'Hand']
    def nb(name,head,tail,parent):
        e=eb.new(PRE+side+name);e.head=head;e.tail=tail;e.parent=parent;e.use_connect=False;return e
    wc=-.005
    f1=nb('Fingers1',P3(uK,0,wc),P3(uK+l1,0,wc),par);f2=nb('Fingers2',P3(uK+l1,0,wc),P3(uK+l1+l2,0,wc),f1);f3=nb('Fingers3',P3(uK+l1+l2,0,wc),P3(uK+l1+l2+l3,0,wc),f2)
    tm=tb+td*tl*.5;t1=nb('Thumb1',P3(*tb),P3(*tm),par);t2=nb('Thumb2',P3(*tm),P3(*tt),t1)
    bpy.ops.object.mode_set(mode='OBJECT')
    G={k:mesh.vertex_groups.new(name=PRE+side+k) for k in('Fingers1','Fingers2','Fingers3','Thumb1','Thumb2')};hg=mesh.vertex_groups[PRE+side+'Hand']
    for i,w0,u,v,w in vs:
        q=Vector((u,v,w))-tb;tp=q.dot(td);rad=(q-td*tp).length
        thumb=sm(v,P['thumb_v0'],P['thumb_v0']+.02)*sm(tp,-.01,.015)*(1 if u<uK+.02 else 0)*(1-sm(rad,.035,.06))
        fing=sm(u,uK-.012,uK+.012)*(1-thumb)
        w1=fing*(1-sm(u,uK+l1-.01,uK+l1+.01));w2=fing*sm(u,uK+l1-.01,uK+l1+.01)*(1-sm(u,uK+l1+l2-.008,uK+l1+l2+.008));w3=fing*sm(u,uK+l1+l2-.008,uK+l1+l2+.008)
        tA=thumb*(1-sm(tp,tl*.5-.01,tl*.5+.01));tB=thumb*sm(tp,tl*.5-.01,tl*.5+.01)
        rest=max(0.0,1-fing-thumb)
        for k,val in(('Fingers1',w1),('Fingers2',w2),('Fingers3',w3),('Thumb1',tA),('Thumb2',tB)):
            if val>1e-4:G[k].add([i],w0*val,'REPLACE')
        hg.add([i],w0*rest,'REPLACE')
    return dict(uK=uK,umax=umax,td=td,tb=tb)
def rot_bone(arm,name,axis,deg):
    """Поворот кости вокруг оси, заданной в пространстве скелета (вокруг её начала)."""
    pb=arm.pose.bones[name];B=arm.data.bones[name].matrix_local.to_3x3();R=Matrix.Rotation(math.radians(deg),3,axis)
    pb.rotation_mode='QUATERNION';pb.rotation_quaternion=(B.inverted()@R@B).to_quaternion()@pb.rotation_quaternion if False else (B.inverted()@R@B).to_quaternion()
# Стандартные позы кистей: углы сгиба трёх фаланг, доворот большого пальца
HAND_POSES={
 'open':dict(f=(0,0,0),thumb_to=None,t2=0),
 'relaxed':dict(f=(18,22,15),thumb_to=(.8,.5,.35),t2=10),
 'grip_hilt':dict(f=(42,62,52),thumb_to=(.80,-.12,.52),t2=38),      # рукоять меча, топора, булавы
 'grip_strap':dict(f=(46,66,56),thumb_to=(.78,-.05,.55),t2=40),     # рукоять щита
 'fist':dict(f=(60,80,65),thumb_to=(.6,-.35,.6),t2=45)}
def pose_hand(arm,side,pose,info):
    p=HAND_POSES[pose] if isinstance(pose,str) else pose;h,a,s,n=hand_frame(arm,side);k=a.cross(n)
    if a.cross(n).dot(s)<0:pass
    for nm,deg in zip(('Fingers1','Fingers2','Fingers3'),p['f']):rot_bone(arm,PRE+side+nm,k,deg)
    pb=arm.pose.bones[PRE+side+'Thumb1'];pb.rotation_mode='QUATERNION';pb2=arm.pose.bones[PRE+side+'Thumb2'];pb2.rotation_mode='QUATERNION'
    if p['thumb_to'] is None:
        pb.rotation_quaternion=(1,0,0,0);pb2.rotation_quaternion=(1,0,0,0);return
    td=info['td'];cur=(a*td.x+s*td.y+n*td.z).normalized();tg=Vector(p['thumb_to']);tgt=(a*tg.x+s*tg.y+n*tg.z).normalized()
    q=cur.rotation_difference(tgt);B=arm.data.bones[PRE+side+'Thumb1'].matrix_local.to_3x3();pb.rotation_quaternion=(B.inverted()@q.to_matrix()@B).to_quaternion()
    ax=tgt.cross(n).normalized();B2=arm.data.bones[PRE+side+'Thumb2'].matrix_local.to_3x3();R2=q.to_matrix().inverted()@Matrix.Rotation(math.radians(-p['t2']),3,ax)@q.to_matrix()
    pb2.rotation_quaternion=(B2.inverted()@R2@B2).to_quaternion()
def item_bbox(o):
    bb=[o.matrix_world@Vector(c) for c in o.bound_box];return Vector((min(v[i] for v in bb) for i in range(3))),Vector((max(v[i] for v in bb) for i in range(3)))
def parent_keep(arm,o,bone,Wm):
    """Жёстко крепит предмет к кости, сохраняя мировое положение Wm, заданное в позе покоя."""
    arm.data.pose_position='REST';bpy.context.view_layer.update();o.parent=arm;o.parent_type='BONE';o.parent_bone=bone;bpy.context.view_layer.update();o.matrix_world=Wm;bpy.context.view_layer.update();arm.data.pose_position='POSE'
# Классы экипировки: где проходит рукоять в кулаке и как повёрнут предмет
GRIPS={
 'sword_1h':dict(pose='grip_hilt',du=-.004,w=.040,v=-.005,cant=14,pivot=(.5,.5,.165),length=1.05),
}
def attach_weapon(arm,obj,side,info,g):
    """Рукоять вдоль оси s через кулак; клинок к большому пальцу; наклон cant вперёд (к пальцам); плоскость клинка — в плоскости удара."""
    h,a,s,n=hand_frame(arm,side);mn,mx=item_bbox(obj);piv=Vector((mn[i]+(mx[i]-mn[i])*g['pivot'][i] for i in range(3)));sc=g['length']/(mx.z-mn.z)
    c=math.radians(g['cant']);up=(s*math.cos(c)+a*math.sin(c)).normalized();wid=(a*math.cos(c)-s*math.sin(c)).normalized();nor=wid.cross(up)
    R=Matrix((wid,nor,up)).transposed().to_4x4()   # столбцы: X предмета→ширина, Y→нормаль плоскости, Z→клинок
    pos=h+a*(info['uK']+g['du'])+s*g['v']+n*g['w']
    Wm=arm.matrix_world@Matrix.Translation(pos)@R@Matrix.Scale(sc,4)@Matrix.Translation(-piv)@obj.matrix_world.copy()
    parent_keep(arm,obj,PRE+side+'Hand',Wm);return pos
GRIPS['sword_1h']['v']=-.02
# ---------- щит ----------
SHIELDS={
 'kite':dict(pose='grip_strap',size=.95,enarme=32,along=.60,pad=.012,shift=-.17,strap_at=.30,bar_w=.040,bar_du=-.004,up_sign=1),  # up_sign: +1 — широкий край модели в +Z; -1 — перевернуть
}
def _box(name,center,ax,dims,mat):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.name=name
    M=Matrix((ax[0]*dims[0],ax[1]*dims[1],ax[2]*dims[2])).transposed().to_4x4();M.translation=center;o.matrix_world=M;o.data.materials.append(mat);return o
def _mat(name,col,rough=.7):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=[n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;return m
def forearm_radius(arm,mesh,side,at):
    fa=arm.data.bones[PRE+side+'ForeArm'];e=fa.head_local.copy();h=arm.data.bones[PRE+side+'Hand'].head_local;f=(h-e).normalized();L=(h-e).length;Mi=arm.matrix_world.inverted()@mesh.matrix_world
    gi=mesh.vertex_groups[PRE+side+'ForeArm'].index;ds=[]
    for v in mesh.data.vertices:
        if any(g.group==gi and g.weight>.5 for g in v.groups):
            d=Mi@v.co-e;t=d.dot(f)
            if abs(t-L*at)<.04:ds.append((d-f*t).length)
    ds.sort();return min(.078,ds[int(len(ds)*.55)]) if ds else .055
def shield_rest_frame(arm,side,info,g):
    fa=arm.data.bones[PRE+side+'ForeArm'];e=fa.head_local.copy();h,a,s,n=hand_frame(arm,side)
    f=(h-e).normalized();D=(-n-f*(-n).dot(f)).normalized();S2=(s-f*s.dot(f)-D*s.dot(D)).normalized()
    th=math.radians(g['enarme'])*(1 if side=='Left' else -1);U=(S2*math.cos(th)+D.cross(S2)*math.sin(th)).normalized()
    kn=h+a*info['uK'];L=(kn-e).dot(f);P=e+f*(L*g['along'])+D*(g['forearm_r']+g['pad'])+U*g['shift']
    return dict(e=e,h=h,a=a,s=s,n=n,f=f,D=D,S2=S2,U=U,P=P,L=L)
def attach_shield(arm,obj,side,info,g,mesh=None,fittings=True):
    g=dict(g);g['forearm_r']=forearm_radius(arm,mesh,side,g['strap_at']) if mesh else .055
    """Щит на ремнях: доска лежит на тыльной стороне предплечья, кисть держит рукоять, предплечье в ремне. Всё жёстко на кости предплечья."""
    F=shield_rest_frame(arm,side,info,g);D,U,P=F['D'],F['U'],F['P'];mn,mx=item_bbox(obj);sc=g['size']/(mx.z-mn.z)
    cx,cz=(mn.x+mx.x)/2,(mn.z+mx.z)/2;rx,rz=(mx.x-mn.x)*.18,(mx.z-mn.z)*.18
    ys=[(obj.matrix_world@v.co).y for v in obj.data.vertices if abs((obj.matrix_world@v.co).x-cx)<rx and abs((obj.matrix_world@v.co).z-cz)<rz]
    piv=Vector((cx,max(ys),cz));Um=U*g.get('up_sign',1);R=Matrix(((-D).cross(Um),-D,Um)).transposed().to_4x4()
    Wm=arm.matrix_world@Matrix.Translation(P)@R@Matrix.Scale(sc,4)@Matrix.Translation(-piv)@obj.matrix_world.copy()
    bone=PRE+side+'ForeArm';parent_keep(arm,obj,bone,Wm);parts=[obj]
    if fittings:
        lea=_mat('strapLeather',(.16,.085,.04));wood=_mat('gripWood',(.09,.06,.04));AW=arm.matrix_world
        C=F['h']+F['a']*(info['uK']+g['bar_du'])+F['n']*g['bar_w'];s=F['s'];a=F['a'];dist=(P-C).dot(D)
        def add(o):
            Wo=AW@o.matrix_world;parent_keep(arm,o,bone,Wo);parts.append(o)
        add(_box('grip_bar',C,(s,a,D),(.17,.032,.032),wood))
        for sg in(-1,1):add(_box('grip_strap',C+s*(sg*.078)+D*(dist/2),(s,a,D),(.012,.045,dist+.02),lea))
        Q=F['e']+F['f']*(F['L']*g['strap_at']);r=g['forearm_r'];S2=F['S2'];f=F['f'];dq=(P-Q).dot(D)
        add(_box('arm_strap_b',Q-D*(r+.004),(S2,f,D),(2*r+.03,.055,.012),lea))
        for sg in(-1,1):add(_box('arm_strap_s',Q+S2*(sg*(r+.009))+D*((dq-r)/2),(S2,f,D),(.012,.055,dq+r+.02),lea))
    F['forearm_r']=g['forearm_r'];return F,parts

# ---------- рука со щитом: положения щита относительно корпуса ----------
# Положение задаётся для центра внутренней стороны щита в системе «корпус»: вправо/влево от груди, вперёд, вверх; поворот лицевой стороны (yaw — влево от «вперёд»), наклон верха назад (pitch), крен (roll).
SHIELD_STATES={
 # arm — куда направлено плечо (влево, вперёд, вверх) в системе корпуса; yaw — поворот лицевой стороны влево от «вперёд»; pitch — наклон верха к себе; roll — крен
 'guard':dict(arm=(.28,.42,-.86),yaw=30,pitch=6,roll=0),      # боевая стойка: локоть у корпуса, щит перед левым боком
 'carry':dict(arm=(.30,.02,-.95),yaw=84,pitch=0,roll=-10,away=(.07,.0,0,1.5)),   # покой и ходьба: щит у бедра, лицом наружу
 'swing':dict(arm=(.5,.1,-.72),yaw=70,pitch=0,roll=-40,away=(.05,0,0,2,-4)),  # удар мечом: щит отведён влево, не мешает клинку
 'block':dict(arm=(.16,.74,-.65),yaw=6,pitch=0,roll=0),       # блок: щит вынесен вперёд, лицом к противнику
}
def body_frame(arm):
    """Устойчивая система корпуса: «вперёд» — куда смотрит таз (без наклонов), «вверх» — вертикаль, «влево» — левая сторона героя."""
    hp=arm.pose.bones[PRE+'Hips'];B0=arm.data.bones[PRE+'Hips'].matrix_local.to_3x3();R=hp.matrix.to_3x3()@B0.inverted()
    fw=R@Vector((0,-1,0));fw.z=0;fw=fw.normalized() if fw.length>1e-4 else Vector((0,-1,0));up=Vector((0,0,1));return fw,up,up.cross(fw)
def shield_orient(arm,st,side='Left'):
    fw,up,left=body_frame(arm);sg=1 if side=='Left' else -1;lat=left*sg
    y=math.radians(st['yaw']);Nrm=(fw*math.cos(y)+lat*math.sin(y)).normalized();p=math.radians(st['pitch']);Nrm=(Nrm*math.cos(p)+up*math.sin(p)).normalized()
    U=(up-Nrm*up.dot(Nrm)).normalized();r=math.radians(st['roll'])*sg;U=(U*math.cos(r)+Nrm.cross(U)*math.sin(r)).normalized()
    A=(lat*st['arm'][0]+fw*st['arm'][1]+up*st['arm'][2]).normalized();return Nrm,U,A
def solve_shield_arm(arm,F,st,side='Left',weight=1.0):
    """Ставит плечо и предплечье так, чтобы щит принял заданную ориентацию; кисть — в позе хвата (запястье закреплено)."""
    Nrm,U,A=shield_orient(arm,st,side);ua=arm.pose.bones[PRE+side+'Arm'];fa=arm.pose.bones[PRE+side+'ForeArm'];hd=arm.pose.bones[PRE+side+'Hand']
    D0,U0=F['D'],F['U'];X0=D0.cross(U0);X1=Nrm.cross(U);Rr=Matrix((X1,U,Nrm)).transposed()@Matrix((X0,U0,D0)).transposed().inverted()
    Bf=arm.data.bones[PRE+side+'ForeArm'];qa=ua.rotation_quaternion.copy();qf=fa.rotation_quaternion.copy();ps=ua.head.copy()
    cur=ua.matrix.to_3x3();curY=(cur@Vector((0,1,0))).normalized();q=curY.rotation_difference(A);M=(q.to_matrix()@cur).to_4x4();M.translation=ps;ua.matrix=M;bpy.context.view_layer.update()
    Mf=(Rr@Bf.matrix_local.to_3x3()).to_4x4();Mf.translation=fa.head.copy();fa.matrix=Mf;bpy.context.view_layer.update()
    if weight<1:
        ua.rotation_quaternion=qa.slerp(ua.rotation_quaternion,weight);fa.rotation_quaternion=qf.slerp(fa.rotation_quaternion,weight)
    hd.rotation_mode='QUATERNION';hd.rotation_quaternion=(1,0,0,0);bpy.context.view_layer.update()
def limit_elbow(arm,side,max_flex=95):
    """Рука со щитом не складывается сильнее max_flex°: иначе доска щита упирается в собственное плечо."""
    ua=arm.pose.bones[PRE+side+'Arm'];fa=arm.pose.bones[PRE+side+'ForeArm'];u=(ua.matrix.to_3x3()@Vector((0,1,0))).normalized();v=(fa.matrix.to_3x3()@Vector((0,1,0))).normalized()
    ang=u.angle(v)
    if ang>math.radians(max_flex):
        ax=u.cross(v).normalized();R=Matrix.Rotation(math.radians(max_flex)-ang,3,ax);M=(R@fa.matrix.to_3x3()).to_4x4();M.translation=fa.head.copy();fa.matrix=M;bpy.context.view_layer.update()
def push_away(arm,side,deg,obj,bone='Arm'):
    """Отводит руку с предметом от оси тела на deg° (поворот в плече): убирает проход клинка сквозь голову, щита сквозь ногу."""
    ua=arm.pose.bones[PRE+side+bone];Mi=arm.matrix_world.inverted();bb=[Mi@(obj.matrix_world@Vector(c)) for c in obj.bound_box];c=sum(bb,Vector())/8
    a0=arm.pose.bones[PRE+'Hips'].head;a1=arm.pose.bones[PRE+'Head'].tail;ax=(a1-a0);t=max(0,min(1,(c-a0).dot(ax)/ax.length_squared));away=c-(a0+ax*t)
    if away.length<1e-4:return
    r=c-ua.head;axis=r.cross(away.normalized())
    if axis.length<1e-4:return
    R=Matrix.Rotation(math.radians(deg),3,axis.normalized());M=(R@ua.matrix.to_3x3()).to_4x4();M.translation=ua.head.copy();ua.matrix=M;bpy.context.view_layer.update()
def lock_wrist(arm,side):
    hd=arm.pose.bones[PRE+side+'Hand'];hd.rotation_mode='QUATERNION';hd.rotation_quaternion=(1,0,0,0)
def limit_wrist(arm,side,max_deg=35):
    """Естественный угол запястья: ограничивает излом кисти относительно предплечья."""
    hd=arm.pose.bones[PRE+side+'Hand'];hd.rotation_mode='QUATERNION';q=hd.rotation_quaternion.copy();ang=q.angle
    if ang>math.radians(max_deg):
        from mathutils import Quaternion
        hd.rotation_quaternion=Quaternion(q.axis,math.radians(max_deg))
# ---------- сборка героя и обработка каждого кадра ----------
def setup_hero(arm,mesh,sword=None,shield=None,sword_class='sword_1h',shield_class='kite'):
    ctx=dict(arm=arm,mesh=mesh,items=[]);ctx['R']=add_fingers(arm,mesh,'Right');ctx['L']=add_fingers(arm,mesh,'Left')
    if sword:
        o=[x for x in clean_import(sword) if x.type=='MESH'][0];o.parent=None;bpy.context.view_layer.update();attach_weapon(arm,o,'Right',ctx['R'],GRIPS[sword_class]);ctx['sword']=o;ctx['items'].append(o);ctx['rpose']=GRIPS[sword_class]['pose']
    if shield:
        o=[x for x in clean_import(shield) if x.type=='MESH'][0];o.parent=None;bpy.context.view_layer.update();F,parts=attach_shield(arm,o,'Left',ctx['L'],SHIELDS[shield_class],mesh=mesh);ctx['shield']=o;ctx['F']=F;ctx['items']+=parts;ctx['lpose']=SHIELDS[shield_class]['pose']
    return ctx
def apply_frame(ctx,state=None,weight=1.0,wrist_max=40,rarm=None,rarm_w=1.0,push_r=0,push_l=0,state2=None):
    """Вызывать после установки кадра анимации: позы кистей, запястья, положение руки со щитом."""
    arm=ctx['arm']
    if rarm:   # поза руки с оружием из библиотеки поз (например «меч наготове») поверх движения
        from mathutils import Quaternion
        for nm,q in rarm.items():
            pb=arm.pose.bones[PRE+nm];pb.rotation_mode='QUATERNION';pb.rotation_quaternion=pb.rotation_quaternion.slerp(Quaternion(q),rarm_w)
    if 'sword' in ctx:pose_hand(arm,'Right',ctx['rpose'],ctx['R']);limit_wrist(arm,'Right',wrist_max)
    else:pose_hand(arm,'Right','relaxed',ctx['R'])
    if 'shield' in ctx:
        pose_hand(arm,'Left',ctx['lpose'],ctx['L']);lock_wrist(arm,'Left');bpy.context.view_layer.update()
        gs=lambda s:SHIELD_STATES[s] if isinstance(s,str) else s
        if state2 and state:   # переход между двумя положениями щита (например стойка ↔ щит у бедра на время удара)
            ua=arm.pose.bones[PRE+'LeftArm'];fa=arm.pose.bones[PRE+'LeftForeArm'];solve_shield_arm(arm,ctx['F'],gs(state2),'Left',1.0);qa=ua.rotation_quaternion.copy();qf=fa.rotation_quaternion.copy()
            solve_shield_arm(arm,ctx['F'],gs(state),'Left',1.0);ua.rotation_quaternion=qa.slerp(ua.rotation_quaternion,weight);fa.rotation_quaternion=qf.slerp(fa.rotation_quaternion,weight);bpy.context.view_layer.update()
        elif state and weight>0:solve_shield_arm(arm,ctx['F'],gs(state),'Left',weight)
        limit_elbow(arm,'Left',ctx.get('max_flex',95))
    else:pose_hand(arm,'Left','relaxed',ctx['L'])
    bpy.context.view_layer.update()
    if push_r and 'sword' in ctx:push_away(arm,'Right',push_r,ctx['sword'],'Hand')
    if push_l and 'shield' in ctx:push_away(arm,'Left',push_l,ctx['shield'])
def overlaps(ctx):
    """Пересечения: щит и меч с телом (кроме держащей руки) и между собой. Возвращает число пересекающихся пар треугольников."""
    import bmesh
    from mathutils.bvhtree import BVHTree
    dg=bpy.context.evaluated_depsgraph_get();arm=ctx['arm'];mesh=ctx['mesh']
    def tree(o,skip=None):
        ev=o.evaluated_get(dg);m=ev.to_mesh();vs=[ev.matrix_world@v.co for v in m.vertices];ps=[tuple(p.vertices) for p in m.polygons if not skip or not any(i in skip for i in p.vertices)];t=BVHTree.FromPolygons(vs,ps,epsilon=0.0);ev.to_mesh_clear();return t
    def owned(names,thr=.3):
        gi={mesh.vertex_groups[PRE+n].index for n in names if PRE+n in mesh.vertex_groups};return {v.index for v in mesh.data.vertices if sum(g.weight for g in v.groups if g.group in gi)>thr}
    res={}
    if 'shield' in ctx:
        sk=owned(['LeftForeArm','LeftHand','LeftFingers1','LeftFingers2','LeftFingers3','LeftThumb1','LeftThumb2']);ov=tree(ctx['shield']).overlap(tree(mesh,sk));res['щит-тело']=len(ov)
        if ov and ctx.get('detail') is not None:
            ev=mesh.evaluated_get(dg);m=ev.to_mesh();pl=[p for p in m.polygons if not any(i in sk for i in p.vertices)]
            for _,j in ov:
                v=mesh.data.vertices[pl[j].vertices[0]];g=max(v.groups,key=lambda g:g.weight);nm=mesh.vertex_groups[g.group].name.replace(PRE,'');ctx['detail'][nm]=ctx['detail'].get(nm,0)+1
            ev.to_mesh_clear()
    if 'sword' in ctx:
        sk=owned(['RightHand','RightFingers1','RightFingers2','RightFingers3','RightThumb1','RightThumb2']);ov=tree(ctx['sword']).overlap(tree(mesh,sk));res['меч-тело']=len(ov)
        if ov and ctx.get('detail') is not None:
            ev=mesh.evaluated_get(dg);m=ev.to_mesh();pl=[p for p in m.polygons if not any(i in sk for i in p.vertices)]
            for _,j in ov:
                v=mesh.data.vertices[pl[j].vertices[0]];g=max(v.groups,key=lambda g:g.weight);nm='меч:'+mesh.vertex_groups[g.group].name.replace(PRE,'');ctx['detail'][nm]=ctx['detail'].get(nm,0)+1
            ev.to_mesh_clear()
    if 'sword' in ctx and 'shield' in ctx:res['меч-щит']=len(tree(ctx['sword']).overlap(tree(ctx['shield'])))
    return res
def set_frame(ctx,frame):
    """Ставит кадр анимации и «замораживает» позу, чтобы поправки не перезаписывались анимацией."""
    arm=ctx['arm'];S=bpy.context.scene
    if 'act' not in ctx:ctx['act']=arm.animation_data.action
    arm.animation_data.action=ctx['act'];S.frame_set(int(frame),subframe=frame-int(frame))
    snap=[]
    for pb in arm.pose.bones:
        q=pb.rotation_quaternion.copy() if pb.rotation_mode=='QUATERNION' else pb.rotation_euler.to_quaternion();snap.append((pb.location.copy(),q,pb.scale.copy()))
    arm.animation_data.action=None
    for pb,(l,q,s) in zip(arm.pose.bones,snap):pb.rotation_mode='QUATERNION';pb.location=l;pb.rotation_quaternion=q;pb.scale=s
    bpy.context.view_layer.update()
def shield_hits(ctx):
    r=overlaps(ctx);return r.get('щит-тело',0)+r.get('меч-щит',0)
def fit_state(ctx,state,frames,apply,max_steps=9,margin=2):
    """Подбирает одно положение щита на всё движение (или его часть) без пересечений: шаг за шагом отводит щит от тела.
    apply(frame,state) — ставит кадр с данным положением. Запас margin берётся, только если он сам не даёт пересечений."""
    base=dict(SHIELD_STATES[state] if isinstance(state,str) else state);aw=base.get('away',(.035,.085,-2.5,2))
    def lvl(k):
        s=dict(base);a=base['arm'];s['arm']=(a[0]+aw[0]*k,a[1]+aw[1]*k,a[2]);s['pitch']=base['pitch']+aw[2]*k;s['yaw']=base['yaw']+aw[3]*k;s['roll']=base['roll']+(aw[4]*k if len(aw)>4 else 0);s['level']=k;return s
    def clean(k,f):
        apply(f,lvl(k));ctx['detail']={} if ctx.get('dbg') else None;o=overlaps(ctx)
        if ctx.get('dbg'):print('DBG f%.0f k%d'%(f,k),o,ctx['detail'])
        ctx['detail']=None;return o.get('щит-тело',0)+o.get('меч-щит',0)==0
    need=0
    for f in frames:
        k=need
        while k<max_steps and not clean(k,f):k+=1
        need=max(need,k)
    for k in range(min(max_steps,need+margin),need,-1):
        if all(clean(k,f) for f in frames):return lvl(k)
    return lvl(need)
def fit_push(ctx,frames,apply,step=5,max_k=7):
    """Остаточные пересечения: на сколько градусов отвести руку с мечом / со щитом в каждом кадре; затем сглаживание по времени."""
    kr=[];kl=[]
    for f in frames:
        r=l=0
        for _ in range(max_k*2):
            apply(f,r*step,l*step);o=overlaps(ctx);a=o.get('меч-тело',0);b=o.get('щит-тело',0)+o.get('меч-щит',0)
            if a and r<max_k:r+=1
            elif b and l<max_k:l+=1
            else:break
        kr.append(r*step);kl.append(l*step)
    def smooth(v):
        n=len(v);d=[max(v[max(0,i-1):i+2]) for i in range(n)];s=[(d[max(0,i-1)]+2*d[i]+d[min(n-1,i+1)])/4 for i in range(n)];return [max(a,b) for a,b in zip(s,v)]
    return smooth(kr),smooth(kl)
def read_pose(path,t,bones):
    """Снимает позу костей из движения (для библиотеки поз): локальные повороты костей в момент t (0..1)."""
    S=bpy.context.scene;new=clean_import(path);a2=[o for o in new if o.type=='ARMATURE'][0];act=a2.animation_data.action;f0,f1=act.frame_range;S.frame_set(int(f0+(f1-f0)*t))
    out={}
    for nm in bones:
        pb=a2.pose.bones[PRE+nm];q=pb.rotation_quaternion if pb.rotation_mode=='QUATERNION' else pb.rotation_euler.to_quaternion();out[nm]=[round(x,5) for x in q]
    for o in new:bpy.data.objects.remove(o)
    bpy.data.actions.remove(act);return out
