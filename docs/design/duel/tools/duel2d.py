#!/usr/bin/env python3
# Модель дуэли «герой — рыцарь» в комнате пробы боя (9x11 клеток, две колонны).
# ЭТО НЕ КОД ИГРЫ: расчёт на отдельных часах 1/60 с, чтобы проверить предположения до программирования.
# Что учтено: движение обоих, круги тел, стены и колонны, отбрасывания, оглушение героя,
# задержка автоатаки героя (200 мс стоя + 150 мс замах с запретом движения), сектор и выпад рыцаря,
# поворот рыцаря в замахе, запаздывание его восприятия, время реакции игрока, прямая видимость.
# Запуск: python3 duel2d.py [число боёв] > таблица
import math, random, sys, json
DT = 1/60
X0, X1, Y0, Y1 = 6.0, 15.0, 6.0, 17.0
COLS = ((8.0, 11.0), (12.0, 11.0))
RH, RK = 0.30, 0.32
HERO = dict(hp=220, hit=17, reach=1.39, v=1.8, still=0.20, wind=0.15, cd=1.0)

def clip(x, y, r):
    if x < X0+r: x = X0+r
    elif x > X1-r: x = X1-r
    if y < Y0+r: y = Y0+r
    elif y > Y1-r: y = Y1-r
    for cx, cy in COLS:
        nx = cx if x < cx else (cx+1 if x > cx+1 else x)
        ny = cy if y < cy else (cy+1 if y > cy+1 else y)
        dx = x-nx; dy = y-ny; d2 = dx*dx+dy*dy
        if d2 < r*r:
            if d2 > 1e-12:
                d = math.sqrt(d2); x = nx+dx/d*r; y = ny+dy/d*r
            else:
                l = x-cx; rr = cx+1-x; tp = y-cy; b = cy+1-y; m = min(l, rr, tp, b)
                if m == l: x = cx-r
                elif m == rr: x = cx+1+r
                elif m == tp: y = cy-r
                else: y = cy+1+r
    return x, y

def seg_rect(ax, ay, bx, by, x0, y0, x1, y1):
    dx = bx-ax; dy = by-ay; t0 = 0.0; t1 = 1.0
    for p, q in ((-dx, ax-x0), (dx, x1-ax), (-dy, ay-y0), (dy, y1-ay)):
        if p == 0:
            if q < 0: return False
        else:
            t = q/p
            if p < 0:
                if t > t1: return False
                if t > t0: t0 = t
            else:
                if t < t0: return False
                if t < t1: t1 = t
    return True

def los(ax, ay, bx, by):
    for cx, cy in COLS:
        if seg_rect(ax, ay, bx, by, cx, cy, cx+1, cy+1): return False
    return True

def steer(ax, ay, bx, by):
    if los(ax, ay, bx, by):
        d = math.hypot(bx-ax, by-ay)
        return ((bx-ax)/d, (by-ay)/d) if d > 1e-9 else (0.0, 0.0)
    best = None
    for cx, cy in COLS:
        for wx, wy in ((cx-.45, cy-.45), (cx+1.45, cy-.45), (cx-.45, cy+1.45), (cx+1.45, cy+1.45)):
            if los(ax, ay, wx, wy):
                sc = math.hypot(wx-ax, wy-ay)+math.hypot(bx-wx, by-wy)
                if best is None or sc < best[0]: best = (sc, wx, wy)
    if best is None:
        d = math.hypot(bx-ax, by-ay); return ((bx-ax)/d, (by-ay)/d)
    d = math.hypot(best[1]-ax, best[2]-ay)
    return ((best[1]-ax)/d, (best[2]-ay)/d) if d > 1e-9 else (0.0, 0.0)

def adiff(a, b):
    d = (a-b+math.pi) % (2*math.pi)-math.pi
    return d

# ---------- правила рыцаря: наборы предположений ----------
def arc(**k):
    a = dict(name='arc', R=1.40, A=35.0, lunge=0.15, W=0.60, track=0.30, turn=90.0, act=0.10, dmg=55,
             rec_hit=0.40, rec_miss=0.75, d_go=1.35, d_min=0.0, adv=0.0, hold=0.0)
    a.update(k); return a
