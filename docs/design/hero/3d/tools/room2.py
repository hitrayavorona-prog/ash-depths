# проба 6: комната из деталей Meshy + герой и Истлевший из частей; камера игры, экран телефона
import bpy,sys,math,json,random
from mathutils import Matrix,Vector
a=sys.argv[sys.argv.index('--')+1:];R,OUT,CFG=a[:3];cfg=json.load(open(CFG));random.seed(cfg.get('seed',7))
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def imp(p):
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=p);n=[o for o in bpy.data.objects if o not in b]
    for o in list(n):
        if o.type=='MESH' and o.name.startswith('Icosphere'):n.remove(o);bpy.data.objects.remove(o)
    return n
def bbox(o):
    bb=[Vector(c) for c in o.bound_box];return Vector((min(v[i] for v in bb) for i in range(3))),Vector((max(v[i] for v in bb) for i in range(3)))
def base(name):
    o=[x for x in imp(R+name+'.glb') if x.type=='MESH'][0];o.parent=None;o.matrix_world=Matrix.Identity(4);o.hide_render=True;return o
def put(src,x,y,size,rot=0,z=0):
    o=src.copy();S.collection.objects.link(o);o.hide_render=False;mn,mx=bbox(src);d=mx-mn
    s=Vector((size[0]/d.x if size[0] else 1,size[1]/d.y if size[1] else 1,size[2]/d.z if size[2] else 1));u=[v for v,k in zip(s,size) if k]
    for i in range(3):
        if not size[i]:s[i]=sum(u)/len(u)
    c=Vector(((mn.x+mx.x)/2,(mn.y+mx.y)/2,mn.z))
    o.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Diagonal((s.x,s.y,s.z,1))@Matrix.Translation(-c);return o
W,D=cfg['W'],cfg['D'];T=2.0
def tint(o,val,sat):
    for sl in o.material_slots:
        m=sl.material;nt=m.node_tree
        for n in list(nt.nodes):
            if n.type=='BSDF_PRINCIPLED' and n.inputs['Base Color'].links:
                src=n.inputs['Base Color'].links[0].from_socket;h=nt.nodes.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=val;h.inputs['Saturation'].default_value=sat
                nt.links.new(src,h.inputs['Color']);nt.links.new(h.outputs['Color'],n.inputs['Base Color'])
fl=[base('floor'),base('floorb'),base('floorc')]
for k,(v,sa) in cfg.get('tint',{}).items():tint(fl[int(k)],v,sa);wl=base('wall');ar=base('arch');co=base('column');br=base('brazier');du=base('dummy')
sp=dict((tuple(k),v) for k,v in cfg.get('special',[]))
FK=cfg.get('floor','tiles');FZ=cfg.get('floor_z',0.0)
for i in range(int(W/T) if FK=='tiles' else 0):
    for j in range(int(D/T)):
        k=sp.get((i,j),random.choices((0,1),(cfg.get('mixa',.6),1-cfg.get('mixa',.6)))[0])
        put(fl[k],-W/2+T/2+i*T,T/2+j*T,(T*1.09,T*1.09,0),rot=0 if k==2 else random.choice((0,90,180,270)),z=random.uniform(-.02,.02))
WH=2.8;TH=0.7;sw=(W-4)/2
put(ar,0,D+TH/2,(4,TH,WH))
if sw>0:put(wl,-2-sw/2,D+TH/2,(sw,TH,WH));put(wl,2+sw/2,D+TH/2,(sw,TH,WH),rot=180)
for k in range(int(D/4)):
    put(wl,-W/2-TH/2,2+k*4,(4,TH,WH),rot=90);put(wl,W/2+TH/2,2+k*4,(4,TH,WH),rot=-90)
cw=cfg.get('colw',.6)
for x,y in cfg['columns']:put(co,x,y,(cw,cw,cfg.get('colh',2.9)))
def pl(x,y,z,en,col,rad=.35):
    d=bpy.data.lights.new('p','POINT');d.energy=en;d.color=col;d.shadow_soft_size=rad;o=bpy.data.objects.new('p',d);S.collection.objects.link(o);o.location=(x,y,z);return o
for x,y in cfg['braziers']:
    put(br,x,y,(0,0,1.1));pl(x,y,1.45,cfg.get('fire',400),(1,.42,.12))
if 'dummy' in cfg:put(du,cfg['dummy'][0],cfg['dummy'][1],(0,0,1.95),rot=cfg.get('dummy_rot',0))
hc=bpy.data.collections.new('chars');S.collection.children.link(hc);chars={}
def attach(arm,p,c):
    o=[x for x in imp(p) if x.type=='MESH'][0];o.parent=None;bpy.context.view_layer.update()
    bb=[o.matrix_world@Vector(v) for v in o.bound_box];mn=Vector((min(v[i] for v in bb) for i in range(3)));mx=Vector((max(v[i] for v in bb) for i in range(3)))
    piv=Vector((mn[i]+(mx[i]-mn[i])*c['pivot'][i] for i in range(3)));Rm=Matrix(c['rot']).to_4x4()
    if 'spin' in c:Rm=Matrix.Rotation(math.radians(c['spin'][1]),4,c['spin'][0])@Rm
    s=c['size']/(mx.z-mn.z);b=arm.data.bones['mixamorig:'+c['bone']];h=arm.matrix_world@b.head_local;t=arm.matrix_world@b.tail_local
    Wm=Matrix.Translation(h+(t-h)*c['along']+Vector(c['off']))@Rm@Matrix.Scale(s,4)@Matrix.Translation(-piv)@o.matrix_world.copy()
    arm.data.pose_position='REST';bpy.context.view_layer.update();o.parent=arm;o.parent_type='BONE';o.parent_bone=b.name;bpy.context.view_layer.update();o.matrix_world=Wm;bpy.context.view_layer.update();arm.data.pose_position='POSE';hc.objects.link(o)
