import bpy,sys,math,json
sys.path.insert(0,'TOOLS');import grip
from mathutils import Vector,Matrix
a=sys.argv[sys.argv.index('--')+1:];HERO,SWORD,OUT=a[:3];T=float(a[3]) if len(a)>3 else None
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
new=grip.clean_import(HERO);arm=[o for o in new if o.type=='ARMATURE'][0];me=[o for o in new if o.type=='MESH'][0]
info=grip.add_fingers(arm,me,'Right');print('INFO',{k:(round(v,3) if isinstance(v,float) else [round(x,3) for x in v]) for k,v in info.items()})
sw=[o for o in grip.clean_import(SWORD) if o.type=='MESH'][0];sw.parent=None;bpy.context.view_layer.update()
mn,mx=grip.item_bbox(sw);H=mx.z-mn.z
for fr in(.05,.10,.165,.22,.27,.32):
    z=mn.z+H*fr;vs=[sw.matrix_world@v.co for v in sw.data.vertices];sl=[v for v in vs if abs(v.z-z)<H*.012]
    if sl:print('SWORD z=%.3f'%fr,'x %.3f y %.3f'%((max(v.x for v in sl)-min(v.x for v in sl))/H*1.05,(max(v.y for v in sl)-min(v.y for v in sl))/H*1.05))
pos=grip.attach_weapon(arm,sw,'Right',info,grip.GRIPS['sword_1h'])
if T is None:
    arm.animation_data.action=None
    for pb in arm.pose.bones:pb.rotation_mode='QUATERNION';pb.rotation_quaternion=(1,0,0,0);pb.location=(0,0,0)
else:
    act=arm.animation_data.action;f0,f1=act.frame_range;S.frame_set(int(f0+(f1-f0)*T))
grip.pose_hand(arm,'Right','grip_hilt',info);bpy.context.view_layer.update()
for m in bpy.data.materials:
    if m.use_nodes:
        for n in m.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED':
                for k,v in(('Metallic',0.0),('Roughness',.6)):
                    i=n.inputs[k]
                    for l in list(i.links):m.node_tree.links.remove(l)
                    i.default_value=v
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[1].default_value=.9
S.render.engine='CYCLES';S.cycles.samples=12;S.cycles.use_denoising=True;S.view_settings.view_transform='Standard';S.view_settings.exposure=.8
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.type='ORTHO';cd.ortho_scale=.5;S.render.resolution_x=S.render.resolution_y=420
d=bpy.data.lights.new('s','SUN');d.energy=3.5;L=bpy.data.objects.new('s',d);S.collection.objects.link(L)
hb=arm.pose.bones[grip.PRE+'RightHand'];c=arm.matrix_world@((hb.head+hb.tail)/2)
for name,dv in(('top',(0,0,1)),('front',(0,-1,0)),('bottom',(0,0,-1)),('end',(-1,0,0)),('back',(0,1,0)),('q',(-.6,-.6,-.5))):
    v=Vector(dv).normalized();cam.location=c+v*3;cam.rotation_euler=(c-cam.location).to_track_quat('-Z','Y').to_euler();L.rotation_euler=(v+Vector((.3,.2,.4))).to_track_quat('Z','Y').to_euler()
    S.render.filepath=OUT+'g_'+name;bpy.ops.render.render(write_still=True)
