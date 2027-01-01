// Плевун: дальний враг. Поведение, капля и временный рисунок из прямоугольников. Числа — FOES.spit в data.js.
// Состояния те же, что у Мертвеца: idle, chase (подходит, выбирает место, ждёт), windup (горло раздувается), strike (плевок), recover (пустое горло).
'use strict';

const Spit = (() => {
  const drops = []; let turn = 0; // turn — сколько ещё ждать следующему Плевуну: двое не раздуваются разом
  const log = { shots: 0, hero: 0, foe: 0, stone: 0, floor: 0 }; // куда попали капли — для проверок
  function reset() { drops.length = 0; turn = 0; for (const k in log) log[k] = 0; }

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
    if (f.state === 'notice') { if (f.t > f.wake * .35) { f.dir = [dx / far, dy / far]; f.turn += dt; K.face(f, 0); } if (f.t >= f.wake || f.hits) K.set(f, 'chase'); return; }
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
      if (f.t >= f.windup) { K.set(f, 'strike'); const [ax, ay] = f.aim; drops.push({ f, x: f.x + ax * 8, y: f.y + ay * 8, dx: ax, dy: ay, way: 8, t: 0, z: 30 }); log.shots++; Sound.play('spit'); Light.chips(f.x + ax * 12, f.y + ay * 8 - 30, '255,190,80', 6); }
    } else if (f.state === 'strike') { if (f.t >= f.strike) K.set(f, 'recover'); }
    else if (f.state === 'recover' && f.t >= f.recover) { K.set(f, 'chase'); f.cool = S.rest - f.recover; }
  }
  function update(dt, K) {
    turn -= dt;
    for (let i = drops.length; i--;) { const d = drops[i], S = d.f.spit; d.t += dt; let end = '';
      for (let left = S.v * dt; left > 0 && !end; left -= 3) { const q = Math.min(3, left); d.x += d.dx * q; d.y += d.dy * q; d.way += q;
        if (Room.stops(d.x, d.y)) end = 'stone';
        else if (Foes.list.some(o => o !== d.f && Math.hypot(o.x - d.x, o.y - d.y) < S.r + 8)) end = 'foe';
        else if (!K.down && Math.hypot(Hero.x - d.x, Hero.y - d.y) < S.r + 8) { end = 'hero'; K.harm(S.dmg, [d.dx, d.dy]); }
        else if (d.way > S.far) end = 'floor'; }
      d.z = 30 - 14 * Math.min(1, d.way / S.far) - (d.way > S.far - 40 ? 14 * (d.way - S.far + 40) / 40 : 0);
      if (end) { log[end]++; Light.chips(d.x, d.y - d.z, '255,184,70', 12); Light.puff(d.x, d.y - d.z); Sound.play('splat'); drops.splice(i, 1); } }
  }

  // --- Временный рисунок. Ниже и шире Мертвеца; горло — единственное яркое место.
  const disc = (g, x, y, r, c) => { g.fillStyle = c; for (let i = -r; i <= r; i++) { const w = Math.round(Math.sqrt(r * r + r * .8 - i * i)); g.fillRect(Math.round(x - w), Math.round(y + i), w * 2 + 1, 1); } };
  const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`;
  function figure(g, f) {
    const s = f.dir[0] < -.2 ? -1 : f.dir[0] > .2 ? 1 : 0, up = f.dir[1] < -.4, st = f.state, white = f.flinch < .1, INK = '#12161a';
    const full = st === 'windup' ? Math.min(1, f.t / (f.windup - f.spit.lock)) : 0, lock = st === 'windup' && f.aim, dead = st === 'die';
    const R = dead ? 3 : st === 'windup' ? Math.round(5 + 9 * full + (lock ? Math.sin(f.t * 60) : 0)) : st === 'strike' ? 4 : st === 'recover' ? 3 : 5;
    const step = st === 'chase' ? Math.sin(f.walk * 6.28) : 0, breath = Math.sin(f.t * 3 + f.seed) * .7, tip = st === 'windup' ? -4 * full : st === 'strike' ? 5 : 0; // откидывается, потом бросает голову вперёд
    const C = c => white ? '#f4f6ff' : c, box = (x, y, w, h, c) => { g.fillStyle = INK; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, w + 2, h + 2); parts.push([Math.round(x), Math.round(y), w, h, c]); }, parts = [], flush = () => { for (const [x, y, w, h, c] of parts) { g.fillStyle = C(c); g.fillRect(x, y, w, h); } parts.length = 0; };
    g.save(); if (dead) { const k = Math.min(1, f.t / .5); g.scale(1 + .35 * k, 1 - .62 * k); }
    const up1 = st === 'idle' && f.wake ? -5 : st === 'notice' ? -5 + 6 * Math.min(1, f.t / (f.wake * .35)) : 0; // спит с опущенной головой, заметив — вскидывает
    const hx = s * 7 + tip * (s || .4), hy = -36 - up1 + breath + (st === 'windup' ? -2 * full : st === 'strike' ? 4 : 0), sx = s * 9 + tip * s * .5, sy = up ? -37 : -28 - 2 * full;
    const sac = () => { const k = dead ? 0 : full; disc(g, sx, sy, R + 1, INK); disc(g, sx, sy, R, C(mix([138, 88, 34], [255, 196, 72], k))); if (R > 4) disc(g, sx - 1, sy - 2, Math.max(1, Math.round(R * .45)), C(mix([176, 122, 52], [255, 240, 180], k))); };
    if (up) sac();
    box(-9 + step * 2, -8 - Math.max(0, step) * 2, 6, 8, '#4a4038'); box(3 - step * 2, -8 - Math.max(0, -step) * 2, 6, 8, '#4a4038'); flush();
    box(-13, -27 + breath, 26, 20, '#6d6250'); box(-10, -31 + breath, 20, 5, '#7d715c'); flush();
    parts.push([-13, -13, 26, 5, '#4c3f34'], [-12, -26, 4, 10, '#83775f']); flush();
    box(hx - 5, hy - 5, 11, 9, '#8d8168'); flush();
    if (!up) { sac(); g.fillStyle = INK; g.fillRect(Math.round(hx + s * 2) - 3, Math.round(hy) - 2, 2, 2); g.fillRect(Math.round(hx + s * 2) + 2, Math.round(hy) - 2, 2, 2); }
    box(-11 + s * 3, -20, 4, 8, '#83775f'); box(7 + s * 3, -20, 4, 8, '#83775f'); flush();
    if (full > .05) { g.globalCompositeOperation = 'lighter'; const r = 12 + 22 * full + (lock ? 8 : 0), q = g.createRadialGradient(sx, sy, 0, sx, sy, r); q.addColorStop(0, `rgba(255,170,50,${.22 + .4 * full})`); q.addColorStop(1, 'rgba(255,140,30,0)'); g.fillStyle = q; g.fillRect(sx - r, sy - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; }
    g.restore();
  }
  function draw(g, d, lit) {
    const x = Math.round(d.x), y = Math.round(d.y - d.z), w = Math.round(Math.sin(d.t * 26));
    if (!lit) { g.fillStyle = 'rgba(4,6,14,.5)'; g.beginPath(); g.ellipse(x, Math.round(d.y), 7, 3, 0, 0, 7); g.fill(); }
    for (let i = 3; i; i--) disc(g, x - d.dx * i * 5, y - d.dy * i * 5, 4 - i, `rgba(224,140,44,${.6 - i * .14})`);
    disc(g, x, y, 6 + (w > 0), '#3a2208'); disc(g, x, y, 5 + (w > 0), '#e79a2c'); disc(g, x - 1, y - 2, 2, '#ffe9a0');
    g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(x, y, 0, x, y, 20); q.addColorStop(0, 'rgba(255,170,60,.35)'); q.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = q; g.fillRect(x - 20, y - 20, 40, 40); g.globalCompositeOperation = 'source-over';
  }
  return { drops, log, reset, think, update, figure, draw, clear };
})();
