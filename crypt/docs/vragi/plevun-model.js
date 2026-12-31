// Модель Плевуна (бумажная проверка паспорта, не код игры). node crypt/docs/vragi/plevun-model.js
// Точки и секунды. Герой, лук и Мертвец — числа из js/data.js. Комната 600×400 без преград, без задержки камеры; герой видит всех.
const HERO = 118, REACT = .25, W = 600, H = 400;
const BOW = { ready: .2, cycle: .65, v: 440, range: 220, dmg: 5 };
const DEAD = { hp: 15, v: 83, near: 30, wind: .6, hitAt: .08, rec: .92, reach: 40, wide: 15, dmg: 10 };
const BASE = { hp: 15, v: 55, to: 180, back: 70, wind: .8, lock: .2, fly: 200, r: 14, far: 260, rest: 1.2, dmg: 8, turn: .7 }; // r — капля 6 + тело героя 8; lock — за сколько до плевка направление закреплено
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), dt = 1 / 120;
const SPIT = BASE;
// 1. От плевка: герой стоит и через N секунд после закрепления направления начинает уходить.
function dodge(d, act, react) { let x = d, y = 0; for (let t = 0; t < SPIT.lock + SPIT.far / SPIT.fly; t += dt) { if (t >= react) { if (act === 'вбок') y += HERO * dt; if (act === 'назад') x += HERO * dt; if (act === 'навстречу') x -= HERO * dt; }
  const g = (t - SPIT.lock) * SPIT.fly; if (g > 0 && g < SPIT.far && Math.hypot(x - g, y) < SPIT.r) return true; } return false; }
