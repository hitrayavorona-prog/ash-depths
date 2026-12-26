import bpy,sys,bmesh,collections
p=sys.argv[sys.argv.index('--')+1]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=p)
o=[x for x in bpy.data.objects if x.type=='MESH' and not x.name.startswith('Ico')][0]
print('VERTS',len(o.data.vertices),'POLYS',len(o.data.polygons),'MW',[round(v,2) for v in o.matrix_world.to_translation()],[round(v,2) for v in o.matrix_world.to_scale()])
bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bm.verts.ensure_lookup_table()
dl=bm.verts.layers.deform.verify();gn=[g.name for g in o.vertex_groups]
seen=set();comps=[]
for v in bm.verts:
    if v.index in seen:continue
    st=[v];seen.add(v.index);c=[]
    while st:
        a=st.pop();c.append(a)
        for e in a.link_edges:
            b=e.other_vert(a)
            if b.index not in seen:seen.add(b.index);st.append(b)
    comps.append(c)
comps.sort(key=len,reverse=True);print('COMPS',len(comps))
for c in comps[:14]:
    xs=[v.co.x for v in c];ys=[v.co.y for v in c];zs=[v.co.z for v in c]
    w=collections.Counter()
    for v in c:
        for g,x in v[dl].items():w[gn[g]]+=x
    top=[(k.replace('mixamorig:',''),round(x/len(c),2)) for k,x in w.most_common(4)]
    print(len(c),'x[%.2f %.2f] y[%.2f %.2f] z[%.2f %.2f]'%(min(xs),max(xs),min(ys),max(ys),min(zs),max(zs)),top)
