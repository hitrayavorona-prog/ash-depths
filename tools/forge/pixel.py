"""Кузница спрайтов, часть 2: съёмка Blender -> рисованные пиксели. Запуск: python pixel.py dead.json выход лист.png
Свет, рёбра, складки и контур рисуются здесь, а не в Blender. Рисунок закреплён за местом на теле, поэтому не плывёт; оттенок точки меняется, только если перемена заметна (нет мерцания)."""
import json, sys, os, glob, math
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
from scipy.spatial import cKDTree
from scipy import ndimage as ni
C = json.load(open(sys.argv[1])); D = sys.argv[2]; OUT = sys.argv[3]; HERE = os.path.dirname(os.path.abspath(sys.argv[1])); meta = json.load(open(D + '/meta.json')); S = C['size']; K = C['super']; P = C['pixel']; AN = meta['anims']
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)); RAMP = [np.array([hx(c) for c in C['ramps'][k]]) for k in ('skin', 'cloth')]; INK = np.array(hx(C['outline'])); PAL = np.concatenate(RAMP + [INK[None]]).astype(float); N0 = len(RAMP[0]); IK = len(PAL) - 1
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-6); LD = unit(np.array(P['light'], float)); nearest = lambda a: ((a[..., None, :3].astype(float) - PAL) ** 2).sum(-1).argmin(-1)
CLOTH, TORSO, HEAD, ARML, ARMR, LEGL, LEGR = range(7)
def read16(f):
    import bpy; i = bpy.data.images.load(f); i.colorspace_settings.name = 'Non-Color'; a = np.empty(i.size[0] * i.size[1] * 4, np.float32); i.pixels.foreach_get(a); w, h = i.size; bpy.data.images.remove(i); return a.reshape(h, w, 4)[::-1]
cell = lambda a: a.reshape(S, K, S, K, *a.shape[2:]).swapaxes(1, 2).reshape(S, S, K * K, *a.shape[2:])
def shares():
    """Доля каждого оттенка в утверждённом спрайте — по ней ставим пороги, чтобы тон совпал."""
    c = np.ones(IK + 1)
    for f in glob.glob(os.path.join(HERE, C['ref'])):
        a = np.asarray(Image.open(f).convert('RGBA')).copy()
        if C.get('heads'): a[heads(os.path.basename(f)[5:-4])[0] >= 0] = 0      # лицо берётся готовым, тело считаем без него
        c += np.bincount(nearest(a[a[..., 3] > 127]), minlength=IK + 1)
    return [c[:N0] / c[:N0].sum(), c[N0:IK] / c[N0:IK].sum()]
