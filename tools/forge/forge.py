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
nb = [[] for _ in vc]
for e in me.edges: a, b = e.vertices; nb[a].append(b); nb[b].append(a)
for _ in range(4): cloth = np.array([np.mean([cloth[j] for j in n] + [cloth[i]]) > .5 if n else cloth[i] for i, n in enumerate(nb)])   # убрать крапинки
print('ткань, доля вершин', round(float(cloth.mean()), 3))

# --- 2. Тело для съёмки: капсулы по костям + рёбра модели сливаем в гладкую сетку, кисти и юбку строим сами, голова — из модели.
F = C['flesh']; gi = {g.index: g.name.split(':')[-1] for g in body.vertex_groups}; co0 = np.array([v.co[:] for v in me.vertices]); top = {}
for v in me.vertices: w = max(v.groups, key=lambda g: g.weight, default=None); top[v.index] = gi.get(w.group) if w else ''
isH = {i for i, n in top.items() if n in ('Head', 'HeadTop_End', 'headfront')}; hand = {i for i, n in top.items() if 'Hand' in n}
from mathutils.bvhtree import BVHTree
def put(o, name, val): a = o.data.attributes.new(name, 'FLOAT_VECTOR' if name == 'rest' else 'FLOAT', 'POINT'); a.data.foreach_set('vector' if name == 'rest' else 'value', np.asarray(val, np.float32).ravel())
def coords(o): a = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', a); return a.reshape(-1, 3)
skin = body.copy(); skin.data = me.copy(); S.collection.objects.link(skin); bm = bmesh.new(); bm.from_mesh(skin.data); bm.verts.ensure_lookup_table()
bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(v.index in isH or v.index in hand or v.co.z < .12 for v in f.verts) or any(cloth[v.index] for v in f.verts)], context='FACES')
def ball(p, r): bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1, matrix=Matrix.Translation(p) @ Matrix.Diagonal(Vector((*(r if hasattr(r, '__len__') else (r, r, r)), 1))))
def rod(a, b, r0, r1, belly=0):
    n = max(4, int((b - a).length / (min(r0, r1) * .5)))
    for i in range(n + 1): t = i / n; ball(a.lerp(b, t), (r0 + (r1 - r0) * t) * (1 + math.sin(min(1, t * 1.6) * math.pi) * belly))
for k, (r0, r1) in F['bones'].items(): rod(head(k), tail(k), r0, r1, .12)
for k, r in F.get('joints', {}).items(): ball(head(k), r)                     # локти, колени, плечи — узлы, чтобы конечность не была трубкой
for s in ('Left', 'Right'): a, b = head(s + 'Foot'), tail(s + 'ToeBase'); q = F['sole']; rod(Vector((a.x, a.y + q['heel'], q['r'])), Vector((b.x, b.y + q['toe'], q['r'])), q['r'], q['r'] * .85)      # ступня: пятка и плоская подошва
T = F['torso']; spine = [(head(k).z, head(k).y) for k in ('Hips', 'Spine', 'Spine1', 'Spine2', 'Neck')]
for (z0, x0, y0), (z1, x1, y1) in zip(T, T[1:]):
    for i in range(6): t = i / 6; z = z0 + (z1 - z0) * t; ball(Vector((0, np.interp(z, [p[0] for p in spine], [p[1] for p in spine]) - .012, z)), (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, .04))
for p, r in F.get('bumps', []): ball(Vector(p), r)      # лопатки и позвонки: выступают под кожей
for s, sg in (('LeftHand', 1), ('RightHand', -1)):                                     # костлявая кисть: ладонь и когти
    h = head(s); q = F['hand']; ball(h + Vector((sg * q['palm'][0] * .7, 0, 0)), q['palm'])
    for y, ln, curl in q['fingers']: a = h + Vector((sg * q['palm'][0] * 1.1, y * .6, 0)); m = a + Vector((sg * ln * .55, y * .5, -curl * .3)); rod(a, m, q['r'], q['r']); rod(m, a + Vector((sg * ln, y * .5, -curl)), q['r'], q['r'] * .7)
