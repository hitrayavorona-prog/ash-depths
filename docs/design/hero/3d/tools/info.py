import bpy,sys
p=sys.argv[sys.argv.index('--')+1]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=p)
for o in bpy.data.objects:
    print('OBJ',o.type,o.name,[round(x,2) for x in o.dimensions])
    if o.type=='ARMATURE':print('BONES',len(o.data.bones),[b.name for b in o.data.bones][:70])
for a in bpy.data.actions:print('ACT',a.name,tuple(a.frame_range))
print('FPS',bpy.context.scene.render.fps)
