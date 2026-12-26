import bpy,sys,math
sys.path.insert(0,'TOOLS');import grip
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];HERO,SHIELD,OUT=a[:3]
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
new=grip.clean_import(HERO);arm=[o for o in new if o.type=='ARMATURE'][0];me=[o for o in new if o.type=='MESH'][0]
info=grip.add_fingers(arm,me,'Left');sh=[o for o in grip.clean_import(SHIELD) if o.type=='MESH'][0];sh.parent=None;bpy.context.view_layer.update()
mn,mx=grip.item_bbox(sh);print('SHIELD bbox',[round(x,3) for x in mn],[round(x,3) for x in mx])
F,parts=grip.attach_shield(arm,sh,'Left',info,grip.SHIELDS['kite'],mesh=me);print('R',round(F['forearm_r'],3))
arm.animation_data.action=None
for pb in arm.pose.bones:pb.rotation_mode='QUATERNION';pb.rotation_quaternion=(1,0,0,0);pb.location=(0,0,0)
grip.pose_hand(arm,'Left','grip_strap',info);bpy.context.view_layer.update()
for m in bpy.data.materials:
    if m.use_nodes:
        for n in m.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED':
                for k,v in(('Metallic',0.0),):
                    i=n.inputs[k]
                    for l in list(i.links):m.node_tree.links.remove(l)
                    i.default_value=v
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[1].default_value=.9
S.render.engine='CYCLES';S.cycles.samples=12;S.cycles.use_denoising=True;S.view_settings.view_transform='Standard';S.view_settings.exposure=.8
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.type='ORTHO';cd.ortho_scale=1.1;S.render.resolution_x=S.render.resolution_y=460
d=bpy.data.lights.new('s','SUN');d.energy=3.5;L=bpy.data.objects.new('s',d);S.collection.objects.link(L)
c=arm.matrix_world@F['P']
for name,dv in(('bottom',(0,0,-1)),('front',(0,-1,0)),('top',(0,0,1)),('q1',(.5,-.6,-.6)),('back',(0,1,-.3)),('end',(1,0,-.2))):
    v=Vector(dv).normalized();cam.location=c+v*3;cam.rotation_euler=(c-cam.location).to_track_quat('-Z','Y').to_euler();L.rotation_euler=(v+Vector((.3,.2,.4))).to_track_quat('Z','Y').to_euler()
    S.render.filepath=OUT+'s_'+name;bpy.ops.render.render(write_still=True)
