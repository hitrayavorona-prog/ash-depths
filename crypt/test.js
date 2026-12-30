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

  // --- Стрельба: комната считается ровными шагами без отрисовки ---
  const bow = await page.evaluate(() => {
    CRYPT.pause = true;
    const { Hero, Bow, Targets } = CRYPT, all = Targets.list.slice(), [A] = all, res = {};
    const fresh = (x, y, face = [1, 0], targets = all) => { Targets.list.length = 0; Targets.list.push(...targets); for (const f of all) { f.hits = 0; f.arrows.length = 0; } Bow.reset(); Hero.place({ x, y }); Hero.face = face; Hero.side = 1; Hero.view = 'front'; Hero.look = 'a'; };
    // Прогон: inp(i) — что нажато на шаге i. Возвращает шаги, на которых вылетали стрелы.
    const run = (steps, inp, each) => { const out = []; let was = 0;
      for (let i = 0; i < steps; i++) { const n = Bow.arrows.length; CRYPT.step(1 / 60, { mx: 0, my: 0, hit: false, ...inp(i) }); if (Bow.arrows.length > n || (Bow.arrows.length === n && n && Bow.arrows[n - 1] !== was)) out.push(i); was = Bow.arrows[Bow.arrows.length - 1]; each && each(i); }
      return out; };
    const S = WEAPONS.bow.shot;

    // Фазы: стрела вылетает через «поднял + натянул», следующая — через полный цикл.
    fresh(290, 398); res.phases = run(150, () => ({ hit: true }));
    res.hits = A.hits; res.stuck = A.arrows.length;
    // Какой кадр показан в какой момент одного выстрела.
    fresh(290, 398); res.frames = []; run(50, i => ({ hit: i === 0 }), () => { const s = Hero.shot; res.frames.push(s ? Hero.pose().step + (s.loosed ? 'L' : '') : '-'); });
    res.frames = res.frames.join('').replace(/(.+?)\1+/g, (m, q) => q + '×' + m.length / q.length + ' ');
    // Шаг до спуска обрывает выстрел; после спуска идти можно, стрела долетает.
    fresh(290, 398); res.cut = run(60, i => ({ hit: i === 0, mx: i >= 12 && i < 20 ? -1 : 0 })).length + '/' + A.hits;
    fresh(290, 398); res.leave = run(60, i => ({ hit: i === 0, mx: i >= 26 ? -1 : 0 })).length + '/' + A.hits;
    // Ходьба не ускоряет следующий выстрел: спуск, шаг в сторону, снова нажал.
    fresh(290, 398); res.dance = run(90, i => ({ hit: i === 0 || i >= 30, mx: i >= 25 && i < 28 ? -1 : 0 }));
    // Оборванный выстрел не штрафует: остановился — тянет заново сразу.
    fresh(290, 398); res.retry = run(90, i => ({ hit: i === 0 || i >= 20, mx: i >= 10 && i < 14 ? -1 : 0 }));
    // Одинаково при 30, 60 и 120 кадрах.
    res.fps = [30, 60, 120].map(f => { fresh(290, 398); let n = 0, was = 0; for (let i = 0; i < 3 * f; i++) { CRYPT.advance(1 / f, { mx: 0, my: 0, hit: true }); } return A.hits; });

    // Стрела летит и лежит на луке точно туда, куда смотрит герой. Вверх герой стреляет спиной к нам, вниз — лицом; лук круто не задирается.
    res.dirs = [];
    for (let i = 0; i < 16; i++) {
      const q = (i * 22.5 + 11) * Math.PI / 180, face = [Math.cos(q), -Math.sin(q)]; fresh(352, 470, face, []);
      let p = null; run(26, j => ({ hit: j === 0 }), () => { if (Hero.shot && !Hero.shot.loosed) p = Hero.pose(); });
      const a = Bow.arrows[0], flat = Math.atan2(face[1], Math.abs(face[0])) * 180 / Math.PI, view = flat < -12 ? 'back' : 'front';
      if (!a || Math.abs(a.dx - face[0]) > 1e-9 || Math.abs(a.dy - face[1]) > 1e-9 || Math.abs(p.real - flat) > 1e-6 || Math.abs(p.deg) > 60 || Math.abs(p.deg) > Math.abs(flat) + 2.5
        || Hero.view !== view || p.behind !== (view === 'back') || Hero.side !== Math.sign(face[0])) res.dirs.push(i + ':' + Hero.view + '/' + (p && p.deg));
    }
    // После выстрела герой не разворачивается: выстрелил вверх — так и стоит спиной, пока не пойдёт вниз или вбок.
    fresh(352, 470, [0, -1], []); run(120, j => ({ hit: j === 0 })); res.keep = [Hero.shot ? 'лук поднят' : 'лук опущен', Hero.view];
    run(12, () => ({ my: -1 })); res.keep.push(Hero.view); run(12, () => ({ mx: 1 })); res.keep.push(Hero.view); run(12, () => ({ mx: -.7, my: -.7 })); res.keep.push(Hero.view, Hero.side);
    run(30, () => ({})); res.keep = res.keep.join();
    // Камень: стрела отскакивает и падает. Дерево: втыкается. Пустой зал: падает на излёте.
    const end = (x, y, face) => { fresh(x, y, face, []); run(26, j => ({ hit: j === 0 })); const a = Bow.arrows[0]; let n = 0; while (a && !a.lie && n++ < 200) CRYPT.step(1 / 60, { mx: 0, my: 0, hit: false }); return a ? a.lie + ' ' + Math.round(a.way) : 'нет'; };
    res.stone = end(300, 410, [-1, 0]); res.wood = end(352, 250, [0, -1]); res.far = end(120, 300, [1, 0]);
    // Мишень за колонной не видна, дальняя не достаёт: стрела летит, куда смотрит герой.
    fresh(190, 412, [0, 1]); run(26, j => ({ hit: j === 0 })); res.blind = Bow.arrows[0] ? Bow.arrows[0].dx.toFixed(2) + ',' + Bow.arrows[0].dy.toFixed(2) : 'нет';
    fresh(160, 318); CRYPT.pause = false;
    return res;
  });
  console.log(JSON.stringify(bow));
  ok(bow.phases.join() === '24,63,102,141', 'стрела вылетает через 0,4 с, выстрелы идут раз в 0,65 с: шаги ' + bow.phases);
  ok(bow.hits === 4 && bow.stuck === 4, 'все стрелы попали в чучело и остались в нём');
  ok(bow.cut === '0/0', 'шаг до спуска обрывает выстрел'); ok(bow.leave === '1/1', 'после спуска можно уйти, стрела долетает');
  ok(bow.dance.join() === '24,63', 'ходьба не ускоряет следующий выстрел: шаги ' + bow.dance);
  ok(bow.retry[0] > 40 && bow.retry[0] <= 46, 'оборванный выстрел начинается заново без штрафа: шаг ' + bow.retry);
  ok(new Set(bow.fps).size === 1 && bow.fps[0] > 3, 'стрельба одинакова при 30, 60 и 120 кадрах: попаданий ' + bow.fps);
  ok(!bow.dirs.length, 'стрела летит точно по направлению героя; вверх он стреляет спиной в три четверти, вниз — лицом' + (bow.dirs.length ? ': не так ' + bow.dirs : ''));
  ok(bow.keep === 'лук опущен,back,back,front,back,-1', 'после выстрела вверх герой не разворачивается к нам; вид меняет только ходьба: ' + bow.keep);
  ok(/^floor/.test(bow.stone) && parseInt(bow.stone.slice(6)) < 70, 'от колонны стрела отскакивает: ' + bow.stone);
  ok(/^wood/.test(bow.wood), 'в деревянную стойку стрела втыкается: ' + bow.wood);
  ok(/^floor/.test(bow.far) && parseInt(bow.far.slice(6)) > 250, 'мимо всего — падает на излёте: ' + bow.far);
  ok(bow.blind === '0.00,1.00', 'мишень за колонной герой не выбирает: ' + bow.blind);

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

  for (const id of ['leather', 'chain', 'plate']) {
    await page.evaluate(id => { [CRYPT.Hero.x, CRYPT.Hero.y] = SPOT[id]; }, id); await page.waitForTimeout(600); await shot('2-' + id + '-before');
    await page.tap('#act'); await page.waitForTimeout(900);
    ok(await page.evaluate(id => CRYPT.Hero.outfit === id, id), 'надето: ' + id); await shot('3-' + id);
  }
  await page.tap('#slot-cloth'); await page.waitForTimeout(900);
  ok(await page.evaluate(() => CRYPT.Hero.outfit) === 'cloth', 'ячейкой можно надеть прежнюю одежду');
  ok(await page.evaluate(() => !document.querySelector('#hp, #trial, #dead, .arm')), 'нет полосы здоровья, пробы врагов и ячеек оружия');

  // Два лучника для сравнения: «А» и «Б» (плотнее, лук крупнее). У обоих при выстреле вверх кулак с луком не выше макушки.
  const looks = await page.evaluate(() => { const H = CRYPT.Hero, out = [];
    for (const look of ['a', 'b']) for (const d of [0, -90, 90]) { H.look = look; H.side = 1; H.view = 'front'; const x = Math.cos(d * Math.PI / 180), y = Math.sin(d * Math.PI / 180); H.turn(x, y); H.shot = { t: .3, x, y, far: 90, loosed: false };
      const p = H.pose(); out.push(look + (p.behind ? '^' : 'v') + p.fist.map(Math.round) + '/' + p.deg); }
    const big = [H.bow().scale, (H.look = 'a', H.bow().scale)]; H.shot = null; H.view = 'front'; return { out: out.join(' '), big }; });
  const tops = looks.out.split(' ').filter(s => s[1] === '^').map(s => +s.split(',')[1].split('/')[0]);
  ok(tops.length === 2 && tops.every(y => y >= 26) && looks.big[0] > looks.big[1], 'вверх лук у плеча, а не над головой; у лучника Б лук крупнее: ' + looks.out + ' | лук ' + looks.big);
  await page.tap('#look'); ok(await page.evaluate(() => CRYPT.Hero.look === 'b' && document.getElementById('look').textContent === 'Лучник: Б'), 'кнопка переключает лучника'); await shot('9-b');
  await page.tap('#look');

  // Живая стрельба на экране. Касание круга — один выстрел; палец лежит на круге — стреляет подряд.
  const hits = () => page.evaluate(() => CRYPT.Targets.list[0].hits);
  await page.evaluate(() => { CRYPT.Hero.place({ x: 300, y: 440 }); });
  const pad = await page.locator('#pad').boundingBox(), px = pad.x + 46, py = pad.y + 46;
  await page.touchscreen.tap(px + 20, py + 30); await page.waitForFunction(() => CRYPT.Hero.shot && !CRYPT.Hero.shot.loosed && CRYPT.Hero.shot.t > .3); await shot('6-draw');
  await page.waitForFunction(() => CRYPT.Bow.arrows.length); await shot('7-fly'); await page.waitForTimeout(250); await shot('8-hit'); await page.waitForTimeout(700);
  ok(await hits() === 1, 'касание круга — один выстрел, и он попадает в чучело');
  await page.mouse.move(px, py); await page.mouse.down(); await page.waitForTimeout(2300); await page.mouse.up(); await page.waitForTimeout(500);
  const held = await hits(); ok(held >= 4 && held <= 5, 'палец лежит на круге — стреляет подряд: ещё ' + (held - 1));

  const x0 = await page.evaluate(() => { CRYPT.Hero.place({ x: 352, y: 450 }); return CRYPT.Hero.x; });
  await page.keyboard.down('KeyD'); await page.waitForTimeout(300); await shot('4-walk'); await page.keyboard.up('KeyD');
  ok(await page.evaluate(() => CRYPT.Hero.x) > x0 + 10, 'герой идёт с клавиатуры');
  await page.waitForTimeout(200); await page.keyboard.press('Space'); await page.waitForTimeout(900); ok(await hits() === held + 1, 'пробел — выстрел');
  const x1 = await page.evaluate(() => CRYPT.Hero.x);
  await page.mouse.move(px, py); await page.mouse.down(); await page.mouse.move(px - 40, py); await page.waitForTimeout(500);
  ok(await page.evaluate(() => CRYPT.Hero.x) < x1 - 10, 'герой идёт с круга'); await page.mouse.up(); await page.waitForTimeout(700);
  ok(await hits() === held + 1 && await page.evaluate(() => !CRYPT.Hero.shot), 'ходьба кругом — не выстрел, и после отпускания тоже');
  await page.setViewportSize({ width: 1280, height: 720 }); await page.waitForTimeout(600); await shot('5-wide');
  ok(!bad.length, 'без ошибок в консоли' + (bad.length ? ': ' + bad.slice(0, 5).join(' | ') : ''));
  await b.close(); srv.close();
});
