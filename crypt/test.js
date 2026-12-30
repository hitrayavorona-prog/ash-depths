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
    await page.evaluate(id => { [CRYPT.Hero.x, CRYPT.Hero.y] = SPOT[id]; }, id); await page.waitForTimeout(700); await shot('2-' + id + '-before');
    await page.tap('#act'); await page.waitForTimeout(1000);
    ok(await page.evaluate(() => CRYPT.Hero.outfit) === id, 'надет комплект ' + id); await shot('3-' + id);
  }
  await page.tap('#slot-cloth'); await page.waitForTimeout(900);
  ok(await page.evaluate(() => CRYPT.Hero.outfit) === 'cloth', 'ячейкой можно надеть прежнюю одежду');

  const x0 = await page.evaluate(() => { CRYPT.Hero.x = 352; CRYPT.Hero.y = 380; return CRYPT.Hero.x; });
  await page.keyboard.down('KeyD'); await page.waitForTimeout(300); await shot('4-walk'); await page.keyboard.up('KeyD');
  ok(await page.evaluate(() => CRYPT.Hero.x) > x0 + 10, 'герой идёт с клавиатуры');
  const x1 = await page.evaluate(() => CRYPT.Hero.x);
  await page.mouse.move(200, 400); await page.mouse.down(); await page.mouse.move(150, 400); await page.waitForTimeout(300);
  ok(await page.evaluate(() => CRYPT.Hero.x) < x1 - 10, 'герой идёт с джойстика'); await page.mouse.up();
  await page.setViewportSize({ width: 1280, height: 720 }); await page.waitForTimeout(600); await shot('5-wide');
  ok(!bad.length, 'без ошибок в консоли' + (bad.length ? ': ' + bad.slice(0, 5).join(' | ') : ''));
  await b.close(); srv.close();
});
