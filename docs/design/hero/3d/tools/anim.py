# кадры движения модели со скелетом: под углом игры
import bpy,sys,math,mathutils,os
a=sys.argv[sys.argv.index('--')+1:];src,out=a[0],a[1];N=int(a[2]);AZ=float(a[3]);EL=float(a[4]) if len(a)>4 else 33.4
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
for o in list(bpy.data.objects):
    if o.type=='MESH' and o.name.startswith('Icosphere'):bpy.data.objects.remove(o)
for m in bpy.data.materials:
    if m.use_nodes:
        for n in m.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED':
                for k,v in(('Metallic',0.0),('Roughness',.5)):
                    i=n.inputs[k]
                    for l in list(i.links):m.node_tree.links.remove(l)
                    i.default_value=v
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];ms=[o for o in bpy.data.objects if o.type=='MESH']
act=bpy.data.actions[0];f0,f1=act.frame_range;print('RANGE',f0,f1)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=True;s.render.film_transparent=True;s.view_settings.view_transform='Standard'
try:s.view_settings.look='Medium High Contrast'
except Exception:pass
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.58,.66,1);w.node_tree.nodes['Background'].inputs[1].default_value=.3
H=max(o.dimensions.z for o in ms);
dg=bpy.context.evaluated_depsgraph_get()
az=math.radians(AZ);el=math.radians(EL)
def sun(e_,a_,en,col):
    d=bpy.data.lights.new('s','SUN');d.energy=en;d.color=col;d.angle=.25;o=bpy.data.objects.new('s',d);s.collection.objects.link(o)
    aa=az+math.radians(a_);ee=math.radians(e_);v=mathutils.Vector((math.sin(aa)*math.cos(ee),-math.cos(aa)*math.cos(ee),math.sin(ee)));o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
sun(52,-38,5.5,(1,.95,.86));sun(30,60,1.1,(.62,.74,1));sun(40,180,1.3,(.8,.85,1))
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);s.collection.objects.link(cam);s.camera=cam
hp=arm.matrix_world@arm.pose.bones['mixamorig:Hips'].head
tgt=mathutils.Vector((hp.x,hp.y,H*.5));D=H*5
cam.location=tgt+mathutils.Vector((math.sin(az)*math.cos(el)*D,-math.cos(az)*math.cos(el)*D,math.sin(el)*D))
cam.rotation_euler=(tgt-cam.location).to_track_quat('-Z','Y').to_euler();cd.type='ORTHO';cd.ortho_scale=H*1.9
s.render.resolution_x=s.render.resolution_y=int(os.environ.get('RES','300'))
for i in range(N):
    f=f0+(f1-f0)*i/(N-1) if N>1 else f0
    s.frame_set(int(f),subframe=f-int(f));s.render.filepath=out+'f%02d'%i;bpy.ops.render.render(write_still=True)
print('OK')
