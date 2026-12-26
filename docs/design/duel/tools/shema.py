"""Схема первой дуэли: расстояния и время (docs/design/duel-knight.md). Запуск: python3 shema.py → ../duel-shema.png"""
import math, os
from PIL import Image, ImageDraw, ImageFont

FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
f = lambda n, b=False: ImageFont.truetype(FB if b else FR, n)
BG, INK, DIM = (22, 18, 17), (240, 226, 196), (168, 152, 128)
RED, BLUE, GRN, YEL, GREY = (214, 84, 64), (104, 160, 232), (120, 196, 120), (232, 190, 80), (92, 84, 78)
W, H = 1290, 2020
im = Image.new('RGB', (W, H), BG)
d = ImageDraw.Draw(im, 'RGBA')

# ---------- 1. расстояния ----------
d.text((30, 24), 'Первая дуэль: расстояния', font=f(40, True), fill=INK)
d.text((30, 80), 'Вид сверху, в клетках. Рыцарь смотрит вправо.', font=f(24), fill=DIM)
d.text((30, 112), 'Числа стартовые, не утверждены.', font=f(24), fill=DIM)
T = 300                       # точек на клетку
kx, ky = 170, 500             # центр рыцаря
R = 1.55 * T                  # зона удара рыцаря: сектор ±35°
d.pieslice([kx - R, ky - R, kx + R, ky + R], -35, 35, fill=RED + (70,), outline=RED + (255,), width=3)
r = 1.39 * T                  # герой достаёт рыцаря, стоя не дальше 1,39
for a in range(-40, 39, 4):
    p0 = (kx + r * math.cos(math.radians(a)), ky + r * math.sin(math.radians(a)))
    p1 = (kx + r * math.cos(math.radians(a + 2)), ky + r * math.sin(math.radians(a + 2)))
    d.line([p0, p1], fill=BLUE, width=5)
kr, hr = .32 * T, .30 * T
d.ellipse([kx - kr, ky - kr, kx + kr, ky + kr], fill=(120, 40, 34), outline=RED, width=4)
w = d.textlength('рыцарь', font=f(22, True)); d.text((kx - w / 2, ky - 14), 'рыцарь', font=f(22, True), fill=INK)
hx = kx + 1.2 * T
d.ellipse([hx - hr, ky - hr, hx + hr, ky + hr], fill=(44, 70, 110), outline=BLUE, width=4)
w = d.textlength('герой', font=f(22, True)); d.text((hx - w / 2, ky - 14), 'герой', font=f(22, True), fill=INK)
# подписи справа
tx = 700
d.rectangle([tx, ky - 250, tx + 26, ky - 224], fill=RED + (120,), outline=RED, width=3)
d.text((tx + 40, ky - 254), 'Зона удара рыцаря', font=f(26, True), fill=RED)
d.text((tx + 40, ky - 220), '1,55 клетки, по 35° в стороны.', font=f(22), fill=INK)
d.text((tx + 40, ky - 192), 'Видна на полу, пока он замахивается.', font=f(22), fill=INK)
for i in range(3):
    d.line([tx + i * 11, ky - 118, tx + i * 11 + 6, ky - 118], fill=BLUE, width=5)
d.text((tx + 40, ky - 136), 'Досягаемость героя', font=f(26, True), fill=BLUE)
d.text((tx + 40, ky - 102), 'Герой достаёт рыцаря, когда стоит', font=f(22), fill=INK)
d.text((tx + 40, ky - 74), 'не дальше 1,39 клетки от него.', font=f(22), fill=INK)
d.text((tx, ky - 14), 'Чтобы ударить, герой входит', font=f(24, True), fill=INK)
d.text((tx, ky + 18), 'в зону рыцаря.', font=f(24, True), fill=INK)
d.text((tx, ky + 76), 'Времени на реакцию, чтобы выйти', font=f(22), fill=DIM)
d.text((tx, ky + 104), 'из зоны после начала замаха:', font=f(22), fill=DIM)
rows = [('вплотную (0,62)', '85 мс', 'нельзя', RED), ('с 1,0 клетки', '295 мс', 'впритык', YEL), ('с 1,2 клетки', '405 мс', 'удобно', GRN), ('с края (1,39)', '510 мс', 'легко', GRN)]
for i, (a, b, c, col) in enumerate(rows):
    y = ky + 144 + i * 36
    d.text((tx, y), a, font=f(23, True), fill=col)
    d.text((tx + 250, y), b, font=f(23), fill=col)
    d.text((tx + 370, y), c, font=f(23), fill=col)
# линейка под зоной
ly = ky + 330
d.line([kx, ly, kx + 1.75 * T, ly], fill=DIM, width=3)
d.line([kx, ly - 10, kx, ly + 10], fill=DIM, width=3)
for v, name, col, up in [(0.62, '0,62', RED, False), (1.0, '1,0', YEL, True), (1.2, '1,2', GRN, False), (1.39, '1,39', GRN, True), (1.55, '1,55', DIM, False)]:
    x = kx + v * T
    d.line([x, ly - 14, x, ly + 14], fill=col, width=5)
    w = d.textlength(name, font=f(22, True))
    d.text((x - w / 2, ly - 46 if up else ly + 20), name, font=f(22, True), fill=col)
d.text((30, ly + 70), 'Чем ближе стоишь — тем опаснее. Удар с дальнего края почти безопасен.', font=f(26, True), fill=GRN)

