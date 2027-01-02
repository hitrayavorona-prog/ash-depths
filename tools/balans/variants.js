// Сравнение баланса Плевуна: варианты и счётчик боя. В игру (crypt/) не входит: подключается только в сравнительной сборке (build.js) и у бойцов (boi.js).
// Каждый вариант меняет ровно одно. Автоатака, здоровье, обнаружение и рисунок — игровые.
'use strict';
window.Balans = (() => {
  const LIST = { контроль: {}, вместе: { at: 1 }, 'дальность 200': { keep: 200 }, 'пауза 0,8': { rest: .8 }, 'урон 10': { dmg: 10 }, 'урон 12': { dmg: 12 } };
  // «Вместе»: тот же состав и тот же порог, но враги стоят так, что дорога вглубь будит Мертвеца (180) и Плевуна (220) почти разом. Места подобраны find.js.
  const TOGETHER = {
    spits: { 3: [[322, 296, 'dead', 'idle'], [266, 254, 'spit', 'idle']], 4: [[210, 310, 'dead', 'idle'], [322, 296, 'dead', 'idle'], [266, 254, 'spit', 'idle']], 5: [[294, 296, 'dead', 'idle'], [224, 268, 'spit', 'idle'], [350, 268, 'spit', 'idle']] },
    open: { 3: [[364, 296, 'dead', 'idle'], [280, 268, 'spit', 'idle']], 4: [[308, 310, 'dead', 'idle'], [392, 310, 'dead', 'idle'], [350, 268, 'spit', 'idle']], 5: [[350, 296, 'dead', 'idle'], [280, 268, 'spit', 'idle'], [420, 268, 'spit', 'idle']] } };
  const S = FOES.spit.spit, was = { keep: S.keep, rest: S.rest, dmg: S.dmg, body: FOES.spit.dmg }, at = {}; for (const r of ['spits', 'open']) at[r] = ROOMS[r].fights.map(f => f && f.at);
  let name = 'контроль';
  function set(n) { name = n; const v = LIST[n]; S.keep = v.keep || was.keep; S.rest = v.rest || was.rest; S.dmg = v.dmg || was.dmg; FOES.spit.dmg = v.dmg || was.body;
    for (const r in at) ROOMS[r].fights.forEach((f, i) => { if (f) f.at = v.at && TOGETHER[r] && TOGETHER[r][i] || at[r][i]; }); }

  // Счётчик. Бой — от первого проснувшегося до гибели последнего; урон считается, пока не упала последняя капля: она ранит и после смерти Плевуна. Идёт шагами игры, поэтому у бойцов и у живого игрока считается одинаково.
  // both — сколько секунд не спят двое и больше; cut — натяжения, оборванные ходьбой; cutT — сколько секунд натяжения в них пропало;
  // idle — сколько секунд лук был готов и цель была, а герой шёл; walk — сколько всего шёл при живой цели.
  let cur = null, seen = new WeakSet(), shot = null, hp = 0, done = () => {};
  const zero = () => ({ t: 0, both: 0, dmg: 0, spitDmg: 0, spits: 0, hits: 0, cut: 0, cutT: 0, idle: 0, walk: 0, arrows: 0, on: false, dead: false, trial: 0, place: '', name });
  function tick(dt) {
    const { Hero, Foes, Bow } = CRYPT, L = Foes.list, s = Hero.shot;
    if (L.some(f => !seen.has(f))) { for (const f of L) seen.add(f); cur = Object.assign(zero(), { trial: Foes.trial, place: CRYPT.place }); cur.had = [0, 0]; hp = Hero.hp; shot = null; }
    if (!cur) return; const up = L.filter(f => f.state !== 'idle').length;
    if (!cur.on && up) cur.on = true;
    if (cur.on) { if (L.length) cur.t += dt; if (up > 1) cur.both += dt;
      if (Hero.hp < hp) { cur.dmg += hp - Hero.hp; }
      cur.spits = Spit.log.shots; cur.hits = Spit.log.hero; cur.spitDmg = cur.hits * S.dmg;
      if (shot && shot !== s && !shot.loosed && Hero.walking) { cur.cut++; cur.cutT += shot.t; } if (s && s.loosed && shot === s && !s.seen) { s.seen = 1; cur.arrows++; }
      if (Hero.walking && Bow.target()) { cur.walk += dt; if (Hero.wait <= 0) cur.idle += dt; } }
    hp = Hero.hp; shot = s;
    if (cur.on && (!L.length && !Spit.drops.length || !Hero.hp)) { const r = cur; cur = null; r.dead = !Hero.hp; done(r); } }
  const wait = setInterval(() => { if (!window.CRYPT) return; clearInterval(wait); const up = Foes.update; Foes.update = dt => { up(dt); tick(dt); }; }, 5);
  return { LIST, TOGETHER, set, get name() { return name; }, get cur() { return cur; }, set done(f) { done = f; } };
})();
