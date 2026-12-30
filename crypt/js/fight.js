// Бой: удар героя, попадания, здоровье, проверочные зоны. Числа — HERO_FIGHT в data.js.
'use strict';

const Fight = (() => {
  const H = HERO_FIGHT;
  let freeze = 0, queued = 0, told = false, link = 0, shake = 0; // freeze — короткая остановка при попадании, link — ждём второй удар связки

  function reset(n) {
    freeze = queued = link = shake = 0; told = false; Hero.heal(); Bow.reset();
    if (n) Foes.reset(ROOM.piles.slice(0, n).map(([x, y]) => ({ kind: 'bonewalker', x, y, hunt: true })), true);
    else Foes.reset(ROOM.foes);
  }
  // Нажатие во время остановки запоминаем, иначе кнопка «не срабатывала» бы.
  function frozen(dt, hit) { if (freeze <= 0) return false; freeze -= dt; if (hit) queued = .2; return true; }
  const ready = () => WEAPONS[Hero.weapon].bow ? Math.min(1, 1 - Hero.wait / WEAPONS[Hero.weapon].bow.every) : link > 0 ? 1 : Math.min(1, 1 - Hero.wait / H.every);

  // Ближайший враг; бодрствующий важнее спящего.
  function target() {
    let best = null, bd = 1e9;
    for (const f of Foes.list) if (f.st !== 'dead') {
      const d = Math.hypot(f.x - Hero.x, f.y - Hero.y), q = d + (f.st === 'sleep' ? 1000 : 0);
      if (d < H.aim && q < bd) { best = f; bd = q; }
    }
    return best;
  }

  function start(n) {
    const b = H.blows[n], f = target(); let [x, y] = Hero.face, step = 0;
    if (f) { const L = Math.hypot(f.x - Hero.x, f.y - Hero.y) || 1; x = (f.x - Hero.x) / L; y = (f.y - Hero.y) / L; step = Math.max(0, Math.min(b.step, L - f.r - H.r - 4)); }
    if (Math.abs(x) > .12) Hero.side = Math.sign(x); // строго вверх или вниз — с прежней стороны
    link = n ? 0 : b.whole + H.link;
    Hero.atk = { n, t: 0, x, y, step, side: Hero.side, done: false }; Hero.wait = (n ? b.whole : 0) + H.every; Hero.t = 0;
  }

  function strike(a) {
    const b = H.blows[a.n]; let any = false;
    for (const f of Foes.list) if (f.st !== 'dead') {
      const dx = f.x - Hero.x, dy = f.y - Hero.y, L = Math.hypot(dx, dy) || 1;
      const side = Math.acos(Math.max(-1, Math.min(1, (dx * a.x + dy * a.y) / L))) * 180 / Math.PI;
      if (L > b.reach + f.r || side > b.arc) continue;
      Foes.hurt(f, b.dmg, [dx / L, dy / L]); Light.chips(f.x, f.y - 10, f.st === 'dead'); any = true;
    }
    if (a.n) { Light.dust(Hero.x + a.x * 30, Hero.y + a.y * 24 + 2); if (any) shake = .14; } // меч сверху бьёт в пол
    if (any) freeze = b.stop;
  }

  function onHit(f) {
    if (Hero.safe > 0 || Hero.hp <= 0) return false;
    Hero.hp -= f.d.dmg; Hero.safe = H.safe; Hero.flash = .12; freeze = .08;
    Hero.push = { x: f.dir[0] * 90, y: f.dir[1] * 90, t: .12 };
    Light.chips((f.x + Hero.x) / 2, Hero.y - 18);
    return true;
  }

  function update(dt, hit) {
    shake -= dt; link -= dt;
    if (WEAPONS[Hero.weapon].bow) Bow.update(dt, hit); else blade(dt, hit);
    after(dt);
  }
  function blade(dt, hit) {
    // Нажал чуть раньше времени — удар не пропадёт. Второе нажатие во время первого удара помним до конца удара.
    if (hit) queued = Hero.atk && !Hero.atk.n ? .45 : .2; else queued -= dt;
    let a = Hero.atk;
    if (queued > 0 && !Hero.change && Hero.hp > 0) {
      if (link > 0) { if (!a || a.t >= H.blows[0].root) { queued = 0; start(1); } }
      else if (!a && Hero.wait <= 0) { queued = 0; start(0); }
      a = Hero.atk;
    }
    if (a) {
      const b = H.blows[a.n];
      if (a.t < b.windup) Hero.shift(a.x * a.step / b.windup * dt, a.y * a.step / b.windup * dt);
      a.t += dt;
      if (!a.done && a.t >= b.windup) { a.done = true; strike(a); } // герой первым: при ничьей преимущество у игрока
      if (a.t >= b.whole || Hero.hp <= 0) Hero.atk = null;
    }
  }
  function after(dt) {
    Foes.update(dt, Hero, onHit);
    for (const f of Foes.list) if (f.thud) { f.thud = 0; Light.dust(f.x, f.y); }
    if (!told && Foes.list.length && Foes.list.every(f => f.st === 'dead' && f.t > .5)) {
      told = true; const s = k => Foes.list.reduce((n, f) => n + f[k], 0);
      UI.toast('Кости рассыпались', `Прыжков: ${s('jumps')}, попали: ${s('hits')}`);
    }
  }

  // След клинка. Сбоку — сплющенный серп ровно по дуге удара; сверху — дуга из-за головы в пол перед героем.
  function trail(g, a) {
    const b = H.blows[a.n], t = (a.t - b.windup + (a.n ? .03 : 0)) / .15; if (t < 0 || t > 1) return;
    let from, to, R, x = Hero.x + a.x * 4, y = Hero.y + a.y * 4, flat;
    if (a.n) { from = -Math.PI / 2 - .5 * a.side; to = Math.PI / 2 - .95 * a.side; R = 48; y -= 28; x += a.side * 2; flat = 1; }
    else { const m = Math.atan2(a.y, a.x), h = b.arc * Math.PI / 180 * a.side; from = m + h; to = m - h; R = b.reach + 8; y -= 22; flat = .72; }
    x = Math.round(x); y = Math.round(y);
    const ink = WEAPONS[Hero.weapon].trail, head = Math.min(1, t * 2.6), tail = Math.max(0, t * 1.5 - .5);
    for (let k = tail; k <= head; k += .006) {
      const q = from + (to - from) * k, w = 1 + (a.n ? 11 : 8) * Math.sin(Math.PI * Math.min(1, (k - tail) / (head - tail + .01) * .85 + .08));
      for (let r = R - w; r <= R; r++) {
        g.fillStyle = r > R - 2 ? ink[0] : r > R - w * .5 ? ink[1] : ink[2];
        g.fillRect(Math.round(x + Math.cos(q) * r), Math.round(y + Math.sin(q) * r * flat), 1, 1);
      }
    }
  }
  function drawHero(g, body) {
    const a = Hero.atk;
    if (a && a.y < -.3) trail(g, a);
    body();
    if (a && a.y >= -.3) trail(g, a);
  }

  // Настоящие зоны поверх картинки: зелёное — куда попадают, красное — чем бьют, жёлтое — путь прыжка, синее — преграды.
  function zones(g, c) {
    const ring = (x, y, r, col) => { g.strokeStyle = col; g.beginPath(); g.arc(x - c.x, y - c.y, r, 0, 7); g.stroke(); };
    g.lineWidth = 1;
    g.strokeStyle = '#5b8cff'; for (const s of Room.solids()) g.strokeRect(s.x0 - c.x, s.y0 - c.y, s.x1 - s.x0, s.y1 - s.y0);
    ring(Hero.x, Hero.y, Hero.r, '#6dff8a');
    const a = Hero.atk;
    if (a && a.t < .3) { const w = H.blows[a.n], b = Math.atan2(a.y, a.x), h = w.arc * Math.PI / 180; g.strokeStyle = a.done ? '#ff5a4a' : '#ffb04a'; g.beginPath(); g.moveTo(Hero.x - c.x, Hero.y - c.y); g.arc(Hero.x - c.x, Hero.y - c.y, w.reach, b - h, b + h); g.closePath(); g.stroke(); }
    g.font = '9px sans-serif'; g.textAlign = 'center';
    for (const f of Foes.list) if (f.st !== 'dead') {
      ring(f.x, f.y, f.r, f.st === 'jump' ? '#ff5a4a' : '#6dff8a');
      if (f.st === 'sleep') ring(f.x, f.y, f.d.see, 'rgba(255,255,255,.35)');
      if (f.st === 'crouch') { g.strokeStyle = f.t > f.d.windup - f.d.lock ? '#ff5a4a' : '#ffe14a'; g.beginPath(); g.moveTo(f.x - c.x, f.y - c.y); g.lineTo(f.x + f.dir[0] * f.d.len - c.x, f.y + f.dir[1] * f.d.len - c.y); g.stroke(); }
      g.fillStyle = '#fff'; g.fillText({ sleep: 'спит', wake: 'собирается', run: 'бежит', crouch: 'присела', jump: 'прыжок', rest: 'отскок', stun: 'оглушена', hurt: 'сбита' }[f.st] + ' ' + f.hp, f.x - c.x, f.y - 32 - c.y);
    }
  }

  return { get shake() { return shake > 0 ? Math.sign(Math.sin(shake * 90)) : 0; }, reset, frozen, ready, update, drawHero, zones };
})();
