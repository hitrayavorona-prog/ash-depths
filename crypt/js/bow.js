// Стрельба: выбор цели, фазы выстрела, полёт стрелы, попадания. Числа — раздел shot у лука в data.js.
'use strict';

const Bow = (() => {
  const arrows = [], EPS = 1e-6;
  let img = {}, queued = 0, fast = true, clock = 0, touched = null;
  // Режим стрельбы. Новый (fast): команда принимается в миг касания, движение отменяет выстрел насовсем, остаточный разбег не мешает,
  // цель держится всё натяжение. Прежний (old) оставлен для сравнения. Меняются только фазы и приём команды: урон и темп те же.
  function mode(m) { if (m) { fast = m !== 'old'; for (const k in WEAPONS) Object.assign(WEAPONS[k].shot, WEAPONS[k].shot[fast ? 'fast' : 'old']); reset(); } return fast ? 'new' : 'old'; }
  // Журнал времени последних выстрелов: касание → команда принята → натяжение → выстрел → попадание. real — миллисекунды часов, g — секунды игры.
  const journal = [], stamp = () => ({ real: performance.now(), g: clock });
  function touch() { touched = stamp(); }
  const W = () => WEAPONS[Hero.weapon];

  function reset() { arrows.length = queued = 0; Hero.shot = null; kept = null; }
  // Готовность следующего выстрела, 0…1.
  // В новой стрельбе дуга вокруг круга ведёт весь цикл: после спуска пуста, заполняется, и стрела уходит ровно когда дуга сомкнулась.
  // Пока лук просто готов и команды нет — дуга полная.
  const ready = () => { const b = W().shot, rec = b.snap + b.rest, s = Hero.shot, k = Math.max(0, Math.min(1, 1 - Hero.wait / rec)); if (!fast) return k;
    const all = rec + b.raise + b.draw; return s && !s.loosed ? Math.min(1, (rec + s.t) / all) : k < 1 ? k * rec / all : 1; };

  // Ближайшая мишень, в которую долетит стрела.
  const spread = { k: 1 }; // разброс точки попадания по мишени; тесты ставят 0, чтобы стрела шла точно в середину
  // Цель выбирается заново перед каждым выстрелом: ближайшая. Прежнюю (kept) герой держит, только пока другая не стала ближе на 15 % — иначе при равных
  // расстояниях лук метался бы между врагами. keep — какую долю прежнего расстояния должна набрать другая: 1 — строго ближайший, .5 — старое добивание.
  let kept = null, aimed = false, keep = .85;
  const visible = f => vis(f); let sight = null; const vis = f => !sight || sight(f); // цель должна быть видна на экране: в то, чего игрок не видит, лук сам не целится
  // Спящего врага лук не трогает: бой начинает не он. calm = false — прежнее правило, для сравнения.
  // hold — проба, выключена: пока враг только просыпается, герой держит лук натянутым и стреляет с началом погони.
  let hold = false; const waking = f => hold && !!f && f.foe && f.state === 'notice';
  let calm = true; const asleep = f => calm && f.foe && f.state === 'idle';
  const can = f => Targets.list.includes(f) && !asleep(f) && vis(f) && Math.hypot(f.x - Hero.x, f.y - Hero.y) < W().shot.range && Room.shot(Hero.x, Hero.y, f.x, f.y);
  function target() {
    let best = null, bd = W().shot.range, soft = null, sd = bd;
    for (const f of Targets.list) {
      const d = Math.hypot(f.x - Hero.x, f.y - Hero.y);
      if (d < bd && !asleep(f) && vis(f) && Room.shot(Hero.x, Hero.y, f.x, f.y)) { if (!waking(f)) { best = f; bd = d; } else if (d < sd) { soft = f; sd = d; } }
    }
    if (!best) return soft;
    if (fast && kept && kept !== best && !waking(kept) && can(kept) && bd > Math.hypot(kept.x - Hero.x, kept.y - Hero.y) * keep) best = kept;
    return best;
  }
  // Есть цель — целимся в неё, нет — туда, куда герой шёл: стрела летит в любую сторону, не только в восемь.
  // (x, y) — путь стрелы по полу, им считаются попадания. (vx, vy) — та же линия на экране: от стрелы на тетиве к середине мишени.
  // По ней стоят лук и стрела до спуска и по ней же стрела летит, поэтому они совпадают точно.
  // Упреждение: если цель движется (её скорость — f.vx, f.vy), целимся туда, где она будет, когда стрела долетит:
  // время до спуска плюс время полёта. У неподвижной цели скорость ноль, и точка та же, что была.
  function aim(s, f) {
    let px = 0, py = 0;
    if (f) { const b = W().shot, wait = s.loosed ? 0 : Math.max(0, b.raise + b.draw - s.t), vx = f.vx || 0, vy = f.vy || 0; px = f.x; py = f.y;
      for (let i = 0; i < 3; i++) { const T = wait + Math.hypot(px - Hero.x, py - Hero.y) / b.speed; px = f.x + vx * T; py = f.y + vy * T; }
      const L = Math.hypot(px - Hero.x, py - Hero.y) || 1; s.x = (px - Hero.x) / L; s.y = (py - Hero.y) / L; s.far = L; }
    Hero.turn(s.x, s.y); s.vx = s.x; s.vy = s.y; const sc = s.sc || [0, 0], top = s.head && f && f.head; s.to = f ? (top ? [px + (f.headX || 0) * (f.side || 1) + sc[0] * .3, py - f.head + sc[1] * .2] : [px + sc[0], py - f.heart + sc[1]]) : null; // в голову — её середина, разброс меньше // sc — в какое место мишени идёт эта стрела
    if (f) { for (let i = 0; i < 3; i++) { const [mx, my] = Hero.muzzle(s.vx, s.vy), L = Math.hypot(s.to[0] - mx, s.to[1] - my) || 1; s.vx = (s.to[0] - mx) / L; s.vy = (s.to[1] - my) / L; } Hero.turn(s.vx, s.vy); }
  }

  // hit — нажат выстрел. Фазы: поднял лук, натянул, спустил тетиву, готовится к следующему.
  // Шаг до спуска обрывает выстрел. После спуска идти можно сразу, но следующий выстрел от ходьбы быстрее не станет.
  // Цель выбрана в начале выстрела и держится всё натяжение, пока она жива, в пределах дальности и не закрыта.
  function locked(s) {
    if (s.tgt && can(s.tgt) && !waking(s.tgt)) return s.tgt;
    return s.tgt = kept = target();
  }
  function update(dt, hit, moving = Hero.walking) {
    const b = W().shot; let s = Hero.shot; clock += dt;
    if (fast && moving) queued = 0; // повёл палец — команда стрелять снята и позже сама не сработает
    else if (hit) { queued = .45; aimed = !!target(); } else queued -= dt; // нажал чуть раньше времени — выстрел не пропадёт; aimed — была ли в тот миг цель
    if (fast && queued > 0 && aimed && !hit && !target()) queued = 0; // команда была по врагу, а его не стало — в пустоту не стреляем
    if (Hero.change || (fast ? moving : Hero.walking)) s = Hero.shot = null;
    else {
      if (queued > 0 && Hero.wait <= EPS && (!s || s.loosed)) {
        if (fast && Hero.walking) { Hero.vx = Hero.vy = 0; Hero.walking = false; Hero.t = 0; } // остаток разбега гасится сразу: подготовка начинается в этот же шаг
        const e = { touch: touched, accept: stamp() }; touched = null; journal.push(e); if (journal.length > 30) journal.shift();
        queued = 0; s = Hero.shot = { log: e, t: 0, x: Hero.face[0], y: Hero.face[1], far: 90, loosed: false, again: !!s, head: Math.random() < (W().shot.head || 0) * spread.k, sc: [(Math.random() - .5) * 9 * spread.k, (Math.random() - .5) * 14 * spread.k] }; s.tgt = kept = target(); s.had = !!s.tgt; aim(s, s.tgt); Sound.play('draw'); } // again — лук ещё поднят после прошлого выстрела
      else if (s) {
        s.t += dt;
        if (!s.loosed) {
          const f = fast ? locked(s) : target();
          if (fast && s.had && !f) { journal.splice(journal.indexOf(s.log), 1); Hero.shot = null; return flyAll(dt); } // целился во врага, а его не стало — стрелу в пустоту не пускает
          aim(s, f);
          if (!s.log.pull && s.t >= b.raise - EPS) s.log.pull = stamp();
          if (waking(f)) s.t = Math.min(s.t, b.raise + b.draw - EPS * 2);
          if (s.t >= b.raise + b.draw - EPS) { s.log.loose = stamp(); loose(s, b); s.loosed = true; s.t = 0; Hero.wait = b.snap + b.rest; }
        } else if (s.t > b.snap + b.rest + .4) Hero.shot = null; // постоял с поднятым луком — опустил
      }
    }
    flyAll(dt);
  }
  function flyAll(dt) { for (let i = arrows.length; i--;) if (!fly(arrows[i], dt)) arrows.splice(i, 1); }

  // Стрела вылетает с тетивы — оттуда, где лежала до спуска (sx, sy), и летит по прямой: на шаг пути по полу сдвигается на (ux, uy).
  // По полу (x, y) она идёт от ног героя: так считаются преграды и попадания, а высота над полом на экране получается сама.
  function loose(s, b) {
    const [sx, sy] = Hero.muzzle(s.vx, s.vy), far = Math.max(1, s.far);
    const top = !!(s.head && s.to);
    arrows.push({ x: Hero.x, y: Hero.y, dx: s.x, dy: s.y, v: b.speed, dmg: top ? Math.round(b.dmg * (b.headDmg || 1)) : b.dmg, base: b.dmg, head: top, kind: W().arrow, way: 0, max: b.range * 1.3, sx, sy,
      ux: s.to ? (s.to[0] - sx) / far : s.x, uy: s.to ? (s.to[1] - sy) / far : s.y, deg: Math.atan2(s.vy, s.vx) * 180 / Math.PI, life: 0, t: 0, lie: null, to: s.to, log: s.log });
    Sound.play('loose');
  }
  const half = () => { const r = ARROWS[W().arrow]; return r.at[0] * r.scale; }; // половина стрелы
  const DROP = 44; // на излёте стрела за столько точек пути опускается на пол
  // Где стрела на экране.
  function seen(a) {
    const x = a.sx + a.ux * a.way, y = a.sy + a.uy * a.way, q = Math.max(0, (a.way - a.max + DROP) / DROP) ** 2;
    return [x + (a.x - x) * q, y + (a.y - 2 - y) * q];
  }

  function fly(a, dt) {
    if (a.lie) { a.t += dt; return (a.life -= dt) > 0; }
    for (let left = a.v * dt; left > 0; left -= 4) { // мелкими шагами, чтобы не проскочить мишень
      const q = Math.min(4, left); a.x += a.dx * q; a.y += a.dy * q; a.way += q;
      const [sx, sy] = seen(a);
      for (const f of Targets.list) if (f.hull ? Foes.struck(f, a, sx, sy, half()) : Math.hypot(f.x - a.x, f.y - a.y) < f.r) { if (a.log) a.log.hit = stamp(); Targets.hit(f, a, sx, sy, half()); return false; }
      const m = Room.stops(a.x, a.y);
      if (m === 'wood') { a.lie = 'wood'; a.life = 3; Light.chips(sx, sy, '150,110,70', 7); Sound.play('wood'); return true; } // воткнулась и дрожит
      if (m) { // от камня отскакивает и падает на пол под ним
        Light.clink(sx, sy); Sound.play('stone');
        const x = a.x - a.dx * 10, y = a.y - a.dy * 10 + 4;
        Object.assign(a, { lie: 'floor', life: 1.6, x, y, fall: [sx - x, sy - y + 2], spin: (Math.random() - .5) * 140 });
        return true;
      }
      if (a.way > a.max) { a.lie = 'floor'; a.life = 1.6; a.spin = 0; a.fall = [0, 0]; Light.step(a.x, a.y, 1); Sound.play('floor'); return true; }
    }
    return true;
  }

  // --- Рисунок ---
  // lit — второй проход поверх темноты: летящая стрела светлее, чтобы не терялась на камне.
  function drawArrow(g, a, lit) {
    const r = ARROWS[a.kind], put = (x, y, deg) => g.drawImage(Weapon.turn(img[a.kind], r, deg), Math.round(x) - 40, Math.round(y) - 40);
    if (a.lie === 'floor') { // лежит на полу; после отскока сперва падает
      if (lit) return; const k = Math.max(0, 1 - a.t / .2) ** 2;
      g.globalAlpha = Math.min(1, a.life * 2); put(a.x + a.fall[0] * k, a.y - 2 + a.fall[1] * k, Math.atan2(a.dy, a.dx) * 180 / Math.PI + a.spin * (1 - k)); g.globalAlpha = 1; return;
    }
    const [x, y] = seen(a);
    if (a.lie) { if (lit) return; g.globalAlpha = Math.min(1, a.life * 2); put(x, y, a.deg + Math.sin(a.t * 70) * 10 * Math.max(0, 1 - a.t * 4)); g.globalAlpha = 1; return; }
    // Короткий тонкий след: начинается, когда стрела уже отошла от лука, и героя не закрывает.
    const q = a.deg * Math.PI / 180, c = Math.cos(q), s = Math.sin(q), n = Math.min(TRAIL, a.way - 16);
    g.fillStyle = '#dfe8ff';
    for (let i = 4; i < n; i++) { g.globalAlpha = (lit ? .35 : .6) * (1 - i / TRAIL); g.fillRect(Math.round(x - c * (half() + i)), Math.round(y - s * (half() + i)), 1, 1); }
    g.globalAlpha = lit ? .75 : 1; put(x, y, a.deg);
    g.fillStyle = '#ffffff'; g.fillRect(Math.round(x + c * (half() - 1)) - 1, Math.round(y + s * (half() - 1)) - 1, 2, 2); // блик на острие
    g.globalAlpha = 1;
  }
  const TRAIL = 20;
  function line(g, x0, y0, x1, y1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1);
  }
  // Лук в кулаке (hx, hy). p — поза героя: угол выстрела, натяжение, вложена ли стрела, дрожит ли тетива, качнулся ли лук после спуска.
  // Рога гнутся вместе с натяжением, тетива идёт от их концов к хвосту стрелы. Стрела лежит на кулаке точно по линии выстрела.
  function drawBow(g, hx, hy, p) {
    const w = W(), a = (p.real + p.tilt) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), L = (p.lean || 0) * Math.PI / 180, sl = Math.sin(L), cl = Math.cos(L);
    const at = (u, v) => { const along = u * p.sq + v * sl, across = v * cl; return [hx + along * c - across * s, hy + along * s + across * c]; }; // вдоль выстрела всё сжато ракурсом, рога довёрнуты к стреле
    const r = p.real * Math.PI / 180, rc = Math.cos(r), rs = Math.sin(r);
    const bend = Math.round(p.pull * w.bend), rest = (w.tips[0][0] - w.at[0]) * w.scale, pulled = p.pull * p.P.reach * p.sq;
    const tip = w.tips.map(([, y]) => at(rest - bend * .85, (y - w.at[1]) * w.scale * (1 - bend * .012)));
    const shake = p.twang ? Math.sign(Math.sin(p.twang * 40)) * 2 * p.twang : 0, nock = pulled ? [hx - rc * pulled, hy - rs * pulled] : at(rest + shake, 0);
    g.fillStyle = Weapon.STRING; g.globalAlpha = Math.min(1, Math.max(0, (cl - .3) * 2.5)); for (const [x, y] of tip) line(g, x, y, nock[0], nock[1]); g.globalAlpha = 1; // с ребра тетива почти сливается с луком
    g.drawImage(Weapon.turn(img[Hero.weapon], w, p.real + p.tilt, bend, p.sq, p.grip, p.lean || 0), Math.round(hx) - 40, Math.round(hy) - 40);
    if (p.nock) { // стрела ложится на тетиву и уходит назад вместе с ней
      const [x, y] = nocked(hx, hy, p);
      g.globalAlpha = Math.min(1, p.nock * 2); g.drawImage(Weapon.turn(img[w.arrow], ARROWS[w.arrow], p.real), Math.round(x) - 40, Math.round(y) - 40); g.globalAlpha = 1;
    }
  }
  // Середина стрелы, лежащей на луке.
  function nocked(hx, hy, p) {
    const w = W(), r = p.real * Math.PI / 180, k = half() - (p.pull ? p.pull * p.P.reach * p.sq : -(w.tips[0][0] - w.at[0]) * w.scale * p.sq) - (1 - p.nock) * 9;
    return [hx + Math.cos(r) * k, hy + Math.sin(r) * k];
  }

  // --- Лук в пространстве (герой с разделом rig в js/skins.js). Рукоять стоит в середине ладони (hx, hy), всё остальное — от неё по
  // единой геометрии лука: опора стрелы чуть выше рукояти, тетива — два отрезка от концов лука к точке натяжения, стрела — от точки
  // натяжения через опору, точно по линии выстрела. body — кадр героя: где он непрозрачен и на какой глубине; что дальше тела — не видно.
  const RS = 192, RO = 48, FIST = 2.6, FRONT = 1.5; // холст оружия и отступ кадра героя в нём; под пальцами рукоять и хвост стрелы не видны
  const lay = { col: new Uint32Array(RS * RS), dep: new Float32Array(RS * RS), off: new Float32Array(RS * RS), kind: new Uint8Array(RS * RS), cv: null, id: null, marks: null };
  const STR = 0xff000000 | 0xd0 << 16 | 0xe8 << 8 | 0xf1; // цвет тетивы, как Weapon.STRING
  function geometry(hx, hy, p) {
    const w = W(), R = p.rig, S = Weapon.space(p.real, R, p.tilt), T = Weapon.tips(w, p.pull), rho = (w.at[1] - w.rest[1]) * w.scale, z = p.P.z || 0;
    const add = (o, v, k) => [o[0] + v[0] * k, o[1] + v[1] * k, o[2] + v[2] * k];
    const G = [hx, hy, z], rest = add(G, S.Ut, rho), shake = p.twang ? Math.sign(Math.sin(p.twang * 40)) * 2 * p.twang : 0;
    const back = p.pull ? T.brace + p.pull * (R.draw - T.brace) : T.brace + shake, nock = p.pull ? add(add(G, S.U, rho), S.A, -back) : add(rest, S.At, -back);
    return { S, G, rest, nock, lam: S.lam, top: add(add(G, S.At, T.i), S.Ut, T.j), low: add(add(G, S.At, T.i), S.Ut, -T.j), dir: [S.A[0] / S.lam, S.A[1] / S.lam] };
  }
  function drawRig(g, hx, hy, p, body) {
    const w = W(), M = geometry(hx, hy, p), { S, G, nock } = M, ox = RO + 48, oy = RO + 78; // ноги героя на холсте оружия
    lay.col.fill(0); lay.kind.fill(0);
    const plot = (x, y, col, dep, off, kind) => {
      x += ox; y += oy; if (x < 0 || y < 0 || x >= RS || y >= RS) return; const i = y * RS + x;
      if (lay.kind[i] === kind && off >= lay.off[i]) return; // в точку попадает ближайшая к её середине проба
      lay.col[i] = col; lay.dep[i] = dep; lay.off[i] = off; lay.kind[i] = kind;
    };
    const stroke = (a, b) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) plot(Math.floor(a[0] + (b[0] - a[0]) * i / n), Math.floor(a[1] + (b[1] - a[1]) * i / n), STR, a[2] + (b[2] - a[2]) * i / n, 0, 2); };
    stroke(M.top, nock); stroke(nock, M.low);
    Weapon.rod(img[Hero.weapon], w, S.At, S.Ut, p.pull, G[0], G[1], (x, y, col, dep, off) => plot(x, y, col, G[2] + dep, off, 1));
    if (p.nock > .25) { // стрела: хвост в точке натяжения, древко идёт через опору на луке
      const r = ARROWS[w.arrow], k = (half() - (1 - p.nock) * 9) * M.lam, cx = Math.round(nock[0] + M.dir[0] * k) - 40, cy = Math.round(nock[1] + M.dir[1] * k) - 40;
      const c = Weapon.turn(img[w.arrow], r, p.real, 0, M.lam), d = c.px || (c.px = new Uint32Array(c.getContext('2d').getImageData(0, 0, 80, 80).data.buffer));
      for (let y = 0; y < 80; y++) for (let x = 0; x < 80; x++) { const col = d[y * 80 + x]; if (col >>> 24 < 128) continue;
        const t = ((cx + x + .5 - nock[0]) * M.dir[0] + (cy + y + .5 - nock[1]) * M.dir[1]) / M.lam; plot(cx + x, cy + y, col, nock[2] + t * S.A[2], -1, 3); }
    }
    // Что закрыто телом. Ладонь держит рукоять, пальцы — хвост стрелы: там оружие под рукой, хотя глубина та же.
    if (!lay.cv) { lay.cv = document.createElement('canvas'); lay.cv.width = lay.cv.height = RS; lay.g = lay.cv.getContext('2d'); lay.id = lay.g.createImageData(RS, RS); lay.out = new Uint32Array(lay.id.data.buffer); }
    for (let y = 0; y < RS; y++) for (let x = 0; x < RS; x++) {
      const i = y * RS + x, kind = lay.kind[i]; let col = kind ? lay.col[i] : 0;
      if (kind && body) { const fx = x - RO, fy = y - RO;
        if (fx >= 0 && fy >= 0 && fx < 96 && fy < 96 && body.a[fy * 96 + fx]) {
          const px = x - ox + .5, py = y - oy + .5;
          if (body.z[fy * 96 + fx] > lay.dep[i] + FRONT || kind === 1 && Math.hypot(px - G[0], py - G[1]) < FIST || kind !== 1 && p.pull > .9 && Math.hypot(px - nock[0], py - nock[1]) < FIST) col = 0;
        } }
      lay.out[i] = col;
    }
    lay.g.putImageData(lay.id, 0, 0); g.drawImage(lay.cv, -48 - RO, -78 - RO);
    lay.marks = M;
  }
  // Диагностика: цветные точки крепления и линии. Рисуется поверх всего, в координатах комнаты.
  const MARK = { palm: '#ffd23c', rest: '#ff4fd8', nock: '#4dff7a', top: '#ff5a4a', low: '#4aa3ff', hand: '#35e8ff', axis: '#ffffff', aim: '#ff9a2e' };
  function marks(g) {
    const M = lay.marks, s = Hero.shot; if (!M || !s) return;
    const P = Hero.pose().P, X = Math.round(Hero.x), Y = Math.round(Hero.y), dot = (q, c) => { const x = X + Math.round(q[0] - .5), y = Y + Math.round(q[1] - .5); g.fillStyle = '#000'; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = c; g.fillRect(x, y, 1, 1); };
    const to = s.to ? [s.to[0] - X, s.to[1] - Y] : [M.rest[0] + M.dir[0] * 120, M.rest[1] + M.dir[1] * 120];
    g.fillStyle = MARK.aim; { const n = Math.ceil(Math.hypot(to[0] - M.rest[0], to[1] - M.rest[1])); for (let i = 0; i <= n; i++) if (i % 4 < 2) g.fillRect(X + Math.round(M.rest[0] + (to[0] - M.rest[0]) * i / n - .5), Y + Math.round(M.rest[1] + (to[1] - M.rest[1]) * i / n - .5), 1, 1); }
    g.fillStyle = MARK.axis; line(g, X + Math.round(M.nock[0] - .5), Y + Math.round(M.nock[1] - .5), X + Math.round(M.rest[0] + M.dir[0] * 8 - .5), Y + Math.round(M.rest[1] + M.dir[1] * 8 - .5));
    dot(M.top, MARK.top); dot(M.low, MARK.low); if (P.pull) dot([P.pull[0] - 48, P.pull[1] - 78], MARK.hand);
    dot(M.G, MARK.palm); dot(M.rest, MARK.rest); dot(M.nock, MARK.nock);
  }

  return { visible, get keep() { return keep; }, set keep(v) { keep = v; }, get calm() { return calm; }, set calm(v) { calm = v; }, get hold() { return hold; }, set hold(v) { hold = v; }, see(fn) { sight = fn; }, target, mode, touch, journal, spread, reset, ready, update, arrows, drawArrow, drawBow, drawRig, marks, geometry, MARK, nocked, seen, skin(i) { img = i; } };
})();
