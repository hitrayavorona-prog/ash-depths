// Проверки отзывчивости стрельбы: node test-fire.js. Сравнивает новый и прежний режим.
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; fs.readFile(path.join(__dirname, u === '/' ? 'index.html' : u), (e, b) => e ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'text/html' }).end(b)); });
let bad = 0; const ok = (c, m) => { console.log((c ? 'ок: ' : 'ОШИБКА: ') + m); if (!c) bad++; };
srv.listen(0, async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }), page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.goto(`http://localhost:${srv.address().port}/?room=arena&pad=tap`); await page.waitForFunction(() => window.CRYPT && CRYPT.Foes && CRYPT.Hero.soul); await page.evaluate(() => CRYPT.Bow.see(null)); // расчёты идут без кадров, камера за героем не успевает: видимость цели проверяет test-pad.js
  const logic = mode => page.evaluate(mode => {
    CRYPT.pause = true; const { Foes, Hero, Bow, Room } = CRYPT, S = 1 / 60, res = {}; Bow.mode(mode); Bow.spread.k = 0; Foes.start(0);
    const idle = { mx: 0, my: 0, hit: false }, fire = { mx: 0, my: 0, hit: true }, run = (n, inp = idle, each) => { for (let i = 0; i < n; i++) { CRYPT.step(S, typeof inp === 'function' ? inp(i) : inp); if (each && each(i) === false) return i + 1; } return n; };
    const still = () => { Hero.place({ x: 260, y: 400 }); Bow.reset(); Bow.journal.length = 0; run(30); };
    // команда → выстрел; темп при удержании
    still(); let n0 = Bow.arrows.length; res.toLoose = +(run(60, i => i ? idle : fire, () => Bow.arrows.length === n0) * S).toFixed(3);
    still(); const at = []; let was = 0; run(240, fire, i => { const e = Bow.journal.filter(q => q.loose).length; if (e > was) { was = e; at.push(i); } }); res.cycle = +((at[at.length - 1] - at[0]) / (at.length - 1) * S).toFixed(3); res.dmg = WEAPONS[Hero.weapon].shot.dmg;
    // натяжение и готовность в миг спуска
    still(); let pull = 0, readyAfter = 9; run(60, fire, () => { if (Hero.shot && !Hero.shot.loosed) pull = Hero.pose().pull; else if (Hero.shot && Hero.shot.loosed && readyAfter === 9) { readyAfter = Bow.ready(); return false; } }); res.sync = { натяжениеПередСпуском: +pull.toFixed(2), готовностьСразуПосле: +readyAfter.toFixed(2) };
    { const e = Bow.journal[0]; res.phases = { поднятие: +(e.pull.g - e.accept.g).toFixed(3), натяжение: +(e.loose.g - e.pull.g).toFixed(3), полёт: e.hit ? +(e.hit.g - e.loose.g).toFixed(3) : null }; }
    // касание перешло в движение: выстрела нет ни сразу, ни позже
    still(); n0 = Bow.journal.filter(q => q.loose).length; run(4, fire); const prep = !!Hero.shot; run(6, { mx: 1, my: 0, hit: false }); run(90); res.cancel = { готовился: prep, выстреловПосле: Bow.journal.filter(q => q.loose).length - n0 };
    // короткая команда во время восстановления не теряется (без движения)
    still(); run(30, fire, () => !Bow.journal.some(q => q.loose)); n0 = Bow.journal.filter(q => q.loose).length; run(1, fire); run(90); res.buffer = Bow.journal.filter(q => q.loose).length - n0;
    // остаточный разбег: бежал, отпустил, сразу команда
    still(); run(40, { mx: 1, my: 0, hit: false }); res.inertia = +(run(40, fire, () => !Hero.shot) * S).toFixed(3); const x0 = Hero.x; run(20, fire); res.slide = +Math.abs(Hero.x - x0).toFixed(1);
    // цель держится всё натяжение
    { Foes.start(3); Hero.place({ x: 352, y: 400 }); const [A, B] = Foes.list; for (const f of Foes.list) { f.state = 'recover'; f.t = -99; } A.x = 452; A.y = 400; B.x = 222; B.y = 400; Bow.reset(); run(3, fire); const first = Hero.shot.tgt === A || (Hero.shot.to && Hero.shot.to[0] > 352); B.x = 300; let hitA = A.hits, hitB = B.hits; run(40); res.lock = { вПервую: A.hits - hitA, воВторую: B.hits - hitB }; Foes.start(0); }
    // без метаний: двое на почти равном расстоянии, ближний то один, то другой — стрелы идут в одного
    { Foes.start(3); Hero.place({ x: 352, y: 500 }); const [A, B] = Foes.list; for (const f of Foes.list) { f.state = 'recover'; f.t = -99; } A.y = B.y = 500; Bow.reset(); let order = '', ha = 0, hb = 0;
      run(200, fire, i => { A.x = 452 + (i % 40 < 20 ? 6 : -6); B.x = 252; if (A.hits > ha) { ha = A.hits; order += 'А'; } if (B.hits > hb) { hb = B.hits; order += 'Б'; } return Foes.list.includes(A) && Foes.list.includes(B); }); res.finish = order; Foes.start(0); }
    // смена цели: вторая ближе на 10 % — стреляет в прежнюю; на 20 % — следующий выстрел уже в неё
    { Foes.start(3); Hero.place({ x: 352, y: 500 }); const [A, B] = Foes.list; for (const f of Foes.list) { f.state = 'recover'; f.t = -99; f.hp = f.max = 999; } A.x = 452; B.x = 152; A.y = B.y = 500; Bow.reset(); const next = () => { run(90, fire, () => !(Hero.shot && Hero.shot.loosed)); run(90, fire, () => !(Hero.shot && !Hero.shot.loosed)); return Hero.shot.tgt === A ? 'А' : 'Б'; }; res.swap = [next()]; B.x = 262; res.swap.push(next()); B.x = 272; res.swap.push(next()); Foes.start(0); }
    // последний враг убит: начатый по нему выстрел в пустоту не уходит (автоатака стреляет, только пока есть цель)
    { Foes.start(1); Hero.place({ x: 300, y: 500 }); const f = Foes.list[0]; f.x = 400; f.y = 500; f.state = 'recover'; f.t = -99; Bow.reset(); Bow.journal.length = 0; run(300, () => ({ mx: 0, my: 0, hit: !!Bow.target() }), () => !Foes.won); const n = Bow.journal.filter(q => q.loose).length; run(120, () => ({ mx: 0, my: 0, hit: !!Bow.target() })); res.after = { выстреловДоПобеды: n, после: Bow.journal.filter(q => q.loose).length - n, летитСтрел: Bow.arrows.filter(a => !a.lie).length }; Foes.start(0); }
    // дуга готовности за цикл при стрельбе подряд
    { still(); const ks = []; let looses = 0, seen = 0; run(120, fire, () => { const n = Bow.journal.filter(q => q.loose).length; if (n > seen) { seen = n; looses++; ks.push('|'); } ks.push(Bow.ready()); }); const a = ks.indexOf('|', ks.indexOf('|') + 1), b0 = ks.lastIndexOf('|', a - 1); const cyc = ks.slice(b0 + 1, a);
      res.ring = { передСпуском: +cyc[cyc.length - 1].toFixed(2), послеСпуска: +cyc[0].toFixed(2), растётБезСкачков: cyc.every((v, i) => !i || v >= cyc[i - 1] - 1e-9 && v - cyc[i - 1] < .06) }; }
    return res;
  }, mode);
  // настоящее касание: время по часам от касания до принятия и до выстрела
  const cdp = await ctx.newCDPSession(page);
  const touch = async (mode, holdMs) => { await page.evaluate(m => { CRYPT.pause = false; CRYPT.Bow.mode(m); CRYPT.Foes.start(0); Hero.place({ x: 260, y: 400 }); CRYPT.Bow.journal.length = 0; }, mode); await page.waitForTimeout(700);
    const r = await page.evaluate(() => { const q = document.getElementById('pad').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r[0], y: r[1] }] }); await page.waitForTimeout(holdMs); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(900);
    return page.evaluate(() => { const e = CRYPT.Bow.journal[0]; return e && e.touch ? { принято: Math.round(e.accept.real - e.touch.real), выстрел: e.loose ? Math.round(e.loose.real - e.touch.real) : null, попадание: e.hit ? Math.round(e.hit.real - e.touch.real) : null, выстрелов: CRYPT.Bow.journal.filter(q => q.loose).length } : { нетЗаписи: true, выстрелов: CRYPT.Bow.journal.length }; }); };
  // настоящее касание от момента, когда палец лёг: для прежнего режима запись «касание» ставится при отпускании, поэтому меряем и по часам теста
  const fromDown = async (mode, holdMs) => { await page.evaluate(m => { CRYPT.pause = false; CRYPT.Bow.mode(m); CRYPT.Foes.start(0); Hero.place({ x: 260, y: 400 }); CRYPT.Bow.journal.length = 0; }, mode); await page.waitForTimeout(700);
    const r = await page.evaluate(() => { const q = document.getElementById('pad').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
    const t0 = await page.evaluate(() => performance.now()); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r[0], y: r[1] }] }); await page.waitForTimeout(holdMs); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(900);
    return page.evaluate(t0 => { const e = CRYPT.Bow.journal[0]; return e && e.loose ? Math.round(e.loose.real - t0) : null; }, t0); };
  const N = await logic('new'), O = await logic('old');
  console.log('новый  ', JSON.stringify(N)); console.log('прежний', JSON.stringify(O));
  const tapN = await touch('new', 60), tapO = await touch('old', 60), dN = await fromDown('new', 60), dO = await fromDown('old', 60), hN = await fromDown('new', 500), hO = await fromDown('old', 500);
  console.log('касание 60 мс: новый', JSON.stringify(tapN), 'прежний', JSON.stringify(tapO)); console.log(`от момента, когда палец лёг, до выстрела: короткое касание — новый ${dN} мс, прежний ${dO} мс; палец держат — новый ${hN} мс, прежний ${hO} мс`);
  // бои в обоих режимах: бот из test-foes
  const fights = mode => page.evaluate(mode => { CRYPT.pause = true; const { Foes, Hero, Room, Bow } = CRYPT; Bow.mode(mode); Bow.spread.k = 0;
    return [1, 2, 3, 4].map(trial => { Foes.start(trial); const dt = 1 / 60; let t = 0, last = [0, 0], hold = 0, flee = false;
      while (t < 90 && !Foes.won && !Foes.down) { let inp = { mx: 0, my: 0, hit: true }; const near = Math.min(...Foes.list.map(f => Math.hypot(f.x - Hero.x, f.y - Hero.y))); if (near < 92) flee = true; else if (near > 150) flee = false;
        if (flee) { if ((hold -= dt) <= 0) { let best = last, bs = -1e9; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, dx = Math.cos(a), dy = Math.sin(a); if ([14, 40, 70].some(far => Room.blocked(Hero.x + dx * far, Hero.y + dy * far))) continue;
              const X = Hero.x + dx * 70, Y = Hero.y + dy * 70, s = Math.min(...Foes.list.map(f => Math.hypot(f.x - X, f.y - Y))) + (Math.min(X - 64, 640 - X, 90) + Math.min(Y - 192, 576 - Y, 90)) * .5 + (dx * last[0] + dy * last[1]) * 10; if (s > bs) { bs = s; best = [dx, dy]; } } last = best; hold = .2; } inp = { mx: last[0], my: last[1], hit: false }; }
        CRYPT.advance(dt, inp); t += dt; }
      return { победа: Foes.won && !Foes.down, урон: Foes.taken, секунд: +t.toFixed(1) }; }); }, mode);
  let FN = await fights('new'); for (let i = 0; i < 2 && !FN.every(q => q.победа && !q.урон); i++) FN = await fights('new'); // бот изредка ошибается сам (чисто 77–78 раз из 90 и до, и после правок) — до трёх попыток
  const FO = await fights('old'); console.log('бои, новый  ', JSON.stringify(FN)); console.log('бои, прежний', JSON.stringify(FO));
  ok(Math.abs(N.toLoose - .2) < .02 && Math.abs(O.toLoose - .4) < .02, `от команды до выстрела: новый ${N.toLoose} с, прежний ${O.toLoose} с`);
  ok(Math.abs(N.cycle - O.cycle) < .005 && N.dmg === O.dmg, `скорострельность и урон те же: выстрел каждые ${N.cycle} / ${O.cycle} с, урон ${N.dmg}`);
  ok(Math.abs(N.phases.поднятие - .05) < .02 && Math.abs(N.phases.натяжение - .15) < .02, `новые фазы: поднятие ${N.phases.поднятие} с, натяжение ${N.phases.натяжение} с`);
  ok(N.sync.натяжениеПередСпуском > .9 && N.sync.готовностьСразуПосле < .1, `в миг спуска тетива натянута на ${N.sync.натяжениеПередСпуском}, индикатор готовности падает до ${N.sync.готовностьСразуПосле}`);
  ok(N.cancel.готовился && N.cancel.выстреловПосле === 0, `касание перешло в движение — выстрела нет ни сразу, ни позже (прежний режим: ${O.cancel.выстреловПосле} выстр.)`);
  ok(N.buffer === 1, 'короткая команда во время восстановления не теряется');
  ok(N.inertia <= .02, `после бега подготовка начинается за ${N.inertia} с (прежний режим: ${O.inertia} с); героя при этом протащило на ${N.slide} точки`);
  ok(N.lock.вПервую === 1 && N.lock.воВторую === 0, `цель держится всё натяжение: вторая подошла ближе, стрела ушла в первую (прежний режим: в первую ${O.lock.вПервую}, во вторую ${O.lock.воВторую})`);
  ok(/^(ААА|БББ)/.test(N.finish), `при равных расстояниях не мечется: порядок попаданий ${N.finish} (прежний режим: ${O.finish})`);
  ok(N.swap.join('') === 'ААБ', `переходит на ближнего при разнице больше 15 %: ${N.swap}`);
  ok(N.after.после === 0, `после гибели последнего врага выстрелов нет (до победы ${N.after.выстреловДоПобеды}, после ${N.after.после})`);
  ok(N.ring.передСпуском > .95 && N.ring.послеСпуска < .08 && N.ring.растётБезСкачков, `дуга готовности: перед спуском ${N.ring.передСпуском}, сразу после ${N.ring.послеСпуска}, растёт ровно`);
  ok(tapN.принято <= 40 && tapN.выстрелов === 1, `настоящее касание, новый режим: принято через ${tapN.принято} мс, выстрел через ${tapN.выстрел} мс`);
  ok(hN < hO - 250, `палец держат: новый стреляет через ${hN} мс, прежний через ${hO} мс`);
  ok(FN.every(q => q.победа && !q.урон), 'новый режим: бот проходит четыре боя без урона за ' + FN.map(q => q.секунд).join(' / ') + ' с');
  ok(!errs.length, 'ошибок страницы нет ' + errs.slice(0, 2).join(' | '));
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
});
