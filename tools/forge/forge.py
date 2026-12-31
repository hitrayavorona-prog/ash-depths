"""Кузница спрайтов, часть 1 (Blender): модель Meshy со скелетом -> «плоть» -> походка с закреплённой стопой -> съёмка кадров с 8 сторон.
Запуск: python forge.py dead.json выход [виды через запятую]. Нужен пакет bpy (pip install bpy). Дальше — pixel.py."""
import bpy, bmesh, json, math, sys, os
import numpy as np
from mathutils import Vector, Matrix, Quaternion
C = json.load(open(sys.argv[1])); HERE = os.path.dirname(os.path.abspath(sys.argv[1])); OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
VIEWS = {k: v for k, v in C['views'].items() if len(sys.argv) < 4 or k in sys.argv[3].split(',')}
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.path.join(HERE, C['model']))
S = bpy.context.scene; arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); body = next(o for o in bpy.data.objects if o.type == 'MESH' and o.vertex_groups)
for o in list(bpy.data.objects):
    if o.type == 'MESH' and o is not body: bpy.data.objects.remove(o)
N = {b.name.split(':')[-1]: b.name for b in arm.data.bones}; R = {k: arm.data.bones[v] for k, v in N.items()}
AW = arm.matrix_world.copy(); head = lambda k: AW @ R[k].head_local; tail = lambda k: AW @ (R[k].children[0].head_local if R[k].children else R[k].tail_local)

