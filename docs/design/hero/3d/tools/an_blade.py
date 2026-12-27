# Замер: где клинок героя в каждом кадре удара относительно тела противника, стоящего перед героем на заданной дистанции.
# Запуск: python -I an_blade.py -- slash.glb out.json
import bpy,sys,math,json
from mathutils import Vector
from mathutils.geometry import intersect_line_line
a=sys.argv[sys.argv.index('--')+1:];P='mixamorig:'
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
bpy.ops.import_scene.gltf(filepath=a[0]);arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];act=arm.animation_data.action;f0,f1=act.frame_range
# меч — предмет на кости правой кисти с самой длинной осью
cand=[o for o in bpy.data.objects if o.type=='MESH' and o.parent==arm and o.parent_type=='BONE' and 'RightHand' in o.parent_bone]
sw=max(cand,key=lambda o:max(o.dimensions));bb=[Vector(c) for c in sw.bound_box];mn=Vector((min(v[i] for v in bb) for i in range(3)));mx=Vector((max(v[i] for v in bb) for i in range(3)));ax=max(range(3),key=lambda i:mx[i]-mn[i])
c=(mn+mx)/2;e0=c.copy();e1=c.copy();e0[ax]=mn[ax];e1[ax]=mx[ax]
S.frame_set(int(f0));hand=arm.matrix_world@arm.pose.bones[P+'RightHand'].head
if ((sw.matrix_world@e0)-hand).length>((sw.matrix_world@e1)-hand).length:e0,e1=e1,e0   # e0 — у кисти (навершие), e1 — остриё
L=((sw.matrix_world@e1)-(sw.matrix_world@e0)).length
def segdist(p1,q1,p2,q2):
    # наименьшее расстояние между отрезками
    d1=q1-p1;d2=q2-p2;r=p1-p2;A=d1.dot(d1);E=d2.dot(d2);F=d2.dot(r)
    if A<1e-9 and E<1e-9:return (p1-p2).length,p1,p2
    if A<1e-9:s=0;t=max(0,min(1,F/E))
    else:
        C=d1.dot(r)
        if E<1e-9:t=0;s=max(0,min(1,-C/A))
        else:
            B=d1.dot(d2);den=A*E-B*B;s=max(0,min(1,(B*F-C*E)/den)) if den>1e-9 else 0;t=(B*s+F)/E
            if t<0:t=0;s=max(0,min(1,-C/A))
            elif t>1:t=1;s=max(0,min(1,(B-C)/A))
    c1=p1+d1*s;c2=p2+d2*t;return (c1-c2).length,c1,c2
rows=[]
st=0.25;n=int((f1-f0)/st)
for i in range(n+1):
    f=f0+i*st;S.frame_set(int(f),subframe=f-int(f));bpy.context.view_layer.update()
    b=sw.matrix_world@e0;t=sw.matrix_world@e1;g=b+(t-b)*.22   # g — гарда: клинок от неё до острия
    h=arm.matrix_world@arm.pose.bones[P+'Hips'].head
    rows.append({'f':round(f-f0,2),'guard':[round(v,3) for v in g],'tip':[round(v,3) for v in t],'hips':[round(h.x,3),round(h.y,3)]})
out={'frames':int(f1-f0),'sword_len':round(L,3),'sword':sw.name,'rows':rows}
# тело противника: вертикальный столб радиуса R перед героем (−Y) на дистанции d
res={}
for d in (0.6,0.8,1.0,1.2,1.39):
    dm=d/1.12;best=None;inside=[]
    for r in rows:
        g=Vector(r['guard']);t=Vector(r['tip']);dist,c1,c2=segdist(g,t,Vector((0,-dm,0.15)),Vector((0,-dm,1.75)))
        if dist<0.22:inside.append((r['f'],round(c1.z*1.12,2)))
        if best is None or dist<best[0]:best=(round(dist,3),r['f'],round(c1.z*1.12,2))
    res[str(d)]={'min_dist_m':best[0],'at_frame':best[1],'height_game_m':best[2],'inside_frames':[inside[0][0],inside[-1][0]] if inside else None,'inside_heights':[inside[0][1],inside[-1][1]] if inside else None}
out['target']=res
tipf=[(-r['tip'][1]*1.12,r['f']) for r in rows];out['tip_reach_game_m']=[round(max(tipf)[0],2),max(tipf)[1]]
json.dump(out,open(a[1],'w'))
print('BLADE sword',sw.name,'len(model)',round(L,3),'len(game)',round(L*1.12,2),'tip max forward (game m)',out['tip_reach_game_m'])
for k,v in res.items():print('BLADE d=%s'%k,v)
print('BLADE tip path:',' '.join('%g:(%.2f,%.2f,%.2f)'%(r['f'],r['tip'][0]*1.12,-r['tip'][1]*1.12,r['tip'][2]*1.12) for r in rows if r['f']%1==0 and 8<=r['f']<=20))