def paint(p, kind):
    """Роспись тела по координатам прямой стойки: x — влево от фигуры, y — назад, z — вверх. Возвращает часть тела и добавку к яркости."""
    x, y, z = p[..., 0], p[..., 1], p[..., 2]; ax = np.abs(x); part = np.full(x.shape, TORSO); t = np.zeros(x.shape); B = C['paint']
    part[(ax > .19) & (z > 1)] = ARML; part[(part == ARML) & (x < 0)] = ARMR; leg = (z < .72); part[leg] = LEGL; part[leg & (x < 0)] = LEGR; part[(kind > .25) & (kind < .75)] = HEAD
    q = part == TORSO; r = B['ribs']; rz = z + r['slant'] * (y - .05); m = q & (rz > r['z'][0]) & (rz < r['z'][1]) & (ax > r['x'][0]) & (ax < r['x'][1]); t[m] += r['power'] * (np.sin(2 * math.pi * (rz[m] - r['z'][0]) / r['step']) > r['thin']) - r['gap']; t[q & (z < r['z'][0])] -= B['belly']; t[q] -= B.get('torso', 0)          # рёбра и впалый живот
    m = q & (ax < .02) & (y > .1); t[m] += .12 * np.sign(np.sin(2 * math.pi * z[m] / .07)); m = q & (np.abs(ax - .085) < .03) & (y > .12) & (z > 1.08); t[m] += B['blade']                                           # позвонки, лопатки
    rnd = lambda s, k: np.modf(np.abs(np.sin(np.floor(p / s + k).astype(int) @ np.array([12.99, 78.23, 37.72]) + k) * 43758.5))[0]
    if B.get('grain'): a_, b_ = rnd(.066, .3), rnd(.12, .7); t += (B['grain'] * (a_ - .5) + B.get('blotch', 0) * (b_ - .5) - B.get('sore', 0) * (a_ > .93)) * (part != HEAD) * (kind < .25)      # пятна и язвы: случайные, но намертво привязаны к телу
    limb = (part >= ARML); j = np.where(part <= ARMR, np.minimum(np.abs(ax - .43), np.abs(ax - .72)), np.minimum(np.abs(z - .418), np.abs(z - .1))); t[limb] += (B['joint'] * np.exp(-(j / .04) ** 2) - B['joint'] * .35)[limb]           # костяшки суставов светлее
    a, b = np.array(B['sash']['a']), np.array(B['sash']['b']); e = (b - a) / np.linalg.norm(b - a); d = (x - a[0]) * e[1] - (z - a[1]) * e[0]; al = (x - a[0]) * e[0] + (z - a[1]) * e[1]; w = B['sash']['width'] * (1 + .5 * np.clip(al / .35, 0, 1)); sash = q & (np.abs(d) < w) & (al > -.06); belt = q & (z < B['belt'])
    t[sash] = .10 * np.sin(d[sash] / w[sash] * 5) - .1 + B.get('weave', 0) * (rnd(.062, .1)[sash] - .5); t[belt] = -.12 * (np.sin(z[belt] * 150) > .2)
    sk = kind > .75; th = np.arctan2(x, -(y - .05)); n = C['flesh']['skirt']['strips']; h = np.clip((C['flesh']['skirt']['z'] - z) / .3, 0, 1); t[sk] = (-B['fold'] * (np.cos(n * th) < -.6) * (.5 + h) + .08 * np.cos(n * th) + .10 * np.sin(3 * th + 1) - .28 * (h < .12) + B.get('weave', 0) * (rnd(.062, .1) - .5) + B.get('stain', 0) * (rnd(.13, .4) - .5) - .3 * (h > .8) * (rnd(.062, .9) > .5))[sk]                       # складки по полосам, тёмный пояс
    part[sk | sash | belt] = CLOTH; return part, t
def snap(v, th=.62, loop=True):
    """Плавная величина по кругу -> целые точки без дрожания: шаг меняется, только когда уход больше 0.62."""
    r = np.round(v[0]); o = np.zeros(len(v))
    for i in range((2 if loop else 1) * len(v)): x = v[i % len(v)]; r = np.round(x) if abs(x - r) > th else r; o[i % len(v)] = r
    return o.astype(int)
def calm(a, ok, loop=True):
    """Точка сменила значение на один кадр и вернулась — если перемена на грани (ok), оставляем как у соседних кадров."""
    for _ in range(2): p, n = np.roll(a, 1, 0), np.roll(a, -1, 0); m = (p == n) & (a != p) & ok; m[[0, -1]] &= loop; a = np.where(m, p, a)
    return a
