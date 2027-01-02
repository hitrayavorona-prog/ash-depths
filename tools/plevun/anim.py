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
FALL = [.02, .09, .17, .25, .32, .39, .45, .51, .58, .67, .8, 1.05]
ACTS = dict(sleep=(REST, REST, None), idle=(REST, REST, None), walk=(REST, REST, None), wind=(REST, READY, [.03, .1, .18, .26, .34, .42, .49, .56]), hold=(READY, READY, None), strike=(READY, SPIT, [.01, .04, .075, .12]),
            back=(SPIT, SPENT, [.03, .09, .15, .21]), fill=(SPENT, REST, [.27, .33, .38, .43, .48]), notice=(REST, ALERT, [.05, .11, .18, .26, .36, .46, .56]), hit=(REST, REST, [.02, .06, .11, .17, .24, .32]),
            headhit=(REST, REST, [.02, .06, .12, .19, .27, .36, .47, .6]), die=(REST, REST, FALL), behead=(REST, REST, FALL))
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
# Сжатие и растяжение тела поверх кадров. up — на сколько точек поднять верх тела (ступни стоят, череп не мнётся), fwd — бросок вперёд по взгляду,
# wide — во сколько раз шире туловище, sack — насколько раздут мешок (меньше нуля — сдулся).
FORM = dict(
    wind=dict(up=[-3, -6, -5, 0, 4, 6, 7, 8], fwd=[1, 3, 2, 0, -2, -3, -4, -4], wide=[1.04, 1.1, 1.08, 1, .98, .97, .97, .97], sack=[0, .05, .1, .18, .26, .32, .36, .4]),   # присел, собрался — и вытянулся во весь рост, мешок раздут
    hold=dict(up=[8, 9, 7, 9], fwd=[-4, -5, -4, -5], wide=[.97, 1, .97, 1], sack=[.42, .34, .45, .36]),
    strike=dict(up=[1, -7, -9, -7], fwd=[2, 7, 9, 8], wide=[1, 1.14, 1.2, 1.15], sack=[.1, -.35, -.5, -.45]),                                                                # из полного роста — в комок
    back=dict(up=[-5, -4, -2, 0], fwd=[6, 4, 2, 0], wide=[1.12, 1.08, 1.04, 1], sack=[-.3, -.2, -.1, 0]))
FY = [1, .7, 0, -.7, -1, -.7, 0, .7]
def form(a, r, h, up, fwd, wide, sack):
    """Кадр 80×80 -> 112×112 (ступни 56, 100). h — череп от ступней. Возвращает кадр и куда сдвинулся череп."""
    P = np.zeros((112, 112, 4), np.uint8); P[26:106, 16:96] = a; fx, fy = 56, 100; hx, hy = h; yy, xx = np.mgrid[0:112, 0:112]
    if r == 4: sack *= .55                                  # со спины наросты у самого черепа
    if sack:                                                 # мешок (со спины — наросты на горбу): самое большое пятно бальзама
        am = kinds(P)[1]; L, n = ni.label(ni.binary_closing(am, np.ones((3, 3))))
        if n:
            z = np.bincount(L.ravel()); z[0] = 0; y, x = np.nonzero(L == z.argmax()); cy, cx = y.mean(), x.mean(); R = 1.7 * math.sqrt(len(y) / math.pi) + 3; d = np.hypot(yy - cy, xx - cx) / R
            k = np.where(d < 1, 1 - sack * (1 - d ** 2) * (1 if sack > 0 else 1.1), 1); Q = P[np.clip(np.round(cy + (yy - cy) * k).astype(int), 0, 111), np.clip(np.round(cx + (xx - cx) * k).astype(int), 0, 111)]
            keep = np.hypot(yy - fy - hy, xx - fx - hx) < 8.5; Q[keep] = P[keep]; P = Q
    lo, hb = 5, max(12, -hy - 8 if FX[r] or FY[r] > 0 else -hy - 3); up = max(up - fwd * FY[r] * .35, -(hb - lo) * .42);      # сильнее не сжимать: руки слипнутся
    top = hb + up; H = fy - yy[:, 0]; src = np.where(H <= lo, H, np.where(H >= top, H - up, lo + (H - lo) * (hb - lo) / max(1, top - lo)))
    dx = np.round(fwd * FX[r] * np.clip((H - 3) / max(8, top), 0, 1) ** 1.2).astype(int); body = np.clip((H - lo) / 8, 0, 1) * np.clip((top + 10 - H) / 10, 0, 1); w = 1 + (wide - 1) * body; cx = fx + hx * .3
    Q = P[np.clip(np.round(fy - src[:, None]).astype(int), 0, 111), np.clip(np.round(cx + (xx - dx[:, None] - cx) / w[:, None]).astype(int), 0, 111)]
    on = np.pad(Q[..., 3] > 0, 1); edge = on[1:-1, 1:-1] & ~(on[:-2, 1:-1] & on[2:, 1:-1] & on[1:-1, :-2] & on[1:-1, 2:]); Q = Q.copy(); Q[edge & (luma(Q) > 40)] = (5, 5, 7, 255)
    return clean(Q, True), round(fwd * FX[r]), -round(up)