# --- 1. Материалы: где ткань, где кожа — по цвету текстуры; цвет кладём в вершины, чтобы пережил перестройку сетки.
me = body.data; img = next(n.image for n in me.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE' and n.image and n.outputs[0].links and n.outputs[0].links[0].to_socket.name == 'Base Color')
W, H = img.size; px = np.empty(W * H * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(H, W, 4)
uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2) % 1
lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', lv)
col = px[(uv[:, 1] * (H - 1)).astype(int), (uv[:, 0] * (W - 1)).astype(int), :3]; vc = np.zeros((len(me.vertices), 3)); cnt = np.zeros(len(me.vertices)); np.add.at(vc, lv, col); np.add.at(cnt, lv, 1); vc /= np.maximum(cnt, 1)[:, None]
lum = vc @ [.3, .59, .11]; cloth = (vc[:, 0] > vc[:, 1] * 1.12) & (lum < .45)
for e in C.get('dark', []):                               # глазницы и пасть: затемняем сами, у моделей Meshy они мелкие и сбоку пропадают
    co = np.array([v.co[:] for v in me.vertices]); lum[np.linalg.norm((co - e['at']) / e['r'], axis=1) < 1] = 0; cloth[np.linalg.norm((co - e['at']) / e['r'], axis=1) < 1] = False
nb = [[] for _ in vc]
for e in me.edges: a, b = e.vertices; nb[a].append(b); nb[b].append(a)
for _ in range(4): cloth = np.array([np.mean([cloth[j] for j in n] + [cloth[i]]) > .5 if n else cloth[i] for i, n in enumerate(nb)])   # убрать крапинки
A = me.attributes.new('tone', 'FLOAT', 'POINT'); A.data.foreach_set('value', lum.astype(np.float32)); A = me.attributes.new('cloth', 'FLOAT', 'POINT'); A.data.foreach_set('value', cloth.astype(np.float32))
print('ткань, доля вершин', round(float(cloth.mean()), 3))

# --- 2. «Плоть»: к костям модели добавляем сужающиеся капсулы и торс чуть тоньше рёбер, сливаем в одну гладкую сетку. Голова остаётся как есть.
F = C.get('flesh')
if F:
    gi = {g.index: g.name.split(':')[-1] for g in body.vertex_groups}; keep = set()
    for v in me.vertices:
        w = max(v.groups, key=lambda g: g.weight, default=None); n = gi.get(w.group) if w else ''
        if cloth[v.index] or n in ('Head', 'HeadTop_End', 'headfront'): keep.add(v.index)
    skin = body.copy(); skin.data = me.copy(); S.collection.objects.link(skin); bm = bmesh.new(); bm.from_mesh(skin.data); bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(v.index in keep for v in f.verts)], context='FACES'); inv = skin.matrix_world.inverted()
    def ball(p, r, sz=None):
        m = Matrix.Translation(inv @ p); m = m @ Matrix.Diagonal(Vector((*(sz or (r, r, r)), 1))); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1, matrix=m)
    for k, (r0, r1) in F['bones'].items():
        a, b = head(k), tail(k); n = max(4, int((b - a).length / (min(r0, r1) * .5)))
        for i in range(n + 1): t = i / n; belly = math.sin(min(1, t * 1.6) * math.pi) * .12; ball(a.lerp(b, t), (r0 + (r1 - r0) * t) * (1 + belly))
    T = F['torso']; spine = [(head(k).z, head(k).y) for k in ('Hips', 'Spine', 'Spine1', 'Spine2', 'Neck')]
    for (z0, x0, y0), (z1, x1, y1) in zip(T, T[1:]):
        for i in range(6): t = i / 6; z = z0 + (z1 - z0) * t; yy = np.interp(z, [p[0] for p in spine], [p[1] for p in spine]) - .012; ball(Vector((0, yy, z)), 1, (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, .04))
    bm.to_mesh(skin.data); bm.free(); skin.modifiers.clear(); skin.vertex_groups.clear()
    m = skin.modifiers.new('v', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = F['voxel']; m.use_smooth_shade = True
    if F['smooth']: m = skin.modifiers.new('s', 'SMOOTH'); m.iterations = F['smooth']; m.factor = .5
    dg = bpy.context.evaluated_depsgraph_get(); nm = bpy.data.meshes.new_from_object(skin.evaluated_get(dg)); skin.modifiers.clear(); skin.data = nm
    # веса и тон — с исходной модели; там, где до кости далеко (между рёбрами, на мышцах), тон темнее
    from mathutils.bvhtree import BVHTree
    bv = BVHTree.FromObject(body, dg) if False else BVHTree.FromPolygons([v.co for v in me.vertices], [p.vertices[:] for p in me.polygons]); polys = me.polygons
    names = [g.name for g in body.vertex_groups]; vg = [skin.vertex_groups.new(name=n) for n in names]; tone = np.zeros(len(nm.vertices), np.float32); wt = [{g.group: g.weight for g in v.groups} for v in me.vertices]
    clothp = [all(cloth[i] for i in p.vertices) for p in polys]
    bs = BVHTree.FromPolygons([v.co for v in me.vertices], [p.vertices[:] for p in polys if not clothp[p.index]]); idx = [p.index for p in polys if not clothp[p.index]]
    acc = [{} for _ in nm.vertices]
    for v in nm.vertices:
        co, _, i, d = bs.find_nearest(v.co); p = polys[idx[i]]; q = [1 / ((me.vertices[j].co - co).length + 1e-4) for j in p.vertices]; s = sum(q)
        for j, w in zip(p.vertices, q):
            tone[v.index] += lum[j] * w / s
            for g, x in wt[j].items(): acc[v.index][g] = acc[v.index].get(g, 0) + x * w / s
        tb, tk, tg = F['tone']; tone[v.index] = tone[v.index] * tk + tb - min(d / .02, 1) * tg
    # сгладить веса, чтобы локти и колени гнулись без складок
    nn = [[] for _ in nm.vertices]
    for e in nm.edges: a, b = e.vertices; nn[a].append(b); nn[b].append(a)
    M = np.zeros((len(acc), len(names)), np.float32)
    for i, a in enumerate(acc):
        for g, x in a.items(): M[i, g] = x
    ed = np.array([e.vertices[:] for e in nm.edges]); deg = np.bincount(ed.ravel(), minlength=len(M))[:, None]
    for it in range(8):
        s = np.zeros_like(M); np.add.at(s, ed[:, 0], M[ed[:, 1]]); np.add.at(s, ed[:, 1], M[ed[:, 0]]); M = .5 * M + .5 * s / np.maximum(deg, 1)
        if it >= F.get('tone_smooth', 8): continue
        t = np.zeros_like(tone); np.add.at(t, ed[:, 0], tone[ed[:, 1]]); np.add.at(t, ed[:, 1], tone[ed[:, 0]]); tone = .7 * tone + .3 * t / np.maximum(deg[:, 0], 1)
    rb = F.get('ribs')
    if rb:                                                 # рёбра рисуем тоном: на такой величине геометрия рёбер не читается
        co = np.array([v.co[:] for v in nm.vertices]); z = co[:, 2] + rb['slant'] * (co[:, 1] - .06); m = (np.abs(co[:, 0]) > .035) & (np.abs(co[:, 0]) < .17) & (z > rb['z'][0]) & (z < rb['z'][1]); tone[m] += (rb['power'] * np.sin(2 * math.pi * z[m] / rb['step'])).astype(np.float32)
    M /= np.maximum(M.sum(1, keepdims=True), 1e-6)
    for g in range(len(names)):
        for i in np.nonzero(M[:, g] > .01)[0]: vg[g].add([int(i)], float(M[i, g]), 'REPLACE')
    for a in list(nm.attributes):
        if a.name in ('tone', 'cloth'): nm.attributes.remove(a)
    nm.attributes.new('tone', 'FLOAT', 'POINT').data.foreach_set('value', tone); CA = nm.attributes.new('cloth', 'FLOAT', 'POINT'); sh = F.get('sash')
    if sh:                                                 # перевязь: чего не хватило в модели, докрашиваем полосой по телу
        co = np.array([v.co[:] for v in nm.vertices]); p, q = np.array(sh['a']), np.array(sh['b']); e = (q - p) / np.linalg.norm(q - p); r = co[:, [0, 2]] - p; al = r @ e; dist = np.abs(r[:, 0] * e[1] - r[:, 1] * e[0]); m = (dist < sh['width']) & (al > -.02) & (al < np.linalg.norm(q - p)) & ((co[:, 1] - .05) * sh['side'] > -.05) & (np.abs(co[:, 0]) < .15)
        CA.data.foreach_set('value', m.astype(np.float32)); tone[m] = sh['tone'] + .07 * np.sin(dist[m] * 160); nm.attributes['tone'].data.foreach_set('value', tone)
        for i in np.nonzero(m)[0]: nm.vertices[i].co += nm.vertices[i].normal * sh['lift']
    md = skin.modifiers.new('a', 'ARMATURE'); md.object = arm
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[f for f in bm.faces if not all(v.index in keep for v in f.verts)], context='FACES'); bm.normal_update()
    lay = bm.verts.layers.float['cloth']
    for v in bm.verts:
        if v[lay] > .5: v.co += v.normal * F.get('cloth_puff', 0)
    hm_ = F.get('hem')
    if hm_:                                                # рваный край ткани: зубцы вырезаем по кругу
        bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.verts[0].co.z < hm_['z'] + hm_['cut'] + .02 and e.verts[0][lay] > .5], cuts=1)
        def low(v): a = (math.atan2(v.co.x, v.co.y) / (2 * math.pi) + .5) * hm_['teeth']; k = int(a); w = abs((a % 1) * 2 - 1); return v[lay] > .5 and v.co.z < hm_['z'] + hm_['cut'] * w * (.5 + .5 * ((k * 7) % 5) / 4)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(low(v) for v in f.verts)], context='FACES')
    bm.to_mesh(me); bm.free()
    print('плоть: вершин', len(nm.vertices))
