// Крыса: быстрый прыгун. Поведение и выбор кадра; рисунок — js/rat-art.js, числа — FOES.rat в data.js, перебежки — Tact.rat.
// idle — спит клубком, услышав героя — настораживается (wary); notice — замерла и прижалась к полу; chase — перебегает на место для прыжка; windup — сжалась (в конце точка закреплена); strike — летит в эту точку; recover — упала, беззащитна.
'use strict';

const Rat = (() => {
  let turn = 0, px = 0, py = 0, vx = 0, vy = 0; const log = { jumps: 0, hits: 0, walls: 0, line: 0 }; // turn — сколько ещё ждать следующей Крысе: две не сжимаются разом
  function reset() { turn = 0; for (const k in log) log[k] = 0; }
  // Прыгнуть отсюда можно: дорога тела до героя чиста и никто свой не стоит на линии. Пусто — чисто.
  function clear(f, X = f.x, Y = f.y) { const dx = Hero.x - X, dy = Hero.y - Y, L = Math.hypot(dx, dy) || 1;
    const near = Math.min(L * .9, 6 + Math.max(0, (f.bored || 0) - 1.2) * 12); if (!Tact.straight(f, X, Y, Hero.x - dx / L * near, Hero.y - dy / L * near)) return 'stone'; // герой в углу, куда ей самой не втиснуться, — не отговорка
    for (const o of Foes.list) if (o !== f) { const a = o.x - X, b = o.y - Y, u = (a * dx + b * dy) / L, v = (a * dy - b * dx) / L; if (u > 0 && u < L - 8 && Math.abs(v) < 14) return v > 0 ? 'left' : 'right'; }
    return ''; }
  function alarm(f, K, loud) { K.set(f, 'notice'); f.turn = .09; f.wary = 0; Sound.play('squeak'); if (loud) for (const o of Foes.list) if (o !== f && o.leap && o.state === 'idle' && Math.hypot(o.x - f.x, o.y - f.y) < f.leap.pack) o.call = .25 + o.seed % 1 * .2; }
  function think(f, dt, K) {
    const dx = Hero.x - f.x, dy = Hero.y - f.y, far = Math.hypot(dx, dy) || 1, J = f.leap; f.cool = Math.max(0, (f.cool || 0) - dt);
    // Агрессия в две ступени. Услышала (wary, 205) — поднимает голову, нюхает воздух и водит носом за героем, но не нападает: отойдёшь — снова уляжется. Подошёл ближе see — нападает.
    // Стрела будит сразу. Напавшая пищит, и спящие рядом Крысы, которым герой тоже виден, вскакивают следом (call).
    if (f.state === 'idle') { const near = d => far < d && [-12, 12].every(q => Bow.visible({ x: f.x + q, y: f.y })) && Room.shot(f.x, f.y, Hero.x, Hero.y);
      if (K.down) { f.wary = 0; return; } if (f.call > 0 && (f.call -= dt) <= 0 && near(1e9)) return alarm(f, K, false);
      if (f.hits || near(f.see)) return alarm(f, K, true);
      if (near(J.hear)) { if (!f.wary) Sound.play('sniff'); f.wary = 1.4; } else f.wary = Math.max(0, (f.wary || 0) - dt);
      if (f.wary) { f.ear = (f.ear || 0) + dt; f.dir = [dx / far, dy / far]; f.turn += dt; if (f.ear > .25) K.face(f, 0); } else f.ear = 0; return; }
    if (f.state === 'notice') { f.dir = [dx / far, dy / far]; f.turn += dt; K.face(f, 0); if (f.t >= f.wake) K.set(f, 'chase'); return; } // замерла: это её «я тебя вижу»
    if (K.down) { if (f.state === 'chase') K.set(f, 'idle'); }
    if (f.state === 'chase') { f.turn += dt; const way = clear(f), ready = !f.cool && turn <= 0 && Bow.visible(f) && !way && far <= J.from && far >= (f.bored > 1.2 ? 12 : J.near);
      if (Tact.rat(f, dt, far, way, ready)) { K.set(f, 'windup'); f.dir = [dx / far, dy / far]; f.aim = null; f.u = [0, 0]; K.face(f, 9); turn = J.turn; Sound.play('coil'); } else K.face(f, 0); return; }
    if (f.state === 'windup') {
      if (!f.aim) { f.dir = [dx / far, dy / far]; f.turn += dt; K.face(f, 0);
        if (f.t >= f.windup - J.lock) { f.aim = f.dir; const L = Math.max(J.least, Math.min(J.far, far + J.over + Math.max(0, vx * f.aim[0] + vy * f.aim[1]) * J.chase)); // убегает прямо от неё — прыжок длиннее
        f.to = [f.x + f.aim[0] * L, f.y + f.aim[1] * L]; f.strike = L / J.v; K.face(f, 9); Sound.play('hiss'); } } // точка закреплена: дальше не доворачивает
      if (f.t >= f.windup) { K.set(f, 'strike'); f.struck = f.hitWall = false; log.jumps++; Sound.play('leap'); Light.step(f.x - f.aim[0] * 8, f.y - f.aim[1] * 5, 3); } return; }
    if (f.state === 'strike') { const x = f.x, y = f.y, s = J.v * dt; K.move(f, f.aim[0] * s, f.aim[1] * s); const p = Math.min(1, f.t / f.strike); f.z = J.high * 4 * p * (1 - p);
      if (!f.struck && !K.down && meets(f)) { f.struck = true; log.hits++; K.harm(f.dmg, f.aim); }
      if ((f.x - x) * f.aim[0] + (f.y - y) * f.aim[1] < s * .5) { f.hitWall = true; log.walls++; } // стена, колонна или саркофаг останавливают прыжок
      if (p >= 1 || f.hitWall) { f.z = 0; K.set(f, 'recover'); Light.step(f.x, f.y, 3); Light.puff(f.x, f.y); Sound.play(f.hitWall ? 'bump' : 'land'); } return; }
    if (f.state === 'recover' && f.t >= f.recover) { K.set(f, 'chase'); Tact.fresh(f); f.bored = 0; f.dash = f.hush = 0; f.cool = J.rest; }
  }
  // Ранит само тело в полёте, где его видно: круги по туловищу и голове против нарисованного тела души. И ещё они должны быть рядом по глубине зала: пролетела позади или перед — мимо.
  const DEEP = 15;
  const lobes = f => [[-8, 8, 6], [2, 9, 6], [12, 10, 5]].map(([a, h, r]) => [f.x + f.aim[0] * a, f.y + f.aim[1] * a * .7 - h - (f.z || 0), r]);
  function meets(f) { if (!Room.shot(f.x, f.y, Hero.x, Hero.y)) return false; if (!Hero.soul) return Math.hypot(Hero.x - f.x, Hero.y - f.y) < 16;
    const u = (Hero.x - f.x) * f.aim[0] + (Hero.y - f.y) * f.aim[1]; if (Math.abs(Hero.y - f.y - f.aim[1] * Math.max(-10, Math.min(14, u))) > DEEP) return false;
    const B = Hero.soul.body(); return lobes(f).some(a => B.some(b => Math.hypot(a[0] - b[0], a[1] - b[1]) < a[2] + b[2] - 2)); }
  function frame(f, a, timed, hurt) { const st = f.state;
    if (st === 'die' || st === 'strike' || st === 'recover') return st === 'strike' ? a.strike[0] + Math.min(3, Math.floor(f.t / f.strike * 4)) : timed(a, st, f.t);
    if (st === 'windup') return f.aim ? a.hold[0] + Math.floor(f.t * 30) % a.hold[1] : timed(a, 'wind', f.t); // в последние мгновения дрожит
    if (st === 'notice') return timed(a, 'notice', f.t); if (hurt) return timed(a, hurt, f.flinch);
    if (st === 'idle' && f.wary) return f.ear < .15 ? a.notice[0] : f.ear % 1.6 < .5 ? a.notice[0] + 1 : a.idle[0] + Math.floor(f.ear * 8) % a.idle[1]; // насторожилась: то тянется вверх, то нюхает
    if (st === 'idle') return a.sleep[0] + ((f.t + f.seed) % 2.4 < 1.2 ? 1 : 0); // спит и дышит: живая, в отличие от мертвецов
    if ((f.still || 0) < .05) return a.walk[0] + Math.floor((f.walk % 1 + 1) % 1 * a.walk[1]); return a.idle[0] + Math.floor((f.t + f.seed) * 7) % a.idle[1]; } // между перебежками принюхивается
  // Показ: красным — чем ранит в полёте, и закреплённая точка.
  function zones(g) { g.lineWidth = 1; for (const f of Foes.list) if (f.leap && f.aim && (f.state === 'windup' || f.state === 'strike')) { g.strokeStyle = '#ff4a4a'; for (const [x, y, r] of lobes(f)) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } if (f.to) { const [x, y] = f.to; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(x, y); g.moveTo(x - 4, y - 4); g.lineTo(x + 4, y + 4); g.moveTo(x + 4, y - 4); g.lineTo(x - 4, y + 4); g.stroke(); } } }
  function update(dt) { turn -= dt; const k = Math.min(1, dt * 12), a = (Hero.x - px) / dt, b = (Hero.y - py) / dt; px = Hero.x; py = Hero.y; if (Math.hypot(a, b) < 400) { vx += (a - vx) * k; vy += (b - vy) * k; } } // vx, vy — куда герой бежит
  return { think, frame, zones, clear, reset, log, update };
})();
