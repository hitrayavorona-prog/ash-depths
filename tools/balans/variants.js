// Сравнение баланса Плевуна: варианты для бойцов (boi.js). В игру не входит. Счётчик боя — игровой, crypt/js/meter.js; руками те же варианты — в «Лаборатории боя».
// Каждый вариант меняет ровно одно. Автоатака, здоровье, обнаружение и рисунок — игровые.
'use strict';
window.Balans = (() => {
  const LIST = { контроль: {}, вместе: { at: 1 }, 'дальность 200': { keep: 200 }, 'пауза 0,8': { rest: .8 }, 'урон 10': { dmg: 10 }, 'урон 12': { dmg: 12 } };
  // «Вместе»: тот же состав и тот же порог, но враги стоят так, что дорога вглубь будит Мертвеца (180) и Плевуна (220) почти разом. Места подобраны find.js.
  const TOGETHER = {
    spits: { 3: [[322, 296, 'dead', 'idle'], [266, 254, 'spit', 'idle']], 4: [[210, 310, 'dead', 'idle'], [322, 296, 'dead', 'idle'], [266, 254, 'spit', 'idle']], 5: [[294, 296, 'dead', 'idle'], [224, 268, 'spit', 'idle'], [350, 268, 'spit', 'idle']] },
    open: { 3: [[364, 296, 'dead', 'idle'], [280, 268, 'spit', 'idle']], 4: [[308, 310, 'dead', 'idle'], [392, 310, 'dead', 'idle'], [350, 268, 'spit', 'idle']], 5: [[350, 296, 'dead', 'idle'], [280, 268, 'spit', 'idle'], [420, 268, 'spit', 'idle']] } };
  const S = FOES.spit.spit, was = { keep: S.keep, rest: S.rest, dmg: S.dmg, body: FOES.spit.dmg }, at = {}; for (const r of ['spits', 'open']) at[r] = ROOMS[r].fights.map(f => f && f.at);
  at.spits[3] = [[390, 356, 'dead', 'idle'], [288, 210, 'spit', 'idle']]; // в игре бой 3 теперь «вместе»; здесь контроль — прежний, по очереди
  let name = 'контроль';
  function set(n) { name = n; const v = LIST[n]; S.keep = v.keep || was.keep; S.rest = v.rest || was.rest; S.dmg = v.dmg || was.dmg; FOES.spit.dmg = v.dmg || was.body;
    for (const r in at) ROOMS[r].fights.forEach((f, i) => { if (f) f.at = v.at && TOGETHER[r] && TOGETHER[r][i] || at[r][i]; }); }

  set('контроль'); return { LIST, TOGETHER, set, get name() { return name; } };
})();