objs = [body] + ([skin] if F else [])

# --- 3. Походка. Берём один цикл из записи движения, правим осанку, а стопы ведём обратной кинематикой: подушечка стопы на опоре едет назад ровно со скоростью ходьбы.
K = C['walk']; act = arm.animation_data.action; f0, f1 = act.frame_range; B = arm.pose.bones; order = [b.name for b in arm.data.bones]
def sample(t):
    S.frame_set(int(math.floor(t)), subframe=t - math.floor(t)); return {n: B[n].matrix.copy() for n in order}
def feat(P): return np.array([c for k in ('LeftFoot', 'RightFoot', 'LeftHand', 'RightHand', 'Head', 'Hips', 'LeftLeg', 'RightLeg') for c in P[N[k]].translation])
raw = [feat(sample(t)) for t in range(int(f1) + 1)]; best = min(((np.linalg.norm(raw[a] - raw[a + p]) + np.linalg.norm(raw[a + 1] - raw[min(a + p + 1, len(raw) - 1)])), a, p) for p in range(K['period_hint'] - 6, K['period_hint'] + 7) for a in range(0, len(raw) - p - 1))
a0, per = best[1], best[2]; print('цикл с кадра', a0, 'длина', per, 'шов', round(best[0], 4))
M_ = 96                                       # внутренняя частота: столько положений на цикл
def rot(P): return {n: P[n].to_quaternion() for n in order}
seq = []
for i in range(M_):
    t = i / M_ * per; P = sample(a0 + t); q = rot(P); w = max(0, (t - per * .75) / (per * .25)); h = P[N['Hips']].translation.copy(); po = {k: P[N[k]].translation.copy() for k in ('LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase', 'LeftLeg', 'RightLeg')}
    if w > 0 and a0 + t - per >= 0 or w > 0:                                     # шов: последняя четверть цикла плавно переходит в начало
        t2 = a0 + t - per
        if t2 >= 0: P2 = sample(t2); q2 = rot(P2); w = w * w * (3 - 2 * w); q = {n: q[n].slerp(q2[n], w) for n in order}; h = h.lerp(P2[N['Hips']].translation, w); po = {k: po[k].lerp(P2[N[k]].translation, w) for k in po}
    seq.append((q, h, po))
