// Противники. Числа — FOES в data.js. Противник стоит в списке мишеней (Targets.list): автоприцел, упреждение и попадания стрел
// работают по нему так же, как по чучелу. Здесь — его поведение, урон герою, временный рисунок и проверочные бои.
// Три разные зоны: тело (box — чем упирается в стены), зона попадания стрелы (r вокруг ног) и зона удара (reach × wide перед ним).
'use strict';

const Foes = (() => {
  const list = [], gone = []; // живые и падающие
  let props = [], dummies = [], trial = 0, rest = 0, taken = 0, down = 0, hurtT = 9, hurtDir = [1, 0], flow = null, flowT = 0, diag = /[?&](zones|debug)/.test(location.search);
  const HP = 100, G = 16, box = [7, 4]; // здоровье героя; шаг сетки обхода; половины тела противника
  // Проверочные бои: где стоит герой и где противники.
  let TRIALS = [null], quiet = false, onStart = () => {}; // варианты комнаты — rooms.js

  function init(p, room, reset) { Tact.init({ around, move, open }); props = p; dummies = p.filter(q => q.target); TRIALS = room.fights; quiet = !!room.quiet; onStart = reset; for (const k in FOES) sheet(FOES[k]); Hero.hp = Hero.max = HP; if (!btn) button(); const m = /[?&]foes=(\d)/.exec(location.search); start(m && TRIALS[+m[1]] ? +m[1] : room.main); }
  // Что из этого файла нужно врагам со своим поведением.
  const kit = { set: (f, s) => set(f, s), face: (f, n) => face(f, n), move: (f, x, y) => move(f, x, y), heading: f => heading(f), harm: (n, d) => harm(n, d), get down() { return !!down; } };
  function spawn(kind, x, y) {
    for (let r = 0; r < 120 && !free(x, y, FOES[kind]); r += 8) for (let a = 0; a < 6.28; a += .5) if (free(x + Math.cos(a) * r, y + Math.sin(a) * r, FOES[kind])) { x += Math.cos(a) * r; y += Math.sin(a) * r; break; } // место занято — встаёт рядом
    const f = Object.assign({ foe: kind, x, y, vx: 0, vy: 0, dir: [0, 1], side: 1, oct: 2, view: 's', turn: 0, state: 'idle', t: 0, walk: 0, flinch: 9, reel: 9, from: [0, 0], crit: false, seed: Math.random() * 9,
      sway: 0, spin: 0, arrows: [], marks: [], hits: 0, struck: false, mix: 9, was: null, mv: [0, 1], loose: null }, FOES[kind]);
    f.max = f.hp; list.push(f); Targets.list.push(f); return f;
  }
  function clear() { for (const f of list) drop(f); list.length = gone.length = 0; Targets.extra.length = 0; }
  const drop = f => { const i = Targets.list.indexOf(f); if (i >= 0) Targets.list.splice(i, 1); };
  // Бой n: чучела убираются из комнаты, герой встаёт на место, здоровье полное. Бой 0 — чучела возвращаются.
  function start(n) {
    clear(); Spit.reset(); Rat.reset(); onStart(); trial = n; rest = 0; taken = 0; down = 0; hurtT = 9; Bow.reset(); Hero.hp = Hero.max; flow = null;
    Targets.list.length = 0; for (const d of dummies) d.hidden = !!n; Room.hide(n ? dummies : []); // в бою чучел нет совсем: ни мишеней, ни преград
    if (!n) { for (const d of dummies) Targets.list.push(d); label(); return; }
    const T = TRIALS[n]; Hero.place({ x: T.hero[0], y: T.hero[1] }); for (const [x, y, kind = 'dead', st = 'chase'] of T.at) { const f = spawn(kind, x, y), L = Math.hypot(Hero.x - f.x, Hero.y - f.y) || 1; f.state = st; f.dir = st === 'idle' ? [0, 1] : [(Hero.x - f.x) / L, (Hero.y - f.y) / L]; face(f, 9); } label(); // в проверочном бою противники сразу идут к герою
  }

  // --- Обход преград: волна по сетке от героя; каждый идёт в соседнюю клетку, которая ближе к герою.
  const free = (x, y, f) => { const b = f ? Tact.feet(f) : box; return !Room.blocked(x, y, b[0], b[1]); };
  function wave() {
    const W = Math.ceil(Room.w / G), H = Math.ceil(Room.h / G), d = new Int16Array(W * H).fill(-1), q = [];
    const c0 = Math.floor(Hero.x / G), r0 = Math.floor(Hero.y / G); d[r0 * W + c0] = 0; q.push(c0, r0);
    for (let i = 0; i < q.length; i += 2) { const c = q[i], r = q[i + 1], v = d[r * W + c];
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = c + dc, b = r + dr; if (a < 0 || b < 0 || a >= W || b >= H || d[b * W + a] >= 0 || !free(a * G + G / 2, b * G + G / 2)) continue; d[b * W + a] = v + 1; q.push(a, b); } }
    flow = { W, H, d };
  }
  // Прямая до точки свободна для тела.
  function clearWay(x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6); for (let i = 1; i <= n; i++) if (!free(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; }
  function heading(f) {
    if (clearWay(f.x, f.y, Hero.x, Hero.y)) return [Hero.x - f.x, Hero.y - f.y];
    const { W, H, d } = flow, c = Math.floor(f.x / G), r = Math.floor(f.y / G); let best = null, bd = d[r * W + c] < 0 ? 1e9 : d[r * W + c];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const a = c + dc, b = r + dr; if (a < 0 || b < 0 || a >= W || b >= H) continue; const v = d[b * W + a];
      if (v < 0 || v >= bd || dc && dr && (d[r * W + a] < 0 || d[b * W + c] < 0)) continue; bd = v; best = [a * G + G / 2 - f.x, b * G + G / 2 - f.y]; } // углы не срезает
    return best || [Hero.x - f.x, Hero.y - f.y];
  }
  // Между двумя точками нет стены и преграды — для удара: сквозь колонну и угол он не достаёт.
  function open(x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3); for (let i = 1; i < n; i++) if (Room.blocked(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, .5, .5)) return false; return true; }
  // Мягкое столкновение с героем: тела расталкиваются тем сильнее, чем глубже зашли друг в друга, но не намертво —
  // герой может протиснуться, а запереть его нельзя. Противник уступает больше (70 %); кого держит стена — тот стоит, двигается другой.
  const PUSH = 14; // на каком расстоянии тела упираются — Tact.push
  function shove(f, dt) {
    let ax = f.x - Hero.x, ay = f.y - Hero.y, q = Math.hypot(ax, ay); const BODY = Tact.push(f); if (q >= BODY) return; if (q < .01) { ax = Math.cos(f.seed); ay = Math.sin(f.seed); q = 1; }
    const k = Math.min(BODY - q, (BODY - q) * PUSH * dt), ux = ax / q, uy = ay / q, x0 = f.x, y0 = f.y;
    move(f, ux * k * .7, uy * k * .7); const left = k - Math.hypot(f.x - x0, f.y - y0); // что не смог пройти противник, проходит герой
    if (Room.blocked(Hero.x - ux * left, Hero.y)) { if (!Room.blocked(Hero.x, Hero.y - uy * left)) Hero.y -= uy * left; } else { Hero.x -= ux * left; if (!Room.blocked(Hero.x, Hero.y - uy * left)) Hero.y -= uy * left; }
  }
  // Живые противники мягко расходятся, если зашли друг в друга: вбок держатся на ширину тела, в глубину — ближе. Кто замахнулся или бьёт — стоит на месте, уступают ему.
  // К герою расталкивание не подталкивает: ближе он подходит только своим шагом. Сквозь друг друга пройти можно, проход они не запирают.
  const APART = 70; // сколько места занимает каждый — girth в tact.js
  const gap = (a, b) => Tact.gap(a.x, a.y, a, b.x, b.y, b);
  function apart(dt) {
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j], e = gap(a, b); if (e >= 1) continue;
      let ux = a.x - b.x, uy = a.y - b.y, q = Math.hypot(ux, uy); if (q < .5) { ux = Math.cos(a.seed); uy = Math.sin(a.seed); q = 1; } ux /= q; uy /= q;
      for (const [f, s] of [[a, 1], [b, -1]]) { if (f.state === 'windup' || f.state === 'strike') continue;
        let px = ux * s, py = uy * s; const hx = Hero.x - f.x, hy = Hero.y - f.y, h = Math.hypot(hx, hy) || 1, k = (px * hx + py * hy) / h; if (k > 0) { px -= hx / h * k; py -= hy / h * k; }
        move(f, px * (1 - e) * APART * dt, py * (1 - e) * APART * dt); }
    }
  }
  // Обход соседа — заранее, ещё до касания: впереди на пути другой противник — берёт чуть вбок и проходит рядом. Сторону выбирает один раз: ту, с которой уже стоит.
  // Вбок не пройти (узкий проход) — сбавляет шаг и идёт следом. Никого не окружает: цель у всех по-прежнему одна — герой.
  let crowd = true; const AHEAD = 84, VEER = 1.1, SMOOTH = 7; // crowd = false — прежнее правило, для сравнения
  function around(f, hx, hy, dt, lim = 1e9) { // lim — дальше своей цели никого не обходит
    const nx = -hy, ny = hx, g0 = Tact.girth(f); let best = null, want = 0, lat = 0, near = 0;
    for (const o of list) { if (o === f) continue; const g1 = Tact.girth(o), need = Math.abs(nx) * (g0[0] + g1[0]) + Math.abs(ny) * (g0[1] + g1[1] + 4), rx = o.x - f.x, ry = o.y - f.y, go = rx * hx + ry * hy, l = rx * nx + ry * ny; if (go <= 0 || go > AHEAD || go > lim + 8 || Math.abs(l) >= need) continue;
      const w = (1 - Math.abs(l) / need * .6) * Math.min(1, 1.35 * (1 - go / AHEAD)); if (w > want) { best = o; want = w; lat = l; near = go; } }
    let s = 0, slow = 1;
    if (best) { if (f.pass !== best) { f.pass = best; f.by = Math.abs(lat) > 2 ? -Math.sign(lat) : Math.sin(f.seed * 7) < 0 ? -1 : 1; }
      const way = k => free(f.x + nx * k * 20 + hx * 6, f.y + ny * k * 20 + hy * 6, f) && free(f.x + nx * k * 10, f.y + ny * k * 10, f);
      if (way(f.by)) s = f.by; else if (way(-f.by)) s = f.by = -f.by; const e = gap(f, best);
      if (s) slow = e < .9 ? .7 : 1; else if (e < 1.5 && Math.hypot(best.x - Hero.x, best.y - Hero.y) < Math.hypot(f.x - Hero.x, f.y - Hero.y)) slow = Math.max(.2, (e - 1) / .5); } // вплотную в спину не толкает
    else f.pass = null;
    f.veer = (f.veer || 0) + (s * want - (f.veer || 0)) * Math.min(1, dt * SMOOTH); f.pace = (f.pace ?? 1) + (slow - (f.pace ?? 1)) * Math.min(1, dt * SMOOTH);
    const x = hx + nx * f.veer * VEER, y = hy + ny * f.veer * VEER, m = Math.hypot(x, y) || 1; return [x / m, y / m, f.pace];
  }
  function move(f, dx, dy) { if (free(f.x + dx, f.y, f)) f.x += dx; if (free(f.x, f.y + dy, f)) f.y += dy; }

  // --- Поведение. idle — не заметил, стоит поникший; notice — заметил: поворачивается, вскидывает голову, хрипит, с места не сходит; chase — идёт к герою; windup — замах (направление уже выбрано); strike — удар; recover — восстановление.
  const MIX = .1; // столько секунд прежний кадр перетекает в новый при смене движения: без скачка позы, на тайминги не влияет
  const set = (f, s) => { if (f.art && s !== 'strike' && s !== 'recover') { f.was = { n: frame(f), view: f.view, side: f.side }; f.mix = 0; } f.state = s; f.t = 0; };
  function zone(f, x, y) { const u = (x - f.x) * f.dir[0] + (y - f.y) * f.dir[1], v = Math.abs(-(x - f.x) * f.dir[1] + (y - f.y) * f.dir[0]); return u > -4 && u < f.reach && v < f.wide; }
  function think(f, dt) {
    const dx = Hero.x - f.x, dy = Hero.y - f.y, far = Math.hypot(dx, dy) || 1, x0 = f.x, y0 = f.y, alive = !down;
    f.t += dt; f.flinch += dt; f.reel += dt; f.mix += dt; if (alive && !(f.leap && f.state === 'strike')) shove(f, dt); // в прыжке пролетает сквозь
    if (f.leap) Rat.think(f, dt, kit);
    else if (f.mind) Spit.think(f, dt, kit);
    else if (f.state === 'idle') {
      if (alive && f.hits) { set(f, 'chase'); Sound.play('groan'); } // стрела будит сразу
      else if (alive && far < f.see && (!f.fair || [-12, 12].every(d => Bow.visible({ x: f.x + d, y: f.y }))) && Room.shot(f.x, f.y, Hero.x, Hero.y)) { set(f, f.wake ? 'notice' : 'chase'); f.turn = .09; f.rasp = !f.wake; if (!f.wake) Sound.play('groan'); } // замечает каждый сам за себя
    } else if (f.state === 'notice') { f.dir = [dx / far, dy / far]; f.turn += dt; face(f, 0); if (!f.rasp && f.t > f.wake * .3) { f.rasp = true; Sound.play('wake'); }
      if (f.t >= f.wake) set(f, 'chase'); } // стрела ранит, но пробуждение не обрывает
    else if (f.state === 'chase') {
      if (!alive) set(f, 'idle');
      else if (far < f.near && clearWay(f.x, f.y, Hero.x, Hero.y)) { set(f, 'windup'); f.dir = [dx / far, dy / far]; face(f, 9); Sound.play('groan'); } // направление удара решено здесь и больше не меняется
      else if (Tact.on) { Tact.dead(f, dt); f.turn += dt; face(f, 0); }
      else { let [hx, hy] = heading(f); const L = Math.hypot(hx, hy) || 1, v0 = f.speed * (f.reel < f.stagger ? .35 : 1); let v = v0; hx /= L; hy /= L;
        if (crowd) { const w = around(f, hx, hy, dt); hx = w[0]; hy = w[1]; v = v0 * w[2]; }
        for (const o of list) if (o !== f) { const ax = f.x - o.x, ay = f.y - o.y, q = Math.hypot(ax, ay) || 1; if (q < 1e-3) continue; const e = gap(f, o); if (e < 1) { hx += ax / q * (1 - e) * 2.2; hy += ay / q * (1 - e) * 2.2; } } // не слипаются: вбок держатся на ширину тела, в глубину — ближе
        { const m = Math.hypot(hx, hy); if (m > 1) { hx /= m; hy /= m; } } // расталкивание не разгоняет быстрее собственной скорости
        { const wx = f.x, wy = f.y; move(f, hx * v * dt, hy * v * dt); const L = Math.hypot(f.x - wx, f.y - wy); f.walk += L / (f.art ? f.art.stride : 40); if (L > 1e-4) f.mv = [(f.x - wx) / L, (f.y - wy) / L]; } // шаг считается по пройденному пути: упёрся — ноги стоят
        f.dir = [dx / far, dy / far]; f.turn += dt; face(f, 0); }
    } else if (f.state === 'windup') { if (f.t >= f.windup) { set(f, 'strike'); f.struck = false; Sound.play('swing'); } }
    else if (f.state === 'strike') {
      if (!f.struck && f.t >= (f.hitAt || 0) - 1e-6) { f.struck = true; Light.step(f.x + f.dir[0] * 16, f.y + f.dir[1] * 12, 1); if (alive && zone(f, Hero.x, Hero.y) && open(f.x, f.y, Hero.x, Hero.y)) harm(f.dmg, f.dir); } // урон — на кадре контакта: герой в зоне и между ними нет преграды
      if (f.t >= f.strike) set(f, 'recover');
    } else if (f.state === 'recover') { if (f.t >= f.recover) { set(f, 'chase'); Tact.fresh(f); } }
    f.vx = (f.x - x0) / dt; f.vy = (f.y - y0) / dt; // скорость — для упреждения стрелка
  }
  function harm(n, dir) {
    Hero.hp = Math.max(0, Hero.hp - n); taken += n; hurtT = 0; hurtDir = dir; Sound.play(Hero.soul ? 'soul' : 'ouch'); if (Hero.soul) Hero.soul.hurt(dir[0], dir[1]);
    if (!Hero.hp) { down = 1e-6; Bow.reset(); if (Hero.soul) Hero.soul.die(); }
  }
  // Стрела попала. Урон, цифра, стрела остаётся в теле, тело дёргается по ходу стрелы. Атаку попадание не прерывает: на ходу он лишь сбивается с шага.
  function hit(f, a, x, y, half) {
    f.hits++; f.hp -= a.dmg; f.flinch = 0; f.from = [a.dx, a.dy]; f.crit = !!a.head; f.nodSide = Math.random() < .5 ? -1 : 1;
    if (f.reel > f.steady) f.reel = 0; // с шага сбивается не чаще раза в steady секунд: частыми попаданиями его не удержать
    // Стрела остаётся в той части тела, куда попала (голова или грудь), и дальше движется вместе с ней. Запоминаем её в координатах этой части,
    // как если бы тело смотрело вправо и стояло прямо: поворот и наклон добавляются при рисовании.
    const part = a.head ? 'head' : 'chest', P = pose(f), ang = a.deg * Math.PI / 180 - f.oct * Math.PI / 4 - f.side * lean(P, part); // угол стрелы относительно того, куда смотрит тело
    let lx = (Math.random() - .5) * (a.head ? 5 : 9), ly = (Math.random() - .5) * (a.head ? 5 : 10); const bury = 7 + Math.random() * 4;
    if (f.hull && !a.head && f.art && masks[f.art.src]) [lx, ly] = entry(f, a, P, x, y, half, bury); // торчит там, куда вошла, а не посередине груди
    // Плевун: в черепе держится одна стрела, последняя. Прежняя обламывается: пучок оперений у челюсти читался как бивни и рога.
    if (f.mind && a.head && f.arrows.some(q => q.part === 'head')) { f.arrows = f.arrows.filter(q => q.part !== 'head'); const [cx, cy] = spot(f, P, part, lx, ly); Light.chips(f.x + cx, f.y + cy, '150,110,70', 4); }
    f.arrows.push({ kind: a.kind, part, lx, ly, ang, bury, half, side: f.mind && a.head ? f.nodSide : 0 }); if (f.arrows.length > 4) f.arrows.shift();
    f.marks.push({ n: a.dmg, t: 0, x: (Math.random() - .5) * 10, crit: !!a.head });
    const [wx, wy] = spot(f, P, part, lx, ly), X = f.x + wx, Y = f.y + wy; Light.spray(X, Y, a.dx, a.dy, f.gore || '58,70,50', a.head ? 8 : 9); Light.spray(X, Y, a.dx, a.dy, a.head ? '206,200,172' : '104,96,78', a.head ? 9 : 4); Light.puff(X, Y); if (a.head) Light.ring(X, Y, '255,240,200'); // тёмные брызги и пыль по ходу стрелы; из головы — ещё костяная крошка и кольцо искр
    Sound.play(a.head ? 'skull' : 'flesh'); if (f.leap) Sound.play(f.hp > 0 ? 'squeak' : 'squeal'); if (f.mind) Sound.play(f.hp > 0 ? a.head ? '' : 'wet' : a.head && f.art.loose ? 'snap' : 'choke');
    if (f.hp <= 0 && a.head && f.art && f.art.loose) behead(f, a, P);
    if (f.hp <= 0) { drop(f); list.splice(list.indexOf(f), 1); gone.push(f); Targets.extra.push(f); set(f, 'die'); f.vx = f.vy = 0; f.thud = false; { const T = f.art ? f.art.track[f.view] : null, e = T ? T[T.length - 1] : [32, 61, 32, 61]; f.lie = [f.side * (e[2] - (f.art ? (f.art.feet || [0])[0] : 32)), 0]; } } // падает там, где стоял; lie — где ляжет тело: туда пыль и тень
  }
  // Смертельное попадание в голову: голова слетает по ходу стрелы и уносит свои стрелы, тело падает без неё. На бой не влияет — только рисунок.
  function behead(f, a, P) {
    const v = 80 + Math.random() * 30, s = Math.abs(a.dx) > .3 ? Math.sign(a.dx) : f.nodSide, hx = f.x + f.side * P.head[0]; // s — куда катится
    f.loose = { x: Room.blocked(hx, f.y, 5, 3) ? f.x : hx, y: f.y, // у стены голова нависает над камнем — летит от ног
      z: -P.head[1] - 3, vx: a.dx * v, vy: a.dy * v * .75, vz: 140 + Math.random() * 30, rot: f.side * lean(P, 'head'), spin: s * (9 + Math.random() * 3), s, hops: 0, still: false };
    Light.spray(f.loose.x, f.y + P.head[1] + 10, a.dx * .3, -1, f.gore || '58,40,34', 10);
    if (f.mind) pin(f, a, s);
  }
  // Плевун: в отлетевшей голове остаётся одна стрела — смертельная (прежние обломились в hit).
  // Место стрелы решается один раз и дальше только вращается вместе с черепом: угол, точка входа и то, перед черепом она или за ним.
  // Наружу торчит древко, а не одни перья; выстрел спереди или сзади отводится вбок — древко не закрывает лицо и не свисает из-под челюсти.
  function pin(f, a, s) {
    const h = f.loose, last = f.arrows[f.arrows.length - 1]; // остаётся и в списке: по ней ставится вспышка попадания
    const A = Math.atan2(a.dy, a.dx), up = Math.abs(a.dx) < .3, ang = up ? A + (a.dy < 0 ? -s : s) * .75 : A;
    h.pin = { kind: last.kind, half: last.half, ang, x: -Math.cos(ang) * 5, y: -Math.sin(ang) * 5 + (up && a.dy < 0 ? -1 : 0), back: a.dy > .3 }; h.rot = 0;
    h.vx = a.dx * (95 + Math.random() * 25) + (up ? s * (38 + Math.random() * 14) : 0); h.vy = a.dy * (70 + Math.random() * 18); h.vz = 100 + Math.random() * 20; h.spin = Math.sign(h.vx) * (7 + Math.random() * 2.5);
  }
  // Кость о камень: летит низко, подпрыгивает всё ниже, потом катится по пройденному пути. Стрела мешает катиться: голова качнётся и ляжет так, что древко лежит вдоль пола.
  const ROLL = 8.5, LEVER = 20; // радиус черепа в точках; насколько сильно древко держит
  function bones(f, dt) {
    const h = f.loose, hard = (x, y) => Room.blocked(x, y, 5, 3), nx = h.x + h.vx * dt, ny = h.y + h.vy * dt;
    if (hard(nx, h.y)) { h.vx *= -.45; h.spin *= -.5; } else h.x = nx; if (hard(h.x, ny)) h.vy *= -.45; else h.y = ny;
    if (h.vz || h.z > 0) { h.vz -= 620 * dt; h.z += h.vz * dt; h.rot += h.spin * dt;
      if (h.z <= 0) { h.z = 0; h.hops++; Light.puff(h.x, h.y); Light.spray(h.x, h.y - 2, 0, -.4, f.gore, 3); Sound.play('floor'); h.vx *= .74; h.vy *= .7; h.spin = h.spin * .35 + h.vx / ROLL * .65; h.vz = h.vz < -58 ? h.vz * -.5 : 0; }
      return; }
    // Через древко уже не перевалится — быстро успокаивается.
    const k = Math.sin(2 * (h.rot + h.pin.ang)) + .6 * Math.sin(h.rot); let w = h.vx / ROLL; // второе слагаемое: макушка тяжелее, вверх дном ложится редко
    w -= LEVER * k * dt; w *= Math.exp(-(w * w < LEVER * 2 ? 6 : 1.5) * dt);
    h.rot += w * dt; h.vx = w * ROLL; h.vy *= Math.exp(-4 * dt);
    if (Math.abs(w) < .4 && Math.abs(k) < .18 && Math.abs(h.vy) < 4) { h.vx = h.vy = 0; h.still = true; }
  }
  // Полёт: кувыркается, отскакивает от плит и стен, докатывается и остаётся лежать.
  function tumble(f, dt) {
    const h = f.loose; if (h.still) return; if (h.pin) return bones(f, dt);
    const nx = h.x + h.vx * dt, ny = h.y + h.vy * dt;
    if (Room.blocked(nx, h.y, 5, 3)) { h.vx *= -.45; h.spin *= -.6; h.s *= -1; } else h.x = nx;
    if (Room.blocked(h.x, ny, 5, 3)) h.vy *= -.45; else h.y = ny;
    if (h.vz || h.z > 0) {
      h.vz -= 620 * dt; h.z += h.vz * dt; h.rot += h.spin * dt;
      if (h.z <= 0) { h.z = 0; h.hops++; Light.puff(h.x, h.y); Sound.play('floor'); if (h.vz < -70 && h.hops < 4) { h.vz *= -.42; h.vx *= .62; h.vy *= .62; h.spin *= .7; } else h.vz = 0; }
    } else { const v = Math.hypot(h.vx, h.vy), w = v - 75 * dt; if (w < 5) { h.still = true; return; } h.vx *= w / v; h.vy *= w / v; h.rot += h.s * w / 9 * dt; } // поворот — по пройденному пути
  }
  // Отлетевшая голова рисуется отдельно от тела: у неё своё место в глубине комнаты.
  function skull(g, f, arrowImg) {
    const h = f.loose, img = sheet(f), L = f.art.loose, n = L.turns; if (!img) return;
    const k = ((Math.round(h.rot / (Math.PI * 2) * n) % n) + n) % n, [sx, sy, w, q_, dx, dy] = L.cut[f.view][k], X = Math.round(h.x), Y = Math.round(h.y - h.z) - dy - q_ + 1, near = Math.max(.25, 1 - h.z / 70);
    g.fillStyle = `rgba(4,6,14,${.42 * near})`; g.beginPath(); g.ellipse(X, Math.round(h.y), 8 * near, 3 * near, 0, 0, 7); g.fill();
    const P = { head: [0, 0], nod: f.side * k * Math.PI * 2 / n }, arrows = back => { if (arrowImg) for (const s of f.arrows) if (s.part === 'head' && behind(f, P, s) === back) stuck(g, f, P, s, arrowImg); };
    if (h.pin) { const q = h.pin, t = k * Math.PI * 2 / n, c = Math.cos(t), s = Math.sin(t), A = q.ang + t, ux = Math.cos(A), uy = Math.sin(A), ex = q.x * c - q.y * s, ey = q.x * s + q.y * c, d = 10 - q.half; // наконечник целиком внутри кости
      const shaft = () => { if (!arrowImg) return; g.save(); const px = -uy * 40, py = ux * 40; g.beginPath(); g.moveTo(ex + px, ey + py); g.lineTo(ex - px, ey - py); g.lineTo(ex - px - ux * 60, ey - py - uy * 60); g.lineTo(ex + px - ux * 60, ey + py - uy * 60); g.clip(); g.drawImage(Weapon.turn(arrowImg[q.kind], ARROWS[q.kind], A * 180 / Math.PI), Math.round(ex + ux * d) - 40, Math.round(ey + uy * d) - 40); g.restore(); };
      g.save(); g.translate(X, Y); if (q.back) shaft(); g.drawImage(img, sx, sy, w, q_, dx, dy, w, q_); if (!q.back) shaft(); g.restore(); return; }
    g.save(); g.translate(X, Y); arrows(true); g.drawImage(img, sx, sy, w, q_, dx, dy, w, q_); arrows(false); g.restore();
  }
  // Поза в текущем кадре: где голова и грудь (от ног, для тела, смотрящего вправо) и наклон тела относительно стойки.
  // Куда смотрит: восемь направлений, пять ракурсов и зеркало. Поворачивается не дальше соседнего ракурса за раз и не дёргается на границе;
  // в начале замаха (now) встаёт точно на направление удара и до конца восстановления его не меняет.
  const OCT = [['e', 1], ['se', 1], ['s', 1], ['se', -1], ['e', -1], ['ne', -1], ['n', 1], ['ne', 1]];
  const OCT8 = ['e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne'].map(v => [v, 1]); // нарисованы все восемь — зеркало не нужно
  function face(f, now) {
    const want = Math.atan2(f.dir[1], f.dir[0]); let d = want - f.oct * Math.PI / 4; d = Math.atan2(Math.sin(d), Math.cos(d));
    if (now) f.oct = ((Math.round(want / (Math.PI / 4)) % 8) + 8) % 8;
    else if (Math.abs(d) > .58 && f.turn > .09) { f.oct = (f.oct + (d > 0 ? 1 : 7)) % 8; f.turn = 0; } // 33° вместо 22,5°: на границе двух ракурсов не мечется
    [f.view, f.side] = (f.art && f.art.views.length === 8 ? OCT8 : OCT)[f.oct];
  }
  const lean = (P, part) => part === 'head' && P.nod !== undefined ? P.nod : P.tilt; // наклон той части тела, в которой сидит стрела
  function pose(f) {
    const a = f.art; if (!a) return { head: [3, -f.head], chest: [0, -f.heart], tilt: 0 };
    const T = a.track[f.view], q = T[frame(f)], b = T[0], [fx, fy] = a.feet || [0, 0], head = [q[0] - fx, q[1] - fy], chest = [q[2] - fx, q[3] - fy];
    if (q.length > 4) { const k = a.turn[f.view] * Math.PI / 180; return { head, chest, tilt: (q[5] - a.upright) * k, nod: q[4] * k }; } // голова наклоняется отдельно от тела
    return { head, chest, tilt: Math.atan2(q[1] - q[3], q[0] - q[2]) - Math.atan2(b[1] - b[3], b[0] - b[2]) };
  }
  // Точка части тела на экране (от ног), с учётом поворота влево-вправо и наклона.
  function spot(f, P, part, lx, ly) { const k = lean(P, part), c = Math.cos(k), s = Math.sin(k), o = P[part]; return [f.side * (o[0] + lx * c - ly * s), o[1] + lx * s + ly * c]; }

  function update(dt) {
    if (down) { down += dt; if (Hero.soul ? !Hero.soul.dead && down > .5 : down > 1.6) { UI.toast('Душа пала', 'Бой начат заново.'); start(trial); } } // душа вернулась — бой с начала
    hurtT += dt;
    if (list.length && ((flowT -= dt) <= 0 || !flow)) { flowT = .2; wave(); }
    for (const f of [...list]) think(f, dt);
    apart(dt); Spit.update(dt, kit); Rat.update(dt);
    for (const f of list) { if (f.art) { const P = pose(f); f.head = -P.head[1] + (f.z || 0); f.headX = P.head[0]; } } // в голову стрела летит туда, где голова сейчас
    for (const f of gone) { if (f.loose) tumble(f, dt); f.t += dt; f.flinch += dt; f.mix += dt; // тело остаётся лежать до конца боя и ходить не мешает
      if (!f.thud && f.t > .5) { f.thud = true; Sound.play('fall'); for (let i = -1; i <= 1; i++) Light.puff(f.x + f.lie[0] + i * 8, f.y + f.lie[1] - 2); Light.step(f.x + f.lie[0], f.y + f.lie[1], 2); } // рухнул на камень: пыль и глухой удар
      if (f.t > 1.2) { const i = Targets.extra.indexOf(f); if (i >= 0) Targets.extra.splice(i, 1); } }
    if (trial && !list.length && !Spit.drops.length && !down && !quiet) { if (!rest) { rest = 1e-6; UI.toast('Победа', taken ? 'Получено урона: ' + taken + '.' : 'Без единого удара.'); } else if ((rest += dt) > 3.5) start(trial); } // капля ранит и после смерти Плевуна: победа — когда упала последняя
  }

  // --- Временный рисунок: сутулая фигура с длинными руками, собранная из прямоугольников. Ноги стоят в (0, 0).
  const SKIN = '#7f8f74', SHADE = '#56634f', RAG = '#4c3f3b', INK = '#12161a', MOUTH = '#1a0f10', EYE = '#d8e6a0';
  function figure(g, f) {
    const s = f.side, st = f.state, k = st === 'windup' ? Math.min(1, f.t / f.windup) : 0, D = f.dir;
    const step = st === 'chase' ? Math.sin(f.walk * .32) : 0, bob = st === 'chase' ? Math.abs(step) * 1.5 : st === 'idle' ? Math.sin(f.t * 2 + f.seed) * .6 : 0;
    const lean = st === 'windup' ? -2.5 * k : st === 'strike' ? 5 : st === 'recover' ? 5 * Math.max(0, 1 - f.t / .5) : 1.5; // корпус: назад в замахе, вперёд в ударе
    const lx = D[0] * lean, ly = (st === 'strike' ? 4 : st === 'recover' ? 4 * Math.max(0, 1 - f.t / .5) : 0) - bob;
    const sh = [lx + s * 1, -29 + ly], head = [lx * 1.3 + s * 3, -37 + ly + (st === 'windup' ? -1.5 * k : 0)];
    // руки: висят до колен; в замахе — над головой; в ударе — вперёд и вниз по направлению удара
    let hand;
    if (st === 'windup') { const e = 1 - (1 - k) ** 3; hand = [sh[0] + (s * 4) * (1 - e) - D[0] * 4 * e, -11 + (-52 + 11) * e]; }
    else if (st === 'strike') hand = [D[0] * 21, -9 + D[1] * 9];
    else if (st === 'recover') { const e = Math.min(1, f.t / .55); hand = [D[0] * 21 * (1 - e) + (sh[0] + s * 4) * e, (-9 + D[1] * 9) * (1 - e) - 11 * e]; }
    else hand = [sh[0] + s * 4 + step * 2, -11 + ly];
    const parts = [];
    const rect = (x, y, w, h, col) => parts.push([Math.round(x), Math.round(y), w, h, col]);
    const limb = (x0, y0, x1, y1, col) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 2); for (let i = 0; i <= n; i++) rect(x0 + (x1 - x0) * i / n - 1, y0 + (y1 - y0) * i / n - 1, 2, 2, col); };
    limb(sh[0] - s * 5, sh[1], hand[0] - s * 4, hand[1], SHADE);                                   // дальняя рука
    rect(-4 + step * 2, -13, 3, 13, SHADE); rect(1 - step * 2, -13, 3, 13, SKIN);                  // ноги
    rect(-5 + lx * .4, -19 + ly * .5, 10, 8, RAG); rect(-5 + lx * .8, -27 + ly, 10, 9, SKIN); rect(-5 + lx * .8, -24 + ly, 10, 2, SHADE); // лохмотья, грудь, рёбра
    rect(sh[0] - 5, sh[1] - 2, 10, 3, SKIN);                                                       // плечи
    rect(head[0] - 4, head[1] - 4, 8, 8, SKIN); rect(head[0] - 4, head[1] + 2, 8, 2, SHADE);       // голова
    rect(head[0] + s * 1 - 1, head[1] - 2, 2, 2, EYE);
    if (st === 'windup' || st === 'strike') rect(head[0] + s * 1 - 1, head[1] + 1, 3, 1 + Math.round(2 * (st === 'strike' ? 1 : k)), MOUTH); // рот открыт
    limb(sh[0] + s * 5, sh[1], hand[0] + s * 2, hand[1], SKIN); rect(hand[0] + s * 2 - 2, hand[1] - 1, 4, 4, SKIN); // ближняя рука и кисть
    g.fillStyle = INK; for (const [x, y, w, h] of parts) g.fillRect(x - 1, y - 1, w + 2, h + 2);
    for (const [x, y, w, h, col] of parts) { g.fillStyle = col; g.fillRect(x, y, w, h); }
    if (st === 'strike') { g.globalAlpha *= .7 * (1 - f.t / f.strike); g.fillStyle = '#e8f0d8'; for (let i = 0; i < 9; i++) { const e = i / 8; g.fillRect(Math.round(D[0] * (6 + 15 * e) - D[1] * 3), Math.round(-50 + (41 + D[1] * 9) * e * e - D[0] * 0), 2, 2); } } // след удара
    return k;
  }
  // Рисунок с листа кадров. Смотрит вправо; влево — зеркально. Какой кадр — решает состояние, а не частота кадров экрана.
  const sheets = {};
  function sheet(f) { const a = f.art; if (!a) return null; let s = sheets[a.src]; if (!s) { s = sheets[a.src] = new Image(); if (f.hull) s.onload = () => learn(a, s); s.src = a.src; } return s.complete && s.naturalWidth ? s : null; }
  // --- Зона попадания по рисунку (hull): стрела попала, когда её остриё вошло в нарисованное тело в этом кадре и ракурсе. Только для стрел: стены считаются по ступням, толпа — по girth.
  // Голова — своя область, круг вокруг точки головы: засчитывается лишь стреле, пущенной в голову. Промахнулась мимо головы, но вошла в тело — обычный урон.
  const masks = {}, SKULL0 = 9, THICK0 = [28, 16]; // THICK — насколько тело широко и глубоко по полу: стрела, что летит дальше или ближе него, проходит позади или перед ним
  function learn(a, img) { const c = document.createElement('canvas'), W = c.width = img.naturalWidth, H = c.height = img.naturalHeight, q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(img, 0, 0); const d = q.getImageData(0, 0, W, H).data, m = new Uint8Array(W * H); for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 100 ? 1 : 0; masks[a.src] = { W, m }; }
  const solid = (f, M, x, y) => { const [sx, sy, w, h, ox, oy] = piece(f.art, f.view, frame(f)), px = Math.round(f.side * (x - f.x)) - ox, py = Math.round(y - f.y + (f.z || 0)) - oy; return px >= 0 && py >= 0 && px < w && py < h && !!M.m[(sy + py) * M.W + sx + px]; };
  function struck(f, a, x, y, half) {
    const M = f.hull && f.art && masks[f.art.src]; if (!M) return Math.hypot(f.x - a.x, f.y - a.y) < f.r;
    const THICK = f.thick || THICK0, SKULL = f.skullR || SKULL0, c = Math.cos(a.deg * Math.PI / 180), s = Math.sin(a.deg * Math.PI / 180), tx = x + c * half, ty = y + s * half, go = (f.x - a.x) * a.dx + (f.y - a.y) * a.dy - half; // go — сколько острию до середины тела по полу
    if (Math.abs(go) > Math.hypot(THICK[0] * a.dx, THICK[1] * a.dy)) return false;
    const more = a.dy < 0 && !a.head ? go - Math.hypot(THICK[0] * a.dx, 3 * a.dy) : 0; if (more > 0 && solid(f, M, tx + c * more, ty + s * more)) return false; // снизу долетает до живота, а не втыкается в ступни
    if (a.head) { const hx = f.x + f.side * f.headX - tx, hy = f.y - f.head - ty; if (Math.hypot(hx, hy) < SKULL) return true; if (hx * c + hy * s > 0 && Math.abs(hx * s - hy * c) < SKULL) return false; } // голова ещё впереди на линии — летит к ней
    if (!solid(f, M, tx, ty)) return false; if (a.head) { a.head = false; a.dmg = a.base; } return true;
  }
  // Где вошла стрела — в координатах груди, чтобы двигалась вместе с телом. В спину: тело её закрывает, над силуэтом торчит хвост.
  const PULL = .2; // насколько точка подтянута к груди: у самого края она повисала бы в воздухе, когда тело сжимается
  function entry(f, a, P, x, y, half, bury) {
    const M = masks[f.art.src], c = Math.cos(a.deg * Math.PI / 180), s = Math.sin(a.deg * Math.PI / 180); let X = x + c * half, Y = y + s * half;
    if (s > .35) { let n = 0; while (n < 70 && solid(f, M, X - c * n, Y - s * n)) n++; const k = n - (half * 2 - bury - 9); X -= c * k; Y -= s * k; }
    const q = lean(P, 'chest'), C = Math.cos(q), S = Math.sin(q), u = f.side * (X - f.x) - P.chest[0], v = Y - f.y + (f.z || 0) - P.chest[1], e = s > .35 ? 1 : 1 - PULL; return [(u * C + v * S) * e, (v * C - u * S) * e]; }
  // Показ: зелёным — тело для стрел, оранжевым — голова.
  function target(g, f) { const img = sheet(f); g.lineWidth = 1; if (f.hull && img) { const [sx, sy, w, h, ox, oy] = piece(f.art, f.view, frame(f)); g.save(); g.globalAlpha = .45; g.translate(Math.round(f.x), Math.round(f.y - (f.z || 0))); g.scale(f.side, 1); g.drawImage(blank(img, sx, sy, w, h, '#4dff7a'), ox, oy); g.restore(); g.strokeStyle = '#ffb347'; g.beginPath(); g.arc(f.x + f.side * f.headX, f.y - f.head, f.skullR || SKULL0, 0, 7); g.stroke(); } else { g.strokeStyle = '#4dff7a'; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.stroke(); } }
  // Реакция на стрелу — свои кадры, если они нарисованы. На ходу короче, чем стоя; замах, удар и восстановление она не прерывает.
  function reacting(f) {
    if (!f.art || !f.art.times || f.state !== 'idle' && f.state !== 'chase' && f.state !== 'notice') return '';
    const walking = f.state === 'chase'; return f.crit ? f.flinch < (walking ? .42 : .7) ? 'headhit' : '' : f.flinch < (walking ? .27 : .36) ? 'hit' : '';
  }
  function timed(a, k, t) { const T = a.times[k]; let i = 0; while (i < T.length - 1 && t >= (T[i] + T[i + 1]) / 2) i++; return a[k][0] + i; } // кадр, чьё время ближе всего
  // Где кадр на листе и как он стоит от ног: [x, y, ширина, высота, dx, dy].
  const piece = (a, view, n) => a.cut ? a.cut[view][n] : [n * a.size, a.views.indexOf(view) * a.size, a.size, a.size, -a.feet[0], -a.feet[1]];
  function frame(f) {
    const a = f.art, st = f.state, pick = (k, i) => a[k][0] + Math.max(0, Math.min(a[k][1] - 1, Math.floor(i)));
    if (f.leap) return Rat.frame(f, a, timed, reacting(f));
    if (f.mind) return Spit.frame(f, a, timed, reacting(f));
    if (a.times) {
      const k = st === 'die' ? f.loose ? 'behead' : 'die' : { windup: 'wind', strike: 'strike', recover: 'recover' }[st] || reacting(f); if (k) return timed(a, k, k === 'hit' || k === 'headhit' ? f.flinch : f.t);
      if (st === 'chase') return Tact.on && f.still > .12 ? a.idle[0] + Math.floor(f.t * 5 + f.seed) % a.idle[1] : a.walk[0] + Math.floor(f.walk % 1 * a.walk[1]); // ждёт места — стоит, а не замирает на одной ноге
      if (st === 'idle' && f.wake) return a.recover[0] + ((f.t + f.seed) % 5 < .9 ? 4 : 3); // поник и не двигается, раз в пять секунд чуть оседает: кадры конца восстановления
      if (st === 'notice') { const k = f.t / f.wake; return k < .12 ? a.recover[0] + 4 : k < .24 ? a.recover[0] + 6 : k < .36 ? a.recover[0] + 8 : a.hit[0] + (k < .46 ? 0 : k < .58 ? 1 : k < .86 ? 2 : 0); } // распрямился, вскинул голову и развёл руки
    }
    if (st === 'die') return pick('die', f.t / (a.fall / a.die[1]));                                      // 0,72 с: дёрнулся, подкосились ноги, упал, лежит
    if (st === 'windup') return pick('wind', f.t / f.windup / .65 * a.wind[1]);              // руки подняты уже к двум третям замаха и там замирают
    if (st === 'strike') return pick('strike', f.t / f.strike * a.strike[1]);                // четыре кадра: руки идут дугой, корпус за ними; последний — контакт
    if (st === 'recover') return f.t < .16 ? pick('recover', 0) : pick('recover', 1 + (f.t - .16) / (f.recover - .16) * (a.recover[1] - 1)); // по инерции стоит согнувшись, потом медленно выпрямляется
    if (st === 'chase') { const G = a.gait[f.view], ph = f.walk % 1; let i = 0; while (i < G.length && ph >= G[i]) i++; return a.walk[0] + i % G.length; } // кадр шага выбирается по пройденному пути: каждый показан, пока опорная стопа на своём месте
    return a.idle[0] + Math.floor(f.t * 5 + f.seed) % a.idle[1];
  }
  // Отдача поверх любого движения, атаку она не сбивает. Обычное попадание: корпус коротко отбрасывает по ходу стрелы (скос от ног).
  // В голову: голова откидывается, замирает и возвращается, корпус вздрагивает слабее.
  function recoil(f) {
    if (f.art && f.art.times && (f.state === 'die' || reacting(f))) return { shear: 0, sy: 1, nod: 0, up: 0 }; // отдача уже нарисована в кадрах
    const q = f.flinch, d = f.from, k = q < .45 ? Math.exp(-q / .09) * Math.cos(q * 20) : 0, shear = -d[0] * (f.crit ? .2 : .36) * k, sy = 1 - Math.abs(d[1]) * (f.crit ? .07 : .12) * k; let nod = 0, up = 0; // вбок — скос от ног по ходу стрелы, спереди и сзади — тело на миг оседает
    if (f.crit && q < .7 && f.state !== 'die') { const u = Math.max(0, q - .08), k = Math.exp(-u / .16) * Math.cos(u * 13); nod = (d[0] * .8 + f.nodSide * .35 * Math.abs(d[1])) * k; up = d[1] * 3 * k; }
    if (f.mind) { const [a, b] = Gait.settle(f); return { shear: shear + a, sy: sy * b, nod, up }; }
    return { shear, sy, nod, up };
  }
  // Тело с листа кадров и стрелы в нём. Голова рисуется отдельным кругом вокруг своей точки, чтобы её можно было откинуть вместе с её стрелами.
  function sprite(g, f, img, arrowImg, R) {
    const a = f.art, P = pose(f), [sx, sy, w, h, ox, oy] = piece(a, f.view, frame(f)), skull = a.skull[f.view], put = () => g.drawImage(img, sx, sy, w, h, ox, oy, w, h);
    const arrows = (part, back) => { if (arrowImg) for (const s of f.arrows) if (s.part === part && !(f.loose && part === 'head') && behind(f, P, s) === back) stuck(g, f, P, s, arrowImg); };
    g.save(); g.transform(1, 0, R.shear, R.sy, 0, 0);
    arrows('chest', true);
    if (!R.nod && !R.up) { arrows('head', true); g.save(); g.scale(f.side, 1); put(); g.restore(); arrows('chest', false); arrows('head', false); g.restore(); return; }
    const hx = P.head[0], hy = P.head[1], L = Math.hypot(P.chest[0] - hx, P.chest[1] - hy) || 1, nx = hx + (P.chest[0] - hx) / L * skull, ny = hy + (P.chest[1] - hy) / L * skull; // шея — ось наклона
    g.save(); g.scale(f.side, 1); g.beginPath(); g.rect(ox - 20, oy - 20, w + 40, h + 40); g.arc(hx, hy, skull, 0, 7); g.clip('evenodd'); put(); g.restore(); // тело без головы
    arrows('chest', false);
    g.translate(f.side * nx, ny + R.up); g.rotate(R.nod); g.translate(-f.side * nx, -ny);
    arrows('head', true); g.save(); g.scale(f.side, 1); g.beginPath(); g.arc(hx, hy, skull, 0, 7); g.clip(); put(); g.restore(); arrows('head', false);
    g.restore();
  }
  // Стрела в теле: точка входа и угол считаются от части тела в текущем кадре; что вошло в тело — не видно.
  // Плевун, стрела в черепе: выстрел прямо в лицо или в затылок отведён вбок (side), иначе раздвоенное оперение под челюстью читается как клыки.
  // Решается по стороне, куда он повёрнут, без наклона головы — поэтому стрела не перескакивает, пока он качается. Так же она стоит и в отлетевшей голове (pin).
  const askew = (f, s) => { const A = s.ang + f.oct * Math.PI / 4; return s.side && Math.abs(Math.cos(A)) < .38 ? (Math.sin(A) < 0 ? -s.side : s.side) * .75 : 0; };
  const aim = (f, P, s) => s.ang + f.oct * Math.PI / 4 + f.side * lean(P, s.part) + askew(f, s);    // угол стрелы на экране: поворачивается вместе с телом и его наклоном
  const behind = (f, P, s) => Math.sin(aim(f, P, s)) > .35;                    // вошла с дальней от нас стороны: рисуется за телом, хвост торчит над ним
  function stuck(g, f, P, s, arrowImg) {
    const n = f.hull && f.state === 'die' ? 1 - .5 * Math.min(1, f.t / .5) : 1, [ex, ey] = spot(f, P, s.part, s.lx * n, s.ly * n), deg = aim(f, P, s), c = Math.cos(deg), sn = Math.sin(deg), k = s.bury - s.half, out = s.side && !behind(f, P, s) ? 5 : 0, px = ex - c * out, py = ey - sn * out; // n — тело осело: стрела уходит глубже, к груди; out: вход у края черепа, наружу торчит древко
    g.save();
    if (!behind(f, P, s)) { const nx = -sn * 40, ny = c * 40; g.beginPath(); g.moveTo(px + nx, py + ny); g.lineTo(px - nx, py - ny); g.lineTo(px - nx - c * 60, py - ny - sn * 60); g.lineTo(px + nx - c * 60, py + ny - sn * 60); g.clip(); }
    g.drawImage(Weapon.turn(arrowImg[s.kind], ARROWS[s.kind], deg * 180 / Math.PI), Math.round(px + c * k) - 40, Math.round(py + sn * k) - 40); g.restore();
  }
  function draw(g, f, arrowImg, lit) {
    const img = sheet(f), st = f.state, q = f.flinch, a0 = g.globalAlpha, R = recoil(f), kick = q < .5 && st !== 'die' ? Math.exp(-q / .11) * 6 : 0, // стрела отбрасывает рисунок тела по своему ходу; само место врага не меняется
      wind = st === 'windup' ? Math.min(1, f.t / f.windup) : 0;
    const lying = st === 'die' && f.t > .5, heap = f.mind && st === 'idle' && !f.up && img;
    if (!lit) { g.fillStyle = 'rgba(4,6,14,.42)'; g.beginPath(); g.ellipse(Math.round(f.x + (lying ? f.lie[0] * .7 : 0)), Math.round(f.y), lying ? f.mind ? 30 : 20 : heap || f.mind ? 20 : f.leap ? 14 - (f.z || 0) * .3 : 11, lying ? 5 : 4, 0, 0, 7); g.fill(); }
    g.save(); g.translate(Math.round(f.x + f.from[0] * kick), Math.round(f.y - (f.z || 0) + f.from[1] * kick));
    const body = arrows => img ? sprite(g, f, img, arrows, R) : figure(g, f), A = f.art, cell = (n, view, side, col) => { const [sx, sy, w, h, dx, dy] = piece(A, view, n); g.save(); g.transform(1, 0, R.shear, R.sy, 0, 0); g.scale(side, 1); if (col) g.drawImage(blank(img, sx, sy, w, h, col), dx, dy); else g.drawImage(img, sx, sy, w, h, dx, dy, w, h); g.restore(); };
    if (img && !lit && f.was && f.mix < MIX && !f.loose && !(f.mind && (st === 'strike' || st === 'notice' || f.jolt && st === 'chase' && f.t < .24)) && !(f.leap && st !== 'die')) { // плевок и подъём — рывком, без перетекания
      cell(f.was.n, f.was.view, f.was.side); g.globalAlpha = a0 * f.mix / MIX; } // смена движения: новый кадр проявляется поверх прежнего
    if (img && !lit && A.times && !f.mind && !f.leap) { // след удара: прежние положения рук и корпуса гаснут за быстрым броском
      const n = frame(f), s = A.strike[0], late = st === 'recover' && f.t < .07; if (st === 'strike' && n > s || late) { const last = late ? s + A.strike[1] - 1 : n, fade = late ? 1 - f.t / .07 : 1;
        for (const [d, k] of [[2, .16], [1, .3]]) if (last - d >= s) { g.globalAlpha = a0 * k * fade; cell(last - d, f.view, f.side, '#d3d6bf'); } g.globalAlpha = a0; } }
    body(arrowImg); g.globalAlpha = a0;
    if (img && lit && st === 'notice' && !f.mind && !f.leap) glare(g, f); // поверх темноты
    const FL = f.crit ? .17 : .1;
    if (img && !lit && q < FL) { g.globalAlpha = a0 * (f.crit ? 1 : .85) * (1 - q / FL); cell(frame(f), f.view, f.side, f.crit ? '#fff0c8' : '#f4f6ff'); } // вспышка попадания: силуэт на миг белеет; в голову — дольше и теплее
    else if (!lit && wind > .75 && !f.mind) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a0 * (wind - .75) * 2.4; body(null); g.globalCompositeOperation = 'source-over'; } // конец замаха
    g.restore(); g.globalAlpha = a0;
    if (!lit && st !== 'die' && f.hp < f.max) { const w = 14, x = Math.round(f.x) - w / 2, y = Math.round(f.y) - (f.mind ? 78 : f.leap ? 34 + (f.z || 0) : f.art ? 64 : 50); g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, 4); g.fillStyle = '#b8473c'; g.fillRect(x, y, Math.ceil(w * f.hp / f.max), 2); }
    if (diag && !lit && st !== 'die') zones(g, f);
  }
  // Глаза загораются на миг, когда он вскинул голову: видно и на маленьком экране. Со спины — только отсвет вокруг черепа.
  function glare(g, f) {
    const k = Math.max(0, Math.min(1, (f.t / f.wake - .25) / .2)) * Math.min(1, (1 - f.t / f.wake) / .15), P = pose(f), x = Math.round(f.side * P.head[0]), y = Math.round(P.head[1]), back = f.view[0] === 'n'; if (k <= 0) return; const a0 = g.globalAlpha; g.globalAlpha = 1;
    g.save(); g.globalCompositeOperation = 'lighter'; const r = 15, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(190,225,140,${.26 * k})`); q.addColorStop(1, 'rgba(150,200,110,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
    if (!back) { const s = Math.sign(f.dir[0]), side = f.view === 's' ? 0 : s, e = f.view.length === 1 && f.view !== 's' ? [[side * 3, 0]] : [[-2 + side * 2, 0], [2 + side * 2, 0]]; g.globalAlpha = k; g.fillStyle = '#f2ffc8'; for (const [ex, ey] of e) g.fillRect(x + ex - 1, y + ey - 1, 2, 2); } g.globalAlpha = a0;
  }
  // Силуэт кадра, залитый одним цветом.
  const scratch = document.createElement('canvas'), sg = scratch.getContext('2d');
  function blank(img, x, y, w, h, col) { scratch.width = w; scratch.height = h; sg.globalCompositeOperation = 'source-over'; sg.drawImage(img, x, y, w, h, 0, 0, w, h); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = col; sg.fillRect(0, 0, w, h); return scratch; }
  // Удар по душе: мир коротко вздрагивает по ходу удара и затихает.
  function shake() { if (hurtT > .42) return [0, 0]; const k = 3.4 * Math.exp(-hurtT / .1), a = Math.cos(hurtT * 58), b = Math.sin(hurtT * 77) * .4; return [(hurtDir[0] * a - hurtDir[1] * b) * k, (hurtDir[1] * a + hurtDir[0] * b) * k]; }
  // Диагностика: зона попадания стрелы (зелёная), тело (синее), зона удара (красная — в замахе и ударе).
  function zones(g, f) {
    const box = Tact.feet(f); target(g, f); g.lineWidth = 1;
    g.strokeStyle = '#4aa3ff'; g.strokeRect(f.x - box[0] + .5, f.y - box[1] + .5, box[0] * 2, box[1] * 2);
    if (f.state === 'windup' || f.state === 'strike') { const [dx, dy] = f.dir, nx = -dy * f.wide, ny = dx * f.wide; g.strokeStyle = '#ff5a4a'; g.beginPath();
      g.moveTo(f.x - dx * 4 + nx, f.y - dy * 4 + ny); g.lineTo(f.x + dx * f.reach + nx, f.y + dy * f.reach + ny); g.lineTo(f.x + dx * f.reach - nx, f.y + dy * f.reach - ny); g.lineTo(f.x - dx * 4 - nx, f.y - dy * 4 - ny); g.closePath(); g.stroke(); }
  }
  // Здоровье героя — полоска в левом верхнем углу; видна в бою и пока герой ранен.
  function hud(g) {
    if (hurtT < .65) { const w = g.canvas.width, h = g.canvas.height, k = (1 - hurtT / .65) ** 2, q = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .34, w / 2, h / 2, Math.hypot(w, h) * .56); q.addColorStop(0, 'rgba(150,18,26,0)'); q.addColorStop(1, `rgba(150,18,26,${.42 * k})`); g.fillStyle = q; g.fillRect(0, 0, w, h); } // края экрана мягко краснеют и гаснут
    if (!trial && Hero.hp >= Hero.max) return;
    const w = 64, x = 8, y = 8, k = Hero.hp / Hero.max; g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, 7); g.fillStyle = '#3a2326'; g.fillRect(x, y, w, 5);
    g.fillStyle = hurtT < .25 ? '#ffffff' : '#c9d6e8'; g.fillRect(x, y, Math.round(w * k), 5);
  }
  // Кнопка проверочного боя: нет → 1 → 2 → 3 → среди преград.
  let btn = null;
  function button() { btn = document.createElement('button'); btn.id = 'trial'; btn.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top) + 8px);right:8px;z-index:5;font:12px/1 sans-serif;padding:8px 10px;border-radius:8px;border:1px solid #556;background:rgba(14,16,24,.78);color:#dfe6f2';
    btn.onclick = () => { start((trial + 1) % TRIALS.length); btn.blur(); }; document.body.appendChild(btn); label(); }
  function label() { if (btn) btn.textContent = (quiet ? 'Зал: ' : 'Бой: ') + (trial ? TRIALS[trial].name : 'нет'); }

  return { get crowd() { return crowd; }, set crowd(v) { crowd = v; }, list, gone, init, start, spawn, update, hit, struck, target, draw, hud, shake, skull, zone, pose, at: (f, s) => spot(f, pose(f), s.part, s.lx, s.ly), get active() { return !!trial && list.length > 0; }, get trial() { return trial; }, get down() { return !!down; }, get taken() { return taken; }, get won() { return !!rest || quiet && !!trial && !list.length; }, get diag() { return diag; }, set diag(v) { diag = v; } };
})();
