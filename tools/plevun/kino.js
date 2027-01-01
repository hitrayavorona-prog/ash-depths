// Все движения Плевуна в восьми сторонах, кодом игры: node tools/plevun/kino.js папка [шаг кадров] [head — добить в голову]   (нужен playwright). Кадр — 8 клеток 112×112, два ряда: → ↘ ↓ ↙ / ← ↖ ↑ ↗. Плитки пола едут — видно, скользят ли ноги.
const fs = require('fs'), [out, skip = 2, head = ''] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
require('../boi/srv.js')(async (b, u) => { const S = 112, all = await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map(async oct => { const p = await b.newPage({ viewport: { width: 402, height: 756 } }); p.on('pageerror', e => console.log(String(e.stack)));
  await p.goto(u + '?room=spits'); await p.waitForFunction(() => window.CRYPT && CRYPT.Hero.soul); await p.waitForTimeout(1200);
  await p.evaluate(() => { const d = Foes.draw; Foes.draw = (g, f, a, l) => { window.SHOTS = window.SHOTS || a; return d(g, f, a, l); }; Foes.start(1); }); await p.waitForTimeout(200);
  return p.evaluate(([oct, S, skip, head]) => { CRYPT.pause = true; let seed = 7; Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647; const shots = window.SHOTS;
    Foes.start(1); CRYPT.advance(1 / 60, { mx: 0, my: 0, hit: false }); Room.blocked = () => false; Room.stops = () => false; Room.shot = () => true; Bow.visible = () => true; Bow.see(null);
    const f = Foes.list[0], a = oct * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), R = []; Object.assign(f, { x: 400, y: 400, state: 'idle', t: 0, seed: 0, hits: 0, hp: 20, max: 20, oct, dir: [c, s], see: 0 }); f.view = ['e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne'][oct];
    const k = document.createElement('canvas'); k.width = k.height = S; const g = k.getContext('2d'), kind = Object.keys(ARROWS)[0], shot = h => { const x = -c, y = -s; Foes.hit(f, { dx: x, dy: y, deg: Math.atan2(y, x) * 180 / Math.PI, dmg: 1, kind, head: h }, f.x, f.y, 14); };
    let cyc = 0, was = '', dead = 0;
    for (let i = 0; i < 1500; i++) { const T = i / 60; let far = 150;
      if (i === 90) f.see = 999; if (T < 3.9 || cyc === 1 && f.state === 'chase' && f.t < 2.2) { far = 230; } if (was === 'recover' && f.state === 'chase') cyc++; was = f.state; // покой → заметил → идёт → замах, плевок → стрела в грудь → идёт → стрела в голову → гибель
      if (f.state !== 'die') { Hero.x = f.x + c * far; Hero.y = f.y + s * far; if (cyc === 1 && f.state === 'chase' && !f.a1 && f.t > .75) { f.a1 = 1; shot(false); } if (cyc === 1 && f.state === 'chase' && !f.a2 && f.t > 1.5) { f.a2 = 1; shot(true); } if (cyc === 2 && f.t > .5) { f.hp = 1; shot(!!head); } }
      const hx = Hero.x, hy = Hero.y; Foes.update(1 / 60); Hero.x = hx; Hero.y = hy; Hero.hp = Hero.max; f.x === 0;
      if (i % skip === 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#343a4a'; g.fillRect(0, 0, S, S); g.fillStyle = '#2b303e'; const ox = S / 2 - Math.round(f.x), oy = 84 - Math.round(f.y); for (let y = Math.floor(-oy / 16) - 1; y * 16 + oy < S; y++) for (let x = Math.floor(-ox / 16) - 1; x * 16 + ox < S; x++) if ((x + y) & 1) g.fillRect(x * 16 + ox, y * 16 + oy, 16, 16);
        g.save(); g.translate(ox, oy); Foes.draw(g, f, shots, false); if (f.loose) Foes.skull(g, f, shots); for (const d of Spit.drops) Spit.draw(g, d, false); g.restore(); R.push([k.toDataURL(), f.state, +f.t.toFixed(2)]); }
      if (f.state === 'die' && f.t > 2) break; }
    return R; }, [oct, S, +skip, head]); }));
 const n = Math.max(...all.map(r => r.length)); all.forEach((r, o) => r.forEach(([d], i) => fs.writeFileSync(`${out}/${o}_${String(i).padStart(4, '0')}.png`, Buffer.from(d.split(',')[1], 'base64')))); fs.writeFileSync(out + '/log.json', JSON.stringify(all.map(r => r.map(q => q.slice(1))))); console.log('кадров', all.map(r => r.length).join(' '), n); });
