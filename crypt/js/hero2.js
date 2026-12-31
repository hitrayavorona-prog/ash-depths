// Пробный слоёный герой (включается адресом ?layers). Ядро боя не меняется: подменяется только рисунок героя и точка вылета стрелы.
// Тело — рисованный лист без рук (покой, ходьба, боевая стойка), смотрит вправо; влево — зеркало. Руки, лук, тетива, стрела и колчан — отдельные слои,
// игра строит их по углу прицела (любой, 360°). Лук всегда в левой руке: при зеркале тела меняется только порядок слоёв.
'use strict';

(() => {
  if (!/[?&]layers/.test(location.search)) return;
  const FW = 64, FEET = 62, CX = 32, IDLE = 4, WALK = 8, STANCE = 12, FRONT = 13, BACK = 14, WAIST = 35, TURN = .72; // TURN — при каком наклоне выстрела к вертикали тело встаёт лицом или спиной
  // Сменные части: лук и колчан рисуются по числам; тело — один лист (покой, ходьба, боевая стойка), руки — свои рисунки.
  const BOWS = [{ name: 'Короткий', half: 16, curl: 3, bend: 4, draw: 14, wood: ['#a8703f', '#6e4426'], tip: '#3a2416' },
    { name: 'Длинный костяной', half: 21, curl: 1, bend: 5, draw: 14, wood: ['#e6dfcc', '#a9a08b'], tip: '#6b5a48' }];
  const QUIVERS = [{ name: 'Кожаный', len: 13, w: 4, body: ['#8a5a36', '#5d3a22'], band: '#c9a45a', fl: '#e9e4d6', n: 3 },
    { name: 'Чёрный с красным', len: 15, w: 5, body: ['#3d3f4a', '#26272f'], band: '#9aa0ad', fl: '#c8402f', n: 4 }];
  const pick = { bow: 0, quiver: 0, cant: 0 };
  const INK = '#17121a', STR = '#e8e4da', SHAFT = '#c9b089', HEAD = '#dfe3e6';
  const body = new Image(); body.src = 'assets/hero/layers/body.png';
  // Рисованные руки: плечо в рукаве доспеха и предплечье в светлой обмотке с кистью. Нарисованы вниз, ось — верхняя середина.
  const COL = { K: INK, L: '#4a403c', D: '#2e2726', S: '#6b5a48', W: '#dccdb0', w: '#a8967a', H: '#d9a27f', h: '#a9745a' };
  const UPPER = ['.KKK.', 'KLLDK', 'KLDDK', 'KLDDK', 'KSSSK', 'KLDDK', 'KLDDK', 'KDDDK', '.KKK.'];
  const FORE = ['.KKK.', 'KWWwK', 'KwwwK', 'KWWwK', 'KwwwK', 'KWWwK', 'KwwwK', 'KWWwK', 'KHHhK', 'KHHhK', '.KKK.'];
  const art = rows => { const c = document.createElement('canvas'); c.width = 5; c.height = rows.length; const q = c.getContext('2d'); rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') { q.fillStyle = COL[ch]; q.fillRect(x, y, 1, 1); } })); return c; };
  const PART = { u: art(UPPER), f: art(FORE) }, turned = {};
  // Часть руки, повёрнутая по кости (шаг 10°), без сглаживания: пиксели остаются пикселями.
  function limb(g, k, at, to) { const a = Math.round((Math.atan2(to[1] - at[1], to[0] - at[0]) * 180 / Math.PI - 90) / 10) * 10, key = k + a;
    if (!turned[key]) { const c = document.createElement('canvas'); c.width = c.height = 28; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.translate(14, 14); q.rotate(a * Math.PI / 180); q.drawImage(PART[k], -2.5, -1.5); turned[key] = c; }
    g.drawImage(turned[key], Math.round(at[0]) - 14, Math.round(at[1]) - 14); }

  const px = (g, x, y, c, s = 1) => { g.fillStyle = c; g.fillRect(Math.round(x - (s - 1) / 2), Math.round(y - (s - 1) / 2), s, s); };
  function line(g, a, b, c, s = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))); for (let i = 0; i <= n; i++) px(g, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c, s); }
  // Рука из двух костей: локоть находится по длинам, bend — в какую сторону он смотрит.
  function arm(g, sh, hand, bend, fore) { // fore — только предплечье с кистью
    const U = 7, F = 8, dx = hand[0] - sh[0], dy = hand[1] - sh[1], L = Math.hypot(dx, dy) || 1, d = Math.min(U + F - .5, Math.max(3, L)), a = (U * U - F * F + d * d) / (2 * d), hgt = Math.sqrt(Math.max(0, U * U - a * a)) * bend;
    const ux = dx / L, uy = dy / L, el = [sh[0] + ux * a - uy * hgt, sh[1] + uy * a + ux * hgt], h2 = [sh[0] + ux * d, sh[1] + uy * d];
    if (!fore) limb(g, 'u', sh, el); limb(g, 'f', el, h2); return h2;
  }
  // Лук: рукоять в G, стрела вдоль u. pull 0…1 гнёт плечи; тетива идёт от концов к хвосту стрелы nock (или прямо, с дрожью).
  function bow(g, G, u0, B, pull, nock, shake, flat, axis, deep = 1) {
    const u = [u0[0] * deep, u0[1] * deep], n = axis || [-u0[1], u0[0]], half = B.half * flat, back = 2 + B.bend * pull, pts = s => Array.from({ length: 9 }, (_, i) => { const t = i / 8, curl = t > .8 ? (t - .8) * 5 * B.curl : 0; return [G[0] + n[0] * s * half * t - u[0] * (back * t * t - curl), G[1] + n[1] * s * half * t - u[1] * (back * t * t - curl)]; });
    const up = pts(-1), dn = pts(1), tipA = up[8], tipB = dn[8], mid = nock || [(tipA[0] + tipB[0]) / 2 + (axis ? u0[0] : n[0]) * shake, (tipA[1] + tipB[1]) / 2 + (axis ? u0[1] : n[1]) * shake];
    line(g, tipA, mid, STR); line(g, mid, tipB, STR);
    for (const L of [up, dn]) { for (let i = 0; i < 8; i++) line(g, L[i], L[i + 1], INK, i < 5 ? 4 : 3); }
    for (const L of [up, dn]) { for (let i = 0; i < 8; i++) line(g, L[i], L[i + 1], i < 5 ? B.wood[1] : B.wood[0], i < 5 ? 2 : 1); line(g, L[0], L[4], B.wood[0], 1); px(g, L[8][0], L[8][1], B.tip, 2); }
    return mid;
  }
  function arrow(g, nock, u, len = 20) {
    const tip = [nock[0] + u[0] * len, nock[1] + u[1] * len], n = [-u[1], u[0]];
    line(g, nock, tip, SHAFT); px(g, tip[0], tip[1], HEAD, 2); px(g, tip[0] + u[0], tip[1] + u[1], '#fff');
    for (const k of [1, 2.5]) for (const s of [-1, 1]) px(g, nock[0] + u[0] * k + n[0] * s, nock[1] + u[1] * k + n[1] * s, QUIVERS[pick.quiver].fl);
  }
  // Колчан за правым плечом: верх с оперением торчит над плечом. f — куда смотрит тело.
  function quiver(g, at, f, Q) {
    const d = [-f * .34, -.94], n = [-d[1], d[0]], base = [at[0] - d[0] * Q.len * .6, at[1] - d[1] * Q.len * .6], top = [at[0] + d[0] * Q.len * .4, at[1] + d[1] * Q.len * .4];
    line(g, base, top, INK, Q.w + 2); line(g, base, top, Q.body[1], Q.w); line(g, [base[0] + n[0], base[1] + n[1]], [top[0] + n[0], top[1] + n[1]], Q.body[0], Math.max(1, Q.w - 2));
    line(g, [top[0] - n[0] * Q.w / 2, top[1] - n[1] * Q.w / 2], [top[0] + n[0] * Q.w / 2, top[1] + n[1] * Q.w / 2], Q.band, 1);
    for (let i = 0; i < Q.n; i++) { const o = (i - (Q.n - 1) / 2) * 2, b = [top[0] + n[0] * o, top[1] + n[1] * o], e = [b[0] + d[0] * (5 + (i % 2)), b[1] + d[1] * (5 + (i % 2))];
      line(g, b, e, INK, 3); line(g, b, e, SHAFT, 1); line(g, [b[0] + d[0] * 2, b[1] + d[1] * 2], e, Q.fl, 2); }
  }

  let raise = 0, ang = 0, last = performance.now();
  // Точка натяжения — у щеки; через неё проходит линия выстрела. При стрельбе вверх и вниз руки выносят лук вперёд от лица,
  // чтобы он не прятался за капюшоном и телом.
  const anchor = (f, uy) => [Hero.x + f * (4 + 8 * uy * uy), Hero.y - 38 + 2 * Math.max(0, uy)];
  const REACH = 14;
  function draw(g) {
    const h = Hero, s = h.shot, f = h.side < 0 ? -1 : 1, B = BOWS[pick.bow], now = performance.now(), dt = Math.min(.05, (now - last) / 1000);
    if (g.globalAlpha === 1) { last = now; raise += ((s ? 1 : 0) - raise) * (1 - Math.exp(-dt / (s ? .035 : .07))); }
    const X = Math.round(h.x), Y = Math.round(h.y), aiming = !!s && raise > .5;
    let u = [f, 0], pull = 0, nocked = 0, shake = 0, kick = 0, loosed = false;
    if (s) { const p = h.pose(); u = [s.vx ?? s.x, s.vy ?? s.y]; pull = p.pull; nocked = p.nock; shake = p.twang ? Math.sign(Math.sin(p.twang * 40)) * 2 * p.twang : 0; kick = p.kick; loosed = s.loosed; ang = Math.atan2(u[1], u[0]); }
    else u = [Math.cos(ang), Math.sin(ang)];
    if (aiming && Math.abs(u[1]) > TURN) return facing(g, u, u[1] > 0, { B, X, Y, pull, nocked, shake, kick, loosed });
    // Кадр тела: покой, ходьба или боевая стойка. В стойке корпус выше пояса отклоняется назад вместе с натяжением и подаётся вперёд на спуске.
    const step = Math.floor(h.gait * WALK) % WALK, n = aiming ? STANCE : h.walking ? IDLE + step : Math.floor(h.t * 4) % IDLE, bob = !aiming && h.walking ? [0, 1, 1, 0, 0, 1, 1, 0][step] : 0;
    const lean = aiming ? (loosed ? 1 : -Math.round(pull * 2)) : 0, low = aiming ? 2 : 0; // стойка ниже: плечи опускаются
    const near = [X + f * (2 + lean), Y - 33 + bob + low], far = [X + f * (5 + lean), Y - 34 + bob + low], shL = f > 0 ? far : near, shR = f > 0 ? near : far; // левая рука дальняя, когда тело смотрит вправо
    const N0 = anchor(f, u[1]); N0[0] += f * lean; N0[1] += low;
    // Лук в опущенной руке: кисть у бедра, лук стоит наклонно вперёд.
    const sw = h.walking ? Math.sin(h.gait * Math.PI * 2) * 3 : 0, down = [shL[0] + f * (4 + sw), shL[1] + 13], lowU = [f * .87, .5];
    const G1 = [N0[0] + u[0] * (REACH + kick), N0[1] + u[1] * (REACH + kick)], G = [down[0] + (G1[0] - down[0]) * raise, down[1] + (G1[1] - down[1]) * raise];
    let bu = [lowU[0] + (u[0] - lowU[0]) * raise, lowU[1] + (u[1] - lowU[1]) * raise]; const bl = Math.hypot(bu[0], bu[1]) || 1; bu = [bu[0] / bl, bu[1] / bl];
    const nock = aiming && !loosed && (pull > 0 || nocked) ? [G1[0] - u[0] * (4 + pull * (REACH - 4)), G1[1] - u[1] * (4 + pull * (REACH - 4))] : null;
    const handR = nock || (aiming ? [N0[0] + u[0] * 2, N0[1] + u[1] * 2] : [shR[0] - f * (1 + sw), shR[1] + 14]);
    const away = aiming && u[1] < -.45, toUs = aiming && u[1] > .45, alpha = g.globalAlpha, keep = fn => { g.globalAlpha = alpha; fn(); g.globalAlpha = alpha; };
    const weapon = () => { const m = bow(g, G, bu, B, aiming ? pull : 0, nock, aiming ? shake : 0, 1); if (nock && nocked) { g.globalAlpha = alpha * Math.min(1, nocked * 2); arrow(g, m, u); } };
    const left = () => arm(g, shL, G, f > 0 ? 1 : -1), right = () => arm(g, shR, handR, aiming ? (u[1] < -.3 ? 1 : -1) * f * (u[0] * f < -.2 ? -1 : 1) : f * -.6);
    const torso = () => { if (!body.complete) return; g.save(); g.translate(X, Y); if (f < 0) g.scale(-1, 1);
      if (!lean) g.drawImage(body, n * FW, 0, FW, FW, -CX, -FEET, FW, FW);
      else { g.drawImage(body, n * FW, WAIST, FW, FW - WAIST, -CX, -FEET + WAIST, FW, FW - WAIST); g.drawImage(body, n * FW, 0, FW, WAIST, -CX + lean, -FEET, FW, WAIST); }
      g.restore(); };
    const pack = () => quiver(g, [X - f * (5 - lean), Y - 37 + bob + low], f, QUIVERS[pick.quiver]);
    // Порядок слоёв: дальняя рука → колчан → тело → оружие → ближняя рука. Лук вынесен вперёд от тела, поэтому всегда поверх него;
    // от нас — руки под луком, на нас — поверх тела.
    if (f > 0) { keep(left); pack(); torso(); keep(weapon); if (toUs || away) keep(left); keep(right); }
    else { keep(right); pack(); torso(); if (toUs || away) keep(right); keep(weapon); keep(left); }
  }
  // Стрельба вниз и вверх: тело стоит лицом или спиной к нам, а лук — трёхмерная модель с пиксельной отрисовкой.
  // Пространство: x — вправо, y — к камере (на экране вниз), z — вверх; начало — стопы героя. Камера игры: пол виден под углом (KY), высота без сжатия.
  // Лук поворачивается по трём осям: вокруг вертикали — по выстрелу, вокруг поперечной оси — возвышение, вокруг линии выстрела — наклон (pick.cant).
  // Модель отдаёт две точки крепления кистей: рукоять и середину тетивы. Что дальше от камеры, чем тело, рисуется под ним.
  const KY = .75, CANTS = [40, 25, 55, 0].map(d => ({ name: d + '°', a: d * Math.PI / 180 })), BRACE = 4, RCH = 15;
  const P3 = (X, Y, p) => [X + p[0], Y + p[1] * KY - p[2]], add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k, p[2] + v[2] * k];
  // Выстрел на экране идёт по u; в пространстве это направление по полу, чья проекция совпадает с u. deep — во сколько раз оно короче на экране.
  const aim3 = (vx, vy) => { const L = Math.hypot(vx, vy / KY); return { f: [vx / L, vy / KY / L, 0], deep: 1 / L }; };
  const A3 = front => front ? [-1, 0, 44] : [10, 0, 47]; // точка у щеки
  // Стрела в руках на полном натяжении: хвост в точке у щеки.
  const held = (vx, vy) => { const N = P3(Hero.x, Hero.y, A3(vy > 0)), L = 20 * aim3(vx, vy).deep; return [N, [N[0] + vx * L, N[1] + vy * L]]; };
  // Модель лука. rise — возвышение (рад). Возвращает точки в пространстве: плечи (9 точек каждое), рукоять, середину тетивы.
  function bow3(A, f, rise, cant, B, pull, kick, shake) {
    const fr = [f[0] * Math.cos(rise), f[1] * Math.cos(rise), Math.sin(rise)], r = [-f[1], f[0], 0], up = [-f[0] * Math.sin(rise), -f[1] * Math.sin(rise), Math.cos(rise)];
    const ax = [up[0] * Math.cos(cant) + r[0] * Math.sin(cant), up[1] * Math.cos(cant) + r[1] * Math.sin(cant), up[2] * Math.cos(cant) + r[2] * Math.sin(cant)];
    const grip = add(A, fr, RCH + kick), back = 2 + B.bend * pull, limb = s => Array.from({ length: 9 }, (_, i) => { const t = i / 8, curl = t > .8 ? (t - .8) * 5 * B.curl : 0; return add(add(grip, ax, s * B.half * t), fr, -(back * t * t - curl)); });
    const top = limb(1), bot = limb(-1), mid = add(add(top[8], bot[8], 1).map(v => v / 2), fr, shake), nock = add(grip, fr, -(BRACE + pull * (RCH - BRACE)));
    return { fr, top, bot, grip, nock, rest: mid };
  }
  function facing(g, u, front, q) {
    const { B, X, Y } = q, s = front ? 1 : -1, { f, deep } = aim3(u[0], u[1]), M = bow3(A3(front), f, 0, CANTS[pick.cant || 0].a, B, q.pull, q.kick, q.shake), S = p => P3(X, Y, p);
    const drawn = !q.loosed && (q.pull > 0 || q.nocked), N0 = S(A3(front)), G = S(M.grip), nock = drawn ? S(M.nock) : null, handR = nock || [N0[0] + u[0] * 3, N0[1] + u[1] * 3];
    const shL = [X + s * 11, Y - 39], shR = [X - s * 11, Y - 39], alpha = g.globalAlpha, keep = fn => { g.globalAlpha = alpha; fn(); g.globalAlpha = alpha; };
    // Отрезки модели с глубиной: far — дальше тела (y < 0). Видна спинка лука (светлее), когда он обращён к камере, иначе живот (темнее).
    const seen = M.fr[1] > 0 ? B.wood : [B.wood[1], B.tip], seg = [];
    for (const L of [M.top, M.bot]) for (let i = 0; i < 8; i++) seg.push({ a: L[i], b: L[i + 1], w: i < 5 ? 2 : 1, c: i < 1 ? B.tip : seen[1], hi: i < 5 && i > 0 ? seen[0] : null, tip: i === 7 });
    const sm = drawn ? M.nock : M.rest; for (const L of [M.top, M.bot]) seg.push({ a: L[8], b: sm, w: 1, c: STR, str: 1 });
    const part = far => { const list = seg.filter(e => ((e.a[1] + e.b[1]) / 2 < -.5) === far).sort((a, b) => a.a[1] + a.b[1] - b.a[1] - b.b[1]);
      for (const e of list) if (!e.str) line(g, S(e.a), S(e.b), INK, e.w + 2);
      for (const e of list) { const a = S(e.a), b = S(e.b); line(g, a, b, e.c, e.w); if (e.hi) line(g, [a[0], a[1] - 1], [b[0], b[1] - 1], e.hi, 1); if (e.tip) px(g, b[0], b[1], B.tip, 2); } };
    const fist = () => { const x = Math.round(G[0]), y = Math.round(G[1]); g.fillStyle = INK; g.fillRect(x - 2, y - 2, 4, 5); g.fillStyle = COL.H; g.fillRect(x - 1, y - 1, 2, 3); g.fillStyle = COL.h; g.fillRect(x, y + 1, 1, 1); };
    const shaft = () => { if (drawn && q.nocked) { g.globalAlpha = alpha * Math.min(1, q.nocked * 2); arrow(g, nock, u, 20 * deep); g.globalAlpha = alpha; } };
    const left = () => arm(g, shL, G, front ? -1 : 1), right = fore => arm(g, shR, handR, front ? -1 : 1, fore);
    const torso = () => { if (body.complete) g.drawImage(body, (front ? FRONT : BACK) * FW, 0, FW, FW, X - CX, Y - FEET, FW, FW); };
    const farHand = M.grip[1] < -.5; // рука с луком дальше тела — тогда она, лук и стрела под телом
    if (front) quiver(g, [X - 8, Y - 41], 1, QUIVERS[pick.quiver]);
    if (farHand) { keep(left); keep(() => part(true)); keep(shaft); keep(fist); } else keep(() => part(true));
    torso(); if (!front) quiver(g, [X - 3, Y - 36], 1, QUIVERS[pick.quiver]);
    keep(right); if (!farHand) keep(left); keep(() => part(false)); if (!farHand) { keep(shaft); keep(fist); } if (front) keep(() => right(1)); // кисть с тетивой — поверх тетивы
  }
  // Откуда вылетает стрела: середина стрелы, лежащей на натянутой тетиве, на линии выстрела через точку у щеки.
  function muzzle(vx, vy) { if (Math.abs(vy) > TURN) { const [a, b] = held(vx, vy); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } const N0 = anchor(Hero.side < 0 ? -1 : 1, vy); return [N0[0] + vx * 10, N0[1] + vy * 10 + 2]; }

  addEventListener('load', () => {
    const wait = setInterval(() => { if (!window.CRYPT) return; clearInterval(wait);
      Hero.draw = draw; Hero.muzzle = muzzle; Hero.layers = { pick, BOWS, QUIVERS, CANTS, held };
      const bar = document.createElement('div'); bar.style.cssText = 'position:fixed;left:8px;top:8px;display:flex;flex-direction:column;gap:6px;z-index:9;font:12px sans-serif';
      for (const [k, list, title] of [['bow', BOWS, 'Лук'], ['quiver', QUIVERS, 'Колчан'], ['cant', CANTS, 'Наклон лука']]) {
        const b = document.createElement('button'); b.style.cssText = 'padding:7px 9px;border-radius:8px;border:1px solid #555;background:rgba(20,22,30,.8);color:#e6dfcc;text-align:left';
        const show = () => { b.textContent = `${title}: ${list[pick[k]].name}`; }; b.onclick = e => { e.stopPropagation(); pick[k] = (pick[k] + 1) % list.length; show(); }; b.onpointerdown = e => e.stopPropagation(); show(); bar.appendChild(b); }
      document.body.appendChild(bar); }, 50);
  });
})();
