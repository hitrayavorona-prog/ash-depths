// Проверки схем управления: node test-pad.js. Настоящие касания, часы настоящие.
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; fs.readFile(path.join(__dirname, u === '/' ? 'index.html' : u), (e, b) => e ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'text/html' }).end(b)); });
let bad = 0; const ok = (c, m) => { console.log((c ? 'ок: ' : 'ОШИБКА: ') + m); if (!c) bad++; };
srv.listen(0, async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }), page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.goto(`http://localhost:${srv.address().port}/`); await page.waitForFunction(() => window.CRYPT && CRYPT.Foes && CRYPT.Hero.soul);
  const cdp = await ctx.newCDPSession(page), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), wait = ms => page.waitForTimeout(ms);
  const set = (scheme, x = 290, y = 480) => page.evaluate(a => { CRYPT.Bow.mode('new'); UI.scheme(a[0]); CRYPT.Foes.start(0); CRYPT.Hero.place({ x: a[1], y: a[2] }); CRYPT.Bow.reset(); CRYPT.Bow.journal.length = 0; }, [scheme, x, y]).then(() => wait(500));
  const shots = () => page.evaluate(() => CRYPT.Bow.journal.filter(q => q.loose).length), pos = () => page.evaluate(() => [CRYPT.Hero.x, CRYPT.Hero.y]);
  const X = 150, Y = 520; // палец далеко от нарисованного круга: в новых схемах круг должен встать под него
  // --- курок
  await set('trigger'); await T('touchStart', X, Y); await wait(700); const hold = await shots(); // палец лёг и лежит в середине
  const p0 = await pos(); await T('touchMove', X + 40, Y); await wait(500); const p1 = await pos(), walkShots = await shots() - hold;
  const t0 = Date.now(); await T('touchMove', X + 2, Y); let back = await shots(); while (await shots() === back && Date.now() - t0 < 1500) await wait(10); const backMs = Date.now() - t0; await wait(700); const cont = await shots() - back;
  let n = await shots(); await T('touchMove', X + 40, Y); await wait(250); n = await shots(); await T('touchMove', X, Y); await wait(30); await T('touchMove', X - 40, Y); await wait(500); const pass = await shots() - n; // через середину без задержки
  n = await shots(); await T('touchEnd'); await wait(700); const rel = await shots() - n; await wait(800); const after = await shots() - n;
  await set('trigger'); await T('touchStart', X, Y); await T('touchMove', X + 14, Y); await wait(400); const small = await pos(); await T('touchEnd'); await wait(300);
  // --- автоатака
  await set('auto'); await wait(1500); const autoStand = await shots();
  await T('touchStart', X, Y); await T('touchMove', X, Y - 40); await wait(600); n = await shots(); await wait(500); const autoWalk = await shots() - n; await T('touchEnd'); await wait(900); const autoStop = await shots() - n;
  await set('auto', 90, 250); await wait(1200); const autoNoTarget = await shots();
  await set('auto'); await page.evaluate(() => CRYPT.Foes.start(3)); await wait(300); n = await shots(); await wait(2500); const autoFoes = await shots() - n, hits = await page.evaluate(() => CRYPT.Foes.list.reduce((s, f) => s + f.hits, 0) + CRYPT.Foes.gone.length * 3);
  // --- касание (текущая): вне круга не работает, на круге стреляет
  await set('tap'); await T('touchStart', X, Y); await wait(500); await T('touchEnd'); const tapOut = await shots();
  const pad = await page.evaluate(() => { const q = document.getElementById('pad').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }); await T('touchStart', pad[0], pad[1]); await wait(60); await T('touchEnd'); await wait(600); const tapIn = await shots();
  ok(hold >= 1, `курок: палец лёг в любом месте экрана и лежит — стреляет подряд (${hold} за 0,7 с)`);
  ok(p1[0] - p0[0] > 30 && walkShots === 0, `курок: сдвинул палец — идёт (${Math.round(p1[0] - p0[0])} точек), не стреляет`);
  ok(backMs < 450 && cont >= 1, `курок: вернул палец в середину, не отрывая — выстрел через ${backMs} мс, дальше стреляет подряд`);
  ok(pass === 0, 'курок: смена направления через середину выстрела не даёт');
  ok(rel === 1 && after === 1, 'курок: отпустил палец после ходьбы — один выстрел, потом тишина');
  ok(small[0] - 290 > 8, `курок: для ходьбы хватает сдвига на 14 точек экрана (герой прошёл ${Math.round(small[0] - 290)})`);
  ok(autoStand >= 2 && autoWalk === 0 && autoStop >= 1, `авто: стоя у цели стреляет сам (${autoStand} за 1,5 с), на ходу — нет, остановился — снова стреляет`);
  ok(autoNoTarget === 0, 'авто: без цели в пределах дальности не стреляет');
  ok(autoFoes >= 2, `авто: по мертвецам стреляет сам (${autoFoes} выстрела за 2,5 с)`);
  ok(tapOut === 0 && tapIn === 1, 'касание: вне круга не стреляет, по кругу — один выстрел');
  ok(!errs.length, 'ошибок страницы нет ' + errs.slice(0, 2).join(' | '));
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
});