if a0 < per * .25:                                        # начало записи: на четверть цикла назад кадров нет — шов сводим линейной поправкой
    q0, h0, p0 = seq[0]; Pe = sample(a0 + per); qe, he, pe = rot(Pe), Pe[N['Hips']].translation.copy(), {k: Pe[N[k]].translation.copy() for k in p0}
    for i, (q, h, po) in enumerate(seq): w = i / M_; seq[i] = ({n: Quaternion().slerp(q0[n] @ qe[n].inverted(), w) @ q[n] for n in order}, h + (h0 - he) * w, {k: po[k] + (p0[k] - pe[k]) * w for k in po})
arm.animation_data.action = None
rest = {n: arm.data.bones[n].matrix_local.copy() for n in order}; fwd = Vector((0, -1, 0)); X = Vector((1, 0, 0))      # модель смотрит в -Y
unit = (max((arm.matrix_world @ v.co).z for v in body.data.vertices))      # высота модели в прямой стойке, единиц
hm = Vector(np.mean([s[1] for s in seq], axis=0)); leg = (head('LeftUpLeg') - head('LeftLeg')).length + (head('LeftLeg') - head('LeftFoot')).length
def axis(deg): return Quaternion(X, math.radians(deg))     # + наклоняет вперёд
def swing_mean(k): m = [s[0][N[k]] for s in seq]; r = m[0].copy(); acc = Vector((0, 0, 0, 0)); 
means = {}
for n in order:
    v = np.zeros(4); r = np.array(seq[0][0][n])
    for s in seq: q = np.array(s[0][n]); v += q if q @ r >= 0 else -q
    means[n] = Quaternion(v / np.linalg.norm(v))
stoop = K['stoop']; cum = {}
for n in order:
    k = n.split(':')[-1]; p = arm.data.bones[n].parent; cum[n] = (cum[p.name] if p else 0) + stoop.get(k, 0)
    if any(k.startswith(s + t) for s in ('Left', 'Right') for t in ('Arm', 'ForeArm', 'Hand')): cum[n] = -K['arm_hang'] * (1.0 if k.endswith('Arm') and 'Fore' not in k else 1.5)      # руки висят, а не поворачиваются со спиной
SC = {N[k]: v for k, v in C.get('scale', {}).items() if k in N}

