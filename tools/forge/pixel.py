"""Кузница спрайтов, часть 2: съёмка Blender -> рисованные пиксели. Запуск: python pixel.py dead.json выход лист.png
Свет, рёбра, складки и контур рисуются здесь, а не в Blender. Рисунок закреплён за местом на теле, поэтому не плывёт; оттенок точки меняется, только если перемена заметна (нет мерцания)."""
import json, sys, os, glob, math
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
from scipy.spatial import cKDTree
from scipy import ndimage as ni
C = json.load(open(sys.argv[1])); D = sys.argv[2]; OUT = sys.argv[3]; HERE = os.path.dirname(os.path.abspath(sys.argv[1])); meta = json.load(open(D + '/meta.json')); S = C['size']; K = C['super']; P = C['pixel']; NF = meta['frames']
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
    if B.get('grain'): c = np.floor(p / .05).astype(int); t += B['grain'] * (np.modf(np.abs(np.sin(c @ np.array([12.99, 78.23, 37.72])) * 43758.5))[0] - .5) * (part != HEAD) * (kind < .25)      # пятна и язвы: случайные, но намертво привязаны к телу
    limb = (part >= ARML); j = np.where(part <= ARMR, np.minimum(np.abs(ax - .43), np.abs(ax - .72)), np.minimum(np.abs(z - .418), np.abs(z - .1))); t[limb] += (B['joint'] * np.exp(-(j / .04) ** 2) - B['joint'] * .35)[limb]           # костяшки суставов светлее
    a, b = np.array(B['sash']['a']), np.array(B['sash']['b']); e = (b - a) / np.linalg.norm(b - a); d = (x - a[0]) * e[1] - (z - a[1]) * e[0]; al = (x - a[0]) * e[0] + (z - a[1]) * e[1]; w = B['sash']['width'] * (1 + .5 * np.clip(al / .35, 0, 1)); sash = q & (np.abs(d) < w) & (al > -.06); belt = q & (z < B['belt'])
    t[sash] = .10 * np.sin(d[sash] / w[sash] * 5) - .1; t[belt] = -.12 * (np.sin(z[belt] * 150) > .2)
    sk = kind > .75; th = np.arctan2(x, -(y - .05)); n = C['flesh']['skirt']['strips']; h = np.clip((C['flesh']['skirt']['z'] - z) / .3, 0, 1); t[sk] = (-B['fold'] * (np.cos(n * th) < -.6) * (.5 + h) + .08 * np.cos(n * th) + .10 * np.sin(3 * th + 1) - .28 * (h < .12))[sk]                       # складки по полосам, тёмный пояс
    part[sk | sash | belt] = CLOTH; return part, t
def snap(v, th=.62):
    """Плавная величина по кругу -> целые точки без дрожания: шаг меняется, только когда уход больше 0.62."""
    r = np.round(v[0]); o = np.zeros(len(v))
    for i in range(2 * len(v)): x = v[i % len(v)]; r = np.round(x) if abs(x - r) > th else r; o[i % len(v)] = r
    return o.astype(int)
def calm(a, ok):
    """Точка сменила значение на один кадр и вернулась — если перемена на грани (ok), оставляем как у соседних кадров."""
    for _ in range(2): p, n = np.roll(a, 1, 0), np.roll(a, -1, 0); a = np.where((p == n) & (a != p) & ok, p, a)
    return a
