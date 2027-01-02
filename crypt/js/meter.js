// Замеры боя. Идут шагами игры, поэтому замедленный просмотр и пауза их не портят, а у бойцов и у живого игрока считается одинаково. На бой не влияют.
// Бой — от первого проснувшегося до исчезновения последней опасности: капля ранит и после смерти Плевуна.
//   t — секунды; dmg — урон; attacks — удары и плевки врагов; hits — сколько из них попало; both — сколько секунд не спали двое и больше;
//   idle — сколько секунд лук был готов и цель была, а герой шёл; cut — натяжения, оборванные ходьбой; cutT — сколько секунд натяжения в них пропало.
'use strict';
const Meter = (() => {
  let cur = null, seen = new WeakSet(), was = new Map(), shot = null, hp = 0, spat = 0, lull = 9; const on = { end: () => {} };
  const zero = () => ({ t: 0, dmg: 0, attacks: 0, hits: 0, both: 0, idle: 0, cut: 0, cutT: 0, arrows: 0, on: false, end: '' });
  function finish(end) { const r = cur; cur = null; if (!r || !r.on) return null; r.end = end; on.end(r); return r; }
  function tick(dt) {
    const { Hero, Foes, Bow } = CRYPT, L = Foes.list, s = Hero.shot; lull += dt;
    if (L.some(f => !seen.has(f))) { for (const f of L) seen.add(f); cur = zero(); was = new Map(); hp = Hero.max; shot = null; spat = 0; } // новые враги — новый бой
    if (!cur) return;
    const up = L.filter(f => f.state !== 'idle').length; if (up) cur.on = true;
    for (const f of L) { if (f.state === 'strike' && was.get(f) !== 'strike') cur.attacks++; was.set(f, f.state); }
    if (cur.on) {
      cur.t += dt; if (up > 1) cur.both += dt;
      if (Hero.hp < hp) { const d = hp - Hero.hp, n = Spit.log.hero - spat; cur.dmg += d; cur.hits += n + (d > n * FOES.spit.spit.dmg ? 1 : 0); lull = 0; }
      if (shot && shot !== s && !shot.loosed && Hero.walking) { cur.cut++; cur.cutT += shot.t; }
      if (s && s.loosed && !s.counted) { s.counted = true; cur.arrows++; }
      if (Hero.walking && Hero.wait <= 0 && Bow.target()) cur.idle += dt;
    }
    hp = Hero.hp; spat = Spit.log.hero; shot = s;
    if (!Hero.hp) finish('dead'); else if (!L.length && !Spit.drops.length) finish('win');
  }
  const wait = setInterval(() => { if (!window.CRYPT) return; clearInterval(wait); const up = Foes.update; Foes.update = dt => { up(dt); tick(dt); }; }, 5);
  return { on, stop: () => finish('left'), drop() { cur = null; }, get cur() { return cur; }, get lull() { return lull; } }; // lull — секунд с последней раны
})();