# ---------- 2. время ----------
y0 = ly + 150
d.line([30, y0 - 26, W - 30, y0 - 26], fill=GREY, width=2)
d.text((30, y0), 'Первая дуэль: время', font=f(40, True), fill=INK)
d.text((30, y0 + 56), 'Слева — начало замаха рыцаря. Шкала в секундах.', font=f(24), fill=DIM)
d.text((30, y0 + 88), 'Доворот — рыцарь ещё поворачивается за героем. Фиксация — уже нет.', font=f(24), fill=DIM)
X0, PX, BH = 190, 0.345, 60

def bar(y, a, b, col, txt='', sub='', tc=INK):
    d.rectangle([X0 + a * PX, y, X0 + b * PX, y + BH], fill=col + (255,), outline=BG, width=2)
    cx = X0 + (a + b) / 2 * PX
    if txt:
        w = d.textlength(txt, font=f(19, True)); d.text((cx - w / 2, y + (9 if sub else 19)), txt, font=f(19, True), fill=tc)
    if sub:
        w = d.textlength(sub, font=f(17)); d.text((cx - w / 2, y + 34), sub, font=f(17), fill=tc)

def axis(y):
    d.line([X0, y, X0 + 3000 * PX, y], fill=DIM, width=2)
    for t in range(0, 3001, 500):
        x = X0 + t * PX
        d.line([x, y - 6, x, y + 6], fill=DIM, width=2)
        s = ('%.1f' % (t / 1000)).replace('.', ',')
        w = d.textlength(s, font=f(18)); d.text((x - w / 2, y + 10), s, font=f(18), fill=DIM)

def mark(y, t, col, txt):
    x = X0 + t * PX
    d.polygon([(x, y), (x - 9, y + 16), (x + 9, y + 16)], fill=col)
    w = d.textlength(txt, font=f(20, True)); d.text((x - w / 2, y + 22), txt, font=f(20, True), fill=col)

def tag(y, t, col, txt):
    x = X0 + t * PX
    w = d.textlength(txt, font=f(18, True)); d.text((x - w / 2, y - 26), txt, font=f(18, True), fill=col)

HIT = (236, 96, 70)
# А. рыцарь промахнулся
ya = y0 + 210
d.text((30, ya - 76), 'А. Игрок вышел из зоны — рыцарь промахнулся', font=f(28, True), fill=GRN)
d.text((30, ya + 16), 'Рыцарь', font=f(23, True), fill=RED)
bar(ya, 0, 300, (150, 70, 50), 'замах', 'доворот')
bar(ya, 300, 600, (186, 70, 52), 'замах', 'фиксация')
bar(ya, 600, 700, HIT); tag(ya, 650, HIT, 'удар')
bar(ya, 700, 1450, (70, 64, 60), 'ОТКРЫТ 750 мс', 'стоит, не поворачивается')
bar(ya, 1450, 2150, (50, 46, 44), 'пауза', '0,5–0,9 сек.', tc=DIM)
bar(ya, 2150, 2750, (150, 70, 50), 'новый замах')
bar(ya, 2750, 2850, HIT); tag(ya, 2800, HIT, 'удар')
yb = ya + BH + 34
d.text((30, yb + 16), 'Герой', font=f(23, True), fill=BLUE)
bar(yb, 300, 600, (44, 70, 110), 'уходит')
bar(yb, 700, 870, (44, 70, 110))
bar(yb, 870, 1070, (60, 96, 150), 'стоит')
bar(yb, 1070, 1220, BLUE)
bar(yb, 2070, 2220, BLUE)
mark(yb + BH, 1220, GRN, '1-й удар: наверняка')
mark(yb + BH, 2220, YEL, '2-й удар: с риском')
axis(yb + BH + 70)

# Б. рыцарь попал
yc = yb + BH + 220
d.text((30, yc - 76), 'Б. Игрок остался в зоне — рыцарь попал', font=f(28, True), fill=RED)
d.text((30, yc + 16), 'Рыцарь', font=f(23, True), fill=RED)
bar(yc, 0, 300, (150, 70, 50), 'замах', 'доворот')
bar(yc, 300, 600, (186, 70, 52), 'замах', 'фиксация')
bar(yc, 600, 700, HIT); tag(yc, 650, HIT, 'удар')
bar(yc, 700, 1100, (70, 64, 60), 'возврат', '400 мс')
bar(yc, 1100, 1400, (50, 46, 44), 'давит', '0,2–0,4', tc=DIM)
bar(yc, 1400, 2000, (150, 70, 50), 'новый замах')
bar(yc, 2000, 2100, HIT); tag(yc, 2050, HIT, 'удар')
yd = yc + BH + 34
d.text((30, yd + 16), 'Герой', font=f(23, True), fill=BLUE)
bar(yd, 600, 1000, (120, 60, 110), 'сбит', '400 мс')
bar(yd, 1000, 2000, (44, 70, 110), 'свободен — успевает уйти')
mark(yd + BH, 600, RED, '−55 здоровья (четверть)')
axis(yd + BH + 70)

ye = yd + BH + 150
d.line([30, ye - 22, W - 30, ye - 22], fill=GREY, width=2)
d.text((30, ye), 'Попал — рыцарь бьёт снова быстро. Промахнулся — открыт надолго.', font=f(26, True), fill=INK)
d.text((30, ye + 40), 'Герою нужно 6 попаданий, рыцарю — 4.', font=f(26, True), fill=INK)
d.text((30, ye + 80), 'Кто стоит и просто бьёт — проигрывает (расчёт: 0 побед из 1260 боёв).', font=f(26, True), fill=INK)
print('низ', ye + 120, 'высота', H)
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'duel-shema.png')
im.save(out)
print(os.path.normpath(out), im.size)
