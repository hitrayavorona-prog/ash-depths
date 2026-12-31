// Проверка листа в настоящей игре: node room.js <old|лист.png> <сцена: attack|shots|behead|walk|idle|fight> <кадров> <папка> [сторона 0–7: 0 — вправо, 2 — вниз, 4 — влево, 6 — вверх]   (нужен playwright)
// Файлы игры не меняются: лист, времена кадров, крепление стрел и отлетающая голова подставляются только в тестовом браузере.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [who, scene, n, out, side] = process.argv.slice(2), R = path.join(__dirname, '../../crypt'), O = out + '/', MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
fs.mkdirSync(O, { recursive: true }); const M = who === 'old' ? null : JSON.parse(fs.readFileSync(who.replace(/png$/, 'json')));
const sub = (t, a, b) => { if (!t.includes(a)) throw Error('нет: ' + a.slice(0, 60)); return t.split(a).join(b); };

// Отлетевшая голова: летит по ходу стрелы, кувыркается, отскакивает от плит и стен, докатывается. Стрелы, вошедшие в голову, летят с ней.
const LOOSE = `
  const skullImg = new Image(); skullImg.src = 'assets/foes/dead_head.png';
  function behead(f, a, P) { const v = 80 + Math.random() * 30, s = Math.abs(a.dx) > .3 ? Math.sign(a.dx) : f.nodSide; f.loose = { x: f.x + f.side * P.head[0], y: f.y, z: -P.head[1] - 3, vx: a.dx * v, vy: a.dy * v * .75, vz: 140 + Math.random() * 30, rot: P.tl.head, spin: s * (9 + Math.random() * 3), s, hops: 0 };
    Light.spray(f.loose.x, f.y - f.loose.z + 8, a.dx * .3, -1, '58,40,34', 10); }
  const turnOf = h => { const L = FOES.dead.art.loose, k = ((Math.round(h.rot / (Math.PI * 2) * L.turns) % L.turns) + L.turns) % L.turns; return k; };
  function tumble(f, dt) {
    const h = f.loose; if (h.still) return;
    const nx = h.x + h.vx * dt, ny = h.y + h.vy * dt; if (Room.blocked(nx, h.y, 5, 3)) { h.vx *= -.45; h.spin *= -.6; h.s *= -1; } else h.x = nx; if (Room.blocked(h.x, ny, 5, 3)) h.vy *= -.45; else h.y = ny;
    if (h.vz || h.z > 0) { h.vz -= 620 * dt; h.z += h.vz * dt; h.rot += h.spin * dt;
      if (h.z <= 0) { h.z = 0; h.hops++; Light.puff(h.x, h.y); if (h.hops === 1) Light.step(h.x, h.y, 1); Sound.play('floor'); if (-h.vz > 70 && h.hops < 4) { h.vz *= -.42; h.vx *= .62; h.vy *= .62; h.spin *= .7; } else h.vz = 0; } }
    else { const v = Math.hypot(h.vx, h.vy), w = Math.max(0, v - 75 * dt); if (w < 5) { h.still = true; return; } h.vx *= w / v; h.vy *= w / v; h.rot += h.s * w / 9 * dt; } // катится: поворот по пройденному пути
  }
  function skullDraw(g, f, arrowImg) {
    const h = f.loose, A = f.art, L = A.loose, k = turnOf(h), c = L.cell, X = Math.round(h.x), Y = Math.round(h.y - h.z) - L.low[f.view][k] + 1, a0 = g.globalAlpha, q = Math.max(.25, 1 - h.z / 70);
    g.fillStyle = 'rgba(4,6,14,' + .42 * q + ')'; g.beginPath(); g.ellipse(X, Math.round(h.y), 8 * q, 3 * q, 0, 0, 7); g.fill();
    if (!skullImg.naturalWidth) return; const r = k * Math.PI * 2 / L.turns, P = { head: [0, 0], tl: { head: r } }; g.save(); g.translate(X, Y);
    const ar = b => { if (arrowImg) for (const s of f.arrows) if (s.part === 'head' && behind(f, P, s) === b) stuck(g, f, P, s, arrowImg); };
    ar(true); g.drawImage(skullImg, k * c, A.views.indexOf(f.view) * c, c, c, -c / 2, -c / 2, c, c); ar(false); g.restore(); g.globalAlpha = a0;
  }
`;
function patch(u, b) { if (!M) return b; let t = String(b);
  if (u.endsWith('/dead.png')) return fs.readFileSync(who);
  if (u.endsWith('/data.js')) { const A = M.anims, k = a => [A[a].start, A[a].frames], N = A.walk.frames, T = {}, by = f => Object.fromEntries(M.rows.map(v => [v, f(v)])); for (const a in A) T[a] = A[a].times;
    return t + `\n;Object.assign(FOES.dead.art, ${JSON.stringify({ size: M.cell, feet: M.feet, views: M.rows, idle: k('idle'), walk: k('walk'), wind: k('wind'), strike: k('strike'), recover: k('recover'), die: k('die'), behead: k('behead'), hit: k('hit'), headhit: k('head'), fall: A.die.dur, times: T, stride: M.cycle_px, gait: by(() => [...Array(N)].map((_, i) => (i + 1) / N)), skull: by(() => 8), track: M.track, turn: M.side, loose: M.loose })});`; }
  if (u.endsWith('/foes.js')) {
    const V = ['e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne'], OCT = M.rows.length === 8 ? V.map(v => [v, 1]) : ['e', 'e', 'e', 'e', 'e', 'e', 'e', 'e'].map((v, i) => [v, i > 2 && i < 6 ? -1 : 1]);
    t = t.replace(/OCT = \[.*?\]\];/, `OCT = ${JSON.stringify(OCT)};`);
    t = sub(t, "tilt = Math.atan2(q[1] - q[3], q[0] - q[2]) - Math.atan2(b[1] - b[3], b[0] - b[2]);", "D2R = Math.PI / 180 * a.turn[f.view], tl = { head: q[4] * D2R, chest: (q[5] - 81) * D2R }, tilt = 0;"); t = sub(t, "q[3] - a.feet[1]], tilt };", "q[3] - a.feet[1]], tilt, tl };");
    t = sub(t, "f.side * P.tilt; // угол", "f.side * P.tl[part]; // угол"); t = sub(t, "const c = Math.cos(P.tilt), s = Math.sin(P.tilt), o = P[part]", "const c = Math.cos(P.tl[part]), s = Math.sin(P.tl[part]), o = P[part]"); t = sub(t, "Math.PI / 4 + f.side * P.tilt;", "Math.PI / 4 + f.side * P.tl[s.part];");
    t = sub(t, "    if (st === 'die') return pick('die'", `    const at = (k, a, t) => { const T = a.times[k]; let i = 0; while (i < T.length - 1 && t >= (T[i] + T[i + 1]) / 2) i++; return i; };
    if (st === 'die') { const k = f.loose ? 'behead' : 'die'; return pick(k, at(k, a, f.t)); } if (st === 'windup') return pick('wind', at('wind', a, f.t)); if (st === 'strike') return pick('strike', at('strike', a, f.t)); if (st === 'recover') return pick('recover', at('recover', a, f.t));
    { const L = reacting(f); if (L) return pick(L === 'head' ? 'headhit' : 'hit', at(L, a, f.flinch)); }
    if (st === 'die') return pick('die'`);
    t = sub(t, "  function frame(f) {", LOOSE + "  const reacting = f => { if (f.state !== 'idle' && f.state !== 'chase') return ''; const w = f.state === 'chase'; return f.crit ? f.flinch < (w ? .34 : .7) && 'head' : f.flinch < (w ? .2 : .36) && 'hit'; };\n  function frame(f) {");
    t = sub(t, "  function recoil(f) {", "  function recoil(f) { if (reacting(f) || f.state === 'die') return { shear: 0, sy: 1, nod: 0, up: 0 };"); t = sub(t, "kick = q < .25 ?", "kick = q < .25 && !reacting(f) ?");
    t = sub(t, "    if (f.hp <= 0) { drop(f);", "    if (f.hp <= 0 && a.head && f.art.loose) behead(f, a, P);\n    if (f.hp <= 0) { drop(f);"); t = sub(t, "for (const f of gone) { f.t += dt;", "for (const f of gone) { if (f.loose) tumble(f, dt); f.t += dt;");
    t = sub(t, "if (s.part === part && behind(f, P, s) === back)", "if (s.part === part && !(f.loose && part === 'head') && behind(f, P, s) === back)");
    t = sub(t, "f.was && f.mix < MIX)", "f.was && f.mix < MIX && !f.loose)");
    t = sub(t, "    if (diag && !lit && st !== 'die') zones(g, f);", "    if (f.loose && !lit) skullDraw(g, f, arrowImg);\n    if (diag && !lit && st !== 'die') zones(g, f);"); return t; }
  return b; }
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = M && u.endsWith('/dead_head.png') ? who.replace(/\.png$/, '_head.png') : path.join(R, u === '/' ? 'index.html' : u); fs.readFile(f, (e, b) => { if (e) return r.writeHead(404).end(); try { b = patch(u, b); } catch (x) { console.log(String(x)); process.exit(1); } r.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'text/html' }).end(b); }); });
srv.listen(0, async () => { const wide = side === undefined, b = await chromium.launch(), p = await b.newPage({ viewport: { width: 780, height: 780 }, deviceScaleFactor: wide ? 2 : 1.5 }), errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${srv.address().port}/?pad=tap`); await p.waitForFunction(() => window.CRYPT && CRYPT.Hero.soul && CRYPT.Foes); await p.addStyleTag({ content: 'button,#journal,#toast,.toast{visibility:hidden!important}' });
  const info = await p.evaluate(([scene, oct]) => { CRYPT.pause = true; let q = 7; Math.random = () => (q = q * 16807 % 2147483647) / 2147483647; if (scene !== 'fight') CRYPT.Bow.see(null); const F = CRYPT.Foes, H = CRYPT.Hero; F.start(1); const f = F.list[0], still = scene === 'idle', melee = scene === 'attack'; let at, hero;
    if (oct === null) { at = [melee ? 385 : scene === 'fight' ? 262 : scene === 'behead' ? 385 : 300, 452]; hero = [melee ? 455 : 560, 452]; } else { const a = oct * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), [d, e] = melee ? [42, 28] : scene === 'walk' ? [60, 60] : scene === 'behead' ? [62, 90] : [112, 112]; at = [352 - c * d, 430 - s * d]; hero = [352 + c * e, 430 + s * e]; }
    const put = () => { [f.x, f.y] = at; f.state = still ? 'idle' : 'chase'; f.t = 0; f.hp = f.max = 999; }; if (still) f.see = 0; H.place({ x: hero[0], y: hero[1] });
    for (let i = 0; i < 90; i++) { CRYPT.advance(1 / 60, { mx: 0, my: 0, hit: false }); put(); } f.walk = 0; f.arrows.length = 0; f.flinch = 9; if (scene === 'fight') f.hp = f.max = FOES.dead.hp; window.KIND = Object.keys(ARROWS)[0]; return [Room.blocked(...at), Room.blocked(...hero), H.x - hero[0], H.y - hero[1]]; }, [scene, wide ? null : +side]);
  if (info[0] || info[1] || Math.hypot(info[2], info[3]) > 2) console.log('внимание, место занято:', info.join(' '));
  // выстрелы сцен: [время, в голову, последний]
  const PLAN = { idle: [[.5, 0], [1.4, 0], [2.3, 1], [3.6, 0, 1]], shots: [[.35, 0], [.95, 1], [1.75, 0, 1]], behead: [[.3, 0], [.8, 1, 1]] }[scene] || [], L = [];
  for (let i = 0; i < +n; i++) { const now = PLAN.filter(s => Math.round(s[0] * 60) === i)[0];
    const c = await p.evaluate(async ([now, scene]) => { const f = CRYPT.Foes.list[0], H = CRYPT.Hero; if (now && f) { if (now[2]) f.hp = 1; const dx = f.x - H.x, dy = f.y - H.y, r = Math.hypot(dx, dy), h = now[1]; CRYPT.Foes.hit(f, { dx: dx / r, dy: dy / r, deg: Math.atan2(dy, dx) * 180 / Math.PI, dmg: h ? 8 : 5, kind: KIND, head: !!h }, f.x, f.y, 14); } CRYPT.advance(1 / 60, { mx: 0, my: 0, hit: scene === 'fight' }); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const g = CRYPT.Foes.list[0] || CRYPT.Foes.gone[0], h = g.loose; return [CRYPT.cam.x, CRYPT.cam.y, CRYPT.cam.scale, g.x, g.state, g.t, H.hp, g.arrows.length, h ? [h.x, h.y, h.z].map(Math.round).join(',') + (h.still ? ' лежит' : '') : '']; }, [now, scene]);
    L.push([i, c[4], +c[5].toFixed(3), +c[3].toFixed(1), c[6], c[7], c[8]].join(' ')); const y = (452 - 104 - c[1]) * c[2], S = 340;
    await p.screenshot({ path: O + String(i).padStart(3, '0') + '.png', clip: wide ? { x: 0, y: Math.round(y), width: 780, height: 240 } : { x: Math.max(0, Math.min(780 - S, Math.round((352 - c[0]) * c[2] - S / 2))), y: Math.max(0, Math.min(780 - S, Math.round((430 - 24 - c[1]) * c[2] - S / 2))), width: S, height: S } }); }
  fs.writeFileSync(O + 'log.txt', L.join('\n')); console.log(path.basename(who), scene, side ?? '', 'ошибок', errs.length, errs.slice(0, 2)); await b.close(); srv.close(); });