bm.to_mesh(skin.data); bm.free(); skin.modifiers.clear(); skin.vertex_groups.clear()
m = skin.modifiers.new('v', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = F['voxel']; m.use_smooth_shade = True; m = skin.modifiers.new('s', 'SMOOTH'); m.iterations = F['smooth']; m.factor = .5
dg = bpy.context.evaluated_depsgraph_get(); nm = bpy.data.meshes.new_from_object(skin.evaluated_get(dg)); skin.modifiers.clear(); skin.data = nm
for v in nm.vertices: v.co.z = max(v.co.z, .012)
names = [g.name for g in body.vertex_groups]; [skin.vertex_groups.new(name=n) for n in names]; src = [p.vertices[:] for p in me.polygons if not all(cloth[i] or i in isH for i in p.vertices)]; bs = BVHTree.FromPolygons([v.co for v in me.vertices], src)
W0 = np.zeros((len(me.vertices), len(names)), np.float32)
for v in me.vertices:
    for g in v.groups: W0[v.index, g.group] = g.weight
M = np.zeros((len(nm.vertices), len(names)), np.float32)
for v in nm.vertices: c, _, i, d = bs.find_nearest(v.co); q = np.array([1 / ((me.vertices[j].co - c).length + 1e-4) for j in src[i]]); M[v.index] = (W0[list(src[i])] * (q / q.sum())[:, None]).sum(0)
ed = np.array([e.vertices[:] for e in nm.edges]); deg = np.bincount(ed.ravel(), None, len(M))[:, None]
for _ in range(8): s = np.zeros_like(M); np.add.at(s, ed[:, 0], M[ed[:, 1]]); np.add.at(s, ed[:, 1], M[ed[:, 0]]); M = .5 * M + .5 * s / np.maximum(deg, 1)      # веса сглажены: локти и колени гнутся без складок
def weigh(o, M):
    M = M / np.maximum(M.sum(1, keepdims=True), 1e-6)
    for g in range(M.shape[1]):
        for i in np.nonzero(M[:, g] > .01)[0]: o.vertex_groups[g].add([int(i)], float(M[i, g]), 'REPLACE')
    md = o.modifiers.new('a', 'ARMATURE'); md.object = arm
hid = F.get('hidden')
weigh(skin, M); put(skin, 'rest', coords(skin)); put(skin, 'kind', np.zeros(len(nm.vertices)))
if hid: bm = bmesh.new(); bm.from_mesh(nm); bmesh.ops.delete(bm, geom=[f for f in bm.faces if hid[0] < f.calc_center_median().z < hid[1] and abs(f.calc_center_median().x) < .2], context='FACES'); bm.to_mesh(nm); bm.free()      # под юбкой тела нет — бедро не протыкает ткань
objs = [skin]; Q = F.get('skirt')
if Q:                                                      # набедренная повязка: кольцо полос разной длины; верх держится таза, низ тянется за бёдрами
    nt, nr = 144, 18; th = np.arange(nt) / nt * 2 * math.pi; rng = np.random.RandomState(Q.get('seed', 3)); ns = Q['strips']; e = th / (2 * math.pi) * ns; b = e.astype(int); f = e - b; ln = Q['len'] + rng.uniform(-1, 1, ns)[b] * Q['vary'] + Q['point'] * np.maximum(np.abs(np.cos(th)) ** 6, 0) - Q['cut'] * np.abs(2 * f - 1) ** 1.5
    P = [(Q['top'][0] * (1 - t) * math.sin(a) + Q['low'][0] * t * math.sin(a), Q['y'] - ((Q['top'][1] * (1 - t) + Q['low'][1] * t) * math.cos(a)) * (1 + .06 * math.cos(ns * a) * t), Q['z'] - ln[i] * t) for t in np.linspace(0, 1, nr) for i, a in enumerate(th)]
    sm = bpy.data.meshes.new('skirt'); sm.from_pydata(P, [], [(r * nt + i, r * nt + (i + 1) % nt, (r + 1) * nt + (i + 1) % nt, (r + 1) * nt + i) for r in range(nr - 1) for i in range(nt)]); sk = bpy.data.objects.new('skirt', sm); S.collection.objects.link(sk); [sk.vertex_groups.new(name=n) for n in names]
    P = np.array(P); t = np.clip((Q['z'] - P[:, 2]) / Q['len'], 0, 1) * Q['follow']; l = np.clip(.5 + P[:, 0] / (2 * Q['low'][0]), 0, 1); l = l * l * (3 - 2 * l); M = np.zeros((len(P), len(names))); g = lambda k: names.index(N[k]); M[:, g('Hips')] = 1 - t; M[:, g('LeftUpLeg')] = t * l; M[:, g('RightUpLeg')] = t * (1 - l); weigh(sk, M); put(sk, 'rest', P); put(sk, 'kind', np.ones(len(P))); objs.append(sk)
bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[f for f in bm.faces if not all(v.index in isH for v in f.verts)], context='FACES'); bm.to_mesh(me); bm.free(); put(body, 'rest', coords(body)); put(body, 'kind', np.full(len(me.vertices), .5)); objs.append(body)
print('тело: вершин', len(nm.vertices))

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
def lean(f):
    """Наклоны спины; f < 1 — прямее (вид спереди и сзади: иначе голова закрывает грудь — так же хитрят в рисованных спрайтах)."""
    global cum
    stoop = K['stoop']; cum = {}
    for n in order:
        k = n.split(':')[-1]; p = arm.data.bones[n].parent; cum[n] = (cum[p.name] if p else 0) + stoop.get(k, 0) * f
        if any(k.startswith(s + t) for s in ('Left', 'Right') for t in ('Arm', 'ForeArm', 'Hand')): cum[n] = -K['arm_hang'] * (1.0 if k.endswith('Arm') and 'Fore' not in k else 1.5)      # руки висят, а не поворачиваются со спиной