# касания: подушечка у пола; по ней — опорный отрезок каждой ноги
foot = {}
for s in ('Left', 'Right'):
    b = np.array([p[2][s + 'ToeBase'] for p in seq]); an = np.array([p[2][s + 'Foot'] for p in seq]); vy = (np.roll(b[:, 1], -1) - np.roll(b[:, 1], 1)) * M_ / 2
    st = (vy > 0) & (b[:, 2] < b[:, 2].min() + .022); 
    runs = []; i = 0; dbl = np.concatenate([st, st]); j = 0
    while j < 2 * M_:
        if dbl[j]:
            k = j
            while k < 2 * M_ and dbl[k]: k += 1
            runs.append((k - j, j)); j = k
        else: j += 1
    ln, s0 = max(runs); ln = min(ln, M_ - 1); foot[s] = dict(ball=b, ank=an, s0=s0 % M_, n=ln); print(s, 'опора с фазы', round(s0 % M_ / M_, 2), 'доля', round(ln / M_, 2), 'ход', round(float(b[(s0 + ln - 1) % M_, 1] - b[s0 % M_, 1]), 3))
pxu = None
def build(pxu):
    """Углы всех костей на M_ положений цикла. pxu — точек на единицу длины."""
    v = K['cycle_px'] / pxu / M_                      # путь за одно положение
    out = []
    for s, F_ in foot.items():
        b, n, s0 = F_['ball'].copy(), F_['n'], F_['s0']; ix = [(s0 + i) % M_ for i in range(n)]; mid = float(b[ix, 1].mean()); lat = float(b[ix, 0].mean()); zf = float(np.median(b[ix, 2])); tgt = b.copy()
        tgt[:, 1] = hm.y + (b[:, 1] - hm.y); L = v * (n - 1); shift = K.get('foot_ahead', 0)
        for i, j in enumerate(ix): tgt[j] = (lat, mid - L / 2 + v * i - shift, zf)
        a, z = tgt[ix[-1]].copy(), tgt[ix[0]].copy(); m = M_ - n; oa, oz = b[ix[-1]], b[ix[0]]; top = 0
        for i in range(1, m + 1):                       # перенос: форма из записи, концы — на новых точках опоры, скорость на концах совпадает
            j = (s0 + n - 1 + i) % M_; t = i / (m + 1); e = t * t * (3 - 2 * t); base = oa + (oz - oa) * t; h1 = t ** 3 - 2 * t * t + t; h2 = t ** 3 - t * t; vv = v * (m + 1)
            y = (2 * t ** 3 - 3 * t * t + 1) * a[1] + h1 * vv + (3 * t * t - 2 * t ** 3) * z[1] + h2 * vv
            tgt[j] = (lat + (b[j, 0] - oa[0] - (oz[0] - oa[0]) * t) * .5, y, zf + max(0, b[j, 2] - zf) * K['foot_lift'])
        F_['tgt'] = tgt
    for i, (q, h, po) in enumerate(seq):
        G = {}; hip = Vector((hm.x + (h.x - hm.x) * K['sway'], h.y, hm.z - K['hip_drop'] + (h.z - hm.z) * K['bob']))
        for n in order:
            k = n.split(':')[-1]; b = arm.data.bones[n]; g = q[n]
            if any(t in k for t in ('Arm', 'Hand')): g = seq[(i + int(K.get('arm_shift', 0) * M_)) % M_][0][n]; g = means[n].slerp(g, K['arm_swing']) if means[n].dot(g) >= 0 else means[n].slerp(-g, K['arm_swing'])
            if k.endswith('Foot') or 'Toe' in k: r = rest[n].to_quaternion(); g = r.slerp(g if r.dot(g) >= 0 else -g, K['foot_pitch'])
            if 'Leg' not in k and 'Foot' not in k and 'Toe' not in k: g = axis(cum[n]) @ g
            if k in ('LeftArm', 'RightArm'): g = Quaternion(Vector((0, 1, 0)), math.radians(K['arm_in'] * (1 if k[0] == 'L' else -1))) @ g
            if b.parent is None: G[n] = Matrix.Translation(hip) @ g.to_matrix().to_4x4(); continue
            loc = (rest[b.parent.name].inverted() @ rest[n]).translation; sp = SC.get(b.parent.name, 1); pos = G[b.parent.name] @ (loc * sp); G[n] = Matrix.Translation(pos) @ g.to_matrix().to_4x4()
        for s in ('Left', 'Right'):
            U, Lg, Ft, Tb = (N[s + k] for k in ('UpLeg', 'Leg', 'Foot', 'ToeBase')); sc = SC.get(Ft, 1); rel = G[Ft].to_quaternion() @ ((rest[Ft].inverted() @ rest[Tb]).translation * sc); an = Vector(foot[s]['tgt'][i]) + Vector((0, 0, (sc - 1) * .03)) - rel
            hp = G[U].translation; l1 = (rest[U].translation - rest[Lg].translation).length; l2 = (rest[Lg].translation - rest[Ft].translation).length; d = an - hp; D = min(d.length, (l1 + l2) * .997); u = d.normalized()
            if d.length > D: an = hp + u * D
            kd = (Vector(po[s + 'Leg']) - (Vector(po[s + 'Foot']) + (hp - an) * 0 + Vector(h)) * .5); pole = Vector((0.12 * (1 if s == 'Left' else -1), -1, 0)); pole = (pole - u * pole.dot(u)).normalized(); ca = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D); kn = hp + u * (l1 * ca) + pole * (l1 * math.sqrt(max(0, 1 - ca * ca)))
            def aim(n, a, b, child):
                r = rest[n].to_quaternion(); d0 = (rest[child].translation - rest[n].translation).normalized(); return Matrix.Translation(a) @ (d0.rotation_difference((b - a).normalized()) @ r).to_matrix().to_4x4()
            G[U] = aim(U, hp, kn, Lg); G[Lg] = aim(Lg, kn, an, Ft); G[Ft] = Matrix.Translation(an) @ G[Ft].to_quaternion().to_matrix().to_4x4(); G[Tb] = Matrix.Translation(an + rel) @ G[Tb].to_quaternion().to_matrix().to_4x4()
            for t in arm.data.bones[Tb].children: G[t.name] = G[Tb] @ (rest[Tb].inverted() @ rest[t.name])
        out.append(G)
    return out
