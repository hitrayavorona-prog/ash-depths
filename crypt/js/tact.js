// Перемещение врагов в три слоя: 1) выбор места — куда встать, чтобы сделать своё дело; 2) путь до него вокруг преград и стоящих соседей; 3) шаг — скорость, инерция, расхождение.
// Слои не знают друг о друге: выбор отдаёт точку f.goal и причину f.why, путь — ближайший поворот, шаг двигает тело. Числа врагов, обнаружение и атаки здесь не меняются.
// Место выбирается так: кандидаты → дешёвые запреты → оценка → дорогие проверки по очереди от лучшего, пока один не пройдёт. Выбранное держится: новое должно быть заметно лучше.
// Новому врагу нужны feet (ступни для стен), girth (сколько места занимает в толпе) и своя функция выбора в PICK. Прежнее поведение — Tact.on = false или ?move=old.
'use strict';

const Tact = (() => {
  const G = 16; let on = !/[?&]move=old/.test(location.search), show = /[?&]tact/.test(location.search), K = null; // K — инструменты из foes.js
  Object.assign(FOES.dead, { feet: [7, 4], girth: [18, 13] }); Object.assign(FOES.spit, { feet: [13, 6], girth: [30, 18] }); Object.assign(FOES.rat, { feet: [7, 4], girth: [20, 12] }); // рисунок Плевуна почти вдвое шире: 50 точек против 28
  const feet = f => on && f.feet || [7, 4], girth = f => on && f.girth || [18, 10], push = f => on ? f.girth[0] - 3 : 15; // push — на каком расстоянии тело упирается в героя
  const gap = (ax, ay, a, bx, by, b) => { const p = girth(a), q = girth(b); return Math.hypot((ax - bx) / (p[0] + q[0]), (ay - by) / (p[1] + q[1])); }; // меньше 1 — стоят друг в друге
  const fits = (f, x, y) => { const b = feet(f); return !Room.blocked(x, y, b[0], b[1]); };
  const straight = (f, x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6); for (let i = 1; i <= n; i++) if (!fits(f, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; };
  const turnTo = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const fixed = o => o.state === 'windup' || o.state === 'strike' || o.state === 'recover';

  // --- Слой 2. Путь: одна волна от врага даёт и расстояние пешком до любой точки, и сам путь. Клетки, где кто-то стоит, дороже: мимо стоящего идёт стороной, но в узком проходе не запирается.
  let walls = new Map(), wallsOf = null; // какие клетки проходимы — по размеру ступней; пересчитывается, когда меняется комната
  function grid(f) { if (wallsOf !== Room.solids()) { walls = new Map(); wallsOf = Room.solids(); } const key = feet(f).join(); let m = walls.get(key);
    if (!m) { const W = Math.ceil(Room.w / G), H = Math.ceil(Room.h / G), ok = new Uint8Array(W * H); for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) ok[r * W + c] = fits(f, c * G + 8, r * G + 8) ? 1 : 0; walls.set(key, m = { W, H, ok }); } return m; }
  const STEP8 = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]];
  function flood(f) { const { W, H, ok } = grid(f), d = new Int32Array(W * H).fill(1e9), from = new Int32Array(W * H).fill(-1), extra = new Uint8Array(W * H), B = [];
    for (const o of Foes.list) if (o !== f && (fixed(o) || o.rest)) for (let r = -2; r <= 2; r++) for (let c = -3; c <= 3; c++) { const a = Math.floor(o.x / G) + c, b = Math.floor(o.y / G) + r; if (a >= 0 && b >= 0 && a < W && b < H && gap(a * G + 8, b * G + 8, f, o.x, o.y, o) < 1) extra[b * W + a] = 26; }
    const s = Math.floor(f.y / G) * W + Math.floor(f.x / G); d[s] = 0; (B[0] = []).push(s);
    const c0 = s % W, r0 = (s - c0) / W; for (let r = Math.max(0, r0 - 2); r <= Math.min(H - 1, r0 + 2); r++) for (let c = Math.max(0, c0 - 2); c <= Math.min(W - 1, c0 + 2); c++) { const j = r * W + c, x = c * G + 8, y = r * G + 8, n = Math.round(Math.hypot(x - f.x, y - f.y) * 10 / G) + extra[j]; if (j !== s && ok[j] && straight(f, f.x, f.y, x, y)) { d[j] = n; from[j] = s; (B[n] || (B[n] = [])).push(j); } } // вплотную к преграде сетка груба для широкого тела: первый шаг — в любую клетку, куда можно пройти прямо
    for (let v = 0; v < B.length; v++) { const q = B[v]; if (!q) continue; for (const i of q) { if (d[i] !== v) continue; const c = i % W, r = (i - c) / W;
      for (const [dc, dr, w] of STEP8) { const a = c + dc, b = r + dr; if (a < 0 || b < 0 || a >= W || b >= H) continue; const j = b * W + a; if (!ok[j] || dc && dr && (!ok[r * W + a] || !ok[b * W + c])) continue; const n = v + w + extra[j]; if (n < d[j]) { d[j] = n; from[j] = i; (B[n] || (B[n] = [])).push(j); } } } }
    return { W, H, d, from, s }; }
  // Клетка, через которую до точки можно дойти, и сколько до неё идти (точек). Нет такой — null.
  function reach(f, F, x, y) { let best = null, bd = 1e9; const c0 = Math.floor(x / G - .5), r0 = Math.floor(y / G - .5);
    for (let r = r0; r < r0 + 2; r++) for (let c = c0; c < c0 + 2; c++) { if (c < 0 || r < 0 || c >= F.W || r >= F.H) continue; const i = r * F.W + c; if (F.d[i] > 1e8) continue; const v = F.d[i] * G / 10 + Math.hypot(x - c * G - 8, y - r * G - 8); if (v < bd && straight(f, c * G + 8, r * G + 8, x, y)) { bd = v; best = i; } }
    return best === null ? null : { i: best, far: Math.max(Math.hypot(x - f.x, y - f.y), bd - 8) }; }
  // К самой точке телу не подойти (герой у колонны, а враг широкий) — ближайшая к ней доступная клетка.
  function beside(F, x, y) { let best = F.s, bd = 1e9; for (let i = 0; i < F.d.length; i++) if (F.d[i] < 1e8) { const v = Math.hypot(i % F.W * G + 8 - x, Math.floor(i / F.W) * G + 8 - y) + F.d[i] * .1; if (v < bd) { bd = v; best = i; } } return best; }
  function trace(F, i) { const L = []; for (; i >= 0 && i !== F.s; i = F.from[i]) L.push([i % F.W * G + 8, Math.floor(i / F.W) * G + 8]); return L.reverse(); }
  // Куда идти прямо сейчас: к самой точке, если дорога чиста, иначе к самому дальнему повороту, до которого можно пройти по прямой.
  function next(f, x, y) { if (straight(f, f.x, f.y, x, y)) { f.turnAt = null; return [x, y]; } const L = f.way || []; for (let k = L.length - 1; k >= 0; k--) if (straight(f, f.x, f.y, L[k][0], L[k][1]) && Math.hypot(L[k][0] - f.x, L[k][1] - f.y) > 3) { f.turnAt = L[k]; return L[k]; } return L[0] || null; }

  // --- Слой 1. Выбор места. Кандидат — { x, y, cost, ... }; меньше цена — лучше.
  // Сначала дешёвое: список уже с ценой и без явно негодных. Дорогое (hard) проверяем от лучшего к худшему и останавливаемся на первом годном.
  function best(f, list, hard) { list.sort((a, b) => a.cost - b.cost); let got = null; for (const c of list) { c.ok = !got && hard(c); if (c.ok) { got = c; if (!show) break; } } if (show) f.seen = list; return got; }
  const spoken = (f, x, y, mine) => Foes.list.some(o => o !== f && o.state !== 'idle' && (fixed(o) || o.goal) && gap(x, y, f, fixed(o) ? o.x : o.goal[0], fixed(o) ? o.y : o.goal[1], o) < .85 - Math.min(.3, Math.max(0, (f.bored || 0) - .4) * .3) // место занято или обещано; кто ждёт дольше 0,4 с, согласен на всё более тесное: протискивается плечом, а не стоит в очереди…
    && (fixed(o) || o.rest || Math.hypot(o.x - Hero.x, o.y - Hero.y) < mine + 20)); // …но кто заметно ближе к герою, тот идёт первым
  const PICK = {
    // Мертвец: идёт напролом к ближайшему свободному боку героя. Отряда нет: никто не заходит со спины нарочно и не ждёт других. Все бока заняты — стоит поодаль со своей стороны.
    dead(f) { const far = Math.hypot(f.x - Hero.x, f.y - Hero.y), own = Math.atan2(f.y - Hero.y, f.x - Hero.x), F = flood(f), R = f.near - 4, L = [];
      for (let i = -1; i < 16; i++) { const a = i < 0 ? own : i * Math.PI / 8, x = Hero.x + Math.cos(a) * R, y = Hero.y + Math.sin(a) * R, off = turnTo(a, own); if (!fits(f, x, y)) continue;
        L.push({ x, y, a, cost: off * 34 + Math.sin(f.seed * 9 + i) * 3 - (f.slot != null && !f.queue && turnTo(a, f.slot) < .2 ? 16 : 0) }); }
      const free = c => { if (spoken(f, c.x, c.y, far) || !K.open(c.x, c.y, Hero.x, Hero.y)) return false; c.to = reach(f, F, c.x, c.y); return !!c.to && (c.to.far < far * 1.3 + 46 + (f.bored || 0) * 90 || !Foes.list.some(o => o !== f && o.state !== 'idle')); }; // ради свободного бока не бежит вокруг всего зала, но и не ждёт вечно: чем дольше стоит без дела, тем дальше готов обойти
      let c = best(f, L, free); f.queue = !c; const seen = f.seen;
      if (!c) { const W = []; for (const R of [58, 80]) for (let i = -2; i <= 2; i++) { const a = own + i * .42, x = Hero.x + Math.cos(a) * R, y = Hero.y + Math.sin(a) * R; if (fits(f, x, y)) W.push({ x, y, a, R, cost: Math.hypot(x - f.x, y - f.y) + Math.abs(i) * 4 }); } c = best(f, W, q => !spoken(f, q.x, q.y, far) && !!(q.to = reach(f, F, q.x, q.y))); if (show) f.seen = [...(seen || []), ...(f.seen || [])]; }
      if (c) { f.slot = c.a; f.ring = f.queue ? c.R : R; f.way = trace(F, c.to.i); f.why = f.queue ? 'ждёт: занято' : turnTo(c.a, own) > .5 ? 'обход: занято' : 'к удару'; }
      else { f.slot = own; f.ring = R; const to = reach(f, F, Hero.x, Hero.y); f.way = trace(F, to ? to.i : beside(F, Hero.x, Hero.y)); f.why = 'к герою: нет места'; } },
    // Плевун: место с чистой линией, на удобной дистанции, не за спиной у своих и не на одной линии с другим Плевуном. Ходит мало: близкое место ценнее идеального. need — зачем ищет.
    spit(f, need) { const S = f.spit, F = flood(f), far = Math.hypot(f.x - Hero.x, f.y - Hero.y), L = [], add = (x, y, kind) => { const d = Math.hypot(x - Hero.x, y - Hero.y), walk = Math.hypot(x - f.x, y - f.y); if (d < S.back || d > S.keep - 6 || kind && !fits(f, x, y)) return;
        let cost = walk + Math.max(0, 135 - d, d - 168) * .5; // удобно с 135 до 168: успевает плюнуть, а герой — шагнуть
        if (need === 'шаг' || need === 'отход') { if (walk > 48 || kind && walk < 22) return; if (!kind) cost += 46; if (need === 'отход') cost -= Math.min(40, d - far) * 1.6; else cost += Math.max(0, d - far - 10) * 1.5; } // между плевками — короткий шаг вбок, а не бегство
        else if (d > far + 30) cost += (d - far - 30) * .8;
        for (const o of Foes.list) if (o !== f && o.state !== 'idle') { const p = o.goal || [o.x, o.y], e = gap(x, y, f, p[0], p[1], o); if (e < 1) return; if (e < 1.6) cost += (1.6 - e) * 40;
          if (o.mind) { const q = turnTo(Math.atan2(y - Hero.y, x - Hero.x), Math.atan2(p[1] - Hero.y, p[0] - Hero.x)); if (q < .8) cost += (.8 - q) * 50; } } // стреляют с разных сторон
        { const u = ((Hero.x - f.x) * (x - f.x) + (Hero.y - f.y) * (y - f.y)) / (walk * walk || 1); if (u > 0 && u < 1 && Math.hypot(f.x + (x - f.x) * u - Hero.x, f.y + (y - f.y) * u - Hero.y) < 90) cost += 60; } // не мимо героя
        for (const [a, b] of [[26, 0], [-26, 0], [0, 20], [0, -20]]) if (!fits(f, x + a, y + b)) cost += 5; // не в угол
        if (f.goal && Math.hypot(x - f.goal[0], y - f.goal[1]) < 10) cost -= 14; L.push({ x, y, cost }); };
      add(f.x, f.y, 0); if (f.goal) add(f.goal[0], f.goal[1], 1); for (const r of [26, 38, 56]) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + f.seed; add(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, 1); }
      if (need !== 'шаг' && need !== 'отход') for (const R of [135, 160]) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; add(Hero.x + Math.cos(a) * R, Hero.y + Math.sin(a) * R, 1); }
      const firm = q => { const a = q.x - f.x, b = q.y - f.y, n = Math.hypot(a, b); return n > 7 && !Spit.clear(f, q.x - a / n * 5, q.y - b / n * 5); }; // линия чиста с запасом: иначе встанет на волосок от неё и замрёт
      const c = best(f, L, q => !(need === 'шаг' && poor(f, q.x, q.y)) && !Spit.clear(f, q.x, q.y) && (need !== 'место' || firm(q)) && Bow.visible({ x: q.x, y: q.y }) && !!(q.to = reach(f, F, q.x, q.y)) && q.to.far < Math.hypot(q.x - f.x, q.y - f.y) * 1.5 + 30);
      if (c) { f.goal = [c.x, c.y]; f.way = trace(F, c.to.i); return true; }
      if (need === 'шаг' || need === 'отход') return false;
      const to = reach(f, F, Hero.x, Hero.y); f.goal = null; f.way = trace(F, to ? to.i : beside(F, Hero.x, Hero.y)); return false; } }; // стрелять неоткуда — просто идёт к герою по пути

  // Крыса: место для прыжка — в 62–96 точках, с чистой дорогой к герою, не рядом с другой Крысой и не у неё за спиной. Издалека ей всё равно куда; после промаха отбегает, а не кусает в упор.
  PICK.rat = f => { const J = f.leap, F = flood(f), far = Math.hypot(f.x - Hero.x, f.y - Hero.y), L = [];
    for (const R of [66, 92]) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + f.seed, x = Hero.x + Math.cos(a) * R, y = Hero.y + Math.sin(a) * R; if (!fits(f, x, y)) continue; let cost = Math.hypot(x - f.x, y - f.y) + Math.sin(f.seed * 9 + i * 2.3 + (f.hop || 0)) * 14;
      const ok = !Foes.list.some(o => { if (o === f || o.state === 'idle') return false; const p = o.goal || [o.x, o.y], e = gap(x, y, f, p[0], p[1], o); if (e < 1) return true; if (o.leap) { const q = turnTo(Math.atan2(p[1] - Hero.y, p[0] - Hero.x), a); if (q < .9) cost += (.9 - q) * 50; } return false; });
      for (const [p, q] of [[20, 0], [-20, 0], [0, 15], [0, -15]]) if (!fits(f, x + p, y + q)) cost += 4; if (f.shun && Math.hypot(x - f.shun[0], y - f.shun[1]) < 30) cost += 150; if (ok) L.push({ x, y, cost }); }
    const c = best(f, L, q => !Rat.clear(f, q.x, q.y) && Bow.visible(q) && !!(q.to = reach(f, F, q.x, q.y)) && q.to.far < Math.hypot(q.x - f.x, q.y - f.y) * 1.6 + 40);
    if (c) { f.goal = [c.x, c.y]; f.way = trace(F, c.to.i); f.why = far < J.near ? 'отбегает' : 'к прыжку'; } else { const to = reach(f, F, Hero.x, Hero.y); f.goal = null; f.way = trace(F, to ? to.i : beside(F, Hero.x, Hero.y)); f.why = 'к герою: нет места'; } };
  // Перебежки: бежит быстро, замирает на миг. Возвращает true, если пора сжиматься для прыжка: только с места и не на бегу.
  function rat(f, dt, far, way, ready) { const J = f.leap, ux = (Hero.x - f.x) / far, uy = (Hero.y - f.y) / far; f.plan = (f.plan || 0) - dt; f.bored = (f.bored || 0) + dt;
    const there = f.goal && Math.hypot(f.goal[0] - f.x, f.goal[1] - f.y) < (way ? 1.5 : 7); if (ready && (there || f.hush > 0 || f.bored > 1.6)) { f.goal = null; f.why = 'прыгает'; return true; }
    if (f.hits !== f.felt) { f.felt = f.hits; f.hush = 0; f.dash = 0; f.hop = (f.hop || 0) + 1; f.plan = 0; } // попали — шарахнулась в другую сторону
    if (f.hush > 0) { f.hush -= dt; f.u = [0, 0]; f.still = (f.still || 0) + dt; f.rest = true; f.why = 'замерла'; f.dir = [ux, uy]; if (f.hush <= 0) { f.hop++; f.plan = 0; } return false; }
    f.rest = false; if (f.plan <= 0 || there) { f.plan = .3; PICK.rat(f); }
    let to = f.goal || [Hero.x, Hero.y]; const gx = to[0] - f.x, gy = to[1] - f.y, gl = Math.hypot(gx, gy); // бежит рывками из стороны в сторону: на бегу стрелы мажут, зато сжавшаяся и упавшая — лёгкая цель
    if (gl > 30) { const a = Math.atan2(gy, gx) + ((f.hop || 0) % 2 ? 1 : -1) * J.zig, r = Math.min(50, gl * .8), x = f.x + Math.cos(a) * r, y = f.y + Math.sin(a) * r; if (straight(f, f.x, f.y, x, y)) to = [x, y]; }
    const s = go(f, to[0], to[1], f.speed * (f.reel < f.stagger ? .35 : 1), dt, 0, 20); f.walk += s / f.art.stride; f.still = s > .3 ? 0 : (f.still || 0) + dt; f.dir = f.mv && s > .3 ? f.mv : [ux, uy];
    if (f.still > .4 && !there) { f.shun = f.goal || null; f.still = 0; f.plan = 0; f.hop = (f.hop || 0) + 1; } // упёрлась — берёт другое место
    f.dash = (f.dash || 0) + dt; if (f.dash > J.dash + f.seed * 7 % .1) { f.dash = 0; f.hop = (f.hop || 0) + 1; if (far < 170 && f.hop % 3 === 0) f.hush = J.hush + f.seed * 5 % .08; } return false; }

  // --- Слой 3. Шаг. Ведёт тело к точке: плавно разворачивает ход, обходит соседа заранее, не заходит в него. Быстрее своей скорости никто не ходит. soft — за сколько точек до цели замедляется.
  const first = (f, o) => Math.hypot(f.x - Hero.x, f.y - Hero.y) + f.seed * 3 < Math.hypot(o.x - Hero.x, o.y - Hero.y) + o.seed * 3; // в тесноте первым идёт ближний к герою, второй уступает: в дверях не толкаются на равных
  function go(f, x, y, v, dt, soft, accel) { const p = next(f, x, y); if (!p) return 0; let hx = p[0] - f.x, hy = p[1] - f.y; const L = Math.hypot(hx, hy), end = Math.hypot(x - f.x, y - f.y); if (end < 1.5) { f.u = [0, 0]; return 0; } hx /= L || 1; hy /= L || 1;
    const w = K.around(f, hx, hy, dt, end); hx = w[0] * w[2]; hy = w[1] * w[2];
    for (const o of Foes.list) if (o !== f) { const e = gap(f.x, f.y, f, o.x, o.y, o), ax = f.x - o.x, ay = f.y - o.y, q = Math.hypot(ax, ay); if (e < 1 && q > 1e-3) { const k = (1 - e) * (first(f, o) ? .5 : 1.6); hx += ax / q * k; hy += ay / q * k; } }
    const m = Math.hypot(hx, hy), k = (m > 1 ? 1 / m : 1) * (soft ? Math.min(1, .25 + end / soft) : 1); f.u = f.u || [0, 0]; const a = Math.min(1, dt * accel); f.u[0] += (hx * k - f.u[0]) * a; f.u[1] += (hy * k - f.u[1]) * a; return shift(f, f.u[0] * v, f.u[1] * v, dt); }
  function shift(f, vx, vy, dt) { const x = f.x, y = f.y; K.move(f, vx * dt, vy * dt); const s = Math.hypot(f.x - x, f.y - y); if (s > 1e-3) f.mv = [(f.x - x) / s, (f.y - y) / s]; return s; }
  // Куда смотрит на ходу: обходит — туда, куда идёт; близко к герою или готов атаковать — на героя.
  function look(f, ux, uy, turned) { f.dir = turned && f.mv && f.mv[0] * ux + f.mv[1] * uy < .75 ? f.mv : [ux, uy]; }

  // Мертвец в погоне. Издалека целит не в самого героя, а чуть в свою сторону от него, и сходится с ним только вблизи: поэтому идут порознь, а не одной кучей.
  function dead(f, dt) { const far = Math.hypot(Hero.x - f.x, Hero.y - f.y) || 1; f.plan = (f.plan ?? f.seed * .03) - dt; if (f.plan <= 0 || f.slot == null) { f.plan = .24 + (f.seed * 7 % 1) * .08; PICK.dead(f); }
    let R = f.ring; if (!f.queue) { for (R = Math.min(120, f.ring + Math.max(0, far - 60) * .7); R > f.ring; R -= 14) { const x = Hero.x + Math.cos(f.slot) * R, y = Hero.y + Math.sin(f.slot) * R; if (fits(f, x, y) && K.open(x, y, Hero.x, Hero.y)) break; } R = Math.max(R, f.ring); }
    const x = Hero.x + Math.cos(f.slot) * R, y = Hero.y + Math.sin(f.slot) * R; f.goal = [Hero.x + Math.cos(f.slot) * f.ring, Hero.y + Math.sin(f.slot) * f.ring]; f.aimAt = [x, y];
    f.bored = f.queue ? (f.bored || 0) + dt : Math.max(0, (f.bored || 0) - dt * .5); const near = f.queue && Math.hypot(x - f.x, y - f.y) < (f.rest ? 16 : 4), v = f.speed * (f.reel < f.stagger ? .35 : 1), s = near ? (f.u = [0, 0], 0) : go(f, x, y, v, dt, f.queue ? 24 : 0, 11);
    f.rest = near; f.walk += s / f.art.stride; f.still = s > .15 ? 0 : (f.still || 0) + dt; look(f, (Hero.x - f.x) / far, (Hero.y - f.y) / far, far > 62 && s > .3); if (f.turnAt && !f.queue) f.why = 'обход: преграда'; }

  // Чем плохо место (x, y), с которого сейчас можно плюнуть. Пусто — стоять дальше. Той же меркой проверяется и новое место: менять плохое на плохое незачем.
  function poor(f, x, y) { const far = Math.hypot(Hero.x - x, Hero.y - y) || 1, ux = (Hero.x - x) / far, uy = (Hero.y - y) / far;
    for (const o of Foes.list) if (o !== f && o.state !== 'idle' && o.state !== 'notice') { const a = o.x - x, b = o.y - y, u = a * ux + b * uy, v = a * uy - b * ux;
      if (gap(x, y, f, o.x, o.y, o) < .95) return 'переходит: тесно';
      if (!o.mind && o.state === 'chase' && !o.rest && u > 10 && u < far - 45 && Math.abs(v) < 24) return 'переходит: свой идёт на линию'; // вот-вот закроет; кто уже у героя — не мешает
      if (o.mind && o.seed < f.seed && turnTo(Math.atan2(y - Hero.y, x - Hero.x), Math.atan2(o.y - Hero.y, o.x - Hero.x)) < .4) return 'переходит: стреляют с одной стороны'; } // уступает один из двух
    return far < 122 ? 'переходит: герой подобрался' : ''; }
  // Плевун между плевками. Возвращает true, если пора плевать. clearNow — что мешает линии: '', 'stone', 'left', 'right'.
  function spit(f, dt, far, see, clearNow, ready) { const S = f.spit, ux = (Hero.x - f.x) / far, uy = (Hero.y - f.y) / far, good = far <= S.keep && see && !clearNow; f.plan = (f.plan || 0) - dt; f.moved = (f.moved || 0) + dt;
    if (good && ready && !(f.goal && f.why === 'отход: герой рядом')) { f.goal = null; f.why = 'плюёт'; return true; }
    if (far < S.back && f.back < -3) { f.back = .8; if (PICK.spit(f, 'отход')) { f.why = 'отход: герой рядом'; f.moved = 0; } } // пятится не чаще раза в 3,8 с и не дольше 0,8 с — как и прежде
    else if (good && !f.goal && f.cool > .25 && (f.moved > 1.5 || f.shot) && f.plan <= 0) { f.plan = .25; f.shot = false; const why = poor(f, f.x, f.y); if (why && PICK.spit(f, 'шаг')) { f.why = why; f.moved = 0; } } // стоит, пока место хорошее; между плевками переходит только по поводу
    else if (!good && f.plan <= 0) { f.plan = .3; f.shot = false; const why = clearNow === 'stone' ? 'нет прострела' : clearNow ? 'свой на линии' : far > S.keep ? 'далеко' : 'за краем экрана'; PICK.spit(f, 'место'); f.why = why; f.moved = 0; }
    if (f.why === 'отход: герой рядом' && f.back <= 0) f.goal = null;
    if (good && f.goal && f.moved > 1.1) f.goal = null; // не успел дойти — и так хорошо
    f.idle = f.goal || good ? 0 : (f.idle || 0) + dt; const wait = !f.goal && !good && see && far < (clearNow === 'stone' ? S.back + 20 : S.keep - 20) && !(clearNow === 'stone' && f.idle > 1.2); if (wait) f.why = clearNow === 'stone' ? 'ждёт: нет прострела' : 'ждёт: свой на линии'; // чистого места нет совсем — стоит на своей дистанции, а не лезет в свалку; за камнем ждёт недолго: иначе оба могут стоять вечно
    const to = f.goal || (good || wait ? null : [Hero.x, Hero.y]); let s = 0;
    if (to) { const v = f.speed * (f.reel < f.stagger ? .35 : 1) * Gait.pace(f); s = go(f, to[0], to[1], v, dt, 16, 8); if (f.goal && Math.hypot(to[0] - f.x, to[1] - f.y) < 3) { f.goal = null; } } else { f.u = [0, 0]; if (good) f.why = far > S.keep - 1 ? f.why : 'место годится'; }
    if (!f.goal && good && f.why !== 'плюёт') f.why = 'место годится';
    look(f, ux, uy, s > .2 && f.why !== 'отход: герой рядом' && f.cool > .25); f.rest = !to; Gait.walk(f, s); return false; }

  // --- Показ: что каждый выбрал и почему. Точки — рассмотренные места (зелёные годятся, серые хуже), крест — выбранное, ломаная — путь, тонкая линия — расстояние до героя. Подписи — обычным текстом поверх игры.
  let box = null; const tags = [];
  function draw(g) { g.lineWidth = 1; for (const f of Foes.list) { const live = f.state !== 'idle' && f.state !== 'notice', to = on ? f.aimAt && !f.mind ? f.aimAt : f.goal : null, end = to || (live && f.state === 'chase' && (!on || !f.rest) ? [Hero.x, Hero.y] : null), col = f.mind ? '#ffb347' : '#8fe36b';
      const b = feet(f), w = girth(f); g.strokeStyle = 'rgba(120,180,255,.9)'; g.strokeRect(Math.round(f.x - b[0]) + .5, Math.round(f.y - b[1]) + .5, b[0] * 2, b[1] * 2); g.strokeStyle = 'rgba(120,180,255,.45)'; g.beginPath(); g.ellipse(f.x, f.y, w[0], w[1], 0, 0, 7); g.stroke();
      if (!live) continue; g.strokeStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(Hero.x, Hero.y); g.stroke();
      if (on && f.state === 'chase') for (const c of f.seen || []) { g.fillStyle = c.ok ? '#6dff8a' : c.to ? 'rgba(200,220,200,.75)' : 'rgba(150,150,165,.5)'; g.fillRect(Math.round(c.x) - 1, Math.round(c.y) - 1, 2, 2); }
      if (end && f.state === 'chase') { g.strokeStyle = col; g.beginPath(); g.moveTo(f.x, f.y); if (on && f.turnAt) { const k = (f.way || []).indexOf(f.turnAt); for (const p of f.way.slice(Math.max(0, k))) g.lineTo(p[0], p[1]); } g.lineTo(end[0], end[1]); g.stroke(); const q = f.goal || end; g.beginPath(); g.moveTo(q[0] - 4, q[1] - 4); g.lineTo(q[0] + 4, q[1] + 4); g.moveTo(q[0] + 4, q[1] - 4); g.lineTo(q[0] - 4, q[1] + 4); g.stroke(); } } }
  const DO = { idle: 'спит', notice: 'заметил', windup: 'замах', strike: 'атака', recover: 'пауза' };
  function label() { if (!box) { box = document.createElement('div'); box.id = 'tact'; box.style.cssText = 'position:fixed;inset:0;z-index:4;pointer-events:none;overflow:hidden;font:600 11px/1.25 system-ui,sans-serif;text-align:center;color:#fff'; document.body.appendChild(box); }
    box.hidden = !show || !!CRYPT.pause && !!document.querySelector('.lab.full'); if (box.hidden) return; const C = CRYPT.cam, L = Foes.list; while (tags.length < L.length) { const e = document.createElement('div'); e.style.cssText = 'position:absolute;width:160px;margin-left:-80px;white-space:nowrap;text-shadow:0 0 3px #000,0 1px 2px #000,0 0 5px #000'; box.appendChild(e); tags.push(e); }
    const up = L.map((f, i) => [f, i, (f.y + 8 - C.y) * C.scale, (f.x - C.x) * C.scale]).sort((a, b) => a[2] - b[2]), at = {}; up.forEach((q, i) => { for (const o of up.slice(0, i)) if (Math.abs(o[3] - q[3]) < 110 && q[2] - o[2] < 14) q[2] = o[2] + 14; at[q[1]] = q; }); // подписи не ложатся друг на друга
    tags.forEach((e, i) => { const f = L[i]; e.hidden = !f; if (!f) return; const t = `${Math.round(Math.hypot(f.x - Hero.x, f.y - Hero.y))} · ${DO[f.state] || (on ? f.why : 'к герою') || ''}`; if (e.textContent !== t) e.textContent = t; e.style.color = f.mind ? '#ffd08a' : '#c9f5b4'; e.style.transform = `translate(${Math.round(at[i][3])}px,${Math.round(at[i][2])}px)`; }); }
  function fresh(f) { f.plan = null; f.goal = f.aimAt = f.slot = f.turnAt = null; f.u = [0, 0]; f.rest = false; } // после удара место выбирает заново
  setInterval(() => { if (window.CRYPT && (show || box && !box.hidden)) label(); }, 33);

  return { get on() { return on; }, set on(v) { on = v; }, get show() { return show; }, set show(v) { show = v; if (box) box.hidden = !v; }, init(k) { K = k; }, feet, girth, push, gap, straight, dead, spit, rat, fresh, draw };
})();

