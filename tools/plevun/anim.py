"""Движения Плевуна: заготовки кадров (src/anim) -> лист для игры. Запуск: python anim.py [проверка.png]
Чистит оторванные пятна, держит ровную яркость кости и ткани, приводит к палитре принятого рисунка, находит череп в каждом кадре
(туда летит стрела и за него держится), обрезает кадры и плотно укладывает: crypt/assets/foes/spit3.png и crypt/js/spit-art.js."""
import json, os, sys, math, hashlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ni
from scipy.cluster.vq import kmeans2
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = HERE + '/src/anim/'; GAME = HERE + '/../../crypt/'
V = ['s', 'se', 'e', 'ne', 'n', 'nw', 'w', 'sw']; FX = [0, .7, 1, .7, 0, -.7, -1, -.7]; POSE = np.array(Image.open(HERE + '/poses.png').convert('RGBA'))
REST, ALERT, WIND, READY, SPIT, RECOIL, SPENT = range(7); ref = lambda r, v: POSE[r * 80:r * 80 + 80, v * 80:v * 80 + 80]
# движение: (начальная поза, конечная поза — по ним яркость; время кадров). Времена подогнаны под бой: замах .6 + .2, плевок .15, восстановление .5.
ACTS = dict(idle=(REST, REST, None), walk=(REST, REST, None), wind=(REST, READY, [.03, .1, .18, .26, .34, .42, .49, .56]), hold=(READY, READY, None), strike=(READY, SPIT, [.01, .04, .075, .12]),
            back=(SPIT, SPENT, [.03, .09, .15, .21]), fill=(SPENT, REST, [.27, .33, .38, .43, .48]), notice=(REST, ALERT, [.06, .15, .25, .34, .44, .55]), hit=(REST, REST, [.02, .06, .11, .17, .24, .32]),
            headhit=(REST, REST, [.02, .06, .12, .19, .27, .36, .47, .6]), die=(REST, REST, [.02, .09, .17, .25, .32, .39, .45, .51, .58, .67, .8, 1.05]))
NOD = dict(wind=(0, -32), hold=(-34, -34), strike=(-20, 34), back=(30, 22), fill=(16, 0), headhit=None)      # наклон черепа вперёд, градусы: стрела в нём поворачивается вместе с ним
def kinds(a):
    r, g, b = [a[..., i].astype(float) for i in range(3)]; on = a[..., 3] > 0; am = on & (r - b > 42) & (g > b * 1.45 + 4) & (r > 60); bone = on & ~am & (r > 88) & (g > 62); return on, am, bone, on & ~am & ~bone
luma = lambda a: a[..., :3].astype(float) @ np.array([.3, .59, .11])
def clean(a, keep):
    a = a.copy(); a[a[..., 3] < 128] = 0; a[a[..., 3] > 0, 3] = 255; on = a[..., 3] > 0; L, n = ni.label(on, np.ones((3, 3)))
    if n > 1:
        z = np.bincount(L.ravel()); z[0] = 0; big = z.argmax(); _, am, *_ = kinds(a)
        for k in range(1, n + 1):
            m = L == k
            if k != big and not (keep and z[k] < 14 and am[m].all()): a[m] = 0
    return a
base = np.concatenate([ref(r, v)[ref(r, v)[..., 3] > 0][:, :3] for r in range(7) for v in range(8)]).astype(float)
def palette():
    out = [np.array([[5, 5, 7]])]; A = np.dstack([base, ]).reshape(-1, 1, 3); k = kinds(np.concatenate([A, np.full((len(A), 1, 1), 255)], -1).astype(np.uint8))
    for m, n in ((k[1], 14), (k[2], 16), (k[3], 17)): c, _ = kmeans2(base[m[:, 0]], n, seed=3, minit='++'); out.append(c)
    return np.unique(np.round(np.concatenate(out)).astype(int), axis=0)
