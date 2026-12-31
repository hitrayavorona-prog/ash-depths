// Пробная комната с видом сбоку (side.html): платформы, прыжок, чучела. Отдельная страница — основная игра и её ядро не задеты.
// Герой — тот же слоёный (hero2.js), всегда в боковой стойке: лук виден в профиль при любом угле выстрела.
// Числа выстрела те же, что у лука в основной игре: поднял .1, натянул .3, спуск .05, отдых .2, дальность 220, скорость 440, урон 5.
'use strict';

window.SIDE = true; window.CRYPT = {};
const SHOT = { raise: .1, draw: .3, snap: .05, rest: .2, range: 220, speed: 440, dmg: 5 };
// Герой для слоёного рисунка: те же поля, что в основной игре. (x, y) — стопы.
var Hero = { x: 70, y: 432, vx: 0, vy: 0, side: 1, walking: false, gait: 0, t: 0, shot: null, ground: true,
  pose() { const s = this.shot, b = SHOT; let pull = 0, nock = 0, twang = 0, kick = 0;
    if (!s.loosed) { if (s.t < b.raise) nock = s.t / b.raise; else { const q = Math.min(1, (s.t - b.raise) / b.draw); nock = 1; pull = .35 + .65 * (1 - (1 - q) ** 3); } }
    else { twang = Math.max(0, 1 - s.t / (b.snap + .09)); kick = 2 * Math.max(0, 1 - s.t / (b.snap + .06)); }
    return { pull, nock, twang, kick }; } };

