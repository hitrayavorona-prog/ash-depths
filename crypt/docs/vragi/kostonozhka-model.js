// Модель прыжка Костоножки (бумажная проверка паспорта, не код игры). node crypt/docs/vragi/kostonozhka-model.js
// Пиксели арта и секунды. Скорость героя — как в ядре (js/hero.js).
const HERO = 118, R = 20; // R — сумма радиусов: тело Костоножки 10 + герой 10
const J = { windup: .55, lock: .15, fly: .36, len: 120 }; // замах, закрепление до прыжка, полёт, длина
function hit(start, act, react) {
  let hx = start, hy = 0, dir = null; const dt = 1 / 240;
  for (let t = 0; t < J.windup + J.fly; t += dt) {
    if (t >= react) {
      if (act === 'назад') hx += HERO * dt;
      if (act === 'вбок') hy += HERO * dt;
      if (act === 'наискось') { hx += HERO * dt * .707; hy += HERO * dt * .707; }
      if (act === 'навстречу') hx -= HERO * dt;
    }
    if (!dir && t >= J.windup - J.lock) { const l = Math.hypot(hx, hy) || 1; dir = [hx / l, hy / l]; }
    if (t >= J.windup) {
      const s = (t - J.windup) / J.fly * J.len;
      if (Math.hypot(hx - dir[0] * s, hy - dir[1] * s) < R) return true;
    }
  }
  return false;
}
console.log('Попал ли прыжок. Столбцы: начал двигаться через N с после начала замаха');
const T = [.2, .3, .4, .45, .5, .55, .6];
console.log('дист. действие   ' + T.map(t => t.toFixed(2)).join('  '));
for (const d of [48, 60, 72]) for (const a of ['стоит', 'назад', 'вбок', 'наискось', 'навстречу'])
  console.log(String(d).padEnd(6), a.padEnd(10), T.map(t => (hit(d, a, t) ? 'ДА' : '— ').padEnd(5)).join(' '));