PAL = palette(); TREE = cKDTree(PAL * [.8, 1, .7])
def tone(a, r0, r1, t):
    """Средняя яркость кости, ткани и бальзама — как в принятых позах; между позами переходит плавно."""
    o = a.astype(float); q = kinds(a); R0, R1 = kinds(r0), kinds(r1); l, l0, l1 = luma(a), luma(r0), luma(r1)
    for i, (lo, hi) in ((1, (.6, 1.5)), (2, (.75, 1.3)), (3, (.8, 1.25))):
        if q[i].sum() < 12: continue
        want = l0[R0[i]].mean() * (1 - t) + l1[R1[i]].mean() * t if R0[i].sum() > 12 and R1[i].sum() > 12 else l0[R0[i]].mean(); o[q[i], :3] *= np.clip(want / l[q[i]].mean(), lo, hi)
    o = np.clip(o, 0, 255); on = a[..., 3] > 0; out = np.zeros_like(a); out[on, :3] = PAL[TREE.query(o[on][:, :3] * [.8, 1, .7])[1]]; out[on, 3] = 255; return out
def skull(a, near):
    _, am, bone, _ = kinds(a); m = bone.copy(); m[52:] = False; m = ni.binary_opening(m, np.ones((3, 3))); L, n = ni.label(m); best, bs = near, -1e9
    for k in range(1, n + 1):
        y, x = np.nonzero(L == k); s = min(len(y), 130) - 4.5 * math.hypot(x.mean() - near[0], y.mean() - near[1])
        if len(y) > 14 and s > bs: bs = s; best = (x.mean(), y.mean())
    return best
