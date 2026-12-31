// Пробный герой «Тень» (включается адресом ?soul): бестелесная душа с парящим луком. Ядро боя не меняется:
// подменяется только рисунок героя и точка, откуда вылетает стрела.
// Душа — один рисунок (5 кадров парения), смотрит вправо; влево — зеркало. Рук нет. Лук парит рядом, при выстреле встаёт
// на линию прицела за пределами силуэта и поворачивается на любой угол; тетиву тянет светящаяся точка. Душа светится сама.
'use strict';

(() => {
  if (!window.SOUL && !/[?&]soul/.test(location.search)) return; // SOUL ставит страница soul.html
  const FW = 64, CX = 29, BOT = 57, FRAMES = 5, LIFT = 5, MID = 31; // LIFT — просвет над полом, MID — высота груди над низом рисунка
  const RX = 27, RY = 37, DRAW = 13, BRACE = 4; // орбита лука вокруг груди; ход тетивы
  const BOW = { half: 15, curl: 3, bend: 4, wood: ['#a8703f', '#6e4426'], tip: '#3a2416' };
  const INK = '#17121a', STR = '#e8e4da', SHAFT = '#c9b089', HEAD = '#dfe3e6', FLETCH = '#e9e4d6', SOUL = '215,228,245';
  const img = new Image(); img.src = 'assets/hero/soul/shade.png';
  const px = (g, x, y, c, s = 1) => { g.fillStyle = c; g.fillRect(Math.round(x - (s - 1) / 2), Math.round(y - (s - 1) / 2), s, s); };
  function line(g, a, b, c, s = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))); for (let i = 0; i <= n; i++) px(g, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c, s); }
  const glow = (g, x, y, r, a) => { const q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, `rgba(${SOUL},${a})`); q.addColorStop(1, `rgba(${SOUL},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  // Лук: рукоять в G, стрела вдоль u. pull 0…1 гнёт плечи; тетива идёт от концов к точке nock (или прямо, с дрожью).
  function bow(g, G, u, pull, nock, shake) {
    const n = [-u[1], u[0]], B = BOW, back = 2 + B.bend * pull, pts = s => Array.from({ length: 9 }, (_, i) => { const t = i / 8, curl = t > .8 ? (t - .8) * 5 * B.curl : 0; return [G[0] + n[0] * s * B.half * t - u[0] * (back * t * t - curl), G[1] + n[1] * s * B.half * t - u[1] * (back * t * t - curl)]; });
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
  function draw(g) {
    const h = Hero, s = h.shot, f = h.side < 0 ? -1 : 1, a0 = g.globalAlpha, first = a0 === 1, now = performance.now(), dt = Math.min(.05, (now - last) / 1000);
    const bob = Math.sin(h.t * 2.6) * 1.6, X = Math.round(h.x), Y = Math.round(h.y - LIFT + bob), C = chest();
    let u = [Math.cos(ang), Math.sin(ang)], pull = 0, nocked = 0, shake = 0, kick = 0, loosed = false;
    if (s) { const p = h.pose(); u = [s.vx ?? s.x, s.vy ?? s.y]; pull = p.pull; nocked = p.nock; shake = p.twang ? Math.sign(Math.sin(p.twang * 40)) * 2 * p.twang : 0; kick = p.kick; loosed = s.loosed; }
    if (first) { last = now; aimK += ((s ? 1 : 0) - aimK) * (1 - Math.exp(-dt / (s ? .03 : .12))); lean += ((h.walking ? f : 0) - lean) * (1 - Math.exp(-dt / .09));
      if (s && s.loosed && !was) flash = 1; was = !!(s && s.loosed); flash = Math.max(0, flash - dt * 5); if (s) ang = Math.atan2(u[1], u[0]); }
    // свет души: пятно на полу и свечение поверх темноты комнаты; вспышка ядра на спуске
    g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; glow(g, X, Y - MID, (first ? 44 : 70) + flash * 10, (first ? .08 : .1) + flash * .12); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a0;
    if (first) { g.fillStyle = 'rgba(4,6,14,.36)'; g.beginPath(); g.ellipse(X, Math.round(h.y) + 1, 9 - bob, 3, 0, 0, 7); g.fill(); }
    // тело: кадры парения; в движении верх наклоняется вперёд
    if (img.complete) { const n = Math.floor(h.t * 6) % FRAMES; g.save(); g.translate(X, Y); g.transform(f, 0, -lean * .16, 1, 0, 0); g.drawImage(img, n * FW, 0, FW, FW, -CX, -BOT, FW, FW); g.restore(); }
    // лук: в покое парит сбоку за плечом и покачивается, при выстреле встаёт на линию прицела
    const rest = [X - f * 17 - lean * 4, Y - MID - 2 + Math.sin(h.t * 2.6 + 1.3) * 2], restA = -Math.PI / 2 + f * .35, G1 = [C[0] + u[0] * (RX + kick), C[1] + u[1] * (RY + kick)];
    let G = [rest[0] + (G1[0] - rest[0]) * aimK, rest[1] + (G1[1] - rest[1]) * aimK];
    if (first) { if (bx === null) { bx = G[0]; by = G[1]; } const k = s ? 1 : 1 - Math.exp(-dt / .07); bx += (G[0] - bx) * k; by += (G[1] - by) * k; } // в покое лук чуть отстаёт от души
    if (!s) G = [bx, by];
    let da = Math.atan2(u[1], u[0]) - restA; da = Math.atan2(Math.sin(da), Math.cos(da)); const q = restA + da * aimK, bu = s ? [Math.cos(q), Math.sin(q)] : [Math.cos(restA), Math.sin(restA)], au = aimK > .9 && s ? u : bu;
    const drawn = !!s && aimK > .5 && !loosed && (pull > 0 || nocked), nock = drawn ? [G[0] - au[0] * (BRACE + pull * (DRAW - BRACE)), G[1] - au[1] * (BRACE + pull * (DRAW - BRACE))] : null;
    if (drawn) { const from = [X + au[0] * 7, Y - MID + au[1] * 7], n = Math.hypot(nock[0] - from[0], nock[1] - from[1]); for (let i = 1; i < n - 1; i += 3) px(g, from[0] + (nock[0] - from[0]) * i / n, from[1] + (nock[1] - from[1]) * i / n, `rgba(${SOUL},${.35 + pull * .5})`); } // нить силы к тетиве
    if (first) { g.globalCompositeOperation = 'lighter'; glow(g, G[0], G[1], 13 + pull * 5, .12 + pull * .12); g.globalCompositeOperation = 'source-over'; }
    bow(g, G, au, drawn ? pull : 0, nock, s ? shake : 0);
    if (drawn && nocked) { g.globalAlpha = a0 * Math.min(1, nocked * 2); arrow(g, nock, au); g.globalAlpha = a0; }
    if (drawn) { px(g, nock[0], nock[1], INK, 5); px(g, nock[0], nock[1], `rgb(${SOUL})`, 3); px(g, nock[0], nock[1], '#fff', 1); }
  }

  addEventListener('load', () => { const wait = setInterval(() => { if (!window.CRYPT) return; clearInterval(wait); Hero.draw = draw; Hero.muzzle = muzzle; Hero.soul = true; }, 50); });
})();