(() => {
  const W = 800, H = 480, FLOOR = 432, GRAV = 1000, JUMP = 400, SPEED = 95;
  // Камень: стрелы в нём застревают, герой упирается. Доски: на них стоят, снизу запрыгивают насквозь, стрелы пролетают.
  const SOLID = [[-40, FLOOR, W + 80, 200], [-40, -200, 40, 900], [W, -200, 40, 900], [330, 400, 56, 32], [0, 250, 28, 14], [772, 200, 28, 14]];
  const PLANK = [[120, 364, 110], [250, 300, 120], [28, 250, 120], [430, 236, 150], [610, 340, 150], [652, 200, 120]];
  const DUMMY = [[470, FLOOR], [540, 236], [715, 340], [70, 250], [735, 200]].map(([x, y]) => ({ x, y, sway: 0, spin: 0, marks: [], arrows: [] }));
  const TORCH = [[190, 190], [400, 150], [600, 120], [90, 380], [520, 340]], BANNER = [[300, 96], [520, 70]];
  const img = n => { const i = new Image(); i.src = `assets/${n}.png`; return i; };
  const ART = { dummy: img('props/dummy'), torch: img('props/torch'), banner: img('props/banner'), arrow: img('arrows/wood'), statue: img('props/statue'), urns: img('props/urns'), chest: img('props/chest') };
  const cv = document.getElementById('view'), g = cv.getContext('2d'), arrows = [], keys = {}, cam = { x: 0, y: 0 };
  let VW = 300, VH = 500, time = 0, coyote = 0, wantJump = 0;

  function fit() { const k = Math.min(innerWidth, innerHeight * .62) / 300; VW = Math.ceil(innerWidth / k); VH = Math.ceil(innerHeight / k); cv.width = VW; cv.height = VH; g.imageSmoothingEnabled = false; }
  addEventListener('resize', fit); fit();

  // Управление: клавиши (A/D или стрелки, W/пробел — прыжок, J/X — выстрел) и кнопки на экране.
  const MAP = { KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyW: 'jump', ArrowUp: 'jump', Space: 'jump', KeyJ: 'fire', KeyX: 'fire' };
  addEventListener('keydown', e => { const k = MAP[e.code]; if (k) { if (k === 'jump' && !keys.jump) wantJump = .12; keys[k] = true; e.preventDefault(); } });
  addEventListener('keyup', e => { const k = MAP[e.code]; if (k) keys[k] = false; });
  for (const k of ['l', 'r', 'jump', 'fire']) { const b = document.getElementById(k), set = on => e => { e.preventDefault(); Sound.wake && Sound.wake(); if (on && k === 'jump') wantJump = .12; keys[k] = on; b.classList.toggle('on', on); };
    b.addEventListener('pointerdown', set(true)); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, set(false)); }

  const inRect = (x, y, r) => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
  const blocked = (x, y) => SOLID.some(r => inRect(x, y, r));
  // Видна ли цель: отрезок не пересекает камень.
  function clear(a, b) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4); for (let i = 1; i < n; i++) if (blocked(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; }
  const heart = d => [d.x, d.y - 30];

  // Выстрел: цель — ближайшее видимое чучело в пределах дальности; без цели — прямо по взгляду. Линия идёт от точки вылета.
  function aim(s) {
    const from = [Hero.x, Hero.y - 36]; let best = null, bd = SHOT.range;
    for (const d of DUMMY) { const hd = heart(d), L = Math.hypot(hd[0] - from[0], hd[1] - from[1]); if (L < bd && clear(from, hd)) { bd = L; best = d; } }
    s.x = Hero.side; s.y = 0; s.to = null;
    if (best) { const hd = heart(best); s.to = hd; if (Math.abs(hd[0] - Hero.x) > 6) Hero.side = Math.sign(hd[0] - Hero.x);
      s.x = hd[0] - from[0]; s.y = hd[1] - from[1]; const L = Math.hypot(s.x, s.y) || 1; s.x /= L; s.y /= L;
      if (Hero.muzzle) for (let i = 0; i < 3; i++) { const [mx, my] = Hero.muzzle(s.x, s.y), q = Math.hypot(hd[0] - mx, hd[1] - my) || 1; s.x = (hd[0] - mx) / q; s.y = (hd[1] - my) / q; } }
    s.vx = s.x; s.vy = s.y;
  }
  function shoot(dt) {
    let s = Hero.shot;
    if (!s) { if (keys.fire) { s = Hero.shot = { t: 0, loosed: false }; aim(s); } return; }
    s.t += dt;
    if (!s.loosed) { aim(s); // пока тянет — доводит прицел за движением
      if (Hero.walking && Hero.ground) { Hero.shot = null; return; } // шаг до спуска обрывает выстрел, как в основной игре
      if (s.t >= SHOT.raise + SHOT.draw) { s.loosed = true; s.t = 0; const [x, y] = Hero.muzzle(s.x, s.y); arrows.push({ x, y, ux: s.x, uy: s.y, way: 0, stuck: 0 }); Sound.play && Sound.play('loose'); } }
    else if (s.t >= SHOT.snap + SHOT.rest) Hero.shot = null;
  }

  function move(dt) {
    const h = Hero, dir = (keys.r ? 1 : 0) - (keys.l ? 1 : 0); h.t += dt;
    h.vx = dir * SPEED; h.walking = !!dir; if (dir && !(h.shot && h.shot.loosed === false && !h.ground)) h.side = dir; if (dir) h.gait = (h.gait + dt * 1.5) % 1;
    // по горизонтали: камень не пускает (проверяем на трёх высотах тела)
    const nx = h.x + h.vx * dt; if (![2, 22, 44].some(k => blocked(nx + dir * 7, h.y - k))) h.x = nx;
    coyote = h.ground ? .08 : coyote - dt; wantJump -= dt;
    if (wantJump > 0 && coyote > 0) { h.vy = -JUMP; h.ground = false; coyote = 0; wantJump = 0; }
    if (!keys.jump && h.vy < -150) h.vy = -150; // короткое нажатие — низкий прыжок
    h.vy = Math.min(600, h.vy + GRAV * dt); const ny = h.y + h.vy * dt; h.ground = false;
    if (h.vy >= 0) { let top = Infinity;
      for (const r of SOLID) if (h.x > r[0] - 6 && h.x < r[0] + r[2] + 6 && h.y <= r[1] + 1 && ny >= r[1]) top = Math.min(top, r[1]);
      for (const p of PLANK) if (h.x > p[0] - 4 && h.x < p[0] + p[2] + 4 && h.y <= p[1] + 1 && ny >= p[1]) top = Math.min(top, p[1]);
      if (top < Infinity) { h.y = top; h.vy = 0; h.ground = true; } else h.y = ny;
    } else if (blocked(h.x, ny - 50)) h.vy = 0; else h.y = ny;
  }

  function fly(dt) {
    for (const a of arrows) {
      if (a.stuck) { a.stuck += dt; continue; }
      for (let left = SHOT.speed * dt; left > 0 && !a.stuck; left -= 4) { const st = Math.min(4, left); a.x += a.ux * st; a.y += a.uy * st; a.way += st;
        const tip = [a.x + a.ux * 10, a.y + a.uy * 10];
        for (const d of DUMMY) if (Math.abs(tip[0] - d.x) < 9 && tip[1] > d.y - 46 && tip[1] < d.y - 8) { a.stuck = 9; d.spin += a.ux * 2.4 || .5; d.marks.push({ t: 0, x: (Math.random() - .5) * 10 });
          d.arrows.push({ x: a.x - d.x, y: a.y - d.y, q: Math.atan2(a.uy, a.ux) }); if (d.arrows.length > 5) d.arrows.shift(); Sound.play && Sound.play('straw'); break; }
        if (!a.stuck && (blocked(tip[0], tip[1]) || a.way > SHOT.range * 1.3)) a.stuck = blocked(tip[0], tip[1]) ? .001 : 9; } }
    for (let i = arrows.length; i--;) if (arrows[i].stuck > 2.5) arrows.splice(i, 1);
    for (const d of DUMMY) { d.spin += (-d.sway * 260 - d.spin * 9) * dt; d.sway += d.spin * dt; for (const m of d.marks) m.t += dt; while (d.marks.length && d.marks[0].t > .8) d.marks.shift(); }
  }

  // --- рисунок ---
  const wall = document.createElement('canvas'); wall.width = 64; wall.height = 32;
  { const q = wall.getContext('2d'); q.fillStyle = '#232a3d'; q.fillRect(0, 0, 64, 32); q.fillStyle = '#181c2a';
    for (const [x, y, w, h] of [[0, 0, 64, 1], [0, 16, 64, 1], [0, 0, 1, 16], [32, 0, 1, 16], [16, 16, 1, 16], [48, 16, 1, 16]]) q.fillRect(x, y, w, h);
    q.fillStyle = '#2b334a'; for (const [x, y] of [[4, 4], [38, 6], [22, 22], [54, 24]]) q.fillRect(x, y, 6, 1); }
  let bricks = null;
  function stone(r) { const [x, y, w, h] = r; g.fillStyle = '#2b3142'; g.fillRect(x, y, w, h); g.fillStyle = '#1c2130';
    for (let j = 0; j * 16 < h; j++) { g.fillRect(x, y + j * 16, w, 1); for (let i = (j % 2) * 16; i < w; i += 32) g.fillRect(x + i, y + j * 16, 1, 16); }
    g.fillStyle = '#5b6680'; g.fillRect(x, y, w, 2); g.fillStyle = '#434c63'; g.fillRect(x, y + 2, w, 2); g.fillStyle = '#0e1018'; g.fillRect(x, y + h - 1, w, 1); }
  function plank([x, y, w]) { g.fillStyle = '#17121a'; g.fillRect(x - 1, y - 1, w + 2, 8); g.fillStyle = '#6e4426'; g.fillRect(x, y, w, 6); g.fillStyle = '#a8703f'; g.fillRect(x, y, w, 2);
    g.fillStyle = '#3a2416'; for (let i = 22; i < w; i += 24) g.fillRect(x + i, y, 1, 6); g.fillStyle = '#2a2f3d'; for (const k of [4, w - 6]) { g.fillRect(x + k, y + 6, 2, 9); g.fillRect(x + k - 2, y + 13, 6, 2); } }
  const glow = (x, y, r, a) => { const q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, `rgba(255,170,80,${a})`); q.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const FIVE = '111100111001111';
  function draw() {
    const h = Hero; cam.x = Math.max(0, Math.min(W - VW, h.x - VW / 2)); if (VW > W) cam.x = (W - VW) / 2;
    const ty = h.y - VH * .5; cam.y += (Math.max(-60, Math.min(H + 70 - VH, ty)) - cam.y) * .15; if (VH > H + 130) cam.y = H + 70 - VH;
    g.setTransform(1, 0, 0, 1, 0, 0); bricks = bricks || g.createPattern(wall, 'repeat');
    g.translate(-Math.round(cam.x), -Math.round(cam.y)); g.fillStyle = bricks; g.fillRect(cam.x - 64, cam.y - 64, VW + 128, VH + 128);
    for (const [x, y] of BANNER) if (ART.banner.complete) g.drawImage(ART.banner, x, y);
    if (ART.statue.complete) for (const x of [250, 610]) { g.globalAlpha = .55; g.drawImage(ART.statue, x, FLOOR - 89); g.globalAlpha = 1; }
    for (const [x, y] of TORCH) { if (ART.torch.complete) g.drawImage(ART.torch, (Math.floor(time * 10 + x) % 8) * 14, 0, 14, 56, x - 7, y - 40, 14, 56); }
    for (const r of SOLID) stone(r); for (const p of PLANK) plank(p);
    if (ART.urns.complete) g.drawImage(ART.urns, 140, FLOOR - 36); if (ART.chest.complete) g.drawImage(ART.chest, 730, FLOOR - 45);
    for (const d of DUMMY) { const i = ART.dummy; if (!i.complete) continue; g.save(); g.translate(d.x, d.y); g.rotate(d.sway); g.drawImage(i, -18, -55);
      for (const a of d.arrows) { g.save(); g.translate(a.x, a.y); g.rotate(a.q); g.drawImage(ART.arrow, -19, -5); g.restore(); } g.restore();
      for (const m of d.marks) { g.globalAlpha = Math.min(1, (.8 - m.t) * 4); const mx = Math.round(d.x + m.x) - 2, my = Math.round(d.y - 62 - m.t * 16);
        for (const [c, o] of [['#17121a', 1], ['#ffdf8a', 0]]) { g.fillStyle = c; [...FIVE].forEach((b, k) => { if (b === '1') g.fillRect(mx + (k % 3) * 2 + o, my + Math.floor(k / 3) * 2 + o, 2, 2); }); } g.globalAlpha = 1; } }
    for (const a of arrows) { g.save(); g.translate(Math.round(a.x), Math.round(a.y)); g.rotate(Math.atan2(a.uy, a.ux)); g.globalAlpha = a.stuck > 2 ? Math.max(0, (2.5 - a.stuck) * 2) : 1; g.drawImage(ART.arrow, -19, -5); g.restore(); }
    g.fillStyle = 'rgba(4,6,14,.4)'; g.beginPath(); g.ellipse(Math.round(h.x), Math.round(h.ground ? h.y : h.y) + 1, h.ground ? 11 : 6, 3, 0, 0, 7); if (h.ground) g.fill();
    if (h.draw) { const keep = h.walking; if (!h.ground && !h.shot) { h.walking = true; const gt = h.gait; h.gait = h.vy < 0 ? .3 : .8; h.draw(g); h.gait = gt; } else h.draw(g); h.walking = keep; }
    // темнота с пятнами света от факелов и вокруг героя
    g.globalCompositeOperation = 'multiply'; g.fillStyle = '#b9bdd6'; g.fillRect(cam.x - 2, cam.y - 2, VW + 4, VH + 4); g.globalCompositeOperation = 'lighter';
    for (const [x, y] of TORCH) glow(x, y - 26, 95 + Math.sin(time * 9 + x) * 4, .26); glow(h.x, h.y - 30, 80, .1); g.globalCompositeOperation = 'source-over';
  }

  let last = performance.now();
  function step(dt) { time += dt; move(dt); shoot(dt); fly(dt); }
  function frame(now) { let dt = Math.min(.05, (now - last) / 1000); last = now; if (!SIDE_API.pause) for (; dt > 0; dt -= 1 / 120) step(Math.min(dt, 1 / 120)); draw(); requestAnimationFrame(frame); }
  const SIDE_API = window.SIDE_API = { keys, step, DUMMY, arrows, pause: false };
  requestAnimationFrame(frame);
})();
