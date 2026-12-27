# щит по кадрам движения: наклон от вертикали, поворот вокруг вертикали относительно стойки, высота кисти, поворот корпуса. Запуск: python -I an_shield.py -- clip.glb [шаг]
import bpy,sys,math
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];P='mixamorig:';st=float(a[1]) if len(a)>1 else 1
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
bpy.ops.import_scene.gltf(filepath=a[0])
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];act=arm.animation_data.action;f0,f1=act.frame_range
L=[o for o in bpy.data.objects if o.type=='MESH' and o.parent_type=='BONE' and 'Left' in o.parent_bone]
sh=max(L,key=lambda o:max(o.dimensions));print('AS щит:',sh.name,'кость:',sh.parent_bone,'размер',[round(v,2) for v in sh.dimensions],'кадры',f0,f1,'все на левой:',[(o.name,o.parent_bone) for o in L])
AW=arm.matrix_world;W=lambda n:(AW@arm.pose.bones[P+n].matrix)
def fr(f):S.frame_set(int(f),subframe=f-int(f));bpy.context.view_layer.update()
fr(f0);R0=sh.matrix_world.to_quaternion();up=Vector((0,0,1))
def yaw(v):return math.degrees(math.atan2(v.x,-v.y))
sh0=(W('RightArm').translation-W('LeftArm').translation);ty0=yaw(Vector((sh0.y,-sh0.x,0)))
prev=None;rows=[]
f=f0
while f<=f1+1e-6:
    fr(f);Q=sh.matrix_world.to_quaternion()@R0.inverted();u=Q@up;tilt=math.degrees(u.angle(up));fw=Q@Vector((0,-1,0));yw=yaw(fw)
    sv=(W('RightArm').translation-W('LeftArm').translation);ty=((yaw(Vector((sv.y,-sv.x,0)))-ty0+180)%360)-180
    h=W('LeftHand').translation;el=math.degrees((W('LeftArm').translation-W('LeftForeArm').translation).angle(W('LeftHand').translation-W('LeftForeArm').translation))
    sp=0 if prev is None else (lambda a_:min(a_,360-a_))(math.degrees(prev.rotation_difference(sh.matrix_world.to_quaternion()).angle))/st*24
    wr=(lambda a_:min(a_,360-a_))(math.degrees((W('LeftForeArm').to_quaternion().inverted()@W('LeftHand').to_quaternion()).angle))
    rows.append((f,tilt,yw,ty,h.z,el,sp,wr));prev=sh.matrix_world.to_quaternion();f+=st
print('AS кадр | наклон щита | поворот щита | поворот плеч | высота кисти | локоть | скорость щита °/с | кисть к предплечью')
for r in rows:
    if r[0]%1==0:print('AS %5.1f | %5.0f° | %6.0f° | %6.0f° | %.2f | %4.0f° | %5.0f | %4.0f°'%r)
print('AS итог: наклон до %.0f°, поворот %.0f…%.0f°, скорость до %.0f °/с, высота кисти %.2f…%.2f'%(max(r[1] for r in rows),min(r[2] for r in rows),max(r[2] for r in rows),max(r[6] for r in rows),min(r[4] for r in rows),max(r[4] for r in rows)))