lean(1)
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
AS = K.get('asym', {}); weak = lambda s: float(AS.get('side') == s)      # больная нога: шаг короче и ниже, на ней тело проседает; одна рука почти не машет
def dip(i):
    if not AS: return 0
    f = foot[AS['side']]; d = ((i - f['s0'] - f['n'] * AS.get('at', .4)) / M_ + .5) % 1 - .5; return math.exp(-(d / .13) ** 2)
pxu = None
def build(pxu):
    """Углы всех костей на M_ положений цикла. pxu — точек на единицу длины."""
    v = K['cycle_px'] / pxu / M_                      # путь за одно положение
    out = []
    for s, F_ in foot.items():
        b, n, s0 = F_['ball'].copy(), F_['n'], F_['s0']; ix = [(s0 + i) % M_ for i in range(n)]; mid = float(b[ix, 1].mean()); lat = float(b[ix, 0].mean()); zf = float(np.median(b[ix, 2])); tgt = b.copy()
        tgt[:, 1] = hm.y + (b[:, 1] - hm.y); L = v * (n - 1); shift = K.get('foot_ahead', 0)
        for i, j in enumerate(ix): tgt[j] = (lat, mid - L / 2 + v * i - shift + weak(s) * AS.get('late', 0), zf)
        a, z = tgt[ix[-1]].copy(), tgt[ix[0]].copy(); m = M_ - n; oa, oz = b[ix[-1]], b[ix[0]]; top = 0
        for i in range(1, m + 1):                       # перенос: форма из записи, концы — на новых точках опоры, скорость на концах совпадает
            j = (s0 + n - 1 + i) % M_; t = i / (m + 1); e = t * t * (3 - 2 * t); base = oa + (oz - oa) * t; h1 = t ** 3 - 2 * t * t + t; h2 = t ** 3 - t * t; vv = v * (m + 1)
            y = (2 * t ** 3 - 3 * t * t + 1) * a[1] + h1 * vv + (3 * t * t - 2 * t ** 3) * z[1] + h2 * vv
            tgt[j] = (lat + (b[j, 0] - oa[0] - (oz[0] - oa[0]) * t) * .5, y, zf + max(0, b[j, 2] - zf) * K['foot_lift'] * (1 - weak(s) * (1 - AS.get('lift', 1))))
        F_['tgt'] = tgt
    for i, (q, h, po) in enumerate(seq):
        G = {}; hip = Vector((hm.x + (h.x - hm.x) * K['sway'], h.y, hm.z - K['hip_drop'] + (h.z - hm.z) * K['bob'])); e = dip(i); hip.z -= AS.get('dip', 0) * e; e2 = dip(i - 5)
        for n in order:
            k = n.split(':')[-1]; b = arm.data.bones[n]; g = q[n]
            if any(t in k for t in ('Arm', 'Hand')): g = seq[(i + int(K.get('arm_shift', 0) * M_)) % M_][0][n]; w = AS.get('arm', {}).get('Left' if k.startswith('Left') else 'Right', K['arm_swing']); g = means[n].slerp(g if means[n].dot(g) >= 0 else -g, w)
            if k.endswith('Foot') or 'Toe' in k: r = rest[n].to_quaternion(); g = r.slerp(g if r.dot(g) >= 0 else -g, K['foot_pitch'])
            if 'Leg' not in k and 'Foot' not in k and 'Toe' not in k: g = axis(cum[n] + (AS.get('nod', 0) * e2 if k == 'Head' else AS.get('pitch', 0) * e if k.startswith('Spine') else 0)) @ g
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

