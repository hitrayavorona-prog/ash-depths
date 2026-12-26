# Модели для браузера: один GLB на персонажа со всеми движениями (NLA-дорожки), текстуры уменьшены, JPEG.
# Запуск: python -I web_chars.py -- cfg.json
import bpy,sys,json,math
from mathutils import Matrix,Vector
C=json.load(open(sys.argv[sys.argv.index('--')+1]));PRE='mixamorig:'
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.fps=24
def imp(p):
    b=set(bpy.data.objects);ba=set(bpy.data.actions);bpy.ops.import_scene.gltf(filepath=p);n=[o for o in bpy.data.objects if o not in b]
    for o in list(n):
        if o.type=='MESH' and o.name.startswith('Icosphere'):n.remove(o);bpy.data.objects.remove(o)
    return n,[x for x in bpy.data.actions if x not in ba]
objs,acts=imp(C['model']);arm=[o for o in objs if o.type=='ARMATURE'][0];arm.name=C['name'];acts[0].name=C['model_action'];A={C['model_action']:acts[0]};acts[0].use_fake_user=True
for p in C.get('props',[]):
    o=[x for x in imp(p['glb'])[0] if x.type=='MESH'][0];o.parent=None;bpy.context.view_layer.update()
    bb=[o.matrix_world@Vector(v) for v in o.bound_box];mn=Vector((min(v[i] for v in bb) for i in range(3)));mx=Vector((max(v[i] for v in bb) for i in range(3)))
    piv=Vector((mn[i]+(mx[i]-mn[i])*p['pivot'][i] for i in range(3)));Rm=Matrix(p['rot']).to_4x4();s=p['size']/(mx.z-mn.z);b=arm.data.bones[PRE+p['bone']];h=arm.matrix_world@b.head_local;t=arm.matrix_world@b.tail_local
    Wm=Matrix.Translation(h+(t-h)*p['along']+Vector(p['off']))@Rm@Matrix.Scale(s,4)@Matrix.Translation(-piv)@o.matrix_world.copy()
    arm.animation_data.action=None
    for pb in arm.pose.bones:pb.rotation_mode='QUATERNION';pb.rotation_quaternion=(1,0,0,0);pb.location=(0,0,0)
    arm.data.pose_position='REST';bpy.context.view_layer.update();o.parent=arm;o.parent_type='BONE';o.parent_bone=b.name;bpy.context.view_layer.update();o.matrix_world=Wm;bpy.context.view_layer.update();arm.data.pose_position='POSE';o.name=p['name']
for p,nm in C['actions']:
    o,ac=imp(p)
    assert len(ac)==1,(p,len(ac))
    ac[0].name=nm;A[nm]=ac[0];ac[0].use_fake_user=True
    for x in o:bpy.data.objects.remove(x)
for _ in range(3):bpy.ops.outliner.orphans_purge(do_local_ids=True,do_linked_ids=True,do_recursive=True)
# разбор движений: длительность, путь корня, миг контакта удара
meta={}
hipsB=arm.data.bones[PRE+'Hips']
def setact(a):
    arm.animation_data.action=a
    try:arm.animation_data.action_slot=a.slots[0]
    except Exception:pass
tipobj=bpy.data.objects.get(C.get('weapon','')) if C.get('weapon') else None
for nm,a in A.items():
    setact(a);f0,f1=a.frame_range;pts=[];reach=[]
    for f in range(int(f0),int(f1)+1):
        S.frame_set(f);h=arm.matrix_world@arm.pose.bones[PRE+'Hips'].head;pts.append((round(h.x,3),round(h.y,3)))
        if nm in C.get('strikes',[]):
            bb=[tipobj.matrix_world@Vector(c) for c in tipobj.bound_box] if tipobj else [arm.matrix_world@arm.pose.bones[PRE+'RightHand'].tail]
            reach.append(round(max(-(v.y-h.y) for v in bb),3))
    m={'dur':round((f1-f0)/24,3),'frames':int(f1-f0),'root':[pts[0],pts[-1]],'travel':round(math.hypot(pts[-1][0]-pts[0][0],pts[-1][1]-pts[0][1]),3)}
    if reach:m['reach']=reach;m['contact_frame']=reach.index(max(reach))
    meta[nm]=m
json.dump(meta,open(C['meta'],'w'),ensure_ascii=False)
print('META',json.dumps({k:{q:v[q] for q in v if q!='reach'} for k,v in meta.items()}))
# NLA-дорожки
arm.animation_data.action=None
for nm,a in A.items():
    tr=arm.animation_data.nla_tracks.new();tr.name=nm;st=tr.strips.new(nm,int(a.frame_range[0]),a)
    try:st.action_slot=a.slots[0]
    except Exception:pass
    tr.mute=True
for im in bpy.data.images:
    if im.size[0]>C.get('tex',1024):
        k=C.get('tex',1024)/im.size[0];im.scale(int(im.size[0]*k),int(im.size[1]*k))
for pb in arm.pose.bones:pb.rotation_mode='QUATERNION';pb.rotation_quaternion=(1,0,0,0);pb.location=(0,0,0)
bpy.ops.export_scene.gltf(filepath=C['out'],export_format='GLB',export_animations=True,export_animation_mode='NLA_TRACKS',export_force_sampling=True,export_image_format='JPEG',export_jpeg_quality=C.get('q',82),export_optimize_animation_size=True)
print('EXPORTED',C['out'])
