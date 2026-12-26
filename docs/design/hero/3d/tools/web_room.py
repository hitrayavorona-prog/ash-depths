# Комната пробы для браузера: 9×11 клеток (как в игре), пол запечён в одну картинку, стены и колонны — детали Meshy.
import bpy,sys,math,json
from mathutils import Matrix,Vector
a=sys.argv[sys.argv.index('--')+1:];R,OUT=a[:2];STEP=a[2] if len(a)>2 else 'all'
sys.path.insert(0,'SCRATCH/bl');import floorgen
W,D=9,11;PX=170
def reset():bpy.ops.wm.read_factory_settings(use_empty=True);return bpy.context.scene
if STEP in('all','floor'):
    S=reset();floorgen.make_floor(S,W,D,'flag',[[0.5,8.2],[-2.6,2.2]],0.0)
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.0
    S.render.engine='CYCLES';S.cycles.samples=24;S.cycles.use_denoising=True;S.view_settings.view_transform='Standard';S.view_settings.exposure=0
    try:S.view_settings.look='None'
    except Exception:pass
    cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.type='ORTHO';cd.ortho_scale=D;cam.location=(0,D/2,30);cam.rotation_euler=(0,0,0)
    S.render.resolution_x=W*PX;S.render.resolution_y=D*PX;S.render.filepath=OUT+'floor.png';S.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True);print('FLOOR baked')
if STEP in('all','normal'):
    # рельеф пола — картой нормалей: в браузере плиты и швы отвечают на свет жаровен, как в рендерах Blender
    S=reset();floorgen.make_floor(S,W,D,'flag',[[0.5,8.2],[-2.6,2.2]],0.0)
    m=bpy.data.materials.new('nrm');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();g=nt.nodes.new('ShaderNodeNewGeometry');ma=nt.nodes.new('ShaderNodeVectorMath');ma.operation='MULTIPLY_ADD';ma.inputs[1].default_value=(.5,.5,.5);ma.inputs[2].default_value=(.5,.5,.5)
    e=nt.nodes.new('ShaderNodeEmission');o=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(g.outputs['Normal'],ma.inputs[0]);nt.links.new(ma.outputs[0],e.inputs['Color']);nt.links.new(e.outputs[0],o.inputs['Surface'])
    for ob in S.objects:
        if ob.type=='MESH':
            ob.data.materials.clear();ob.data.materials.append(m)
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[1].default_value=0.0
    S.render.engine='CYCLES';S.cycles.samples=16;S.cycles.use_denoising=False;S.view_settings.view_transform='Raw';S.view_settings.exposure=0;S.display_settings.display_device='sRGB'
    cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.type='ORTHO';cd.ortho_scale=D;cam.location=(0,D/2,30);cam.rotation_euler=(0,0,0)
    S.render.resolution_x=W*PX;S.render.resolution_y=D*PX;S.render.filepath=OUT+'floor_n.png';S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGB';bpy.ops.render.render(write_still=True);print('NORMAL baked')
if STEP in('all','room'):
    S=reset()
    def imp(p):
        b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=p);n=[o for o in bpy.data.objects if o not in b]
        for o in list(n):
            if o.type=='MESH' and o.name.startswith('Icosphere'):n.remove(o);bpy.data.objects.remove(o)
        return n
    def bbox(o):
        bb=[Vector(c) for c in o.bound_box];return Vector((min(v[i] for v in bb) for i in range(3))),Vector((max(v[i] for v in bb) for i in range(3)))
    def base(name):
        o=[x for x in imp(R+name+'.glb') if x.type=='MESH'][0];o.parent=None;o.matrix_world=Matrix.Identity(4);return o
    placed=[]
    def put(src,x,y,size,rot=0,z=0,name=None):
        o=src.copy();S.collection.objects.link(o);mn,mx=bbox(src);d=mx-mn
        s=Vector((size[0]/d.x if size[0] else 1,size[1]/d.y if size[1] else 1,size[2]/d.z if size[2] else 1));u=[v for v,k in zip(s,size) if k]
        for i in range(3):
            if not size[i]:s[i]=sum(u)/len(u)
        c=Vector(((mn.x+mx.x)/2,(mn.y+mx.y)/2,mn.z))
        o.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Diagonal((s.x,s.y,s.z,1))@Matrix.Translation(-c);o.name=name or src.name+'_i';placed.append(o);return o
    wl=base('wall');ar=base('arch');co=base('column');br=base('brazier');du=base('dummy');srcs=[wl,ar,co,br,du]
    WH=2.8;TH=0.7;sw=(W-4)/2
    put(ar,0,D+TH/2,(4,TH,WH),name='arch');put(wl,-2-sw/2,D+TH/2,(sw,TH,WH),name='wallN1');put(wl,2+sw/2,D+TH/2,(sw,TH,WH),rot=180,name='wallN2')
    for i,(yc,L) in enumerate(((2,4),(6,4),(9.5,3))):
        put(wl,-W/2-TH/2,yc,(L,TH,WH),rot=90,name='wallW%d'%i);put(wl,W/2+TH/2,yc,(L,TH,WH),rot=-90,name='wallE%d'%i)
    for i,x in enumerate((-2,2)):put(co,x,5.5,(.86,.86,2.5),name='column%d'%i)
    for i,(x,y) in enumerate(((-W/2+.3,.3),(W/2-.3,.3),(-W/2+.3,D-.3),(W/2-.3,D-.3))):put(br,x,y,(0,0,1.1),name='brazier%d'%i) # жаровни по углам комнаты, на полу
    # пол: плоскость с запечённой картинкой
    me=bpy.data.meshes.new('floor');me.from_pydata([(-W/2,0,0),(W/2,0,0),(W/2,D,0),(-W/2,D,0)],[],[(0,1,2,3)]);uv=me.uv_layers.new(name='UVMap')
    for l,c in zip(me.loops,((0,0),(1,0),(1,1),(0,1))):uv.data[l.index].uv=c
    fo=bpy.data.objects.new('floor',me);S.collection.objects.link(fo);m=bpy.data.materials.new('floor');m.use_nodes=True;nt=m.node_tree;t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(OUT+'floor.png')
    b=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0];nt.links.new(t.outputs['Color'],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.9;me.materials.append(m);placed.append(fo)
    import os
    if os.path.exists(OUT+'floor_n.png'):
        tn=nt.nodes.new('ShaderNodeTexImage');tn.image=bpy.data.images.load(OUT+'floor_n.png');tn.image.colorspace_settings.name='Non-Color';nm=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(tn.outputs['Color'],nm.inputs['Color']);nt.links.new(nm.outputs['Normal'],b.inputs['Normal'])
    for im in bpy.data.images:
        if im.name.startswith('floor'):continue
        if im.size[0]>1024:k=1024/im.size[0];im.scale(int(im.size[0]*k),int(im.size[1]*k))
    for o in bpy.data.objects:o.select_set(o in placed)
    bpy.ops.export_scene.gltf(filepath=OUT+'room.glb',export_format='GLB',use_selection=True,export_animations=False,export_image_format='JPEG',export_jpeg_quality=84)
    for o in bpy.data.objects:o.select_set(False)
    d=put(du,0,0,(0,0,1.95),name='dummy');d.select_set(True)
    bpy.ops.export_scene.gltf(filepath=OUT+'dummy.glb',export_format='GLB',use_selection=True,export_animations=False,export_image_format='JPEG',export_jpeg_quality=84)
    print('ROOM exported')