# --- 3б. Боевые движения: ключевые позы из dead.json. Углы — градусы, расстояния — единицы модели, вперёд — плюс.
# hx, hz — таз (вперёд, высота); hp — наклон таза; c — сгиб спины; h — голова (0 — как при ходьбе, минус — запрокинута); la/ra, lf/rf — плечо и предплечье (0 вниз, 90 вперёд, 180 вверх); ls/rs — в сторону;
# lx, lz, lt / rx, rz, rt — подушечка стопы и подъём пятки; roll — завал набок. Канал, которого в ключе нет, идёт плавно между соседними ключами.
from scipy.interpolate import PchipInterpolator
ACT = C.get('actions', {}); STAND = C.get('stand', {})
def tilt(G, k): q = (G[N[k]].to_quaternion() @ rest[N[k]].to_quaternion().inverted()) @ Vector((0, 0, 1)); return math.degrees(math.atan2(-q.y, q.z))
walkhead = float(np.mean([tilt(g, 'Head') for g in G]))
def channels(A, t):
    r = {}; lag = C.get('lag', {})
    for k in STAND:
        p = [(q[0], q[1][k]) for q in A['keys'] if k in q[1]] or [(0, STAND[k])]
        if p[0][0] > 0: p.insert(0, (0, STAND[k]))
        tt = max(0, t - lag.get(k, 0) * (1 if t < A['dur'] - 1e-6 else 0)); r[k] = p[0][1] if len(p) == 1 or tt <= p[0][0] else p[-1][1] if tt >= p[-1][0] else float(PchipInterpolator(*zip(*p))(tt))
    return r
