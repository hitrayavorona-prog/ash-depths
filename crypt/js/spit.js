// Плевун: дальний враг. Поведение, капля и рисунок: семь неподвижных поз в восьми сторонах (assets/foes/spit.png), анимаций пока нет. Числа — FOES.spit в data.js.
// Состояния те же, что у Мертвеца: idle, chase (подходит, выбирает место, ждёт), windup (сжимает мешок, тело вытягивается), strike (плевок), recover (пустой мешок).
'use strict';

const Spit = (() => {
  const drops = [], blots = []; let turn = 0; // turn — сколько ещё ждать следующему Плевуну: двое не раздуваются разом
  const GOO = '176,104,30'; // брызги бальзама: мало, тяжёлые, без искр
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
    // Замечает по прямой видимости: далеко, но только без преград и когда сам виден на экране. Заметил — поворачивается к герою и приподнимается; горло ещё пустое.
    if (f.state === 'idle') { const saw = far < f.see && (!f.fair || [-12, 12].every(d => Bow.visible({ x: f.x + d, y: f.y }))) && Room.shot(f.x, f.y, Hero.x, Hero.y);
      if (!K.down && (saw || f.hits)) { K.set(f, f.wake && !f.hits ? 'notice' : 'chase'); Sound.play('gurgle'); } return; }
    if (f.state === 'notice') { if (f.t > f.wake * .35) { f.dir = [dx / far, dy / far]; f.turn += dt; K.face(f, 0); } if (f.t >= f.wake) K.set(f, 'chase'); return; }
    if (K.down) { if (f.state === 'chase') K.set(f, 'idle'); }
    if (f.state === 'chase') {
      const see = Bow.visible(f), way = clear(f), ux = dx / far, uy = dy / far; let go = null;
      f.dir = [ux, uy]; f.turn += dt; K.face(f, 0);
      if (far < S.back && f.back < -3) f.back = .8;
      if (f.back > 0) go = [-ux, -uy];
      else if (way === 'stone' && far < S.keep + 60) { // преграда: не лезет из-за угла вплотную, а ищет место с видом на героя
        if ((f.look = (f.look || 0) - dt) <= 0) { f.look = .3; f.to = spot(f); } f.lost = f.to ? 0 : (f.lost || 0) + dt;
        if (f.to) { const x = f.to[0] - f.x, y = f.to[1] - f.y, L = Math.hypot(x, y); if (L > 3) go = [x / L, y / L]; else f.look = 0; }
        else if (far > S.back + 20 || f.lost > 3) { const [hx, hy] = K.heading(f), L = Math.hypot(hx, hy) || 1; go = [hx / L, hy / L]; }
      } else if (far > S.keep || !see || way === 'stone') { const [hx, hy] = K.heading(f), L = Math.hypot(hx, hy) || 1; go = [hx / L, hy / L]; }
      else if (way) { const s = way === 'left' ? -1 : 1; go = [uy * -s, ux * s]; } // свой на линии — шаг в сторону, а не плевок ему в спину
      else if (!f.cool && turn <= 0) { K.set(f, 'windup'); f.dir = [ux, uy]; f.aim = null; K.face(f, 9); turn = S.turn; Sound.play('gurgle'); return; }
      if (go) { const v = f.speed * (f.reel < f.stagger ? .35 : 1), x = f.x, y = f.y; K.move(f, go[0] * v * dt, go[1] * v * dt); f.walk += Math.hypot(f.x - x, f.y - y) / 26; }
    } else if (f.state === 'windup') {
      if (!f.aim) { f.dir = [dx / far, dy / far]; f.turn += dt; K.face(f, 0); if (f.t >= f.windup - S.lock) { f.aim = f.dir; K.face(f, 9); } } // направление закреплено: дальше не доворачивает
      if (f.t >= f.windup) { K.set(f, 'strike'); const [ax, ay] = f.aim; drops.push({ f, x: f.x + ax * 8, y: f.y + ay * 8, dx: ax, dy: ay, way: 8, t: 0, z: 30 }); log.shots++; Sound.play('spit'); Light.spray(f.x + ax * 22, f.y + ay * 10 - 30, ax, ay, GOO, 4); }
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
    if (Hero.soul) for (const b of Hero.soul.body()) ring(b, '#5fe0ff'); g.strokeStyle = 'rgba(255,255,255,.7)'; g.strokeRect(Math.round(Hero.x) - 8.5, Math.round(Hero.y) - 3.5, 17, 7);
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

  // --- Рисунок. Строки листа — позы, столбцы — стороны с юга против часовой; ячейка 80×80, ступни в точке 40, 74.
  const REST = 0, ALERT = 1, WIND = 2, READY = 3, SPIT = 4, RECOIL = 5, SPENT = 6;
  const HEAD = [[[-2, -40], [5, -39], [8, -43], [9, -50], [-1, -54], [-12, -50], [-11, -43], [-9, -39]], [[-2, -43], [4, -42], [6, -46], [7, -53], [-1, -57], [-10, -53], [-9, -46], [-7, -42]], [[-1, -52], [1, -49], [1, -52], [0, -57], [-1, -55], [-3, -57], [-3, -55], [-4, -50]], [[-1, -55], [-3, -55], [-3, -56], [-2, -60], [-1, -58], [-1, -60], [1, -58], [-1, -53]], [[-2, -35], [15, -36], [21, -38], [18, -40], [-1, -45], [-22, -43], [-23, -38], [-18, -36]], [[-2, -42], [9, -42], [12, -44], [11, -45], [-1, -53], [-14, -49], [-15, -43], [-11, -42]], [[-2, -40], [11, -40], [16, -42], [14, -44], [-1, -51], [-17, -47], [-18, -41], [-14, -40]]]; // середина черепа от ступней: туда летит стрела в голову
  const img = new Image(); img.src = 'assets/foes/spit.png'; let white = null;
  // Замах в два шага: напрягся — и в последние 0,2 с, когда направление закреплено, вытянулся до предела и дрожит. После плевка голова отскакивает.
  function row(f) {
    const st = f.state; if (st === 'windup') return f.aim ? READY : WIND; if (st === 'strike') return SPIT; if (st === 'recover') return f.t < .16 ? RECOIL : SPENT;
    return st === 'die' ? SPENT : st === 'notice' && f.t > f.wake * .35 ? ALERT : REST;
  }
  const col = f => (10 - f.oct) % 8;
  function pose(f) { const [x, y] = HEAD[row(f)][col(f)]; return { head: [x * f.side, y], chest: [x * f.side * .35, y * .58], tilt: 0 }; }
  function figure(g, f) {
    if (!img.complete || !img.naturalWidth) return;
    if (!white) { white = document.createElement('canvas'); white.width = img.width; white.height = img.height; const q = white.getContext('2d'); q.drawImage(img, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#f4f6ff'; q.fillRect(0, 0, img.width, img.height); }
    const st = f.state, src = f.flinch < .08 ? white : img; let x = 0, y = 0;
    if (st === 'chase') { const s = Math.sin(f.walk * 6.28); x = Math.round(s); y = -Math.round(Math.abs(s)); } // вперевалку
    else if (st === 'windup' && f.aim) x = Math.round(Math.sin(f.t * 75));
    g.save(); if (st === 'die') { const k = Math.min(1, f.t / .45), s = Math.sign(f.from[0]) || f.side; g.rotate(s * 1.45 * k * k); g.translate(0, 8 * k); }
    g.drawImage(src, col(f) * 80, row(f) * 80, 80, 80, x - 40, y - 74, 80, 80); g.restore();
  }

  // Капля: густой сгусток неправильной формы, за ним тянется нить и отстают две капельки. Не светится.
  const disc = (g, x, y, r, c) => { g.fillStyle = c; for (let i = -Math.ceil(r); i <= r; i++) { const w = Math.round(Math.sqrt(Math.max(0, r * r + r * .8 - i * i))); g.fillRect(Math.round(x - w), Math.round(y + i), w * 2 + 1, 1); } };
  const INK = '#1c0f08', DARK = '#7e4414', MID = '#ae641a', PALE = '#d08828', SHINE = '#f2ce84';
  function draw(g, d, lit) {
    if (d.way < 20) return; // ещё во рту
    const x = d.x, y = d.y - d.z, t = d.t, u = [d.dx, d.dy], v = [-d.dy, d.dx], at = (a, b) => [x + u[0] * a + v[0] * b, y + u[1] * a + v[1] * b], w = Math.sin(t * 17), q = Math.sin(t * 11 + 1);
    if (!lit) { g.fillStyle = 'rgba(4,6,14,.5)'; g.beginPath(); g.ellipse(Math.round(x), Math.round(d.y), 7, 3, 0, 0, 7); g.fill(); }
    const tail = Math.min(20, d.way - 20); g.fillStyle = DARK; for (let i = 6; i < 6 + tail; i++) { const [a, b] = at(-i, Math.sin(i * .5 + t * 9) * 1.2), h = i < 12 ? 3 : i < 18 ? 2 : 1; if (i < 19 || i % 3) g.fillRect(Math.round(a), Math.round(b + i * i * .008), h, h); }
    for (const [i, k, r] of [[15, 4, 1.4], [23, -3, 1]]) if (tail > i - 6) { const [a, b] = at(-i - w, k + q); disc(g, a, b + i * .12, r, MID); }
    const P = lobes(d);
    for (const [a, b, r] of P) disc(g, a, b, r + 1, INK); for (const [a, b, r] of P) disc(g, a, b, r, MID); for (const [a, b, r] of P) disc(g, a, b - 1, r - 1.6, PALE);
    g.fillStyle = SHINE; g.fillRect(Math.round(x - 2), Math.round(y - 3), 2, 1); g.fillRect(Math.round(x - 2), Math.round(y - 2), 1, 1);
  }
  // Клякса на полу: только след попадания, не ранит, высыхает за полсекунды.
  function stain(g) { for (const s of blots) { const k = Math.max(0, 1 - s.t / .55), a = g.globalAlpha; g.globalAlpha = .75 * k; for (const [dx, dy, w, h] of [[-7, -1, 14, 3], [-4, -3, 9, 6], [6, 2, 4, 2], [-10, 1, 3, 2]]) { g.fillStyle = DARK; g.fillRect(Math.round(s.x + dx), Math.round(s.y + dy), w, h); } g.fillStyle = MID; g.fillRect(Math.round(s.x - 4), Math.round(s.y - 2), 6, 2); g.globalAlpha = a; } }
  return { get show() { return show; }, set show(v) { show = v; }, zones, lobes, meets, drops, log, reset, think, update, figure, pose, draw, stain, clear };
})();
