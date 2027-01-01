// Герой «Тень»: бестелесная душа с парящим луком. Ядро боя не меняется:
// подменяется только рисунок героя и точка, откуда вылетает стрела.
// Душа — один лист (5 кадров парения, 9 кадров распада), смотрит вправо; влево — зеркало. Рук нет. Лук парит рядом, при выстреле встаёт
// на линию прицела за пределами силуэта и поворачивается на любой угол; тетиву тянет светящаяся точка. Душа светится сама.
'use strict';

(() => {
  if (/[?&]archer/.test(location.search)) return; // душа — главный герой; прежний лучник остаётся по адресу ?archer
  // Два облика на одной технологии стрельбы (переключаются кнопкой): душа и человек из основной игры. Облик — лист кадров и несколько чисел:
  // LIFT — просвет над полом, MID — высота груди над низом рисунка, RX/RY — орбита лука вокруг груди, REST — где лук парит в покое.
  // У человека кадры покоя и бега берутся из его листа так же, как в основной игре; он не парит, не светится и не оставляет следа.
  const LOOKS = { soul: { name: 'Душа', src: 'assets/hero/soul/shade.png', FW: 64, CX: 29, BOT: 57, FRAMES: 5, LIFT: 5, MID: 31, RX: 27, RY: 37, REST: [17, 2] },
    human: { name: 'Человек', src: 'assets/hero/v.png', FW: 96, CX: 47, BOT: 78, FRAMES: 4, LIFT: 0, MID: 30, RX: 25, RY: 42, REST: [19, 4], human: true, cast: 'assets/hero/soul/human-cast.png', HAND: [19, 34] } }; // cast — три кадра стойки при выстреле стоя (рука перед грудью, ладонь раскрывается), HAND — где в них ладонь
  for (const k in LOOKS) { const L = LOOKS[k]; L.img = new Image(); L.img.src = L.src; if (L.cast) { L.castImg = new Image(); L.castImg.src = L.cast; } }
  let FW, CX, BOT, FRAMES, LIFT, MID, RX, RY, REST, HUMAN, img, lookName, castImg, HAND;
  function use(k) { const L = LOOKS[k]; lookName = k; ({ FW, CX, BOT, FRAMES, LIFT, MID, RX, RY, REST, img, castImg, HAND } = L); HUMAN = !!L.human; }
  use(/[?&]human/.test(location.search) ? 'human' : 'soul');
  const DRAW = 13, BRACE = 4; // ход тетивы
  const BOW = { half: 15, curl: 3, arc: 5, bend: 6, // arc — прогиб без натяжения: дуга читается и в покое
    wood: ['#a8703f', '#6e4426'], tip: '#3a2416' };
  const INK = '#17121a', STR = '#e8e4da', SHAFT = '#c9b089', HEAD = '#dfe3e6', FLETCH = '#e9e4d6', SOUL = '215,228,245';
  const px = (g, x, y, c, s = 1) => { g.fillStyle = c; g.fillRect(Math.round(x - (s - 1) / 2), Math.round(y - (s - 1) / 2), s, s); };
  function line(g, a, b, c, s = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))); for (let i = 0; i <= n; i++) px(g, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c, s); }
  const glow = (g, x, y, r, a) => { const q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, `rgba(${SOUL},${a})`); q.addColorStop(1, `rgba(${SOUL},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  // Лук: рукоять в G, стрела вдоль u. pull 0…1 гнёт плечи; тетива идёт от концов к точке nock (или прямо, с дрожью).
  function bow(g, G, u, pull, nock, shake) {
    const n = [-u[1], u[0]], B = BOW, back = B.arc + B.bend * pull, pts = s => Array.from({ length: 9 }, (_, i) => { const t = i / 8, curl = t > .8 ? (t - .8) * 5 * B.curl : 0; return [G[0] + n[0] * s * B.half * t - u[0] * (back * t * t - curl), G[1] + n[1] * s * B.half * t - u[1] * (back * t * t - curl)]; });
    const up = pts(-1), dn = pts(1), mid = nock || [(up[8][0] + dn[8][0]) / 2 + u[0] * shake, (up[8][1] + dn[8][1]) / 2 + u[1] * shake];
    line(g, up[8], mid, STR); line(g, mid, dn[8], STR);
    for (const L of [up, dn]) for (let i = 0; i < 8; i++) line(g, L[i], L[i + 1], INK, i < 5 ? 4 : 3);
    for (const L of [up, dn]) { for (let i = 0; i < 8; i++) line(g, L[i], L[i + 1], i < 5 ? B.wood[1] : B.wood[0], i < 5 ? 2 : 1); line(g, L[0], L[4], B.wood[0], 1); px(g, L[8][0], L[8][1], B.tip, 2); }
    px(g, G[0], G[1], INK, 4); px(g, G[0], G[1], B.tip, 2);
  }
  // Новый лук: рекурсивная дуга с сужающимися плечами, светлая внутренняя и тёмная внешняя сторона, роговые наконечники, кожаная обмотка рукояти.
  // pull может быть отрицательным (после спуска плечи проскакивают вперёд); vib — дрожь тетивы.
  const W2 = ['#c08a52', '#8f5e34', '#5a371e'], HORN = '#ddd2b6', WRAP = '#3a2925', STITCH = '#a08a6c', STR2 = '#d6d0c2';
  function bow2(g, G, u, pull, nock, vib) {
    const n = [-u[1], u[0]], N = 12, half = 16 * (1 - .15 * pull), back = 4.5 + 9.5 * pull, sh = (p, k) => [p[0] + u[0] * k, p[1] + u[1] * k];
    const P = s => Array.from({ length: N + 1 }, (_, i) => { const t = i / N, c = t > .72 ? ((t - .72) / .28) ** 2 * 3.4 : 0, d = back * t * t - c; return [G[0] + n[0] * s * half * t - u[0] * d, G[1] + n[1] * s * half * t - u[1] * d]; });
    const up = P(-1), dn = P(1), c = [(up[N][0] + dn[N][0]) / 2, (up[N][1] + dn[N][1]) / 2], mid = nock || sh(c, vib), w = i => i < 5 ? 3 : i < 9 ? 2 : 1;
    if (!nock && Math.abs(vib) > .4) { const m2 = sh(c, -vib * .7); line(g, up[N], m2, 'rgba(214,208,194,.3)'); line(g, m2, dn[N], 'rgba(214,208,194,.3)'); } // размытие дрожащей тетивы
    line(g, up[N], mid, STR2); line(g, mid, dn[N], STR2);
    for (const L of [up, dn]) for (let i = 0; i < N; i++) line(g, L[i], L[i + 1], INK, w(i) + 2);
    for (const L of [up, dn]) { for (let i = 0; i < N; i++) line(g, L[i], L[i + 1], W2[1], w(i));
      for (let i = 0; i < 9; i++) { line(g, sh(L[i], -1), sh(L[i + 1], -1), W2[0]); if (i < 5) line(g, sh(L[i], 1), sh(L[i + 1], 1), W2[2]); }
      px(g, L[4][0], L[4][1], W2[2]); px(g, L[7][0], L[7][1], W2[2]); px(g, L[N][0], L[N][1], INK, 3); px(g, L[N][0], L[N][1], HORN, 1); px(g, L[N - 1][0], L[N - 1][1], HORN, 1); }
    for (let i = -2; i <= 2; i++) px(g, G[0] + n[0] * i * 1.5, G[1] + n[1] * i * 1.5, INK, 5);
    for (let i = -2; i <= 2; i++) px(g, G[0] + n[0] * i * 1.5, G[1] + n[1] * i * 1.5, WRAP, 3);
    for (const i of [-2, 0, 2]) px(g, G[0] + n[0] * i * 1.5 - u[0], G[1] + n[1] * i * 1.5 - u[1], STITCH);
  }
  function arrow2(g, nock, u) { const tip = sh2(nock, u, 20), n = [-u[1], u[0]];
    line(g, nock, tip, INK, 3); line(g, nock, tip, SHAFT); line(g, sh2(nock, u, 16), tip, '#8d8f96', 1); px(g, tip[0], tip[1], HEAD, 2); px(g, tip[0] + u[0] * 1.5, tip[1] + u[1] * 1.5, '#fff');
    for (const k of [1, 2.5, 4]) for (const s of [-1, 1]) px(g, nock[0] + u[0] * k + n[0] * s * 1.4, nock[1] + u[1] * k + n[1] * s * 1.4, k > 3 ? '#b9b2a2' : FLETCH); }
  const sh2 = (p, u, k) => [p[0] + u[0] * k, p[1] + u[1] * k];
  function arrow(g, nock, u) { const tip = [nock[0] + u[0] * 20, nock[1] + u[1] * 20], n = [-u[1], u[0]];
    line(g, nock, tip, SHAFT); px(g, tip[0], tip[1], HEAD, 2); px(g, tip[0] + u[0], tip[1] + u[1], '#fff');
    for (const k of [1, 2.5]) for (const s of [-1, 1]) px(g, nock[0] + u[0] * k + n[0] * s, nock[1] + u[1] * k + n[1] * s, FLETCH); }

  // Грудь души без покачивания: от неё считаются линия выстрела и точка вылета, чтобы стрела в руках и летящая совпадали.
  const chest = () => [Hero.x, Hero.y - LIFT - MID], grip = (vx, vy) => { const c = chest(); return [c[0] + vx * RX, c[1] + vy * RY]; };
  // Откуда вылетает стрела: её середина, когда она лежит на натянутой тетиве.
  function muzzle(vx, vy) { const G = grip(vx, vy); return [G[0] - vx * (DRAW - 10), G[1] - vy * (DRAW - 10)]; }

  let tie = 0; // связь с луком, пока тетива не натянута
  let last = 0, clock = 0, aimK = 0, ang = 0, lean = 0, flash = 0, was = false, bx = null, by = 0;
  // Состояния души: удар (hurt 1→0), смерть (dead — секунды с гибели, −1 — жива), возвращение (rise 0→1). Клочья дымки и след — мелочи рисунка.
  let hurt = 0, hurtDir = [0, 0], dead = -1, rise = 1, trailT = 0, ba = -Math.PI / 2, gesture = !/[?&]nogesture/.test(location.search), since = 9;
  // Вариант лука: 0 — прежний, 1 — улучшенные рисунок и физика, 2 — то же и связь души с тетивой. Правила выстрела у всех одни.
  let moving = /[?&]moving/.test(location.search); // проверка: первое чучело ездит влево-вправо
  let V = +(/[?&]bow=(\d)/.exec(location.search) || [0, 2])[1]; const VN = ['прежний', 'новый', 'новый + связь']; const hits = []; const bits = [], trail = [], DIE = 9, DIE_STEP = .1, GONE = 2.3;
  // Область попадания — тело, каким оно нарисовано: капюшон, грудь, живот, кисть, подол, хвост дымки. Лук не считается.
  // Круги [x, y, радиус] от низа рисунка, лицом вправо. С преградами герой по-прежнему сталкивается площадкой у ног (Room.blocked).
  const BODY = [[2.5, -47, 8.5], [2, -32, 10], [2.5, -22, 11.5], [-8, -24, 4.5], [4.5, -10, 8], [-8.5, -4.5, 5.5]];
  const state = { tick(dt) { lean += ((Hero.walking && dead < 0 && !HUMAN ? (Hero.side < 0 ? -1 : 1) : 0) - lean) * (1 - Math.exp(-dt / .09)); }, // наклон на ходу считает шаг игры, а не кадр: по нему же идёт попадание
    body() { const f = Hero.side < 0 ? -1 : 1; return BODY.map(([x, y, r]) => [Hero.x + f * x - lean * .16 * y, Hero.y - LIFT + y, r]); },
    hurt(dx = 0, dy = 0) { if (dead >= 0) return; const L = Math.hypot(dx, dy) || 1; hurt = 1; hurtDir = dx || dy ? [dx / L, dy / L] : [-(Hero.side < 0 ? -1 : 1), 0];
      for (let i = 0; i < 18; i++) { const q = Math.random() * 6.28, v = 14 + Math.random() * 44; bits.push({ x: Hero.x + (Math.random() - .5) * 12, y: Hero.y - LIFT - MID + (Math.random() - .5) * 22, vx: Math.cos(q) * v + hurtDir[0] * 46, vy: Math.sin(q) * v * .7 + hurtDir[1] * 46 - 10, t: 0 }); } },
    die() { if (dead < 0) { dead = 0; hurt = 0; } }, revive() { if (dead >= 0) { dead = -1; rise = 0; } }, get dead() { return dead >= 0; } };
  function draw(g) {
    const h = Hero, alive = dead < 0, s = alive ? h.shot : null, f = h.side < 0 ? -1 : 1, a0 = g.globalAlpha, first = a0 === 1, now = h.t, dt = now < last ? .016 : Math.min(.05, now - last); // ядро обнуляет часы героя при остановке — такой кадр считаем обычным
    const bob = HUMAN ? 0 : Math.sin(clock * 2.6) * 1.6, kn = hurt * hurt * 6, rc = V > 0 && since < .35 && !HUMAN ? Math.exp(-since / .07) * 2.4 : 0, wag = V > 0 && since < .5 && !HUMAN ? Math.sin(since * 26) * Math.exp(-since / .16) * .55 : 0, // отдача души на спуске и колебание хвоста
      X = Math.round(h.x + hurtDir[0] * kn - Math.cos(ang) * rc), Y = Math.round(h.y - LIFT + bob + hurtDir[1] * kn - Math.sin(ang) * rc), C = chest();
    let u = [Math.cos(ang), Math.sin(ang)], pull = 0, nocked = 0, shake = 0, kick = 0, loosed = false;
    if (s) { const p = h.pose(); u = [s.vx ?? s.x, s.vy ?? s.y]; pull = p.pull; nocked = p.nock; shake = p.twang ? Math.sign(Math.sin(p.twang * 40)) * 2 * p.twang : 0; kick = p.kick; loosed = s.loosed; }
    if (first) { last = now; clock += dt; aimK += ((s ? 1 : 0) - aimK) * (1 - Math.exp(-dt / (s ? .03 : .12)));
      if (s && s.loosed && !was) { flash = 1; since = 0; } since += dt; was = !!(s && s.loosed); flash = Math.max(0, flash - dt * 5); if (s) ang = Math.atan2(u[1], u[0]);
      hurt = Math.max(0, hurt - dt / .38); rise = Math.min(1, rise + dt / .5); if (!alive) { dead += dt; if (dead > GONE) state.revive(); }
      for (const b of bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .93; b.vy = b.vy * .93 - 14 * dt; } while (bits.length && bits[0].t > .7) bits.shift();
      { const f0 = CRYPT.Targets.list[0]; if (f0 && !f0.foe) { if (moving) { if (f0.x0 === undefined) f0.x0 = f0.x; f0.x = f0.x0 + Math.sin(clock * 1.3) * 70; f0.vx = Math.cos(clock * 1.3) * 91; f0.vy = 0; } else if (f0.vx) f0.vx = 0; } } // движущаяся цель — только чучело, противников не трогаем
      trailT += dt; if (trailT > .06) { trailT = 0; if (h.walking && alive && !HUMAN) trail.push({ x: X, y: Y, f, t: 0 }); } for (const q of trail) q.t += dt + .0001; while (trail.length && trail[0].t > .22) trail.shift(); }
    const life = alive ? rise : Math.max(0, 1 - dead / .9), n = HUMAN ? (h.walking && alive ? (h.run ? 4 : 12) + Math.floor(h.gait * 8) % 8 : Math.floor(h.t * 4) % FRAMES) : alive ? Math.floor(clock * 6) % FRAMES : FRAMES + Math.min(DIE - 1, Math.floor(dead / DIE_STEP));
    // свет души: пятно на полу и свечение поверх темноты комнаты; вспышка ядра на спуске, при ударе свет проседает, со смертью гаснет
    const lit = (.35 + .65 * life) * (1 - hurt * .78) * (hurt > .05 ? .86 + .14 * Math.sin(clock * 70) : 1), wob = hurt * hurt * .8 + hurt * (1 - hurt) * Math.sin((1 - hurt) * 17) * 1.5; // от удара свет проседает и дрожит, тело сжимается и колышется
    if (!HUMAN) { g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; glow(g, X, Y - MID, ((first ? 44 : 70) + flash * 10) * (.5 + .5 * life) * (1 - hurt * .3), ((first ? .08 : .1) + flash * .12) * lit); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a0; }
    if (first && alive && !HUMAN) { g.fillStyle = `rgba(4,6,14,${.36 * rise})`; g.beginPath(); g.ellipse(X, Math.round(h.y) + 1, 9 - bob, 3, 0, 0, 7); g.fill(); }
    // лук: в покое парит сбоку за плечом и покачивается, при выстреле встаёт на линию прицела; со смертью души падает на пол и тает.
    // Угол лука доезжает плавно (без скачка при смене цели); после подъёма лука, к натяжению, он точно на линии выстрела.
    const restA = -Math.PI / 2 + f * .35, want = s ? Math.atan2(u[1], u[0]) : restA, exact = !!s && (s.loosed || s.t > .1);
    if (first) { let d = want - ba; d = Math.atan2(Math.sin(d), Math.cos(d)); ba = exact ? want : ba + d * (1 - Math.exp(-dt / (s ? .035 : .1))); } else if (exact) ba = want;
    const au = [Math.cos(ba), Math.sin(ba)], rest = [X - f * REST[0] + lean * 2, Y - MID - REST[1] + Math.sin(clock * 2.6 + 1.3) * 2], G1 = [C[0] + au[0] * (RX + kick), C[1] + au[1] * (RY + kick)];
    let G = [rest[0] + (G1[0] - rest[0]) * aimK, rest[1] + (G1[1] - rest[1]) * aimK], bowA = a0 * rise;
    if (first) { if (bx === null) { bx = G[0]; by = G[1]; } const k = s ? 1 : 1 - Math.exp(-dt / .045); bx += (G[0] - bx) * k; by += (G[1] - by) * k; } // в покое лук чуть отстаёт от героя
    if (!s) G = [bx, by];
    if (!alive) { const k = Math.min(1, dead / .45) ** 2; G = [G[0], G[1] + (h.y - 3 - G[1]) * k]; bowA = a0 * (dead > 1.2 ? Math.max(0, 1 - (dead - 1.2) / .5) : 1); }
    const drawn = !!s && aimK > .5 && !loosed && (pull > 0 || nocked), nock = drawn ? [G[0] - au[0] * (BRACE + pull * (DRAW - BRACE)), G[1] - au[1] * (BRACE + pull * (DRAW - BRACE))] : null;
    // тень лука на полу — под телом героя: видно, что лук висит в воздухе, а не лежит
    if (first && alive) { g.fillStyle = `rgba(4,6,14,${.3 * rise})`; g.beginPath(); g.ellipse(Math.round(G[0]), Math.round(G[1]) + 15, 8, 2.5, 0, 0, 7); g.fill(); }
    // стойка человека при выстреле стоя: ноги и корпус неподвижны, рука полусогнута перед грудью, ладонь раскрывается с натяжением тетивы
    const cast = HUMAN && s && !h.walking && castImg && castImg.complete && gesture ? (loosed ? (s.t < .12 ? 2 : 1) : pull > .35 ? 2 : pull > 0 || nocked > .5 ? 1 : 0) : -1;
    const from = cast >= 1 ? [X + f * HAND[0], Y - HAND[1]] : [X + au[0] * 7, Y - MID + au[1] * 7];
    // тело: кадры парения или распада; в движении верх наклоняется вперёд и тянется след дымки; при ударе тело сжимается и вспыхивает
    const body = (x, y, ff, k, sq) => { g.save(); g.translate(x, y); g.transform(ff * (1 + sq * .13), 0, -(lean + wag) * .16 + hurtDir[0] * hurt * sq * .22, 1 - sq * .15, 0, 0); g.drawImage(cast >= 0 ? castImg : img, (cast >= 0 ? cast : k) * FW, 0, FW, FW, -CX, -BOT, FW, FW); g.restore(); };
    if (img.complete && (alive || dead < DIE * DIE_STEP + .5)) {
      if (alive) for (const q of trail) { g.globalAlpha = a0 * .16 * (1 - q.t / .22); body(q.x, q.y, q.f, n, 0); }
      g.globalAlpha = a0 * (alive ? rise : HUMAN ? Math.max(0, 1 - dead / .8) : dead > DIE * DIE_STEP ? Math.max(0, 1 - (dead - DIE * DIE_STEP) / .5) : 1); body(X, Y, f, n, wob);
      if (hurt > .45 && first) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (hurt - .45) * 1.6; body(X, Y, f, n, wob); g.globalCompositeOperation = 'source-over'; }
      g.globalAlpha = a0; }
    for (const b of bits) px(g, b.x, b.y, `rgba(${SOUL},${.85 * (1 - b.t / .7)})`, b.t < .3 ? 2 : 1);
    if (V === 0) {
  if (drawn) { const m = Math.hypot(nock[0] - from[0], nock[1] - from[1]); for (let i = 1; i < m - 1; i += 3) px(g, from[0] + (nock[0] - from[0]) * i / m, from[1] + (nock[1] - from[1]) * i / m, `rgba(${SOUL},${.35 + pull * .5})`); } // нить силы к тетиве
  if (cast >= 0 && first && (flash > 0 || pull > 0)) { g.globalCompositeOperation = 'lighter'; glow(g, X + f * HAND[0], Y - HAND[1], 5 + flash * 7, pull * .16 + flash * .6); g.globalCompositeOperation = 'source-over'; } // свет на ладони: тлеет при натяжении, вспыхивает на спуске
  if (flash > 0 && alive) { const k = 1 - flash; px(g, from[0] + (G[0] - from[0]) * k, from[1] + (G[1] - from[1]) * k, `rgba(${SOUL},${flash})`, 2); } // импульс от героя к луку на спуске
  if (first && alive) { g.globalCompositeOperation = 'lighter'; glow(g, G[0], G[1], 13 + pull * 5, (.12 + pull * .12) * rise); g.globalCompositeOperation = 'source-over'; }
  if (bowA > .02) { g.globalAlpha = bowA; bow(g, G, au, drawn ? pull : 0, nock, s ? shake : 0); g.globalAlpha = a0; }
  if (drawn && nocked) { g.globalAlpha = a0 * Math.min(1, nocked * 2); arrow(g, nock, au); g.globalAlpha = a0; }
    } else {
      // Фазы: лук доворачивается и стрела ложится на тетиву (подъём), плечи гнутся (натяжение), спуск — плечи проскакивают вперёд и затухают,
      // тетива дрожит, лук коротко толкает вперёд и чуть клонит. Всё по часам ядра: длительности фаз не меняются.
      const osc = since < .4 ? Math.exp(-since / .07) * Math.cos(since * 75) : 0, vib = since < .5 ? Math.exp(-since / .11) * Math.sin(since * 110) * 3.2 : 0;
      const tilt = since < .3 ? Math.exp(-since / .08) * Math.sin(since * 38) * .14 : 0, push = since < .2 ? Math.exp(-since / .05) * 2.5 : 0;
      const bu = drawn ? au : [Math.cos(ba + tilt), Math.sin(ba + tilt)], Gb = drawn ? G : sh2(G, au, push), core = cast >= 1 ? from : [X, Y - MID];
      if (cast >= 0 && first && V === 2 && (flash > 0 || pull > 0)) { g.globalCompositeOperation = 'lighter'; glow(g, X + f * HAND[0], Y - HAND[1], 5 + flash * 7, pull * .16 + flash * .6); g.globalCompositeOperation = 'source-over'; }
      if (V === 2 && drawn && pull > 0) { // связь: тонкая нить от ядра души к середине тетивы; с натяжением густеет и по ней сбегаются бусины; на спуске исчезает сразу
        line(g, core, nock, `rgba(${SOUL},${.12 + pull * .5})`);
        for (let k = 0; k < 3; k++) { const q = (clock * (1 + 2.6 * pull) + k / 3) % 1, e = q * q; px(g, core[0] + (nock[0] - core[0]) * e, core[1] + (nock[1] - core[1]) * e, `rgba(${SOUL},${.3 + .6 * q})`, q > .75 && pull > .6 ? 2 : 1); }
        if (first) { g.globalCompositeOperation = 'lighter'; glow(g, nock[0], nock[1], 3 + pull * 5, .15 + pull * .45); g.globalCompositeOperation = 'source-over'; } }
      if (V === 2 && since < .2 && alive && !HUMAN) { const r = 5 + since * 80, al = (1 - since / .2) * .55; for (let k = 0; k < 14; k++) px(g, X + Math.cos(k * .449) * r, Y - MID + Math.sin(k * .449) * r * 1.15, `rgba(${SOUL},${al})`); } // пульс души на спуске
      if (bowA > .02) { g.globalAlpha = bowA; bow2(g, Gb, bu, drawn ? pull : -osc * .4, nock, vib); g.globalAlpha = a0; }
      if (V === 2 && !HUMAN) { // лук в покое и в движении держится на нити от ядра души: она чуть провисает, тянется за луком и охватывает рукоять; при натяжении её сменяет нить к тетиве
        const on = alive && !(drawn && pull > 0) && since > .1 ? 1 : 0; if (first) tie += (on - tie) * (1 - Math.exp(-dt / (on ? .1 : .03)));
        if (tie > .03) { const m = Math.hypot(G[0] - core[0], G[1] - core[1]) || 1, al = tie * rise * (h.walking ? 1 : .7), at = q => [core[0] + (G[0] - core[0]) * q, core[1] + (G[1] - core[1]) * q + Math.sin(q * Math.PI) * (3 + Math.sin(clock * 3.1) * 1.2)];
          for (let i = 6; i <= m; i++) { const [x, y] = at(i / m); px(g, x, y, `rgba(${SOUL},${.22 * al})`, 3); px(g, x, y, `rgba(${SOUL},${(.8 + .2 * Math.sin(i * .7 - clock * 9)) * al})`); }
          for (let k = 0; k < 2; k++) { const q = (clock * .9 + k / 2) % 1, [x, y] = at(q); if (q * m > 6) px(g, x, y, `rgba(255,255,255,${al * Math.min(1, (1 - q) * 5)})`, 2); }
          const nx = -bu[1], ny = bu[0]; for (const [e, w] of [[-2, .6], [0, 1], [2, .6]]) px(g, G[0] + nx * e, G[1] + ny * e, `rgba(${SOUL},${w * al})`, 2); // виток на рукояти
          if (first) { g.globalCompositeOperation = 'lighter'; glow(g, G[0], G[1], 8, .35 * al); g.globalCompositeOperation = 'source-over'; } } }
      if (drawn && nocked) { g.globalAlpha = a0 * Math.min(1, nocked * 1.5); arrow2(g, sh2(nock, au, -(1 - nocked) * 5), au); g.globalAlpha = a0; }
      if (drawn && V === 2) { px(g, nock[0], nock[1], `rgb(${SOUL})`, 2); px(g, nock[0], nock[1], '#fff', 1); }
    }
    // короткий тонкий след за летящей стрелой и вспышка в месте попадания
    if (first) { for (const a of CRYPT.Bow.arrows) if (!a.lie) { const [x, y] = CRYPT.Bow.seen(a); line(g, [x - a.ux * 11, y - a.uy * 11], [x - a.ux * 18, y - a.uy * 18], `rgba(${SOUL},.4)`); line(g, [x - a.ux * 18, y - a.uy * 18], [x - a.ux * 25, y - a.uy * 25], `rgba(${SOUL},.16)`); }
      for (const q of hits) { q.t += dt; const r = (2 + q.t * 60) * (q.big ? 1.7 : 1), al = 1 - q.t / .14; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) line(g, [q.x + dx * r * .5, q.y + dy * r * .5], [q.x + dx * r, q.y + dy * r], `rgba(255,244,214,${al})`); }
      while (hits.length && hits[0].t > .14) hits.shift(); }
    if (drawn && V === 0) { px(g, nock[0], nock[1], INK, 5); px(g, nock[0], nock[1], `rgb(${SOUL})`, 3); px(g, nock[0], nock[1], '#fff', 1); }
  }

  // Пока врагов нет, удар и гибель включаются двумя кнопками в углу (только для проверки рисунка; ход игры они не останавливают).
  addEventListener('load', () => { const wait = setInterval(() => { if (!window.CRYPT) return; clearInterval(wait); Hero.draw = draw; Hero.muzzle = muzzle; Hero.soul = state;
    // Попадание заметнее: чучело качается сильнее, в точке удара вспышка, цифры урона расходятся по высоте. Урон и правила те же.
    // Чучело отвечает на удар с любой стороны: резко клонится по ходу стрелы, сжимается и возвращается с покачиванием. Только рисунок: место и размер мишени те же.
    const T = CRYPT.Targets, hit0 = T.hit, draw0 = T.draw;
    T.draw = (g, f, im, ar) => { const j = f.jolt, q = j ? clock - j.t : 9, n = f.snap, nq = n ? clock - n.t : 9;
      // голова откидывается по ходу стрелы, замирает и в два-три затухающих качка возвращается: сбоку — наклон, сверху и снизу — сдвиг и лёгкий наклон
      if (nq >= 0 && nq < 1) { const u = Math.max(0, nq - .08), k = Math.exp(-u / .2) * Math.cos(u * 12); f.nod = { a: (n.dx * .85 + n.side * .38 * Math.abs(n.dy)) * k, x: n.dx * 3 * k, y: n.dy * 5 * k }; } else f.nod = null; // первые 80 мс голова замирает откинутой
      if (q < 0 || q > .6) return draw0(g, f, im, ar);
      const e = Math.exp(-q / .13), k = e * Math.cos(q * 26), sq = Math.exp(-q / .06) * .08, x = Math.round(f.x), y = Math.round(f.y);
      g.save(); g.translate(x, y); g.transform(1 + sq * .6 - j.dy * k * .04, 0, -j.dx * k * .16, 1 - sq * (j.dy < -.3 ? -.5 : 1) - j.dy * k * .1, j.dx * k * 2, j.dy * k * 3); g.translate(-x, -y); draw0(g, f, im, ar); g.restore(); };
    T.hit = (f, a, x, y, half) => { hit0(f, a, x, y, half); const hs = a.head ? .6 : 1; f.jolt = { dx: a.dx * hs, dy: a.dy * hs, t: clock }; f.spin *= .6; if (a.head) f.snap = { dx: a.dx, dy: a.dy, side: Math.random() < .5 ? -1 : 1, t: clock }; const e = f.arrows[f.arrows.length - 1]; hits.push({ x: f.x + e.px, y: f.y + e.py, t: 0, big: a.head });
      for (let i = f.marks.length - 2, need = .42; i >= 0; i--, need += .42) f.marks[i].t = Math.max(f.marks[i].t, need); }; state.use = k => { use(k); bx = null; }; Object.defineProperty(state, 'bow', { get: () => V, set: v => { V = v; } }); state.steady = () => { aimK = 1; }; // для проверочных снимков: лук сразу на линии прицела
    // Звук нового лука: тихий скрип натяжения, щелчок тетивы с коротким гулом, глухой удар в цель; каждый раз чуть разной высоты. У прежнего лука звук прежний.
    // Набор звуков на заданном звуковом выходе (игра или проверочная запись). Образец — запись настоящих луков: спуск сухой и очень короткий
    // (щелчок 20–45 мс, шум в полосе 1,6–3 кГц, низкий толчок 65–160 Гц), а соседние выстрелы разнятся яркостью, громкостью и длиной, а не только высотой.
    const kit = c => { let hiss = null; const R = (a, b) => a + Math.random() * (b - a);
      const out = (src, vol, len, at, rise) => { const q = c.createGain(), t0 = c.currentTime + at; if (rise) { q.gain.setValueAtTime(.001, t0); q.gain.exponentialRampToValueAtTime(vol, t0 + len * .9); q.gain.exponentialRampToValueAtTime(.001, t0 + len); }
        else { q.gain.setValueAtTime(vol, t0); q.gain.exponentialRampToValueAtTime(.001, t0 + len); } src.connect(q).connect(c.destination); if (src.start) { src.start(t0); src.stop(t0 + len + .02); } };
      const tone = (type, f0, f1, vol, len, at = 0) => { const o = c.createOscillator(), t0 = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + len); out(o, vol, len, at); };
      const rush = (kind, f0, f1, vol, len, at = 0, Q = 1.4, rise = false) => { if (!hiss) { hiss = c.createBuffer(1, c.sampleRate * .4, c.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
        const fl = c.createBiquadFilter(), t0 = c.currentTime + at, nz = c.createBufferSource(); nz.buffer = hiss; nz.loop = true; fl.type = kind; fl.Q.value = Q; fl.frequency.setValueAtTime(f0, t0); fl.frequency.exponentialRampToValueAtTime(f1, t0 + len); nz.connect(fl); out(fl, vol, len, at, rise); nz.start(t0, Math.random() * .3); nz.stop(t0 + len + .02); };
      return { draw() { const k = R(.85, 1.2); rush('bandpass', 2600 * k, 4800 * k, R(.02, .035), .27, 0, .9, true); tone('sine', 90 * k, 140 * k, .012, .25); }, // нарастающий шорох дерева и тетивы
        loose() { const b = R(.65, 1.4), v = R(.5, 1), len = R(.028, .055); // b — яркость, v — громкость, len — длина щелчка
          rush('bandpass', 1500 * b, 950 * b, .75 * v, len, 0, .9); rush('lowpass', 2600 * b, 1200, .25 * v, len); rush('highpass', R(4500, 6500), 4000, R(.02, .07) * v, .008); // щелчок тетивы и её шлепок
          tone('sine', R(120, 165), R(62, 72), .32 * v, R(.045, .07)); tone('triangle', 205 * b, 190 * b, .035 * v, .09, .01); rush('bandpass', 1500, 700, .03 * v, .12, .02, 1); }, // толчок плеч, короткий гул, уходящая стрела
        head() { const b = R(.9, 1.2), v = R(.85, 1); rush('lowpass', 1500 * b, 350, .6 * v, .12); tone('sine', 190 * b, 75, .45 * v, .12); tone('triangle', 520 * b, 260, .16 * v, .07); rush('highpass', 3000, 2000, .1, .05, .01); },
        straw() { const b = R(.8, 1.25), v = R(.7, 1); rush('lowpass', 1100 * b, 300, .55 * v, R(.09, .13)); tone('sine', 130 * b, 62, .4 * v, .1); rush('highpass', 2600, 1800, R(.03, .08), .07, .025); } }; };
    let ac = null, MINE = null; const A = window.AudioContext || window.webkitAudioContext, wake = () => { try { if (!ac && A) { ac = new A(); MINE = kit(ac); } if (ac && ac.state === 'suspended') ac.resume(); } catch { ac = null; } };
    addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true); state.kit = kit;
    const play0 = Sound.play; Sound.play = name => { if (V > 0 && MINE && MINE[name] && ac.state === 'running') { try { MINE[name](); } catch {} return; } play0(name); }; Object.defineProperty(state, 'look', { get: () => lookName });
    const bar = document.createElement('div'); bar.style.cssText = 'position:fixed;left:8px;top:8px;right:8px;display:flex;flex-wrap:wrap;gap:6px;z-index:9;font:12px sans-serif';
    const swap = b => { use(lookName === 'soul' ? 'human' : 'soul'); bx = null; b.textContent = 'Герой: ' + LOOKS[lookName].name; };
    for (const [name, fn] of [['Лук: ' + VN[V], b => { V = (V + 1) % 3; b.textContent = 'Лук: ' + VN[V]; }], ['Герой: ' + LOOKS[lookName].name, swap], ['Стойка: ' + (gesture ? 'да' : 'нет'), b => { gesture = !gesture; b.textContent = 'Стойка: ' + (gesture ? 'да' : 'нет'); }], ['Цель: ' + (moving ? 'едет' : 'стоит'), b => { moving = !moving; b.textContent = 'Цель: ' + (moving ? 'едет' : 'стоит'); }], ['Удар', () => { const q = Math.random() * 6.28; state.hurt(Math.cos(q), Math.sin(q)); }], ['Гибель', () => state.die()]]) { const b = document.createElement('button'); b.textContent = name;
      b.style.cssText = 'padding:7px 10px;border-radius:8px;border:1px solid #555;background:rgba(20,22,30,.8);color:#e6dfcc'; b.onclick = e => { e.stopPropagation(); fn(b); }; b.onpointerdown = e => e.stopPropagation(); bar.appendChild(b); }
    // Проверочные кнопки видны только по адресу ?debug. В обычной игре на экране нет ни их, ни кнопок прежнего лучника, ни ячеек одежды: экипировка на этом этапе отложена.
    if (/[?&]debug/.test(location.search)) document.body.appendChild(bar); else { const st = document.createElement('style'); st.textContent = '#look,#diag,#slots{display:none!important}'; document.head.appendChild(st); } }, 50); });
})();