def base(**k):
    P = dict(khp=100, kv=1.45, d_stop=1.20, pd=0.25, pdj=0.05, kb=0.15, kbmode='always',
             pause_miss=(0.5, 0.9), pause_hit=(0.2, 0.4), stun=0.40, hkb=0.25, cancel=False, cancel_cd=False,
             atks=[arc()], tmax=60.0, regen=0.0, hrec=0.0)
    P.update(k); return P
RULES = {
 'P0  прежнее предложение':            base(),
 'P0  без случайных пауз':             base(pause_miss=(0.7, 0.7), pause_hit=(0.3, 0.3), pdj=0.0),
 'P0  отброс рыцаря 0,25':             base(kb=0.25),
 'P0  без отброса в замахе и ударе':   base(kbmode='notatk'),
 'P0  без отброса рыцаря':             base(kbmode='never'),
 'P0  движение отменяет замах героя':  base(cancel=True),
 'P0  рыцарь подходит вплотную':       base(d_stop=0.62),
 'Д   длинный меч 1,95':               base(kbmode='notatk', atks=[arc(R=1.80, d_go=1.75)], d_stop=1.45),
 'Д   длинный меч, пауза 0,3-0,7':     base(kbmode='notatk', atks=[arc(R=1.80, d_go=1.75)], d_stop=1.45, pause_miss=(0.3, 0.7)),
 'Д   то же, без случайных пауз':      base(kbmode='notatk', atks=[arc(R=1.80, d_go=1.75)], d_stop=1.45, pause_miss=(0.5, 0.5), pause_hit=(0.3, 0.3), pdj=0.0),
 'Д   длинный меч + движение отменяет замах': base(kbmode='notatk', atks=[arc(R=1.80, d_go=1.75)], d_stop=1.45, cancel=True),
 'Д   длинный меч + герой 0,25 с стоит после удара': base(kbmode='notatk', atks=[arc(R=1.80, d_go=1.75)], d_stop=1.45, hrec=0.25),
 'Д   длинный меч, замах 0,7': base(kbmode='notatk', atks=[arc(R=1.80, d_go=1.75, W=0.70, track=0.35)], d_stop=1.45),
 'У   длинный меч + перехват на подходе': base(kbmode='notatk', atks=[arc(R=1.80, d_go=1.75)], d_stop=1.45, pause_miss=(0.6, 0.6), pause_hit=(0.3, 0.3), antic=dict(d=2.35, v=1.0, p=1.0)),
 'У   то же, перехват в 6 случаях из 10': base(kbmode='notatk', atks=[arc(R=1.80, d_go=1.75)], d_stop=1.45, pause_miss=(0.6, 0.6), pause_hit=(0.3, 0.3), antic=dict(d=2.35, v=1.0, p=0.6)),
 'У   перехват + держит дистанцию, сам не лезет': base(kbmode='notatk', atks=[arc(R=1.80, d_go=1.60)], d_stop=1.75, pause_miss=(0.6, 0.6), pause_hit=(0.3, 0.3), antic=dict(d=2.35, v=1.0, p=0.6)),
 '2   дуга + дальний выпад':           base(kbmode='notatk', d_stop=1.20, pause_miss=(0.4, 0.8), atks=[
        arc(R=1.45, A=60.0, d_go=1.40, W=0.55, track=0.25),
        arc(name='thrust', R=1.50, A=13.0, lunge=1.00, W=0.80, track=0.50, turn=140.0, act=0.16, dmg=70,
            rec_hit=0.5, rec_miss=1.10, d_go=2.45, d_min=1.40, hold=0.30)]),
}