SKULLS = Image.open(SRC + 'skulls.png').convert('RGBA')      # целый череп с восьми сторон, 40×40
def epx(a):                                                  # удвоение пиксельного рисунка без размытия
    p = np.pad(a, ((1, 1), (1, 1), (0, 0)), 'edge'); c, u, d, l, r = p[1:-1, 1:-1], p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]; e = lambda q, w: (q == w).all(-1)[..., None]; o = np.zeros((a.shape[0] * 2, a.shape[1] * 2, 4), a.dtype)
    for (i, j), (q, w, s, t) in {(0, 0): (l, u, d, r), (0, 1): (u, r, l, d), (1, 0): (d, l, r, u), (1, 1): (r, d, u, l)}.items(): o[i::2, j::2] = np.where(e(q, w) & ~e(q, s) & ~e(w, t), q, c)
    return o
def spin(v, N=24):
    a = np.array(SKULLS.crop((v * 40, 0, v * 40 + 40, 40))); a = tone(clean(a, False), ref(REST, 0), ref(REST, 0), 0); y, x = np.nonzero(a[..., 3]); cy, cx = (y.min() + y.max()) / 2, (x.min() + x.max()) / 2; B = epx(epx(epx(a))); out = []; yy, xx = np.mgrid[0:40, 0:40] - 19.5
    for i in range(N):
        t = i * 2 * math.pi / N; c, s = math.cos(t), math.sin(t); X, Y = xx * c + yy * s + cx, -xx * s + yy * c + cy; q = B[np.clip(np.floor((Y + .5) * 8).astype(int), 0, 319), np.clip(np.floor((X + .5) * 8).astype(int), 0, 319)].copy(); q[(X < -.5) | (Y < -.5) | (X > 39.5) | (Y > 39.5)] = 0
        on = np.pad(q[..., 3] > 0, 1); edge = on[1:-1, 1:-1] & ~(on[:-2, 1:-1] & on[2:, 1:-1] & on[1:-1, :-2] & on[1:-1, 2:]); q[edge] = (5, 5, 7, 255); out.append(q)
    return out
def skull(a, near):
    _, am, bone, _ = kinds(a); m = bone.copy(); m[52:] = False; m = ni.binary_opening(m, np.ones((3, 3))); L, n = ni.label(m); best, bs = near, -1e9
    for k in range(1, n + 1):
        y, x = np.nonzero(L == k); s = min(len(y), 130) - 4.5 * math.hypot(x.mean() - near[0], y.mean() - near[1])
        if len(y) > 14 and s > bs: bs = s; best = (x.mean(), y.mean())
    return best
