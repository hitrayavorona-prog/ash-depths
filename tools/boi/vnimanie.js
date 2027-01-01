// Обнаружение: новый вариант против прежнего (прежняя расстановка, 260, реакция .4, без правила экрана). node vnimanie.js <боёв>
const fs = require('fs'); require('./srv.js')(async (b, u) => {
 const code = fs.readFileSync(__dirname + '/bots.js', 'utf8'), N = +process.argv[2] || 12, out = {}, SETS = [['новое', .6, 180, true, 4], ['прежнее', .4, 260, false, 5]], KINDS = [['прямая атака', 'поздно отходит'], ['отступление', 'мимо, без находки', 'мимо, с находкой', 'осматривается']];
 const open = async () => { const p = await b.newPage({ viewport: { width: 402, height: 756 }, deviceScaleFactor: 3 }); p.on('pageerror', e => console.log(String(e.stack))); await p.goto(u); await p.waitForFunction(() => window.CRYPT && CRYPT.Hero.soul); await p.evaluate(code); return p; }; // экран как на записи: 302 точки в ширину
 const play = async ([name, wake, see, fair, V], keys) => { const p = await open(); const o = await p.evaluate(([wake, see, fair, V, N, keys]) => {
   CRYPT.pause = true; const D = FOES.dead, { Foes, Bow } = CRYPT, B = BOT, O = {}; D.wake = wake; D.see = see; D.fair = fair; Bow.calm = fair;
   const H = { ...B.H, 'осматривается': t => Math.floor(t / .8) % 2 ? B.kite(64) : B.kite(64) || B.H['мимо, без находки']() };
   for (const k of keys) { const L = [];
     for (let s = 1; s <= N; s++) { const st = new Map(), hp = new Map(); let first = 0, seen = 0, blind = 0, slept = 0, guard = null;
       const r = B.play('hall', V, s, H[k], () => CRYPT.leaving, 60, i => { guard = guard || Foes.list[1]; for (const f of Foes.list) { const was = st.get(f) || 'idle'; if (was === 'idle' && f.state !== 'idle') { if (!first) first = i / 60; if (Bow.visible(f)) seen++; else blind++; } if (was === 'idle' && f.hp < (hp.get(f) ?? f.max)) slept++; hp.set(f, f.hp); st.set(f, f.state); } });
       L.push({ ...r, first, seen, blind, slept, guard: Foes.list.includes(guard) && guard.state === 'idle' }); }
     const m = q => L.reduce((a, x) => a + +x[q], 0) / N;
     O[k] = `урон ${m('урон').toFixed(1).padStart(4)} (макс ${Math.max(...L.map(x => x.урон))}) | ${m('сек').toFixed(1).padStart(4)} с | вышел ${Math.round(m('конец') * 100)}% | первый заметил на ${m('first').toFixed(1)} с | на глазах ${m('seen').toFixed(1)}, вне экрана ${m('blind').toFixed(1)} | стрел в спящих ${m('slept').toFixed(1)} | страж не проснулся ${Math.round(m('guard') * 100)}%`; }
   return O; }, [wake, see, fair, V, N, keys]); out[name] = { ...out[name], ...o }; };
 await Promise.all(SETS.flatMap(s => KINDS.map(k => play(s, k))));
 for (const n in out) { console.log('== ' + n); for (const k in out[n]) console.log(k.padEnd(20), out[n][k]); }
 // Обман краем экрана: разбудить и сбежать за край; подойти вплотную к границе обзора; стрелять из-за края.
 const p = await open(); console.log(await p.evaluate(() => { CRYPT.pause = true; const { Foes, Bow } = CRYPT, S = 1 / 60, R = {}, B = BOT; const go = (n, f, each) => { for (let i = 0; i < n; i++) { const d = f(i); CRYPT.step(S, d ? { mx: d[0], my: d[1], hit: false } : { mx: 0, my: 0, hit: !!Bow.target() }); Hero.hp = Hero.max; if (each && each(i)) return i; } return n; };
  const to = (x, y) => () => B.walk(B.path((i, j) => Math.hypot(i * B.G - x, j * B.G - y) < 12));
  // 1. разбудил стража с края обзора и сразу сбежал за край — в дальний угол: догонит ли
  for (const [name, x, y] of [['в левый верхний угол', 90, 190], ['в левый нижний угол', 96, 500]]) { Foes.start(3); const g = Foes.list[0]; go(600, to(250, 400), () => g.state !== 'idle'); const at = Math.round(B.dist(g)); let off = 0, k = 0; const T = go(900, to(x, y), () => { k++; if (!Bow.visible(g)) off++; return k > 30 && B.dist(g) < 45; }); R['разбудил (' + at + ') и сбежал ' + name] = `за краем ${(off / 60).toFixed(1)} с, ${T < 900 ? 'догнал через ' + (T / 60).toFixed(1) + ' с' : 'НЕ догнал'}, состояние ${g.state}`; }
  // 2. места, где страж уже слышал бы героя по радиусу, но молчит, потому что сам не виден
  { let n = 0, hid = 0, arrow = 0; for (let y = 136; y < 570; y += 12) for (let x = 70; x < 510; x += 12) { if (Room.blocked(x, y)) continue; Foes.start(3); const g = Foes.list[0]; Hero.place({ x, y }); for (let i = 0; i < 70 && Math.hypot(g.x - x, g.y - y) < 180; i++) CRYPT.step(S, { mx: 0, my: 0, hit: !!Bow.target() }); if (Math.hypot(g.x - x, g.y - y) >= 180 || !Room.shot(g.x, g.y, x, y)) continue; n++; if (g.state === 'idle') { hid++; if (g.hp < g.max) arrow++; } } R['в радиусе, но страж спит: его не видно'] = `${hid} из ${n} мест, ранен там ${arrow}`; }
  return R; })); });
