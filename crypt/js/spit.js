// Плевун: дальний враг. Поведение, капля и выбор кадра; сами кадры — js/spit-art.js. Числа — FOES.spit в data.js.
// Состояния те же, что у Мертвеца: idle, chase (подходит, выбирает место, ждёт), windup (сжимает мешок, тело вытягивается), strike (плевок), recover (пустой мешок).
'use strict';

const Spit = (() => {
  const drops = [], blots = []; let turn = 0; // turn — сколько ещё ждать следующему Плевуну: двое не раздуваются разом
  const GOO = '112,176,38'; // брызги бальзама: мало, тяжёлые, без искр
  const log = { shots: 0, hero: 0, foe: 0, stone: 0, floor: 0 }; // куда попали капли — для проверок
  function reset() { drops.length = blots.length = 0; turn = 0; last = null; for (const k in log) log[k] = 0; }

  // Линия до героя чиста: ни стены, ни колонны, ни другого врага.
  function clear(f, X = f.x, Y = f.y) {
    const dx = Hero.x - X, dy = Hero.y - Y, L = Math.hypot(dx, dy) || 1, w = f.spit.r + 1, px = -dy / L * w, py = dx / L * w;
    for (const k of [-1, 0, 1]) if (!Room.shot(X + px * k, Y + py * k, Hero.x + px * k, Hero.y + py * k)) return 'stone'; // шириной с каплю: у самого края колонны не плюёт в угол
    for (const o of Foes.list) if (o !== f) { const u = ((o.x - X) * dx + (o.y - Y) * dy) / L, v = ((o.x - X) * dy - (o.y - Y) * dx) / L; if (u > 0 && u < L && Math.abs(v) < 15) return v > 0 ? 'left' : 'right'; }
    return '';
  }
  // Откуда плюнуть: ближайшее место, до которого можно дойти прямо, с чистой линией и не вплотную к герою. Нет такого — null.
  function spot(f) {
    let best = null, bd = 1e9; const S = f.spit;
    for (let r = 24; r <= 168; r += 24) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, x = f.x + Math.cos(a) * r, y = f.y + Math.sin(a) * r, d = Math.hypot(Hero.x - x, Hero.y - y); if (r >= bd || d < S.back || d > S.keep - 6) continue;
      let ok = true; for (let q = 8; q <= r && ok; q += 8) ok = !Room.blocked(f.x + Math.cos(a) * q, f.y + Math.sin(a) * q, 10, 5); if (ok && !clear(f, x, y)) { best = [x, y]; bd = r; } }
    return best;
  }
  function think(f, dt, K) {
    const dx = Hero.x - f.x, dy = Hero.y - f.y, far = Math.hypot(dx, dy) || 1, S = f.spit;
    f.cool = Math.max(0, (f.cool || 0) - dt); f.back = (f.back ?? -9) - dt;
    // Замечает по прямой видимости: далеко, но только без преград и когда сам виден на экране. Заметил — сразу поднимает череп, потом тяжело выжимает корпус, не разгибая горба, и поворачивается к герою; горло ещё пустое.
    if (f.state === 'idle') { const saw = far < f.see && (!f.fair || [-12, 12].every(d => Bow.visible({ x: f.x + d, y: f.y }))) && Room.shot(f.x, f.y, Hero.x, Hero.y);
      if (!K.down && (saw || f.hits)) { K.set(f, f.wake && !f.hits ? 'notice' : 'chase'); f.up = true; f.jolt = !!f.hits; Sound.play('alert'); } return; }
    if (f.state === 'notice') { if (f.t > f.wake * .35) { f.dir = [dx / far, dy / far]; f.turn += dt; K.face(f, 0); } if (f.t >= f.wake) K.set(f, 'chase'); return; }
    if (K.down) { if (f.state === 'chase') K.set(f, 'idle'); }
    if (f.state === 'chase') {
      const see = Bow.visible(f), way = clear(f), ux = dx / far, uy = dy / far; let go = null;
      if (Tact.on) { f.turn += dt; if (Tact.spit(f, dt, far, see, way, !f.cool && turn <= 0)) { K.set(f, 'windup'); f.shot = true; f.dir = [ux, uy]; f.aim = null; K.face(f, 9); turn = S.turn; Sound.play('brew'); } else K.face(f, 0); return; } // выбор места, путь и шаг — js/tact.js; плюёт по тем же правилам
      f.dir = [ux, uy]; f.turn += dt; K.face(f, 0);
      if (far < S.back && f.back < -3) f.back = .8;
      if (f.back > 0) go = [-ux, -uy];
      else if (way === 'stone' && far < S.keep + 60) { // преграда: не лезет из-за угла вплотную, а ищет место с видом на героя
        if ((f.look = (f.look || 0) - dt) <= 0) { f.look = .3; f.to = spot(f); } f.lost = f.to ? 0 : (f.lost || 0) + dt;
        if (f.to) { const x = f.to[0] - f.x, y = f.to[1] - f.y, L = Math.hypot(x, y); if (L > 3) go = [x / L, y / L]; else f.look = 0; }
        else if (far > S.back + 20 || f.lost > 3) { const [hx, hy] = K.heading(f), L = Math.hypot(hx, hy) || 1; go = [hx / L, hy / L]; }
      } else if (far > S.keep || !see || way === 'stone') { const [hx, hy] = K.heading(f), L = Math.hypot(hx, hy) || 1; go = [hx / L, hy / L]; }
      else if (way) { const s = way === 'left' ? -1 : 1; go = [uy * -s, ux * s]; } // свой на линии — шаг в сторону, а не плевок ему в спину
      else if (!f.cool && turn <= 0) { K.set(f, 'windup'); f.dir = [ux, uy]; f.aim = null; K.face(f, 9); turn = S.turn; Sound.play('brew'); return; }
      f.still = (f.still || 0) + dt;
      if (go) { const v = f.speed * (f.reel < f.stagger ? .35 : 1), x = f.x, y = f.y; K.move(f, go[0] * v * dt, go[1] * v * dt); const L = Math.hypot(f.x - x, f.y - y); const w0 = f.walk; f.walk += L / (f.art ? f.art.stride : 32); if (L > 1e-3) f.still = 0;
        if (Math.floor(f.walk * 2) !== Math.floor(w0 * 2)) { Light.step(f.x + go[0] * 9, f.y + go[1] * 6, 2); if (see) Sound.play('tread'); } } // нога встала — корпус просел: пыль и глухой шаг
    } else if (f.state === 'windup') {
      if (!f.aim) { f.dir = [dx / far, dy / far]; f.turn += dt; K.face(f, 0); if (f.t >= f.windup - S.lock) { f.aim = f.dir; K.face(f, 9); Sound.play('brim'); } } // направление закреплено: дальше не доворачивает
      else if (Math.random() < dt * 24) Light.spray(f.x + f.aim[0] * 19, f.y - 42, f.aim[0] * .15, .2, GOO, 1); // переполнен: капает из пасти
      if (f.t >= f.windup) { K.set(f, 'strike'); const [ax, ay] = f.aim; drops.push({ f, x: f.x + ax * 8, y: f.y + ay * 8, dx: ax, dy: ay, way: 8, t: 0, z: 30 }); log.shots++; Sound.play('spit'); Light.spray(f.x + ax * MOUTH[0], f.y + ay * 2 - MOUTH[1] - MOUTH[2] * Math.abs(ax), ax, ay, GOO, 6); Light.step(f.x - ax * 6, f.y, 3); } // тело схлопнулось: пыль из-под ног
    } else if (f.state === 'strike') { if (f.t >= f.strike) K.set(f, 'recover'); }
    else if (f.state === 'recover' && f.t >= f.recover) { K.set(f, 'chase'); f.cool = S.rest - f.recover; }
  }
  // Попадание по герою считается там, где его видно: сгусток капли на экране против нарисованного тела души. Точки на полу для этого не годятся:
  // капля летит в 16–30 точках над полом, тело — до 60 точек высотой. NIP — на сколько точек сгусток должен войти в тело: касание краем не ранит.
  const NIP = 0, high = (way, far) => 30 - 14 * Math.min(1, way / far) - (way > far - 40 ? 14 * (way - far + 40) / 40 : 0);
  // Комки сгустка на экране [x, y, радиус]: по ним капля и рисуется, и попадает. Нить и отставшие капельки не ранят.
  function lobes(d) { const w = Math.sin(d.t * 17), q = Math.sin(d.t * 11 + 1); return [[0, 0, 3.8], [3.4, w * 2.6, 2.6], [-3.8, -q * 3, 2.8], [-.5, q * 3.4, 2.2]].map(([a, b, r]) => [d.x + d.dx * a - d.dy * b, d.y - d.z + d.dy * a + d.dx * b, r]); }
  function meets(d) {
    if (!Hero.soul) return Math.hypot(Hero.x - d.x, Hero.y - d.y) < d.f.spit.r + 8; // прежний лучник — только для проверок ядра
    const B = Hero.soul.body(); return lobes(d).some(a => B.some(b => Math.hypot(a[0] - b[0], a[1] - b[1]) < a[2] + b[2] - NIP)) && Room.shot(d.x, d.y, Hero.x, Hero.y); // за колонной не достанет
  }
  // Показ областей попадания: голубое — тело души, красное — сгусток, белое — площадка у ног для стен и колонн. Место последнего попадания держится секунду.
  let show = false, last = null;
  function zones(g) {
    const ring = ([x, y, r], c) => { g.strokeStyle = c; g.beginPath(); g.arc(x + .5, y + .5, r, 0, 7); g.stroke(); }; g.lineWidth = 1;
    for (const f of Foes.list) Foes.target(g, f); if (Hero.soul) for (const b of Hero.soul.body()) ring(b, '#5fe0ff'); g.strokeStyle = 'rgba(255,255,255,.7)'; g.strokeRect(Math.round(Hero.x) - 8.5, Math.round(Hero.y) - 3.5, 17, 7);
    Rat.zones(g);
    for (const d of drops) { for (const a of lobes(d)) ring(a, '#ff4a4a'); g.fillStyle = 'rgba(255,74,74,.7)'; g.fillRect(Math.round(d.x) - 1, Math.round(d.y) - 1, 2, 2); }
    if (last && last.t < 1) { g.globalAlpha = 1 - last.t; for (const b of last.body) ring(b, '#ffe14a'); for (const a of last.drop) ring(a, '#ffe14a'); g.globalAlpha = 1; }
  }
  function update(dt, K) {
    if (last) last.t += dt;
    turn -= dt; for (let i = blots.length; i--;) if ((blots[i].t += dt) > .55) blots.splice(i, 1);
    for (let i = drops.length; i--;) { const d = drops[i], S = d.f.spit; d.t += dt; let end = '';
      for (let left = S.v * dt; left > 0 && !end; left -= 3) { const q = Math.min(3, left); d.x += d.dx * q; d.y += d.dy * q; d.way += q; d.z = high(d.way, S.far);
        if (Room.stops(d.x, d.y)) end = 'stone';
        else if (Foes.list.some(o => o !== d.f && Math.hypot(o.x - d.x, o.y - d.y) < S.r + 8)) end = 'foe';
        else if (!K.down && meets(d)) { end = 'hero'; last = { t: 0, body: Hero.soul ? Hero.soul.body() : [], drop: lobes(d) }; K.harm(S.dmg, [d.dx, d.dy]); }
        else if (d.way > S.far) end = 'floor'; }
      if (end) { log[end]++; Light.spray(d.x, d.y - d.z, -d.dx * .5, -d.dy * .5 - .3, GOO, 7); if (end !== 'stone') blots.push(end === 'hero' ? { x: Hero.x, y: Hero.y, t: 0 } : { x: d.x, y: d.y, t: 0 }); Sound.play('splat'); drops.splice(i, 1); } }
  }

  // --- Рисунок: какой кадр показать (js/spit-art.js). Рисует общий код foes.js — тот же, что у Мертвеца.
  // Замах в два шага: за 0,6 с раздувается и вытягивается, последние 0,2 с, когда направление закреплено, дрожит на пределе. Плевок — бросок корпусом вперёд; потом отскок и мешок снова наполняется.
  function frame(f, a, timed, hurt) {
    const st = f.state, loop = (k, i) => a[k][0] + (Math.floor(i) % a[k][1] + a[k][1]) % a[k][1];
    if (st === 'windup') return f.aim ? loop('hold', (f.t - f.windup + f.spit.lock) * 20) : timed(a, 'wind', f.t);
    if (st === 'die' && f.loose) return timed(a, 'behead', f.t);
    if (st === 'die' || st === 'strike' || st === 'recover') return timed(a, st, f.t);
    if (f.jolt && st === 'chase' && f.t < .24) return a.notice[0] + 2 + Math.floor(f.t / .08); // разбудила стрела: поднимается за четверть секунды, уже на ходу
    if (st === 'idle' && !f.up) return a.sleep[0] + ((f.t + f.seed) % 5 < .9 ? 1 : 0); // ещё не поднимался: обвис на руках, не дышит, раз в пять секунд чуть оседает — как Мертвец
    if (hurt) return timed(a, hurt, f.flinch);
    if (st === 'notice') return timed(a, 'notice', f.t);
    if (st === 'chase' && (f.still || 0) < .07) return loop('walk', f.walk * a.walk[1]); // ждёт на месте — дышит, а не стоит на одной ноге
    return loop('idle', (f.t + f.seed) * 4.2);
  }

  // Капля: густой сгусток неправильной формы, за ним тянется нить и отстают две капельки. Не светится.
  const disc = (g, x, y, r, c) => { g.fillStyle = c; for (let i = -Math.ceil(r); i <= r; i++) { const w = Math.round(Math.sqrt(Math.max(0, r * r + r * .8 - i * i))); g.fillRect(Math.round(x - w), Math.round(y + i), w * 2 + 1, 1); } };
  const MOUTH = [28, 37, 3]; // пасть в миг плевка: вперёд от ног, высота анфас, сколько добавить сбоку
  const INK = '#0b1a0a', DARK = '#2f6d1c', MID = '#5aa524', PALE = '#93d136', SHINE = '#e4f7a0';
  function draw(g, d, lit) {
    if (d.way < 10) return; // ещё во рту
    // Только рисунок: капля выходит из пасти и к 70-й точке полёта ложится на свою настоящую линию. Попадание считается по-прежнему.
    const side = Math.abs(d.dx), mx = d.dx * MOUTH[0], my = -MOUTH[1] - MOUTH[2] * side + d.dy * 2, k = (1 - Math.min(1, Math.max(0, (d.way - 10) / 60))) ** 2;
    const x = d.x + (mx - d.dx * 10) * k, y = d.y - d.z + (my - d.dy * 10 + 30) * k, t = d.t, u = [d.dx, d.dy], v = [-d.dy, d.dx], at = (a, b) => [x + u[0] * a + v[0] * b, y + u[1] * a + v[1] * b], w = Math.sin(t * 17), q = Math.sin(t * 11 + 1);
    if (!lit) { g.fillStyle = 'rgba(4,6,14,.5)'; g.beginPath(); g.ellipse(Math.round(x), Math.round(d.y), 7, 3, 0, 0, 7); g.fill(); }
    const tail = Math.max(0, Math.min(20, (x - d.x + d.way * d.dx - mx) * d.dx + (y - d.y + d.way * d.dy - my) * d.dy - 5 - 8 * side)); // хвост не заходит за губы
    g.fillStyle = DARK; for (let i = 6; i < 6 + tail; i++) { const [a, b] = at(-i, Math.sin(i * .5 + t * 9) * 1.2), h = i < 12 ? 3 : i < 18 ? 2 : 1; if (i < 19 || i % 3) g.fillRect(Math.round(a), Math.round(b + i * i * .008), h, h); }
    for (const [i, k, r] of [[15, 4, 1.4], [23, -3, 1]]) if (tail > i - 3) { const [a, b] = at(-i - w, k + q); disc(g, a, b + i * .12, r, MID); }
    const P = lobes(d).map(([a, b, r]) => [a + x - d.x, b + y - d.y + d.z, r]); // сгусток сдвинут вместе с хвостом
    for (const [a, b, r] of P) disc(g, a, b, r + 1, INK); for (const [a, b, r] of P) disc(g, a, b, r, MID); for (const [a, b, r] of P) disc(g, a, b - 1, r - 1.6, PALE);
    g.fillStyle = SHINE; g.fillRect(Math.round(x - 2), Math.round(y - 3), 2, 1); g.fillRect(Math.round(x - 2), Math.round(y - 2), 1, 1);
  }
  // Клякса на полу: только след попадания, не ранит, высыхает за полсекунды.
  // Из упавшего тела вытекает бальзам: густо, медленно, под мешком, а без головы — ещё и из ворота. Только рисунок: никого не ранит и ни с чем не сталкивается.
  // Лужа перерисовывается 12 раз в секунду, пока растёт; через шесть секунд застывает и дальше — готовая картинка.
  function leak(g, f) {
    if (f.t <= .5) return; const n = Math.min(72, Math.floor((f.t - .5) * 12)), ox = Math.round(f.x) - 80, oy = Math.round(f.y) - 30;
    if (!f.pool) { f.pool = document.createElement('canvas'); f.pool.width = 160; f.pool.height = 70; f.pool.n = -1; }
    if (f.pool.n !== n) { f.pool.n = n; const q = f.pool.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 160, 70); q.translate(-ox, -oy); pour(q, f, n / 12); }
    g.drawImage(f.pool, ox, oy);
  }
  function pour(g, f, t) {
    const T = f.art && f.art.track[f.view]; if (!T) return; const e = T[T.length - 1], rnd = i => { const v = Math.sin(f.seed * 91 + i * 37.7) * 9973; return v - Math.floor(v); };
    const wells = [[f.x + e[2], f.y - 1, 32, 0, 0]]; if (f.loose) wells.push([f.x + e[0] - 1, f.y - 3, 11, .15, 20]); // из-под мешка и из ворота
    // Край неровный: три волны разной частоты да два наплыва, которые ползут дальше остального.
    const W = wells.map(([x, y, R, wait, i]) => { const k = Math.max(0, t - wait), q = 1 - Math.exp(-k / 1.2), far = Math.min(1, k / 3.5); return { x, y, R: R * q, a: [0, 1, 2].map(n => rnd(i + n) * 6.28), t: [.5 + rnd(i + 4) * .9, 1.7 + rnd(i + 5) * .9], far }; }).filter(w => w.R > 1);
    const deep = (x, y) => { let m = -9; for (const w of W) { const dx = x - w.x, dy = (y - w.y) / .44, A = Math.atan2(dy, dx); let r = 1 + .1 * Math.sin(2 * A + w.a[0]) + .09 * Math.sin(3 * A + w.a[1]) + .05 * Math.sin(5 * A + w.a[2]); for (const a of w.t) { const c = Math.cos(A - a); if (c > 0) r += .3 * w.far * c ** 14; } m = Math.max(m, w.R * r - Math.hypot(dx, dy)); } return m; };
    if (!W.length) return; const X = Math.floor(Math.min(...W.map(w => w.x - w.R * 1.6))), w0 = Math.ceil(Math.max(...W.map(w => w.x + w.R * 1.6))) - X, Y = Math.round(f.y) - 22, h0 = 46, D = new Float32Array(w0 * h0);
    for (let i = 0; i < D.length; i++) D[i] = deep(X + i % w0, Y + Math.floor(i / w0));
    for (let i = w0; i < D.length - w0; i++) { const d = D[i], x = X + i % w0, y = Y + Math.floor(i / w0); if (d <= 0 || Room.blocked(x, y, 1, 1)) continue;
      const up = D[i - w0]; g.fillStyle = D[i + w0] <= 0 || d < 1.2 ? '#10260c' : up < 3.5 && up > 0 && d > 1.6 ? '#5f9a26' : d > 7 ? '#234f16' : '#32681b'; g.fillRect(x, y, 1, 1); } // верхняя кромка ловит свет, середина глубже и темнее
    for (const w of W) if (w.R > 7) { g.fillStyle = '#a9d650'; const x = Math.round(w.x + w.R * (.25 + rnd(8) * .3)), y = Math.round(w.y + w.R * .2); g.fillRect(x, y, 2, 1); g.fillRect(x - Math.round(w.R * .7), y + 1, 3, 1); }
  }
  function stain(g) { for (const f of Foes.gone) if (f.mind) leak(g, f); for (const s of blots) { const k = Math.max(0, 1 - s.t / .55), a = g.globalAlpha; g.globalAlpha = .75 * k; for (const [dx, dy, w, h] of [[-7, -1, 14, 3], [-4, -3, 9, 6], [6, 2, 4, 2], [-10, 1, 3, 2]]) { g.fillStyle = DARK; g.fillRect(Math.round(s.x + dx), Math.round(s.y + dy), w, h); } g.fillStyle = MID; g.fillRect(Math.round(s.x - 4), Math.round(s.y - 2), 6, 2); g.globalAlpha = a; } }
  return { get show() { return show; }, set show(v) { show = v; }, zones, lobes, meets, drops, log, reset, think, update, frame, draw, stain, clear };
})();
