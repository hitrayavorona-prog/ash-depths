// Стрельба: выбор цели, натяжение, полёт стрелы. Числа — раздел bow у лука в data.js.
'use strict';

const Bow = (() => {
  const arrows = [];
  let img = {}, queued = 0;
  const W = () => WEAPONS[Hero.weapon];

  function reset() { arrows.length = queued = 0; Hero.shot = null; }

  // Ближайший враг, в которого долетит стрела; бодрствующий важнее спящего.
  function target() {
    let best = null, far = W().bow.range, bd = 1e9;
    for (const f of Foes.list) if (f.st !== 'dead') {
      const d = Math.hypot(f.x - Hero.x, f.y - Hero.y), q = d + (f.st === 'sleep' ? 1000 : 0);
      if (d < far && q < bd && Room.shot(Hero.x, Hero.y, f.x, f.y)) { best = f; bd = q; }
    }
    return best;
  }

  function aim(s, f) {
    if (f) { const L = Math.hypot(f.x - Hero.x, f.y - Hero.y) || 1; s.x = (f.x - Hero.x) / L; s.y = (f.y - Hero.y) / L; s.far = L; }
    if (Math.abs(s.x) > .12) Hero.side = Math.sign(s.x);
  }

  // hit — выстрел. Стоишь — натягивает и стреляет; пошёл, пока тянул, — выстрел сорван. Пустил стрелу — можно сразу уходить.
  function update(dt, hit) {
    const b = W().bow; let s = Hero.shot;
    if (hit) queued = .45; else queued -= dt; // нажал чуть раньше времени — выстрел не пропадёт
    if (Hero.hp <= 0 || Hero.change || (Hero.walking && !b.move)) s = Hero.shot = null;
    else {
      if (queued > 0 && Hero.wait <= 0 && (!s || s.loosed)) { queued = 0; s = Hero.shot = { t: 0, x: Hero.face[0], y: Hero.face[1], far: 90, loosed: false }; }
      if (s) {
        s.t += dt;
        if (!s.loosed) {
          aim(s, target());
          if (s.t >= b.draw) { s.loosed = true; s.t = 0; Hero.wait = b.every - b.draw; loose(s, b); }
        } else if (s.t > .6) Hero.shot = null; // постоял с поднятым луком — опустил
      }
    }
    for (let i = arrows.length; i--;) if (!fly(arrows[i], dt)) arrows.splice(i, 1);
  }

  function loose(s, b) {
    const h = Hero.hand(), gx = Hero.x, gy = Hero.y;
    arrows.push({ x: gx, y: gy, dx: s.x, dy: s.y, v: b.speed, dmg: b.dmg, kind: W().arrow, way: 0, max: b.range * 1.35, far: Math.max(40, s.far),
      ox: h[0] - gx, oy: h[1] - gy + 12, stuck: 0 }); // ox, oy — откуда вылетает на картинке; к цели сходится к настоящей линии
  }
  function fly(a, dt) {
    if (a.stuck) return (a.stuck -= dt) > 0;
    for (let left = a.v * dt; left > 0; left -= 4) { // мелкими шагами, чтобы не проскочить врага
      const q = Math.min(4, left); a.x += a.dx * q; a.y += a.dy * q; a.way += q;
      for (const f of Foes.list) if (f.st !== 'dead' && Math.hypot(f.x - a.x, f.y - a.y) < f.r + 4) {
        Foes.hurt(f, a.dmg, [a.dx, a.dy], true); Light.chips(f.x, f.y - 10, f.st === 'dead'); return false;
      }
      if (Room.stops(a.x, a.y)) { a.stuck = .8; Light.step(a.x, a.y - 12, 2); return true; }
      if (a.way > a.max) { a.stuck = .8; a.floor = true; return true; }
    }
    return true;
  }

  // --- Рисунок ---
  function drawArrow(g, a) {
    const k = Math.max(0, 1 - a.way / a.far), drop = a.floor ? 10 : 0;
    // Наклон — по видимому пути: от руки к телу врага.
    const vx = a.dx * a.far - a.ox, vy = a.dy * a.far - a.oy, deg = Math.atan2(k ? vy : a.dy, k ? vx : a.dx) * 180 / Math.PI;
    if (!a.stuck) { // светлый след, чтобы стрелу было видно в темноте
      const r = deg * Math.PI / 180, x = a.x + a.ox * k, y = a.y - 12 + a.oy * k; g.fillStyle = '#e8eeff';
      for (let i = 12; i < Math.min(34, a.way); i++) { g.globalAlpha = .7 * (1 - i / 34); g.fillRect(Math.round(x - Math.cos(r) * i), Math.round(y - Math.sin(r) * i), 1, 1); }
    }
    g.globalAlpha = a.stuck ? Math.min(1, a.stuck * 3) : 1;
    g.drawImage(Weapon.turn(img[a.kind], ARROWS[a.kind], deg), Math.round(a.x + a.ox * k) - 40, Math.round(a.y - 12 + a.oy * k + drop) - 40);
    g.globalAlpha = 1;
  }
  function line(g, x0, y0, x1, y1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1);
  }
  // Лук в вытянутой руке (hx, hy), угол deg; pull — на сколько оттянута тетива, 0 — не натянута.
  function drawBow(g, hx, hy, deg, pull, tintBy) {
    const w = W(), a = Math.round(deg / 5) * 5 * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const at = (u, v) => [hx + u * c - v * s, hy + u * s + v * c];
    const tip = w.tips.map(([x, y]) => at((x - w.at[0]) * w.scale, (y - w.at[1]) * w.scale)), nock = at(pull ? -pull : (w.tips[0][0] - w.at[0]) * w.scale, 0);
    g.fillStyle = Weapon.STRING; for (const [x, y] of tip) line(g, x, y, nock[0], nock[1]);
    const i = Weapon.turn(img[Hero.weapon], w, deg); g.drawImage(tintBy ? tint(i, tintBy) : i, Math.round(hx) - 40, Math.round(hy) - 40);
    if (pull) { const r = ARROWS[w.arrow], m = at(12 - pull, 0); g.drawImage(Weapon.turn(img[w.arrow], r, deg), Math.round(m[0]) - 40, Math.round(m[1]) - 40); }
  }

  return { reset, update, arrows, drawArrow, drawBow, skin(i) { img = i; }, get auto() { return auto; }, set auto(v) { auto = v; } };
})();
