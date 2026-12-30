// Запуск, камера, отрисовка кадра, осмотр предметов.
'use strict';

(async () => {
  const FRAMES = { torch: 7, candles: 7, candelabra: 7 }; // сколько кадров на листе огня
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
  const names = [...new Set(ROOM.props.flatMap(p => [p.art, p.after]).filter(Boolean))];
  let tiles, art = {}, wear = {};
  try {
    [tiles] = await Promise.all([load('assets/tiles/crypt.png'),
      ...names.map(async n => { art[n] = await load(`assets/props/${n}.png`); }),
      ...Object.keys(OUTFITS).map(async n => { wear[n] = await load(`assets/hero/${n}.png`); })]);
  } catch (e) { document.getElementById('load').textContent = 'Не загрузилось: ' + e.message; return; }
  document.getElementById('load').remove();

  Room.load(ROOM); Hero.place(ROOM.start);
  const ground = Room.paint(tiles), props = ROOM.props.map(p => ({ ...p, seed: Math.random() * 6 }));
  const floor = props.filter(p => p.flat || p.wall), tall = props.filter(p => !p.flat && !p.wall);
  const lights = props.filter(p => p.light).map(p => ({ x: p.x, y: p.y - p.light[0], r: p.light[1], k: p.light[2], s: p.seed }));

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
  function follow(k) {
    const fit = (p, view, size, pad) => size + pad <= view ? (size + pad - view) / 2 : Math.max(0, Math.min(size + pad - view, p));
    const tx = fit(Hero.x - vw / 2, vw, Room.w, 0), ty = fit(Hero.y - 28 - (vh - bottom) / 2, vh, Room.h, bottom);
    cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
  }

  function drawProp(p, t) {
    const i = art[p.art], n = FRAMES[p.art] || 1, w = i.width / n, h = i.height;
    const f = n > 1 ? Math.floor(t * 9 + p.seed * 3) % n : 0;
    const x = Math.round(p.x - w / 2), y = p.y - h;
    if (p.solid) shadow(p.x, p.y - p.solid[1] / 2 + 1, p.solid[0] / 2 + 5, p.solid[1] / 2 + 3);
    // Высокий предмет перед героем становится полупрозрачным.
    if (!p.flat && !p.wall && h > 50 && Hero.y < p.y && Hero.y > y + 20 && Math.abs(Hero.x - p.x) < w / 2 + 6) g.globalAlpha = .5;
    g.drawImage(i, f * w, 0, w, h, x, y, w, h); g.globalAlpha = 1;
  }
  function shadow(x, y, rx, ry) {
    g.fillStyle = 'rgba(4,6,14,.42)'; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), rx, ry, 0, 0, 7); g.fill();
  }

  function findNear() {
    let best = null, bd = 24;
    for (const p of props) if (p.gives || p.look) {
      const [w, d] = p.solid || [40, 20];
      const dx = Math.max(0, Math.abs(Hero.x - p.x) - w / 2 - 9), dy = Math.max(0, p.y - d - Hero.y - 4, Hero.y - 4 - p.y);
      const q = Math.hypot(dx, dy); if (q < bd) { bd = q; best = p; }
    }
    return best;
  }

  function act() {
    if (!near || Hero.change) return;
    if (near.gives) {
      const id = near.gives; near.art = near.after; delete near.gives; // пустое больше не подсвечиваем
      Hero.wear(id); UI.dressed(id);
    } else UI.toast(near.look);
  }

  function draw(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    g.fillStyle = '#000'; g.fillRect(0, 0, vw, vh);
    const c = { x: Math.round(cam.x), y: Math.round(cam.y) };
    g.translate(-c.x, -c.y);
    g.drawImage(ground, 0, 0);
    for (const p of floor) drawProp(p, t);
    shadow(Hero.x, Hero.y, 15, 5);
    let done = false;
    for (const p of tall.sort((a, b) => a.y - b.y)) {
      if (!done && p.y > Hero.y) { Hero.draw(g, wear); done = true; }
      drawProp(p, t);
    }
    if (!done) Hero.draw(g, wear);
    g.setTransform(1, 0, 0, 1, 0, 0);
    Light.draw(g, c, vw, vh, t, lights, Hero);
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
      g.fillStyle = near.gives ? '#ffcf6b' : '#b9c4d8'; g.fillRect(x - 3, y, 7, 1); g.fillRect(x - 2, y + 1, 5, 1); g.fillRect(x - 1, y + 2, 3, 1); g.fillRect(x, y + 3, 1, 1);
    }
  }

  function step(dt) {
    const [mx, my] = UI.move();
    Hero.update(dt, mx, my); near = findNear();
    UI.action(near && !Hero.change ? near.gives ? near.verb : 'Осмотреть' : '');
    Light.update(dt, lights); follow(1 - Math.exp(-dt * 7));
  }

  UI.init(wear, act); addEventListener('resize', resize); resize();
  let last = 0;
  requestAnimationFrame(function loop(ms) {
    const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms;
    step(dt); draw(ms / 1000); requestAnimationFrame(loop);
  });
  window.CRYPT = { Hero, Room, props, step, get near() { return near; }, act }; // для проверок
})();
