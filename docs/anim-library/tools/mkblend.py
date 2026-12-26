# Собирает рабочий файл Blender: модель + все движения как отдельные Actions. Запуск: python -I mkblend.py -- cfg.json
import bpy,sys,json
a=sys.argv[sys.argv.index('--')+1:];C=json.load(open(a[0]))
bpy.ops.wm.read_factory_settings(use_empty=True)
def imp(p):
    b=set(bpy.data.objects);ba=set(bpy.data.actions);bpy.ops.import_scene.gltf(filepath=p);n=[o for o in bpy.data.objects if o not in b]
    for o in list(n):
        if o.type=='MESH' and o.name.startswith('Icosphere'):n.remove(o);bpy.data.objects.remove(o)
    return n,[x for x in bpy.data.actions if x not in ba]
objs,acts=imp(C['model']);arm=[o for o in objs if o.type=='ARMATURE'][0];arm.name=C['name']
assert len(acts)==1;acts[0].name=C['model_action'];acts[0].use_fake_user=True;names=[C['model_action']]
for p,nm in C.get('extra_objects',[]):
    o,_=imp(p)
    for x in o:x.name=nm if x.type=='MESH' else x.name
for p,nm in C['actions']:
    o,ac=imp(p)
    if len(ac)!=1 or not any(x.type=='ARMATURE' for x in o):print('WARN',p,len(ac),[x.type for x in o])
    for x in ac:x.name=nm;x.use_fake_user=True;names.append(nm)
    for x in o:bpy.data.objects.remove(x)
for _ in range(3):bpy.ops.outliner.orphans_purge(do_local_ids=True,do_linked_ids=True,do_recursive=True)
S=bpy.context.scene;S.render.fps=24
arm.animation_data.action=bpy.data.actions[C['model_action']]
try:arm.animation_data.action_slot=arm.animation_data.action.slots[0]
except Exception as e:print('slot',e)
f0,f1=arm.animation_data.action.frame_range;S.frame_start=int(f0);S.frame_end=int(f1)
try:bpy.ops.file.pack_all()
except Exception as e:print('pack',e)
bpy.ops.wm.save_as_mainfile(filepath=C['out'],compress=True)
print('BLEND',C['out'],'действий',len(bpy.data.actions),sorted(x.name for x in bpy.data.actions))