def view(v):
    """Все кадры одного вида: слой туловища ставим на целые точки, усредняем, считаем яркость."""
    ch = np.array([p['chest'] for p in meta['points'][v]]); base = ch.mean(0); off = np.stack([snap(ch[:, i] - base[i]) - (ch[:, i] - base[i]) for i in (0, 1)], 1); F = []
    for f in range(NF):
        b = f'{D}/{v}_{f:02}_'; A = read16(b + 'pos.png'); N = read16(b + 'nor.png')[..., :3] * 2 - 1; M = read16(b + 'map.png'); on = A[..., 3] > .5; p = np.stack([(A[..., 0] - .5) / .4, (A[..., 1] - .5) / .4, (A[..., 2] - .1) / .4], -1); part, t = paint(p, M[..., 0]); part[~on] = -1; z = np.where(on, M[..., 1] * 4, 99.)
        low = part >= LEGL; dx, dy = np.round(off[f] * K).astype(int); up = on & ~low; sh = lambda a: np.roll(a, (dy, dx), (0, 1)); U = sh(up); zu = np.where(U, sh(z), 99.); zl = np.where(low, z, 99.); g = zu <= zl; pick = lambda a: np.where(g[..., None] if a.ndim == 3 else g, sh(a), a)
        z = np.minimum(zu, zl); part = np.where(z > 98, -1, pick(part)); L = N @ LD; L = .5 + .5 * L; L = pick(L) + pick(t); p = pick(p)
        pc, zc, Lc, xc = cell(part), cell(z), cell(L), cell(p); cov = (pc >= 0).mean(-1); w = np.stack([((pc == k) * (1 + .6 * (k >= ARML))).sum(-1) for k in range(7)], -1); best = w.argmax(-1); s = pc == best[..., None]; n = np.maximum(s.sum(-1), 1); avg = lambda a: np.where(s, a, 0).sum(-1) / n
        zz = np.where(s, zc, np.nan)
        with np.errstate(all='ignore'):
            import warnings; warnings.simplefilter('ignore'); zz = np.nan_to_num(np.nanmedian(zz, -1), nan=99.)
        F.append(dict(best=best, over=cov - np.where(best == CLOTH, P['cover_cloth'], P['cover']), cov=cov, z=zz, L=avg(Lc), p=np.stack([avg(xc[..., i]) for i in range(3)], -1)))
    ov = np.stack([f['over'] for f in F]); on = calm(ov >= 0, np.abs(ov) < P['calm'])
    for f, o in zip(F, on): f['part'] = np.where(o & (f['cov'] > .15), f['best'], -1)
    mid = np.median([f['z'][f['part'] == TORSO].mean() for f in F])
    for f in F:
        o = f['part'] >= 0; z = np.where(o, f['z'], 99.); L = f['L']; Z = np.pad(z, 4, constant_values=99.); sh = np.zeros_like(o)
        for dx, dy in P['shadow']: sh |= Z[4 + dy:4 + dy + S, 4 + dx:4 + dx + S] < z - .09          # тень от того, что ближе и выше: под челюстью, рукой, юбкой
        L = L - P['cast'] * (sh & o) - P['far'] * np.clip((z - mid - .06) / .08, 0, 1) * (f['part'] >= ARML); f['L'] = L; f['off'] = None
    return v, F