def pose(c):
    G = {}; roll = Quaternion(Vector((0, -1, 0)), math.radians(c['roll'])); ang = {'Hips': c['hp'], 'Spine': c['hp'] + c['c'] * .36, 'Spine1': c['hp'] + c['c'] * .72, 'Spine2': c['hp'] + c['c'], 'Neck': c['hp'] + c['c'] * 1.02}
    for n in order:
        k = n.split(':')[-1]; b = arm.data.bones[n]; r = rest[n].to_quaternion(); s = 'l' if k.startswith('Left') else 'r'; sg = 1 if s == 'l' else -1
        if b.parent is None: G[n] = Matrix.Translation(Vector((hm.x, hm.y - c['hx'], c['hz']))) @ (roll @ axis(c['hp']) @ r).to_matrix().to_4x4(); continue
        P = G[b.parent.name]; pos = P @ (rest[b.parent.name].inverted() @ rest[n]).translation
        if k in ang: g = roll @ axis(ang[k]) @ r
        elif k == 'Head': g = roll @ axis(walkhead + c['h']) @ r
        elif k.endswith('Shoulder'): g = P.to_quaternion() @ rest[b.parent.name].to_quaternion().inverted() @ Quaternion(Vector((0, 1, 0)), -sg * math.radians(max(0, c[s + 'a'] - 80) * .28)) @ r
        elif k.endswith('Arm'):
            th = math.radians(c[s + ('f' if 'Fore' in k else 'a')]); ph = math.radians(c[s + 's'] * (.5 if 'Fore' in k else 1)); d = roll @ Vector((sg * math.sin(ph), -math.cos(ph) * math.sin(th), -math.cos(ph) * math.cos(th))); d0 = Vector((sg, 0, 0)); g = d0.rotation_difference(d) @ r
        elif k.endswith('Foot') or 'Leg' in k: g = axis(c[s + 't']) @ r
        else: g = P.to_quaternion() @ rest[b.parent.name].to_quaternion().inverted() @ r
        G[n] = Matrix.Translation(pos) @ g.to_matrix().to_4x4()
    for s, q in (('Left', 'l'), ('Right', 'r')):
        U, Lg, Ft, Tb = (N[s + k] for k in ('UpLeg', 'Leg', 'Foot', 'ToeBase')); sc = SC.get(Ft, 1); rel = G[Ft].to_quaternion() @ ((rest[Ft].inverted() @ rest[Tb]).translation * sc); hp = G[U].translation
        an = Vector((foot[s]['tgt'][foot[s]['s0']][0], hm.y - c[q + 'x'], .027 + c[q + 'z'])) - rel; l1 = (rest[U].translation - rest[Lg].translation).length; l2 = (rest[Lg].translation - rest[Ft].translation).length; d = an - hp; D = max(.1, min(d.length, (l1 + l2) * .997)); u = d.normalized(); an = hp + u * D
        pole = Vector((.12 * (1 if s == 'Left' else -1), -1, -.25)); pole = (pole - u * pole.dot(u)).normalized(); ca = max(-1, min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D))); kn = hp + u * (l1 * ca) + pole * (l1 * math.sqrt(max(0, 1 - ca * ca)))
        def aim(n, a, b, child): r = rest[n].to_quaternion(); d0 = (rest[child].translation - rest[n].translation).normalized(); return Matrix.Translation(a) @ (d0.rotation_difference((b - a).normalized()) @ r).to_matrix().to_4x4()
        G[U] = aim(U, hp, kn, Lg); G[Lg] = aim(Lg, kn, an, Ft); G[Ft] = Matrix.Translation(an) @ G[Ft].to_quaternion().to_matrix().to_4x4(); G[Tb] = Matrix.Translation(an + rel) @ G[Tb].to_quaternion().to_matrix().to_4x4()
        for t in arm.data.bones[Tb].children: G[t.name] = G[Tb] @ (rest[Tb].inverted() @ rest[t.name])
    return G
def record(A, t, flip=False):
    """Своё начало (ключевые позы own) плавно переходит в запись живого движения (motion.py): blend — окно перехода, map — какой кадр записи в какой момент, head — поправка наклона головы."""
    Z_ = np.load(os.path.join(HERE, A['mocap'])); ix = {n: i for i, n in enumerate(Z_['names'])}; m = A['map']; b0, b1 = A['blend']; O = ACT[A['own']]; own = lambda t: grounded(channels(O, t), O)
    fr = float(PchipInterpolator(*zip(*m))(min(max(t, m[0][0]), m[-1][0]))); i = min(int(fr), len(Z_['q']) - 2); u = fr - i; w = min(1, max(0, (t - b0) / (b1 - b0))); w = w * w * (3 - 2 * w); S0 = own(min(t, b1)); G = {}; e = w
    at = lambda f: (lambda i, u: Vector(Z_['p'][i][ix['Hips']] * (1 - u) + Z_['p'][i + 1][ix['Hips']] * u))(min(int(f), len(Z_['p']) - 2), f - min(int(f), len(Z_['p']) - 2)); tm = (b0 + b1) / 2; join = own(tm)[N['Hips']].translation - at(float(PchipInterpolator(*zip(*m))(tm))); join.z = 0
    if flip: at0 = at; at = lambda f: Vector((2 * own(tm)[N['Hips']].translation.x - at0(f).x - 2 * join.x, *at0(f)[1:]))
    for n in order:
        k = n.split(':')[-1]; b = arm.data.bones[n]; o = {'Left': 'Right', 'Right': 'Left'}; o = next((o[s] + k[len(s):] for s in o if k.startswith(s)), k) if flip else k; j = ix[o]; q0, q1 = Quaternion(Z_['q'][i][j]), Quaternion(Z_['q'][i + 1][j]); g = q0.slerp(q1 if q0.dot(q1) >= 0 else -q1, u)
        if flip: e_ = g @ rest[N[o]].to_quaternion().inverted(); g = Quaternion((e_.w, e_.x, -e_.y, -e_.z)) @ rest[n].to_quaternion()      # зеркальное падение: левая сторона тела повторяет правую
        s = S0[n].to_quaternion(); g = s.slerp(g if s.dot(g) >= 0 else -g, w)
        if k == 'Head': g = axis(A.get('head', 0) * e) @ g
        if b.parent is None: p = at(fr) + join; pos = S0[n].translation.lerp(p, w)
        else: pos = G[b.parent.name] @ ((rest[b.parent.name].inverted() @ rest[n]).translation * SC.get(b.parent.name, 1))
        G[n] = Matrix.Translation(pos) @ g.to_matrix().to_4x4()
    return G
