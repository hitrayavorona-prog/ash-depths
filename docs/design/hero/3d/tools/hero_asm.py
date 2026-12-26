# Герой с системой хвата: проверка пересечений по всем движениям и крупные планы.
import bpy,sys,math,json
sys.path.insert(0,'TOOLS');import grip
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];CFG=json.load(open(a[0]));OUT=a[1]
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
RARM=None
if CFG.get('rarm_from'):
    RARM=grip.read_pose(CFG['rarm_from'][0],CFG['rarm_from'][1],['RightShoulder','RightArm','RightForeArm','RightHand']);print('POSE sword_ready',json.dumps(RARM))
new=grip.clean_import(CFG['glb']);arm=[o for o in new if o.type=='ARMATURE'][0];me=[o for o in new if o.type=='MESH'][0]
act=arm.animation_data.action;f0,f1=act.frame_range;ctx=grip.setup_hero(arm,me,CFG.get('sword'),CFG.get('shield'));ctx['act']=act;ctx['rarm']=RARM;ctx['rarm_w']=CFG.get('rarm_w',1.0)
for k,v in CFG.get('state_over',{}).items():grip.SHIELD_STATES[k].update(v)
STATE=CFG.get('state');STATE2=CFG.get('state2');WC=CFG.get('wcurve')
def wof(f):
    if not WC:return CFG.get('weight',1.0)
    t=(f-f0)/(f1-f0)
    for (ta,wa),(tb,wb) in zip(WC,WC[1:]):
        if ta<=t<=tb:
            x=(t-ta)/(tb-ta) if tb>ta else 0;x=x*x*(3-2*x);return wa+(wb-wa)*x
    return WC[-1][1]
NP=24;PF=[f0+(f1-f0)*i/(NP-1) for i in range(NP)];PR=[0]*NP;PL=[0]*NP
ctx['max_flex']=CFG.get('max_flex',95);KW=dict(rarm=RARM,rarm_w=CFG.get('rarm_w',1.0))
def one(f,st):grip.set_frame(ctx,f);grip.apply_frame(ctx,st,1.0,**KW)
rnd=lambda S_:{k:(tuple(round(x,2) for x in v) if isinstance(v,tuple) else v) for k,v in S_.items() if k!='away'}
if STATE and CFG.get('fit',True):
    STATE=grip.fit_state(ctx,STATE,[f for f in PF if wof(f)>.999],one);print('FIT',CFG['name'],rnd(STATE))
if STATE2:
    ctx['dbg']=CFG.get('dbg')
    STATE2=grip.fit_state(ctx,STATE2,[f for f in PF if wof(f)<.001],one);print('FIT2',CFG['name'],rnd(STATE2));ctx['dbg']=None
def pushes(f):
    x=(f-f0)/(f1-f0)*(NP-1);i=max(0,min(NP-2,int(x)));u=x-i;return PR[i]+(PR[i+1]-PR[i])*u,PL[i]+(PL[i+1]-PL[i])*u
def applyf(f,pr=None,pl=None):
    a,b=pushes(f);grip.set_frame(ctx,f);grip.apply_frame(ctx,STATE,wof(f),push_r=a if pr is None else pr,push_l=b if pl is None else pl,state2=STATE2,**KW)
if CFG.get('push',True):
    PR,PL=grip.fit_push(ctx,PF,applyf);print('PUSH',CFG['name'],'меч',[round(x) for x in PR],'щит',[round(x) for x in PL])
def setf(t):
    applyf(f0+(f1-f0)*t)
if CFG.get('check'):
    n=CFG['check'];bad={};mx={};ctx['detail']={}
    for i in range(n):
        setf(i/(n-1));r=grip.overlaps(ctx)
        for k,v in r.items():
            if v>0:bad[k]=bad.get(k,0)+1;mx[k]=max(mx.get(k,0),v)
    print('CHECK',CFG['name'],'кадров',n,'|'.join('%s: %d кадр., до %d'%(k,bad[k],mx[k]) for k in bad) or 'пересечений нет',ctx['detail'])
if CFG.get('bake'):
    recs=[]
    for fr in range(int(round(f0)),int(round(f1))+1):
        applyf(fr);recs.append((fr,[(pb.location.copy(),pb.rotation_quaternion.copy()) for pb in arm.pose.bones]))
    new_act=bpy.data.actions.new(CFG['bake']);arm.animation_data.action=new_act;prev=None
    for fr,vals in recs:
        for i,(pb,(l,q)) in enumerate(zip(arm.pose.bones,vals)):
            if prev and prev[i].dot(q)<0:q=-q
            vals[i]=(l,q);pb.rotation_quaternion=q;pb.keyframe_insert('rotation_quaternion',frame=fr)
            if pb.name.endswith('Hips'):pb.location=l;pb.keyframe_insert('location',frame=fr)
        prev=[q for l,q in vals]
    ctx['act']=new_act;bpy.data.actions.remove(act);S.frame_start=int(round(f0));S.frame_end=int(round(f1));f0,f1=float(S.frame_start),float(S.frame_end)
    def applyf(f,pr=None,pl=None):S.frame_set(int(f),subframe=f-int(f))
    S.frame_set(S.frame_start)
    bpy.ops.export_scene.gltf(filepath=CFG['out_glb'],export_format='GLB',export_animations=True,export_animation_mode='ACTIVE_ACTIONS',export_force_sampling=True,export_frame_range=True)
    print('BAKED',CFG['bake'],len(recs),'кадров')
if CFG.get('shots'):
    for m in bpy.data.materials:
        if m.use_nodes:
            for n in m.node_tree.nodes:
                if n.type=='BSDF_PRINCIPLED':
                    i=n.inputs['Metallic']
                    for l in list(i.links):m.node_tree.links.remove(l)
                    i.default_value=0
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[1].default_value=.9
    S.render.engine='CYCLES';S.cycles.samples=CFG.get('samples',14);S.cycles.use_denoising=True;S.view_settings.view_transform='Standard';S.view_settings.exposure=.8
    cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.type='ORTHO'
    d=bpy.data.lights.new('s','SUN');d.energy=3.5;L=bpy.data.objects.new('s',d);S.collection.objects.link(L)
    for sh in CFG['shots']:
        setf(sh['t']);tg=sh.get('at','body')
        if tg=='rhand':pb=arm.pose.bones[grip.PRE+'RightHand'];c=arm.matrix_world@((pb.head+pb.tail)/2)
        elif tg=='shield':c=ctx['shield'].matrix_world.translation.copy();c=arm.matrix_world@arm.pose.bones[grip.PRE+'LeftHand'].head
        else:c=arm.matrix_world@arm.pose.bones[grip.PRE+'Spine1'].head
        c=c+Vector(sh.get('off',(0,0,0)));v=Vector(sh['dir']).normalized();cam.location=c+v*4;cam.rotation_euler=(c-cam.location).to_track_quat('-Z','Y').to_euler();cd.ortho_scale=sh.get('w',2.2)
        L.rotation_euler=(v+Vector((.3,.2,.5))).to_track_quat('Z','Y').to_euler();S.render.resolution_x,S.render.resolution_y=sh.get('res',[420,420]);S.render.filepath=OUT+sh['name'];bpy.ops.render.render(write_still=True)
