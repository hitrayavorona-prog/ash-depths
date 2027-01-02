"""Тяжёлая походка зелёного Плевуна: из принятых кадров (spit.png, spit-art.js) — лист для игры. Запуск: python shag.py
Принятый рисунок и остальные движения не меняются ни на точку; добавляется движение heavy: те же 12 положений ног, по два кадра на каждое.
Фаза: 0 и .5 — нога встала (кадры 0 и 6 ходьбы). Осел быстро, выжимается медленно; вес — на опорной ноге; живот и наросты догоняют корпус. Ступни стоят, голова не мнётся."""
import json, math, os, re, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage as ni
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; GAME = HERE + '../../crypt/'; N = 24; S, FX0, FY0 = 128, 64, 108
VX = [0, .7, 1, .7, 0, -.7, -1, -.7]; VY = [1, .7, 0, -.7, -1, -.7, 0, .7]; LAT = [1, .7, 0, -.7, -1, -.7, 0, .7]   # куда на экране «вперёд» и «вбок» от взгляда
def sink(u):
    u %= 1; return math.sin(math.pi / 2 * min(1, (u + .1) / .28)) if u < .18 else math.cos(math.pi / 2 * min(1, (u - .18) / .6)) ** 1.2 if u < .78 else 0 if u < .9 else .59 * (u - .9) / .1
def phase(c):
    t = c / N; s = sink(2 * t); late = sink(2 * t - .18); side = lambda q: -math.sin(2 * math.pi * q); push = max(0, math.sin(2 * math.pi * (2 * t - .55)))      # push — наваливается вперёд перед тем, как ступить
    return dict(up=3 - 8 * s, fwd=3 * push - 1.5 * s, lat=3.4 * side(t), wide=.985 + .085 * s, belly=(3.2 * (side(t - .09) - side(t)), 4.6 * (late - s) + 1.8 * late), lump=(4 * (side(t - .12) - side(t)), 4 * (late - s) + .8 * late))
def warp(P, cx, cy, R, mv):
    yy, xx = np.mgrid[0:S, 0:S]; d = np.hypot(yy - cy, xx - cx) / R; w = np.clip(1.3 * (1 - d ** 2), 0, 1); Q = P.copy(); m = d < 1
    Q[m] = P[np.clip(np.round(yy - mv[1] * w).astype(int), 0, S - 1), np.clip(np.round(xx - mv[0] * w).astype(int), 0, S - 1)][m]; return Q
def step(a, r, head, q):
    """Кадр S×S, ступни в FX0, FY0. Возвращает кадр и сдвиг головы."""
    hx, hy = head; lat, fwd = q['lat'] * LAT[r], q['fwd'] * VX[r]; yy, xx = np.mgrid[0:S, 0:S]; P = a
    R_, G_, B_ = [P[..., i].astype(int) for i in range(3)]; green = (P[..., 3] > 0) & (G_ > R_ * 1.15) & (G_ > B_ * 1.5)
    if r not in (3, 4, 5): P = warp(P, FX0 + 9 * VX[r], FY0 - 21, 19, (q['belly'][0] * LAT[r], q['belly'][1]))      # живот: со спины не виден
    L, n = ni.label(ni.binary_closing(green & (yy < FY0 - 40), np.ones((3, 3))))                                      # наросты на горбу
    for k in range(1, n + 1):
        y, x = np.nonzero(L == k)
        if len(y) > 30: P = warp(P, x.mean(), y.mean(), 1.4 * math.sqrt(len(y) / math.pi) + 4, (q['lump'][0] * LAT[r], q['lump'][1]))
    keep = np.hypot(yy - FY0 - hy, xx - FX0 - hx) < (11.5 if r not in (3, 4, 5) else 7); P = P.copy(); P[keep] = a[keep]   # лицо принято — не трогаем
    lo, hb = 5, max(16, -hy - 11); up = q['up'] - q['fwd'] * VY[r] * .35; top = hb + up; H = FY0 - yy[:, 0]; src = np.where(H <= lo, H, np.where(H >= top, H - up, lo + (H - lo) * (hb - lo) / (top - lo)))
    dx = np.round((fwd + lat) * np.clip((H - 3) / 34, 0, 1) ** 1.1).astype(int); body = np.clip((H - lo) / 8, 0, 1) * np.clip((top + 1 - H) / 8, 0, 1); w = 1 + (q['wide'] - 1) * body; cx = FX0 + hx * .3
    Q = P[np.clip(np.round(FY0 - src[:, None]).astype(int), 0, S - 1), np.clip(np.round(cx + (xx - dx[:, None] - cx) / w[:, None]).astype(int), 0, S - 1)].copy()
    on = np.pad(Q[..., 3] > 0, 1); edge = on[1:-1, 1:-1] & ~(on[:-2, 1:-1] & on[2:, 1:-1] & on[1:-1, :-2] & on[1:-1, 2:]); lum = Q[..., :3] @ np.array([.3, .59, .11]); Q[edge & (lum > 40)] = DARK
    return Q, round(fwd + lat), -round(up)
