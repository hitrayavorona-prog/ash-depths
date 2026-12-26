# единый бесшовный пол средствами Blender: процедурная кладка (шейдер), плоскость или настоящий рельеф
import bpy,math
def make_floor(S,W,D,kind,grates,seedv=0.0):
    relief=kind in('flag','slab');slab=kind in('slab','slabflat')
    if relief:
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=int((W+.4)/.022),y_subdivisions=int((D+.4)/.022),size=1)
    else:bpy.ops.mesh.primitive_plane_add(size=1)
    o=bpy.context.object;o.scale=(W+.4,D+.4,1);o.location=(0,D/2,0);o.name='floor'
    for p in o.data.polygons:p.use_smooth=True
    m=bpy.data.materials.new('floorM');m.use_nodes=True;nt=m.node_tree;ns=nt.nodes;ln=nt.links;o.data.materials.append(m)
    bs=[n for n in ns if n.type=='BSDF_PRINCIPLED'][0];out=[n for n in ns if n.type=='OUTPUT_MATERIAL'][0]
    def S_(n,name):
        for s in n.inputs:
            if s.identifier==name or s.name==name:return s
        raise KeyError(name)
    def put(sock,v):
        if isinstance(v,(int,float)):sock.default_value=v
        elif isinstance(v,tuple):sock.default_value=v
        else:ln.new(v,sock)
    def math_(op,a,b=None,c=None):
        n=ns.new('ShaderNodeMath');n.operation=op;put(n.inputs[0],a)
        if b is not None:put(n.inputs[1],b)
        if c is not None:put(n.inputs[2],c)
        return n.outputs[0]
    def vmath(op,a,b=None,scale=None):
        n=ns.new('ShaderNodeVectorMath');n.operation=op;put(n.inputs[0],a)
        if b is not None:put(n.inputs[1],b)
        if scale is not None:put(S_(n,'Scale'),scale)
        return n.outputs['Value'] if op=='LENGTH' else n.outputs[0]
    def noise(v,scale,detail=2.0,col=False,rough=.5):
        n=ns.new('ShaderNodeTexNoise');n.noise_dimensions='3D';put(n.inputs['Vector'],v);n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=detail;n.inputs['Roughness'].default_value=rough
        return n.outputs[1] if col else n.outputs[0]
    def vor(v,scale,feat,rand=.9):
        n=ns.new('ShaderNodeTexVoronoi');n.voronoi_dimensions='2D';n.feature=feat;put(n.inputs['Vector'],v);n.inputs['Scale'].default_value=scale;n.inputs['Randomness'].default_value=rand;return n
    def sstep(v,a,b,t0=0.0,t1=1.0):
        n=ns.new('ShaderNodeMapRange');n.interpolation_type='SMOOTHSTEP';put(n.inputs['Value'],v);put(n.inputs['From Min'],a);put(n.inputs['From Max'],b);n.inputs['To Min'].default_value=t0;n.inputs['To Max'].default_value=t1;return n.outputs['Result']
    def mixc(f,a,b):
        n=ns.new('ShaderNodeMix');n.data_type='RGBA';put(S_(n,'Factor_Float'),f);put(S_(n,'A_Color'),a);put(S_(n,'B_Color'),b);return [s for s in n.outputs if s.identifier=='Result_Color'][0]
    g=ns.new('ShaderNodeNewGeometry');P0=g.outputs['Position'];P=vmath('ADD',P0,(seedv*13.7,seedv*7.1,seedv*3.3))
    wob=vmath('SCALE',vmath('SUBTRACT',noise(P,.9,2.0,col=True),(.5,.5,.5)),scale=.22 if not slab else .035);P2=vmath('ADD',P,wob)
    edgeN=noise(P,7.0,3.0)
    if not slab:
        sc=1.46;d=vor(P2,sc,'DISTANCE_TO_EDGE').outputs['Distance'];vc=vor(P2,sc,'F1').outputs['Color']
        sp=ns.new('ShaderNodeSeparateColor');ln.new(vc,sp.inputs[0]);r1=sp.outputs[0];r2=sp.outputs[1]
        gw=math_('MULTIPLY_ADD',edgeN,.018,.009);top=sstep(d,gw,math_('ADD',gw,.06))
    else:
        sx=ns.new('ShaderNodeSeparateXYZ');ln.new(P2,sx.inputs[0]);x=sx.outputs[0];y=sx.outputs[1]
        cy=ns.new('ShaderNodeCombineXYZ');put(cy.inputs[0],math_('MULTIPLY',y,.75));y2=math_('ADD',y,math_('MULTIPLY',math_('SUBTRACT',noise(cy.outputs[0],1.0,0.0),.5),.55))
        rh=.62;row=math_('FLOOR',math_('DIVIDE',y2,rh))
        cx=ns.new('ShaderNodeCombineXYZ');put(cx.inputs[0],math_('MULTIPLY',x,.55));put(cx.inputs[1],math_('MULTIPLY',row,7.31));x2=math_('ADD',x,math_('MULTIPLY',math_('SUBTRACT',noise(cx.outputs[0],1.0,0.0),.5),1.3))
        cv=ns.new('ShaderNodeCombineXYZ');put(cv.inputs[0],x2);put(cv.inputs[1],y2)
        b=ns.new('ShaderNodeTexBrick');b.offset=.5;b.offset_frequency=2;ln.new(cv.outputs[0],b.inputs['Vector']);b.inputs['Color1'].default_value=(0,0,0,1);b.inputs['Color2'].default_value=(1,1,1,1);b.inputs['Mortar'].default_value=(.5,.5,.5,1)
        b.inputs['Scale'].default_value=1;b.inputs['Mortar Size'].default_value=.04;b.inputs['Mortar Smooth'].default_value=1.0;b.inputs['Bias'].default_value=0;b.inputs['Brick Width'].default_value=1.05;b.inputs['Row Height'].default_value=rh
        sp=ns.new('ShaderNodeSeparateColor');ln.new(b.outputs['Color'],sp.inputs[0])
        inv=math_('SUBTRACT',1.0,b.outputs['Fac']);lo=math_('MULTIPLY_ADD',edgeN,.5,.15);top=sstep(inv,lo,math_('ADD',lo,.45))
        r1raw=sp.outputs[0];r1=math_('FRACT',math_('MULTIPLY',r1raw,5.37));r2=math_('FRACT',math_('MULTIPLY',r1raw,11.13))
    hst=math_('MULTIPLY_ADD',r2,.018,.02)
    surf=math_('ADD',math_('MULTIPLY',math_('SUBTRACT',noise(P,5.0,5.0),.5),.013),math_('MULTIPLY',math_('SUBTRACT',noise(P,1.3,2.0),.5),.016))
    kw=vmath('ADD',P,vmath('SCALE',vmath('SUBTRACT',noise(P,2.2,3.0,col=True),(.5,.5,.5)),scale=.55))
    kd=vor(kw,.62,'DISTANCE_TO_EDGE',1.0).outputs['Distance'];cm=sstep(kd,0.0,.02,1.0,0.0);gate=sstep(noise(P,.45,1.0),.5,.58)
    crack=math_('MULTIPLY',math_('MULTIPLY',cm,gate),top)
    H=math_('SUBTRACT',math_('MULTIPLY',top,math_('ADD',hst,surf)),math_('MULTIPLY',crack,.016))
    ramp=ns.new('ShaderNodeValToRGB');ln.new(r1,ramp.inputs[0]);el=ramp.color_ramp.elements
    pal=[(0,(.068,.074,.084)),(.28,(.096,.103,.114)),(.5,(.122,.128,.137)),(.7,(.15,.153,.158)),(.86,(.138,.13,.12)),(1,(.098,.11,.104))]
    el[0].position=pal[0][0];el[0].color=(*pal[0][1],1);el[1].position=pal[1][0];el[1].color=(*pal[1][1],1)
    for p,c in pal[2:]:
        e=el.new(p);e.color=(*c,1)
    mott=math_('MULTIPLY_ADD',noise(P,9.0,4.0),.5,.75);stainm=sstep(noise(vmath('ADD',P,(31,17,5)),.7,3.0),.52,.72);stain=math_('SUBTRACT',1.0,math_('MULTIPLY',stainm,.32))
    band=math_('MULTIPLY',math_('MULTIPLY',top,math_('SUBTRACT',1.0,top)),4.0);k=math_('MULTIPLY',math_('MULTIPLY',mott,stain),math_('MULTIPLY_ADD',band,.3,1.0))
    col=vmath('SCALE',ramp.outputs[0],scale=k)
    sc1=sstep(noise(vmath('MULTIPLY',P,(34.0,4.0,1.0)),1.0,2.0),.62,.78);sc2=sstep(noise(vmath('MULTIPLY',vmath('ADD',P,(9,3,0)),(5.0,30.0,1.0)),1.0,2.0),.66,.8)
    wear=math_('MULTIPLY',sstep(noise(vmath('ADD',P,(3,8,1)),2.4,3.0),.5,.68),top)
    lift=math_('ADD',1.0,math_('ADD',math_('MULTIPLY',math_('MAXIMUM',sc1,sc2),.16),math_('MULTIPLY',wear,.12)));col=vmath('SCALE',col,scale=lift)
    dirtm=math_('MINIMUM',1.0,math_('ADD',math_('MULTIPLY',sstep(noise(vmath('ADD',P,(17,2,6)),1.5,4.0,rough=.65),.5,.74),.55),math_('MULTIPLY',sstep(top,1.0,.55),.35)))
    col=mixc(dirtm,col,(.052,.045,.036,1))
    spk=vor(P,23.0,'F1',1.0).outputs['Distance'];spm=math_('MULTIPLY',sstep(spk,.16,.06),sstep(noise(vmath('ADD',P,(1,1,7)),3.0,2.0),.5,.62));col=mixc(math_('MULTIPLY',spm,.45),col,(.03,.03,.032,1))
    mossm=math_('MULTIPLY',sstep(noise(vmath('ADD',P,(5,41,9)),1.1,2.0),.58,.72),sstep(top,.75,.15))
    grout=mixc(mossm,(.04,.043,.048,1),(.055,.07,.045,1));col=mixc(sstep(top,0.0,.3),grout,col);col=mixc(math_('MULTIPLY',crack,.9),col,(.018,.02,.026,1))
    rough=math_('SUBTRACT',.8,math_('MULTIPLY',stainm,.3))
    for gx,gy in grates:
        dist=vmath('LENGTH',vmath('SUBTRACT',P0,(gx,gy,0)));mk=sstep(dist,.40,.45,1.0,0.0);H=math_('SUBTRACT',math_('MULTIPLY',H,math_('SUBTRACT',1.0,mk)),math_('MULTIPLY',mk,.12));col=mixc(mk,col,(.004,.004,.005,1))
    ln.new(col,bs.inputs['Base Color']);ln.new(rough,bs.inputs['Roughness']);bs.inputs['Metallic'].default_value=0
    if relief:
        dn=ns.new('ShaderNodeDisplacement');ln.new(H,dn.inputs['Height']);dn.inputs['Midlevel'].default_value=0;dn.inputs['Scale'].default_value=1;ln.new(dn.outputs[0],out.inputs['Displacement'])
        try:m.displacement_method='BOTH'
        except Exception:m.cycles.displacement_method='BOTH'
    else:
        bn=ns.new('ShaderNodeBump');bn.inputs['Strength'].default_value=1.0;bn.inputs['Distance'].default_value=1.0;ln.new(H,bn.inputs['Height']);ln.new(bn.outputs[0],bs.inputs['Normal'])
    # решётки — отдельные предметы: каменное кольцо и железные прутья
    ms=bpy.data.materials.new('rimM');ms.use_nodes=True;b2=[n for n in ms.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0];b2.inputs['Base Color'].default_value=(.13,.135,.145,1);b2.inputs['Roughness'].default_value=.8
    mi=bpy.data.materials.new('ironM');mi.use_nodes=True;b3=[n for n in mi.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0];b3.inputs['Base Color'].default_value=(.075,.05,.035,1);b3.inputs['Roughness'].default_value=.55
    z0=.05 if relief else .012
    for gx,gy in grates:
        bpy.ops.mesh.primitive_torus_add(major_radius=.455,minor_radius=.075,major_segments=14,minor_segments=6,location=(gx,gy,z0));t=bpy.context.object;t.scale=(1,1,.55);t.data.materials.append(ms)
        for i in range(-2,3):
            xx=i*.14;L=math.sqrt(.42**2-xx**2);bpy.ops.mesh.primitive_cube_add(size=1,location=(gx+xx,gy,z0-.01));c=bpy.context.object;c.scale=(.045,2*L,.03);c.data.materials.append(mi)
        bpy.ops.mesh.primitive_cube_add(size=1,location=(gx,gy,z0-.015));c=bpy.context.object;c.scale=(.84,.045,.03);c.data.materials.append(mi)
    return o
