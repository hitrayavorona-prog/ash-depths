// Проверка крипты в браузере: node crypt/test.js [папка для снимков]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' }, out = process.argv[2];
const srv = http.createServer((q, r) => fs.readFile(path.join(__dirname, q.url === '/' ? 'index.html' : q.url), (e, b) =>
  e ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': MIME[path.extname(q.url)] || 'text/html' }).end(b)));
const ok = (c, m) => { if (!c) { console.error('ОШИБКА:', m); process.exitCode = 1; } else console.log('ок:', m); };

srv.listen(0, async () => {
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
  const bad = []; page.on('console', m => /error|warning/.test(m.type()) && !/fonts\.g|ERR_/.test(m.text()) && bad.push(m.text())); page.on('pageerror', e => bad.push(String(e)));
  page.on('response', r => r.status() === 404 && !r.url().includes('favicon') && bad.push('404 ' + r.url()));
  const shot = n => out && page.screenshot({ path: path.join(out, n + '.png') });
  await page.goto(`http://localhost:${srv.address().port}/`); await page.waitForFunction(() => window.CRYPT);
  await page.waitForTimeout(400); await shot('1-start');

  // --- Бой: играют боты, комната считается без отрисовки ---
  const fight = await page.evaluate(() => {
    CRYPT.pause = true;
    const { Hero, Foes, Fight, Bow } = CRYPT; Hero.weapon = 'plain';
    const res = {}, cross = (f, s) => [-f.dir[1] * s, f.dir[0] * s];
    const near = () => Foes.list.filter(f => !['dead', 'sleep'].includes(f.st)).sort((a, b) => Math.hypot(a.x - Hero.x, a.y - Hero.y) - Math.hypot(b.x - Hero.x, b.y - Hero.y))[0];
    const to = (f, k) => { const dx = f.x - Hero.x, dy = f.y - Hero.y, L = Math.hypot(dx, dy) || 1; return [dx / L * k, dy / L * k]; };
    const REACT = .25; // задержка человека
    const bots = {
      'стоит и бьёт': () => ({ mx: 0, my: 0, hit: true }),
      'стоит': () => ({ mx: 0, my: 0, hit: false }),
      'уклоняется': () => {
        const threat = Foes.list.find(f => (f.st === 'crouch' && f.t > REACT) || f.st === 'jump'), f = near(); if (!f) return { mx: 0, my: 0 };
        if (threat) { const c = cross(threat, 1), ok = !CRYPT.Room.blocked(Hero.x + c[0] * 30, Hero.y + c[1] * 30), [mx, my] = ok ? c : cross(threat, -1); return { mx, my, hit: false }; }
        const L = Math.hypot(f.x - Hero.x, f.y - Hero.y);
        if (['stun', 'rest', 'hurt'].includes(f.st) && (f.st !== 'stun' || f.t > .1)) { const [mx, my] = to(f, L > 40 ? 1 : 0); return { mx, my, hit: L < 50 }; }
        return { mx: 0, my: 0, hit: L < 44 };
      },
      'пятится': () => { const f = near(); if (!f) return { mx: 0, my: 0 }; const [mx, my] = to(f, -1); return { mx, my, hit: false }; },
      'кружит': () => { const a = CRYPT.time * 1.6; return { mx: Math.cos(a), my: Math.sin(a), hit: true }; },
    };
    const run = (n, bot, sec, x, y, dt = 1 / 60) => {
      Fight.reset(n); Hero.x = x; Hero.y = y; let t = 0, stuck = 0, maxAir = 0, idle = 0, longest = 0;
      for (; t < sec && Hero.hp > 0 && Foes.list.some(f => f.st !== 'dead'); t += dt) { CRYPT.time = t; CRYPT.advance(dt, bots[bot]());
        idle = Foes.list.some(f => f.st === 'crouch') ? 0 : idle + dt; longest = Math.max(longest, idle);
        maxAir = Math.max(maxAir, Foes.list.filter(f => f.st === 'jump' || f.st === 'crouch').length);
        if (Foes.list.some(f => f.st !== 'dead' && CRYPT.Room.blocked(f.x, f.y, 8))) stuck++; }
      const s = k => Foes.list.reduce((q, f) => q + f[k], 0);
      if (longest > 12) (res.slow ??= []).push([n, bot, x, y, Foes.list.map(f => [f.st, f.x | 0, f.y | 0]), Hero.x | 0, Hero.y | 0].join());
      return { hp: Hero.hp, left: Foes.list.filter(f => f.st !== 'dead').length, t: +t.toFixed(1), jumps: s('jumps'), hits: s('hits'), stuck, maxAir };
    };
    const spots = [[352, 400], [352, 520], [160, 345], [560, 480], [300, 450], [420, 380]];
    for (const n of [1, 2, 3]) for (const b in bots) {
      const q = spots.map(([x, y]) => run(n, b, 40, x, y)), av = k => +(q.reduce((s, r) => s + r[k], 0) / q.length).toFixed(1);
      res[n + ' ' + b] = { здоровье: av('hp'), осталось: av('left'), сек: av('t'), прыжков: av('jumps'), попали: av('hits'), stuck: av('stuck'), maxAir: Math.max(...q.map(r => r.maxAir)) };
    }
    // Лучник: остановился — выстрелил, присели — ушёл в сторону.
    Hero.weapon = 'bow';
    bots['лук: стоит'] = () => ({ mx: 0, my: 0, hit: true });
    bots['лук: уклоняется'] = () => {
      const f = near(), threat = Foes.list.find(f => (f.st === 'crouch' && f.t > REACT) || f.st === 'jump'); if (!f) return { mx: 0, my: 0 };
      if (threat && Math.hypot(threat.x - Hero.x, threat.y - Hero.y) < 130) { const c = cross(threat, 1), ok = !CRYPT.Room.blocked(Hero.x + c[0] * 30, Hero.y + c[1] * 30), [mx, my] = ok ? c : cross(threat, -1); return { mx, my, hit: false }; }
      const seen = CRYPT.Room.shot(Hero.x, Hero.y, f.x, f.y); if (!seen) { const [mx, my] = to(f, 1); return { mx, my, hit: false }; }
      return { mx: 0, my: 0, hit: true };
    };
    for (const n of [1, 2, 3]) for (const b of ['лук: стоит', 'лук: уклоняется']) {
      const q = spots.map(([x, y]) => run(n, b, 40, x, y)), av = k => +(q.reduce((s, r) => s + r[k], 0) / q.length).toFixed(1);
      res[n + ' ' + b] = { здоровье: av('hp'), осталось: av('left'), сек: av('t'), прыжков: av('jumps'), попали: av('hits'), stuck: av('stuck'), maxAir: Math.max(...q.map(r => r.maxAir)) };
    }
    // Правила выстрела: стоя — стрела есть; шагнул, пока тянул, — нет; на ходу — нет; ушёл после выстрела — стрела летит.
    const shots = keys => { Fight.reset(1); const f = Foes.list[0]; Object.assign(f, { x: 440, y: 400, st: 'stun', t: -9, hp: 99 }); Hero.x = 352; Hero.y = 400; Hero.stand(); let n = 0, was = 0;
      for (let i = 0; i < 60; i++) { CRYPT.advance(1 / 60, { mx: keys.go && i >= keys.go[0] && i < keys.go[1] ? -1 : 0, my: 0, hit: i === (keys.hit || 0) }); if (Bow.arrows.length > was) n++; was = Bow.arrows.length; } return n + (f.hp < 99 ? '+' : ''); };
    const bow = [shots({}), shots({ go: [8, 60] }), shots({ hit: 10, go: [0, 60] }), shots({ go: [20, 60] })].join();
    const bowFps = [30, 60, 120].map(f => { const r = run(2, 'лук: стоит', 12, 352, 400, 1 / f); return [r.hp, r.left, r.jumps, r.hits].join(); });
    Hero.weapon = 'plain';
    const fps = [30, 60, 120].map(f => { const r = run(2, 'стоит и бьёт', 12, 352, 400, 1 / f); return [r.hp, r.left, r.jumps, r.hits, Foes.list.map(e => [e.x.toFixed(3), e.y.toFixed(3)])].join(); });
    Fight.reset(); const calm = Foes.list[0].st; for (let i = 0; i < 300; i++) CRYPT.advance(1 / 60, { mx: 0, my: 0 }); const calm2 = Foes.list[0].st;
    // Полное здоровье уходит только на смерть, «Встать снова» возвращает бой.
    // Нажатие в момент остановки при попадании не теряется.
    Fight.reset(1); Hero.x = 352; Hero.y = 400; Object.assign(Foes.list[0], { x: 390, y: 400, st: 'jump', t: 0, dir: [-1, 0] });
    const none = { mx: 0, my: 0, hit: false }; let lost = true;
    for (let i = 0; i < 60 && Hero.hp === 100; i++) CRYPT.advance(1 / 60, none);
    CRYPT.advance(1 / 60, { mx: 0, my: 0, hit: true }); for (let i = 0; i < 12; i++) { CRYPT.advance(1 / 60, none); if (Hero.atk) lost = false; }
    // Связка: два нажатия — сбоку и сверху; одно — только первый; второе после паузы начинает заново.
    const blows = at => { Fight.reset(); Foes.list.length = 0; Hero.x = 352; Hero.y = 400; const got = []; let was = null;
      for (let i = 0; i < 150; i++) { CRYPT.advance(1 / 60, { mx: 0, my: 0, hit: at.includes(i) }); if (Hero.atk && Hero.atk !== was) got.push(Hero.atk.n); was = Hero.atk; } return got.join(''); };
    const link = [blows([0]), blows([0, 6]), blows([0, 20]), blows([0, 40]), blows([0, 80]), blows([0, 12, 24])].join();
    // Шаг: за один и тот же путь ноги делают одинаковое число шагов при любой частоте кадров.
    const walk = f => { Fight.reset(); Foes.list.length = 0; Hero.x = 300; Hero.y = 450; Hero.walking = false; Hero.gait = 0; let n = 0, g = 0; for (let i = 0; i < f; i++) { CRYPT.advance(1 / f, { mx: 1, my: 0 }); if (Hero.gait < g) n++; g = Hero.gait; } return [Hero.x, n]; };
    const steps = [30, 60, 120].map(walk);
    CRYPT.pause = false; Foes.list.length = 0;
    return { res, fps, calm: calm + calm2, lost, link, steps, bow, bowFps };
  });
  const R = fight.res, slow = R.slow || []; delete R.slow; console.table(R);
  ok(!slow.length, 'нет боёв, где враг не может дойти или ударить' + (slow.length ? ': ' + slow.join(' | ') : ''));
  ok(fight.fps[0] === fight.fps[1] && fight.fps[1] === fight.fps[2], 'бой одинаков при 30, 60 и 120 кадрах' + (new Set(fight.fps).size > 1 ? ' ' + fight.fps.join(' | ') : ''));
  ok(!fight.lost, 'нажатие в момент попадания не теряется');
  ok(fight.link === '0,01,01,01,00,01', 'связка: раз сбоку, два сверху' + ' ' + fight.link);
  ok(fight.steps.every(([x, n]) => Math.abs(x - fight.steps[0][0]) < 2.1 && n === fight.steps[0][1]), 'шаг одинаков при 30, 60 и 120 кадрах ' + fight.steps.map(q => q.map(v => +v.toFixed(1)).join('/')));
  ok(fight.bow === '1+,0,0,1+', 'выстрел только стоя, начатый срывается шагом ' + fight.bow);
  ok(new Set(fight.bowFps).size === 1, 'лук одинаков при 30, 60 и 120 кадрах ' + fight.bowFps[0]);
  ok(R['1 лук: уклоняется'].осталось === 0 && R['1 лук: уклоняется'].здоровье >= 90, 'лучник справляется с одной');
  ok(fight.calm === 'sleepsleep', 'у входа Костоножка не просыпается');
  ok(R['1 уклоняется'].здоровье >= 97 && R['1 уклоняется'].осталось === 0, 'одну можно пройти почти без урона');
  ok(R['1 стоит и бьёт'].здоровье <= R['1 уклоняется'].здоровье - 10, 'стоять и бить хуже, чем уклоняться');
  ok(Object.values(R).every(r => r.maxAir <= 1), 'прыгают по очереди');
  ok(Object.values(R).every(r => r.stuck === 0), 'враги не застревают в преградах');

  // Касание круга с луком — выстрел.
  await page.evaluate(() => { const { Hero, Fight, Foes } = CRYPT; Hero.weapon = 'bow'; Fight.reset(1); Object.assign(Foes.list[0], { x: Hero.x + 60, y: Hero.y + 20, st: 'stun', t: -5, hp: 99 }); });
  { const p = await page.locator('#pad').boundingBox(); await page.touchscreen.tap(p.x + 50, p.y + 60); await page.waitForTimeout(260); await shot('a-draw'); await page.waitForTimeout(700); }
  ok(await page.evaluate(() => CRYPT.Foes.list[0].hp) === 94, 'касание круга с луком — один выстрел в цель'); await page.evaluate(() => { CRYPT.Foes.list.length = 0; });

  // Заливкой проверяем, что ко всем находкам можно подойти от старта.
  const reach = await page.evaluate(() => {
    const { Hero, Room, props } = CRYPT, S = 4, seen = new Set(), q = [[Hero.x, Hero.y]];
    if (Room.blocked(Hero.x, Hero.y)) return 'герой стоит в стене';
    while (q.length) { const [x, y] = q.pop(), k = x + ',' + y; if (seen.has(k) || Room.blocked(x, y)) continue; seen.add(k); q.push([x + S, y], [x - S, y], [x, y + S], [x, y - S]); }
    const pts = [...seen].map(k => k.split(',').map(Number));
    window.SPOT = {};
    return props.filter(p => p.gives || p.look).filter(p => {
      const s = pts.find(([x, y]) => { Hero.x = x; Hero.y = y; CRYPT.step(0); return CRYPT.near === p; });
      if (s && p.gives) SPOT[p.gives] = pts.filter(([x, y]) => { Hero.x = x; Hero.y = y; CRYPT.step(0); return CRYPT.near === p; }).sort((a, b) => (b[1] - a[1]) || Math.abs(a[0] - p.x) - Math.abs(b[0] - p.x))[0];
      return !s; }).map(p => p.art).join();
  });
  ok(reach === '', 'до всех предметов можно дойти' + (reach && ': нельзя — ' + reach));

  for (const id of ['crimson', 'leather', 'chain', 'plate']) {
    await page.evaluate(id => { [CRYPT.Hero.x, CRYPT.Hero.y] = SPOT[id]; }, id); await page.waitForTimeout(700); await shot('2-' + id + '-before');
    await page.tap('#act'); await page.waitForTimeout(1000);
    ok(await page.evaluate(id => [CRYPT.Hero.outfit, CRYPT.Hero.weapon].includes(id), id), 'надето: ' + id); await shot('3-' + id);
  }
  await page.tap('#slot-plain'); await page.waitForTimeout(900); ok(await page.evaluate(() => CRYPT.Hero.weapon) === 'plain', 'ячейкой можно вернуть простой меч');
  await page.tap('#slot-crimson'); await page.waitForTimeout(900);
  await page.tap('#slot-cloth'); await page.waitForTimeout(900);
  ok(await page.evaluate(() => CRYPT.Hero.outfit) === 'cloth', 'ячейкой можно надеть прежнюю одежду');

  // Живой бой на экране: удар кнопкой, снимки фаз, гибель и возврат.
  await page.evaluate(() => { CRYPT.Hero.x = 352; CRYPT.Hero.y = 400; CRYPT.Fight.reset(1); Object.assign(CRYPT.Foes.list[0], { x: 420, y: 420, st: 'run', t: 0 }); });
  await page.waitForFunction(() => CRYPT.Foes.list[0].st === 'crouch' && CRYPT.Foes.list[0].t > .2); await shot('6-crouch');
  await page.waitForFunction(() => CRYPT.Foes.list[0].st === 'jump'); await shot('7-jump');
  await page.tap('#zones'); await page.evaluate(() => { CRYPT.Hero.hp = 100; Object.assign(CRYPT.Foes.list[0], { x: 390, y: 410, st: 'stun', t: -5, z: 0, push: null, hp: 20 }); CRYPT.Hero.x = 352; CRYPT.Hero.y = 400; CRYPT.Hero.wait = 0; });
  const pad = await page.locator('#pad').boundingBox(), px = pad.x + 46, py = pad.y + 46; await page.touchscreen.tap(px + 20, py + 30); await page.waitForFunction(() => CRYPT.Hero.atk && CRYPT.Hero.atk.done); await shot('8-hit'); await page.waitForTimeout(150);
  const st = await page.evaluate(() => { const f = CRYPT.Foes.list[0], h = CRYPT.Hero; return { hp: f.hp, st: f.st, t: f.t, fx: f.x, fy: f.y, hx: h.x, hy: h.y }; });
  ok(st.hp === 10, 'касание круга — удар, и он попадает' + (st.hp === 10 ? '' : ' ' + JSON.stringify(st))); await page.tap('#zones');
  await page.evaluate(() => { CRYPT.Hero.hp = 0; }); await page.waitForTimeout(300); await shot('9-dead');
  await page.tap('#again'); await page.waitForTimeout(200);
  ok(await page.evaluate(() => CRYPT.Hero.hp === 100 && CRYPT.Foes.list[0].st === 'sleep'), 'после поражения бой начинается заново');
  await page.evaluate(() => { CRYPT.Foes.list.length = 0; });

  const x0 = await page.evaluate(() => { CRYPT.Hero.x = 352; CRYPT.Hero.y = 380; return CRYPT.Hero.x; });
  await page.keyboard.down('KeyD'); await page.waitForTimeout(300); await shot('4-walk'); await page.keyboard.up('KeyD');
  ok(await page.evaluate(() => CRYPT.Hero.x) > x0 + 10, 'герой идёт с клавиатуры');
  const x1 = await page.evaluate(() => CRYPT.Hero.x);
  await page.evaluate(() => { CRYPT.Hero.wait = 0; CRYPT.Hero.atk = null; }); await page.mouse.move(px, py); await page.mouse.down(); await page.mouse.move(px - 40, py); await page.waitForTimeout(300);
  ok(await page.evaluate(() => CRYPT.Hero.x) < x1 - 10, 'герой идёт с круга'); await page.mouse.up(); await page.waitForTimeout(100);
  ok(await page.evaluate(() => !CRYPT.Hero.atk), 'после ходьбы отпускание — не удар');
  await page.setViewportSize({ width: 1280, height: 720 }); await page.waitForTimeout(600); await shot('5-wide');
  ok(!bad.length, 'без ошибок в консоли' + (bad.length ? ': ' + bad.slice(0, 5).join(' | ') : ''));
  await b.close(); srv.close();
});
