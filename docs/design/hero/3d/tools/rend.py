# рендер модели: красивые виды и восемь сторон «как в игре»
import bpy,sys,math,mathutils
a=sys.argv[sys.argv.index('--')+1:]
src,out=a[0],a[1];mode=a[2] if len(a)>2 else 'all'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
ms=[o for o in bpy.data.objects if o.type=='MESH']
import os,bmesh
F0=float(os.environ.get('F0','0'))
if os.environ.get('MATTE','1')=='1':
    for m in bpy.data.materials:
        if not m.use_nodes:continue
        for n in m.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED':
                for k,v in(('Metallic',0.0),('Roughness',float(os.environ.get('RGH','.62')))):
                    i=n.inputs[k]
                    for l in list(i.links):m.node_tree.links.remove(l)
                    i.default_value=v
                for k in('Normal',):
                    if os.environ.get('NONRM')=='1':
                        for l in list(n.inputs[k].links):m.node_tree.links.remove(l)
if os.environ.get('PARTS')=='1':
    for o in ms:
        bm=bmesh.new();bm.from_mesh(o.data);seen=set();parts=[]
        for v in bm.verts:
            if v.index in seen:continue
            st=[v];seen.add(v.index);c=0
            while st:
                x=st.pop();c+=1
                for e in x.link_edges:
                    y=e.other_vert(x)
                    if y.index not in seen:seen.add(y.index);st.append(y)
            parts.append(c)
        parts.sort(reverse=True);print('PARTS',len(parts),parts[:8]);bm.free()
mn=mathutils.Vector((1e9,)*3);mx=mathutils.Vector((-1e9,)*3)
for o in ms:
    for c in o.bound_box:
        w=o.matrix_world@mathutils.Vector(c)
        for i in range(3):mn[i]=min(mn[i],w[i]);mx[i]=max(mx[i],w[i])
H=mx.z-mn.z;cx=(mn.x+mx.x)/2;cy=(mn.y+mx.y)/2
print('BBOX',[round(v,3) for v in mn],[round(v,3) for v in mx],sum(len(o.data.polygons) for o in ms))
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=int(a[3]) if len(a)>3 else 24;s.cycles.use_denoising=True
s.render.film_transparent=True;s.view_settings.view_transform='Standard'
try:s.view_settings.look='Medium High Contrast'
except Exception as e:print('LOOK',e)
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.58,.66,1);w.node_tree.nodes['Background'].inputs[1].default_value=float(__import__('os').environ.get('AMB','.6'))
sun=None
def _sun(rx,rz,e,col=(1,1,1)):
    d=bpy.data.lights.new('s','SUN');d.energy=e;d.color=col;d.angle=.2;o=bpy.data.objects.new('s',d);s.collection.objects.link(o);o.rotation_euler=(math.radians(rx),0,math.radians(rz))
SUNS=[]
def sun2(el,az,e,col):
    d=bpy.data.lights.new('s','SUN');d.energy=e;d.color=col;d.angle=.25;o=bpy.data.objects.new('s',d);s.collection.objects.link(o);SUNS.append((o,el,az))
sun2(52,-38,float(os.environ.get('KEY','3.4')),(1,.95,.86));sun2(30,60,1.1,(.62,.74,1));sun2(40,180,1.3,(.8,.85,1))
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);s.collection.objects.link(cam);s.camera=cam
def shot(az,el,name,res,ortho=None,pad=1.25):
    az=math.radians(az+F0);el=math.radians(el);D=H*4
    tgt=mathutils.Vector((cx,cy,mn.z+H*.5))
    cam.location=tgt+mathutils.Vector((math.sin(az)*math.cos(el)*D,-math.cos(az)*math.cos(el)*D,math.sin(el)*D))
    cam.rotation_euler=(tgt-cam.location).to_track_quat('-Z','Y').to_euler()
    for o,e_,a_ in SUNS:
        aa=az+math.radians(a_);ee=math.radians(e_)
        v=mathutils.Vector((math.sin(aa)*math.cos(ee),-math.cos(aa)*math.cos(ee),math.sin(ee)))
        o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    cd.type='ORTHO';cd.ortho_scale=(ortho or H*pad)
    s.render.resolution_x=res[0];s.render.resolution_y=res[1];s.render.filepath=out+name;bpy.ops.render.render(write_still=True)
if mode in('all','beauty'):
    for n,az in(('v_front',0),('v_fl',-35),('v_fr',35),('v_side',-90),('v_back',180),('v_br',145)):shot(az,12,n,(520,640),pad=1.3)
if mode in('all','game'):
    for i in range(8):shot(i*45,33.4,'g%d'%i,(384,384),pad=1.6)
if mode=='g0':shot(0,33.4,'t0',(384,384),pad=1.6)
