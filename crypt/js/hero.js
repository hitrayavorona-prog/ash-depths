// Герой: движение, кадры, смена одежды. Нарисован в пол-оборота вправо; влево — тот же рисунок зеркально.
'use strict';

// Перекрашенная копия листа для вспышки попадания (фильтры холста на iPhone не работают).
const tint = (() => {
  const done = new Map();
  return (img, color) => {
    if (!done.has(img)) { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = img.width; c.height = img.height; q.drawImage(img, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = color; q.fillRect(0, 0, c.width, c.height); done.set(img, c); }
    return done.get(img);
  };
})();

const Hero = (() => {
  // Лист героя: одна строка кадров 96×96 — 4 покоя, 8 бега, 8 шага, 8 удара сбоку, 7 удара сверху.
  const FW = 96, FH = 96, FEET = 78, IDLE = 4, RUN = 4, WALK = 12, BLOWS = [20, 28], SPEED = 118;
  const STRIDE = { run: 68, walk: 46 }; // путь за полный цикл (два шага): кадр зависит от пути, а не от времени, и ноги не скользят
  const h = { x: 0, y: 0, walking: false, t: 0, outfit: START_OUTFIT, weapon: START_WEAPON, owned: new Set([START_OUTFIT, START_WEAPON, 'plain']), change: null,
    r: HERO_FIGHT.r, hp: HERO_FIGHT.hp, face: [1, 0], side: 1, vx: 0, vy: 0, gait: 0, run: false, foot: 0, atk: null, shot: null, wait: 0, safe: 0, push: null, flash: 0 };

  function place(s) { h.x = s.x; h.y = s.y; }
  function heal() { h.hp = HERO_FIGHT.hp; h.atk = h.shot = h.push = null; h.wait = h.safe = h.flash = h.vx = h.vy = 0; }
  function shift(dx, dy) {
    if (!Room.blocked(h.x + dx, h.y)) h.x += dx;
    if (!Room.blocked(h.x, h.y + dy)) h.y += dy;
  }

  function update(dt, mx, my) {
    h.t += dt;
    h.wait -= dt; h.safe -= dt; h.flash -= dt;
    if (h.push) { shift(h.push.x * dt, h.push.y * dt); if ((h.push.t -= dt) <= 0) h.push = null; }
    if (h.hp <= 0) return stand();
    if (h.change) {
      h.change.t += dt;
      if (h.change.t > .28) h[h.change.what] = h.change.to;
      if (h.change.t > .7) h.change = null;
      return stand();
    }
    // Пока бьём, ноги упёрты в пол (подшаг делает бой); потом удар можно оборвать шагом.
    const len = Math.hypot(mx, my), go = len > .15;
    if (h.atk) { if (h.atk.t < HERO_FIGHT.blows[h.atk.n].root) return stand(); if (go) h.atk = null; }
    // Вес: тело разгоняется и останавливается не мгновенно.
    const k = go ? SPEED * (h.shot ? WEAPONS[h.weapon].bow.slow : 1) * Math.min(1, len) / len : 0, w = 1 - Math.exp(-dt * (go ? 16 : 24));
    h.vx += (mx * k - h.vx) * w; h.vy += (my * k - h.vy) * w;
    const v = Math.hypot(h.vx, h.vy);
    if (!go && v < 12) return stand();
    if (go) { h.face = [mx / len, my / len]; if (!h.shot && Math.abs(mx / len) > .2) h.side = Math.sign(mx); }
    if (!h.walking) { h.walking = true; h.gait = 0; } // с места — сразу вынос ноги
    const x = h.x, y = h.y; shift(h.vx * dt, h.vy * dt);
    h.run = v > (h.run ? 62 : 74);
    // В стену упёрся — ноги перебирают медленно.
    const was = h.gait, way = Math.max(Math.hypot(h.x - x, h.y - y), v * dt * .3);
    const back = h.shot && h.vx * h.side < -20; // целится в одну сторону, идёт в другую — пятится
    h.gait = (h.gait + way / (h.run || h.shot ? STRIDE.run : STRIDE.walk) * (back ? -1 : 1) + 1) % 1;
    for (const q of [.25, .75]) if (back ? was >= q && h.gait < q : was < q && h.gait >= q) h.foot = h.run ? 2 : 1; // нога встала на пол
  }
  function stand() { if (h.walking) h.t = 0; h.walking = false; h.vx = h.vy = 0; }

  function wear(id) {
    const what = WEAPONS[id] ? 'weapon' : 'outfit';
    h.owned.add(id);
    if (h.change || id === h[what]) return false;
    h.change = { t: 0, to: id, what }; h.shot = null; if (what === 'weapon') { h.atk = null; h.wait = 0; }
    h.t = 0;
    return true;
  }

  // Кадр удара по времени: до windup — замах, на windup меч уже опущен, дальше возврат.
  const HIT = [
    [[.045, 0], [.09, 1], [.15, 3], [.23, 4], [.3, 5], [.36, 6], [9, 7]],
    [[.03, 0], [.08, 1], [.14, 2], [.2, 3], [.29, 4], [.42, 5], [9, 6]],
  ];

  // Стрельба: лист assets/hero/bow/<комплект>.png. 0–2 целится прямо, 3–5 вверх, 6–8 вниз (поднял, натянул, отпустил); 9–16 — бегущие ноги.
  // Ноги и корпус — разные кадры, поэтому стрелять можно на ходу. Стык — по поясу.
  const FIST = [[69,40],[69,40],[67,44],[68,30],[68,31],[68,32],[68,46],[69,44],[67,47]]; // кулак с луком
  const BELT = [48, 53], HIPS = [[51,54],[53,54],[51,57],[53,59],[52,52],[51,54],[51,56],[49,58]]; // пояс у корпуса и у ног
  const AIM = 9;
  function pose() { // кадр корпуса, сдвиг корпуса, кадр ног, угол лука
    const s = h.shot, b = WEAPONS[h.weapon].bow, up = Math.atan2(s.y, Math.abs(s.x)) * 180 / Math.PI;
    const step = s.loosed ? s.t < .16 ? 2 : 0 : s.t < b.draw * .35 ? 0 : 1, f = (up < -24 ? 3 : up > 24 ? 6 : 0) + step;
    const leg = h.walking ? Math.floor(h.gait * 8) % 8 : -1, hip = leg < 0 ? BELT : HIPS[leg];
    return { f, leg, dx: hip[0] - BELT[0], dy: hip[1] - BELT[1], deg: Math.max(-68, Math.min(68, up)), pull: s.loosed ? 0 : step ? 24 : 12 };
  }
  // Где на экране кулак с луком: отсюда вылетает стрела.
  function hand() { const p = pose(), [x, y] = FIST[p.f]; return [h.x + (x + p.dx - 48) * h.side, h.y + y + p.dy - FEET]; }
  function drawAim(g, sheet) {
    const p = pose(), cut = BELT[1] - 2, red = h.flash > 0 ? '#ff8a70' : '', s = red ? tint(sheet, red) : sheet, X = -FW / 2, Y = -FEET;
    if (p.leg < 0) g.drawImage(s, p.f * FW, 0, FW, FH, X, Y, FW, FH);
    else {
      const top = cut + p.dy; g.drawImage(s, (AIM + p.leg) * FW, top, FW, FH - top, X, Y + top, FW, FH - top);
      g.drawImage(s, p.f * FW, 0, FW, cut, X + p.dx, Y + p.dy, FW, cut);
    }
    Bow.drawBow(g, X + FIST[p.f][0] + p.dx, Y + FIST[p.f][1] + p.dy, p.deg, p.pull, red);
  }

  function draw(g, img) {
    const a = h.atk, n = a ? HERO_FIGHT.blows[a.n] : null;
    const f = a ? BLOWS[a.n] + HIT[a.n].find(q => a.t < q[0])[1] : h.walking ? (h.run ? RUN : WALK) + Math.floor(h.gait * 8) % 8 : Math.floor(h.t * 4) % IDLE;
    g.save(); g.translate(Math.round(h.x), Math.round(h.y));
    if (h.hp <= 0) { g.rotate(-Math.PI / 2); g.translate(0, 28); }
    else {
      if (a) { const k = a.t < n.windup ? -2 : a.t < n.root ? 5 : 2; g.translate(Math.round(a.x * k), Math.round(a.y * k)); }
      if (h.side < 0) g.scale(-1, 1);
    }
    if (h.shot && h.hp > 0) drawAim(g, img['aim-' + h.outfit]);
    else for (const sheet of [img[h.outfit], img[h.weapon]]) g.drawImage(h.flash > 0 ? tint(sheet, '#ff8a70') : sheet, f * FW, 0, FW, FH, -FW / 2, -FEET, FW, FH);
    g.restore();
  }

  return Object.assign(h, { place, heal, shift, stand, hand, update, wear, draw });
})();
