// Герой-лучник: движение, кадры, прицел, смена одежды. Всё нарисовано для правой стороны; влево — тот же рисунок зеркально.
// Ходит и стоит в три четверти: лицом к нам (front) или спиной (back). Целится по опорным позам — своя на каждую сторону выстрела.
'use strict';

const Hero = (() => {
  // Лист героя: одна строка кадров 96×96 — 4 покоя, 8 бега, 8 шага. Руки пустые: лук рисуется отдельно.
  const FW = 96, FH = 96, FEET = 78, IDLE = 4, RUN = 4, WALK = 12, SPEED = 118;
  const STRIDE = { run: 68, walk: 46 }; // путь за полный цикл (два шага): кадр зависит от пути, а не от времени, и ноги не скользят
  const h = { x: 0, y: 0, walking: false, t: 0, outfit: START_OUTFIT, weapon: START_WEAPON, owned: new Set([START_OUTFIT, START_WEAPON]), change: null,
    face: [1, 0], side: 1, vx: 0, vy: 0, gait: 0, run: false, foot: 0, shot: null, wait: 0, view: 'front', aim: 0, look: START_LOOK };

  function place(s) { h.x = s.x; h.y = s.y; h.shot = null; h.wait = 0; seen.on = false; stand(); }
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

  // Рисунки: art[комплект] = { front, back: { body — покой, бег и шаг; held — лук в опущенной руке, кадр в кадр },
  //   aims: по опорной позе { torso — четыре кадра тела, arms — четыре картинки рук, если руки лежат отдельно } }.
  // look: 'v' — проверочный лучник (плотный герой, позы по 3D-манекену); нарисован только в ткани.
  const art = {}, key = () => h.look === 'v' && h.outfit === 'cloth' && SKINS.v ? 'v' : h.outfit, skin = () => SKINS[key()];
  h.diag = false; // показывать точки крепления лука и линии выстрела
  const view = () => skin()[h.view] ? h.view : 'front'; // вид со спины нарисован не у всех
  const half = () => { const r = ARROWS[WEAPONS[h.weapon].arrow]; return r.at[0] * r.scale; }; // половина стрелы

  // Прицел. Тело — кадры опорной позы: поднял лук, тянет, натянул, отпустил. У лучника в ткани поз шестнадцать, по кругу через 22,5°:
  // корпус, плечи и голова в каждой повёрнуты к цели, лук всегда в левой руке — зеркалом позы не получаются.
  // Лук и стрелу ставит игра точно по линии выстрела. Лук держат стоймя: вбок он виден целиком, от нас и на нас — с ребра (lean).
  // У комплектов с пометкой mirror поза одна, «вбок»: руки лежат отдельной картинкой и доворачиваются, влево — зеркало.
  const FLAT = .3, KEEP = 4, mirrored = () => !!skin().mirror;
  const flipped = () => h.side < 0 && (!h.shot || mirrored()); // рисунок героя сейчас зеркальный
  const apart = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
  // Ближайшая поза; уже выбранная держится на KEEP градусов дольше, чтобы герой не дёргался на границе.
  function stance(real) {
    const A = skin().aims; let best = A[h.aim] ? h.aim : 0;
    A.forEach((p, i) => { if (apart(real, p.at) + KEEP < apart(real, A[best].at)) best = i; });
    return A[h.aim = best];
  }
  // На сколько рога лука довёрнуты к линии выстрела. До 40° от «вбок» лук стоит поперёк стрелы, дальше — всё ближе к ней.
  function lean(real) {
    const r = ((real % 360) + 540) % 360 - 180, left = Math.abs(r) > 90, m = left ? Math.sign(r) * 180 - r : r, k = Math.abs(m);
    const L = (k - (k <= 40 ? k : Math.max(skin().cant || 14, 40 * (90 - k) / 50))) * Math.sign(m); // cant — лук держат с наклоном: и с ребра он остаётся дугой
    return left ? -L : L;
  }
  // Где кулак с луком при выстреле под углом real, в кадре step.
  function grip(real, step) {
    const P = stance(real), sq = 1 - FLAT * Math.sin(real * Math.PI / 180) ** 2, F = P.fist[step], rig = skin().rig;
    if (rig) return { P, rig, sq: Weapon.space(real, rig).lam, lean: 0, turn: 0, fist: F }; // лук стоит в пространстве: считает Bow.drawRig
    if (!P.arms) return { P, sq, lean: lean(real), turn: 0, fist: F };
    const turn = Math.round((real - P.nat) / 5) * 5, a = (real - P.nat) * Math.PI / 180, x = (F[0] - P.chin[0]) * sq, y = F[1] - P.chin[1]; // кулак едет по кругу вместе с руками
    return { P, sq, lean: lean(real), turn, fist: [P.chin[0] + x * Math.cos(a) - y * Math.sin(a), P.chin[1] + x * Math.sin(a) + y * Math.cos(a)] };
  }
  const local = (vx, vy) => Math.atan2(vy, mirrored() ? vx * h.side : vx) * 180 / Math.PI; // угол выстрела в рисунке
  const world = ([x, y]) => [h.x + (x - FW / 2) * (flipped() ? -1 : 1), h.y + y - FEET];

  // Куда повернуться для выстрела. Сторона держится, пока прицел не уйдёт заметно в другую: строго вверх и вниз — с прежней.
  // После выстрела герой не разворачивается: остаётся лицом или спиной, как стоял в позе.
  function turn(x, y) {
    if (Math.abs(x) > .12) h.side = Math.sign(x);
    const P = stance(local(x, y)); if (skin()[P.view]) h.view = P.view;
  }
  // Середина стрелы на натянутой тетиве, если целиться по (vx, vy): отсюда стрела и вылетает.
  function muzzle(vx, vy) {
    const real = local(vx, vy), q = grip(real, 2), k = q.P.reach * q.sq - half(), [x, y] = world(q.fist);
    if (q.rig) { const w = WEAPONS[h.weapon], U = Weapon.space(real, q.rig).U, rho = (w.at[1] - w.rest[1]) * w.scale, d = q.rig.draw * q.sq - half(); // от опоры стрелы назад по линии выстрела
      return [x + U[0] * rho - vx * d, y + U[1] * rho - vy * d]; }
    return [x - vx * k, y - vy * k];
  }

  // Что сейчас делают руки и лук: кадр, угол выстрела, сжатие в ракурсе, натяжение 0…1, насколько вложена стрела, дрожь тетивы,
  // tilt и kick — лук после спуска качается вперёд и возвращается.
  function pose() {
    const s = h.shot, b = WEAPONS[h.weapon].shot, real = local(s.vx ?? s.x, s.vy ?? s.y);
    let step = s.again ? 3 : 0, pull = 0, nock = 0, twang = 0, tilt = 0, kick = 0;
    if (!s.loosed) {
      if (s.t < b.raise) nock = s.t / b.raise; // стрела ложится на тетиву
      else { const q = Math.min(1, (s.t - b.raise) / b.draw); step = q < .3 ? 1 : 2; nock = 1; pull = .35 + .65 * (1 - (1 - q) ** 3); }
    } else {
      step = 3; twang = Math.max(0, 1 - s.t / (b.snap + .09));
      tilt = 12 * Math.max(0, 1 - s.t / (b.snap + b.rest)) ** 2; kick = 2 * Math.max(0, 1 - s.t / (b.snap + .06));
    }
    return { step, real, pull, nock, twang, tilt, kick, ...grip(real, step) };
  }
  // Где на экране кулак с луком.
  const hand = () => world(pose().fist);

  // Колчан за спиной: точка, угол; последняя единица — поверх тела (герой спиной к нам).
  const QUIVER = { at: [13, 25], scale: .44 }, PACK = { front: [38, 43, -24], back: [42, 45, -28, 1] };
  const AIMPACK = [38, 42, -24]; // при прицеле, если у позы нет своего места (pack)
  const HIPS = [[51, 54], [53, 54], [51, 57], [53, 59], [52, 52], [51, 54], [51, 56], [49, 58]], BELT = [48, 53]; // пояс в кадрах бега и стоя: на столько качается корпус
  let quiver = null;
  function pack(g, q, dx = 0, dy = 0) { if (skin().quiver !== 0) g.drawImage(Weapon.turn(quiver, QUIVER, q[2]), q[0] + dx - 40 - FW / 2, q[1] + dy - 40 - FEET); }

  // Лук на экране не прыгает: от опущенной руки к прицелу, между кадрами, при смене цели и развороте он доезжает за несколько кадров.
  // Считаем в координатах комнаты, чтобы при развороте лук переходил на другую сторону, а не исчезал и появлялся.
  const seen = { on: false, x: 0, y: 0, deg: 0, out: 0 }, GLIDE = .028, LOWER = .045, OUT = .16, // к прицелу лук идёт быстрее, чем опускается
    flip = d => flipped() ? 180 - d : d;
  const frame = () => h.walking ? (h.run ? RUN : WALK) + Math.floor(h.gait * 8) % 8 : Math.floor(h.t * 4) % IDLE;
  function settle(dt) {
    let x, y, deg;
    if (h.shot) { const p = pose(); [x, y] = world(p.fist); deg = flip(p.real); seen.out = OUT; }
    else { const [fx, fy, a] = skin()[view()][frame()], r = a * Math.PI / 180; [x, y] = world([fx - Math.cos(r) * 4.5, fy - Math.sin(r) * 4.5]); deg = flip(a + 90); seen.out -= dt; }
    const k = !seen.on || !h.shot && seen.out <= 0 ? 1 : 1 - Math.exp(-dt / (h.shot ? GLIDE : LOWER)), d = ((deg - seen.deg) % 360 + 540) % 360 - 180;
    seen.on = true; seen.x += (x - seen.x) * k; seen.y += (y - seen.y) * k; seen.deg += d * k;
  }
  // Лук, каким он сейчас виден: кулак относительно ног героя (в рисунке, который при зеркале смотрит вправо) и поза для Bow.drawBow.
  function bow() {
    const f = flipped() ? -1 : 1, deg = flip(seen.deg), q = deg * Math.PI / 180;
    if (!h.shot) return { hx: (seen.x - h.x) * f, hy: seen.y - h.y, p: { real: deg, sq: 1, lean: 0, pull: 0, nock: 0, twang: 0, tilt: 0, grip: true, P: { reach: 0 } } };
    const p = pose();
    return { hx: (seen.x - h.x) * f + p.kick * Math.cos(q), hy: seen.y - h.y + p.kick * Math.sin(q), p: { ...p, real: deg, lean: lean(deg), grip: !p.P.behind } };
  }

  function draw(g) {
    const X = -FW / 2, Y = -FEET, A = art[key()], b = bow();
    g.save(); g.translate(Math.round(h.x), Math.round(h.y));
    if (flipped()) g.scale(-1, 1);
    if (h.shot) {
      const p = b.p, P = p.P, q = P.pack || AIMPACK, back = p.step === 3 && h.shot.loosed && h.shot.t < .05 ? -1 : 0; // отдача
      const weapon = () => p.rig ? Bow.drawRig(g, b.hx, b.hy, p, A.aims[P.id].depth[p.step]) : Bow.drawBow(g, b.hx, b.hy, p);
      if (P.behind) weapon(); // лук по ту сторону тела
      if (!q[3]) pack(g, q, back);
      g.drawImage(A.aims[P.id].torso, p.step * FW, 0, FW, FH, X + back, Y, FW, FH);
      if (q[3]) pack(g, q, back);
      if (P.arms) g.drawImage(Weapon.turn(A.aims[P.id].arms[p.step], { at: P.chin, scale: 1 }, p.turn, 0, p.sq), X + P.chin[0] - 40 + back, Y + P.chin[1] - 40);
      if (!P.behind) weapon();
    } else {
      const V = A[view()], run = h.walking && h.run, n = Math.floor(h.gait * 8) % 8, f = frame(), q = PACK[view()], sway = run && !q[3];
      // Лук в опущенной руке — готовый лист; пока рука опускается после выстрела, лук едет к ней отдельной картинкой.
      const held = () => seen.out > 0 ? Bow.drawBow(g, b.hx, b.hy, b.p) : g.drawImage(V.held[h.weapon], f * FW, 0, FW, FH, X, Y, FW, FH);
      if (q[3]) held(); else pack(g, q, sway ? HIPS[n][0] - BELT[0] - 2 : 0, sway ? HIPS[n][1] - BELT[1] : 0); // спиной к нам лук — по ту сторону тела
      g.drawImage(V.body, f * FW, 0, FW, FH, X, Y, FW, FH);
      if (q[3]) pack(g, q, 0, run ? [0, 1, 2, 1, 0, 1, 2, 1][n] - 3 : 0); else held();
    }
    g.restore();
  }

  // Глубина тела: у героя с разделом rig кадры 5–8 листа позы — карта глубины кадров 1–4 (красный канал: 128 — на оси тела, ближе к нам — больше).
  function depth(sheet) {
    const c = document.createElement('canvas'), q = c.getContext('2d', { willReadFrequently: true }); c.width = FW * 4; c.height = FH; q.drawImage(sheet, -4 * FW, 0);
    const d = q.getImageData(0, 0, FW * 4, FH).data;
    return [0, 1, 2, 3].map(n => { const a = new Uint8Array(FW * FH), z = new Float32Array(FW * FH);
      for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const o = (y * FW * 4 + n * FW + x) * 4; a[y * FW + x] = d[o + 3] > 127 ? 1 : 0; z[y * FW + x] = (d[o] - 128) / 4; }
      return { a, z }; });
  }

  return Object.assign(h, { place, shift, stand, hand, pose, turn, muzzle, settle, bow, flipped, update, wear, draw, skin(q) { quiver = q; },
    // Листы комплекта. bodies — тело лицом и спиной с луком в опущенной руке; aims — листы опорных поз: четыре кадра тела и четыре кадра рук.
    dress(id, bodies, aims) {
      art[id] = { ...bodies, aims: {} };
      for (const k in aims) art[id].aims[k] = { torso: aims[k], depth: SKINS[id].rig ? depth(aims[k]) : null,
        arms: [4, 5, 6, 7].map(n => { const c = document.createElement('canvas'); c.width = FW; c.height = FH; c.getContext('2d').drawImage(aims[k], -n * FW, 0); return c; }) };
    } });
})();