def apply(G):
    for n in order:
        b = B[n]; p = b.parent; L = rest[n] if p is None else rest[p.name].inverted() @ rest[n]; par = Matrix() if p is None else G[p.name]
        b.matrix_basis = (par @ L).inverted() @ G[n] if p is None or not SC.get(p.name) else (par @ Matrix.Diagonal(Vector((*(SC[p.name],) * 3, 1))) @ L).inverted() @ G[n] @ Matrix.Diagonal(Vector((*(SC[p.name],) * 3, 1)))
        if n in SC: b.matrix_basis = b.matrix_basis @ Matrix.Diagonal(Vector((*(SC[n],) * 3, 1)))
    bpy.context.view_layer.update()
def verts():
    dg = bpy.context.evaluated_depsgraph_get(); r = []
    for o in objs: e = o.evaluated_get(dg); m = e.to_mesh(); a = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', a); r.append(a.reshape(-1, 3) @ np.array(o.matrix_world.to_3x3()).T + np.array(o.matrix_world.translation)); e.to_mesh_clear()
    return np.concatenate(r)
pit = math.radians(C['pitch']); up = np.array([0, math.sin(pit), math.cos(pit)])      # вид спереди: экранный верх
pxu = C['height_px'] / 1.5
for _ in range(3):                                        # масштаб подбираем по средней высоте силуэта в цикле
    G = build(pxu); hs = []
    for i in range(0, M_, 12): apply(G[i]); p = verts() @ up; hs.append(p.max() - p.min())
    pxu = C['height_px'] / float(np.mean(hs))
G = build(pxu); print('точек на единицу', round(pxu, 2), 'цикл', round(K['cycle_px'] / pxu, 3), 'ноги', round(leg, 3))

