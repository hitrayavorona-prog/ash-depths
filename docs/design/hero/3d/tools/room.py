# комната из деталей Meshy + герой из частей; съёмка камерой игры на экран телефона
import bpy,sys,math,json,random
from mathutils import Matrix,Vector
a=sys.argv[sys.argv.index('--')+1:];R,HERO,SHIELD,SWORD,OUT,CFG=a[:6];cfg=json.load(open(CFG));random.seed(7)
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
    s=Vector((size[0]/d.x if size[0] else 1,size[1]/d.y if size[1] else 1,size[2]/d.z if size[2] else 1))
    u=[v for v,k in zip(s,size) if k]
    for i in range(3):
        if not size[i]:s[i]=sum(u)/len(u)
    c=Vector(((mn.x+mx.x)/2,(mn.y+mx.y)/2,mn.z))
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Diagonal((s.x,s.y,s.z,1))@Matrix.Translation(-c);o.matrix_world=M;return o
W,D=cfg.get('W',10),cfg.get('D',24);T=2.0
fl=base('floor');wl=base('wall');ar=base('arch');co=base('column');br=base('brazier');du=base('dummy')
for i in range(int(W/T)):
    for j in range(int(D/T)):put(fl,-W/2+T/2+i*T,T/2+j*T,(T*1.09,T*1.09,0),rot=random.choice((0,90,180,270)),z=random.uniform(-.02,.02))
WH=2.8;TH=0.7
sw=(W-4)/2;put(ar,0,D+TH/2,(4,TH,WH));put(wl,-2-sw/2,D+TH/2,(sw,TH,WH));put(wl,2+sw/2,D+TH/2,(sw,TH,WH),rot=180)
for k in range(int(D/4)):
    put(wl,-W/2-TH/2,2+k*4,(4,TH,WH),rot=90);put(wl,W/2+TH/2,2+k*4,(4,TH,WH),rot=-90)
for x,y in cfg['columns']:put(co,x,y,(0,0,3.2))
lights=[]
def pl(x,y,z,en,col,rad=.35):
    d=bpy.data.lights.new('p','POINT');d.energy=en;d.color=col;d.shadow_soft_size=rad;o=bpy.data.objects.new('p',d);S.collection.objects.link(o);o.location=(x,y,z);return o
for x,y in cfg['braziers']:
    put(br,x,y,(0,0,1.15));pl(x,y,1.5,cfg.get('fire',900),(1,.48,.16))
dx,dy=cfg['dummy'];put(du,dx,dy,(0,0,1.95),rot=cfg.get('dummy_rot',0))
# герой
new=imp(HERO);arm=[o for o in new if o.type=='ARMATURE'][0]
def prop(p):
    o=[x for x in imp(p) if x.type=='MESH'][0];o.parent=None;bpy.context.view_layer.update()
    bb=[o.matrix_world@Vector(c) for c in o.bound_box];return o,Vector((min(v[i] for v in bb) for i in range(3))),Vector((max(v[i] for v in bb) for i in range(3)))
def attach(o,mn,mx,c):
    piv=Vector((mn[i]+(mx[i]-mn[i])*c['pivot'][i] for i in range(3)));Rm=Matrix(c['rot']).to_4x4()
    if 'spin' in c:Rm=Matrix.Rotation(math.radians(c['spin'][1]),4,c['spin'][0])@Rm
    s=c['size']/(mx.z-mn.z);b=arm.data.bones['mixamorig:'+c['bone']];h=arm.matrix_world@b.head_local;t=arm.matrix_world@b.tail_local
    Wm=Matrix.Translation(h+(t-h)*c['along']+Vector(c['off']))@Rm@Matrix.Scale(s,4)@Matrix.Translation(-piv)@o.matrix_world.copy()
    arm.data.pose_position='REST';bpy.context.view_layer.update();o.parent=arm;o.parent_type='BONE';o.parent_bone=b.name;bpy.context.view_layer.update();o.matrix_world=Wm;bpy.context.view_layer.update();arm.data.pose_position='POSE'
attach(*prop(SHIELD),cfg['shield']);attach(*prop(SWORD),cfg['sword'])
hc=bpy.data.collections.new('heroC');S.collection.children.link(hc)
for o in bpy.data.objects:
    if o.parent==arm or any(m.type=='ARMATURE' and m.object==arm for m in o.modifiers):hc.objects.link(o)
def hl(vec,en,col):
    d=bpy.data.lights.new('h','SUN');d.energy=en;d.color=col;d.angle=.3;o=bpy.data.objects.new('h',d);S.collection.objects.link(o);o.rotation_euler=Vector(vec).to_track_quat('Z','Y').to_euler();o.light_linking.receiver_collection=hc
hl((-.5,-.6,.62),cfg.get('herokey',2.6),(1,.95,.88));hl((.7,.5,.5),cfg.get('herorim',2.0),(.6,.75,1))
hx,hy=cfg['hero'];arm.location=(hx,hy,0);arm.rotation_mode='XYZ';arm.rotation_euler=(0,0,math.radians(cfg.get('hero_rot',0)))
for m in bpy.data.materials:
    if m.use_nodes:
        for n in m.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED':
                for k,v in(('Metallic',0.0),('Roughness',.6)):
                    i=n.inputs[k]
                    for l in list(i.links):m.node_tree.links.remove(l)
                    i.default_value=v
pl(hx,hy-1.6,2.4,cfg.get('torch',260),(1,.78,.55),rad=.6)
d=bpy.data.lights.new('s','SUN');d.energy=cfg.get('moon',.9);d.color=(.6,.72,1);d.angle=.5;o=bpy.data.objects.new('s',d);S.collection.objects.link(o);o.rotation_euler=Vector((-.35,-.55,.76)).to_track_quat('Z','Y').to_euler()
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.25,.3,.45,1);w.node_tree.nodes['Background'].inputs[1].default_value=cfg.get('amb',.12)
S.render.film_transparent=True;S.render.engine='CYCLES';S.cycles.samples=int(cfg.get('samples',48));S.cycles.use_denoising=True;S.view_settings.view_transform='Standard';S.view_settings.exposure=cfg.get('exposure',0)
try:S.view_settings.look='Medium High Contrast'
except Exception:pass
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.type='ORTHO';cd.sensor_fit='HORIZONTAL';cd.ortho_scale=cfg.get('width',11.0);cd.clip_end=400
el=math.radians(33.4);tx,ty=cfg.get('target',[0,hy+2.5]);tgt=Vector((tx,ty,0.8));cam.location=tgt+Vector((0,-math.cos(el)*80,math.sin(el)*80));cam.rotation_euler=(tgt-cam.location).to_track_quat('-Z','Y').to_euler()
S.render.resolution_x,S.render.resolution_y=cfg.get('res',[860,1864])
act=[x for x in bpy.data.actions][0];f0,f1=act.frame_range
for sh in cfg['shots']:
    f=f0+(f1-f0)*sh['t'];S.frame_set(int(f),subframe=f-int(f))
    if 'crop' in sh:
        S.render.use_border=True;S.render.use_crop_to_border=True;S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=sh['crop']
    else:S.render.use_border=False
    S.render.filepath=OUT+sh['name'];bpy.ops.render.render(write_still=True)
print('OK')
