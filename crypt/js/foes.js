// Противники. Числа — FOES в data.js. Противник стоит в списке мишеней (Targets.list): автоприцел, упреждение и попадания стрел
// работают по нему так же, как по чучелу. Здесь — его поведение, урон герою, временный рисунок и проверочные бои.
// Три разные зоны: тело (box — чем упирается в стены), зона попадания стрелы (r вокруг ног) и зона удара (reach × wide перед ним).
'use strict';

const Foes = (() => {
  const list = [], gone = []; // живые и падающие
  let props = [], dummies = [], trial = 0, rest = 0, taken = 0, down = 0, hurtT = 9, flow = null, flowT = 0, diag = /[?&](zones|debug)/.test(location.search);
  const HP = 100, G = 16, box = [7, 4]; // здоровье героя; шаг сетки обхода; половины тела противника
  // Проверочные бои: где стоит герой и где противники.
  const TRIALS = [null,
    { name: '1 на просторе', hero: [160, 318], at: [[560, 470]] },
    { name: '1 вплотную', hero: [352, 330], at: [[386, 330]] },
    { name: '2 с двух сторон', hero: [352, 400], at: [[110, 400], [596, 400]] },
    { name: '3 среди преград', hero: [352, 330], at: [[120, 520], [600, 520], [352, 545]] }];

  function init(p) { props = p; dummies = p.filter(q => q.target); Hero.hp = Hero.max = HP; button(); const m = /[?&]foes=(\d)/.exec(location.search); if (m) start(+m[1]); }
  function spawn(kind, x, y) {
    for (let r = 0; r < 120 && !free(x, y); r += 8) for (let a = 0; a < 6.28; a += .5) if (free(x + Math.cos(a) * r, y + Math.sin(a) * r)) { x += Math.cos(a) * r; y += Math.sin(a) * r; break; } // место занято — встаёт рядом
    const f = Object.assign({ foe: kind, x, y, vx: 0, vy: 0, dir: [0, 1], side: 1, state: 'idle', t: 0, walk: 0, flinch: 9, reel: 9, from: [0, 0], crit: false, seed: Math.random() * 9,
      sway: 0, spin: 0, arrows: [], marks: [], hits: 0, struck: false }, FOES[kind]);
    f.max = f.hp; list.push(f); Targets.list.push(f); return f;
  }
  function clear() { for (const f of list) drop(f); list.length = gone.length = 0; Targets.extra.length = 0; }
  const drop = f => { const i = Targets.list.indexOf(f); if (i >= 0) Targets.list.splice(i, 1); };
  // Бой n: чучела убираются из комнаты, герой встаёт на место, здоровье полное. Бой 0 — чучела возвращаются.
  function start(n) {
    clear(); trial = n; rest = 0; taken = 0; down = 0; Bow.reset(); Hero.hp = Hero.max; flow = null;
    Targets.list.length = 0; for (const d of dummies) d.hidden = !!n; Room.hide(n ? dummies : []); // в бою чучел нет совсем: ни мишеней, ни преград
    if (!n) { for (const d of dummies) Targets.list.push(d); label(); return; }
    const T = TRIALS[n]; Hero.place({ x: T.hero[0], y: T.hero[1] }); for (const [x, y] of T.at) spawn('dead', x, y).state = 'chase'; label(); // в проверочном бою противники сразу идут к герою
  }

  // --- Обход преград: волна по сетке от героя; каждый идёт в соседнюю клетку, которая ближе к герою.
  const free = (x, y) => !Room.blocked(x, y, box[0], box[1]);
  function wave() {
    const W = Math.ceil(Room.w / G), H = Math.ceil(Room.h / G), d = new Int16Array(W * H).fill(-1), q = [];
    const c0 = Math.floor(Hero.x / G), r0 = Math.floor(Hero.y / G); d[r0 * W + c0] = 0; q.push(c0, r0);
    for (let i = 0; i < q.length; i += 2) { const c = q[i], r = q[i + 1], v = d[r * W + c];
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = c + dc, b = r + dr; if (a < 0 || b < 0 || a >= W || b >= H || d[b * W + a] >= 0 || !free(a * G + G / 2, b * G + G / 2)) continue; d[b * W + a] = v + 1; q.push(a, b); } }
    flow = { W, H, d };
  }
  // Прямая до точки свободна для тела.
  function clearWay(x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6); for (let i = 1; i <= n; i++) if (!free(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; }
  function heading(f) {
    if (clearWay(f.x, f.y, Hero.x, Hero.y)) return [Hero.x - f.x, Hero.y - f.y];
    const { W, H, d } = flow, c = Math.floor(f.x / G), r = Math.floor(f.y / G); let best = null, bd = d[r * W + c] < 0 ? 1e9 : d[r * W + c];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const a = c + dc, b = r + dr; if (a < 0 || b < 0 || a >= W || b >= H) continue; const v = d[b * W + a];
      if (v < 0 || v >= bd || dc && dr && (d[r * W + a] < 0 || d[b * W + c] < 0)) continue; bd = v; best = [a * G + G / 2 - f.x, b * G + G / 2 - f.y]; } // углы не срезает
    return best || [Hero.x - f.x, Hero.y - f.y];
  }
  // Между двумя точками нет стены и преграды — для удара: сквозь колонну и угол он не достаёт.
  function open(x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3); for (let i = 1; i < n; i++) if (Room.blocked(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, .5, .5)) return false; return true; }
  // Мягкое столкновение с героем: тела расталкиваются тем сильнее, чем глубже зашли друг в друга, но не намертво —
  // герой может протиснуться, а запереть его нельзя. Противник уступает больше (70 %); кого держит стена — тот стоит, двигается другой.
  const BODY = 15, PUSH = 14;
  function shove(f, dt) {
    let ax = f.x - Hero.x, ay = f.y - Hero.y, q = Math.hypot(ax, ay); if (q >= BODY) return; if (q < .01) { ax = Math.cos(f.seed); ay = Math.sin(f.seed); q = 1; }
    const k = Math.min(BODY - q, (BODY - q) * PUSH * dt), ux = ax / q, uy = ay / q, x0 = f.x, y0 = f.y;
    move(f, ux * k * .7, uy * k * .7); const left = k - Math.hypot(f.x - x0, f.y - y0); // что не смог пройти противник, проходит герой
    if (Room.blocked(Hero.x - ux * left, Hero.y)) { if (!Room.blocked(Hero.x, Hero.y - uy * left)) Hero.y -= uy * left; } else { Hero.x -= ux * left; if (!Room.blocked(Hero.x, Hero.y - uy * left)) Hero.y -= uy * left; }
  }
  function move(f, dx, dy) { if (free(f.x + dx, f.y)) f.x += dx; if (free(f.x, f.y + dy)) f.y += dy; }

  // --- Поведение. idle — не заметил; chase — идёт к герою; windup — замах (направление уже выбрано); strike — удар; recover — восстановление.
  const set = (f, s) => { f.state = s; f.t = 0; };
  function zone(f, x, y) { const u = (x - f.x) * f.dir[0] + (y - f.y) * f.dir[1], v = Math.abs(-(x - f.x) * f.dir[1] + (y - f.y) * f.dir[0]); return u > -4 && u < f.reach && v < f.wide; }
  function think(f, dt) {
    const dx = Hero.x - f.x, dy = Hero.y - f.y, far = Math.hypot(dx, dy) || 1, x0 = f.x, y0 = f.y, alive = !down;
    f.t += dt; f.flinch += dt; f.reel += dt; if (alive) shove(f, dt);
    if (f.state === 'idle') { if (alive && (far < f.see && Room.shot(f.x, f.y, Hero.x, Hero.y) || f.hits)) { set(f, 'chase'); Sound.play('groan'); } }
    else if (f.state === 'chase') {
      if (!alive) set(f, 'idle');
      else if (far < f.near && clearWay(f.x, f.y, Hero.x, Hero.y)) { f.dir = [dx / far, dy / far]; f.side = dx < 0 ? -1 : 1; set(f, 'windup'); Sound.play('groan'); } // направление удара решено здесь и больше не меняется
      else { let [hx, hy] = heading(f); const L = Math.hypot(hx, hy) || 1, v = f.speed * (f.reel < f.stagger ? .35 : 1); hx /= L; hy /= L;
        for (const o of list) if (o !== f) { const ax = f.x - o.x, ay = f.y - o.y, q = Math.hypot(ax, ay) || 1; if (q < 18) { hx += ax / q * (18 - q) / 9; hy += ay / q * (18 - q) / 9; } } // не слипаются в одного
        move(f, hx * v * dt, hy * v * dt); f.dir = [dx / far, dy / far]; if (Math.abs(dx) > 4) f.side = dx < 0 ? -1 : 1; f.walk += v * dt; }
    } else if (f.state === 'windup') { if (f.t >= f.windup) { set(f, 'strike'); Sound.play('swing'); if (alive && zone(f, Hero.x, Hero.y) && open(f.x, f.y, Hero.x, Hero.y)) harm(f.dmg, f.dir); } } // удар — один миг: герой в зоне и между ними нет преграды
    else if (f.state === 'strike') { if (f.t >= f.strike) set(f, 'recover'); } else if (f.state === 'recover') { if (f.t >= f.recover) set(f, 'chase'); }
    f.vx = (f.x - x0) / dt; f.vy = (f.y - y0) / dt; // скорость — для упреждения стрелка
  }
  function harm(n, dir) {
    Hero.hp = Math.max(0, Hero.hp - n); taken += n; hurtT = 0; Sound.play('ouch'); if (Hero.soul) Hero.soul.hurt(dir[0], dir[1]);
    if (!Hero.hp) { down = 1e-6; Bow.reset(); if (Hero.soul) Hero.soul.die(); }
  }
  // Стрела попала. Урон, цифра, стрела остаётся в теле, тело дёргается по ходу стрелы. Атаку попадание не прерывает: на ходу он лишь сбивается с шага.
  function hit(f, a, x, y, half) {
    const q = a.deg * Math.PI / 180, c = Math.cos(q), s = Math.sin(q), back = a.dy > .35, px = a.to ? a.to[0] - f.x : x - f.x + c * half, py = a.to ? a.to[1] - f.y : y - f.y + s * half, bury = 7 + Math.random() * 4;
    f.hits++; f.hp -= a.dmg; f.flinch = 0; f.from = [a.dx, a.dy]; f.crit = !!a.head;
    if (f.reel > f.steady) f.reel = 0; // с шага сбивается не чаще раза в steady секунд: частыми попаданиями его не удержать
    f.arrows.push({ kind: a.kind, deg: a.deg, x: px + c * (bury - half), y: py + s * (bury - half), px, py, c, s, back, head: !!a.head, t: 0 }); if (f.arrows.length > 3) f.arrows.shift();
    f.marks.push({ n: a.dmg, t: 0, x: (Math.random() - .5) * 10, crit: !!a.head });
    Light.chips(f.x + px, f.y + py, '70,84,62', a.head ? 12 : 7); Light.puff(f.x + px, f.y + py); Sound.play(a.head ? 'skull' : 'flesh');
    if (f.hp <= 0) { drop(f); list.splice(list.indexOf(f), 1); gone.push(f); Targets.extra.push(f); set(f, 'die'); f.vx = f.vy = 0; Sound.play('fall'); }
  }

  function update(dt) {
    if (down) { down += dt; if (Hero.soul ? !Hero.soul.dead && down > .5 : down > 1.6) { UI.toast('Душа пала', 'Бой начат заново.'); start(trial); } } // душа вернулась — бой с начала
    hurtT += dt;
    if (list.length && ((flowT -= dt) <= 0 || !flow)) { flowT = .2; wave(); }
    for (const f of [...list]) think(f, dt);
    for (let i = gone.length; i--;) { const f = gone[i]; f.t += dt; f.flinch += dt; if (f.t > 2.2) { gone.splice(i, 1); Targets.extra.splice(Targets.extra.indexOf(f), 1); } }
    if (trial && !list.length && !down) { if (!rest) { rest = 1e-6; UI.toast('Победа', taken ? 'Получено урона: ' + taken + '.' : 'Без единого удара.'); } else if ((rest += dt) > 3.5) start(trial); }
  }

  // --- Временный рисунок: сутулая фигура с длинными руками, собранная из прямоугольников. Ноги стоят в (0, 0).
  const SKIN = '#7f8f74', SHADE = '#56634f', RAG = '#4c3f3b', INK = '#12161a', MOUTH = '#1a0f10', EYE = '#d8e6a0';
  function figure(g, f) {
    const s = f.side, st = f.state, k = st === 'windup' ? Math.min(1, f.t / f.windup) : 0, D = f.dir;
    const step = st === 'chase' ? Math.sin(f.walk * .32) : 0, bob = st === 'chase' ? Math.abs(step) * 1.5 : st === 'idle' ? Math.sin(f.t * 2 + f.seed) * .6 : 0;
    const lean = st === 'windup' ? -2.5 * k : st === 'strike' ? 5 : st === 'recover' ? 5 * Math.max(0, 1 - f.t / .5) : 1.5; // корпус: назад в замахе, вперёд в ударе
    const lx = D[0] * lean, ly = (st === 'strike' ? 4 : st === 'recover' ? 4 * Math.max(0, 1 - f.t / .5) : 0) - bob;
    const sh = [lx + s * 1, -29 + ly], head = [lx * 1.3 + s * 3, -37 + ly + (st === 'windup' ? -1.5 * k : 0)];
    // руки: висят до колен; в замахе — над головой; в ударе — вперёд и вниз по направлению удара
    let hand;
    if (st === 'windup') { const e = 1 - (1 - k) ** 3; hand = [sh[0] + (s * 4) * (1 - e) - D[0] * 4 * e, -11 + (-52 + 11) * e]; }
    else if (st === 'strike') hand = [D[0] * 21, -9 + D[1] * 9];
    else if (st === 'recover') { const e = Math.min(1, f.t / .55); hand = [D[0] * 21 * (1 - e) + (sh[0] + s * 4) * e, (-9 + D[1] * 9) * (1 - e) - 11 * e]; }
    else hand = [sh[0] + s * 4 + step * 2, -11 + ly];
    const parts = [];
    const rect = (x, y, w, h, col) => parts.push([Math.round(x), Math.round(y), w, h, col]);
    const limb = (x0, y0, x1, y1, col) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 2); for (let i = 0; i <= n; i++) rect(x0 + (x1 - x0) * i / n - 1, y0 + (y1 - y0) * i / n - 1, 2, 2, col); };
    limb(sh[0] - s * 5, sh[1], hand[0] - s * 4, hand[1], SHADE);                                   // дальняя рука
    rect(-4 + step * 2, -13, 3, 13, SHADE); rect(1 - step * 2, -13, 3, 13, SKIN);                  // ноги
    rect(-5 + lx * .4, -19 + ly * .5, 10, 8, RAG); rect(-5 + lx * .8, -27 + ly, 10, 9, SKIN); rect(-5 + lx * .8, -24 + ly, 10, 2, SHADE); // лохмотья, грудь, рёбра
    rect(sh[0] - 5, sh[1] - 2, 10, 3, SKIN);                                                       // плечи
    rect(head[0] - 4, head[1] - 4, 8, 8, SKIN); rect(head[0] - 4, head[1] + 2, 8, 2, SHADE);       // голова
    rect(head[0] + s * 1 - 1, head[1] - 2, 2, 2, EYE);
    if (st === 'windup' || st === 'strike') rect(head[0] + s * 1 - 1, head[1] + 1, 3, 1 + Math.round(2 * (st === 'strike' ? 1 : k)), MOUTH); // рот открыт
    limb(sh[0] + s * 5, sh[1], hand[0] + s * 2, hand[1], SKIN); rect(hand[0] + s * 2 - 2, hand[1] - 1, 4, 4, SKIN); // ближняя рука и кисть
    g.fillStyle = INK; for (const [x, y, w, h] of parts) g.fillRect(x - 1, y - 1, w + 2, h + 2);
    for (const [x, y, w, h, col] of parts) { g.fillStyle = col; g.fillRect(x, y, w, h); }
    if (st === 'strike') { g.globalAlpha *= .7 * (1 - f.t / f.strike); g.fillStyle = '#e8f0d8'; for (let i = 0; i < 9; i++) { const e = i / 8; g.fillRect(Math.round(D[0] * (6 + 15 * e) - D[1] * 3), Math.round(-50 + (41 + D[1] * 9) * e * e - D[0] * 0), 2, 2); } } // след удара
    return k;
  }
  // Рисунок с листа кадров. Смотрит вправо; влево — зеркально. Какой кадр — решает состояние, а не частота кадров экрана.
  const sheets = {};
  function sheet(f) { const a = f.art; if (!a) return null; let s = sheets[f.foe]; if (!s) { s = sheets[f.foe] = new Image(); s.src = a.src; } return s.complete && s.naturalWidth ? s : null; }
  function frame(f) {
    const a = f.art, st = f.state, pick = (k, i) => a[k][0] + Math.max(0, Math.min(a[k][1] - 1, Math.floor(i)));
    if (st === 'die') return pick('die', f.t / .08);
    if (st === 'windup') return pick('wind', f.t / f.windup * a.wind[1] * 1.5);          // руки подняты уже к двум третям замаха и там замирают
    if (st === 'strike') return pick('strike', f.t / f.strike * a.strike[1]);
    if (st === 'recover') return f.t < .2 ? pick('strike', 9) : pick('recover', (f.t - .2) / (f.recover - .2) * a.recover[1]); // после удара миг стоит согнувшись
    if (f.crit && f.flinch < .36) return pick('head', f.flinch / .09);
    if (f.flinch < .24) return pick('hit', f.flinch / .06);
    return st === 'chase' ? a.walk[0] + Math.floor(f.walk / 5) % a.walk[1] : a.idle[0] + Math.floor(f.t * 5 + f.seed) % a.idle[1];
  }
  function sprite(g, f, img) { const a = f.art, n = frame(f); g.save(); g.scale(f.side, 1); g.drawImage(img, n * a.size, 0, a.size, a.size, -a.feet[0], -a.feet[1], a.size, a.size); g.restore(); return f.state === 'windup' ? Math.min(1, f.t / f.windup) : 0; }
  function draw(g, f, arrowImg, lit) {
    const img = sheet(f), body = () => img ? sprite(g, f, img) : figure(g, f);
    const st = f.state, q = f.flinch, kick = q < .25 ? Math.exp(-q / .07) * (f.crit ? 5 : 3) : 0, a0 = g.globalAlpha;
    let fall = 0, fade = 1; if (st === 'die') { fall = Math.min(1, f.t / .38) ** 2; fade = f.t > 1.5 ? Math.max(0, 1 - (f.t - 1.5) / .6) : 1; }
    if (!lit) { g.fillStyle = 'rgba(4,6,14,.42)'; g.globalAlpha = a0 * fade; g.beginPath(); g.ellipse(Math.round(f.x), Math.round(f.y), 10 + fall * 6, 4, 0, 0, 7); g.fill(); }
    g.save(); g.globalAlpha = a0 * fade; g.translate(Math.round(f.x + f.from[0] * (kick + (img ? 0 : fall * 7))), Math.round(f.y + f.from[1] * (kick + (img ? 0 : fall * 4))));
    if (!img) { if (fall) { const way = f.from[0] < 0 ? -1 : 1; g.rotate(way * fall * 1.45); g.translate(0, fall * 3); } else if (f.crit && q < .4) g.rotate((f.from[0] || .4) * .35 * Math.exp(-q / .12)); } // временная фигура валится поворотом
    const keep = !(img && st === 'die' && f.t > .12); // у падающего тела стрелы не висят в воздухе
    if (keep) for (const a of f.arrows) if (a.back) stick(g, a, arrowImg);
    const k = body(); g.globalAlpha = a0 * fade;
    if (keep) for (const a of f.arrows) if (!a.back) stick(g, a, arrowImg);
    if (!lit && (q < .09 || st === 'windup' && k > .75)) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a0 * (q < .09 ? .7 : (k - .75) * 2.4); body(); g.globalCompositeOperation = 'source-over'; } // вспышка: попадание и конец замаха
    g.restore(); g.globalAlpha = a0;
    if (!lit && st !== 'die' && f.hp < f.max) { const w = 14, x = Math.round(f.x) - w / 2, y = Math.round(f.y) - (f.art ? 64 : 50); g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, 4); g.fillStyle = '#b8473c'; g.fillRect(x, y, Math.ceil(w * f.hp / f.max), 2); }
    if (diag && !lit && st !== 'die') zones(g, f);
  }
  function stick(g, a, arrowImg) {
    const i = Weapon.turn(arrowImg[a.kind], ARROWS[a.kind], a.deg); g.save();
    if (!a.back) { const nx = -a.s * 40, ny = a.c * 40; g.beginPath(); g.moveTo(a.px + nx, a.py + ny); g.lineTo(a.px - nx, a.py - ny); g.lineTo(a.px - nx - a.c * 60, a.py - ny - a.s * 60); g.lineTo(a.px + nx - a.c * 60, a.py + ny - a.s * 60); g.clip(); }
    g.drawImage(i, Math.round(a.x) - 40, Math.round(a.y) - 40); g.restore();
  }
  // Диагностика: зона попадания стрелы (зелёная), тело (синее), зона удара (красная — в замахе и ударе).
  function zones(g, f) {
    g.lineWidth = 1; g.strokeStyle = '#4dff7a'; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.stroke();
    g.strokeStyle = '#4aa3ff'; g.strokeRect(f.x - box[0] + .5, f.y - box[1] + .5, box[0] * 2, box[1] * 2);
    if (f.state === 'windup' || f.state === 'strike') { const [dx, dy] = f.dir, nx = -dy * f.wide, ny = dx * f.wide; g.strokeStyle = '#ff5a4a'; g.beginPath();
      g.moveTo(f.x - dx * 4 + nx, f.y - dy * 4 + ny); g.lineTo(f.x + dx * f.reach + nx, f.y + dy * f.reach + ny); g.lineTo(f.x + dx * f.reach - nx, f.y + dy * f.reach - ny); g.lineTo(f.x - dx * 4 - nx, f.y - dy * 4 - ny); g.closePath(); g.stroke(); }
  }
  // Здоровье героя — полоска в левом верхнем углу; видна в бою и пока герой ранен.
  function hud(g) {
    if (!trial && Hero.hp >= Hero.max) return;
    const w = 64, x = 8, y = 8, k = Hero.hp / Hero.max; g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, 7); g.fillStyle = '#3a2326'; g.fillRect(x, y, w, 5);
    g.fillStyle = hurtT < .25 ? '#ffffff' : '#c9d6e8'; g.fillRect(x, y, Math.round(w * k), 5);
  }
  // Кнопка проверочного боя: нет → 1 → 2 → 3 → среди преград.
  let btn = null;
  function button() { btn = document.createElement('button'); btn.id = 'trial'; btn.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top) + 8px);right:8px;z-index:5;font:12px/1 sans-serif;padding:8px 10px;border-radius:8px;border:1px solid #556;background:rgba(14,16,24,.78);color:#dfe6f2';
    btn.onclick = () => { start((trial + 1) % TRIALS.length); btn.blur(); }; document.body.appendChild(btn); label(); }
  function label() { if (btn) btn.textContent = 'Бой: ' + (trial ? TRIALS[trial].name : 'нет'); }

  return { list, gone, init, start, spawn, update, hit, draw, hud, zone, get active() { return !!trial && list.length > 0; }, get trial() { return trial; }, get down() { return !!down; }, get taken() { return taken; }, get won() { return !!rest; }, get diag() { return diag; }, set diag(v) { diag = v; } };
})();