const last = (d, act) => { let b = -1; for (let r = 0; r < 2; r += .01) if (!dodge(d, act, r)) b = r; else break; return b < 0 ? 'попал' : 'спасает до ' + b.toFixed(2) + ' с'; };
// 2. Бой. how: стоит | мертвец (уходит только от мертвецов) | думает (ещё и от плевков)
function fight(nDead, nSpit, how, seed, P = {}) { const SPIT = Object.assign({}, BASE, P);
  let q = seed * 7919 % 2147483647; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) rnd();
  const h = { x: 300, y: 200, hp: 100 }, E = [], G = [], A = []; let still = 0, cd = 0, kept = null, flee = 0, dir = [1, 0], shared = 0, side = 1, got = { dead: 0, spit: 0 };
  const put = k => { const a = rnd() * 6.28, r = k === 'd' ? 170 : 250; // Плевун начинает дальше Мертвеца
    E.push({ k, x: Math.min(W - 20, Math.max(20, 300 + Math.cos(a) * r)), y: Math.min(H - 20, Math.max(20, 200 + Math.sin(a) * r)), hp: k === 'd' ? DEAD.hp : SPIT.hp, st: 'go', t: k === 's' ? rnd() + .8 : 0, back: 0 }); };
  for (let i = 0; i < nDead; i++) put('d'); for (let i = 0; i < nSpit; i++) put('s');
  let t = 0; for (; t < 90 && E.length && h.hp > 0; t += dt) { shared -= dt;
    let mx = 0, my = 0; const D = E.filter(e => e.k === 'd');
    if (how !== 'стоит') {
      const near = D.length ? Math.min(...D.map(e => dist(e, h))) : 999; if (near < 70) flee = 1; else if (near > 130) flee = 0;
      const g = how === 'мертвец' ? null : G.find(g => g.t > REACT - SPIT.lock && (h.x - g.x) * g.dx + (h.y - g.y) * g.dy > 0 && Math.abs(-(h.x - g.x) * g.dy + (h.y - g.y) * g.dx) < SPIT.r + 5);
      if (flee || g) { let bs = -1e9; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, dx = Math.cos(a), dy = Math.sin(a), X = h.x + dx * 60, Y = h.y + dy * 60; if (X < 12 || Y < 12 || X > W - 12 || Y > H - 12) continue;
          let s = (D.length ? Math.min(...D.map(e => Math.hypot(e.x - X, e.y - Y)), 160) : 0) + (dx * dir[0] + dy * dir[1]) * 10; if (g) s += Math.abs(-(X - g.x) * g.dy + (Y - g.y) * g.dx) * 1.5; if (s > bs) { bs = s; mx = dx; my = dy; } } dir = [mx, my]; }
      if (!mx && !my && !E.some(e => dist(e, h) < BOW.range)) { const s = E[0], L = dist(s, h); mx = (s.x - h.x) / L; my = (s.y - h.y) / L; } }
    h.x += mx * HERO * dt; h.y += my * HERO * dt; still = mx || my ? 0 : still + dt; cd -= dt;
    if (still >= BOW.ready && cd <= 0) { let b = null, bd = BOW.range; for (const e of E) if (dist(e, h) < bd) { b = e; bd = dist(e, h); } if (kept && E.includes(kept) && dist(kept, h) < BOW.range && bd > dist(kept, h) * .5) b = kept; if (b) { kept = b; cd = BOW.cycle; const L = dist(b, h), dx = (b.x - h.x) / L, dy = (b.y - h.y) / L; for (const e of E) { const u = (e.x - h.x) * dx + (e.y - h.y) * dy; if (u > 0 && u < dist(b, h) - 1 && Math.abs(-(e.x - h.x) * dy + (e.y - h.y) * dx) < 9) b = e; } // стрела попадает в первого на пути
      A.push({ e: b, t: dist(b, h) / BOW.v }); } }
    for (const a of [...A]) if ((a.t -= dt) <= 0) { A.splice(A.indexOf(a), 1); a.e.hp -= BOW.dmg; if (a.e.hp <= 0 && E.includes(a.e)) E.splice(E.indexOf(a.e), 1); }
    for (const e of E) { const L = dist(e, h) || 1, ux = (h.x - e.x) / L, uy = (h.y - e.y) / L; e.t += dt;
      if (e.k === 'd') { if (e.st === 'go') { if (L < DEAD.near) { e.st = 'wind'; e.t = 0; e.d = [ux, uy]; } else { e.x += ux * DEAD.v * dt; e.y += uy * DEAD.v * dt; } }
        else if (e.st === 'wind' && e.t >= DEAD.wind + DEAD.hitAt) { const u = (h.x - e.x) * e.d[0] + (h.y - e.y) * e.d[1], v = Math.abs(-(h.x - e.x) * e.d[1] + (h.y - e.y) * e.d[0]); if (u > -4 && u < DEAD.reach && v < DEAD.wide) { h.hp -= DEAD.dmg; got.dead += DEAD.dmg; } e.st = 'rec'; e.t = 0; } else if (e.st === 'rec' && e.t > DEAD.rec) e.st = 'go'; }
      else { e.back -= dt; if (e.st === 'go') { if (L > SPIT.to) { e.x += ux * SPIT.v * dt; e.y += uy * SPIT.v * dt; } else if (L < SPIT.back && e.back < -3) e.back = .8;
            if (e.back > 0) { e.x = Math.min(W - 12, Math.max(12, e.x - ux * SPIT.v * dt)); e.y = Math.min(H - 12, Math.max(12, e.y - uy * SPIT.v * dt)); } else if (L <= SPIT.to && e.t > SPIT.rest && shared <= 0) { e.st = 'wind'; e.t = 0; shared = SPIT.turn; e.g = null; } }
        else { if (!e.g && e.t >= SPIT.wind - SPIT.lock) { e.g = { x: e.x, y: e.y, dx: ux, dy: uy, t: -SPIT.lock, way: 0 }; G.push(e.g); } if (e.t >= SPIT.wind) { e.st = 'go'; e.t = 0; } } } }
    for (const g of [...G]) { g.t += dt; if (g.t < 0) continue; g.x += g.dx * SPIT.fly * dt; g.y += g.dy * SPIT.fly * dt; g.way += SPIT.fly * dt;
      const shield = E.some(e => e.k === 'd' && dist(e, g) < 12); if (dist(g, h) < SPIT.r) { h.hp -= SPIT.dmg; got.spit += SPIT.dmg; } if (shield || dist(g, h) < SPIT.r || g.way > SPIT.far) G.splice(G.indexOf(g), 1); } }
  return { hp: Math.max(0, h.hp), t, got, win: !E.length }; }
if (require.main === module) {
  console.log('Плевок, герой стоит:'); for (const act of ['вбок', 'назад', 'навстречу']) console.log(' ', act.padEnd(10), [70, 120, 180].map(d => `с ${d}: ${last(d, act)}`).join('; '));
  console.log('Бой, 100 проб: здоровье к концу / от мертвецов / от плевков / секунд / победы');
  for (const [d, s] of [[1, 0], [0, 1], [0, 2], [2, 0], [1, 1], [2, 1], [1, 2]]) console.log(` М${d} П${s}: ` + ['стоит', 'мертвец', 'думает'].map(how => { const R = Array.from({ length: 100 }, (_, i) => fight(d, s, how, i + 1)), m = f => R.reduce((a, r) => a + f(r), 0) / R.length; return `${how} ${m(r => r.hp).toFixed(0)}/${m(r => r.got.dead).toFixed(0)}/${m(r => r.got.spit).toFixed(0)}/${m(r => r.t).toFixed(1)}/${(100 * m(r => +r.win)).toFixed(0)}%`; }).join(' | '));
}
module.exports = { fight };
