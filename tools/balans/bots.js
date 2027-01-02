// Три стратегии игрока. Выполняется в странице после tools/boi/bots.js (оттуда — поиск пути) и variants.js (варианты и счётчик).
// Реакция живая: угрозу боец видит, но отвечает через .2–.35 с. Стреляет сам лук, как в игре: стоит — стреляет.
window.PLAY = (() => {
  const S = 1 / 60, { Hero, Foes, Room, Bow } = CRYPT, { path, walk, G } = BOT, SP = 118, dist = f => Math.hypot(f.x - Hero.x, f.y - Hero.y), awake = () => Foes.list.filter(f => f.state !== 'idle');
  const DIRS = [...Array(16)].map((_, i) => [Math.cos(i * Math.PI / 8), Math.sin(i * Math.PI / 8)]); let react = .25, seed = 1; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  // Идёт к ближайшему врагу, пока лук не возьмёт цель.
  const hunt = () => { const f = Foes.list.slice().sort((a, b) => dist(a) - dist(b))[0]; if (!f) return null; return walk(path((i, j) => Math.hypot(i * G - f.x, j * G - f.y) < 40)); };
  // Заденет ли капля, если герой окажется в (x, y): тело на экране — от капюшона до подола.
  const hits = (d, x, y, m) => { const dx = x - d.x, dy = y - d.y; if (dx * d.dx + dy * d.dy < -24) return false; const H = [-52, -14].map(h => dx * d.dy - (dy + h + 24) * d.dx), lo = Math.min(...H) - 11 - m, hi = Math.max(...H) + 11 + m; return lo < 0 && hi > 0; };
  const zone = (f, x, y, m) => { const u = (x - f.x) * f.dir[0] + (y - f.y) * f.dir[1], v = Math.abs(-(x - f.x) * f.dir[1] + (y - f.y) * f.dir[0]); return u > -4 - m && u < f.reach + m && v < f.wide + m; };
  // Все угрозы сейчас: [заденет ли в точке, сколько секунд осталось].
  function threats() { const T = []; for (const d of Spit.drops) if (d.t >= react) { const u = (Hero.x - d.x) * d.dx + (Hero.y - d.y) * d.dy; T.push([(x, y, m) => hits(d, x, y, m), Math.max(0, (u - 14) / 200)]); }
    for (const f of Foes.list) if (!f.mind && (f.state === 'windup' && f.t >= react || f.state === 'strike' && !f.struck)) T.push([(x, y, m) => zone(f, x, y, m), f.state === 'windup' ? f.windup + .08 - f.t : .03]); return T; }
  // Самый короткий шаг, после которого ничто не заденет. Возвращает [направление, длина].
  function step(T, m) { let b = null, bd = 1e9; for (const [cx, cy] of DIRS) for (let r = 6; r <= 72 && r < bd; r += 6) { const x = Hero.x + cx * r, y = Hero.y + cy * r; if (Room.blocked(x, y, 9, 4)) break; if (T.every(t => !t[0](x, y, m)) && Foes.list.every(f => f.state === 'idle' || Math.hypot(f.x - x, f.y - y) > 16)) { b = [[cx, cy], r]; bd = r; } } return b; }
  let going = false, run = false, mark = -1;
  const dodge = wise => { const T = threats(), now = T.filter(t => t[0](Hero.x, Hero.y, going ? 5 : 1)); if (!now.length) { going = false; return null; } const s = step(T, 5) || step(now, 3); if (!s) return null;
    // Осознанно: успевает и выстрелить, и уйти — сперва стреляет, шагает в паузу лука.
    if (wise && !going) { const b = WEAPONS[Hero.weapon].shot, left = Hero.shot && !Hero.shot.loosed ? b.raise + b.draw - Hero.shot.t : Hero.wait > 0 ? 0 : b.raise + b.draw, spare = Math.min(...now.map(t => t[1])) - s[1] / SP - .12; if (left > 0 && left < spare && Bow.target()) return null; }
    going = true; return s[0]; };
  // Как живой игрок: замечает каплю позже (.3–.5 с), шаг длиннее нужного — не короче .35 с, потом ещё .1 с на то, чтобы отпустить палец. Меры сняты с записи владельца: шаг .35 с, пауза между стрелами выросла на .3 с.
  let hold = 0, hd = null, human = false; const clumsy = () => { if (hold > 0) { hold -= .07; return hd; } const q = dodge(false); going = false; if (q) { hd = q; hold = .35 + rnd() * .15; } return q; };
  const P = {
    стоит: () => Bow.target() ? null : hunt(),
    // Всё время отходит: кто ближе 120 — отбегает, пока не станет 160 или пока есть куда, пускает стрелу и отбегает снова. От капель нарочно не уклоняется.
    отступает: () => { const A = awake(), m = A.length ? Math.min(...A.map(dist)) : 999, n = Meter.cur ? Meter.cur.arrows : 0; if (!run && m < 120 && (n > mark || m < 45)) run = true; else if (run && m > 160) { run = false; mark = n; }
      if (run) { for (const D of [165, 140, 120, 95]) { if (m >= D) break; const q = walk(path((i, j) => A.every(f => Math.hypot(f.x - i * G, f.y - j * G) > D), (x, y) => { let c = 0; for (const f of A) { const d = Math.hypot(f.x - x, f.y - y); c += d < 40 ? 40 : d < 62 ? 9 : 0; } return c; })); if (q) return q; } run = false; mark = n; }
      return Bow.target() ? null : hunt(); },
    'уклон сразу': () => dodge(false) || (Bow.target() ? null : hunt()),
    'уклон как человек': () => clumsy() || (Bow.target() ? null : hunt()),
    'уклон в паузу': () => dodge(true) || (Bow.target() ? null : hunt()),
  };
  // Один бой. Здоровье восстанавливается каждый шаг, поэтому урон считается до конца; смертью считаем 100 и больше.
  function fight(room, n, pol, sd, lim = 60, film) {
    seed = sd * 7919 + 13; let r2 = sd * 104729 + 7; Math.random = () => (r2 = r2 * 16807 % 2147483647) / 2147483647; if (CRYPT.place !== room) CRYPT.enter(room, n); Meter.drop(); Foes.start(n); going = run = false; mark = -1; hold = 0; human = pol === 'уклон как человек';
    Hero.place({ x: Hero.x + (rnd() - .5) * 20, y: Hero.y }); let R = null, dir = null, th = rnd() * .1; Meter.on.end = r => { R = r; };
    for (let i = 0; i < lim * 60 && !R; i++) { if ((th -= S) <= 0) { th = .05 + rnd() * .04; if (!going && !(human && i % 30)) react = human ? .3 + rnd() * .2 : .2 + rnd() * .15; dir = P[pol](); } const inp = dir ? { mx: dir[0], my: dir[1], hit: false } : { mx: 0, my: 0, hit: !!Bow.target() }; CRYPT.step(S, inp); Hero.hp = Hero.max; if (film) film(i); }
    R = R || { ...Meter.cur, lim: 1 }; return { ...R, spits: Spit.log.shots, spitDmg: Spit.log.hero * FOES.spit.spit.dmg }; }
  return { fight, P };
})();