def landed(G, A):
    """Лежащее тело касается плит: самую низкую точку ставим на пол."""
    apply(G); lo = float(verts()[:, 2].min()) - ground
    if lo < 0 or A.get('lie'): G = {n: Matrix.Translation(Vector((0, 0, -lo))) @ g for n, g in G.items()}
    return G
def headless(G):
    """Голова отлетела: на её месте остаётся обрубок шеи. Сама голова — отдельный рисунок (pixel.py, лист_head.png)."""
    h = N['Head']; H0 = G[h].copy(); G[h] = H0 @ Matrix.Diagonal(Vector((.02, .02, .02, 1)))
    for n in order:
        p = arm.data.bones[n].parent
        if p is not None and p.name == h: G[n] = G[h] @ (rest[h].inverted() @ rest[n])
    return G
ONLY = sys.argv[4].split(',') if len(sys.argv) > 4 else ['walk'] + list(ACT)
def grounded(c, A):
    """Поза, стоящая на полу: если тело ушло ниже плит, таз приподнимаем ровно на столько."""
    for _ in range(3):
        G = pose(c); apply(G); lo = float(verts()[:, 2].min()) - ground
        if lo > -.012 or not A.get('floor'): break
        c['hz'] -= lo
    return G

# --- 4. Съёмка сырья для pixel.py: место на теле (координаты прямой стойки), нормаль к экрану, вид материала и глубина. Света тут нет — он рисуется в pixel.py.
bpy.ops.preferences.addon_enable(module='cycles'); S.render.engine = 'CYCLES'; S.cycles.samples = 1; S.cycles.use_denoising = False; S.cycles.max_bounces = 0; S.render.film_transparent = True; S.view_settings.view_transform = 'Raw'; S.cycles.pixel_filter_type = 'BOX'; S.cycles.filter_width = .01; S.render.use_persistent_data = True
Z = C['size'] * C['super']; S.render.resolution_x = S.render.resolution_y = Z; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_depth = '16'; S.render.image_settings.color_mode = 'RGBA'; S.render.image_settings.compression = 5
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = C['size'] / pxu; cam.data.clip_end = 20
def mat(kind):
    m = bpy.data.materials.new(kind); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial'); e = t.nodes.new('ShaderNodeEmission'); t.links.new(e.outputs[0], o.inputs[0])
    def at(n): q = t.nodes.new('ShaderNodeAttribute'); q.attribute_name = n; return q
    if kind in ('pos', 'nor'):
        v = t.nodes.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY_ADD'; v.inputs[1].default_value = (.4,) * 3 if kind == 'pos' else (.5,) * 3; v.inputs[2].default_value = (.5, .5, .1) if kind == 'pos' else (.5,) * 3
        if kind == 'pos': t.links.new(at('rest').outputs['Vector'], v.inputs[0])
        else: g = t.nodes.new('ShaderNodeNewGeometry'); x = t.nodes.new('ShaderNodeVectorTransform'); x.vector_type = 'NORMAL'; x.convert_from = 'WORLD'; x.convert_to = 'CAMERA'; t.links.new(g.outputs['Normal'], x.inputs[0]); t.links.new(x.outputs[0], v.inputs[0])
        t.links.new(v.outputs[0], e.inputs[0])
    else: c = t.nodes.new('ShaderNodeCombineColor'); cd = t.nodes.new('ShaderNodeCameraData'); mp = t.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value = 3; mp.inputs[2].default_value = 7; t.links.new(cd.outputs['View Z Depth'], mp.inputs[0]); t.links.new(at('kind').outputs['Fac'], c.inputs[0]); t.links.new(mp.outputs[0], c.inputs[1]); t.links.new(c.outputs[0], e.inputs[0])
    return m
