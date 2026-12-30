// Враги: поведение и рисунок. Паспорт Костоножки — docs/vragi/01-prostye-vragi.md, числа — FOES в data.js.
// Рисунок пока заглушка: череп и ножки рисует код. Облик закажем, когда подтвердится бой.
'use strict';

const Foes = (() => {
  const list = [];
  let turn = 0, seed = 7; // turn — сколько ещё ждать очереди на прыжок
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  function reset(foes, awake) {
    list.length = 0; turn = 0; Room.forget(); seed = 7;
    foes.forEach((f, i) => list.push({ ...f, d: FOES[f.kind], r: FOES[f.kind].r, hp: FOES[f.kind].hp, st: awake ? 'wake' : 'sleep', t: awake ? -i * .25 : 0,
      z: 0, side: i % 2 ? 1 : -1, lost: 0, dir: [0, 1], hit: false, flash: 0, push: null, phase: i * 2.1, jumps: 0, hits: 0 }));
  }
  const go = (f, st) => { f.st = st; f.t = 0; };

  function shift(f, dx, dy) {
    const a = !Room.blocked(f.x + dx, f.y, 8), b = !Room.blocked(f.x + (a ? dx : 0), f.y + dy, 8);
    if (a) f.x += dx; if (b) f.y += dy;
    return a && b;
  }
  // Шаг в сторону (x, y); если впереди преграда — пробуем всё более крутой обход, сперва с привычной стороны.
  function walk(f, x, y, dt) {
    const a0 = Math.atan2(y, x), v = f.d.speed * dt;
    const ax = Math.cos(a0) * v, ay = Math.sin(a0) * v;
    if (!Room.blocked(f.x + ax, f.y + ay, 8) && !Room.blocked(f.x + ax * 3, f.y + ay * 3, 8)) { f.x += ax; f.y += ay; return; }
    for (const k of [0, .5, -.5, 1, -1, 1.5, -1.5, 2.1, -2.1]) {
      const a = a0 + k * f.side, cx = Math.cos(a), cy = Math.sin(a);
      if (Room.blocked(f.x + cx * 12, f.y + cy * 12, 8)) continue;
      if (Math.abs(k) > .9) f.side *= Math.sign(k);
      shift(f, cx * v, cy * v); return;
    }
  }

  function update(dt, hero, onHit) {
    Room.track(hero, dt);
    const busy = list.some(f => f.st === 'crouch' || f.st === 'jump');
    if (!busy) turn -= dt;
    let taken = busy || turn > 0;
    for (const f of list) {
      if (f.st === 'dead') { f.t += dt; continue; }
      const d = f.d, dx = hero.x - f.x, dy = hero.y - f.y, L = Math.hypot(dx, dy) || 1, alive = hero.hp > 0;
      f.t += dt; f.flash -= dt;
      if (f.push) { shift(f, f.push.x * dt, f.push.y * dt); if ((f.push.t -= dt) <= 0) f.push = null; }

      if (f.st === 'sleep') {
        if (alive && L < d.see && Room.clear(f.x, f.y, hero.x, hero.y)) go(f, 'wake');
      } else if (f.st === 'wake') {
        if (f.t >= d.wake) go(f, 'run');
      } else if (f.st === 'run') {
        f.lost = Room.clear(f.x, f.y, hero.x, hero.y) ? 0 : f.lost + dt;
        if (!alive || (!f.hunt && (L > d.lose || f.lost > d.forget))) { go(f, 'sleep'); continue; }
        f.phase += dt * 16;
        const open = Room.clear(f.x, f.y, hero.x, hero.y, true), free = !taken && L <= d.far && open;
        if (free && (L >= d.near || f.t > .8)) { go(f, 'crouch'); taken = true; f.jumps++; f.dir = [dx / L, dy / L]; }
        else if (open && L < d.near) walk(f, -dx / L * .5 - dy / L * f.side, -dy / L * .5 + dx / L * f.side, dt); // слишком близко — отбегает боком
        else if (open && L <= d.far && taken) walk(f, -dy / L * f.side, dx / L * f.side, dt); // ждёт очереди — кружит
        else { const w = open ? null : Room.way(f.x, f.y); walk(f, w ? w[0] : dx, w ? w[1] : dy, dt); }
      } else if (f.st === 'crouch') {
        if (f.t < d.windup - d.lock) f.dir = [dx / L, dy / L]; // дальше направление закреплено
        if (f.t >= d.windup) { go(f, 'jump'); f.hit = false; }
      } else if (f.st === 'jump') {
        const v = d.len / d.fly * dt; f.z = Math.sin(Math.min(1, f.t / d.fly) * Math.PI) * 16;
        const ok = !Room.blocked(f.x + f.dir[0] * v, f.y + f.dir[1] * v, 8);
        if (ok) { f.x += f.dir[0] * v; f.y += f.dir[1] * v; }
        if (Math.hypot(hero.x - f.x, hero.y - f.y) < f.r + hero.r && onHit(f)) {
          f.hits++; f.z = 0; turn = d.gap; go(f, 'rest'); f.push = { x: -f.dir[0] * 130, y: -f.dir[1] * 130, t: .2 };
        } else if (!ok || f.t >= d.fly) { f.z = 0; turn = d.gap; go(f, 'stun'); f.thud = 1; }
      } else if (f.t >= d[f.st]) go(f, 'run'); // rest, stun, hurt

      // Живые не стоят друг в друге.
      if (f.st === 'run') for (const o of list) if (o !== f && o.st !== 'dead') {
        const ax = f.x - o.x, ay = f.y - o.y, q = Math.hypot(ax, ay) || 1;
        if (q < 30) shift(f, ax / q * 40 * dt, ay / q * 40 * dt);
      }
    }
  }

  // Удар героя. В полёте и в оглушении не сбивает, из остального — отбрасывает.
  function hurt(f, dmg, dir) {
    f.hp -= dmg; f.flash = .12; f.z = f.hp <= 0 ? 0 : f.z;
    if (f.hp <= 0) { if (f.st === 'crouch' || f.st === 'jump') turn = f.d.gap; go(f, 'dead'); return; }
    if (f.st === 'jump') return;
    f.push = { x: dir[0] * 150, y: dir[1] * 150, t: .14 };
    if (f.st === 'stun') return;
    if (f.st === 'crouch') turn = f.d.gap;
    go(f, 'hurt');
  }

  // --- Заглушка рисунка ---
  const SKULL = ['.....oooooooo.....', '...oowwwwwwwwoo...', '..owwwwwwwwwwggo..', '.owwwwwwwwwwwwggo.', '.owwwwwwwwwwwwggo.', 'owwwwwwwwwwwwwgggo',
    'owwwwwwwwwwwwwwggo', 'owwdddwwwwwdddwggo', 'owddddwwwwwddddggo', 'owddddwwowwddddggo', '.owddwwoowwwddggo.', '.oowwwwwwwwwwggoo.', '...owwwwwwwwwgo...', '...owgwgwgwgwgo...', '...ogwgwgwgwggo...', '....oooooooooo....'];
  const TONE = { o: '#12141c', w: '#dcd8c4', g: '#a39f92', d: '#1c1a22' };
  const sprite = tone => { const c = document.createElement('canvas'); c.width = 18; c.height = 16; const q = c.getContext('2d');
    SKULL.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') { q.fillStyle = tone || TONE[ch]; q.fillRect(x, y, 1, 1); } })); return c; };
  const img = sprite(), white = sprite('#ffffff');

  function pose(f) { // высота черепа над полом, разлёт ножек, дрожь
    const s = f.st, t = Math.max(0, f.t);
    if (s === 'sleep' || s === 'dead') return { up: 0, legs: 0, jx: 0 };
    if (s === 'wake') { const k = Math.min(1, t / f.d.wake); return { up: Math.round(k * 7), legs: k, jx: Math.round(Math.sin(t * 50)) }; }
    if (s === 'crouch') return { up: 2, legs: 1.5, jx: Math.round(Math.sin(t * 60)) };
    if (s === 'jump') return { up: 7, legs: .5, jx: 0 };
    if (s === 'stun') return { up: 1, legs: 1.1, jx: 0, flip: 1 };
    if (s === 'hurt') return { up: 4, legs: 1.3, jx: Math.round(Math.sin(t * 60) * 2) };
    return { up: 7 + Math.round(Math.abs(Math.sin(f.phase)) * 1.5), legs: 1, jx: 0 };
  }
  function leg(g, x0, y0, x1, y1, x2, y2) {
    for (const [w, col] of [[4, '#12141c'], [2, '#c9c5b2']]) for (const [ax, ay, bx, by] of [[x0, y0, x1, y1], [x1, y1, x2, y2]]) {
      const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay)));
      g.fillStyle = col;
      for (let i = 0; i <= n; i++) g.fillRect(Math.round(ax + (bx - ax) * i / n - w / 2), Math.round(ay + (by - ay) * i / n - w / 2), w, w);
    }
  }
  function draw(g, f) {
    const p = pose(f), x = Math.round(f.x) + p.jx, y = Math.round(f.y - f.z);
    if (p.legs) for (const s of [-1, 1]) for (const k of [0, 1]) {
      const run = f.st === 'run' ? Math.sin(f.phase + k * Math.PI + (s > 0 ? 1.6 : 0)) * 3 : 0;
      if (p.flip) { const w = Math.sin(f.t * 14 + k * 2 + s) * 2; leg(g, x + s * 5, y - 12, x + s * (9 + k * 3), y - 19 + w, x + s * (7 + k * 6), y - 23 + w); }
      else leg(g, x + s * 5, y - p.up - 4, x + s * (9 + k * 3) * p.legs, y - p.up - 5 + k * 3, x + s * (8 + k * 5) * p.legs, y - Math.max(0, run) + (f.st === 'jump' ? 3 : 0) + k);
    }
    g.save(); g.translate(x, y - p.up);
    if (p.flip) { g.translate(0, -15); g.scale(1, -1); }
    if (f.st === 'dead') g.globalAlpha = .75;
    g.drawImage(f.flash > 0 ? white : img, -9, f.st === 'dead' ? -10 : -15);
    g.restore();
  }
  // Угольки в глазницах: признак живого, видны и в темноте. Спящая выдаёт себя редкой искрой.
  function glow(g, c, t) {
    for (const f of list) {
      let k = { sleep: Math.max(0, Math.sin(t * 1.7 + f.x) - .75) * 3, dead: 0, stun: .35, crouch: 1.6, jump: 1.6 }[f.st] ?? 1;
      if (!k) continue;
      const p = pose(f), x = Math.round(f.x - c.x) + p.jx, y = Math.round(f.y - f.z - c.y) - p.up + (p.flip ? -8 : -7), z = k > 1 ? 3 : 2;
      g.globalCompositeOperation = 'lighter';
      for (const s of [-5, 4]) {
        g.fillStyle = `rgba(255,120,40,${.22 * Math.min(1, k)})`; g.fillRect(x + s - 2, y - 2, 6, 6);
        g.fillStyle = `rgba(255,${k > 1 ? 210 : 140},60,${Math.min(1, k)})`; g.fillRect(x + s, y, z, z);
      }
      g.globalCompositeOperation = 'source-over';
    }
  }
  function shadow(g, f, oval) { if (f.st !== 'dead') oval(f.x, f.y, 13 - f.z / 4, 5 - f.z / 8); }

  return { list, reset, update, hurt, draw, glow, shadow, rnd };
})();