def main():
    F, T, A, n = {v: [] for v in V}, {v: [] for v in V}, {}, 0; bones = json.load(open(SRC + 'die.json')); lim = lambda d: (d + 180) % 360 - 180
    for act, (p0, p1, times) in ACTS.items():
        z = 128 if act == 'die' else 80; W = np.array(Image.open(SRC + act + '.png').convert('RGBA')); N = W.shape[1] // z; A[act] = [n, N]; n += N; fx, fy = (64, 96) if act == 'die' else (40, 74)
        for r, v in enumerate(V):
            near = None; rest = skull(ref(REST, r), (40 + 12 * FX[r], 34)); up = None
            for c in range(N):
                t = (c + 1) / N if times else 0; a = tone(clean(W[r * z:r * z + z, c * z:c * z + z], act in ('strike', 'back') and c in (0, N - 1)), ref(p0, r), ref(p1, r), t); a = np.array(a); bend = nod = 0; dx = 0
                if act == 'die':
                    k = bones[v][c] or {}; g = lambda *q: np.mean([k[j] for j in q if j in k], 0) if any(j in k for j in q) else None; h, neck, hip = g('NOSE', 'LEFT EYE', 'RIGHT EYE', 'LEFT EAR', 'RIGHT EAR'), g('NECK', 'LEFT SHOULDER', 'RIGHT SHOULDER'), g('LEFT HIP', 'RIGHT HIP')
                    if v == 'n' and c < 5: y, x = np.nonzero(a[..., 3]); q = y < y.min() + 5; h = (x[q].mean() - fx, y.min() + 4 - fy)      # со спины скелет ставит голову на горб
                    if v == 'e' and c in (8, 11): h = (bones[v][9 if c == 8 else 10]['NOSE'])      # здесь скелет принял за голову горб
                    if h is None or neck is None or hip is None: T[v].append(list(T[v][-1])); F[v].append((a, fx, fy)); continue
                    chest = neck * .6 + hip * .4; ang = math.degrees(math.atan2(*(neck - hip)[::-1])) if np.hypot(*(neck - hip)) > 3 else (up if up is not None else -90); up = ang if up is None else up; bend = nod = lim(ang - up); hx, hy, cx, cy = *h, *chest
                else:
                    near = skull(a, near or skull(ref(p0, r), rest)); hx, hy = near[0] - fx, near[1] - fy; cx, cy = hx * .35, hy * .58
                    bend = lim(math.degrees(math.atan2(hy + 20, hx * .8) - math.atan2(rest[1] - 74 + 20, (rest[0] - 40) * .8))) if abs(FX[r]) > .5 else 0; nod = bend
                    if NOD.get(act): nod = (NOD[act][0] * (1 - t) + NOD[act][1] * t) * FX[r]
                    if act == 'headhit': nod = -34 * FX[r] * [.5, 1, .9, .6, .2, -.2, -.1, 0][c]
                    if act == 'hold': dx = [0, 1, 0, -1][c]                 # дрожь на пределе замаха
                T[v].append([round(float(q)) for q in (hx + dx, hy, cx + dx, cy, nod, bend)]); F[v].append((a, fx - dx, fy))
    cuts = {}; cut = {v: [] for v in V}
    for v in V:
        for a, fx, fy in F[v]:
            y, x = np.nonzero(a[..., 3]); y0, y1, x0, x1 = y.min(), y.max() + 1, x.min(), x.max() + 1; q = a[y0:y1, x0:x1]; k = hashlib.md5(q.tobytes() + str(q.shape).encode()).digest(); cuts.setdefault(k, q); cut[v].append((k, x1 - x0, y1 - y0, x0 - fx, y0 - fy))
    x = y = h = 0; place = {}; WD = 1024
    for k, q in sorted(cuts.items(), key=lambda t: (-t[1].shape[0], -t[1].shape[1])):
        if x + q.shape[1] > WD: x, y, h = 0, y + h + 1, 0
        place[k] = (x, y); x += q.shape[1] + 1; h = max(h, q.shape[0])
    out = np.zeros((y + h, WD, 4), np.uint8)
    for k, q in cuts.items(): X, Y = place[k]; out[Y:Y + q.shape[0], X:X + q.shape[1]] = q
    ix = np.zeros(out.shape[:2], np.uint8); on = out[..., 3] > 0; ix[on] = cKDTree(PAL).query(out[on][:, :3])[1] + 1; P = Image.fromarray(ix, 'P'); P.putpalette([0, 0, 0] + [int(c) for q in PAL for c in q]); png = GAME + 'assets/foes/spit3.png'; P.save(png, optimize=True, transparency=0)
    ver = hashlib.md5(open(png, 'rb').read()).hexdigest()[:6]; js = lambda q: json.dumps(q, ensure_ascii=False, separators=(',', ':')); rec = ACTS['back'][2] + ACTS['fill'][2]
    art = dict(src=f'assets/foes/spit3.png?v={ver}', views=V, **{k: q for k, q in A.items() if k not in ('back', 'fill')}, recover=[A['back'][0], A['back'][1] + A['fill'][1]], fall=1.05, stride=32, times={**{k: q[2] for k, q in ACTS.items() if q[2] and k not in ('back', 'fill')}, 'recover': rec},
               skull={v: 7 for v in V}, turn={v: 1 for v in V}, upright=0, track=T, cut={v: [[*place[k], int(w), int(h_), int(dx), int(dy)] for k, w, h_, dx, dy in cut[v]] for v in V})
    art = json.loads(json.dumps(art, default=int)); body = ',\n'.join(f'  {k}: ' + (js(q) if k not in ('track', 'cut') else '{\n' + ',\n'.join(f'    {v}: {js(w)}' for v, w in q.items()) + ' }') for k, q in art.items())
    open(GAME + 'js/spit-art.js', 'w').write(f"""// Собрано tools/plevun/anim.py — руками не править. Движения Плевуна: восемь ракурсов без зеркала.
// cut — где кадр на листе и как он стоит от ног: [x, y, ширина, высота, dx, dy]; track — [голова x, y, грудь x, y, наклон головы, наклон груди] от ног, градусы на экране.
FOES.spit.art = {{
{body} }};
""")
    print(out.shape, os.path.getsize(png) // 1024, 'КБ; кадров', n * 8, 'разных', len(cuts), 'цветов', len(PAL), {k: q for k, q in A.items()})
    if len(sys.argv) > 1:                                    # проверочный лист: кадры на своих местах, красный — череп, синий — грудь
        C = Image.new('RGBA', (n * 96, 8 * 96), (58, 62, 76, 255)); g = ImageDraw.Draw(C)
        for r, v in enumerate(V):
            for c, (k, w, h_, dx, dy) in enumerate(cut[v]):
                ox, oy = c * 96 + 48, r * 96 + 84; C.alpha_composite(Image.fromarray(cuts[k]), (max(0, ox + int(dx)), max(0, oy + int(dy)))); hx, hy, cx, cy, nd, bd = T[v][c]; g.rectangle([ox + hx - 1, oy + hy - 1, ox + hx + 1, oy + hy + 1], fill='#ff3030'); g.rectangle([ox + cx - 1, oy + cy - 1, ox + cx + 1, oy + cy + 1], fill='#30a0ff'); q = math.radians(nd - 90); g.line([ox + hx, oy + hy, ox + hx + 9 * math.cos(q), oy + hy + 9 * math.sin(q)], fill='#60ff60')
        C.convert('RGB').save(sys.argv[1]); json.dump(A, open(sys.argv[1][:-3] + 'json', 'w'))
main()