# --- 4. Съёмка. Три прохода: яркость (свет привязан к экрану), карта «кожа/ткань/глубина».
bpy.ops.preferences.addon_enable(module='cycles'); S.render.engine = 'CYCLES'; S.cycles.samples = 16; S.cycles.use_denoising = False; S.cycles.max_bounces = 2; S.render.film_transparent = True; S.view_settings.view_transform = 'Raw'; S.render.filter_size = .5; S.cycles.pixel_filter_type = 'BOX' if 'BOX' in [e.identifier for e in S.cycles.bl_rna.properties['pixel_filter_type'].enum_items] else S.cycles.pixel_filter_type
Z = C['size'] * C['super']; S.render.resolution_x = S.render.resolution_y = Z; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_depth = '16'; S.render.image_settings.color_mode = 'RGBA'
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = C['size'] / pxu; cam.data.clip_end = 20
key = bpy.data.objects.new('k', bpy.data.lights.new('k', 'SUN')); key.data.energy = C.get('key', 2.4); key.data.angle = .15; S.collection.objects.link(key)
def mat(kind):
    m = bpy.data.materials.new(kind); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial'); at = lambda n: (lambda q: (setattr(q, 'attribute_name', n), q.outputs['Fac'])[1])(t.nodes.new('ShaderNodeAttribute')); c = t.nodes.new('ShaderNodeCombineColor')
    if kind == 'lum': d = t.nodes.new('ShaderNodeBsdfDiffuse'); f = at('tone'); [t.links.new(f, c.inputs[i]) for i in range(3)]; t.links.new(c.outputs[0], d.inputs[0]); t.links.new(d.outputs[0], o.inputs[0])
    else:
        e = t.nodes.new('ShaderNodeEmission'); cd = t.nodes.new('ShaderNodeCameraData'); mp = t.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value = 3; mp.inputs[2].default_value = 7; t.links.new(cd.outputs['View Z Depth'], mp.inputs[0]); t.links.new(at('cloth'), c.inputs[0]); t.links.new(mp.outputs[0], c.inputs[1]); t.links.new(c.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0])
    return m
mats = {k: mat(k) for k in ('lum', 'map')}
for o in objs:
    o.data.materials.clear(); o.data.materials.append(mats['lum']); o.data.polygons.foreach_set('material_index', np.zeros(len(o.data.polygons), np.int32)); o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool))
fx, fy = C['feet']; n = K['frames']; meta = dict(frames=n, cycle_px=K['cycle_px'], px_per_unit=pxu, views=list(VIEWS), contact={}, points={})
ground = float(np.median([foot[s]['tgt'][(foot[s]['s0'] + 5) % M_][2] for s in foot])) - .027 
for v, az in VIEWS.items():
    a = math.radians(az); rz = Matrix.Rotation(a, 4, 'Z'); arm.matrix_world = rz @ AW            # поворачиваем фигуру, камера и свет стоят
    d = Vector((0, -math.cos(pit), math.sin(pit))); cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); right = Vector((1, 0, 0)); u = Vector(up)
    root = rz @ Vector((hm.x, hm.y - .03, ground)); off = right * ((C['size'] / 2 - fx - .5) / pxu) + u * ((fy + .5 - C['size'] / 2) / pxu); cam.location = root + off + d * 5
    key.rotation_euler = Vector((.55, .55, -1)).to_track_quat('-Z', 'Y').to_euler() if C.get('key_left', True) else (0, 0, 0)
    scr = lambda p: [round(float((p - root).dot(right) * pxu + fx), 2), round(float(fy - (p - root).dot(u) * pxu), 2)]
    meta['contact'][v] = []; meta['points'][v] = []
    for f in range(n):
        i = int(round(f / n * M_)) % M_; apply(G[i])
        for k in mats:
            for o in objs: o.data.materials[0] = mats[k]
            bg.inputs[1].default_value = C.get('fill', .55) if k == 'lum' else 0; key.hide_render = k != 'lum'; S.cycles.samples = 10 if k == 'lum' else 1
            S.render.filepath = f'{OUT}/{v}_{f:02}_{k}.png'; bpy.ops.render.render(write_still=True)
        con = {}
        for s in foot:
            if (i - foot[s]['s0']) % M_ < foot[s]['n']: con[s] = scr(rz @ Vector((*foot[s]['tgt'][i][:2], ground)))
        meta['contact'][v].append(con); P = lambda k: scr(arm.matrix_world @ B[N[k]].matrix.translation)
        hd = B[N['Head']].matrix; meta['points'][v].append(dict(head=scr(arm.matrix_world @ (hd @ Vector((0, .13, 0)))), chest=P('Spine2'), lhand=P('LeftHand'), rhand=P('RightHand'), hips=P('Hips')))
json.dump(meta, open(f'{OUT}/meta.json', 'w')); print('готово', len(VIEWS) * n, 'кадров')