for name,c in cfg['chars'].items():
    new=imp(c['glb']);arm=[o for o in new if o.type=='ARMATURE'][0]
    for o in new:
        if o.type=='MESH':hc.objects.link(o)
    for p in c.get('props',[]):attach(arm,p['glb'],p)
    k=c.get('scale',1);arm.scale=arm.scale*k;arm.location=(c['pos'][0],c['pos'][1],FZ);arm.rotation_mode='XYZ';arm.rotation_euler=(0,0,math.radians(c['rot']))
    act=arm.animation_data.action;chars[name]=(arm,act,act.frame_range[0],act.frame_range[1],c.get('lock',True),c['pos'])
for m in bpy.data.materials:
    if m.use_nodes:
        for n in m.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED':
                for k,v in(('Metallic',0.0),('Roughness',.6)):
                    i=n.inputs[k]
                    for l in list(i.links):m.node_tree.links.remove(l)
                    i.default_value=v
if FK!='tiles':
    sys.path.insert(0,'TOOLS');import floorgen;floorgen.make_floor(S,W,D,FK,cfg.get('grates',[]),cfg.get('fseed',0.0))
def sun(vec,en,col,only=None,ang=.4):
    d=bpy.data.lights.new('s','SUN');d.energy=en;d.color=col;d.angle=ang;o=bpy.data.objects.new('s',d);S.collection.objects.link(o);o.rotation_euler=Vector(vec).to_track_quat('Z','Y').to_euler()
    if only:o.light_linking.receiver_collection=only
    return o
sun((-.35,-.55,.76),cfg.get('moon',2.2),tuple(cfg.get('mooncol',[.55,.7,1])))
keyL=sun((-.5,-.6,.62),cfg.get('charkey',2.4),(1,.95,.88),hc,.3);rimL=sun((.7,.5,.5),cfg.get('charrim',2.2),(.6,.78,1),hc,.3)
if cfg.get('torch'):
    tx,ty=cfg['torchpos'];pl(tx,ty,2.3,cfg['torch'],(1,.7,.42),rad=.6)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=tuple(cfg.get('ambcol',[.2,.3,.55]))+(1,);w.node_tree.nodes['Background'].inputs[1].default_value=cfg.get('amb',.3)
S.render.film_transparent=True;S.render.engine='CYCLES';S.cycles.samples=int(cfg.get('samples',40));S.cycles.use_denoising=True;S.view_settings.view_transform='Standard';S.view_settings.exposure=cfg.get('exposure',0)
try:S.view_settings.look='Medium High Contrast'
except Exception:pass
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.clip_end=400;cd.sensor_fit='HORIZONTAL'
for sh in cfg['shots']:
    poses={}
    for name,(arm,act,f0,f1,lock,pos) in chars.items():
        arm.animation_data.action=act;f=(f0+((sh['sec']*24.0)%(f1-f0))) if 'sec' in sh else f0+(f1-f0)*sh['t'].get(name,0);S.frame_set(int(f),subframe=f-int(f))
        poses[name]=[(pb.location.copy(),pb.rotation_quaternion.copy(),pb.scale.copy()) for pb in arm.pose.bones]
    for name,(arm,act,f0,f1,lock,pos) in chars.items():
        arm.animation_data.action=None
        for pb,(l,q,s) in zip(arm.pose.bones,poses[name]):pb.rotation_mode='QUATERNION';pb.location=l;pb.rotation_quaternion=q;pb.scale=s
    bpy.context.view_layer.update()
    for name,(arm,act,f0,f1,lock,pos) in chars.items():
        if lock:  # корень на месте: бёдра остаются над точкой клетки
            hp=arm.matrix_world@arm.pose.bones['mixamorig:Hips'].head;dx,dy=pos[0]-hp.x,pos[1]-hp.y
            if lock=='fwd':
                rz=arm.rotation_euler.z;fx,fy=math.sin(rz),-math.cos(rz);k=dx*fx+dy*fy;dx,dy=fx*k,fy*k
            arm.location.x+=dx;arm.location.y+=dy
    el=math.radians(sh.get('el',33.4));az=math.radians(sh.get('az',0));tg=Vector(sh['target']);dist=sh.get('dist',80)
    cam.location=tg+Vector((math.sin(az)*math.cos(el)*dist,-math.cos(az)*math.cos(el)*dist,math.sin(el)*dist));cam.rotation_euler=(tg-cam.location).to_track_quat('-Z','Y').to_euler()
    if sh.get('persp'):cd.type='PERSP';cd.lens=sh['persp']
    else:cd.type='ORTHO';cd.ortho_scale=sh['width']
    S.render.resolution_x,S.render.resolution_y=sh['res'];S.render.filepath=OUT+sh['name']
    if sh.get('border'):   # считать только область кадра (доли: слева, справа, снизу, сверху) — для видео, где комната неподвижна
        S.render.use_border=True;S.render.use_crop_to_border=True;S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=sh['border']
    else:S.render.use_border=False
    bpy.ops.render.render(write_still=True)
    for name,(arm,act,f0,f1,lock,pos) in chars.items():arm.location=(pos[0],pos[1],FZ)
print('OK')
