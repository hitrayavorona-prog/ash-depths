// Герой-лучник: движение, кадры, прицел, смена одежды. Нарисован в пол-оборота вправо; влево — тот же рисунок зеркально.
'use strict';

const Hero = (() => {
  // Лист героя: одна строка кадров 96×96 — 4 покоя, 8 бега, 8 шага. Руки пустые: лук рисуется отдельно.
  const FW = 96, FH = 96, FEET = 78, IDLE = 4, RUN = 4, WALK = 12, SPEED = 118;
  const STRIDE = { run: 68, walk: 46 }; // путь за полный цикл (два шага): кадр зависит от пути, а не от времени, и ноги не скользят
  const h = { x: 0, y: 0, walking: false, t: 0, outfit: START_OUTFIT, weapon: START_WEAPON, owned: new Set([START_OUTFIT, START_WEAPON]), change: null,
    face: [1, 0], side: 1, vx: 0, vy: 0, gait: 0, run: false, foot: 0, shot: null, wait: 0, loose: true };

  function place(s) { h.x = s.x; h.y = s.y; h.shot = null; h.wait = 0; stand(); }
  function shift(dx, dy) {
    if (!Room.blocked(h.x + dx, h.y)) h.x += dx;
    if (!Room.blocked(h.x, h.y + dy)) h.y += dy;
  }

  function update(dt, mx, my) {
    h.t += dt; h.wait -= dt;
    if (h.change) {
      h.change.t += dt;
      if (h.change.t > .28) h[h.change.what] = h.change.to;
      if (h.change.t > .7) h.change = null;
      return stand();
    }
    // Вес: тело разгоняется и останавливается не мгновенно.
    const len = Math.hypot(mx, my), go = len > .15;
    const k = go ? SPEED * Math.min(1, len) / len : 0, w = 1 - Math.exp(-dt * (go ? 16 : 24));
    h.vx += (mx * k - h.vx) * w; h.vy += (my * k - h.vy) * w;
    const v = Math.hypot(h.vx, h.vy);
    if (!go && v < 12) return stand();
    if (go) { h.face = [mx / len, my / len]; if (Math.abs(mx / len) > .2) h.side = Math.sign(mx); }
    if (!h.walking) { h.walking = true; h.gait = 0; } // с места — сразу вынос ноги
    const x = h.x, y = h.y; shift(h.vx * dt, h.vy * dt);
    h.run = v > (h.run ? 62 : 74);
    // В стену упёрся — ноги перебирают медленно.
    const was = h.gait, way = Math.max(Math.hypot(h.x - x, h.y - y), v * dt * .3);
    h.gait = (h.gait + way / (h.run ? STRIDE.run : STRIDE.walk)) % 1;
    for (const q of [.25, .75]) if (was < q && h.gait >= q) h.foot = h.run ? 2 : 1; // нога встала на пол
  }
  function stand() { if (h.walking) h.t = 0; h.walking = false; h.vx = h.vy = 0; }

  function wear(id) {
    const what = WEAPONS[id] ? 'weapon' : 'outfit';
    h.owned.add(id);
    if (h.change || id === h[what]) return false;
    h.change = { t: 0, to: id, what }; h.shot = null; h.t = 0;
    return true;
  }

  // Прицел: лист assets/hero/bow/<комплект>.png. Пять поз по три кадра (поднял лук, натянул, отпустил); влево — зеркально, всего восемь сторон.
  // fist — кулак с луком в каждом кадре, pull — длина натяжения (к нам и от нас она в ракурсе короче), back — лук за телом.
  const AIMS = [
    { fist: [[68, 40], [70, 38], [67, 42]], pull: 23 },          // вбок
    { fist: [[68, 30], [68, 31], [68, 32]], pull: 22 },          // вверх и вбок
    { fist: [[68, 46], [69, 44], [67, 47]], pull: 22 },          // вниз и вбок
    { fist: [[46, 21], [46, 19], [46, 20]], pull: 13, back: 1 }, // от нас
    { fist: [[45, 50], [46, 46], [46, 47]], pull: 11 },          // к нам
  ];
  // Гибрид (h.loose): тело без рук — отдельный кадр, руки — отдельная картинка. Руки с луком поворачиваются вокруг подбородка (CHIN),
  // куда приходит тетива, точно по прицелу. Лист <комплект>-parts.png: 3 кадра тела и 3 кадра рук (поднял, натянул, отпустил).
  // Круче STEEP градусов руки в пол-оборота уже не смотрятся: там кадры «от нас» и «к нам».
  const CHIN = [47, 38], ARMS = { at: CHIN, scale: 1 }, STEEP = 62, parts = {};
  const loose = k => h.loose && k < 3 && parts[h.outfit];

  // Колчан за спиной: где и под каким углом в каждой позе; front — поверх тела (когда герой спиной к нам).
  const QUIVER = { at: [13, 25], scale: .44 }, SIDE = [38, 43, -24], BACKS = [SIDE, SIDE, SIDE, [50, 44, 18, 1], [57, 37, 14]];
  const HIPS = [[51, 54], [53, 54], [51, 57], [53, 59], [52, 52], [51, 54], [51, 56], [49, 58]], BELT = [48, 53]; // пояс в кадрах бега и стоя: на столько качается корпус

  // Что сейчас делают руки: поза, кадр, угол лука, натяжение 0…1, насколько вложена стрела, дрожь тетивы.
  function pose() {
    const s = h.shot, b = WEAPONS[h.weapon].shot, deg = Math.atan2(s.y, Math.abs(s.x)) * 180 / Math.PI;
    const split = h.loose && parts[h.outfit], far = split ? STEEP : 67.5, k = deg < -far ? 3 : deg < -22.5 ? 1 : deg > far ? 4 : deg > 22.5 ? 2 : 0;
    let step = 0, pull = 0, nock = 0, twang = 0;
    if (!s.loosed) {
      if (s.t < b.raise) nock = s.t / b.raise;
      else { const q = Math.min(1, (s.t - b.raise) / b.draw); step = 1; nock = 1; pull = .4 + .6 * (1 - (1 - q) ** 3); }
    } else if (s.t < b.snap + .09) { step = 2; twang = 1 - s.t / (b.snap + .09); }
    if (loose(k)) { // кулак едет по кругу вместе с руками
      const a = Math.round(deg / 5) * 5 * Math.PI / 180, [fx, fy] = AIMS[0].fist[step], x = fx - CHIN[0], y = fy - CHIN[1];
      return { k, step, deg, pull, nock, twang, aim: AIMS[0], fist: [CHIN[0] + x * Math.cos(a) - y * Math.sin(a), CHIN[1] + x * Math.sin(a) + y * Math.cos(a)], loose: true };
    }
    return { k, step, deg, pull, nock, twang, aim: AIMS[k], fist: AIMS[k].fist[step] };
  }
  // Где на экране кулак с луком.
  function hand() { const [x, y] = pose().fist; return [h.x + (x - 48) * h.side, h.y + y - FEET]; }

  let quiver = null;
  function back(g, q, dx = 0, dy = 0) { g.drawImage(Weapon.turn(quiver, QUIVER, q[2]), q[0] + dx - 40 - FW / 2, q[1] + dy - 40 - FEET); }

  function draw(g, img) {
    const X = -FW / 2, Y = -FEET;
    g.save(); g.translate(Math.round(h.x), Math.round(h.y));
    if (h.side < 0) g.scale(-1, 1);
    if (h.shot) {
      const p = pose(), q = BACKS[p.k], kick = p.step === 2 && h.shot.t < .05 ? -1 : 0; // отдача
      const bow = () => Bow.drawBow(g, X + p.fist[0], Y + p.fist[1], p);
      if (p.aim.back) bow();
      if (!q[3]) back(g, q, kick);
      if (p.loose) {
        const P = parts[h.outfit];
        g.drawImage(P.body, p.step * FW, 0, FW, FH, X + kick, Y, FW, FH);
        g.drawImage(Weapon.turn(P.arms[p.step], ARMS, p.deg), X + CHIN[0] - 40 + kick, Y + CHIN[1] - 40);
      } else g.drawImage(img['aim-' + h.outfit], (p.k * 3 + p.step) * FW, 0, FW, FH, X + kick, Y, FW, FH);
      if (q[3]) back(g, q, kick);
      if (!p.aim.back) bow();
    } else {
      const run = h.walking && h.run, n = Math.floor(h.gait * 8) % 8, f = h.walking ? (run ? RUN : WALK) + n : Math.floor(h.t * 4) % IDLE;
      back(g, SIDE, run ? HIPS[n][0] - BELT[0] - 2 : 0, run ? HIPS[n][1] - BELT[1] : 0);
      for (const sheet of [img[h.outfit], img[h.weapon]]) g.drawImage(sheet, f * FW, 0, FW, FH, X, Y, FW, FH);
    }
    g.restore();
  }

  return Object.assign(h, { place, shift, stand, hand, pose, update, wear, draw, skin(q) { quiver = q; },
    // Лист частей: первые три кадра — тело, следующие три режем на отдельные картинки рук.
    split(id, sheet) {
      parts[id] = { body: sheet, arms: [3, 4, 5].map(n => { const c = document.createElement('canvas'); c.width = FW; c.height = FH; c.getContext('2d').drawImage(sheet, -n * FW, 0); return c; }) };
    } });
})();