// Походка Плевуна: ход неровный, как у тяжёлого тела, — рывок, пока переносит вес, и заминка, когда нога приняла его. Средняя скорость прежняя.
const Gait = (() => {
  let on = true; const A = FOES.spit.art, PLAIN = A.walk; A.walk = A.heavy; const N = 64, K = .42, AT = .2; // K — насколько неровно; AT — в какой доле полушага ход самый медленный
  const raw = p => 1 - K * Math.cos(2 * Math.PI * (p * 2 - AT)), mean = (() => { let s = 0; for (let i = 0; i < N; i++) s += 1 / raw(i / N); return s / N; })();
  return { get on() { return on; }, set on(v) { on = v; A.walk = v ? A.heavy : PLAIN; }, pace: f => on ? raw((f.walk % 1 + 1) % 1) * mean : 1, // множитель скорости; mean держит среднюю скорость на месте
    // Остановился — корпус по инерции качнулся вперёд и осел: [скос, высота]. Тело уже стоит, колышется только рисунок.
    settle(f) { const t = f.still || 0, p = f.ran || 0; if (!on || f.state !== 'chase' || t < .02 || t > .6 || p < .2) return [0, 1]; const k = Math.exp(-t / .13), c = Math.cos(t * 15); return [-f.mv[0] * .11 * k * c, 1 - .075 * k * c]; },
    // Фаза шага идёт ровно за пройденным путём. Пятится — кадры в обратную сторону. Нога встала — пыль и глухой шаг.
    walk(f, s) { if (s > .1) { f.ran = f.still ? 0 : Math.min(1, (f.ran || 0) + 1 / 60); f.still = 0; } else f.still = (f.still || 0) + 1 / 60; if (!s) return; const back = f.mv[0] * f.dir[0] + f.mv[1] * f.dir[1] < -.3 ? -1 : 1, w = f.walk; f.walk += s / f.art.stride * back; if (f.walk < 0) f.walk += 8; // ran — сколько шёл без остановки
      if (Math.floor(f.walk * 2) !== Math.floor(w * 2)) { Light.step(f.x + f.mv[0] * 9, f.y + f.mv[1] * 6, 2); if (Bow.visible(f)) Sound.play('tread'); } } };
})();
