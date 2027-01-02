// Проверка зала №1 и Плевуна. NODE_PATH=$(npm root -g) node test-hall.js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'); let bad = 0;
const ok = (c, t) => { console.log((c ? '  ok  ' : 'ПЛОХО ') + t); if (!c) bad++; };
const srv = http.createServer((q, r) => fs.readFile(path.join(__dirname, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': { '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' }[path.extname(q.url.split('?')[0])] || 'text/html' }).end(b); }));
srv.listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => (m.type() === 'error' && !/fonts|ERR_/.test(m.text()) || /Нет тайла/.test(m.text())) && errs.push(m.text()));
  await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.CRYPT && CRYPT.Hero.soul);
  const r = await p.evaluate(() => {
    CRYPT.pause = true; const { Hero, Foes, Room, Bow } = CRYPT, S = 1 / 60, no = { mx: 0, my: 0, hit: false }, R = {};
    const run = (n, inp = no, each) => { for (let i = 0; i < n; i++) { CRYPT.step(S, typeof inp === 'function' ? inp(i) : inp); if (each && each(i)) return i; } return -1; };
    // --- Зал ---
    R.place = [CRYPT.place, Foes.trial, Room.w, Room.h, Foes.list.length];
    const G = 8, f = (x, y) => !Room.blocked(x * G, y * G), seen = new Set(['36,60']), Q = [[36, 60]]; let cells = 0;
    while (Q.length) { const [x, y] = Q.pop(); for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + c); if (!seen.has(k) && f(x + a, y + c)) { seen.add(k); Q.push([x + a, y + c]); } } }
    for (let y = 0; y < 72; y++) for (let x = 0; x < 72; x++) if (f(x, y)) cells++; R.reach = [seen.size, cells];
    R.free = [1, 2, 3, 4].flatMap(n => { Foes.start(n); return [[Hero.x, Hero.y], ...Foes.list.map(q => [q.x, q.y])]; }).every(([x, y]) => !Room.blocked(x, y, 11, 5));
    const auto = i => ({ mx: 0, my: 0, hit: !!Bow.target() }), asleep = () => Foes.list.every(q => q.state === 'idle');
    Foes.start(4); let shots = 0; run(600, auto, () => { shots += Bow.arrows.length; }); R.calm = asleep(); Hero.place({ x: 288, y: 470 }); run(600, auto, () => { shots += Bow.arrows.length; }); R.look = asleep() && !shots && !Hero.shot; // десять секунд в проёме и десять — в шаге внутри: никто не проснулся, лук молчит
    Foes.start(4); run(30); R.sight = Foes.list.every(q => Bow.visible({ x: q.x - 12, y: q.y }) && Bow.visible({ x: q.x + 12, y: q.y }) && !CRYPT.props.some(o => o.high && o.y > q.y && Math.abs(o.x - q.x) < 32 && o.y - 104 < q.y));
    run(150, { mx: 0, my: -1, hit: false }, () => Foes.list.some(q => q.state === 'notice')); R.woke = Foes.list.filter(q => q.state === 'notice').length;
    { Foes.start(3); const way = [[288, 508], [214, 446], [208, 300], [262, 180], [288, 142]]; let k = 0; run(900, () => { const [x, y] = way[k], d = Math.hypot(x - Hero.x, y - Hero.y); if (d < 5 && k < 4) k++; return { mx: (x - Hero.x) / (d || 1), my: (y - Hero.y) / (d || 1), hit: false }; }, () => CRYPT.near && CRYPT.near.exit); R.sneak = !!CRYPT.near && Foes.list[0].state === 'idle'; }
    const chest = () => CRYPT.props.find(q => /^chest/.test(q.art)), door = CRYPT.props.find(q => q.exit);
    Foes.start(4); Hero.place({ x: 430, y: 354 }); run(2); R.nearChest = CRYPT.near === chest(); CRYPT.act(); R.found = CRYPT.found; R.open = chest().art; Hero.place({ x: 288, y: 142 }); run(2); R.nearDoor = CRYPT.near === door; const live = Foes.list.length; CRYPT.act(); R.left = CRYPT.leaving > 0 && live === 2;
    run(170); R.again = [CRYPT.found, chest().art, Foes.list.length, Hero.y]; // зал начался заново
    Foes.start(1); Foes.list[0].hp = 1; Hero.place({ x: 288, y: 370 }); run(400, auto); R.quiet = Foes.list.length === 0 && Foes.trial === 1; // бой сам не повторяется
    // --- Обнаружение: покой → заметил → погоня
    { const lone = (see = 180, fair = false) => { Foes.start(1); const f = Foes.list[0]; f.see = see; f.fair = fair; return f; }; let f = lone(); Hero.place({ x: 288, y: 350 }); const seq = [], x0 = f.x, y0 = f.y; let moved = 0, t = 0;
      run(60, no, () => { if (seq[seq.length - 1] !== f.state) seq.push(f.state); if (f.state === 'notice') { t++; moved = Math.max(moved, Math.hypot(f.x - x0, f.y - y0)); } }); R.notice = [seq.join(), t / 60, moved];
      f = lone(); run(5); const was = f.state; Bow.arrows.push({ x: f.x, y: f.y + 14, dx: 0, dy: -1, v: 440, dmg: 1, head: false, way: 0, max: 200, sx: f.x, sy: f.y, ux: 0, uy: -1, deg: -90, life: 0, t: 0, lie: null, kind: Object.keys(ARROWS)[0] }); run(4); R.shotWakes = [was, f.state];
      f = lone(); f.x = 224; f.y = 290; Hero.place({ x: 224, y: 190 }); run(30); R.behind = f.state; // между ними колонна
      Foes.start(4); const [a, b] = Foes.list; b.see = 1; Hero.place({ x: 288, y: 340 }); run(60); R.alone = [a.state, b.state]; // один проснулся — второй сам по себе
      f = lone(180, true); f.x = 480; f.y = 380; Hero.place({ x: 260, y: 380 }); run(60); const off = [Bow.visible(f), f.state]; Hero.place({ x: 400, y: 380 }); run(60); R.fair = [...off, f.state !== 'idle'];
      // проснулся — за краем экрана не отстаёт
      run(200, no, () => f.state === 'chase'); f.x = 484; f.y = 356; Hero.place({ x: 100, y: 440 }); run(50); const out = !Bow.visible(f), st = f.state, d0 = Math.hypot(f.x - Hero.x, f.y - Hero.y); run(60); R.chases = [out, st, d0 - Math.hypot(f.x - Hero.x, f.y - Hero.y) > 40];
      // спящего лук не трогает, проснувшегося — сразу; прежнее правило включается
      f = lone(0); Hero.place({ x: 288, y: 350 }); run(3); const sl = !!Bow.target(); Bow.calm = false; const old = Bow.target() === f; Bow.calm = true; f.see = 180; run(2); R.bow = [sl, old, f.state, Bow.target() === f];
      // случайная стрела ранит и будит спящего за пределами обзора
      f = lone(0); run(2); const h0 = f.hp; Bow.arrows.push({ x: f.x, y: f.y + 30, dx: 0, dy: -1, v: 440, dmg: 5, head: false, way: 0, max: 200, sx: f.x, sy: f.y, ux: 0, uy: -1, deg: -90, life: 0, t: 0, lie: null, kind: Object.keys(ARROWS)[0] }); run(8); R.stray = [h0 - f.hp, f.state];
      // пока просыпается — лук натянут, но молчит; первая стрела — с началом погони. Режим «сразу» стреляет раньше.
      const first = hold => { Bow.hold = hold; f = lone(); Hero.place({ x: 288, y: 350 }); let at = '', up = false; run(90, auto, () => { if (f.state === 'notice' && Hero.shot) up = true; if (!at && Bow.arrows.length) at = f.state; }); Bow.hold = false; return [up, at]; }; R.hold = [...first(false), ...first(true)];
      // попадание не обрывает пробуждение: встаёт полные 0,6 с с любого расстояния и получает за это время не больше одной стрелы
      R.whole = [80, 110, 170].map(d => { f = lone(); f.x = 288; Hero.place({ x: 288, y: f.y + d }); let w = 0, hits = 0; run(90, auto, () => { if (f.state === 'notice') { w++; hits = f.hits; } }); return [Math.round(w / 6) / 10, hits]; });
      // один уже идёт, другой ближе и только просыпается — стреляет в идущего
      Foes.start(4); const [c, e] = Foes.list; c.state = 'chase'; c.x = 288; c.y = 210; e.state = 'notice'; e.t = 0; e.x = 330; e.y = 300; Hero.place({ x: 288, y: 350 }); Bow.hold = true; R.first = Bow.target() === c; Bow.hold = false; R.near = Bow.target() === e;
      // Плевун: за колонной спит, на виду поворачивается, потом начинает бой; во время пробуждения не плюёт
      Foes.start(3); Foes.list[0].see = 0; Foes.list[0].x = 480; const z = Foes.spawn('spit', 224, 290); Hero.place({ x: 224, y: 190 }); run(30); const hid = z.state; z.x = 288; z.y = 250; Hero.place({ x: 200, y: 400 }); const sq = []; run(60, no, () => { if (sq[sq.length - 1] !== z.state) sq.push(z.state); }); R.spitSees = [hid, ...sq.slice(0, 2), z.dir[0] < 0]; }
    // --- Толпа: обход соседей
    { const cover = (a, c) => Math.max(0, 1 - Math.abs(a.x - c.x) / 26) * Math.max(0, 1 - Math.abs(a.y - c.y) / 56), place = CRYPT.place;
      CRYPT.enter('hordeopen', 1); const [a, c] = Foes.list; Hero.place({ x: 352, y: 540 }); a.x = 352; a.y = 400; a.state = 'windup'; a.windup = 9; a.t = 0; c.x = 352; c.y = 300; let m = 0, side = 0, t = 0; const x0 = a.x, y0 = a.y; // первый стоит на пути
      run(360, no, () => { if (c.state !== 'chase') return true; m = Math.max(m, cover(a, c)); side = Math.max(side, Math.abs(c.x - 352)); t++; }); R.pass = [c.state, m, side, a.x === x0 && a.y === y0, t / 60];
      // одна клетка в ширину: пятеро проходят гуськом и все доходят
      ROOMS.test = { name: 'проход', main: 1, map: ['#########', '#.......#', '#.......#', '####.####', '####.####', '####.####', '#.......#', '#.......#', '#########'], start: { x: 288, y: 490 }, props: [], fights: [null, { name: 'пятеро', hero: [288, 490], at: [[250, 110], [330, 110], [288, 150], [200, 150], [380, 150]] }] };
      CRYPT.enter('test', 1); const came = new Set(); run(900, no, () => { for (const f of Foes.list) if (f.y > 400) came.add(f); return came.size === 5; }); R.file = [came.size, Foes.list.length];
      // впятером на простор: ни рывков, ни потери скорости
      CRYPT.enter('hordeopen', 3); let way = 0, full = 0, bad = 0, n = 0; const P = new Map(); Hero.hp = Hero.max; run(150, no, () => { for (const f of Foes.list) { const q = P.get(f); if (q && f.state === 'chase' && Math.hypot(f.x - Hero.x, f.y - Hero.y) > 90) { way += Math.hypot(f.x - q[0], f.y - q[1]); full += f.speed / 60; } P.set(f, [f.x, f.y]); } const L = Foes.list; let k = 0; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) k = Math.max(k, cover(L[i], L[j])); n++; if (k > .6) bad++; }); R.horde = [way / full, bad / n];
      delete ROOMS.test; CRYPT.enter(place, 4); }
    // --- Плевун --- одиночный на просторе
    CRYPT.enter('open', 1); const put = (x, y, hx = 352, hy = 540) => { Foes.start(1); Bow.reset(); Hero.place({ x: hx, y: hy }); const q = Foes.list[0]; q.x = x; q.y = y; run(1); Hero.hp = Hero.max; return q; };
    let q = put(352, 390), t0 = -1, t1 = -1, lock = null, hit = -1; run(400, no, i => { if (q.state === 'windup' && t0 < 0) t0 = i; if (q.state === 'strike' && t1 < 0) t1 = i; if (Hero.hp < Hero.max && hit < 0) hit = i; return hit >= 0; }); R.time = [(t1 - t0) / 60, (hit - t1) / 60, Hero.max - Hero.hp];
    run(60); R.once = Hero.max - Hero.hp; // одна капля — одно попадание
    q = put(352, 390); run(400, i => q.aim && q.state === 'windup' ? { mx: 1, my: 0, hit: false } : no, () => Spit.log.floor + Spit.log.stone + Spit.log.hero > 0); R.dodge = [Spit.log.hero, Spit.log.floor + Spit.log.stone]; // шаг в сторону после закрепления
    q = put(352, 390); run(400, no, () => q.state === 'windup'); const h0 = q.hp; for (const st of ['windup', 'strike', 'recover']) { run(200, no, () => q.state === st); const h = q.hp; Bow.arrows.push({ x: q.x, y: q.y + 14, dx: 0, dy: -1, v: 440, dmg: 1, head: false, kind: 'plain', way: 0, max: 200, sx: q.x, sy: q.y, ux: 0, uy: -1, deg: -90, life: 0, t: 0, lie: null, kind: Object.keys(ARROWS)[0] }); run(4); (R.vuln = R.vuln || []).push(h - q.hp); }
    R.keeps = Spit.log.shots; // стрелы не сбили плевок
    // Капля и Мертвец на пути
    q = put(352, 390); run(400, no, () => q.state === 'windup'); const m = Foes.spawn('dead', 352, 470); m.state = 'idle'; m.see = 0; run(120, no, () => Spit.log.foe); R.shield = [Spit.log.foe, m.hp === m.max || m.hp === FOES.dead.hp, Hero.hp === Hero.max];
    q = put(352, 390); { q.state = 'chase'; q.t = 0; const d = Foes.spawn('dead', 352, 470); d.state = 'idle'; d.see = 0; let w = 0; run(40, no, () => { if (q.state === 'windup') w = 1; }); R.holds = !w; } // пока на линии свой — не раздувается
    // Капля и колонна
    CRYPT.enter('spits', 1); Hero.place({ x: 338, y: 490 }); q = Foes.list[0]; q.x = 338; q.y = 360; Spit.drops.push({ f: q, x: 338, y: 380, dx: 0, dy: 1, way: 0, t: 0, z: 20 }); run(60); R.pillar = [Spit.log.stone, Spit.log.hero];
    // Двое не начинают разом; вне экрана не плюют
    let gap = 9, last = -9, off = 0; for (let k = 0; k < 6; k++) { CRYPT.enter('open', 2); for (const e of Foes.list) e.state = 'chase'; const st = new Map(); last = -9; run(600, no, i => { Hero.hp = Hero.max; for (const e of Foes.list) { if (e.state === 'windup' && st.get(e) !== 'windup') { gap = Math.min(gap, (i - last) / 60); last = i; if (!Bow.visible(e)) off++; } st.set(e, e.state); } }); } R.gap = gap; R.off = off;
    // Обнаружение в залах с Плевунами: на пороге все спят и видны; вглубь — просыпаются не разом; за 220, за колонной и за краем экрана спят
    R.sleep = []; for (const room of ['spits', 'open']) for (let n = 1; n < 6; n++) { CRYPT.enter(room, n); const see = Foes.list.every(f => Bow.visible(f) && Bow.visible({ x: f.x, y: f.y - 36 }) && !Room.blocked(f.x, f.y, 10, 5)); run(600); const still = Foes.list.every(f => f.state === 'idle'), w = []; let hurt = 0; CRYPT.enter(room, n); run(900, () => ({ mx: 0, my: Hero.y > 200 ? -1 : 0, hit: false }), i => { Foes.list.forEach((f, k) => { if (f.state !== 'idle' && w[k] === undefined) w[k] = i / 60; }); if (!hurt && Hero.hp < Hero.max) hurt = i / 60; }); R.sleep.push([see, still, Math.min(...w), Math.max(...w), w.length === Foes.list.length, hurt]); }
    { CRYPT.enter('spits', 1); const at = (x, y, hx, hy) => { Foes.start(1); Hero.place({ x: hx, y: hy }); const f = Foes.list[0]; f.x = x; f.y = y; for (let i = 0; i < 60; i++) CRYPT.step(1 / 60, no); return f.state; }; R.edge = [at(288, 240, 288, 470), at(288, 260, 288, 470), at(224, 200, 224, 290), at(490, 480, 300, 480)]; }
    { // Плевун спит обвисшим и почти не шевелится; заметив, только поднимается и не становится выше обычного; после гибели героя обратно не падает
      CRYPT.enter('spits', 1); const f = Foes.list[0], A = f.art, n = () => Spit.frame(f, A, (a, k, t) => { const T = a.times[k]; let i = 0; while (i < T.length - 1 && t >= (T[i] + T[i + 1]) / 2) i++; return a[k][0] + i; }, ''), tall = i => -A.cut[f.view][i][5], seen = new Set(), up = [];
      run(330, no, () => { seen.add(n()); }); const low = tall(A.sleep[0]), stand = tall(A.idle[0]); Hero.place({ x: 288, y: f.y + 200 }); run(40, no, () => { if (f.state === 'notice') up.push([f.t, tall(n())]); });
      const lie = -A.cut[f.view][A.die[0] + A.die[1] - 1][5]; R.heap = [seen.size, low / stand, low / lie, Math.max(...up.map(q => q[1])) / stand, up[up.length - 1][1] / stand, up.slice(1).every((q, i) => q[1] >= up[i][1] - 1)]; f.state = 'idle'; R.heap.push(n() !== A.sleep[0]); }
    return R;
  });
  ok(r.place.join() === 'hall,4,576,576,2', 'игра начинается с Погребального зала: 9×9 клеток, основной вариант, два Мертвеца');
  ok(r.reach[0] === r.reach[1], `весь пол доступен (${r.reach.join(' из ')})`); ok(r.free, 'герой и враги во всех вариантах стоят на свободных местах');
  ok(r.sleep.every(q => q[0] && q[1]), 'залы с Плевунами: с порога все видны с головой, и пока герой стоит — все спят'); ok(r.sleep.every(q => q[4] && q[2] > .3 && q[5] > 1.9), 'вглубь — просыпаются все; первый через ' + Math.min(...r.sleep.map(q => q[2])).toFixed(1) + ' с, урон не раньше ' + Math.min(...r.sleep.map(q => q[5])).toFixed(1) + ' с');
  ok(r.edge[0] === 'idle' && r.edge[1] !== 'idle' && r.edge[2] === 'idle' && r.edge[3] === 'idle', 'Плевун: с 230 спит, с 210 просыпается, за колонной и за краем экрана спит: ' + r.edge.join());
  ok(r.heap[0] === 2 && r.heap[1] < .82 && r.heap[2] > 1.25 && r.heap[3] <= 1.05 && r.heap[4] > .9 && r.heap[5] && r.heap[6], `Плевун спит обвисшим: ${Math.round(r.heap[1] * 100)}% роста, в ${r.heap[2].toFixed(1)} раза выше убитого; поднимается плавно и не выше обычного (${Math.round(r.heap[3] * 100)}%)`);
  ok(r.calm && r.woke > 0, 'в проёме героя не замечают; пошёл вглубь — заметили'); 
  ok(r.notice[0] === 'notice,chase' && Math.abs(r.notice[1] - .6) < .03 && r.notice[2] === 0, `заметил — ${r.notice[1].toFixed(2)} с стоит и поднимает голову, потом идёт`); ok(r.shotWakes.join() === 'idle,chase', 'стрела будит сразу');
  ok(r.behind === 'idle', 'за колонной героя не видно'); ok(r.alone.join() === 'chase,idle', 'проснулся один — второй не просыпается'); ok(r.fair.join() === 'false,idle,true', 'режим «на экране»: за краем экрана не замечает, на экране — замечает');
  ok(r.nearChest && r.found === 1 && r.open === 'chest-open', 'сундук открывается и при живых врагах');
  ok(r.look, 'у входа можно стоять и осматриваться: никто не просыпается, лук молчит'); ok(r.sight, 'оба врага целиком видны с порога');
  ok(r.chases.join() === 'true,chase,true', 'проснувшийся преследует и за краем экрана ' + r.chases); ok(r.bow.join() === 'false,true,notice,true', 'спящего лук не трогает, в момент обнаружения — уже цель'); ok(r.stray.join() === '5,chase', 'случайная стрела ранит спящего и будит');
  ok(r.hold.join() === 'true,notice,true,chase', 'лук стреляет сразу, как враг начал просыпаться; проба «ждёт» — с началом погони ' + r.hold); ok(r.whole.every(w => w[0] === .6 && w[1] <= 1), 'попадание не обрывает пробуждение ' + r.whole); ok(r.first && r.near, 'цель — ближайший'); ok(r.spitSees.join() === 'idle,notice,chase,true', 'Плевун: за преградой спит, на виду поворачивается, потом бой ' + r.spitSees);
  ok(r.pass[0] === 'windup' && r.pass[1] < .6 && r.pass[2] > 16 && r.pass[3], `стоящего на пути обходит сбоку и бьёт: отошёл на ${r.pass[2].toFixed(0)}, закрыл ${(r.pass[1] * 100).toFixed(0)}%, тот не сдвинут`); ok(r.file.join() === '5,5', 'через проход в одну клетку проходят все пятеро ' + r.file); ok(r.horde[0] > .93 && r.horde[1] < .15, `толпа не теряет скорости: ${(r.horde[0] * 100).toFixed(0)}%, сливаются ${(r.horde[1] * 100).toFixed(0)}% времени`);
  ok(r.sneak, 'левым путём до выхода можно дойти, не разбудив стража сундука'); ok(r.nearDoor && r.left, 'выйти можно, не убивая всех'); ok(r.again.join() === '0,chest,2,566', 'после выхода зал начинается заново'); ok(r.quiet, 'после победы бой сам не повторяется');
  ok(Math.abs(r.time[0] - .8) < .04 && r.time[2] === 8, `подготовка ${r.time[0].toFixed(2)} с, капля летит 150 точек ${r.time[1].toFixed(2)} с, урон ${r.time[2]}`); ok(r.once === 8, 'одна капля бьёт один раз');
  ok(r.dodge[0] === 0 && r.dodge[1] > 0, 'шаг в сторону после закрепления направления спасает'); ok(r.vuln.every(v => v === 1), 'уязвим в подготовке, плевке и восстановлении'); ok(r.keeps >= 1, 'стрела не сбивает плевок');
  ok(r.shield[0] === 1 && r.shield[1] && r.shield[2], 'капля разбивается о Мертвеца и не ранит его'); ok(r.holds, 'пока Мертвец на линии, Плевун не плюёт'); ok(r.pillar.join() === '1,0', 'капля разбивается о колонну');
  ok(r.gap >= .7, `двое не раздуваются разом (не чаще ${r.gap.toFixed(2)} с)`); ok(r.off === 0, 'из-за края экрана не плюёт'); ok(!errs.length, 'ошибок нет ' + errs.slice(0, 2));
  console.log(bad ? `Ошибок: ${bad}` : 'Всё хорошо'); await b.close(); srv.close(); process.exitCode = bad ? 1 : 0;
});