def view(va):
    """Все кадры одного вида: слой туловища ставим на целые точки, усредняем, считаем яркость."""
    v, an = va; NF, loop = AN[an]['frames'], AN[an]['loop']; ch = np.array([p['chest'] for p in meta['points'][v][an]]); base = ch.mean(0); off = np.stack([snap(ch[:, i] - base[i], .62, loop) - (ch[:, i] - base[i]) for i in (0, 1)], 1); F = []
    for f in range(NF):
        b = f'{D}/{v}_{an}_{f:02}_'; A = read16(b + 'pos.png'); N = read16(b + 'nor.png')[..., :3] * 2 - 1; M = read16(b + 'map.png'); on = A[..., 3] > .5; p = np.stack([(A[..., 0] - .5) / .4, (A[..., 1] - .5) / .4, (A[..., 2] - .1) / .4], -1); part, t = paint(p, M[..., 0]); part[~on] = -1; z = np.where(on, M[..., 1] * 4, 99.)
        low = part >= LEGL; dx, dy = np.round(off[f] * K).astype(int); up = on & ~low; sh = lambda a: np.roll(a, (dy, dx), (0, 1)); U = sh(up); zu = np.where(U, sh(z), 99.); zl = np.where(low, z, 99.); g = zu <= zl; pick = lambda a: np.where(g[..., None] if a.ndim == 3 else g, sh(a), a)
        z = np.minimum(zu, zl); part = np.where(z > 98, -1, pick(part)); L = N @ LD; L = .5 + .5 * L; L = pick(L) + pick(t); p = pick(p)
        pc, zc, Lc, xc = cell(part), cell(z), cell(L), cell(p); cov = (pc >= 0).mean(-1); w = np.stack([((pc == k) * (1 + .6 * (k >= ARML))).sum(-1) for k in range(7)], -1); best = w.argmax(-1); s = pc == best[..., None]; n = np.maximum(s.sum(-1), 1); avg = lambda a: np.where(s, a, 0).sum(-1) / n
        zz = np.where(s, zc, np.nan)
        with np.errstate(all='ignore'):
            import warnings; warnings.simplefilter('ignore'); zz = np.nan_to_num(np.nanmedian(zz, -1), nan=99.)
        F.append(dict(best=best, over=cov - np.where(best == CLOTH, P['cover_cloth'], P['cover']), cov=cov, z=zz, L=avg(Lc), p=np.stack([avg(xc[..., i]) for i in range(3)], -1)))
    ov = np.stack([f['over'] for f in F]); on = calm(ov >= 0, np.abs(ov) < P['calm'], loop)
    for f, o in zip(F, on): f['part'] = np.where(o & (f['cov'] > .15), f['best'], -1)
    mid = np.median([np.median(f['z'][f['part'] == TORSO]) for f in F])
    for f in F:
        o = f['part'] >= 0; z = np.where(o, f['z'], 99.); L = f['L']; Z = np.pad(z, 4, constant_values=99.); sh = np.zeros_like(o)
        for dx, dy in P['shadow']: sh |= Z[4 + dy:4 + dy + S, 4 + dx:4 + dx + S] < z - .09          # тень от того, что ближе и выше: под челюстью, рукой, юбкой
        L = L - P['cast'] * (sh & o) - P['far'] * np.clip((z - mid - .06) / .08, 0, 1) * (f['part'] >= ARML); f['L'] = L; f['off'] = None
    return v, an, F