# ---------- игроки-боты ----------
class Bot:
    name = 'STAND'
    def __init__(s, P, rnd):
        s.P = P; s.rnd = rnd; s.mode = 'in'; s.ret = None; s.rt = 0.0; s.h0 = 0; s.side = 1
        s.dgo = max(a['d_go'] for a in P['atks']); s.reff = max(a['R']+a['lunge'] for a in P['atks'])
        s.dgo1 = P['atks'][0]['d_go']; s.reff1 = P['atks'][0]['R']+P['atks'][0]['lunge']
    def retreat(s, t, hx, hy, kx, ky):
        # 16 направлений: сначала уйти от рыцаря, при равной безопасности — туда, где просторнее (не в угол)
        if s.ret is None or t >= s.rt:
            best = None; safe = s.reff+0.5
            for i in range(16):
                a = i*math.pi/8; dx = math.cos(a); dy = math.sin(a)
                x, y = clip(hx+dx*0.45, hy+dy*0.45, RH); x2, y2 = clip(x+dx*0.45, y+dy*0.45, RH)
                d1 = math.hypot(x-kx, y-ky); d2 = math.hypot(x2-kx, y2-ky)
                clear = min(x2-X0, X1-x2, y2-Y0, Y1-y2)
                sc = min(d1, safe)*1.5+min(d2, safe)+0.5*min(clear, 2.0)
                if best is None or sc > best[0]: best = (sc, dx, dy)
            s.ret = (best[1], best[2]); s.rt = t+0.1
        return s.ret
    def strafe(s, t, hx, hy, kx, ky):
        dx = hx-kx; dy = hy-ky; d = math.hypot(dx, dy) or 1e-9
        tx, ty = -dy/d*s.side, dx/d*s.side
        x, y = clip(hx+tx*0.5, hy+ty*0.5, RH)
        if math.hypot(x-hx, y-hy) < 0.3:
            s.side = -s.side; tx, ty = -tx, -ty
        vx = tx*0.9+dx/d*0.25; vy = ty*0.9+dy/d*0.25; n = math.hypot(vx, vy)
        return vx/n, vy/n
    def go(s, hx, hy, kx, ky, d, lim):
        if d > lim: return steer(hx, hy, kx, ky)
        return (0.0, 0.0)
    def act(s, t, hx, hy, kx, ky, view, I):
        d = math.hypot(hx-kx, hy-ky)
        return s.go(hx, hy, kx, ky, d, HERO['reach']-0.04)

class Back(Bot):
    name = 'BACK'
    def act(s, t, hx, hy, kx, ky, view, I):
        d = math.hypot(hx-kx, hy-ky)
        if view in ('windup', 'active'): return s.retreat(t, hx, hy, kx, ky)
        return s.go(hx, hy, kx, ky, d, HERO['reach']-0.04)

class Hold(Bot):
    name = 'HOLD'
    def act(s, t, hx, hy, kx, ky, view, I):
        d = math.hypot(hx-kx, hy-ky)
        if view in ('windup', 'active'): return (0.0, 0.0)
        return s.go(hx, hy, kx, ky, d, HERO['reach']-0.005)

class Poke(Bot):
    name = 'POKE'
    def __init__(s, P, rnd):
        Bot.__init__(s, P, rnd); s.mode = 'wait'
    def act(s, t, hx, hy, kx, ky, view, I):
        d = math.hypot(hx-kx, hy-ky); dw = s.dgo+0.30; rc = HERO['reach']-0.04
        if s.mode == 'wait':
            if view in ('windup', 'active') and d < s.reff+0.25: return s.retreat(t, hx, hy, kx, ky)
            if I['cd']-t <= max(0.0, d-rc)/HERO['v']+HERO['still'] and view not in ('windup', 'active'):
                s.mode = 'in'; s.h0 = I['swings']
            elif d < dw-0.05: return s.retreat(t, hx, hy, kx, ky)
            elif d > dw+0.30: return steer(hx, hy, kx, ky)
            else: return (0.0, 0.0)
        if s.mode == 'in':
            if I['swings'] > s.h0 and I['wind'] is None: s.mode = 'out'
            elif view in ('windup', 'active') and I['wind'] is None: s.mode = 'out'
            else: return s.go(hx, hy, kx, ky, d, rc)
        if s.mode == 'out':
            if d >= dw: s.mode = 'wait'; return (0.0, 0.0)
            return s.retreat(t, hx, hy, kx, ky)
        return (0.0, 0.0)

