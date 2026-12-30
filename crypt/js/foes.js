// Враги: поведение и рисунок. Паспорт Костоножки — docs/vragi/01-prostye-vragi.md, числа — FOES в data.js.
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
        f.phase += dt * 15; // кадров бега в секунду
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

  // soft — стрела: ранит, но не сбивает.
  // Удар героя. В полёте и в оглушении не сбивает, из остального — отбрасывает.
  function hurt(f, dmg, dir, soft) {
    f.hp -= dmg; f.flash = .12; f.z = f.hp <= 0 ? 0 : f.z;
    if (f.hp <= 0) { if (f.st === 'crouch' || f.st === 'jump') turn = f.d.gap; go(f, 'dead'); return; }
    if (f.st === 'sleep') go(f, 'wake');
    if (f.st === 'jump') return;
    if (soft) { f.push = { x: dir[0] * 70, y: dir[1] * 70, t: .1 }; return; }
    f.push = { x: dir[0] * 150, y: dir[1] * 150, t: .14 };
    if (f.st === 'stun') return;
    if (f.st === 'crouch') turn = f.d.gap;
    go(f, 'hurt');
  }

  // --- Рисунок: лист assets/foes/bonewalker.png, кадр 64×64, пол на 59-й строке ---
  // Строки: 0 сложилась (9), 1 бег (8), 2 присед (6), 3 прыжок (7), 4 упала на спину (9), 5 гибель (11).
  let art = null, eyes = null;
  const FR = 64, FLOOR = 59;
  const at = (t, n, from = 0) => from + Math.min(n - 1, Math.max(0, Math.floor(t)));
  function pose(f) { // строка, кадр, дрожь
    const t = Math.max(0, f.t), s = f.st, d = f.d;
    if (s === 'sleep') return [0, 8, 0];
    if (s === 'wake') return [0, 8 - at(t / d.wake * 9, 9), t < .25 ? Math.round(Math.sin(t * 50)) : 0];
    if (s === 'crouch') return t < .24 ? [2, at(t / .06, 4), 0] : [2, 3 + Math.floor(t * 12) % 2, Math.round(Math.sin(t * 55))];
    if (s === 'jump') return [3, at(t / d.fly * 6, 6, 1), 0];
    if (s === 'stun') { // опрокинулась, дрыгает ногами, перевернулась обратно
      const left = d.stun - t;
      return t < .2 ? [4, at(t / .05, 4, 2), 0] : left < .2 ? [4, at(left / .05, 4, 2), 0] : [4, 6 + Math.floor(t * 9) % 3, 0];
    }
    if (s === 'hurt') return [2, 2, Math.round(Math.sin(t * 60) * 2)];
    if (s === 'rest') return [2, at((d.rest - t) / .1, 3), 0];
    if (s === 'dead') return [5, at(t * 16, 10, 1), 0];
    return [1, Math.floor(f.phase) % 8, 0];
  }
  function put(g, img, f, x, y) {
    const [row, col, jx] = pose(f);
    g.drawImage(img, col * FR, row * FR, FR, FR, Math.round(x) - FR / 2 + jx, Math.round(y) - FLOOR + 2, FR, FR);
  }
  function draw(g, f) { put(g, f.flash > 0 ? tint(art, '#ffffff') : art, f, f.x, f.y); }
  // Угольки в глазницах светят сквозь темноту: признак живого. Спящая выдаёт себя редкой искрой.
  function glow(g, c, t) {
    g.globalCompositeOperation = 'lighter';
    for (const f of list) {
      const x = f.x - c.x, y = f.y - c.y;
      if (f.st === 'sleep') {
        g.globalAlpha = Math.min(1, Math.max(0, Math.sin(t * 1.7 + f.x) - .75) * 4); g.fillStyle = '#ff9a3c';
        g.fillRect(Math.round(x) - 4, Math.round(y) - 14, 2, 2); g.fillRect(Math.round(x) + 1, Math.round(y) - 14, 2, 2);
      } else {
        g.globalAlpha = f.st === 'stun' ? .35 : f.st === 'crouch' || f.st === 'jump' ? 1 : .7; put(g, eyes, f, x, y);
        if (f.st === 'crouch') put(g, eyes, f, x, y); // перед прыжком разгораются
      }
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  const skin = (a, e) => { art = a; eyes = e; };
  function shadow(g, f, oval) { if (f.st !== 'dead') oval(f.x, f.y, 15 - f.z / 4, 5 - f.z / 8); }

  return { skin, list, reset, update, hurt, draw, glow, shadow, rnd };
})();
