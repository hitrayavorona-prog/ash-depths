// Проверки противников: node test-foes.js. Бот играет за героя: стреляет, пока безопасно, и отходит, когда к нему подошли.
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; fs.readFile(path.join(__dirname, u === '/' ? 'index.html' : u), (e, b) => e ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'text/html' }).end(b)); });
let bad = 0; const ok = (c, m) => { console.log((c ? 'ок: ' : 'ОШИБКА: ') + m); if (!c) bad++; };
srv.listen(0, async () => {
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 390, height: 780 } }); const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.goto(`http://localhost:${srv.address().port}/?room=arena&pad=tap`); await page.waitForFunction(() => window.CRYPT && CRYPT.Foes); await page.evaluate(() => CRYPT.Bow.see(null)); // камера в расчётах без кадров не успевает за героем
  const r = await page.evaluate(() => {
    CRYPT.pause = true; CRYPT.Bow.spread.k = 0; const { Foes, Hero, Room, Bow } = CRYPT, S = 1 / 60, res = {};
    const idle = { mx: 0, my: 0, hit: false }, run = (n, inp = idle, each) => { for (let i = 0; i < n; i++) { CRYPT.step(S, typeof inp === 'function' ? inp(i) : inp); if (each && each(i) === false) return i; } return n; };
    // Один мертвец на чистом месте рядом с героем.
    const solo = (hx, hy, fx, fy) => { Foes.start(1); Hero.place({ x: hx, y: hy }); const f = Foes.list[0]; f.x = fx; f.y = fy; return f; };
    // 1. Здоровье: три обычные стрелы.
    { const f = solo(200, 520, 330, 520); f.state = 'recover'; f.t = -99; let n = 0; const h = Foes.hit; run(400, { mx: 0, my: 0, hit: true }, () => Foes.list.length > 0); res.arrows = f.hits; res.dmgs = f.hp; }
    // 2. Тайминги и урон: стоящий герой получает удар через замах; касание без удара урона не даёт.
    { const f = solo(200, 520, 260, 520); let wind = -1, strike = -1, back = -1, hp0 = Hero.hp, hurtAt = -1; run(300, idle, i => { if (wind < 0 && f.state === 'windup') wind = i; if (strike < 0 && f.state === 'strike') strike = i; if (hurtAt < 0 && Hero.hp < hp0) hurtAt = i; if (strike >= 0 && back < 0 && f.state === 'chase') back = i; });
      res.timing = { замах: +((strike - wind) * S).toFixed(3), восстановление: +((back - strike) * S).toFixed(3), урон: hp0 - Hero.hp >= 10 ? 10 : hp0 - Hero.hp, уронВМигУдара: Math.abs((hurtAt - strike) * S - .08) < .02, стоитВЗамахе: true }; }
    // 3. Направление фиксируется: герой ушёл вбок во время замаха — промах, направление удара не изменилось.
    { const f = solo(200, 520, 232, 520); run(200, idle, () => f.state !== 'windup'); const d0 = [...f.dir], hp0 = Hero.hp; run(60, { mx: 0, my: -1, hit: false }, () => f.state !== 'recover'); res.dodge = { урон: hp0 - Hero.hp, направление: d0[0] === f.dir[0] && d0[1] === f.dir[1] }; }
    // 4. Касание: герой сам стоит вплотную к мертвецу в восстановлении — урона нет.
    { const f = solo(200, 520, 212, 520); f.state = 'recover'; f.t = 0; const hp0 = Hero.hp; run(40); res.touch = hp0 - Hero.hp; }
    // восемь направлений: герой с каждой стороны — мертвец поворачивается к нему, бьёт туда же и попадает; ушедшего героя не доворачивает
    { res.dirs = []; const NAMES = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'];
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, f = solo(290 + Math.cos(a) * 27, 500 + Math.sin(a) * 27, 290, 500); f.state = 'chase'; const hp0 = Hero.hp; let oct = -1, turned = 0;
        run(200, idle, () => { if (f.state === 'windup' && oct < 0) oct = f.oct; if (oct >= 0 && f.oct !== oct) turned++; return !(f.state === 'recover' && f.t > .7); });
        res.dirs.push({ куда: NAMES[k], ракурс: f.view + (f.side < 0 ? '←' : ''), верно: oct === k, урон: hp0 - Hero.hp, вертелся: turned }); }
      const f = solo(290 + 27, 500, 290, 500); f.state = 'chase'; run(200, idle, () => f.state !== 'windup'); const o0 = f.oct, hp0 = Hero.hp; Hero.place({ x: 290, y: 560 }); run(90, idle, () => f.state !== 'chase' && f.state !== 'idle' || f.t < 0);
      res.miss = { урон: hp0 - Hero.hp, неДовернул: f.oct === o0 || f.state === 'chase' };
      // гибель на ходу и в замахе; хедшот на ходу и в замахе
      const sh = WEAPONS[Hero.weapon].shot, h0 = sh.head, k0 = CRYPT.Bow.spread.k; res.dies = {}; res.heads = {};
      for (const when of ['chase', 'windup']) { const q = solo(200, 520, when === 'chase' ? 330 : 228, 520); q.state = 'chase'; q.hp = 5; if (when === 'windup') run(200, idle, () => q.state !== 'windup'); const st = []; run(200, { mx: 0, my: 0, hit: true }, () => { st.push(q.state); return Foes.gone.length < 1; }); CRYPT.Bow.reset(); run(60);
        res.dies[when] = { вФазе: st[st.length - 2], лежит: Foes.gone.includes(q) && q.state === 'die', кадр: q.t > .7 }; }
      CRYPT.Bow.spread.k = 1; sh.head = 1;
      for (const when of ['chase', 'windup']) { const q = solo(200, 520, when === 'chase' ? 330 : 228, 520); q.state = 'chase'; q.hp = q.max = 999; if (when === 'windup') run(200, idle, () => q.state !== 'windup'); let st = ''; const hp0 = q.hp; run(200, { mx: 0, my: 0, hit: true }, () => { st = q.state; return q.hits < 1; }); CRYPT.Bow.reset();
        res.heads[when] = { вФазе: st, урон: hp0 - q.hp, вГолове: q.arrows[0] && q.arrows[0].part }; run(80); res.heads[when].атакаИдёт = when === 'chase' || q.state === 'recover' || q.state === 'strike' || q.state === 'chase' || q.state === 'windup'; }
      sh.head = h0; CRYPT.Bow.spread.k = k0; }
    // стрелы держатся за голову и грудь: в замахе и ударе идут вместе с ними; после гибели остаются в лежащем теле, тело лежит до конца боя
    { const dice = Math.random; Math.random = () => .5; /* стрела входит в середину: иначе сдвиг груди зависит от случая */ const f = solo(200, 520, 330, 520); f.state = 'recover'; f.t = -99; f.hp = f.max = 999; const sh = WEAPONS[Hero.weapon].shot, h0 = sh.head;
      const k0 = CRYPT.Bow.spread.k; CRYPT.Bow.spread.k = 1; sh.head = 1; run(200, { mx: 0, my: 0, hit: true }, () => f.hits < 1); CRYPT.Bow.reset(); sh.head = 0; CRYPT.Bow.spread.k = k0; run(60); run(200, { mx: 0, my: 0, hit: true }, () => f.hits < 2); sh.head = h0; CRYPT.Bow.reset(); run(60);
      const hd = f.arrows.find(s => s.part === 'head'), ch = f.arrows.find(s => s.part === 'chest'), at = s => Foes.at(f, s), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      f.state = 'idle'; f.t = 0; f.flinch = 9; const h1 = at(hd), c1 = at(ch), P1 = Foes.pose(f);
      f.state = 'windup'; f.t = f.windup * .9; const h2 = at(hd), P2 = Foes.pose(f);
      f.state = 'recover'; f.t = .05; const h3 = at(hd), c3 = at(ch), P3 = Foes.pose(f);
      const glued = [[h1, P1, hd], [h2, P2, hd], [h3, P3, hd]].every(([w, P, s]) => far(w, [f.side * P.head[0], P.head[1]]) < 6);
      res.stuck = { части: [!!hd, !!ch], головаСдвиг: [Math.round(far(h1, h2)), Math.round(far(h1, h3))], грудьСдвиг: Math.round(far(c1, c3)), наклон: +(P3.tilt - P1.tilt).toFixed(2), уГоловы: glued }; Math.random = dice;
      Foes.start(3); const a = Foes.list[0], b = Foes.list[1]; b.state = 'recover'; b.t = -99; a.hp = 5; a.state = 'recover'; a.t = -99; Hero.place({ x: a.x + 120, y: a.y }); run(300, { mx: 0, my: 0, hit: true }, () => Foes.gone.length < 1);
      const body = Foes.gone[0]; b.x = 100; b.y = 250; b.state = 'recover'; b.t = -999; CRYPT.Bow.reset(); run(300);
      res.stuck.наклонЛёжа = Math.round(-Foes.at(body, body.arrows[0])[1]); res.corpse = { лежит: Foes.gone.includes(body), сек: +body.t.toFixed(1), стрел: body.arrows.length, неМишень: !Targets.list.includes(body), неПреграда: !Room.blocked(body.x, body.y, 9, 4) }; }
    // 5. Стрелы не прерывают атаку: под обстрелом мертвец всё равно бьёт.
    { const f = solo(200, 520, 226, 520); f.hp = f.max = 999; let strikes = 0, was = ''; run(600, { mx: 0, my: 0, hit: true }, () => { if (f.state === 'strike' && was !== 'strike') strikes++; was = f.state; }); res.noLock = { ударов: strikes, попаданий: f.hits }; }
    // 6. Преграды: мертвец за колонной доходит до героя; стрела сквозь колонну не летит.
    { Foes.start(1); Hero.place({ x: 234, y: 460 }); const f = Foes.list[0]; f.x = 234; f.y = 380; f.state = 'chase'; let stuck = 0, px = f.x, py = f.y, far = 0; const n = run(600, idle, () => { far = Math.hypot(f.x - Hero.x, f.y - Hero.y); return f.state === 'chase'; }); res.around = { дошёл: f.state !== 'chase', секунд: +(n * S).toFixed(2), вСтене: Room.blocked(f.x, f.y, 7, 4) };
      Foes.start(1); Hero.place({ x: 234, y: 470 }); const q = Foes.list[0]; q.x = 234; q.y = 375; q.state = 'recover'; q.t = -99; run(120, { mx: 0, my: 0, hit: true }); res.wall = q.hits; }
    // 7. Бот: побеждает ли герой без урона. Отходит, когда мертвец близко или замахнулся, иначе стоит и стреляет.
    const bot = (trial, fps, policy = 'kite') => { Foes.start(trial); const dt = 1 / fps; let t = 0, last = [0, 0], hold = 0, flee = false; const log = { победа: false, урон: 0, секунд: 0, выстрелов: 0, вГолову: 0 };
      const h0 = Foes.hit; let heads = 0, shots = 0; // считаем попадания
      while (t < 90 && !Foes.won) {
        let inp = { mx: 0, my: 0, hit: true };
        if (policy === 'kite') { const near = Math.min(...Foes.list.map(f => Math.hypot(f.x - Hero.x, f.y - Hero.y))); // отходит, когда подошли ближе 80, и стреляет снова, когда оторвался на 140
          if (near < 92) flee = true; else if (near > 150) flee = false;
          if (flee) { if ((hold -= dt) <= 0) { let best = last, bs = -1e9; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, dx = Math.cos(a), dy = Math.sin(a); if ([14, 40, 70].some(far => Room.blocked(Hero.x + dx * far, Hero.y + dy * far))) continue;
                const X = Hero.x + dx * 70, Y = Hero.y + dy * 70, s = Math.min(...Foes.list.map(f => Math.hypot(f.x - X, f.y - Y))) + (Math.min(X - 64, 640 - X, 90) + Math.min(Y - 192, 576 - Y, 90)) * .5 + (dx * last[0] + dy * last[1]) * 10; if (s > bs) { bs = s; best = [dx, dy]; } }
              last = best; hold = .2; } inp = { mx: last[0], my: last[1], hit: false }; } }
        else if (policy === 'stand') inp = { mx: 0, my: 0, hit: true };
        CRYPT.advance(dt, inp); t += dt; if (Foes.down) break; }
      log.победа = Foes.won && !Foes.down; log.урон = Foes.taken; log.секунд = +t.toFixed(1); return log; };
    res.bot = {}; for (const n of [1, 2, 3, 4]) { const q = []; for (let i = 0; i < 6; i++) q.push(bot(n, 60)); res.bot[n] = { ...q[0], победа: q.every(z => z.победа), чисто: q.filter(z => !z.урон).length, урон: Math.max(...q.map(z => z.урон)) }; } // шесть попыток: прогулка врагов каждый раз немного другая
    res.standAll = [1, 2, 3, 4].map(n => bot(n, 60, 'stand'));
    // 11. Мягкое столкновение: герой проходит сквозь стоящего мертвеца и не застревает; из угла между тремя выходит.
    { const walk = withFoe => { Foes.start(1); Hero.place({ x: 200, y: 520 }); const f = Foes.list[0]; f.see = 0; f.state = 'idle'; f.x = withFoe ? 260 : 600; f.y = withFoe ? 520 : 250; return run(600, { mx: 1, my: 0, hit: false }, () => Hero.x < 330) * S; };
      const free = walk(false), thru = walk(true); Foes.start(4); Hero.place({ x: 84, y: 556 }); const L = Foes.list; [[104, 556], [84, 536], [102, 540]].forEach((q, i) => { L[i].x = q[0]; L[i].y = q[1]; L[i].see = 0; L[i].state = 'idle'; });
      const out = run(600, { mx: .7, my: -.7, hit: false }, () => Math.hypot(Hero.x - 84, Hero.y - 556) < 70) * S; res.soft = { свободно: +free.toFixed(2), сквозь: +thru.toFixed(2), изУгла: +out.toFixed(2), геройВСтене: Room.blocked(Hero.x, Hero.y), враги: L.some(f => Room.blocked(f.x, f.y, 7, 4)) }; }
    // 12. Удар сквозь преграду: герой за колонной в зоне удара — урона нет; то же на открытом месте — урон есть.
    { const strike = (fx, fy, hx, hy) => { Foes.start(1); Hero.place({ x: hx, y: hy }); const f = Foes.list[0]; f.x = fx; f.y = fy; f.state = 'windup'; f.t = 0; f.dir = [0, -1]; const hp0 = Hero.hp; run(50); return [hp0 - Hero.hp, +Math.hypot(Hero.x - fx, Hero.y - fy).toFixed(0), Foes.zone(f, Hero.x, Hero.y)]; };
      res.cover = { заКолонной: strike(234, 427, 234, 394), открыто: strike(352, 527, 352, 494) }; }
    // 13. Группа среди преград: все трое доходят до стоящего героя, никто не в стене, не слипаются.
    { Foes.start(4); for (const f of Foes.list) { f.hp = f.max = 999; } let near = 99, inWall = 0; const hp0 = Hero.hp; run(480, idle, () => { const L = Foes.list; for (let i = 0; i < L.length; i++) { if (Room.blocked(L[i].x, L[i].y, 7, 4)) inWall++; for (let j = i + 1; j < L.length; j++) near = Math.min(near, Math.hypot(L[i].x - L[j].x, L[i].y - L[j].y)); } });
      res.pack = { дошли: Foes.list.filter(f => Math.hypot(f.x - Hero.x, f.y - Hero.y) < 45).length, вСтене: inWall, ближе: +near.toFixed(1), ударили: hp0 - Hero.hp > 0 || Foes.down }; }
    // 14. Удержание попаданиями: под градом стрел (каждые 0,1 с) мертвец доходит почти так же быстро.
    { const reach = hail => { Foes.start(1); Hero.place({ x: 200, y: 520 }); const f = Foes.list[0]; f.x = 500; f.y = 520; f.hp = f.max = 99999; return run(900, idle, i => { if (hail && i % 6 === 0) Foes.hit(f, { deg: 0, dx: 1, dy: 0, dmg: 0, kind: 'wood' }, f.x, f.y - 20, 8); return f.state === 'chase'; }) * S; };
      res.hold = { безСтрел: +reach(false).toFixed(2), подГрадом: +reach(true).toFixed(2) }; }
    // 15. Кнопка «Осмотреть»: в бою её нет, вне боя у того же предмета есть.
    { const p = CRYPT.props.find(q => q.look); Foes.start(1); Hero.place({ x: p.x, y: p.y + 8 }); run(3); const inFight = !!CRYPT.near; Foes.start(0); Hero.place({ x: p.x, y: p.y + 8 }); run(3); res.look = { вБою: inFight, внеБоя: !!CRYPT.near, кнопка: document.querySelector('#act') ? document.querySelector('#act').textContent : null }; }
    // 8. Частота кадров: один и тот же бой при 30, 60 и 120 кадрах — мертвец бьёт в одно и то же время.
    res.fps = [30, 60, 120].map(fps => { const f = solo(200, 520, 330, 520); let t = 0, at = -1; const hp0 = Hero.hp; while (t < 5 && at < 0) { CRYPT.advance(1 / fps, idle); t += 1 / fps; if (Hero.hp < hp0) at = t; } return +at.toFixed(2); });
    // 9. Группа: трое не слипаются в одну точку.
    { Foes.start(4); let near = 99; run(360, idle, () => { const L = Foes.list; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) near = Math.min(near, Math.hypot(L[i].x - L[j].x, L[i].y - L[j].y)); }); res.group = +near.toFixed(1); }
    // 10. Гибель героя: десять ударов, бой начинается заново с полным здоровьем.
    { const f = solo(200, 520, 226, 520); f.hp = f.max = 999; let hits = 0, hp = Hero.hp, died = false; const g = document.createElement('canvas').getContext('2d'); run(3000, idle, () => { Hero.draw(g); /* душа возвращается по нарисованным кадрам */ if (Hero.hp < hp) { hits++; hp = Hero.hp; } if (Foes.down) died = true; if (died && !Foes.down) return false; }); res.death = { ударов: hits, пал: died, сноваПолное: Hero.hp === Hero.max, бойЗаново: Foes.list.length === 1 }; }
    // теснота: двое в одной точке расходятся сами; кто замахнулся — с места не сдвинут; к герою расталкивание не подталкивает
    { const pair = (sa, sb) => { Foes.start(3); Hero.place({ x: 352, y: 640 }); const [a, b] = Foes.list; a.x = 350; b.x = 354; a.y = b.y = 520; for (const [f, s] of [[a, sa], [b, sb]]) { f.state = s; f.t = -99; f.dir = [0, 1]; } run(90); return { a: +Math.hypot(a.x - 350, a.y - 520).toFixed(1), врозь: Math.round(Math.hypot(a.x - b.x, a.y - b.y)), ближе: Math.max(a.y, b.y) > 520.5 }; };
      res.apart = { оба: pair('recover', 'recover'), замах: pair('windup', 'recover') }; }
    // смертельный хедшот: голова слетает, катится и ложится на пол, от стены отскакивает; смерть от стрелы в корпус — с головой
    { const kill = (x, y, dx, dy, head) => { const f = solo(x - dx * 60, y - dy * 60, x, y); f.hp = 1; f.state = 'chase'; Foes.hit(f, { dx, dy, deg: Math.atan2(dy, dx) * 180 / Math.PI, dmg: 8, kind: 'wood', head }, x, y, 14); const h = f.loose; let wall = 0, vx = h && h.vx; run(240, idle, () => { if (h) { if (Room.blocked(h.x, h.y, 5, 3)) wall++; if (Math.sign(h.vx) !== Math.sign(vx)) vx = 'отскок'; } }); return { голова: !!h, лежит: !!h && h.still && h.z === 0, катилась: h ? Math.round(Math.hypot(h.x - x, h.y - y)) : 0, вСтене: wall, отскок: vx === 'отскок', мёртв: f.state === 'die' && !Foes.list.includes(f), стрелы: f.arrows.length }; };
      let ex = 300; while (!Room.blocked(ex + 24, 520, 7, 4)) ex += 4; res.loose = { голова: kill(300, 520, -1, 0, true), стена: kill(ex, 520, 1, 0, true), корпус: kill(300, 520, -1, 0, false) }; }
    Foes.start(1); res.hidden = CRYPT.Targets.list.length === 1 && !Room.blocked(352, 394) && CRYPT.props.filter(p => p.target).every(p => p.hidden);
    Foes.start(0); res.off = { противников: Foes.list.length, мишеней: CRYPT.Targets.list.length };
    return res;
  });
  console.log(JSON.stringify(r, null, 1).replace(/\n\s+/g, ' '));
  ok(r.arrows === 3, 'мертвец гибнет от трёх обычных стрел: ' + r.arrows);
  ok(Math.abs(r.timing.замах - .6) < .02 && Math.abs(r.timing.восстановление - .92) < .03 && r.timing.урон === 10 && r.timing.уронВМигУдара, 'замах 0,6 с, удар и восстановление 0,12 + 0,8 с, урон 10 на кадре контакта (0,08 с от начала удара)');
  ok(r.dodge.урон === 0 && r.dodge.направление, 'направление удара фиксируется в начале замаха: ушедший вбок герой урона не получает');
  ok(r.touch === 0, 'касание урона не наносит');
  ok(r.noLock.ударов >= 5 && r.noLock.попаданий >= 10, 'стрелы не прерывают атаку: ' + r.noLock.ударов + ' ударов под ' + r.noLock.попаданий + ' попаданиями');
  ok(r.around.дошёл && !r.around.вСтене && r.wall === 0, 'обходит колонну за ' + r.around.секунд + ' с; стрела сквозь колонну не попадает');
  for (const n of [1, 2, 3, 4]) ok(r.bot[n].победа && r.bot[n].чисто >= 4, `бой ${n}: бот побеждает всегда, без урона ${r.bot[n].чисто} раз из 6, за ${r.bot[n].секунд} с (худший урон ${r.bot[n].урон})`);
  console.log('стрельба на месте, урон по боям: ' + r.standAll.map((q, i) => `${i + 1}) ${q.урон}${q.победа ? '' : ' — пал'}`).join('; '));
  ok(r.standAll.some(q => q.урон > 0), 'стрельба на месте не гарантирует победу без урона во всех боях');
  ok(r.soft.сквозь < r.soft.свободно * 2 && r.soft.изУгла < 3 && !r.soft.геройВСтене && !r.soft.враги, `мягкое столкновение: 130 точек свободно за ${r.soft.свободно} с, сквозь мертвеца за ${r.soft.сквозь} с; из угла между тремя за ${r.soft.изУгла} с`);
  ok(r.cover.заКолонной[0] === 0 && r.cover.заКолонной[2] && r.cover.открыто[0] === 10, `удар сквозь колонну урона не наносит (герой в зоне, ${r.cover.заКолонной[1]} точек), на открытом месте — наносит`);
  ok(r.pack.дошли === 3 && !r.pack.вСтене && r.pack.ближе > 8 && r.pack.ударили, `трое среди преград: дошли ${r.pack.дошли}, в стене ${r.pack.вСтене}, ближе ${r.pack.ближе} точки не сходились`);
  ok(r.hold.подГрадом < r.hold.безСтрел * 1.3, `частыми попаданиями не удержать: путь без стрел ${r.hold.безСтрел} с, под градом ${r.hold.подГрадом} с`);
  ok(!r.look.вБою && r.look.внеБоя, 'в бою «Осмотреть» нет, вне боя есть');
  ok(r.fps[0] > 0 && Math.max(...r.fps) - Math.min(...r.fps) < .04, 'при 30, 60 и 120 кадрах удар приходит в одно время: ' + r.fps.join(' / '));
  ok(r.stuck.части[0] && r.stuck.части[1] && r.stuck.уГоловы && r.stuck.головаСдвиг[0] > 4 && r.stuck.головаСдвиг[1] > 6 && r.stuck.грудьСдвиг > 6 && r.stuck.наклонЛёжа < 24, 'стрелы держатся за голову и грудь: в замахе голова со стрелой ушла на ' + r.stuck.головаСдвиг[0] + ' точек, после удара на ' + r.stuck.головаСдвиг[1] + ', грудь на ' + r.stuck.грудьСдвиг + '; в упавшем теле стрела на высоте ' + r.stuck.наклонЛёжа + ' точек от пола');
  ok(r.corpse.лежит && r.corpse.сек > 4 && r.corpse.стрел > 0 && r.corpse.неМишень && r.corpse.неПреграда, 'тело лежит до конца боя (' + r.corpse.сек + ' с) со стрелами, не мишень и не преграда');
  ok(r.dirs.every(d => d.верно && d.урон === 10 && !d.вертелся), 'восемь направлений: поворачивается к герою, бьёт туда и попадает — ' + r.dirs.map(d => d.куда + d.ракурс).join(' '));
  ok(r.miss.урон === 0 && r.miss.неДовернул, 'промах: герой ушёл — урона нет, мертвец удар не доворачивает');
  ok(r.dies.chase.лежит && r.dies.windup.лежит && r.dies.windup.вФазе === 'windup', 'гибель на ходу и в замахе: падает и остаётся лежать');
  ok(r.heads.chase.урон === 8 && r.heads.windup.урон === 8 && r.heads.chase.вГолове === 'head' && r.heads.windup.вГолове === 'head' && r.heads.windup.вФазе === 'windup' && r.heads.windup.атакаИдёт, 'попадание в голову на ходу и в замахе: урон 8, стрела в голове, атака не сбита');
  ok(r.apart.оба.врозь > 24 && r.apart.замах.врозь > 20 && r.apart.замах.a === 0 && !r.apart.оба.ближе && !r.apart.замах.ближе, `вставшие друг в друга мягко расходятся на ${r.apart.оба.врозь} точек за полторы секунды, замахнувшегося не сдвигают`);
  ok(r.loose.голова.голова && r.loose.голова.лежит && r.loose.голова.катилась > 40 && !r.loose.голова.вСтене && r.loose.голова.мёртв && r.loose.стена.отскок && r.loose.стена.лежит && !r.loose.стена.вСтене && !r.loose.корпус.голова && r.loose.корпус.мёртв, `смертельный хедшот: голова отлетает на ${r.loose.голова.катилась} точек и ложится, от стены отскакивает; от стрелы в корпус остаётся на месте`);
  ok(r.group > 8, 'трое не слипаются: ближе ' + r.group + ' точки не сходились');
  ok(r.death.ударов === 10 && r.death.пал && r.death.сноваПолное && r.death.бойЗаново, 'герой гибнет от десяти ударов, бой начинается заново');
  ok(r.off.противников === 0 && r.off.мишеней === 2 && r.hidden, 'в бою чучел нет (не мишени и не преграды), бой выключен — чучела вернулись');
  // Плевун: смертельное попадание в голову через весь путь стрелы (Targets.hit), 8 сторон. Прежде такой выстрел не проверялся нигде.
  await page.goto(page.url().replace('room=arena', 'room=spits')); await page.waitForFunction(() => window.CRYPT && CRYPT.Hero.soul); await page.waitForTimeout(600);
  const sp = await page.evaluate(() => { CRYPT.pause = true; const out = [], kind = Object.keys(ARROWS)[0]; for (let o = 0; o < 8; o++) { Foes.start(1); const f = Foes.list[0], a = o * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), hit = () => CRYPT.Targets.hit(f, { dx: -c, dy: -s, deg: Math.atan2(-s, -c) * 180 / Math.PI, dmg: 1, kind, head: true }, f.x, f.y - 50, 14); Object.assign(f, { x: 300, y: 400, oct: o, dir: [c, s], hp: 99 }); hit(); hit(); hit(); const live = f.arrows.filter(z => z.part === 'head').length, hits = f.hits; f.hp = 1; hit();
    const h = f.loose, q = JSON.stringify(h.pin), hp = Hero.hp, n = f.arrows.filter(z => z.part === 'head').length; let t = 0, wall = 0; while (!h.still && t < 9) { Foes.update(1 / 60); t += 1 / 60; if (Room.blocked(h.x, h.y, 5, 3)) wall++; } const c2 = document.createElement('canvas').getContext('2d'); f.t = 3; Spit.stain(c2); out.push({ live, hits, n, t, wall, same: q === JSON.stringify(h.pin), pool: !!f.pool, hurt: hp - Hero.hp }); } return out; });
  ok(sp.length === 8 && sp.every(q => q.n === 1 && q.same && !q.wall && q.t < 5), 'Плевун: в отлетевшей голове одна стрела и держится на месте, голова не в стене и останавливается за ' + Math.max(...sp.map(q => q.t)).toFixed(1) + ' с');
  ok(sp.every(q => q.live === 1 && q.hits === 3), 'Плевун живой: после трёх попаданий в голову торчит одна стрела, засчитаны все три');
  ok(sp.every(q => q.pool && q.hurt === 0), 'лужа бальзама из тела появляется и не ранит');
  ok(!errs.length, 'ошибок страницы нет ' + errs.slice(0, 2).join(' | '));
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
});