class Bait(Bot):
    name = 'BAIT'; n = 1; side_evade = False
    def __init__(s, P, rnd):
        Bot.__init__(s, P, rnd); s.mode = 'bait'
    def act(s, t, hx, hy, kx, ky, view, I):
        d = math.hypot(hx-kx, hy-ky); rc = HERO['reach']-0.04; db = s.dgo1-0.08
        atk = view in ('windup', 'active')
        if s.mode == 'bait':
            if atk: s.mode = 'evade'; s.side = s.rnd.choice((1, -1))
            elif d > db: return steer(hx, hy, kx, ky)
            elif d < db-0.15: return s.retreat(t, hx, hy, kx, ky)
            else: return (0.0, 0.0)
        if s.mode == 'evade':
            if atk:
                # «читающий» игрок: от дальнего выпада уходит вбок, от дуги — на шаг назад и ждёт у края зоны
                if I['kind'] == 'thrust' or (s.side_evade and d < 1.0): return s.strafe(t, hx, hy, kx, ky)
                if d < s.reff1+0.12: return s.retreat(t, hx, hy, kx, ky)
                return (0.0, 0.0)
            s.mode = 'punish'; s.h0 = I['swings']
        if s.mode == 'punish':
            if atk: s.mode = 'evade'; return s.retreat(t, hx, hy, kx, ky)
            if I['swings']-s.h0 >= s.n and I['wind'] is None: s.mode = 'out'
            else: return s.go(hx, hy, kx, ky, d, rc)
        if s.mode == 'out':
            if d >= s.reff1+0.15 and not atk: s.mode = 'bait'; return (0.0, 0.0)
            return s.retreat(t, hx, hy, kx, ky)
        return (0.0, 0.0)
class Bait2(Bait): name = 'BAIT2'; n = 2
class Bait3(Bait): name = 'BAIT3'; n = 3
class Side2(Bait): name = 'SIDE2'; n = 2; side_evade = True
class Bait1(Bait): name = 'BAIT1'; n = 1
BOTS = {b.name: b for b in (Bot, Hold, Back, Poke, Bait1, Bait2, Bait3, Side2)}

