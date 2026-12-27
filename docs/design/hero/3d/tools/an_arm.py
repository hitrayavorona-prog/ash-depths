import bpy,sys,math
from mathutils import Vector
P='mixamorig:';a=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
bpy.ops.import_scene.gltf(filepath=a[0]);arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
print('ARM objects',[(o.name,o.type,o.parent_bone if o.parent_type=='BONE' else '-',[round(d,2) for d in o.dimensions]) for o in bpy.data.objects if o.type=='MESH'])
print('ARM arm scale',tuple(round(s,3) for s in arm.scale),'action',arm.animation_data.action.name,arm.animation_data.action.frame_range[:])
B=lambda n:arm.pose.bones[P+n]
W=lambda n:arm.matrix_world@B(n).head
S.frame_set(0);print('ARM lens upper %.3f fore %.3f hand %.3f'%((W('RightForeArm')-W('RightArm')).length,(W('RightHand')-W('RightForeArm')).length,B('RightHand').length))
sw=max([o for o in bpy.data.objects if o.type=='MESH' and o.parent_type=='BONE' and 'RightHand' in o.parent_bone],key=lambda o:max(o.dimensions))
bb=[Vector(c) for c in sw.bound_box];mn=Vector((min(v[i] for v in bb) for i in range(3)));mx=Vector((max(v[i] for v in bb) for i in range(3)));print('ARM sword local bbox',[round(v,3) for v in mn],[round(v,3) for v in mx],'scale',[round(s,3) for s in sw.matrix_world.to_scale()])
for f in (0,8,10,11,12,12.5,13,13.5,14,14.5,15,16,17,18,20):
    S.frame_set(int(f),subframe=f-int(f));bpy.context.view_layer.update()
    sh=W('RightArm');el=W('RightForeArm');ha=W('RightHand');ls=W('LeftArm');lh=W('LeftHand');hp=W('Hips');sp=W('Spine2');hd=W('Head')
    ang=math.degrees((sh-el).angle(ha-el))
    r=lambda v:'(%.2f,%.2f,%.2f)'%(v.x,-v.y,v.z)
    print('ARM f%-4s hips%s Rsh%s Rhand%s elbow %3.0f° | Lsh%s Lhand%s head%s'%(f,r(hp),r(sh),r(ha),ang,r(ls),r(lh),r(hd)))
