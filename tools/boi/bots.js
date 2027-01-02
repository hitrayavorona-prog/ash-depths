// общий код бойцов, выполняется в странице
window.BOT = (() => {
  // Бойцы меряют сам бой, поэтому у Плевунов здесь прежние составы: герой уже в зале, враги сразу в погоне. Иначе стоящий боец никого не разбудит, а числа не сравнить с записанными.
  // Обнаружение в настоящих составах проверяют test-hall.js.
  const WAS = { spits: [[288, 500], [[288, 250, 'spit']], [[118, 300, 'spit'], [420, 366, 'spit']], [[288, 292], [478, 370, 'spit']], [[118, 300], [420, 366], [288, 200, 'spit']], [[288, 292], [118, 300, 'spit'], [478, 370, 'spit']]],
    open: [[352, 540], [[352, 290, 'spit']], [[214, 330, 'spit'], [484, 320, 'spit']], [[352, 332], [482, 300, 'spit']], [[190, 352], [504, 352], [352, 290, 'spit']], [[352, 332], [214, 330, 'spit'], [482, 300, 'spit']]] };
  for (const r in WAS) for (let n = 1; n < 6; n++) Object.assign(ROOMS[r].fights[n], { hero: WAS[r][0], at: WAS[r][n] });
  const S = 1 / 60, { Hero, Foes, Room, Bow } = CRYPT, D8 = [...Array(16)].map((_, i) => [Math.cos(i * Math.PI / 8), Math.sin(i * Math.PI / 8)]), G = 12;
  let seed = 1; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, key = (i, j) => i + j * 1000, free = (i, j) => !Room.blocked(i * G, j * G, 10, 5);
  const push = (Q, v) => { let k = Q.length; Q.push(v); while (k) { const p = k - 1 >> 1; if (Q[p][0] <= v[0]) break; Q[k] = Q[p]; k = p; } Q[k] = v; };
  const pop = Q => { const r = Q[0], v = Q.pop(); if (Q.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= Q.length) break; if (c + 1 < Q.length && Q[c + 1][0] < Q[c][0]) c++; if (Q[c][0] >= v[0]) break; Q[k] = Q[c]; k = c; } Q[k] = v; } return r; };
  // Путь по сетке: goal(i,j) — готово ли; cost — насколько клетка неприятна. Возвращает первую точку пути.
  function path(goal, cost = () => 0) {
    let si = Math.round(Hero.x / G), sj = Math.round(Hero.y / G); if (!free(si, sj)) for (const [a, b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]) if (free(si + a, sj + b)) { si += a; sj += b; break; }
    const from = new Map([[key(si, sj), null]]), best = new Map([[key(si, sj), 0]]), Q = [[0, si, sj]];
    while (Q.length) { const [c, i, j] = pop(Q); if (c > best.get(key(i, j))) continue;
      if (goal(i, j)) { const L = [[i, j]]; let k = key(i, j); while (from.get(k)) { L.unshift(from.get(k)); k = key(...from.get(k)); } return L.map(([a, b]) => [a * G, b * G]); }
      for (const [a, b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]) { const x = i + a, y = j + b; if (!free(x, y) || a && b && (!free(i, y) || !free(x, j))) continue; const n = c + Math.hypot(a, b) + cost(x * G, y * G); if (n < (best.get(key(x, y)) ?? 1e9)) { best.set(key(x, y), n); from.set(key(x, y), [i, j]); push(Q, [n, x, y]); } } }
    return null; }
  const walk = L => { if (!L) return null; for (let k = Math.min(L.length - 1, 4); k >= 0; k--) { const [x, y] = L[k], d = Math.hypot(x - Hero.x, y - Hero.y); if (d < 3) continue; let ok = 1; for (let q = 6; q < d && ok; q += 6) if (Room.blocked(Hero.x + (x - Hero.x) * q / d, Hero.y + (y - Hero.y) * q / d)) ok = 0; if (ok || k === 0) return [(x - Hero.x) / d, (y - Hero.y) / d]; } return null; };
  const dead = () => Foes.list.filter(f => f.foe === 'dead' && f.state !== 'idle'), spits = () => Foes.list.filter(f => f.mind), dist = f => Math.hypot(f.x - Hero.x, f.y - Hero.y);
  const fear = L => (x, y) => { let c = 0; for (const f of L) { const d = Math.hypot(f.x - x, f.y - y); if (d < 40) c += 40; else if (d < 62) c += 9; } return c; };
  // Куда отходить: к ближайшей точке, где до всех Мертвецов далеко, в обход их рук.
  const away = L => walk(path((i, j) => L.every(f => Math.hypot(f.x - i * G, f.y - j * G) > 135), fear(L))) || walk(path((i, j) => L.every(f => Math.hypot(f.x - i * G, f.y - j * G) > 90), fear(L)));
  const side = () => { const T = Spit.drops.map(d => ({ x: d.x, y: d.y, dx: d.dx, dy: d.dy, t: d.t })); if (window.POSE) { for (const d of T) d.t += .2; for (const f of Foes.list) if (f.mind && f.aim && f.state === 'windup') T.push({ x: f.x, y: f.y, dx: f.aim[0], dy: f.aim[1], t: f.t - f.windup + .2 }); } /* POSE — боец смотрит и на позу: с мига, когда Плевун вытянулся и задрожал */ for (const d of T) { if (d.t < (window.LATE || .15)) continue; const dx = Hero.x - d.x, dy = Hero.y - d.y, u = dx * d.dx + dy * d.dy, v = dx * d.dy - dy * d.dx; if (Spit.meets && !window.FLAT) { /* тело на экране — от капюшона до подола; куда ближе выйти из-под линии полёта, туда и шагает */ if (u < -30) continue; const z = 24, H = [-52, -14].map(y => dx * d.dy - (dy + y + z) * d.dx), lo = Math.min(...H) - 17, hi = Math.max(...H) + 17; if (lo > 0 || hi < 0) continue; const s = [d.dy, -d.dx], ok = m => !Room.blocked(Hero.x + s[0] * m, Hero.y + s[1] * m); let m = -lo < hi ? -lo : -hi; if (!ok(m)) m = m > 0 ? -hi : -lo; const q = Math.sign(m); return [s[0] * q, s[1] * q]; } if (u < 0 || Math.abs(v) > 21) continue; const s = [d.dy, -d.dx], ok = k => !Room.blocked(Hero.x + s[0] * 22 * k, Hero.y + s[1] * 22 * k), k = v >= 0 ? 1 : -1; const q = ok(k) ? k : -k; return [s[0] * q, s[1] * q]; } return null; };
  // Отход с запасом: начал отходить ближе near — остановился дальше near + 60 (иначе после остановки враг уже рядом).
  let run = 0; const kite = near => { const L = dead(), m = L.length ? Math.min(...L.map(dist)) : 999; if (m < near) run = 1; else if (m > near + 60) run = 0; return run && m < 400 ? away(L) : null; };
  const P = {
    'стоит на месте': () => null,
    'отходит от Мертвеца': () => kite(64),
    'уклоняется': () => side() || kite(64),
    // Стрельба с шагом: выстрелил — шаг в сторону, пока лук готовится; ищет место, где ближайший враг — Плевун.
    'сперва Плевун': () => { const s = spits().sort((a, b) => dist(a) - dist(b))[0], L = dead(), k = side(); if (k || !s) return k || kite(64); if (!L.length) return null; const m = Math.min(...L.map(dist));
      if (Bow.target() === s && m > 46 && (Hero.shot && !Hero.shot.loosed || Hero.wait <= .03)) return null;
      return walk(path((i, j) => { const x = i * G, y = j * G, d = Math.hypot(s.x - x, s.y - y); return d < 150 && d > 60 && Room.shot(x, y, s.x, s.y) && L.every(f => Math.hypot(f.x - x, f.y - y) > Math.max(80, d * .8)); }, fear(L))) || away(L); },
    'за колонной': () => { const k = side() || kite(58), s = spits(); if (k || !dead().length || !s.length) return k; if (!s.some(f => Room.shot(f.x, f.y, Hero.x, Hero.y))) return null; return walk(path((i, j) => !s.some(f => Room.shot(f.x, f.y, i * G, j * G)), (x, y) => fear(dead())(x, y))); },
    'за Мертвецом': () => { const k = side() || kite(58), s = spits()[0], d = dead().sort((a, b) => dist(a) - dist(b))[0]; if (k || !s || !d) return k; if (Spit.clear(s) === 'left' || Spit.clear(s) === 'right') return null; const L = Math.hypot(d.x - s.x, d.y - s.y) || 1, x = d.x + (d.x - s.x) / L * 100, y = d.y + (d.y - s.y) / L * 100, q = Math.hypot(x - Hero.x, y - Hero.y); return q < 8 || Room.blocked(x, y) ? null : [(x - Hero.x) / q, (y - Hero.y) / q]; },
  };
  // Один бой. go(t) возвращает направление или null (стоит и стреляет сам). until — конец.
  function play(room, n, sd, go, until, lim = 60, rec) {
    seed = sd * 7919 + 13; if (CRYPT.place !== room) CRYPT.enter(room, 0); Foes.start(n); Bow.reset(); Bow.spread.k = 1; for (const f of Foes.list) { const x = f.x + (rnd() - .5) * 24, y = f.y + (rnd() - .5) * 24; if (!Room.blocked(x, y, 12, 6)) { f.x = x; f.y = y; } }
    const hp = 100, R = { урон: 0, плевки: 0, сек: 0, конец: false, невидимых: 0, стоял: 0 }; run = 0; let think = 0, dir = null, h0 = Hero.hp = Hero.max, wait = .3 + rnd() * .5; const st = new Map();
    for (let i = 0; i < lim * 60; i++) { const t = i * S; if (t > wait && (think -= S) <= 0) { think = .08 + rnd() * .05; dir = go(t, R); }
      const inp = dir ? { mx: dir[0], my: dir[1], hit: false } : { mx: 0, my: 0, hit: !!Bow.target() }; if (!dir) R.стоял += S; CRYPT.step(S, inp);
      for (const f of Foes.list) { if (f.state === 'windup' && st.get(f) !== 'windup' && !Bow.visible(f)) R.невидимых++; st.set(f, f.state); }
      if (Hero.hp < h0) R.урон += h0 - Hero.hp; Hero.hp = h0; if (rec) rec(i, dir); R.сек = t; if (until(R)) { R.конец = true; break; } }
    R.плевки = Spit.log.hero * FOES.spit.dmg; R.живых = Foes.list.length; R.вКолонну = Spit.log.stone; R.вМертвеца = Spit.log.foe; R.выстрелов = Spit.log.shots; return R; }
  // --- Зал: прямая атака, отступление, обход колонн, мимо, мимо с находкой
  const exit = () => CRYPT.props.find(p => p.exit), box = () => CRYPT.props.find(p => p.find), to = (p, dy) => walk(path((i, j) => Math.hypot(i * G - p.x, j * G - p.y - dy) < 13, fear(dead())));
  const leave = () => { if (CRYPT.near && CRYPT.near.exit) { CRYPT.act(); return null; } return to(exit(), 14); };
  const loot = () => { const b = box(); if (!b) return leave(); if (CRYPT.near === b) { CRYPT.act(); return null; } return to(b, 14); };
  const hunt = () => { const L = Foes.list.slice().sort((a, b) => dist(a) - dist(b)); if (!L.length) return loot(); if (Bow.target()) return null; const f = L[0]; return to(f, 0) || walk(path((i, j) => Math.hypot(i * G - f.x, j * G - f.y) < 90)); };
  const H = {
    'прямая атака': hunt,
    'отступление': () => kite(64) || hunt(),
    'вокруг колонн': () => { const L = dead(), m = L.length ? Math.min(...L.map(dist)) : 999; if (m < 66) run = 1; else if (m > 115) run = 0; if (run) { const q = walk(path((i, j) => L.every(f => !Room.shot(f.x, f.y, i * G, j * G) && Math.hypot(f.x - i * G, f.y - j * G) > 70), fear(L))); return q || away(L); } return Bow.target() || m < 170 ? null : hunt(); },
    'мимо, без находки': () => { const w = Hero.y > 460 ? [196, 440] : Hero.y > 300 && Hero.x < 250 ? [190, 290] : null; return w && Foes.list.every(f => dist(f) > 60) ? to({ x: w[0], y: w[1] }, 0) || leave() : leave(); },
    'мимо, с находкой': loot,
    // Новичок: стоит до последнего, отходит, только когда Мертвец уже вплотную
    'поздно отходит': () => kite(36) || hunt() };
  return { src: play.toString(), film: s => eval('(' + s + ')'), H, P, play, path, walk, kite, away, dead, dist, G, get rnd() { return rnd; } };
})();
