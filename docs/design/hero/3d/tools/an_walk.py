import bpy,sys,math
from mathutils import Vector
p=sys.argv[sys.argv.index('--')+1:]
for f in p:
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=f);arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];act=arm.animation_data.action;f0,f1=act.frame_range;P='mixamorig:'
    bb=[o for o in bpy.data.objects if o.type=='MESH' and o.parent==arm and len(o.data.vertices)>2000]
    S.frame_set(int(f0));bpy.context.view_layer.update()
    hs=[(o.matrix_world@Vector(c)).z for o in bb for c in o.bound_box];rows=[];prev=None
    for fr in range(int(f0),int(f1)+1):
        S.frame_set(fr);h=arm.matrix_world@arm.pose.bones[P+'Hips'].head;L=arm.matrix_world@arm.pose.bones[P+'LeftToeBase'].head;R=arm.matrix_world@arm.pose.bones[P+'RightToeBase'].head
        cur=(L-h,R-h,L.z,R.z)
        if prev:
            i=0 if cur[2]<cur[3] else 1;d=(cur[i]-prev[i]);rows.append((d.x*24,d.y*24))
        prev=cur
    sp=[math.hypot(*r) for r in rows];sp.sort();n=len(sp)
    print('WALK',f.split('/')[-1],'frames',int(f1-f0),'height %.2f..%.2f'%(min(hs),max(hs)),'planted-foot speed median %.2f p75 %.2f'%(sp[n//2],sp[3*n//4]))
