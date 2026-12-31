// Проверка крипты в браузере: node crypt/test.js [папка для снимков]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' }, out = process.argv[2];
const srv = http.createServer((q, r) => fs.readFile(path.join(__dirname, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]), (e, b) =>
  e ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': MIME[path.extname(q.url)] || 'text/html' }).end(b)));
const ok = (c, m) => { if (!c) { console.error('ОШИБКА:', m); process.exitCode = 1; } else console.log('ок:', m); };

srv.listen(0, async () => {
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
  const bad = []; page.on('console', m => /error|warning/.test(m.type()) && !/fonts\.g|ERR_/.test(m.text()) && bad.push(m.text())); page.on('pageerror', e => bad.push(String(e)));
  page.on('response', r => r.status() === 404 && !r.url().includes('favicon') && bad.push('404 ' + r.url()));
  const shot = n => out && page.screenshot({ path: path.join(out, n + '.png') });
  await page.goto(`http://localhost:${srv.address().port}/?room=arena&archer&pad=tap`); await page.waitForFunction(() => window.CRYPT); await page.evaluate(() => { UI.scheme("tap"); CRYPT.Bow.see(null); }); await page.evaluate(() => { CRYPT.Bow.spread.k = 0; CRYPT.Bow.mode('old'); }); // тесты проверяют ядро на прежнем лучнике, без случайного разброса
  await page.waitForTimeout(400); await shot('1-start');

  // --- Стрельба: комната считается ровными шагами без отрисовки ---
  const bow = await page.evaluate(() => {
    CRYPT.pause = true;
    const { Hero, Bow, Targets } = CRYPT, all = Targets.list.slice(), [A] = all, res = {};
    const fresh = (x, y, face = [1, 0], targets = all) => { Targets.list.length = 0; Targets.list.push(...targets); for (const f of all) { f.hits = 0; f.arrows.length = 0; } Bow.reset(); Hero.look = 'a'; Hero.place({ x, y }); Hero.face = face; Hero.side = 1; Hero.view = 'front'; };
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

    // Направление: 16 сторон без цели. Стрела летит туда, куда смотрел герой; поза — ближайшая опорная; вверх он стоит спиной к нам.
    // Стрела на тетиве и стрела в полёте — одна прямая: стартует оттуда, где лежала, и с линии не сходит (отклонение в точках экрана).
    res.dirs = []; res.off = 0;
    const world = (x, y) => [Hero.x + x * (Hero.flipped() ? -1 : 1), Hero.y + y], track = (i, want) => {
      let p = null, n = null, off = 0, a = null;
      run(40, j => ({ hit: j === 0 }), () => {
        if (Hero.shot && !Hero.shot.loosed) { const b = Hero.bow(); p = b.p; n = world(...Bow.nocked(b.hx, b.hy, b.p)); }
        a = Bow.arrows[0] || a; if (!a || a.lie || !Bow.arrows.length) return;
        const [x, y] = Bow.seen(a), r = a.deg * Math.PI / 180; off = Math.max(off, Math.abs((x - n[0]) * Math.sin(r) - (y - n[1]) * Math.cos(r)), a.way < 9 ? Math.hypot(x - n[0], y - n[1]) - a.way : 0);
      });
      const real = p && (Hero.flipped() ? 180 - p.real : p.real), d = a && ((a.deg - real) % 360 + 540) % 360 - 180, turn = p && Math.abs(((p.P.at - p.real) % 360 + 540) % 360 - 180);
      res.off = Math.max(res.off, off); res.turn = Math.max(res.turn || 0, turn || 0);
      if (!a || Math.abs(d) > 1 || off > 1 || turn > 16 || p.P.view !== Hero.view || want && !want(a, p)) res.dirs.push(i + ':' + (p && p.P.id) + '/' + off.toFixed(1));
    };
    for (let i = 0; i < 16; i++) {
      const q = (i * 22.5 + 11) * Math.PI / 180, face = [Math.cos(q), -Math.sin(q)]; fresh(352, 470, face, []);
      track(i, a => Math.abs(a.dx - face[0]) < 1e-9 && Math.abs(a.dy - face[1]) < 1e-9 && Hero.side === Math.sign(face[0]));
    }
    // То же по чучелу с 12 сторон: линия от стрелы на тетиве проходит через середину чучела, и стрела попадает.
    for (let i = 0; i < 12; i++) {
      const q = (i * 30 + 7) * Math.PI / 180, was = A.hits; fresh(A.x + Math.cos(q) * 90, A.y + Math.sin(q) * 90, [1, 0], [A]);
      track('чучело' + i, a => { const r = a.deg * Math.PI / 180; return Math.abs((A.x - a.sx) * Math.sin(r) - (A.y - A.heart - a.sy) * Math.cos(r)) < 1; });
      if (A.hits !== 1) res.dirs.push('мимо' + i);
    }
    // Лук не прыгает: от шага к шагу кулак с луком сдвигается не больше чем на несколько точек — при подъёме, смене кадров,
    // выстрелах подряд, уходе после выстрела и смене цели на противоположную.
    const [, B] = all; let jump = 0, last = null;
    // Считаем шаги, где герой целится или только что целился и не развернулся зеркально; бег с опущенным луком — обычные кадры бега.
    const watch = () => { const b = Hero.bow(), [x, y] = world(b.hx, b.hy), on = !!Hero.shot;
      if (last && last[2] === Hero.side && (on || last[3])) jump = Math.max(jump, Math.hypot(x - last[0], y - last[1]) - Math.hypot(Hero.vx, Hero.vy) / 60); last = [x, y, Hero.side, on]; };
    fresh(290, 398); last = null; run(100, () => ({ hit: true }), watch); run(30, () => ({ mx: -1 }), watch); run(40, () => ({ hit: true }), watch);
    fresh(A.x - 40, A.y + 80, [1, 0], [A]); last = null; run(30, () => ({ hit: true }), watch); run(50, () => ({ mx: 1 }), watch); run(60, () => ({ hit: true }), watch); // цель была справа вверху, стала слева вверху
    res.jump = jump; jump = 0;
    fresh((A.x + B.x) / 2, (A.y + B.y) / 2 + 6, [1, 0], [A, B]); last = null; run(30, () => ({ hit: true }), watch); const first = Hero.side; run(40, () => ({ mx: -first }), watch); run(60, () => ({ hit: true }), watch);
    res.flip = jump; res.swap = first !== Hero.side;
    // Выстрелы подряд: лук между ними не опускается, тело не возвращается к кадру «поднял».
    fresh(290, 398); const steps = []; run(110, () => ({ hit: true }), () => steps.push(Hero.shot ? Hero.pose().step : -1));
    res.chain = steps.slice(24).every(s => s > 0); res.cycle = steps.slice(0, 40).filter((s, i, a) => s !== a[i - 1]).join('');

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
  ok(!bow.dirs.length, `стрела на тетиве и в полёте — одна прямая (28 направлений): отклонение до ${bow.off.toFixed(2)} точки; поза повёрнута к цели, недоворот до ${bow.turn.toFixed(1)}°` + (bow.dirs.length ? ', не так ' + bow.dirs : ''));
  ok(bow.jump < 13 && bow.swap && bow.flip < 20, `лук не прыгает при подъёме, выстрелах подряд, уходе и смене цели: за шаг сдвигается не больше ${bow.jump.toFixed(1)} точки; при развороте на 180° — ${bow.flip.toFixed(1)}`);
  ok(bow.chain && bow.cycle === '0123', 'кадры выстрела: поднял, тянет, натянул, отпустил; между выстрелами подряд лук не опускается: ' + bow.cycle);
  ok(bow.keep === 'лук опущен,back,back,front,back,-1', 'после выстрела вверх герой не разворачивается к нам; вид меняет только ходьба: ' + bow.keep);
  ok(/^floor/.test(bow.stone) && parseInt(bow.stone.slice(6)) < 70, 'от колонны стрела отскакивает: ' + bow.stone);
  ok(/^wood/.test(bow.wood), 'в деревянную стойку стрела втыкается: ' + bow.wood);
  ok(/^floor/.test(bow.far) && parseInt(bow.far.slice(6)) > 250, 'мимо всего — падает на излёте: ' + bow.far);
  ok(bow.blind === '0.00,1.00', 'мишень за колонной герой не выбирает: ' + bow.blind);

  // Проверочный лучник: лук — жёсткое тело в пространстве. Стрела лежит от точки натяжения через опору точно по выстрелу,
  // размер лука в пространстве не зависит от стороны, летящая стрела начинает путь там, где лежала.
  const rig = await page.evaluate(() => {
    const { Hero, Bow, Targets } = CRYPT, all = Targets.list.slice(), K = SKINS.v.rig.ky, size = []; let off = 0, jump = 0, hid = 0;
    Targets.list.length = 0; Hero.look = 'v';
    const len = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2], (K * a[2] - a[1]) - (K * b[2] - b[1])); // из экрана и глубины обратно в пространство
    for (let a = -180; a < 180; a += 15) {
      const d = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]; Bow.reset(); Hero.place({ x: 300, y: 470 }); Hero.face = d;
      CRYPT.step(1 / 60, { mx: 0, my: 0, hit: true }); for (let i = 0; i < 22; i++) CRYPT.step(1 / 60, { mx: 0, my: 0, hit: false });
      const b = Hero.bow(), M = Bow.geometry(b.hx, b.hy, b.p), ax = Math.atan2(M.rest[1] - M.nock[1], M.rest[0] - M.nock[0]) * 180 / Math.PI;
      off = Math.max(off, Math.abs(((ax - a) % 360 + 540) % 360 - 180)); size.push(len(M.top, M.low)); hid += Math.hypot(M.G[0] - b.hx, M.G[1] - b.hy);
      const half = ARROWS.wood.at[0] * ARROWS.wood.scale, lay = [Hero.x + M.nock[0] + M.dir[0] * half, Hero.y + M.nock[1] + M.dir[1] * half];
      for (let i = 0; i < 3 && !Bow.arrows.length; i++) CRYPT.step(1 / 60, { mx: 0, my: 0, hit: false });
      const s = Bow.arrows[0]; jump = Math.max(jump, s ? Math.hypot(s.sx - lay[0], s.sy - lay[1]) : 99);
    }
    Targets.list.push(...all); Bow.reset(); Hero.look = 'a';
    return { off, jump, hid, min: Math.min(...size), max: Math.max(...size) };
  });
  ok(rig.off < .01 && rig.jump < .6 && rig.hid < 1e-6, `проверочный лучник: стрела на тетиве идёт от точки натяжения через опору точно по выстрелу (24 стороны, отклонение ${rig.off.toFixed(3)}°), рукоять в ладони, в полёт стрела уходит с того же места (сдвиг ${rig.jump.toFixed(2)} точки)`);
  ok(rig.max - rig.min < .01, `проверочный лучник: лук в пространстве одного размера с любой стороны — ${rig.min.toFixed(2)}…${rig.max.toFixed(2)} точки между концами`);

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
  ok(await page.evaluate(() => !document.querySelector('#hp, #dead, .arm') && !CRYPT.Foes.list.length && !CRYPT.Foes.trial && CRYPT.Hero.hp === CRYPT.Hero.max), 'вне проверочного боя противников нет, здоровье героя полное, ячеек оружия нет');

  // Пропорции: стрела заметно короче лука, лук — ниже героя; кулак с луком в каждой позе не выше макушки (18) и не дальше вытянутой руки.
  const size = await page.evaluate(() => { const w = WEAPONS.bow, r = ARROWS[w.arrow]; return { arrow: r.at[0] * 2 * r.scale, bow: (w.tips[1][1] - w.tips[0][1]) * w.scale,
    grips: SKINS.cloth.aims.map(a => a.id + ':' + a.fist.every(([x, y]) => x > 20 && x < 76 && y > 18 && y < 52)).join() }; });
  ok(size.arrow < size.bow * .55 && size.bow < 56 && !/false/.test(size.grips), `стрела ${size.arrow.toFixed(0)}, лук ${size.bow.toFixed(0)} точек при росте героя около 55; хват в позах: ${size.grips}`);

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
