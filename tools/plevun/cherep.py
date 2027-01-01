"""Череп отдельно от тела: вырезка из принятого рисунка (poses.png) без перерисовки -> src/anim/skulls.png. Запуск: python cherep.py [проверка.png]
Спереди и сбоку (s, se, e, w, sw) — пиксели живого Плевуна. Со спины череп закрыт горбом: n, ne, nw остаются дорисованными (PixelLab), берутся из прежнего файла."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ni
H = os.path.dirname(os.path.abspath(__file__)); P = np.array(Image.open(H + '/poses.png').convert('RGBA')); K = Image.open(H + '/src/anim/skulls.png').convert('RGBA'); V = ['s', 'se', 'e', 'ne', 'n', 'nw', 'w', 'sw']
# границы черепа на клетке 80×80: строка -> (лево, право) по ключевым строкам, между ними — по прямой. Снято с чёрного контура рисунка.
EDGE = dict(s=[(26, 35, 42), (28, 33, 45), (31, 32, 45), (36, 32, 45), (38, 33, 44), (40, 34, 43), (43, 36, 41)],
            se=[(26, 38, 46), (28, 36, 48), (31, 35, 49), (35, 36, 48), (37, 38, 48), (40, 40, 47), (42, 42, 47)],
            e=[(23, 44, 51), (25, 42, 54), (28, 41, 56), (33, 41, 55), (36, 43, 55), (38, 45, 54), (41, 48, 53)],
            w=[(23, 27, 34), (25, 24, 36), (28, 22, 37), (33, 22, 37), (36, 23, 36), (38, 24, 34), (41, 24, 31)],
            sw=[(26, 30, 37), (28, 27, 39), (31, 27, 40), (35, 27, 39), (38, 28, 38), (40, 29, 36), (43, 30, 35)])
def cut(v):
    a = P[:80, V.index(v) * 80:V.index(v) * 80 + 80].copy(); m = np.zeros((80, 80), bool); E = EDGE[v]
    for y in range(E[0][0], E[-1][0] + 1): l, r = (np.interp(y, [q[0] for q in E], [q[i] for q in E]) for i in (1, 2)); m[y, round(l):round(r) + 1] = True
    r, g, b = [a[..., i].astype(int) for i in range(3)]; am = (r - b > 62) & (g > b * 1.7 + 6) & m; a[am] = (92, 66, 56, 255)          # мешок, просвечивающий у подбородка, — в тень кости
    o = ni.binary_dilation(m) & ~m; c = np.zeros_like(a); c[m] = a[m]; c[o] = (5, 5, 7, 255); y, x = np.nonzero(c[..., 3]); q = Image.fromarray(c[y.min():y.max() + 1, x.min():x.max() + 1]); k = Image.new('RGBA', (40, 40)); k.paste(q, ((40 - q.width) // 2, (40 - q.height) // 2)); return k
for v in EDGE: K.paste(cut(v), (V.index(v) * 40, 0))
if __name__ == '__main__':
    if len(sys.argv) > 1:
        W = Image.new('RGBA', (320, 82), (58, 62, 76, 255))
        for i in range(8): W.alpha_composite(Image.fromarray(P[14:54, i * 80 + 20:i * 80 + 60]), (i * 40, 0))
        W.alpha_composite(K, (0, 41)); W.resize((1920, 492), 0).convert('RGB').save(sys.argv[1])
    K.save(H + '/src/anim/skulls.png')
