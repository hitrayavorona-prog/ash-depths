"""Кузница спрайтов, часть 2: съёмка Blender -> чёткие пиксели в палитре игры. Запуск: python pixel.py dead.json выход лист.png
Каждая точка: кожа или ткань — большинством, оттенок — по своей лесенке палитры, тёмный контур снаружи и на перекрытиях тела."""
import json, sys, os, glob
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
C = json.load(open(sys.argv[1])); D = sys.argv[2]; OUT = sys.argv[3]; meta = json.load(open(D + '/meta.json')); S = C['size']; K = C['super']; P = C.get('pixel', {})
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)); RAMP = [np.array([hx(c) for c in C['ramps'][k]]) for k in ('skin', 'cloth')]; INK = np.array(hx(C['outline']))
TH = None
def read16(f):
    import bpy; i = bpy.data.images.load(f); i.colorspace_settings.name = 'Non-Color'; a = np.empty(i.size[0] * i.size[1] * 4, np.float32); i.pixels.foreach_get(a); w, h = i.size; bpy.data.images.remove(i); return a.reshape(h, w, 4)[::-1]
def cell(a): return a.reshape(S, K, S, K, *a.shape[2:]).swapaxes(1, 2).reshape(S, S, K * K, *a.shape[2:])
def shares():
    """Какую долю занимает каждый оттенок лесенки в образцах утверждённого спрайта (контур не считаем)."""
    n = [np.ones(len(r)) for r in RAMP]; al = np.concatenate(RAMP + [INK[None]]).astype(float)
    for f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), C['ref'])):
        a = np.asarray(Image.open(f).convert('RGBA')).reshape(-1, 4); a = a[a[:, 3] > 127][:, :3].astype(float); i = ((a[:, None] - al[None]) ** 2).sum(-1).argmin(1); c = np.bincount(i, minlength=len(al)); n[0] += c[:len(RAMP[0])]; n[1] += c[len(RAMP[0]):-1]
    return [x / x.sum() for x in n]
def frame(vf):
    v, f, TH = vf; b = f'{D}/{v}_{f:02}_'; L = cell(read16(b + 'lum.png')); M = cell(read16(b + 'map.png')); al = L[..., 3] > .5; cov = al.mean(-1); on = cov >= P.get('cover', .42)
    n = np.maximum(al.sum(-1), 1); cl = (np.where(al, M[..., 0], 0).sum(-1) / n) > .5; dp = np.where(al, M[..., 1], np.nan)
    with np.errstate(all='ignore'):
        import warnings; warnings.simplefilter('ignore'); z = np.nanmedian(dp, -1); same = al & (np.abs(M[..., 1] - z[..., None]) < .012)      # в точке берём только ближнюю часть тела
    lum = np.where(same, L[..., 0], 0).sum(-1) / np.maximum(same.sum(-1), 1); lum = np.clip(lum, 0, 1) ** P.get('gamma', .8)
    if TH is None: return lum[on & ~cl], lum[on & cl]
    img = np.zeros((S, S, 4), np.uint8)
    for k in (0, 1): m = on & (cl == bool(k)); img[m, :3] = RAMP[k][np.clip(np.searchsorted(TH[k], lum[m]), 0, len(RAMP[k]) - 1)]
    img[on & ~cl & (lum < P.get('ink', .04)), :3] = INK                                       # глазницы, пасть
    img[on, 3] = 255; zz = np.where(on, z, 9.0); pad = lambda a, c: np.pad(a, 1, constant_values=c); Zp = pad(zz, 9.0); near = np.minimum.reduce([Zp[:-2, 1:-1], Zp[2:, 1:-1], Zp[1:-1, :-2], Zp[1:-1, 2:]])
    back = on & (zz - near > P.get('step', .016)); img[back, :3] = INK                                     # дальняя часть у края ближней — в контур
    o = pad(on, False); edge = ~on & (o[:-2, 1:-1] | o[2:, 1:-1] | o[1:-1, :-2] | o[1:-1, 2:]); img[edge] = (*INK, 255)
    if P.get('edge_soft'):                                                                                  # со стороны света контур — тёмный оттенок самого тела, а не чёрный: силуэт тоньше
        c = pad(cl, False); lit = edge & (o[2:, 1:-1] | o[1:-1, 2:]) & ~o[:-2, 1:-1]; w = np.where(o[2:, 1:-1], c[2:, 1:-1], c[1:-1, 2:]); img[lit & ~w, :3] = RAMP[0][0]; img[lit & w, :3] = RAMP[1][0]
    return img
if __name__ == '__main__':
    J = [(v, f) for v in meta['views'] for f in range(meta['frames'])]
    with ProcessPoolExecutor(4) as ex:
        L = list(ex.map(frame, [(*j, None) for j in J], chunksize=4)); TH = [np.quantile(np.concatenate([l[k] for l in L]), np.cumsum(s)[:-1]) for k, s in enumerate(shares())]      # пороги общие на все кадры: тон не мигает
        R = list(ex.map(frame, [(*j, TH) for j in J], chunksize=4))
    W = np.zeros((S * len(meta['views']), S * meta['frames'], 4), np.uint8)
    for (v, f), im in zip(J, R): r = meta['views'].index(v); W[r * S:r * S + S, f * S:f * S + S] = im
    Image.fromarray(W).save(OUT, optimize=True); print(OUT, W.shape, 'цветов', len(np.unique(W[W[..., 3] > 0][:, :3], axis=0)))
