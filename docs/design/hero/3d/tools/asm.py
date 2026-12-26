# сборка: тело со скелетом + отдельные меч и щит, жёстко к костям; съёмка кадров
import bpy,sys,math,json,os
from mathutils import Matrix,Vector
a=sys.argv[sys.argv.index('--')+1:];src,shield,sword,out,cfgp=a[:5];cfg=json.load(open(cfgp))
bpy.ops.wm.read_factory_settings(use_empty=True)
def imp(p):
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=p);return [o for o in bpy.data.objects if o not in before]
new=imp(src)
for o in list(new):
    if o.type=='MESH' and o.name.startswith('Icosphere'):bpy.data.objects.remove(o)
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];body=[o for o in bpy.data.objects if o.type=='MESH'][0]
def prop(p,name):
    o=[x for x in imp(p) if x.type=='MESH'][0];o.name=name
    for x in list(bpy.data.objects):
        if x.name.startswith('Icosphere'):bpy.data.objects.remove(x)
    o.parent=None;bpy.context.view_layer.update()
    bb=[o.matrix_world@Vector(c) for c in o.bound_box];mn=Vector((min(v[i] for v in bb) for i in range(3)));mx=Vector((max(v[i] for v in bb) for i in range(3)))
    return o,mn,mx
def attach(o,mn,mx,c):
    piv=Vector((mn[i]+(mx[i]-mn[i])*c['pivot'][i] for i in range(3)))
    R=Matrix(c['rot']).to_4x4()
    if 'spin' in c:R=Matrix.Rotation(math.radians(c['spin'][1]),4,c['spin'][0])@R
    s=c['size']/(mx.z-mn.z)
    b=arm.data.bones['mixamorig:'+c['bone']];h=arm.matrix_world@b.head_local;t=arm.matrix_world@b.tail_local
    pos=h+(t-h)*c['along']+Vector(c['off'])
    W=Matrix.Translation(pos)@R@Matrix.Scale(s,4)@Matrix.Translation(-piv)@o.matrix_world.copy()
    arm.data.pose_position='REST';bpy.context.view_layer.update()
    o.parent=arm;o.parent_type='BONE';o.parent_bone=b.name;bpy.context.view_layer.update();o.matrix_world=W;bpy.context.view_layer.update()
    arm.data.pose_position='POSE'
if shield!='-':attach(*prop(shield,'shield'),cfg['shield'])
if sword!='-':attach(*prop(sword,'sword'),cfg['sword'])
for m in bpy.data.materials:
    if m.use_nodes:
        for n in m.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED':
                for k,v in(('Metallic',0.0),('Roughness',.5)):
                    i=n.inputs[k]
                    for l in list(i.links):m.node_tree.links.remove(l)
                    i.default_value=v
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=int(cfg.get('samples',20));s.cycles.use_denoising=True;s.render.film_transparent=True;s.view_settings.view_transform='Standard'
try:s.view_settings.look='Medium High Contrast'
except Exception:pass
s.view_settings.exposure=cfg.get('exposure',0)
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.58,.66,1);w.node_tree.nodes['Background'].inputs[1].default_value=cfg.get('amb',.3)
H=cfg.get('H',1.85);cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);s.collection.objects.link(cam);s.camera=cam;cd.type='ORTHO';cd.ortho_scale=H*cfg.get('zoom',2.0)
suns=[]
def sun(e_,a_,en,col):
    d=bpy.data.lights.new('s','SUN');d.energy=en;d.color=col;d.angle=.25;o=bpy.data.objects.new('s',d);s.collection.objects.link(o);suns.append((o,e_,a_))
sun(52,-38,cfg.get('key',5.5),(1,.95,.86));sun(30,60,1.1,(.62,.74,1));sun(40,180,1.3,(.8,.85,1))
def view(AZ,EL):
    az=math.radians(AZ);el=math.radians(EL);tgt=Vector((0,0,H*.5));D=H*6
    cam.location=tgt+Vector((math.sin(az)*math.cos(el)*D,-math.cos(az)*math.cos(el)*D,math.sin(el)*D));cam.rotation_euler=(tgt-cam.location).to_track_quat('-Z','Y').to_euler()
    for o,e_,a_ in suns:
        aa=az+math.radians(a_);ee=math.radians(e_);o.rotation_euler=Vector((math.sin(aa)*math.cos(ee),-math.cos(aa)*math.cos(ee),math.sin(ee))).to_track_quat('Z','Y').to_euler()
s.render.resolution_x=s.render.resolution_y=int(cfg.get('res',300))
act=bpy.data.actions[0] if bpy.data.actions else None;f0,f1=act.frame_range if act else (0,0);print('RANGE',f0,f1)
for sh in cfg['shots']:
    if sh.get('rest'):arm.data.pose_position='REST'
    else:
        arm.data.pose_position='POSE';f=f0+(f1-f0)*sh['t'];s.frame_set(int(f),subframe=f-int(f))
    view(sh['az'],sh.get('el',33.4));s.render.filepath=out+sh['name'];bpy.ops.render.render(write_still=True)
if cfg.get('save'):bpy.ops.wm.save_as_mainfile(filepath=cfg['save'])
print('OK')