text = open(HERE + 'spit-art.js').read(); i0 = text.index('.art = {') + 7; art = json.loads(re.sub(r'(?m)^(\s*)(\w+):', r'\1"\2":', text[i0:text.rindex('}') + 1])); IMG = np.array(Image.open(HERE + 'spit.png').convert('RGBA'))
pal = np.unique(IMG[IMG[..., 3] > 0], axis=0); DARK = pal[(pal[:, :3] @ np.array([.3, .59, .11])).argmin()]
w0, wn = art['walk']; first = len(art['cut']['s']); new = []
for r, v in enumerate(art['views']):
    for c in range(N):
        i = w0 + c // 2; x, y, w, h, dx, dy = art['cut'][v][i]; a = np.zeros((S, S, 4), np.uint8); a[FY0 + dy:FY0 + dy + h, FX0 + dx:FX0 + dx + w] = IMG[y:y + h, x:x + w]; t = art['track'][v][i]
        q, mx, my = step(a, r, t[:2], phase(c)); yy, xx = np.nonzero(q[..., 3]); b = (yy.min(), yy.max() + 1, xx.min(), xx.max() + 1); new.append((v, q[b[0]:b[1], b[2]:b[3]], b[2] - FX0, b[0] - FY0)); art['track'][v].append([t[0] + mx, t[1] + my, t[2] + round(mx * .6), t[3] + round(my * .6), t[4], t[5]])
WD = IMG.shape[1]; x, y, row = 0, IMG.shape[0] + 1, 0; place = []
for v, q, dx, dy in sorted(new, key=lambda t: -t[1].shape[0]):
    if x + q.shape[1] > WD: x, y, row = 0, y + row + 1, 0
    place.append((id(q), x, y)); x += q.shape[1] + 1; row = max(row, q.shape[0])
at = {k: (x, y) for k, x, y in place}; out = np.zeros((y + row, WD, 4), np.uint8); out[:IMG.shape[0]] = IMG
for v, q, dx, dy in new: X, Y = at[id(q)]; out[Y:Y + q.shape[0], X:X + q.shape[1]] = q; art['cut'][v].append([X, Y, q.shape[1], q.shape[0], int(dx), int(dy)])
art['heavy'] = [first, N]; codes = {tuple(p): k + 1 for k, p in enumerate(pal)}; flat = out.reshape(-1, 4); ix = np.zeros(len(flat), np.uint8); on = flat[:, 3] > 0; u, inv = np.unique(flat[on], axis=0, return_inverse=True); ix[on] = np.array([codes[tuple(p)] for p in u])[inv.ravel()]
P = Image.fromarray(ix.reshape(out.shape[:2]), 'P'); P.putpalette([0, 0, 0] + [int(c) for p in pal for c in p[:3]]); png = GAME + 'assets/foes/spit3.png'; P.save(png, optimize=True, transparency=0); ver = hashlib.md5(open(png, 'rb').read()).hexdigest()[:6]; art['src'] = 'assets/foes/spit3.png?v=' + ver
js = lambda q: json.dumps(q, ensure_ascii=False, separators=(',', ':')); order = [k for k in art if k not in ('track', 'cut', 'loose')] + ['track', 'cut', 'loose']
open(GAME + 'js/spit-art.js', 'w').write(text[:text.index('FOES.spit.art')].replace('Собрано tools/plevun2 (rig.py, pack.py)', 'Собрано tools/plevun2/shag.py') + 'FOES.spit.art = {\n' + ',\n'.join(f'  {k}: ' + (js(art[k]) if k not in ('track', 'cut') else '{\n' + ',\n'.join(f'    {v}: {js(w)}' for v, w in art[k].items()) + ' }') for k in order) + ' };\n')
print(out.shape, os.path.getsize(png) // 1024, 'КБ; цветов', len(pal), 'heavy', art['heavy'])