mats = {k: mat(k) for k in ('pos', 'nor', 'map')}
for o in objs: o.data.materials.clear(); o.data.materials.append(mats['pos']); o.data.polygons.foreach_set('material_index', np.zeros(len(o.data.polygons), np.int32)); o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool))
fx, fy = C['feet']; ground = float(np.median([foot[s]['tgt'][(foot[s]['s0'] + 5) % M_][2] for s in foot])) - .027; meta = dict(cycle_px=K['cycle_px'], px_per_unit=pxu, views=list(VIEWS), anims={}, contact={}, points={v: {} for v in VIEWS}, walkhead=walkhead)
if 'walk' in ONLY: meta['anims']['walk'] = dict(frames=K['frames'], loop=True)
AP = {}
for a, A in ACT.items():
    if a not in ONLY: continue
    T = A.get('times') or [(i + .5) / A['frames'] * A['dur'] for i in range(A['frames'])]; meta['anims'][a] = dict(frames=len(T), loop=bool(A.get('loop')), times=T, dur=A['dur'], headless=bool(A.get('headless')))
    for fl in {v in A.get('flip', []) for v in VIEWS}: AP[a, fl] = [landed(record(A, t, fl), A) if A.get('mocap') else grounded(channels(A, t), A) for t in T]; AP[a, fl] = [headless(g) for g in AP[a, fl]] if A.get('headless') else AP[a, fl]
for v, az in VIEWS.items():
    a = math.radians(az); rz = Matrix.Rotation(a, 4, 'Z')                                        # поворачиваем фигуру, камера стоит
    d = Vector((0, -math.cos(pit), math.sin(pit))); cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); right = Vector((1, 0, 0)); u = Vector(up)
    root = rz @ Vector((hm.x, hm.y - .03, ground)); off = right * ((C['size'] / 2 - fx - .5) / pxu) + u * ((fy + .5 - C['size'] / 2) / pxu); cam.location = root + off + d * 5
    scr = lambda p: [round(float((p - root).dot(right) * pxu + fx), 2), round(float(fy - (p - root).dot(u) * pxu), 2)]
    if 'walk' in ONLY: lean(C.get('lean', {}).get(v, 1)); G = build(pxu); meta['contact'][v] = []
    arm.matrix_world = rz @ AW
    for nm_, inf in meta['anims'].items():
        meta['points'][v][nm_] = []
        for f in range(inf['frames']):
            i = int(round(f / inf['frames'] * M_)) % M_; g = G[i] if nm_ == 'walk' else AP[nm_, v in ACT[nm_].get('flip', [])][f]; apply(g)
            for k in mats:
                for o in objs: o.data.materials[0] = mats[k]
                S.render.filepath = f'{OUT}/{v}_{nm_}_{f:02}_{k}.png'; bpy.ops.render.render(write_still=True)
            if nm_ == 'walk': meta['contact'][v].append({s: scr(rz @ Vector((*foot[s]['tgt'][i][:2], ground))) for s in foot if (i - foot[s]['s0']) % M_ < foot[s]['n']})
            W_ = lambda k, p: scr(arm.matrix_world @ (B[N[k]].matrix @ R[k].matrix_local.inverted() @ Vector(p))); P = lambda k: scr(arm.matrix_world @ B[N[k]].matrix.translation)
            meta['points'][v][nm_].append(dict(head=W_('Head', C.get('skull', [0, 0, 1.4])), hz=round(2 - float((arm.matrix_world @ B[N['Head']].matrix.translation - root).dot(d)), 3), chest=W_('Spine2', C.get('heart', [0, 0, 1.1])), lhand=P('LeftHand'), rhand=P('RightHand'), hips=P('Hips'), ht=round(tilt(g, 'Head') - walkhead, 1), ct=round(tilt(g, 'Spine2'), 1)))
json.dump(meta, open(f'{OUT}/meta.json', 'w')); print('готово', sum(a['frames'] for a in meta['anims'].values()) * len(VIEWS), 'кадров')
