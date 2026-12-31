// Проверки схем управления: node test-pad.js. Настоящие касания, часы настоящие.
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; fs.readFile(path.join(__dirname, u === '/' ? 'index.html' : u), (e, b) => e ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'text/html' }).end(b)); });
let bad = 0; const ok = (c, m) => { console.log((c ? 'ок: ' : 'ОШИБКА: ') + m); if (!c) bad++; };
srv.listen(0, async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }), page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.goto(`http://localhost:${srv.address().port}/?room=arena&pad=tap`); await page.waitForFunction(() => window.CRYPT && CRYPT.Foes && CRYPT.Hero.soul);
  const cdp = await ctx.newCDPSession(page), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), wait = ms => page.waitForTimeout(ms);
  const set = (scheme, x = 290, y = 480) => page.evaluate(a => { CRYPT.Bow.mode('new'); UI.scheme(a[0]); CRYPT.Foes.start(0); CRYPT.Hero.place({ x: a[1], y: a[2] }); CRYPT.Bow.reset(); CRYPT.Bow.journal.length = 0; }, [scheme, x, y]).then(() => wait(500));
  const shots = () => page.evaluate(() => CRYPT.Bow.journal.filter(q => q.loose).length), pos = () => page.evaluate(() => [CRYPT.Hero.x, CRYPT.Hero.y]);
  const X = 150, Y = 520; // палец далеко от нарисованного круга: в автоатаке круг должен встать под него
  // --- автоатака
  let n; await set('auto'); await wait(1500); const autoStand = await shots();
  await T('touchStart', X, Y); await T('touchMove', X, Y - 40); await wait(600); n = await shots(); await wait(500); const autoWalk = await shots() - n; await T('touchEnd'); await wait(900); const autoStop = await shots() - n;
  await set('auto', 90, 250); await wait(1200); const autoNoTarget = await shots();
  await set('auto'); await page.evaluate(() => CRYPT.Foes.start(3)); await wait(300); n = await shots(); await wait(2500); const autoFoes = await shots() - n, hits = await page.evaluate(() => CRYPT.Foes.list.reduce((s, f) => s + f.hits, 0) + CRYPT.Foes.gone.length * 3);
  // --- касание (текущая): вне круга не работает, на круге стреляет
  await set('tap'); await T('touchStart', X, Y); await wait(500); await T('touchEnd'); const tapOut = await shots();
  const pad = await page.evaluate(() => { const q = document.getElementById('pad').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }); await T('touchStart', pad[0], pad[1]); await wait(60); await T('touchEnd'); await wait(600); const tapIn = await shots();
  ok(autoStand >= 2 && autoWalk === 0 && autoStop >= 1, `авто: стоя у цели стреляет сам (${autoStand} за 1,5 с), на ходу — нет, остановился — снова стреляет`);
  ok(autoNoTarget === 0, 'авто: без цели в пределах дальности не стреляет');
  ok(autoFoes >= 2, `авто: по мертвецам стреляет сам (${autoFoes} выстрела за 2,5 с)`);
  ok(tapOut === 0 && tapIn === 1, 'касание: вне круга не стреляет, по кругу — один выстрел');
  const sight = await page.evaluate(() => { const F = CRYPT.Foes, H = CRYPT.Hero, S = 1 / 60, idle = { mx: 0, my: 0, hit: false }; UI.scheme('auto'); F.start(1); H.place({ x: 200, y: 520 }); const f = F.list[0]; f.state = 'recover'; f.t = -999; f.hp = f.max = 999;
    for (let i = 0; i < 90; i++) CRYPT.step(S, idle); const c = CRYPT.cam, w = innerWidth / c.scale; // камера встала
    f.x = c.x + w + 14; f.y = 520; const far = Math.round(f.x - H.x), out = !CRYPT.Bow.target(); f.x = c.x + w - 30; const inn = CRYPT.Bow.target() === f; F.start(0); return { far, out, inn, range: WEAPONS[H.weapon].shot.range }; });
  ok(sight.out && sight.inn && sight.far < sight.range, 'цель за краем экрана (в ' + sight.far + ' точках, дальность ' + sight.range + ') лук не берёт, на экране — берёт');
  await set('auto', 100, 520); await page.evaluate(() => { CRYPT.Foes.start(0); for (const f of CRYPT.Targets.list) f.hidden = true; CRYPT.Bow.reset(); }); // цели нет на экране
  const autoTap = await page.evaluate(async () => { const n0 = CRYPT.Bow.journal.length; return n0; }); await page.touchscreen.tap(195, 500); await page.waitForTimeout(500); await page.touchscreen.tap(300, 650); await page.waitForTimeout(700);
  const autoTap2 = await page.evaluate(() => ({ n: CRYPT.Bow.journal.length, shot: !!CRYPT.Hero.shot, arrows: CRYPT.Bow.arrows.length }));
  ok(autoTap2.n === autoTap && !autoTap2.shot && !autoTap2.arrows, 'авто: касания экрана и круга выстрела не дают');
  ok(!errs.length, 'ошибок страницы нет ' + errs.slice(0, 2).join(' | '));
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
});
