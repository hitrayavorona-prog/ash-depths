// Бой: удар героя, попадания, здоровье, проверочные зоны. Числа — HERO_FIGHT в data.js.
'use strict';

const Fight = (() => {
  const H = HERO_FIGHT;
  let freeze = 0, queued = 0, told = false; // freeze — короткая остановка при попадании

  function reset(n) {
    freeze = queued = 0; told = false; Hero.heal();
    if (n) Foes.reset(ROOM.piles.slice(0, n).map(([x, y]) => ({ kind: 'bonewalker', x, y, hunt: true })), true);
    else Foes.reset(ROOM.foes);
  }
  // Нажатие во время остановки запоминаем, иначе кнопка «не срабатывала» бы.
  function frozen(dt, hit) { if (freeze <= 0) return false; freeze -= dt; if (hit) queued = .2; return true; }
  const ready = () => Math.min(1, 1 - Hero.wait / H.every);

  // Ближайший враг; бодрствующий важнее спящего.
  function target() {
    let best = null, bd = 1e9;
    for (const f of Foes.list) if (f.st !== 'dead') {
      const d = Math.hypot(f.x - Hero.x, f.y - Hero.y), q = d + (f.st === 'sleep' ? 1000 : 0);
      if (d < H.aim && q < bd) { best = f; bd = q; }
    }
    return best;
  }

  function start() {
    const f = target(); let [x, y] = Hero.face, step = 0;
    if (f) { const L = Math.hypot(f.x - Hero.x, f.y - Hero.y) || 1; x = (f.x - Hero.x) / L; y = (f.y - Hero.y) / L; step = Math.max(0, Math.min(H.step, L - f.r - H.r - 4)); }
    Hero.atk = { t: 0, x, y, step, done: false }; Hero.wait = H.every; Hero.t = 0;
  }

  function strike(a) {
    let any = false;
    for (const f of Foes.list) if (f.st !== 'dead') {
      const dx = f.x - Hero.x, dy = f.y - Hero.y, L = Math.hypot(dx, dy) || 1;
      const side = Math.acos(Math.max(-1, Math.min(1, (dx * a.x + dy * a.y) / L))) * 180 / Math.PI;
      if (L > H.reach + f.r || side > H.arc) continue;
      Foes.hurt(f, H.dmg, [dx / L, dy / L]); Light.chips(f.x, f.y - 10, f.st === 'dead'); any = true;
    }
    if (any) freeze = .055;
  }

  function onHit(f) {
    if (Hero.safe > 0 || Hero.hp <= 0) return false;
    Hero.hp -= f.d.dmg; Hero.safe = H.safe; Hero.flash = .12; freeze = .08;
    Hero.push = { x: f.dir[0] * 90, y: f.dir[1] * 90, t: .12 };
    Light.chips((f.x + Hero.x) / 2, Hero.y - 18);
    return true;
  }

  function update(dt, hit) {
    if (hit) queued = .2; else queued -= dt; // нажал чуть раньше времени — удар не пропадёт
    if (queued > 0 && !Hero.atk && Hero.wait <= 0 && !Hero.change && Hero.hp > 0) { queued = 0; start(); }
    const a = Hero.atk;
    if (a) {
      if (a.t < H.windup) Hero.shift(a.x * a.step / H.windup * dt, a.y * a.step / H.windup * dt);
      a.t += dt;
      if (!a.done && a.t >= H.windup) { a.done = true; strike(a); } // герой первым: при ничьей преимущество у игрока
      if (a.t >= H.whole || Hero.hp <= 0) Hero.atk = null;
    }
    Foes.update(dt, Hero, onHit);
    for (const f of Foes.list) if (f.thud) { f.thud = 0; Light.dust(f.x, f.y); }
    if (!told && Foes.list.length && Foes.list.every(f => f.st === 'dead' && f.t > .5)) {
      told = true; const s = k => Foes.list.reduce((n, f) => n + f[k], 0);
      UI.toast('Кости рассыпались', `Прыжков: ${s('jumps')}, попали: ${s('hits')}`);
    }
  }

  // Клинок — заглушка: дуга вокруг героя в сторону удара. Удар вверх рисуем за спиной.
  function drawHero(g, body) {
    const a = Hero.atk, behind = a && a.y < -.3;
    if (!behind) body();
    if (a) {
      const base = Math.atan2(a.y, a.x), half = H.arc * Math.PI / 180, k = a.t < H.windup ? 0 : Math.min(1, (a.t - H.windup) / .09);
      const ang = base - half + 2 * half * k - (a.t < H.windup ? .3 : 0), x = Math.round(Hero.x), y = Math.round(Hero.y) - 18, R = H.reach + 4;
      if (k > 0 && a.t < .34) {
        g.globalAlpha = Math.max(0, 1 - (a.t - H.windup) / .19) * .7; g.fillStyle = '#e8eef8';
        for (let q = base - half; q <= ang; q += .035) for (let r = R - 9 * (q - base + half) / (2 * half) - 1; r <= R; r++) g.fillRect(Math.round(x + Math.cos(q) * r), Math.round(y + Math.sin(q) * r), 1, 1);
        g.globalAlpha = 1;
      }
      for (const [w, col, o] of [[4, '#12141c', 1], [2, '#cfd6e2', 0]]) for (let r = 12 - o; r <= R - 2 + o; r++) {
        g.fillStyle = r < 18 && !o ? '#8a5a2c' : col; g.fillRect(Math.round(x + Math.cos(ang) * r - w / 2), Math.round(y + Math.sin(ang) * r - w / 2), w, w);
      }
    }
    if (behind) body();
  }

  // Настоящие зоны поверх картинки: зелёное — куда попадают, красное — чем бьют, жёлтое — путь прыжка, синее — преграды.
  function zones(g, c) {
    const ring = (x, y, r, col) => { g.strokeStyle = col; g.beginPath(); g.arc(x - c.x, y - c.y, r, 0, 7); g.stroke(); };
    g.lineWidth = 1;
    g.strokeStyle = '#5b8cff'; for (const s of Room.solids()) g.strokeRect(s.x0 - c.x, s.y0 - c.y, s.x1 - s.x0, s.y1 - s.y0);
    ring(Hero.x, Hero.y, Hero.r, '#6dff8a');
    const a = Hero.atk;
    if (a && a.t < .3) { const b = Math.atan2(a.y, a.x), h = H.arc * Math.PI / 180; g.strokeStyle = a.done ? '#ff5a4a' : '#ffb04a'; g.beginPath(); g.moveTo(Hero.x - c.x, Hero.y - c.y); g.arc(Hero.x - c.x, Hero.y - c.y, H.reach, b - h, b + h); g.closePath(); g.stroke(); }
    g.font = '9px sans-serif'; g.textAlign = 'center';
    for (const f of Foes.list) if (f.st !== 'dead') {
      ring(f.x, f.y, f.r, f.st === 'jump' ? '#ff5a4a' : '#6dff8a');
      if (f.st === 'sleep') ring(f.x, f.y, f.d.see, 'rgba(255,255,255,.35)');
      if (f.st === 'crouch') { g.strokeStyle = f.t > f.d.windup - f.d.lock ? '#ff5a4a' : '#ffe14a'; g.beginPath(); g.moveTo(f.x - c.x, f.y - c.y); g.lineTo(f.x + f.dir[0] * f.d.len - c.x, f.y + f.dir[1] * f.d.len - c.y); g.stroke(); }
      g.fillStyle = '#fff'; g.fillText({ sleep: 'спит', wake: 'собирается', run: 'бежит', crouch: 'присела', jump: 'прыжок', rest: 'отскок', stun: 'оглушена', hurt: 'сбита' }[f.st] + ' ' + f.hp, f.x - c.x, f.y - 32 - c.y);
    }
  }

  return { reset, frozen, ready, update, drawHero, zones };
})();