# ---------- один бой ----------
def fight(P, botcls, tr, seed, trace=None):
    rnd = random.Random(seed)
    hx = rnd.uniform(8.5, 12.5); hy = rnd.uniform(13.2, 15.5)
    kx = rnd.uniform(8.5, 12.5); ky = rnd.uniform(7.5, 9.5)
    hhp = float(HERO['hp']); khp = float(P['khp']); t = 0.0; tick = 0
    stun = 0.0; cd = 0.0; still = 0.0; wind = None; swings = 0; hhits = 0; hlock = 0.0
    ks = 'chase'; kend = 0.0; kf = math.atan2(hy-ky, hx-kx); A = None; khit = False; kw0 = 0.0; kblock = 0.0
    pd = P['pd']; hold = 0.0; antk = None
    hist = []
    view = 'chase'; pend = []
    B = botcls(P, rnd)
    st = dict(katk=0, khits=0, hhits=0, lock=0.0, lockhits=0, dirs=[], kinds={})
    locklost = 0.0
    def setk(s2):
        nonlocal ks
        ks = s2
        dl = 0.0 if tr <= 0 else max(0.08, rnd.gauss(tr, 0.04))
        pend.append((t+dl, s2))
        if trace is not None: trace.append((round(t, 3), 'K:'+s2, round(math.hypot(hx-kx, hy-ky), 2)))
    while t < P['tmax'] and hhp > 0 and khp > 0:
        hist.append((hx, hy))
        while pend and pend[0][0] <= t: view = pend.pop(0)[1]
        # ----- герой -----
        want = (0.0, 0.0)
        if t >= stun:
            want = B.act(t, hx, hy, kx, ky, view, dict(cd=cd, wind=wind, swings=swings, hhits=hhits, kind=(A['name'] if A else None)))
        moving = want[0] != 0.0 or want[1] != 0.0
        if t < stun:
            wind = None; still = 0.0
        elif wind is not None:
            if moving and P['cancel']:
                wind = None; still = 0.0
                if not P['cancel_cd']: cd = t
                swings -= 1
            else:
                if moving and ks in ('windup', 'active'): locklost += DT
                if t >= wind:
                    wind = None; hlock = t+P['hrec']
                    if math.hypot(hx-kx, hy-ky) <= HERO['reach'] and los(hx, hy, kx, ky):
                        khp -= HERO['hit']; hhits += 1
                        if trace is not None: trace.append((round(t, 3), 'H hits', round(khp)))
                        if P['kb'] > 0 and (P['kbmode'] == 'always' or (P['kbmode'] == 'notatk' and ks not in ('windup', 'active'))):
                            d = math.hypot(kx-hx, ky-hy) or 1e-9
                            kx, ky = clip(kx+(kx-hx)/d*P['kb'], ky+(ky-hy)/d*P['kb'], RK)
                    elif trace is not None: trace.append((round(t, 3), 'H whiff', 0))
                moving = False
        if t >= stun and wind is None:
            if moving and t < hlock:
                if ks in ('windup', 'active'): locklost += DT
                moving = False
            if moving:
                still = 0.0
                nx, ny = clip(hx+want[0]*HERO['v']*DT, hy+want[1]*HERO['v']*DT, RH)
                d = math.hypot(nx-kx, ny-ky)
                if d < RH+RK:
                    d = d or 1e-9; nx = kx+(nx-kx)/d*(RH+RK); ny = ky+(ny-ky)/d*(RH+RK); nx, ny = clip(nx, ny, RH)
                hx, hy = nx, ny
            else:
                still += DT
                if still >= HERO['still'] and t >= cd and math.hypot(hx-kx, hy-ky) <= HERO['reach'] and los(hx, hy, kx, ky):
                    wind = t+HERO['wind']; cd = t+HERO['cd']; swings += 1
        # ----- рыцарь -----
        i = tick-int(round(pd/DT)); px, py = hist[i] if i >= 0 else hist[0]
        dp = math.hypot(px-kx, py-ky); dr = math.hypot(hx-kx, hy-ky)
        if ks in ('chase', 'pause', 'recover'):
            if ks == 'recover' and t >= kend:
                rng = P['pause_hit'] if khit else P['pause_miss']
                kend = t+rnd.uniform(*rng); setk('pause')
            elif ks == 'pause' and t >= kend:
                setk('chase'); pd = max(0.05, P['pd']+rnd.uniform(-P['pdj'], P['pdj'])); hold = 0.0
            if ks != 'recover':
                if dr > P['d_stop']:
                    vx, vy = steer(kx, ky, hx, hy)
                    nx, ny = clip(kx+vx*P['kv']*DT, ky+vy*P['kv']*DT, RK)
                    d = math.hypot(nx-hx, ny-hy)
                    if d < RH+RK:
                        d = d or 1e-9; nx = hx+(nx-hx)/d*(RH+RK); ny = hy+(ny-hy)/d*(RH+RK); nx, ny = clip(nx, ny, RK)
                    kx, ky = nx, ny
                kf = math.atan2(hy-ky, hx-kx)
            if ks == 'chase' and los(kx, ky, px, py):
                pick = None
                an = P.get('antic')  # «перехват»: рыцарь начинает замах, когда герой ещё только идёт к нему
                if an:
                    if dp > an['d']+0.25: antk = None
                    elif antk is None and i >= 12:
                        qx, qy = hist[i-12]
                        if (math.hypot(qx-kx, qy-ky)-dp)/(12*DT) >= an['v'] and dp <= an['d']:
                            antk = rnd.random() < an['p']
                            if antk: pick = P['atks'][0]
                for a in ([] if pick is not None else P['atks']):
                    if a['d_min'] <= dp <= a['d_go']:
                        if a['hold'] > 0:
                            hold += DT
                            if hold >= a['hold']: pick = a
                        else: pick = a
                        break
                else: hold = 0.0
                if pick is not None:
                    A = pick; kw0 = t; khit = False; kf = math.atan2(hy-ky, hx-kx); setk('windup')
                    st['katk'] += 1; st['kinds'][A['name']] = st['kinds'].get(A['name'], 0)+1; locklost = 0.0
        elif ks == 'windup':
            if t-kw0 < A['track']:
                tgt = math.atan2(hy-ky, hx-kx); dd = adiff(tgt, kf); m = math.radians(A['turn'])*DT
                kf += max(-m, min(m, dd))
                if A['adv'] > 0:
                    nx, ny = clip(kx+math.cos(kf)*A['adv']*DT, ky+math.sin(kf)*A['adv']*DT, RK)
                    if math.hypot(nx-hx, ny-hy) >= RH+RK: kx, ky = nx, ny
            if t-kw0 >= A['W']:
                kend = t+A['act']; setk('active'); st['dirs'].append(kf)
        elif ks == 'active':
            sp = A['lunge']/A['act']
            nx, ny = clip(kx+math.cos(kf)*sp*DT, ky+math.sin(kf)*sp*DT, RK)
            if math.hypot(nx-hx, ny-hy) >= RH+RK: kx, ky = nx, ny
            if not khit:
                d = math.hypot(hx-kx, hy-ky)
                if d <= A['R'] and abs(adiff(math.atan2(hy-ky, hx-kx), kf)) <= math.radians(A['A']) and los(kx, ky, hx, hy):
                    khit = True; hhp -= A['dmg']; st['khits'] += 1; stun = t+P['stun']; wind = None; still = 0.0
                    if locklost > 0: st['lockhits'] += 1
                    st['lock'] += locklost
                    d = d or 1e-9
                    hx, hy = clip(hx+(hx-kx)/d*P['hkb'], hy+(hy-ky)/d*P['hkb'], RH)
                    if trace is not None: trace.append((round(t, 3), 'K HITS', round(hhp)))
            if t >= kend:
                kend = t+(A['rec_hit'] if khit else A['rec_miss']); setk('recover')
        t += DT; tick += 1
    st['hhits'] = hhits; st['t'] = t; st['hp'] = max(0.0, hhp); st['khp'] = max(0.0, khp)
    st['res'] = 'win' if khp <= 0 and hhp > 0 else ('loss' if hhp <= 0 else 'time')
    return st

