import bpy,sys,math
from mathutils import Vector
P='mixamorig:'
for f in sys.argv[sys.argv.index('--')+1:]:
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=f);arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];S.frame_set(int(arm.animation_data.action.frame_range[0]));dg=bpy.context.evaluated_depsgraph_get()
    body=max([o for o in bpy.data.objects if o.type=='MESH' and o.parent==arm and o.parent_type!='BONE'],key=lambda o:len(o.data.vertices));ev=body.evaluated_get(dg);me=ev.to_mesh()
    h=arm.matrix_world@arm.pose.bones[P+'Hips'].head;pts=[ev.matrix_world@v.co for v in me.vertices]
    tor=[p for p in pts if 0.9<p.z<1.5];rad=sorted(math.hypot(p.x-h.x,p.y-h.y) for p in tor);allr=sorted(math.hypot(p.x-h.x,p.y-h.y) for p in pts)
    ls=arm.matrix_world@arm.pose.bones[P+'LeftArm'].head;rs=arm.matrix_world@arm.pose.bones[P+'RightArm'].head
    K=1.12;print('BODY',f.split('/')[-2]+'/'+f.split('/')[-1],'height %.2f'%(max(p.z for p in pts)*K),'shoulders half-width %.2f'%((ls-rs).length/2*K),'torso radius median %.2f p90 %.2f'%(rad[len(rad)//2]*K,rad[int(len(rad)*.9)]*K),'whole body p90 %.2f max %.2f'%(allr[int(len(allr)*.9)]*K,allr[-1]*K),'(game m, scale 1.12)')
