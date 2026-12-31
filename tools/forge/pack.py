"""Лист кузницы -> игра: python pack.py out/dead.png dead ../../crypt   Обрезает кадры по телу, одинаковые кладёт один раз, плотно укладывает вместе с головой.
Пишет assets/foes/<имя>3d.png и js/<имя>.js: где кадр на листе и как стоит от ног (cut), точки и наклон головы и груди (track), время кадров."""
import json, sys, os, hashlib
import numpy as np
from PIL import Image
SRC, NAME, GAME = sys.argv[1:4]; J = json.load(open(SRC[:-3] + 'json')); S = np.asarray(Image.open(SRC).convert('RGBA')); H = np.asarray(Image.open(SRC[:-4] + '_head.png').convert('RGBA')); W = 1024
def cuts(img, c, rows, n, ox, oy):
    for r in range(rows):
        for i in range(n):
            a = img[r * c:r * c + c, i * c:i * c + c]; y, x = np.nonzero(a[..., 3]); y0, y1, x0, x1 = y.min(), y.max() + 1, x.min(), x.max() + 1; yield r, i, a[y0:y1, x0:x1], int(x0 - ox), int(y0 - oy)
L = J['loose']; n = sum(a['frames'] for a in J['anims'].values()); all_ = [('b', *q) for q in cuts(S, J['cell'], len(J['rows']), n, *J['feet'])] + [('h', *q) for q in cuts(H, L['cell'], len(J['rows']), L['turns'], L['cell'] // 2, L['cell'] // 2)]
place, x, y, h = {}, 0, 0, 0; uniq = {}
for q in all_: uniq.setdefault(hashlib.md5(q[3].tobytes() + str(q[3].shape).encode()).digest(), q[3])
for k, a in sorted(uniq.items(), key=lambda t: (-t[1].shape[0], -t[1].shape[1])):      # полками: высокие к высоким; между кадрами пустая точка
    if x + a.shape[1] > W: x, y, h = 0, y + h + 1, 0
    place[k] = (x, y); x += a.shape[1] + 1; h = max(h, a.shape[0])
out = np.zeros((y + h, W, 4), np.uint8)
for k, a in uniq.items(): X, Y = place[k]; out[Y:Y + a.shape[0], X:X + a.shape[1]] = a
cut, head = {v: [None] * n for v in J['rows']}, {v: [None] * L['turns'] for v in J['rows']}
for t, r, i, a, dx, dy in all_: X, Y = place[hashlib.md5(a.tobytes() + str(a.shape).encode()).digest()]; (cut if t == 'b' else head)[J['rows'][r]][i] = [int(X), int(Y), a.shape[1], a.shape[0], dx, dy]
png = os.path.join(GAME, f'assets/foes/{NAME}3d.png'); I = Image.fromarray(out); pal = sorted({tuple(map(int, c)) for c in out[out[..., 3] > 0][:, :3]}); ix = np.zeros(out.shape[:2], np.uint8)
for k, c in enumerate(pal, 1): ix[(out[..., 3] > 0) & (out[..., :3] == c).all(-1)] = k
P = Image.fromarray(ix, 'P'); P.putpalette([0, 0, 0] + [v for c in pal for v in c]); P.save(png, optimize=True, transparency=0); assert (np.asarray(Image.open(png).convert('RGBA'))[out[..., 3] > 0] == out[out[..., 3] > 0]).all()
A = J['anims']; key = lambda a: [A[a]['start'], A[a]['frames']]; ver = hashlib.md5(open(png, 'rb').read()).hexdigest()[:6]
art = dict(src=f'assets/foes/{NAME}3d.png?v={ver}', views=J['rows'], idle=key('idle'), walk=key('walk'), wind=key('wind'), strike=key('strike'), recover=key('recover'), hit=key('hit'), headhit=key('head'), die=key('die'), behead=key('behead'), fall=A['die']['dur'], stride=J['cycle_px'],
           times={k: A[a]['times'] for k, a in dict(wind='wind', strike='strike', recover='recover', hit='hit', headhit='head', die='die', behead='behead').items()}, skull={v: 8 if v in ('s', 'se', 'sw', 'e', 'w') else 6 for v in J['rows']}, turn=J['side'],
           upright=round(J['track']['e'][A['idle']['start']][5]), track=J['track'], cut=cut, loose=dict(turns=L['turns'], cut=head))
js = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
open(os.path.join(GAME, f'js/{NAME}.js'), 'w').write(f"""// Собрано tools/forge/pack.py — руками не править. Лист Мертвеца из 3D-модели: восемь ракурсов без зеркала.
// cut — где кадр на листе и как он стоит от ног: [x, y, ширина, высота, dx, dy]; track — [голова x, y, грудь x, y, наклон головы, наклон груди] от ног, градусы вперёд; turn — какая доля наклона видна в ракурсе; times — середина каждого кадра, с; loose — отлетевшая голова, полный оборот.
// Прежний лист остаётся в FOES.{NAME}.old — для сравнения (кнопка в lab.js).
FOES.{NAME}.old = FOES.{NAME}.art;
FOES.{NAME}.art = {{
""" + ',\n'.join(f'  {k}: ' + (js(v) if k not in ('track', 'cut') else '{\n' + ',\n'.join(f'    {q}: {js([[p[0] - J["feet"][0], p[1] - J["feet"][1], p[2] - J["feet"][0], p[3] - J["feet"][1], round(p[4]), round(p[5])] for p in w] if k == "track" else w)}' for q, w in v.items()) + ' }') for k, v in art.items()) + ' };\n')
print(png, out.shape, os.path.getsize(png) // 1024, 'КБ; кадров', len(all_), 'разных', len(uniq))