def tones(part, L, TH): i = np.where(part == CLOTH, N0 + np.searchsorted(TH[1], L), np.searchsorted(TH[0], L)); return np.where(part < 0, -1, i)
def finish(a):
    v, an, F, TH = a; NF, loop = AN[an]['frames'], AN[an]['loop']; PT = meta['points'][v][an]; q = P['hold']
    for f in F: f['i'] = tones(f['part'], f['L'], TH)
    for step in range(0 if loop else 1, (2 if loop else 1) * NF):                              # два круга по циклу: оттенок держится, пока яркость не ушла за порог с запасом
        f, g = F[step % NF], F[(step - 1) % NF]
        for k in range(7):
            m, n = f['part'] == k, g['part'] == k
            if not m.any() or not n.any(): continue
            d, j = cKDTree(g['p'][n]).query(f['p'][m]); old = g['i'][n][j]; L = f['L'][m]; lo, hi = tones(np.full(L.shape, k), L - q, TH), tones(np.full(L.shape, k), L + q, TH); f['i'][m] = np.where(d < .045, np.clip(old, lo, hi), f['i'][m])
    H = bool(C.get('heads')); r, ch = (np.array([q[k] for q in PT]) for k in ('head', 'chest')); c, d = r.mean(0), r - ch; cs = np.stack([snap(ch[:, i] - ch[:, i].mean(), .62, loop) for i in (0, 1)], 1); hp = cs + np.stack([snap(d[:, i] - d[:, i].mean(), .8 if loop else .55, loop) + int(round(c[i])) for i in (0, 1)], 1) + np.array(C.get('head_shift', {}).get(v, [0, 0])); turn = np.array([0 if an == 'walk' else q['ht'] for q in PT]); R = []
    for n, f in enumerate(F):
        part, I = f['part'].copy(), f['i'].copy(); z = np.where(part >= 0, f['z'], 99.)
        nb = lambda a, c: (lambda p: np.stack([p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]]))(np.pad(a, 1, constant_values=c))
        hole = (part < 0) & ((nb(part, -1) >= 0).sum(0) >= 4); lone = (part >= 0) & ((nb(part, -1) >= 0).sum(0) <= 1) & (f['p'][..., 2] < 1.05); I[hole] = IK; part[hole] = CLOTH; part[lone] = -1; I[lone] = -1
        for _ in range(2):                                  # одиночные точки тона — в тон соседей: рисунок пятнами, а не шумом
            Q = nb(I, -1); same = (nb(part, -1) == part) & (Q >= 0); ok = (same & (Q == I)).any(0) | (part < 0) | (same.sum(0) < 2); X = np.where(same, Q, np.nan)
            import warnings; warnings.simplefilter('ignore'); md = np.nanmedian(X, 0); I = np.where(ok, I, np.nan_to_num(np.floor(md), nan=0)).astype(int)
        z[part < 0] = 99.; near = nb(z, 99.).min(0); f.update(I=I, q=part, zz=z, gap=np.where(part >= 0, z - near, 0))
    Q, I3 = np.stack([f['q'] for f in F]), np.stack([f['I'] for f in F]); I3 = calm(I3, (Q == np.roll(Q, 1, 0)) & (Q == np.roll(Q, -1, 0)) & (Q >= 0), loop); gap = np.stack([f['gap'] for f in F]); back = calm(gap > P['step'], (gap > P['step'] * .45) & (gap < P['step'] * 2.2), loop); LN = []
    for f in F:
        part, z = f['q'], f['zz']; Np, Nz, arm = nb(part, -1), nb(z, 99.), nb(np.abs(f['p'][..., 0]) > .24, False); LN.append(((Np != part) & (Np >= 0) & (Nz < z - .012) & ((Np >= LEGL) | (Np == CLOTH) | (arm & (Np != HEAD)))).any(0) & (part >= 0))      # тонкая тёмная линия там, где рука или нога лежит поверх тела
    LN = calm(np.stack(LN), Q >= 0, loop)
    for n, f in enumerate(F):
        part, I, line = f['q'].copy(), I3[n].copy(), LN[n]; I[line] = np.where(part[line] == CLOTH, N0, 1); I[(part >= 0) & back[n]] = IK      # дальняя часть у края ближней — в контур
        if H:
            hi, (ax, ay) = heads(v, turn[n] * SIDE[v]); y, x = np.nonzero(hi >= 0); X, Y = x - ax + hp[n][0], y - ay + hp[n][1]; k = (X >= 0) & (X < S) & (Y >= 0) & (Y < S); x, y, X, Y = x[k], y[k], X[k], Y[k]; I[part == HEAD] = -1; part[part == HEAD] = -1; zh = np.median(f['z'][f['part'] == HEAD]) if (f['part'] == HEAD).any() else 0; free = ~((f['part'][Y, X] >= ARML) & (f['z'][Y, X] < zh - .1)); I[Y[free], X[free]] = hi[y, x][free]; part[Y[free], X[free]] = HEAD
        o = part >= 0; edge = ~o & (nb(o & ~((part == HEAD) & (I == IK)), False)).any(0); I[edge] = IK; im = np.zeros((S, S, 4), np.uint8); a = I >= 0; im[a, :3] = PAL[I[a]]; im[a, 3] = 255; R.append(im)
    tr = [[*map(int, hp[n]), *map(int, np.round(cs[n] + ch.mean(0))), PT[n]['ht'], PT[n]['ct']] for n in range(NF)]; return v, an, R, tr
