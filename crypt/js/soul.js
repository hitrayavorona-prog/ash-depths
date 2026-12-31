// Пробный герой «Тень» (включается адресом ?soul): бестелесная душа с парящим луком. Ядро боя не меняется:
// подменяется только рисунок героя и точка, откуда вылетает стрела.
// Душа — один лист (5 кадров парения, 9 кадров распада), смотрит вправо; влево — зеркало. Рук нет. Лук парит рядом, при выстреле встаёт
// на линию прицела за пределами силуэта и поворачивается на любой угол; тетиву тянет светящаяся точка. Душа светится сама.
'use strict';

(() => {
  if (!window.SOUL && !/[?&]soul/.test(location.search)) return; // SOUL ставит страница soul.html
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
  function arrow(g, nock, u) { const tip = [nock[0] + u[0] * 20, nock[1] + u[1] * 20], n = [-u[1], u[0]];
    line(g, nock, tip, SHAFT); px(g, tip[0], tip[1], HEAD, 2); px(g, tip[0] + u[0], tip[1] + u[1], '#fff');
    for (const k of [1, 2.5]) for (const s of [-1, 1]) px(g, nock[0] + u[0] * k + n[0] * s, nock[1] + u[1] * k + n[1] * s, FLETCH); }

  // Грудь души без покачивания: от неё считаются линия выстрела и точка вылета, чтобы стрела в руках и летящая совпадали.
  const chest = () => [Hero.x, Hero.y - LIFT - MID], grip = (vx, vy) => { const c = chest(); return [c[0] + vx * RX, c[1] + vy * RY]; };
  // Откуда вылетает стрела: её середина, когда она лежит на натянутой тетиве.
  function muzzle(vx, vy) { const G = grip(vx, vy); return [G[0] - vx * (DRAW - 10), G[1] - vy * (DRAW - 10)]; }

  let last = performance.now(), aimK = 0, ang = 0, lean = 0, flash = 0, was = false, bx = null, by = 0;
  // Состояния души: удар (hurt 1→0), смерть (dead — секунды с гибели, −1 — жива), возвращение (rise 0→1). Клочья дымки и след — мелочи рисунка.
  let hurt = 0, hurtDir = [0, 0], dead = -1, rise = 1, trailT = 0, ba = -Math.PI / 2, gesture = !/[?&]nogesture/.test(location.search); const hits = []; const bits = [], trail = [], DIE = 9, DIE_STEP = .1, GONE = 2.3;
  const state = { hurt(dx = 0, dy = 0) { if (dead >= 0) return; const L = Math.hypot(dx, dy) || 1; hurt = 1; hurtDir = dx || dy ? [dx / L, dy / L] : [-(Hero.side < 0 ? -1 : 1), 0];
      for (let i = 0; i < 9; i++) { const q = Math.random() * 6.28, v = 18 + Math.random() * 30; bits.push({ x: Hero.x + (Math.random() - .5) * 12, y: Hero.y - LIFT - MID + (Math.random() - .5) * 22, vx: Math.cos(q) * v + hurtDir[0] * 30, vy: Math.sin(q) * v * .7 + hurtDir[1] * 30 - 8, t: 0 }); } },
    die() { if (dead < 0) { dead = 0; hurt = 0; } }, revive() { if (dead >= 0) { dead = -1; rise = 0; } }, get dead() { return dead >= 0; } };
  function draw(g) {
    const h = Hero, alive = dead < 0, s = alive ? h.shot : null, f = h.side < 0 ? -1 : 1, a0 = g.globalAlpha, first = a0 === 1, now = performance.now(), dt = Math.min(.05, (now - last) / 1000);
    const bob = HUMAN ? 0 : Math.sin(h.t * 2.6) * 1.6, kn = hurt * hurt * 6, X = Math.round(h.x + hurtDir[0] * kn), Y = Math.round(h.y - LIFT + bob + hurtDir[1] * kn), C = chest();
    let u = [Math.cos(ang), Math.sin(ang)], pull = 0, nocked = 0, shake = 0, kick = 0, loosed = false;
    if (s) { const p = h.pose(); u = [s.vx ?? s.x, s.vy ?? s.y]; pull = p.pull; nocked = p.nock; shake = p.twang ? Math.sign(Math.sin(p.twang * 40)) * 2 * p.twang : 0; kick = p.kick; loosed = s.loosed; }
    if (first) { last = now; aimK += ((s ? 1 : 0) - aimK) * (1 - Math.exp(-dt / (s ? .03 : .12))); lean += ((h.walking && alive && !HUMAN ? f : 0) - lean) * (1 - Math.exp(-dt / .09));
      if (s && s.loosed && !was) flash = 1; was = !!(s && s.loosed); flash = Math.max(0, flash - dt * 5); if (s) ang = Math.atan2(u[1], u[0]);
      hurt = Math.max(0, hurt - dt / .38); rise = Math.min(1, rise + dt / .5); if (!alive) { dead += dt; if (dead > GONE) state.revive(); }
      for (const b of bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .92; b.vy *= .92; } while (bits.length && bits[0].t > .55) bits.shift();
      trailT += dt; if (trailT > .06) { trailT = 0; if (h.walking && alive && !HUMAN) trail.push({ x: X, y: Y, f, t: 0 }); } for (const q of trail) q.t += dt + .0001; while (trail.length && trail[0].t > .22) trail.shift(); }
    const life = alive ? rise : Math.max(0, 1 - dead / .9), n = HUMAN ? (h.walking && alive ? (h.run ? 4 : 12) + Math.floor(h.gait * 8) % 8 : Math.floor(h.t * 4) % FRAMES) : alive ? Math.floor(h.t * 6) % FRAMES : FRAMES + Math.min(DIE - 1, Math.floor(dead / DIE_STEP));
    // свет души: пятно на полу и свечение поверх темноты комнаты; вспышка ядра на спуске, при ударе свет проседает, со смертью гаснет
    const lit = (.35 + .65 * life) * (1 - hurt * .5);
    if (!HUMAN) { g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; glow(g, X, Y - MID, ((first ? 44 : 70) + flash * 10) * (.5 + .5 * life), ((first ? .08 : .1) + flash * .12) * lit); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a0; }
    if (first && alive && !HUMAN) { g.fillStyle = `rgba(4,6,14,${.36 * rise})`; g.beginPath(); g.ellipse(X, Math.round(h.y) + 1, 9 - bob, 3, 0, 0, 7); g.fill(); }
    // лук: в покое парит сбоку за плечом и покачивается, при выстреле встаёт на линию прицела; со смертью души падает на пол и тает.
    // Угол лука доезжает плавно (без скачка при смене цели); после подъёма лука, к натяжению, он точно на линии выстрела.
    const restA = -Math.PI / 2 + f * .35, want = s ? Math.atan2(u[1], u[0]) : restA, exact = !!s && (s.loosed || s.t > .1);
    if (first) { let d = want - ba; d = Math.atan2(Math.sin(d), Math.cos(d)); ba = exact ? want : ba + d * (1 - Math.exp(-dt / (s ? .035 : .1))); }
    const au = [Math.cos(ba), Math.sin(ba)], rest = [X - f * REST[0] - lean * 4, Y - MID - REST[1] + Math.sin(h.t * 2.6 + 1.3) * 2], G1 = [C[0] + au[0] * (RX + kick), C[1] + au[1] * (RY + kick)];
    let G = [rest[0] + (G1[0] - rest[0]) * aimK, rest[1] + (G1[1] - rest[1]) * aimK], bowA = a0 * rise;
    if (first) { if (bx === null) { bx = G[0]; by = G[1]; } const k = s ? 1 : 1 - Math.exp(-dt / .07); bx += (G[0] - bx) * k; by += (G[1] - by) * k; } // в покое лук чуть отстаёт от героя
    if (!s) G = [bx, by];
    if (!alive) { const k = Math.min(1, dead / .45) ** 2; G = [G[0], G[1] + (h.y - 3 - G[1]) * k]; bowA = a0 * (dead > 1.2 ? Math.max(0, 1 - (dead - 1.2) / .5) : 1); }
    const drawn = !!s && aimK > .5 && !loosed && (pull > 0 || nocked), nock = drawn ? [G[0] - au[0] * (BRACE + pull * (DRAW - BRACE)), G[1] - au[1] * (BRACE + pull * (DRAW - BRACE))] : null;
    // тень лука на полу — под телом героя: видно, что лук висит в воздухе, а не лежит
    if (first && alive) { g.fillStyle = `rgba(4,6,14,${.3 * rise})`; g.beginPath(); g.ellipse(Math.round(G[0]), Math.round(G[1]) + 15, 8, 2.5, 0, 0, 7); g.fill(); }
    // стойка человека при выстреле стоя: ноги и корпус неподвижны, рука полусогнута перед грудью, ладонь раскрывается с натяжением тетивы
    const cast = HUMAN && s && !h.walking && castImg && castImg.complete && gesture ? (loosed ? (s.t < .12 ? 2 : 1) : pull > .35 ? 2 : pull > 0 || nocked > .5 ? 1 : 0) : -1;
    const from = cast >= 1 ? [X + f * HAND[0], Y - HAND[1]] : [X + au[0] * 7, Y - MID + au[1] * 7];
    // тело: кадры парения или распада; в движении верх наклоняется вперёд и тянется след дымки; при ударе тело сжимается и вспыхивает
    const body = (x, y, ff, k, sq) => { g.save(); g.translate(x, y); g.transform(ff * (1 + sq * .12), 0, -lean * .16, 1 - sq * .14, 0, 0); g.drawImage(cast >= 0 ? castImg : img, (cast >= 0 ? cast : k) * FW, 0, FW, FW, -CX, -BOT, FW, FW); g.restore(); };
    if (img.complete && (alive || dead < DIE * DIE_STEP + .5)) {
      if (alive) for (const q of trail) { g.globalAlpha = a0 * .16 * (1 - q.t / .22); body(q.x, q.y, q.f, n, 0); }
      g.globalAlpha = a0 * (alive ? rise : HUMAN ? Math.max(0, 1 - dead / .8) : dead > DIE * DIE_STEP ? Math.max(0, 1 - (dead - DIE * DIE_STEP) / .5) : 1); body(X, Y, f, n, hurt);
      if (hurt > .45 && first) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (hurt - .45) * 1.6; body(X, Y, f, n, hurt); g.globalCompositeOperation = 'source-over'; }
      g.globalAlpha = a0; }
    for (const b of bits) px(g, b.x, b.y, `rgba(${SOUL},${.8 * (1 - b.t / .55)})`, b.t < .25 ? 2 : 1);
    if (drawn) { const m = Math.hypot(nock[0] - from[0], nock[1] - from[1]); for (let i = 1; i < m - 1; i += 3) px(g, from[0] + (nock[0] - from[0]) * i / m, from[1] + (nock[1] - from[1]) * i / m, `rgba(${SOUL},${.35 + pull * .5})`); } // нить силы к тетиве
    if (cast >= 0 && first && (flash > 0 || pull > 0)) { g.globalCompositeOperation = 'lighter'; glow(g, X + f * HAND[0], Y - HAND[1], 5 + flash * 7, pull * .16 + flash * .6); g.globalCompositeOperation = 'source-over'; } // свет на ладони: тлеет при натяжении, вспыхивает на спуске
    if (flash > 0 && alive) { const k = 1 - flash; px(g, from[0] + (G[0] - from[0]) * k, from[1] + (G[1] - from[1]) * k, `rgba(${SOUL},${flash})`, 2); } // импульс от героя к луку на спуске
    if (first && alive) { g.globalCompositeOperation = 'lighter'; glow(g, G[0], G[1], 13 + pull * 5, (.12 + pull * .12) * rise); g.globalCompositeOperation = 'source-over'; }
    if (bowA > .02) { g.globalAlpha = bowA; bow(g, G, au, drawn ? pull : 0, nock, s ? shake : 0); g.globalAlpha = a0; }
    if (drawn && nocked) { g.globalAlpha = a0 * Math.min(1, nocked * 2); arrow(g, nock, au); g.globalAlpha = a0; }
    // короткий тонкий след за летящей стрелой и вспышка в месте попадания
    if (first) { for (const a of CRYPT.Bow.arrows) if (!a.lie) { const [x, y] = CRYPT.Bow.seen(a); line(g, [x - a.ux * 11, y - a.uy * 11], [x - a.ux * 18, y - a.uy * 18], `rgba(${SOUL},.4)`); line(g, [x - a.ux * 18, y - a.uy * 18], [x - a.ux * 25, y - a.uy * 25], `rgba(${SOUL},.16)`); }
      for (const q of hits) { q.t += dt; const r = 2 + q.t * 60, al = 1 - q.t / .14; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) line(g, [q.x + dx * r * .5, q.y + dy * r * .5], [q.x + dx * r, q.y + dy * r], `rgba(255,244,214,${al})`); }
      while (hits.length && hits[0].t > .14) hits.shift(); }
    if (drawn) { px(g, nock[0], nock[1], INK, 5); px(g, nock[0], nock[1], `rgb(${SOUL})`, 3); px(g, nock[0], nock[1], '#fff', 1); }
  }

  // Пока врагов нет, удар и гибель включаются двумя кнопками в углу (только для проверки рисунка; ход игры они не останавливают).
  addEventListener('load', () => { const wait = setInterval(() => { if (!window.CRYPT) return; clearInterval(wait); Hero.draw = draw; Hero.muzzle = muzzle; Hero.soul = state;
    // Попадание заметнее: чучело качается сильнее, в точке удара вспышка, цифры урона расходятся по высоте. Урон и правила те же.
    const T = CRYPT.Targets, hit0 = T.hit; T.hit = (f, a, x, y, half) => { hit0(f, a, x, y, half); f.spin *= 1.6; const q = a.deg * Math.PI / 180; hits.push({ x: x + Math.cos(q) * (half - 5), y: y + Math.sin(q) * (half - 5), t: 0 });
      for (let i = f.marks.length - 2, need = .42; i >= 0; i--, need += .42) f.marks[i].t = Math.max(f.marks[i].t, need); }; state.use = k => { use(k); bx = null; }; Object.defineProperty(state, 'look', { get: () => lookName });
    const bar = document.createElement('div'); bar.style.cssText = 'position:fixed;left:8px;top:8px;display:flex;gap:6px;z-index:9;font:12px sans-serif';
    const swap = b => { use(lookName === 'soul' ? 'human' : 'soul'); bx = null; b.textContent = 'Герой: ' + LOOKS[lookName].name; };
    for (const [name, fn] of [['Герой: ' + LOOKS[lookName].name, swap], ['Стойка: ' + (gesture ? 'да' : 'нет'), b => { gesture = !gesture; b.textContent = 'Стойка: ' + (gesture ? 'да' : 'нет'); }], ['Удар', () => { const q = Math.random() * 6.28; state.hurt(Math.cos(q), Math.sin(q)); }], ['Гибель', () => state.die()]]) { const b = document.createElement('button'); b.textContent = name;
      b.style.cssText = 'padding:7px 10px;border-radius:8px;border:1px solid #555;background:rgba(20,22,30,.8);color:#e6dfcc'; b.onclick = e => { e.stopPropagation(); fn(b); }; b.onpointerdown = e => e.stopPropagation(); bar.appendChild(b); }
    document.body.appendChild(bar); }, 50); });
})();
