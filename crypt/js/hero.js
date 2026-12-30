// Герой-лучник: движение, кадры, прицел, смена одежды. Нарисован в три четверти: лицом к нам (front) и спиной (back), оба раза вправо;
// влево — тот же рисунок зеркально. Строго в профиль, строго лицом и строго спиной героя нет.
'use strict';

const Hero = (() => {
  // Лист героя: одна строка кадров 96×96 — 4 покоя, 8 бега, 8 шага. Руки пустые: лук рисуется отдельно.
  const FW = 96, FH = 96, FEET = 78, IDLE = 4, RUN = 4, WALK = 12, SPEED = 118;
  const STRIDE = { run: 68, walk: 46 }; // путь за полный цикл (два шага): кадр зависит от пути, а не от времени, и ноги не скользят
  const h = { x: 0, y: 0, walking: false, t: 0, outfit: START_OUTFIT, weapon: START_WEAPON, owned: new Set([START_OUTFIT, START_WEAPON]), change: null,
    face: [1, 0], side: 1, vx: 0, vy: 0, gait: 0, run: false, foot: 0, shot: null, wait: 0, look: 'a', view: 'front' };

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
    if (go) {
      h.face = [mx / len, my / len]; if (Math.abs(mx / len) > .2) h.side = Math.sign(mx);
      if (my / len < -.3) h.view = 'back'; else if (my / len > -.08) h.view = 'front'; // вверх идёт спиной к нам, вбок и вниз — лицом
    }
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

  // Рисунки. Вариант героя: «а» — прежние пропорции, «б» — плотнее и с луком крупнее (нарисован только в тканевой одежде).
  // art[ключ][вид] = { body — покой, бег и шаг; held — лук в опущенной руке, кадр в кадр; torso — три кадра тела без рук; arms — три картинки рук }.
  const art = {};
  const key = () => h.look === 'b' && h.outfit === 'cloth' && art.b ? 'b' : h.outfit;
  const view = () => SKINS[key()][h.view] ? h.view : 'front'; // вид со спины нарисован не у всех
  const bow = () => { const w = WEAPONS[h.weapon], k = SKINS[key()].bow || 1; return k === 1 ? w : (w[k] = w[k] || { ...w, scale: w.scale * k }); };

  // Куда повернуться для выстрела. Сторона и вид держатся, пока прицел не уйдёт заметно в другую сторону:
  // после выстрела герой не разворачивается, смотрит туда же.
  function turn(x, y) {
    if (Math.abs(x) > .12) h.side = Math.sign(x);
    const deg = Math.atan2(y, Math.abs(x)) * 180 / Math.PI;
    if (deg < -12) h.view = 'back'; else if (deg > 12) h.view = 'front';
  }

  // Прицел: тело — кадр (поднял лук, натянул, отпустил), руки — отдельная картинка, она поворачивается вокруг подбородка.
  // Стрела всегда лежит точно по выстрелу. Лук круче STEEP градусов поворачивается за ней не до конца (SLOW) и в ракурсе
  // сжимается (FLAT) — как лук, который держат с наклоном. Руки проходят только часть поворота лука (ARMS): при выстреле вверх
  // лук остаётся у плеча, а не над головой, вниз — у груди, а не у колен.
  const STEEP = 40, SLOW = .4, FLAT = .3, ARMS = { front: .7, back: .5 };
  // Колчан за спиной (вариант «а»): точка, угол; последняя единица — поверх тела (герой спиной к нам).
  const QUIVER = { at: [13, 25], scale: .44 }, PACK = { front: [38, 43, -24], back: [42, 45, -28, 1] }, AIMPACK = { front: [37, 44, -24], back: [40, 47, -34, 1] };
  const HIPS = [[51, 54], [53, 54], [51, 57], [53, 59], [52, 52], [51, 54], [51, 56], [49, 58]], BELT = [48, 53]; // пояс в кадрах бега и стоя: на столько качается корпус

  // Что сейчас делают руки: кадр, угол стрелы (real), лука (deg) и рук (arms), сжатие в ракурсе, натяжение 0…1, насколько вложена стрела, дрожь тетивы.
  function pose() {
    const s = h.shot, b = WEAPONS[h.weapon].shot, V = SKINS[key()][view()];
    const real = Math.atan2(s.y, Math.abs(s.x)) * 180 / Math.PI, m = Math.abs(real), sq = 1 - FLAT * Math.sin(real * Math.PI / 180) ** 2;
    const deg = Math.round(Math.sign(real) * (m <= STEEP ? m : STEEP + (m - STEEP) * SLOW) / 5) * 5, arms = Math.round((deg - V.nat) * (V.arms ?? ARMS[view()]) / 5) * 5;
    let step = 0, pull = 0, nock = 0, twang = 0;
    if (!s.loosed) {
      if (s.t < b.raise) nock = s.t / b.raise;
      else { const q = Math.min(1, (s.t - b.raise) / b.draw); step = 1; nock = 1; pull = .4 + .6 * (1 - (1 - q) ** 3); }
    } else if (s.t < b.snap + .09) { step = 2; twang = 1 - s.t / (b.snap + .09); }
    // Кулак едет по кругу вместе с руками.
    const a = arms * Math.PI / 180, x = (V.fist[step][0] - V.chin[0]) * sq, y = V.fist[step][1] - V.chin[1];
    return { step, real, deg, arms, sq, pull, nock, twang, reach: V.reach, chin: V.chin, behind: view() === 'back',
      fist: [V.chin[0] + x * Math.cos(a) - y * Math.sin(a), V.chin[1] + x * Math.sin(a) + y * Math.cos(a)] };
  }
  // Где на экране кулак с луком.
  function hand() { const [x, y] = pose().fist; return [h.x + (x - 48) * h.side, h.y + y - FEET]; }

  let quiver = null;
  function pack(g, q, dx = 0, dy = 0) { if (SKINS[key()].quiver !== 0) g.drawImage(Weapon.turn(quiver, QUIVER, q[2]), q[0] + dx - 40 - FW / 2, q[1] + dy - 40 - FEET); }

  function draw(g) {
    const X = -FW / 2, Y = -FEET, A = art[key()][view()];
    g.save(); g.translate(Math.round(h.x), Math.round(h.y));
    if (h.side < 0) g.scale(-1, 1);
    if (h.shot) {
      const p = pose(), q = AIMPACK[view()], kick = p.step === 2 && h.shot.t < .05 ? -1 : 0; // отдача
      const weapon = () => Bow.drawBow(g, X + p.fist[0], Y + p.fist[1], p);
      if (p.behind) weapon(); // спиной к нам: лук по ту сторону тела
      if (!q[3]) pack(g, q, kick);
      g.drawImage(A.torso, p.step * FW, 0, FW, FH, X + kick, Y, FW, FH);
      if (q[3]) pack(g, q, kick);
      g.drawImage(Weapon.turn(A.arms[p.step], { at: p.chin, scale: 1 }, p.arms, 0, p.sq), X + p.chin[0] - 40 + kick, Y + p.chin[1] - 40);
      if (!p.behind) weapon();
    } else {
      const run = h.walking && h.run, n = Math.floor(h.gait * 8) % 8, f = h.walking ? (run ? RUN : WALK) + n : Math.floor(h.t * 4) % IDLE;
      const q = PACK[view()], sway = run && !q[3];
      if (!q[3]) pack(g, q, sway ? HIPS[n][0] - BELT[0] - 2 : 0, sway ? HIPS[n][1] - BELT[1] : 0);
      const held = () => g.drawImage(A.held[h.weapon], f * FW, 0, FW, FH, X, Y, FW, FH);
      if (q[3]) held(); // спиной к нам: лук в опущенной руке — по ту сторону тела, видны только рога
      g.drawImage(A.body, f * FW, 0, FW, FH, X, Y, FW, FH);
      if (q[3]) pack(g, q, 0, run ? [0, 1, 2, 1, 0, 1, 2, 1][n] - 3 : 0); else held();
    }
    g.restore();
  }

  return Object.assign(h, { place, shift, stand, hand, pose, turn, bow, update, wear, draw, skin(q) { quiver = q; },
    // Листы одного вида: body — покой, бег и шаг; parts — три кадра тела без рук и три кадра рук; held — лук в опущенной руке.
    dress(id, v, body, parts, held) {
      (art[id] = art[id] || {})[v] = { body, held, torso: parts,
        arms: [3, 4, 5].map(n => { const c = document.createElement('canvas'); c.width = FW; c.height = FH; c.getContext('2d').drawImage(parts, -n * FW, 0); return c; }) };
    } });
})();
