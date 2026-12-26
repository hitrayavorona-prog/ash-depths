import bpy,sys
p=sys.argv[sys.argv.index('--')+1]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=p)
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
print('ARM',[round(v,3) for v in arm.matrix_world.to_scale()],[round(v,2) for v in arm.matrix_world.to_euler()])
for n in ['Hips','Head','LeftArm','LeftForeArm','LeftHand','RightArm','RightForeArm','RightHand','LeftFoot','RightFoot']:
    b=arm.data.bones['mixamorig:'+n];h=arm.matrix_world@b.head_local;t=arm.matrix_world@b.tail_local
    print(n,[round(v,2) for v in h],[round(v,2) for v in t])
print('ALL',[b.name.replace('mixamorig:','') for b in arm.data.bones])
for o in bpy.data.objects:
    if o.type=='MESH':print('MESH',o.name,[round(v,2) for v in o.dimensions],len(o.data.polygons))
for a in bpy.data.actions:print('ACT',a.name,tuple(a.frame_range))