def main():
    F, T, A, n = {v: [] for v in V}, {v: [] for v in V}, {}, 0; bones = json.load(open(SRC + 'die.json')); wake = json.load(open(SRC + 'wake.json')); lim = lambda d: (d + 180) % 360 - 180
    for act, (p0, p1, times) in ACTS.items():
        z = 128 if act in ('die', 'behead') else 80; W = np.array(Image.open(SRC + act + '.png').convert('RGBA')); N = W.shape[1] // z; A[act] = [n, N]; n += N; fx, fy = (64, 96) if z == 128 else (40, 74)
        for r, v in enumerate(V):
            near = None; rest = skull(ref(REST, r), (40 + 12 * FX[r], 34)); up = None
            for c in range(N):
                t = (c + 1) / N if times else 0; a = tone(clean(W[r * z:r * z + z, c * z:c * z + z], act in ('strike', 'back') and c in (0, N - 1)), ref(p0, r), ref(p1, r), t); a = np.array(a); bend = nod = 0; dx = 0
                if act == 'behead': T[v].append(list(T[v][A['die'][0] + c])); F[v].append((a, fx, fy)); continue      # те же позы, что в обычном падении
                if act == 'die':
                    k = bones[v][c] or {}; g = lambda *q: np.mean([k[j] for j in q if j in k], 0) if any(j in k for j in q) else None; h, neck, hip = g('NOSE', 'LEFT EYE', 'RIGHT EYE', 'LEFT EAR', 'RIGHT EAR'), g('NECK', 'LEFT SHOULDER', 'RIGHT SHOULDER'), g('LEFT HIP', 'RIGHT HIP')
                    if v == 'n' and c < 5: y, x = np.nonzero(a[..., 3]); q = y < y.min() + 5; h = (x[q].mean() - fx, y.min() + 4 - fy)      # со спины скелет ставит голову на горб
                    if v == 'e' and c in (8, 11): h = (bones[v][9 if c == 8 else 10]['NOSE'])      # здесь скелет принял за голову горб
                    if h is None or neck is None or hip is None: T[v].append(list(T[v][-1])); F[v].append((a, fx, fy)); continue
                    chest = neck * .6 + hip * .4; ang = math.degrees(math.atan2(*(neck - hip)[::-1])) if np.hypot(*(neck - hip)) > 3 else (up if up is not None else -90); up = ang if up is None else up; bend = nod = lim(ang - up); hx, hy, cx, cy = *h, *chest
                else:
                    near = wake[v][act][c] if act in wake[v] else skull(a, near or skull(ref(p0, r), rest)); hx, hy = near[0] - fx, near[1] - fy; cx, cy = hx * .35, hy * .58
                    bend = lim(math.degrees(math.atan2(hy + 20, hx * .8) - math.atan2(rest[1] - 74 + 20, (rest[0] - 40) * .8))) if abs(FX[r]) > .5 else 0; nod = bend
                    if NOD.get(act): nod = (NOD[act][0] * (1 - t) + NOD[act][1] * t) * FX[r]
                    if act == 'headhit': nod = -34 * FX[r] * [.5, 1, .9, .6, .2, -.2, -.1, 0][c]
                    if act == 'hold': dx = [0, 2, 0, -2][c]                 # дрожь на пределе замаха
                ox, oy = fx, fy
                if act in FORM: q = {k: w[c] for k, w in FORM[act].items()}; a, mx, my = form(a, r, (hx, hy), **q); hx += mx; hy += my; cx += mx * .6; cy += my * .6; ox, oy = 56, 100
                T[v].append([round(float(q)) for q in (hx + dx, hy, cx + dx, cy, nod, bend)]); F[v].append((a, ox - dx, oy))
    cuts = {}; cut = {v: [] for v in V}; loose = {v: [] for v in V}
    for v, a, fx, fy, cut_ in [(v, *q, cut) for v in V for q in F[v]] + [(v, q, 20, 20, loose) for r, v in enumerate(V) for q in spin(r)]:
        if 1:
            y, x = np.nonzero(a[..., 3]); y0, y1, x0, x1 = y.min(), y.max() + 1, x.min(), x.max() + 1; q = a[y0:y1, x0:x1]; k = hashlib.md5(q.tobytes() + str(q.shape).encode()).digest(); cuts.setdefault(k, q); cut_[v].append((k, x1 - x0, y1 - y0, x0 - fx, y0 - fy))
    x = y = h = 0; place = {}; WD = 1024
    for k, q in sorted(cuts.items(), key=lambda t: (-t[1].shape[0], -t[1].shape[1])):
        if x + q.shape[1] > WD: x, y, h = 0, y + h + 1, 0
        place[k] = (x, y); x += q.shape[1] + 1; h = max(h, q.shape[0])
    out = np.zeros((y + h, WD, 4), np.uint8)
    for k, q in cuts.items(): X, Y = place[k]; out[Y:Y + q.shape[0], X:X + q.shape[1]] = q
    ix = np.zeros(out.shape[:2], np.uint8); on = out[..., 3] > 0; ix[on] = cKDTree(PAL).query(out[on][:, :3])[1] + 1; P = Image.fromarray(ix, 'P'); P.putpalette([0, 0, 0] + [int(c) for q in PAL for c in q]); png = GAME + 'assets/foes/spit3.png'; P.save(png, optimize=True, transparency=0)
    ver = hashlib.md5(open(png, 'rb').read()).hexdigest()[:6]; js = lambda q: json.dumps(q, ensure_ascii=False, separators=(',', ':')); rec = ACTS['back'][2] + ACTS['fill'][2]
    box = lambda C: {v: [[*place[k], int(w), int(h_), int(dx), int(dy)] for k, w, h_, dx, dy in C[v]] for v in V}
    art = dict(src=f'assets/foes/spit3.png?v={ver}', views=V, **{k: q for k, q in A.items() if k not in ('back', 'fill')}, recover=[A['back'][0], A['back'][1] + A['fill'][1]], fall=1.05, stride=40, times={**{k: q[2] for k, q in ACTS.items() if q[2] and k not in ('back', 'fill')}, 'recover': rec},
               skull={v: 7 for v in V}, turn={v: 1 for v in V}, upright=0, track=T, cut=box(cut), loose=dict(turns=24, cut=box(loose)))
    art = json.loads(json.dumps(art, default=int)); body = ',\n'.join(f'  {k}: ' + (js(q) if k not in ('track', 'cut') else '{\n' + ',\n'.join(f'    {v}: {js(w)}' for v, w in q.items()) + ' }') for k, q in art.items())
    open(GAME + 'js/spit-art.js', 'w').write(f"""// Собрано tools/plevun/anim.py — руками не править. Движения Плевуна: восемь ракурсов без зеркала.
// cut — где кадр на листе и как он стоит от ног: [x, y, ширина, высота, dx, dy]; track — [голова x, y, грудь x, y, наклон головы, наклон груди] от ног, градусы на экране; loose — отлетевшая голова, полный оборот.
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