SIDE = dict(s=0, se=.7, e=1, ne=.7, n=0, nw=-.7, w=-1, sw=-.7)      # какая доля наклона головы видна в этом ракурсе как поворот рисунка
def heads(v, deg=0):
    """Лицо — из утверждённого спрайта: готовый рисунок ставится на точку головы целыми пикселями и потому не дрожит."""
    h = C['heads']; k = v if v in h else {'w': 'e', 'sw': 'se', 'nw': 'ne'}[v]; flip = k != v; a = np.asarray(Image.open(os.path.join(HERE, 'ref', f'view_{v}.png')).convert('RGBA')); W = a.shape[1]; I = np.full(a.shape[:2], -1); q = nearest(a)
    for y, (x0, x1) in enumerate(h[k]['rows'], h[k]['top']):
        if flip: x0, x1 = W - 1 - x1, W - 1 - x0
        I[y, x0:x1 + 1] = np.where(a[y, x0:x1 + 1, 3] > 127, q[y, x0:x1 + 1], -1)
    ax, ay = h[k]['at']; ax = (W - 1 - ax) if flip else ax; deg = round(deg / 7.5) * 7.5
    if abs(deg) < 7: return I, (ax, ay)
    o = np.pad(I >= 0, 1); out = ~o[1:-1, 1:-1]; near = np.pad(out, 1, constant_values=True); I = np.where((I == IK) & (near[:-2, 1:-1] | near[2:, 1:-1] | near[1:-1, :-2] | near[1:-1, 2:]), -1, I)      # внешний контур снимаем — после поворота он рисуется заново
    B = I
    for _ in range(3):                                      # увеличение по правилу Scale2x сохраняет чёткие ступеньки: повёрнутое лицо остаётся пиксельным
        q = np.pad(B, 1, constant_values=-1); u, d_, l, r = q[:-2, 1:-1], q[2:, 1:-1], q[1:-1, :-2], q[1:-1, 2:]; N_ = np.zeros((B.shape[0] * 2, B.shape[1] * 2), int); N_[::2, ::2] = np.where((l == u) & (l != d_) & (u != r), u, B); N_[::2, 1::2] = np.where((u == r) & (u != l) & (r != d_), r, B); N_[1::2, ::2] = np.where((d_ == l) & (d_ != r) & (l != u), l, B); N_[1::2, 1::2] = np.where((r == d_) & (r != u) & (d_ != l), d_, B); B = N_
    a_ = math.radians(deg); y, x = np.mgrid[-20:21, -20:21]; X = np.floor((ax + .5 + x * math.cos(a_) + y * math.sin(a_)) * 8).astype(int); Y = np.floor((ay + .5 - x * math.sin(a_) + y * math.cos(a_)) * 8).astype(int); ok = (X >= 0) & (Y >= 0) & (X < B.shape[1]) & (Y < B.shape[0]); return np.where(ok, B[np.clip(Y, 0, B.shape[0] - 1), np.clip(X, 0, B.shape[1] - 1)], -1), (20, 20)
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as ex:
        V = list(ex.map(view, [(v, a) for v in meta['views'] for a in AN])); W_ = [F for _, a, F in V if a == 'walk'] or [F for *_, F in V]
        L = [np.concatenate([f['L'][(f['part'] == CLOTH) if c else (f['part'] > CLOTH) & ((f['part'] != HEAD) | (not C.get('heads')))] for F in W_ for f in F]) for c in (0, 1)]; TH = [np.quantile(L[k], np.cumsum(s)[:-1]) for k, s in enumerate(shares())]; R = {(v, a): (r, tr) for v, a, r, tr in ex.map(finish, [(v, a, F, TH) for v, a, F in V])}
    n = sum(a['frames'] for a in AN.values()); W = np.zeros((S * len(meta['views']), S * n, 4), np.uint8); x = 0; J = dict(cell=S, feet=C['feet'], rows=meta['views'], cycle_px=meta['cycle_px'], anims={}, track={v: [] for v in meta['views']}, contact=meta['contact'])      # track — голова x, y, грудь x, y, наклон головы, наклон груди: сюда крепятся стрелы
    for a, q in AN.items():
        J['anims'][a] = dict(q, start=x)
        for r, v in enumerate(meta['views']):
            for f, im in enumerate(R[v, a][0]): W[r * S:r * S + S, (x + f) * S:(x + f) * S + S] = im
            J['track'][v] += R[v, a][1]
        x += q['frames']
    Image.fromarray(W).save(OUT, optimize=True); json.dump(J, open(OUT.rsplit('.', 1)[0] + '.json', 'w')); print(OUT, W.shape, 'цветов', len(np.unique(W[W[..., 3] > 0][:, :3], axis=0)))
