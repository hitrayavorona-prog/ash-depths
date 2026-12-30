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
  // (x, y) — путь стрелы по полу, им считаются попадания. (vx, vy) — та же линия на экране: от стрелы на тетиве к середине мишени.
  // По ней стоят лук и стрела до спуска и по ней же стрела летит, поэтому они совпадают точно.
  function aim(s, f) {
    if (f) { const L = Math.hypot(f.x - Hero.x, f.y - Hero.y) || 1; s.x = (f.x - Hero.x) / L; s.y = (f.y - Hero.y) / L; s.far = L; }
    Hero.turn(s.x, s.y); s.vx = s.x; s.vy = s.y; s.to = f ? [f.x, f.y - f.heart] : null;
    if (f) { for (let i = 0; i < 3; i++) { const [mx, my] = Hero.muzzle(s.vx, s.vy), L = Math.hypot(s.to[0] - mx, s.to[1] - my) || 1; s.vx = (s.to[0] - mx) / L; s.vy = (s.to[1] - my) / L; } Hero.turn(s.vx, s.vy); }
  }

  // hit — нажат выстрел. Фазы: поднял лук, натянул, спустил тетиву, готовится к следующему.
  // Шаг до спуска обрывает выстрел. После спуска идти можно сразу, но следующий выстрел от ходьбы быстрее не станет.
  function update(dt, hit) {
    const b = W().shot; let s = Hero.shot;
    if (hit) queued = .45; else queued -= dt; // нажал чуть раньше времени — выстрел не пропадёт
    if (Hero.change || Hero.walking) s = Hero.shot = null;
    else {
      if (queued > 0 && Hero.wait <= EPS && (!s || s.loosed)) { queued = 0; s = Hero.shot = { t: 0, x: Hero.face[0], y: Hero.face[1], far: 90, loosed: false, again: !!s }; aim(s, target()); Sound.play('draw'); } // again — лук ещё поднят после прошлого выстрела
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

  // Стрела вылетает с тетивы — оттуда, где лежала до спуска (sx, sy), и летит по прямой: на шаг пути по полу сдвигается на (ux, uy).
  // По полу (x, y) она идёт от ног героя: так считаются преграды и попадания, а высота над полом на экране получается сама.
  function loose(s, b) {
    const [sx, sy] = Hero.muzzle(s.vx, s.vy), far = Math.max(1, s.far);
    arrows.push({ x: Hero.x, y: Hero.y, dx: s.x, dy: s.y, v: b.speed, dmg: b.dmg, kind: W().arrow, way: 0, max: b.range * 1.3, sx, sy,
      ux: s.to ? (s.to[0] - sx) / far : s.x, uy: s.to ? (s.to[1] - sy) / far : s.y, deg: Math.atan2(s.vy, s.vx) * 180 / Math.PI, life: 0, t: 0, lie: null });
    Sound.play('loose');
  }
  const half = () => { const r = ARROWS[W().arrow]; return r.at[0] * r.scale; }; // половина стрелы
  const DROP = 44; // на излёте стрела за столько точек пути опускается на пол
  // Где стрела на экране.
  function seen(a) {
    const x = a.sx + a.ux * a.way, y = a.sy + a.uy * a.way, q = Math.max(0, (a.way - a.max + DROP) / DROP) ** 2;
    return [x + (a.x - x) * q, y + (a.y - 2 - y) * q];
  }

  function fly(a, dt) {
    if (a.lie) { a.t += dt; return (a.life -= dt) > 0; }
    for (let left = a.v * dt; left > 0; left -= 4) { // мелкими шагами, чтобы не проскочить мишень
      const q = Math.min(4, left); a.x += a.dx * q; a.y += a.dy * q; a.way += q;
      const [sx, sy] = seen(a);
      for (const f of Targets.list) if (Math.hypot(f.x - a.x, f.y - a.y) < f.r) { Targets.hit(f, a, sx, sy, half()); return false; }
      const m = Room.stops(a.x, a.y);
      if (m === 'wood') { a.lie = 'wood'; a.life = 3; Light.chips(sx, sy, '150,110,70', 7); Sound.play('wood'); return true; } // воткнулась и дрожит
      if (m) { // от камня отскакивает и падает на пол под ним
        Light.clink(sx, sy); Sound.play('stone');
        const x = a.x - a.dx * 10, y = a.y - a.dy * 10 + 4;
        Object.assign(a, { lie: 'floor', life: 1.6, x, y, fall: [sx - x, sy - y + 2], spin: (Math.random() - .5) * 140 });
        return true;
      }
      if (a.way > a.max) { a.lie = 'floor'; a.life = 1.6; a.spin = 0; a.fall = [0, 0]; Light.step(a.x, a.y, 1); Sound.play('floor'); return true; }
    }
    return true;
  }

  // --- Рисунок ---
  // lit — второй проход поверх темноты: летящая стрела светлее, чтобы не терялась на камне.
  function drawArrow(g, a, lit) {
    const r = ARROWS[a.kind], put = (x, y, deg) => g.drawImage(Weapon.turn(img[a.kind], r, deg), Math.round(x) - 40, Math.round(y) - 40);
    if (a.lie === 'floor') { // лежит на полу; после отскока сперва падает
      if (lit) return; const k = Math.max(0, 1 - a.t / .2) ** 2;
      g.globalAlpha = Math.min(1, a.life * 2); put(a.x + a.fall[0] * k, a.y - 2 + a.fall[1] * k, Math.atan2(a.dy, a.dx) * 180 / Math.PI + a.spin * (1 - k)); g.globalAlpha = 1; return;
    }
    const [x, y] = seen(a);
    if (a.lie) { if (lit) return; g.globalAlpha = Math.min(1, a.life * 2); put(x, y, a.deg + Math.sin(a.t * 70) * 10 * Math.max(0, 1 - a.t * 4)); g.globalAlpha = 1; return; }
    // Короткий тонкий след: начинается, когда стрела уже отошла от лука, и героя не закрывает.
    const q = a.deg * Math.PI / 180, c = Math.cos(q), s = Math.sin(q), n = Math.min(TRAIL, a.way - 16);
    g.fillStyle = '#dfe8ff';
    for (let i = 4; i < n; i++) { g.globalAlpha = (lit ? .35 : .6) * (1 - i / TRAIL); g.fillRect(Math.round(x - c * (half() + i)), Math.round(y - s * (half() + i)), 1, 1); }
    g.globalAlpha = lit ? .75 : 1; put(x, y, a.deg);
    g.fillStyle = '#ffffff'; g.fillRect(Math.round(x + c * (half() - 1)) - 1, Math.round(y + s * (half() - 1)) - 1, 2, 2); // блик на острие
    g.globalAlpha = 1;
  }
  const TRAIL = 20;
  function line(g, x0, y0, x1, y1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1);
  }
  // Лук в кулаке (hx, hy). p — поза героя: угол выстрела, натяжение, вложена ли стрела, дрожит ли тетива, качнулся ли лук после спуска.
  // Рога гнутся вместе с натяжением, тетива идёт от их концов к хвосту стрелы. Стрела лежит на кулаке точно по линии выстрела.
  function drawBow(g, hx, hy, p) {
    const w = W(), a = (p.real + p.tilt) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), L = (p.lean || 0) * Math.PI / 180, sl = Math.sin(L), cl = Math.cos(L);
    const at = (u, v) => { const along = u * p.sq + v * sl, across = v * cl; return [hx + along * c - across * s, hy + along * s + across * c]; }; // вдоль выстрела всё сжато ракурсом, рога довёрнуты к стреле
    const r = p.real * Math.PI / 180, rc = Math.cos(r), rs = Math.sin(r);
    const bend = Math.round(p.pull * w.bend), rest = (w.tips[0][0] - w.at[0]) * w.scale, pulled = p.pull * p.P.reach * p.sq;
    const tip = w.tips.map(([, y]) => at(rest - bend * .85, (y - w.at[1]) * w.scale * (1 - bend * .012)));
    const shake = p.twang ? Math.sign(Math.sin(p.twang * 40)) * 2 * p.twang : 0, nock = pulled ? [hx - rc * pulled, hy - rs * pulled] : at(rest + shake, 0);
    g.fillStyle = Weapon.STRING; g.globalAlpha = Math.min(1, Math.max(0, (cl - .3) * 2.5)); for (const [x, y] of tip) line(g, x, y, nock[0], nock[1]); g.globalAlpha = 1; // с ребра тетива почти сливается с луком
    g.drawImage(Weapon.turn(img[Hero.weapon], w, p.real + p.tilt, bend, p.sq, p.grip, p.lean || 0), Math.round(hx) - 40, Math.round(hy) - 40);
    if (p.nock) { // стрела ложится на тетиву и уходит назад вместе с ней
      const [x, y] = nocked(hx, hy, p);
      g.globalAlpha = Math.min(1, p.nock * 2); g.drawImage(Weapon.turn(img[w.arrow], ARROWS[w.arrow], p.real), Math.round(x) - 40, Math.round(y) - 40); g.globalAlpha = 1;
    }
  }
  // Середина стрелы, лежащей на луке.
  function nocked(hx, hy, p) {
    const w = W(), r = p.real * Math.PI / 180, k = half() - (p.pull ? p.pull * p.P.reach * p.sq : -(w.tips[0][0] - w.at[0]) * w.scale * p.sq) - (1 - p.nock) * 9;
    return [hx + Math.cos(r) * k, hy + Math.sin(r) * k];
  }

  return { reset, ready, update, arrows, drawArrow, drawBow, nocked, seen, skin(i) { img = i; } };
})();
