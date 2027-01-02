// Запуск, камера, отрисовка кадра, осмотр предметов.
'use strict';

(async () => {
  const FRAMES = { torch: 7, candles: 7, candelabra: 7 }; // сколько кадров на листе огня
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
  const names = [...new Set(Object.values(ROOMS).flatMap(r => r.props).flatMap(p => [p.art, p.after]).filter(Boolean))];
  let tiles, quiver, art = {}, wear = {}, icons = {}, shots = {}, bodies = {}, aims = {};
  try {
    [tiles, quiver] = await Promise.all([load('assets/tiles/crypt.png'), load('assets/hero/quiver.png'),
      ...names.map(async n => { art[n] = await load(`assets/props/${n}.png`); }),
      // Герой: тело лицом и спиной и листы опорных поз прицела — что нарисовано для комплекта, сказано в js/skins.js.
      ...Object.keys(SKINS).flatMap(k => [
        ...['front', 'back'].filter(v => SKINS[k][v]).map(async v => { (bodies[k] = bodies[k] || {})[v] = await load(`assets/hero/${k}${v === 'back' ? '-back' : ''}.png`); if (v === 'front') wear[k] = bodies[k][v]; }),
        ...SKINS[k].aims.map(async a => { (aims[k] = aims[k] || {})[a.id] = await load(`assets/hero/bow/${k}-${a.id}.png`); })]),
      ...Object.keys(ARROWS).map(async n => { shots[n] = await load(`assets/arrows/${n}.png`); }),
      ...Object.keys(WEAPONS).map(async n => { const i = await load(`assets/weapons/${n}.png`); shots[n] = i; icons[n] = Weapon.icon(i, WEAPONS[n]); })]);
  } catch (e) { document.getElementById('load').textContent = 'Не загрузилось: ' + e.message; return; }
  document.getElementById('load').remove();

  let place = null, ground, props, floor, tall, lights, found = 0, leaving = 0;
  // Войти в комнату: собрать пол и предметы, расставить врагов варианта n (без n — как задумано в комнате).
  function enter(id, n) {
    const R = ROOMS[id]; place = id; Room.load(R); Hero.place(R.start); ground = Room.paint(tiles); calm(ground);
    props = R.props.map(p => ({ ...p, seed: Math.random() * 6 }));
    floor = props.filter(p => p.flat || p.wall); tall = props.filter(p => !p.flat && !p.wall);
    lights = props.filter(p => p.light).map(p => ({ x: p.x, y: p.y - p.light[0], r: p.light[1], k: p.light[2], s: p.seed }));
    Targets.reset(props); near = null;
    Foes.init(props, R, () => { found = 0; leaving = 0; props.forEach((p, i) => { if (p.exit || R.props[i].find) Object.assign(p, { art: R.props[i].art, find: R.props[i].find }); }); }); // всё, что можно взять, снова на месте
    if (n !== undefined) Foes.start(n); if (vw) follow(1);
  }

  // Лук в опущенной руке — свой лист на каждый вид героя: кулак везде в своём месте.
  for (const k in SKINS) {
    const B = {}; for (const v in bodies[k]) { const held = {}; for (const n in WEAPONS) held[n] = Weapon.sheet(shots[n], WEAPONS[n], SKINS[k][v]); B[v] = { body: bodies[k][v], held }; }
    Hero.dress(k, B, aims[k]);
  }
  Bow.skin(shots); Hero.skin(quiver);
  const cv = document.getElementById('view'), g = cv.getContext('2d'), cam = { x: 0, y: 0 };
  let scale = 2, vw = 0, vh = 0, bottom = 0, near = null;

  // Целое число экранных пикселей на пиксель арта — чтобы картинка была чёткой.
  function resize() {
    const d = window.devicePixelRatio || 1, W = innerWidth * d, H = innerHeight * d;
    const s = Math.max(1, Math.round(Math.min(W / 270, H / 420)));
    scale = s / d; vw = Math.ceil(W / s); vh = Math.ceil(H / s);
    cv.width = vw; cv.height = vh; cv.style.width = vw * scale + 'px'; cv.style.height = vh * scale + 'px';
    bottom = 84 / scale; follow(1);
  }
  Bow.see(f => f.x > cam.x + 8 && f.x < cam.x + vw - 8 && f.y - 20 > cam.y + 4 && f.y - 20 < cam.y + vh - bottom - 4); // видна ли цель на экране (по середине тела)
  function follow(k) {
    const fit = (p, view, size, pad) => size + pad <= view ? (size + pad - view) / 2 : Math.max(0, Math.min(size + pad - view, p));
    const tx = fit(Hero.x - vw / 2, vw, Room.w, 0), ty = fit(Hero.y - 28 - (vh - bottom) / 2, vh, Room.h, bottom);
    cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
  }

  // Живой враг за высоким предметом не должен пропадать из виду.
  const veils = (p, f, w, y) => f.y < p.y && f.y > y + 20 && Math.abs(f.x - p.x) < w / 2 + 6;
  function drawProp(p, t) {
    const i = art[p.art], n = FRAMES[p.art] || 1, w = i.width / n, h = i.height;
    const f = n > 1 ? Math.floor(t * 9 + p.seed * 3) % n : 0;
    const x = Math.round(p.x - w / 2), y = p.y - h;
    if (p.hidden) return;
    if (p.solid) shadow(p.x, p.y - p.solid[1] / 2 + 1, p.solid[0] / 2 + 5, p.solid[1] / 2 + 3);
    if (p.target) return Targets.draw(g, p, i, shots);
    // Высокий предмет перед героем становится полупрозрачным.
    if (!p.flat && !p.wall && h > 50 && (veils(p, Hero, w, y) || Foes.list.some(f => veils(p, f, w, y)))) g.globalAlpha = .5;
    g.drawImage(i, f * w, 0, w, h, x, y, w, h); g.globalAlpha = 1;
  }
  // Предмет стоит перед героем и закрывает его.
  function covers(p) { const i = art[p.art], w = i.width / (FRAMES[p.art] || 1); return p.y > Hero.y && p.y - i.height < Hero.y - 8 && Math.abs(Hero.x - p.x) < w / 2 + 12; }
  // Предмет стоит ближе к нам, чем точка на полу base, и его рисунок закрывает точку экрана (x, y).
  function hides(p, x, y, base) { if (p.hidden || p.target) return false; const i = art[p.art], w = i.width / (FRAMES[p.art] || 1); return p.y > base && Math.abs(x - p.x) < w / 2 + 2 && y > p.y - i.height - 2 && y < p.y; }
  // Пол чуть спокойнее: меньше контраст швов и трещин, чтобы на нём читались герой и стрелы.
  function calm(cv) { const q = cv.getContext('2d'); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(92,98,116,.16)'; q.fillRect(0, 0, cv.width, cv.height); }
  function shadow(x, y, rx, ry) {
    g.fillStyle = 'rgba(4,6,14,.42)'; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), rx, ry, 0, 0, 7); g.fill();
  }

  function findNear() {
    let best = null, bd = 24;
    for (const p of props) if (p.find || p.exit || !Foes.active && (p.gives || p.look)) { // в бою открыты только находка и выход
      const [w, d] = p.solid || [40, 20];
      const dx = Math.max(0, Math.abs(Hero.x - p.x) - w / 2 - 9), dy = Math.max(0, p.y - d - Hero.y - 4, Hero.y - 4 - p.y);
      const q = Math.hypot(dx, dy); if (q < bd) { bd = q; best = p; }
    }
    return best;
  }

  function act() {
    if (!near || Hero.change || leaving) return;
    if (near.exit) { const n = Foes.list.length; leaving = 1e-6; Sound.play('stone'); UI.toast('Зал пройден', `${found ? 'Находка с собой' : 'Находка осталась в нише'}. ${n ? 'Врагов позади: ' + n : 'Врагов не осталось'}. Урон: ${Foes.taken}.`); return; }
    if (near.find) { near.art = near.after; near.find = 0; found = 1; Sound.play('wood'); Light.ring(near.x, near.y - 20, '255,220,140'); UI.toast('Находка', near.note); return; }
    if (near.gives) {
      const id = near.gives; near.art = near.after; delete near.gives; // пустое больше не подсвечиваем
      Hero.wear(id); UI.dressed(id);
    } else UI.toast(near.look);
  }

  function draw(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    g.fillStyle = '#000'; g.fillRect(0, 0, vw, vh);
    const sh = Foes.shake(), c = { x: Math.round(cam.x + sh[0]), y: Math.round(cam.y + sh[1]) }; // дрожит только мир: полоски, кнопки и джойстик стоят на месте
    g.translate(-c.x, -c.y);
    g.drawImage(ground, 0, 0);
    for (const p of floor) drawProp(p, t);
    Spit.stain(g);
    shadow(Hero.x, Hero.y, 15, 5); shadow(Hero.x, Hero.y, 9, 3); // тень под ногами: широкая и плотная в середине
    // Всё, что стоит, рисуем сверху вниз: кто ниже на экране, тот ближе.
    [...tall.map(p => [p.y, () => drawProp(p, t)]),
      ...Bow.arrows.map(a => [a.y, () => Bow.drawArrow(g, a)]),
      ...Foes.gone.map(f => [f.y - (f.t > .5 ? 24 : 0), () => Foes.draw(g, f, shots)]), // лежащее тело — под теми, кто стоит рядом
      ...Foes.gone.filter(f => f.loose).map(f => [f.loose.y, () => Foes.skull(g, f, shots)]), // отлетевшая голова
      ...Foes.list.map(f => [f.y, () => Foes.draw(g, f, shots)]),
      ...Spit.drops.map(d => [d.y, () => Spit.draw(g, d)]),
      [Hero.y, () => Hero.draw(g)]].sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    g.setTransform(1, 0, 0, 1, 0, 0);
    Light.draw(g, c, vw, vh, t, lights, Hero);
    // Герой и летящие стрелы — ещё раз поверх темноты, вполсилы: так они светлее камня и не теряются.
    g.translate(-c.x, -c.y);
    if (!tall.some(covers)) { g.globalAlpha = .3; Hero.draw(g); g.globalAlpha = 1; }
    for (const f of Foes.list) if (!tall.some(p => hides(p, f.x, f.y - 20, f.y))) { g.globalAlpha = f.state === 'notice' ? .36 + .3 * Math.min(1, f.t / .2, (f.wake - f.t) / .12) : .36; Foes.draw(g, f, shots, true); } g.globalAlpha = 1; // пока просыпается — светлее остальных
    g.globalAlpha = .7; for (const d of Spit.drops) if (!tall.some(p => hides(p, d.x, d.y - d.z, d.y))) Spit.draw(g, d, true); g.globalAlpha = 1; // капля поверх темноты: видна в любом углу
    for (const a of Bow.arrows) { const [ax, ay] = a.lie ? [a.x, a.y] : Bow.seen(a); if (!tall.some(p => hides(p, ax, ay, a.y))) Bow.drawArrow(g, a, true); } // за колонной стрела не просвечивает
    if (Hero.diag) Bow.marks(g); if (Spit.show) Spit.zones(g); if (Tact.show) Tact.draw(g);
    g.setTransform(1, 0, 0, 1, 0, 0);
    Targets.marks(g, c); Foes.hud(g);
    if (leaving) { g.fillStyle = `rgba(4,5,10,${Math.min(1, leaving / 1.2)})`; g.fillRect(0, 0, vw, vh); }
    const ch = Hero.change; // вспышка в момент переодевания
    if (ch && ch.t > .12) {
      const k = Math.max(0, 1 - Math.abs(ch.t - .28) / .25), x = Hero.x - c.x, y = Hero.y - 30 - c.y, q = g.createRadialGradient(x, y, 0, x, y, 52);
      q.addColorStop(0, `rgba(255,232,180,${.95 * k})`); q.addColorStop(.45, `rgba(255,190,110,${.5 * k})`); q.addColorStop(1, 'rgba(255,170,90,0)');
      g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - 52, y - 52, 104, 104); g.globalCompositeOperation = 'source-over';
    }
    // Метка над предметом, с которым можно что-то сделать.
    if (near && !ch) {
      const x = Math.round(near.x - c.x), y = Math.round(near.y - art[near.art].height - 9 + Math.sin(t * 5) * 2 - c.y);
      g.fillStyle = '#0b0d14'; g.fillRect(x - 4, y - 1, 9, 3); g.fillRect(x - 3, y + 2, 7, 1); g.fillRect(x - 2, y + 3, 5, 1); g.fillRect(x - 1, y + 4, 3, 1);
      g.fillStyle = near.gives || near.find || near.exit ? '#ffcf6b' : '#b9c4d8'; g.fillRect(x - 3, y, 7, 1); g.fillRect(x - 2, y + 1, 5, 1); g.fillRect(x - 1, y + 2, 3, 1); g.fillRect(x, y + 3, 1, 1);
    }
  }

  function step(dt, inp = UI.read()) {
    if (leaving) { if ((leaving += dt) > 2.6) Foes.start(Foes.trial); return; } // дальше пока ничего нет: зал начинается заново
    if (Foes.down) inp = { mx: 0, my: 0, hit: false }; // павший герой не ходит и не стреляет
    Hero.update(dt, inp.mx, inp.my); if (Hero.foot) { Light.step(Hero.x - Hero.vx * .05, Hero.y, Hero.foot); Hero.foot = 0; } if (Hero.soul) Hero.soul.tick(dt);
    Bow.update(dt, inp.hit, Math.hypot(inp.mx, inp.my) > .15); Foes.update(dt); Hero.settle(dt); Targets.update(dt);
    near = findNear();
    UI.ready(Bow.ready());
    UI.action(near && !Hero.change ? near.verb && (near.gives || near.find || near.exit) ? near.verb : 'Осмотреть' : '');
    Light.update(dt, lights); follow(1 - Math.exp(-dt * 7));
  }

  { const m = /[?&]room=(\w+)/.exec(location.search); enter(m && ROOMS[m[1]] ? m[1] : 'hall'); }
  UI.init(wear, icons, act); addEventListener('resize', resize); resize();
  let last = 0, acc = 0;
  // Сколько бы ни длился кадр, комната живёт одинаковыми шагами STEP.
  function advance(dt, inp) {
    if (Math.abs(dt - STEP) < .002) dt = STEP; // ровные 60 кадров — ровно один шаг
    for (acc += Math.min(.1, dt); acc > STEP - 1e-6; acc -= STEP) step(STEP, inp);
  }
  window.CRYPT = { Hero, Room, get props() { return props; }, enter, get place() { return place; }, get found() { return found; }, get leaving() { return leaving; }, step, advance, Bow, Targets, Foes, get near() { return near; }, act, get cam() { return { x: Math.round(cam.x), y: Math.round(cam.y), scale }; } }; // для проверок
  requestAnimationFrame(function loop(ms) {
    const dt = last ? (ms - last) / 1000 : 0; last = ms;
    if (!window.CRYPT.pause) advance(dt * (window.CRYPT.slow || 1)); // slow — замедленный просмотр из проверочных кнопок
    draw(ms / 1000); requestAnimationFrame(loop);
  });
})();
