// Пробный слоёный герой (включается адресом ?layers). Ядро боя не меняется: подменяется только рисунок героя и точка вылета стрелы.
// Тело — рисованный лист без рук, смотрит вправо; влево — зеркало. Руки, лук, тетива, стрела и колчан — отдельные слои,
// игра строит их по углу прицела (любой, 360°). Лук всегда в левой руке: при зеркале тела меняется только порядок слоёв.
'use strict';

(() => {
  if (!/[?&]layers/.test(location.search)) return;
  const FW = 64, FEET = 62, CX = 29, IDLE = 4, WALK = 8;
  // Сменные части. Доспех — целый лист тела; лук и колчан рисуются по числам.
  const ARMOR = [{ id: 'dark', name: 'Тёмная кожа', sleeve: ['#3b3432', '#262021'] }, { id: 'sand', name: 'Стёганка', sleeve: ['#b9a583', '#8d7a5e'] }];
  const BOWS = [{ name: 'Короткий', half: 16, curl: 3, bend: 4, draw: 14, wood: ['#a8703f', '#6e4426'], tip: '#3a2416' },
    { name: 'Длинный костяной', half: 21, curl: 1, bend: 5, draw: 14, wood: ['#e6dfcc', '#a9a08b'], tip: '#6b5a48' }];
  const QUIVERS = [{ name: 'Кожаный', len: 13, w: 4, body: ['#8a5a36', '#5d3a22'], band: '#c9a45a', fl: '#e9e4d6', n: 3 },
    { name: 'Чёрный с красным', len: 15, w: 5, body: ['#3d3f4a', '#26272f'], band: '#9aa0ad', fl: '#c8402f', n: 4 }];
  const pick = { armor: 0, bow: 0, quiver: 0 };
  const INK = '#17121a', WRAP = ['#d8c8a8', '#a39174'], SKIN = '#d9a27f', STR = '#e8e4da', SHAFT = '#c9b089', HEAD = '#dfe3e6';
  const img = {}; for (const a of ARMOR) { img[a.id] = new Image(); img[a.id].src = `assets/hero/layers/body-${a.id}.png`; }

  const px = (g, x, y, c, s = 1) => { g.fillStyle = c; g.fillRect(Math.round(x - (s - 1) / 2), Math.round(y - (s - 1) / 2), s, s); };
  function line(g, a, b, c, s = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))); for (let i = 0; i <= n; i++) px(g, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c, s); }
  // Рука из двух костей: плечо — рукав доспеха, предплечье — светлая обмотка (наручи), кисть. bend — в какую сторону локоть.
  function arm(g, sh, hand, bend, sleeve) {
    const U = 7, F = 8, dx = hand[0] - sh[0], dy = hand[1] - sh[1], d = Math.min(U + F - .5, Math.max(3, Math.hypot(dx, dy))), a = (U * U - F * F + d * d) / (2 * d), hgt = Math.sqrt(Math.max(0, U * U - a * a)) * bend;
    const ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1), el = [sh[0] + ux * a - uy * hgt, sh[1] + uy * a + ux * hgt], h2 = [sh[0] + ux * d, sh[1] + uy * d];
    line(g, sh, el, INK, 4); line(g, el, h2, INK, 4);
    line(g, sh, el, sleeve[1], 2); line(g, [sh[0], sh[1] - 1], [el[0], el[1] - 1], sleeve[0], 1);
    line(g, el, h2, WRAP[1], 2); line(g, [el[0], el[1] - 1], [h2[0], h2[1] - 1], WRAP[0], 1);
    px(g, h2[0], h2[1], INK, 4); px(g, h2[0], h2[1], SKIN, 2);
    return h2;
  }
  // Лук: рукоять в G, стрела вдоль u. pull 0…1 гнёт плечи; тетива идёт от концов к хвосту стрелы nock (или прямо, с дрожью).
  function bow(g, G, u, B, pull, nock, shake, flat) {
    const n = [-u[1], u[0]], half = B.half * flat, back = 2 + B.bend * pull, pts = s => Array.from({ length: 9 }, (_, i) => { const t = i / 8, curl = t > .8 ? (t - .8) * 5 * B.curl : 0; return [G[0] + n[0] * s * half * t - u[0] * (back * t * t - curl), G[1] + n[1] * s * half * t - u[1] * (back * t * t - curl)]; });
    const up = pts(-1), dn = pts(1), tipA = up[8], tipB = dn[8], mid = nock || [(tipA[0] + tipB[0]) / 2 + n[0] * shake, (tipA[1] + tipB[1]) / 2 + n[1] * shake];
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
  const anchor = f => [Hero.x + f * 3, Hero.y - 37]; // точка натяжения — у щеки; через неё проходит линия выстрела
  const REACH = 14;
  function draw(g) {
    const h = Hero, s = h.shot, f = h.side < 0 ? -1 : 1, A = ARMOR[pick.armor], B = BOWS[pick.bow], now = performance.now(), dt = Math.min(.05, (now - last) / 1000);
    if (g.globalAlpha === 1) { last = now; raise += ((s ? 1 : 0) - raise) * (1 - Math.exp(-dt / (s ? .035 : .07))); }
    const n = h.walking ? IDLE + Math.floor(h.gait * WALK) % WALK : Math.floor(h.t * 4) % IDLE, bob = h.walking ? [0, 1, 1, 0, 0, 1, 1, 0][Math.floor(h.gait * WALK) % WALK] : 0;
    const X = Math.round(h.x), Y = Math.round(h.y) + 0, N0 = anchor(f), near = [X + f * 2, Y - 33 + bob], far = [X + f * 4, Y - 34 + bob];
    const shL = f > 0 ? far : near, shR = f > 0 ? near : far; // левая рука дальняя, когда тело смотрит вправо
    // Куда целимся и что делает тетива.
    let u = [f, 0], pull = 0, nocked = 0, shake = 0, kick = 0, loosed = false;
    if (s) { const p = h.pose(); u = [s.vx ?? s.x, s.vy ?? s.y]; pull = p.pull; nocked = p.nock; shake = p.twang ? Math.sign(Math.sin(p.twang * 40)) * 2 * p.twang : 0; kick = p.kick; loosed = s.loosed; ang = Math.atan2(u[1], u[0]); }
    else u = [Math.cos(ang), Math.sin(ang)];
    // Лук в опущенной руке: кисть у бедра, лук стоит наклонно вперёд.
    const sw = h.walking ? Math.sin(h.gait * Math.PI * 2) * 3 : 0, low = [shL[0] + f * (4 + sw), shL[1] + 14], lowU = [f * .87, .5];
    const G1 = [N0[0] + u[0] * (REACH + kick), N0[1] + u[1] * (REACH + kick)], G = [low[0] + (G1[0] - low[0]) * raise, low[1] + (G1[1] - low[1]) * raise];
    let bu = [lowU[0] + (u[0] - lowU[0]) * raise, lowU[1] + (u[1] - lowU[1]) * raise]; const bl = Math.hypot(bu[0], bu[1]) || 1; bu = [bu[0] / bl, bu[1] / bl];
    const flat = 1 - .22 * Math.abs(bu[1]) * raise; // вверх и вниз лук виден чуть в ракурсе
    const aiming = s && raise > .5, nock = aiming && !loosed && (pull > 0 || nocked) ? [G1[0] - u[0] * (4 + pull * (B.draw - 4) + (REACH - B.draw) * pull), G1[1] - u[1] * (4 + pull * (B.draw - 4) + (REACH - B.draw) * pull)] : null;
    const rest = [shR[0] - f * (1 + sw), shR[1] + 15]; // свободная правая рука
    const handR = nock || (aiming ? [N0[0] - u[0] * 1, N0[1] - u[1] * 1] : rest);
    const away = aiming && u[1] < -.45, toUs = aiming && u[1] > .45;
    const weapon = () => { const m = bow(g, G, bu, B, aiming ? pull : 0, nock, aiming ? shake : 0, flat); if (nock && nocked) { g.globalAlpha *= Math.min(1, nocked * 2); arrow(g, m, u); g.globalAlpha = g.globalAlpha > .5 ? 1 : .3; } };
    const alpha = g.globalAlpha, keep = fn => { g.globalAlpha = alpha; fn(); g.globalAlpha = alpha; };
    const left = () => arm(g, shL, G, f > 0 ? 1 : -1, A.sleeve), right = () => arm(g, shR, handR, aiming ? (f > 0 ? -1 : 1) * (u[0] * f < -.2 ? -1 : 1) : (f > 0 ? -.6 : .6), A.sleeve);
    const body = () => { g.save(); g.translate(X, Y + 0); if (f < 0) g.scale(-1, 1); if (img[A.id].complete) g.drawImage(img[A.id], n * FW, 0, FW, FW, -CX, -FEET, FW, FW); g.restore(); };
    const pack = () => quiver(g, [X - f * 6, Y - 37 + bob], f, QUIVERS[pick.quiver]);
    // Порядок слоёв: дальняя рука → колчан → тело → оружие → ближняя рука. Лук за телом, когда стреляем от нас.
    if (f > 0) { if (away) keep(weapon); keep(left); pack(); body(); if (!away) keep(weapon); if (toUs) keep(left); keep(right); }
    else { if (!toUs) keep(right); if (away) { keep(weapon); keep(left); } pack(); body(); if (toUs) keep(right); if (!away) { keep(weapon); keep(left); } }
  }
  // Откуда вылетает стрела: середина стрелы на натянутой тетиве, на линии выстрела через точку у щеки.
  function muzzle(vx, vy) { const N0 = anchor(Hero.side < 0 ? -1 : 1); return [N0[0] + vx * 10, N0[1] + vy * 10]; }

  addEventListener('load', () => {
    const wait = setInterval(() => { if (!window.CRYPT) return; clearInterval(wait);
      Hero.draw = draw; Hero.muzzle = muzzle; Hero.layers = { pick, ARMOR, BOWS, QUIVERS };
      const bar = document.createElement('div'); bar.style.cssText = 'position:fixed;left:8px;top:8px;display:flex;flex-direction:column;gap:6px;z-index:9;font:12px sans-serif';
      for (const [k, list, title] of [['armor', ARMOR, 'Доспех'], ['bow', BOWS, 'Лук'], ['quiver', QUIVERS, 'Колчан']]) {
        const b = document.createElement('button'); b.style.cssText = 'padding:7px 9px;border-radius:8px;border:1px solid #555;background:rgba(20,22,30,.8);color:#e6dfcc;text-align:left';
        const show = () => { b.textContent = `${title}: ${list[pick[k]].name}`; }; b.onclick = e => { e.stopPropagation(); pick[k] = (pick[k] + 1) % list.length; show(); }; b.onpointerdown = e => e.stopPropagation(); show(); bar.appendChild(b); }
      document.body.appendChild(bar); }, 50);
  });
})();
