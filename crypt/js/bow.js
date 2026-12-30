// Стрельба: выбор цели, фазы выстрела, полёт стрелы, попадания. Числа — раздел shot у лука в data.js.
'use strict';

const Bow = (() => {
  const arrows = [], EPS = 1e-6;
  let img = {}, queued = 0;
  const W = () => WEAPONS[Hero.weapon];

  function reset() { arrows.length = queued = 0; Hero.shot = null; }
  // Готовность следующего выстрела, 0…1.
  const ready = () => { const b = W().shot; return Math.max(0, Math.min(1, 1 - Hero.wait / (b.snap + b.rest))); };

  // Ближайшая мишень, в которую долетит стрела.
  function target() {
    let best = null, bd = W().shot.range;
    for (const f of Targets.list) {
      const d = Math.hypot(f.x - Hero.x, f.y - Hero.y);
      if (d < bd && Room.shot(Hero.x, Hero.y, f.x, f.y)) { best = f; bd = d; }
    }
    return best;
  }
  // Есть цель — целимся в неё, нет — туда, куда герой шёл: стрела летит в любую сторону, не только в восемь.
  function aim(s, f) {
    if (f) { const L = Math.hypot(f.x - Hero.x, f.y - Hero.y) || 1; s.x = (f.x - Hero.x) / L; s.y = (f.y - Hero.y) / L; s.far = L; }
    Hero.turn(s.x, s.y);
  }

  // hit — нажат выстрел. Фазы: поднял лук, натянул, спустил тетиву, готовится к следующему.
  // Шаг до спуска обрывает выстрел. После спуска идти можно сразу, но следующий выстрел от ходьбы быстрее не станет.
  function update(dt, hit) {
    const b = W().shot; let s = Hero.shot;
    if (hit) queued = .45; else queued -= dt; // нажал чуть раньше времени — выстрел не пропадёт
    if (Hero.change || Hero.walking) s = Hero.shot = null;
    else {
      if (queued > 0 && Hero.wait <= EPS && (!s || s.loosed)) { queued = 0; s = Hero.shot = { t: 0, x: Hero.face[0], y: Hero.face[1], far: 90, loosed: false }; aim(s, target()); Sound.play('draw'); }
      else if (s) {
        s.t += dt;
        if (!s.loosed) {
          aim(s, target());
          if (s.t >= b.raise + b.draw - EPS) { loose(s, b); s.loosed = true; s.t = 0; Hero.wait = b.snap + b.rest; }
        } else if (s.t > b.snap + b.rest + .4) Hero.shot = null; // постоял с поднятым луком — опустил
      }
    }
    for (let i = arrows.length; i--;) if (!fly(arrows[i], dt)) arrows.splice(i, 1);
  }

  // Стрела летит по полу от ног героя к цели; на картинке она выходит из лука и сходится к этой линии у цели (ox, oy).
  function loose(s, b) {
    const [hx, hy] = Hero.hand(), p = Hero.pose(), back = p.reach * p.sq - half();
    arrows.push({ x: Hero.x, y: Hero.y, dx: s.x, dy: s.y, v: b.speed, dmg: b.dmg, kind: W().arrow, way: 0, max: b.range * 1.3, far: Math.max(40, s.far),
      ox: hx - s.x * back - Hero.x, oy: hy - s.y * back - Hero.y + LIFT, life: 0, lie: null });
    Sound.play('loose');
  }
  const LIFT = 12, half = () => { const r = ARROWS[W().arrow]; return r.at[0] * r.scale; }; // высота линии полёта над полом; половина стрелы
  const seen = a => { const k = Math.max(0, 1 - a.way / a.far); return [a.x + a.ox * k, a.y - LIFT + a.oy * k]; };

  function fly(a, dt) {
    if (a.lie) return (a.life -= dt) > 0;
    for (let left = a.v * dt; left > 0; left -= 4) { // мелкими шагами, чтобы не проскочить мишень
      const q = Math.min(4, left); a.x += a.dx * q; a.y += a.dy * q; a.way += q;
      for (const f of Targets.list) if (Math.hypot(f.x - a.x, f.y - a.y) < f.r) { Targets.hit(f, a); return false; }
      const m = Room.stops(a.x, a.y), [sx, sy] = seen(a);
      if (m === 'wood') { a.lie = 'wood'; a.life = 3; a.t = 0; Light.chips(sx, sy, '150,110,70', 7); Sound.play('wood'); return true; } // воткнулась и дрожит
      if (m) { // от камня отскакивает и падает
        Light.clink(sx, sy); Sound.play('stone');
        Object.assign(a, { lie: 'floor', life: 1.6, t: 0, x: a.x - a.dx * 10, y: a.y - a.dy * 10 + 4, spin: (Math.random() - .5) * 140 });
        return true;
      }
      if (a.way > a.max) { a.lie = 'floor'; a.life = 1.6; a.t = 0; a.spin = 0; Light.step(a.x, a.y, 1); Sound.play('floor'); return true; }
    }
    return true;
  }

  // --- Рисунок ---
  // lit — второй проход поверх темноты: летящая стрела светлее, чтобы не терялась на камне.
  function drawArrow(g, a, lit) {
    const r = ARROWS[a.kind];
    if (a.lie === 'floor') { if (lit) return; g.globalAlpha = Math.min(1, a.life * 2); g.drawImage(Weapon.turn(img[a.kind], r, Math.atan2(a.dy, a.dx) * 180 / Math.PI + a.spin), Math.round(a.x) - 40, Math.round(a.y) - 2 - 40); g.globalAlpha = 1; return; }
    const [x, y] = seen(a), k = a.way < a.far;
    // Наклон — по видимому пути: от лука к мишени.
    let deg = Math.atan2(k ? a.dy * a.far - a.oy : a.dy, k ? a.dx * a.far - a.ox : a.dx) * 180 / Math.PI;
    if (a.lie) { if (lit) return; a.t += 1 / 60; deg += Math.sin(a.t * 70) * 10 * Math.max(0, 1 - a.t * 4); g.globalAlpha = Math.min(1, a.life * 2); }
    else { // светлый след и блик на острие
      const q = deg * Math.PI / 180, c = Math.cos(q), s = Math.sin(q), n = Math.min(44, a.way);
      g.fillStyle = '#dfe8ff';
      for (let i = 6; i < n; i++) { g.globalAlpha = (lit ? .5 : .8) * (1 - i / 44); g.fillRect(Math.round(x - c * i), Math.round(y - s * i), i < 20 ? 2 : 1, i < 20 ? 2 : 1); }
      g.globalAlpha = lit ? .75 : 1;
    }
    g.drawImage(Weapon.turn(img[a.kind], r, deg), Math.round(x) - 40, Math.round(y) - 40);
    if (!a.lie) { const q = deg * Math.PI / 180; g.fillStyle = '#ffffff'; g.fillRect(Math.round(x + Math.cos(q) * (half() - 1)) - 1, Math.round(y + Math.sin(q) * (half() - 1)) - 1, 2, 2); }
    g.globalAlpha = 1;
  }
  function line(g, x0, y0, x1, y1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1);
  }
  // Лук в кулаке (hx, hy). p — поза героя: углы лука и стрелы, натяжение, вложена ли стрела, дрожит ли тетива.
  // Рога гнутся вместе с натяжением, тетива идёт от их концов к хвосту стрелы. Стрела лежит на кулаке и смотрит точно по выстрелу.
  function drawBow(g, hx, hy, p) {
    const w = Hero.bow(), a = p.deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), r = p.real * Math.PI / 180, rc = Math.cos(r), rs = Math.sin(r);
    const at = (u, v) => [hx + u * p.sq * c - v * s, hy + u * p.sq * s + v * c]; // вдоль выстрела всё сжато ракурсом
    const bend = Math.round(p.pull * w.bend), rest = (w.tips[0][0] - w.at[0]) * w.scale, pulled = p.pull * p.reach * p.sq;
    const tip = w.tips.map(([, y]) => at(rest - bend * .85, (y - w.at[1]) * w.scale * (1 - bend * .012)));
    const shake = p.twang ? Math.sign(Math.sin(p.twang * 40)) * 2 * p.twang : 0, nock = pulled ? [hx - rc * pulled, hy - rs * pulled] : at(rest + shake, 0);
    g.fillStyle = Weapon.STRING; for (const [x, y] of tip) line(g, x, y, nock[0], nock[1]);
    g.drawImage(Weapon.turn(img[Hero.weapon], w, p.deg, bend, p.sq), Math.round(hx) - 40, Math.round(hy) - 40);
    if (p.nock) { // стрела ложится на тетиву и уходит назад вместе с ней
      const k = half() - (pulled || -rest * p.sq) - (1 - p.nock) * 9;
      g.globalAlpha = Math.min(1, p.nock * 2); g.drawImage(Weapon.turn(img[w.arrow], ARROWS[w.arrow], p.real), Math.round(hx + rc * k) - 40, Math.round(hy + rs * k) - 40); g.globalAlpha = 1;
    }
  }

  return { reset, ready, update, arrows, drawArrow, drawBow, skin(i) { img = i; } };
})();
