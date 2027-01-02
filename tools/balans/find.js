// Ищет места для «вместе»: для каждой точки зала — на каком шаге дороги просыпается враг, если идти прямо, чуть левее и чуть правее.
require('../boi/srv.js')(async (b, u) => { const out = await Promise.all(['spits', 'open'].map(async r => { const p = await b.newPage({ viewport: { width: 402, height: 756 }, deviceScaleFactor: 1 }); await p.goto(u + '?room=' + r); await p.waitForFunction(() => window.CRYPT && CRYPT.Hero.soul);
  return p.evaluate(r => { CRYPT.pause = true; const { Hero, Foes, Room, Bow } = CRYPT, S = 1 / 60, F = ROOMS[r].fights[1], H = F.hero, W = { dead: [], spit: [] }; CRYPT.enter(r, 1);
    const way = a => { F.at = [[H[0], H[1] - 340, 'dead', 'idle']]; };
    // Дорога: 1 с прямо вверх, потом под углом. Без врагов путь один и тот же, поэтому точки берём заранее, а видимость и расстояние считаем игрой.
    const ways = [0, -.35, .35];
    for (const kind of ['dead', 'spit']) for (let x = 84; x < Room.w - 80; x += 14) for (let y = 170; y < 400; y += 14) { if (Room.blocked(x, y, 16, 8)) continue; const T = [];
      let seenAt = 1; for (const a of ways) { F.at = [[x, y, kind, 'idle']]; Foes.start(1); const f = Foes.list[0]; if (Math.hypot(f.x - x, f.y - y) > 1) { T.push(-1); break; } CRYPT.step(S, { mx: 0, my: 0 }); for (let k = 0; k < 30; k++) CRYPT.step(S, { mx: 0, my: 0 }); if (!Bow.visible({ x: x - 12, y }) || !Bow.visible({ x: x + 12, y })) { seenAt = 0; break; }
        let i = 0; for (; i < 150 && f.state === 'idle'; i++) CRYPT.step(S, { mx: i < 20 ? 0 : Math.sin(a), my: i < 20 ? -1 : -Math.cos(a) }); T.push(i); }
      if (seenAt && T.length === 3 && T.every(t => t > 0 && t < 150)) W[kind].push([x, y, T]); }
    return [r, W]; }, r); }));
  for (const [r, W] of out) { console.log(r, W.dead.length, W.spit.length); const P = [];
    for (const d of W.dead) for (const s of W.spit) { const gap = Math.max(...d[2].map((t, i) => Math.abs(t - s[2][i]))), first = Math.min(...d[2], ...s[2]), apart = Math.hypot(d[0] - s[0], d[1] - s[1]); if (gap <= 9 && first >= 35 && apart > 60) P.push([gap, first, d, s]); }
    P.sort((a, b) => a[0] - b[0] || b[1] - a[1]); for (const q of P.slice(0, 40)) console.log(q[0], q[1], JSON.stringify(q[2]), JSON.stringify(q[3])); } });