def tones(part, L, TH): i = np.where(part == CLOTH, N0 + np.searchsorted(TH[1], L), np.searchsorted(TH[0], L)); return np.where(part < 0, -1, i)
def finish(a):
    v, F, TH = a; G = [None] * NF; q = P['hold']
    for f in F: f['i'] = tones(f['part'], f['L'], TH)
    for step in range(2 * NF):                              # два круга по циклу: оттенок держится, пока яркость не ушла за порог с запасом
        f, g = F[step % NF], F[(step - 1) % NF]
        for k in range(7):
            m, n = f['part'] == k, g['part'] == k
            if not m.any() or not n.any(): continue
            d, j = cKDTree(g['p'][n]).query(f['p'][m]); old = g['i'][n][j]; L = f['L'][m]; lo, hi = tones(np.full(L.shape, k), L - q, TH), tones(np.full(L.shape, k), L + q, TH); f['i'][m] = np.where(d < .045, np.clip(old, lo, hi), f['i'][m])
    H = heads(v) if C.get('heads') else None; r = np.array([p['head'] for p in meta['points'][v]]); ch = np.array([p['chest'] for p in meta['points'][v]]); c, d = r.mean(0), r - ch; hp = np.stack([snap(ch[:, i] - ch[:, i].mean()) + snap(d[:, i] - d[:, i].mean(), .8) + int(round(c[i])) for i in (0, 1)], 1) + np.array(C.get('head_shift', {}).get(v, [0, 0])); R = []
    for n, f in enumerate(F):
        part, I = f['part'].copy(), f['i'].copy(); z = np.where(part >= 0, f['z'], 99.)
        nb = lambda a, c: (lambda p: np.stack([p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]]))(np.pad(a, 1, constant_values=c))
        hole = (part < 0) & ((nb(part, -1) >= 0).sum(0) >= 4); lone = (part >= 0) & ((nb(part, -1) >= 0).sum(0) <= 1) & (f['p'][..., 2] < 1.05); I[hole] = IK; part[hole] = CLOTH; part[lone] = -1; I[lone] = -1
        for _ in range(2):                                  # одиночные точки тона — в тон соседей: рисунок пятнами, а не шумом
            Q = nb(I, -1); same = (nb(part, -1) == part) & (Q >= 0); ok = (same & (Q == I)).any(0) | (part < 0) | (same.sum(0) < 2); X = np.where(same, Q, np.nan)
            import warnings; warnings.simplefilter('ignore'); md = np.nanmedian(X, 0); I = np.where(ok, I, np.nan_to_num(np.floor(md), nan=0)).astype(int)
        z[part < 0] = 99.; near = nb(z, 99.).min(0); f.update(I=I, q=part, zz=z, gap=np.where(part >= 0, z - near, 0))
    Q, I3 = np.stack([f['q'] for f in F]), np.stack([f['I'] for f in F]); I3 = calm(I3, (Q == np.roll(Q, 1, 0)) & (Q == np.roll(Q, -1, 0)) & (Q >= 0)); gap = np.stack([f['gap'] for f in F]); back = calm(gap > P['step'], (gap > P['step'] * .45) & (gap < P['step'] * 2.2)); LN = []
    for f in F:
        part, z = f['q'], f['zz']; Np, Nz, arm = nb(part, -1), nb(z, 99.), nb(np.abs(f['p'][..., 0]) > .24, False); LN.append(((Np != part) & (Np >= 0) & (Nz < z - .012) & ((Np >= LEGL) | (Np == CLOTH) | (arm & (Np != HEAD)))).any(0) & (part >= 0))      # тонкая тёмная линия там, где рука или нога лежит поверх тела
    LN = calm(np.stack(LN), Q >= 0)
    for n, f in enumerate(F):
        part, I, line = f['q'].copy(), I3[n].copy(), LN[n]; I[line] = np.where(part[line] == CLOTH, N0, 1); I[(part >= 0) & back[n]] = IK      # дальняя часть у края ближней — в контур
        if H is not None:
            hi, (ax, ay) = H; y, x = np.nonzero(hi >= 0); X, Y = x - ax + hp[n][0], y - ay + hp[n][1]; k = (X >= 0) & (X < S) & (Y >= 0) & (Y < S); x, y, X, Y = x[k], y[k], X[k], Y[k]; I[part == HEAD] = -1; part[part == HEAD] = -1; zh = np.median(f['z'][f['part'] == HEAD]) if (f['part'] == HEAD).any() else 0; free = ~((f['part'][Y, X] >= ARML) & (f['z'][Y, X] < zh - .1)); I[Y[free], X[free]] = hi[y, x][free]; part[Y[free], X[free]] = HEAD
        o = part >= 0; edge = ~o & (nb(o & ~((part == HEAD) & (I == IK)), False)).any(0); I[edge] = IK; im = np.zeros((S, S, 4), np.uint8); a = I >= 0; im[a, :3] = PAL[I[a]]; im[a, 3] = 255; R.append(im)
    return v, R
def heads(v):
    """Лицо — из утверждённого спрайта: готовый рисунок ставится на точку головы целыми пикселями и потому не дрожит."""
    h = C['heads']; k = v if v in h else {'w': 'e', 'sw': 'se', 'nw': 'ne'}[v]; flip = k != v; a = np.asarray(Image.open(os.path.join(HERE, 'ref', f'view_{v}.png')).convert('RGBA')); W = a.shape[1]; I = np.full(a.shape[:2], -1); q = nearest(a)
    for y, (x0, x1) in enumerate(h[k]['rows'], h[k]['top']):
        if flip: x0, x1 = W - 1 - x1, W - 1 - x0
        I[y, x0:x1 + 1] = np.where(a[y, x0:x1 + 1, 3] > 127, q[y, x0:x1 + 1], -1)
    ax, ay = h[k]['at']; return I, ((W - 1 - ax) if flip else ax, ay)
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as ex:
        V = list(ex.map(view, meta['views'])); L = [np.concatenate([f['L'][(f['part'] == CLOTH) if c else (f['part'] > CLOTH) & ((f['part'] != HEAD) | (not C.get('heads')))] for _, F in V for f in F]) for c in (0, 1)]; TH = [np.quantile(L[k], np.cumsum(s)[:-1]) for k, s in enumerate(shares())]; R = dict(ex.map(finish, [(v, F, TH) for v, F in V]))
    W = np.zeros((S * len(meta['views']), S * NF, 4), np.uint8)
    for r, v in enumerate(meta['views']):
        for f, im in enumerate(R[v]): W[r * S:r * S + S, f * S:f * S + S] = im
    Image.fromarray(W).save(OUT, optimize=True); print(OUT, W.shape, 'цветов', len(np.unique(W[W[..., 3] > 0][:, :3], axis=0)))