def run(P, bot, tr, n, seed0=1000):
    W = L = T = 0; lost = 0.0; ka = kh = hh = 0; tt = 0.0; lk = 0; dirs = []; kinds = {}
    for i in range(n):
        s = fight(P, BOTS[bot], tr, seed0+i)
        W += s['res'] == 'win'; L += s['res'] == 'loss'; T += s['res'] == 'time'
        lost += HERO['hp']-s['hp']; ka += s['katk']; kh += s['khits']; hh += s['hhits']; tt += s['t']; lk += s['lockhits']; dirs += s['dirs']
        for k, v in s['kinds'].items(): kinds[k] = kinds.get(k, 0)+v
    return dict(win=100*W/n, loss=100*L/n, time=100*T/n, lost=100*lost/n/HERO['hp'], katk=ka/n, khit=100*kh/max(1, ka), khits=kh/n,
                hh=hh/n, t=tt/n, lockhits=lk/n, dirs=dirs, kinds=kinds)

def dirstat(dirs):
    out = {}
    for N in (2, 4, 8):
        step = 2*math.pi/N; e = [abs(adiff(a, round(a/step)*step)) for a in dirs]
        out[N] = (100*sum(x > math.radians(45) for x in e)/max(1, len(e)), 100*sum(x > math.radians(22.5) for x in e)/max(1, len(e)),
                  math.degrees(sum(e)/max(1, len(e))))
    return out

if __name__ == '__main__':
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 200
    sel = sys.argv[2].split(',') if len(sys.argv) > 2 else None
    bots = sys.argv[3].split(',') if len(sys.argv) > 3 else ['STAND', 'HOLD', 'BACK', 'POKE', 'BAIT1', 'BAIT2', 'BAIT3', 'SIDE2']
    trs = [float(x) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 else [0.10, 0.25, 0.35]
    alld = []
    for rn, P in RULES.items():
        if sel and not any(rn.startswith(x) or x in rn for x in sel): continue
        print('\n## '+rn)
        print('бот   реакц | победа пораж ничья | потеря здор. | ударов рыцаря, попало | ударов героя | бой, с | из-за замка')
        for b in bots:
            for tr in ([0.25] if b in ('STAND', 'HOLD') else trs):
                r = run(P, b, tr, n); alld += r['dirs'] if rn.startswith('P0  прежнее') else []
                print('%-6s %.2f | %5.1f %5.1f %5.1f | %6.1f%% | %5.2f  %5.1f%% | %5.2f | %5.1f | %.2f %s' % (
                    b, tr, r['win'], r['loss'], r['time'], r['lost'], r['katk'], r['khit'], r['hh'], r['t'], r['lockhits'],
                    json.dumps(r['kinds'], ensure_ascii=False) if len(r['kinds']) > 1 else ''))
            sys.stdout.flush()
    if alld:
        print('\n## Направление удара рыцаря и число нарисованных сторон (набор P0, все боты): доля ударов с ошибкой картинки >45° / >22,5° / средняя ошибка')
        for N, v in dirstat(alld).items(): print('сторон %d: %.0f%% / %.0f%% / %.1f°' % (N, v[0], v[1], v[2]))
