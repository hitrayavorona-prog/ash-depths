// Герой: движение, направление, кадры, смена одежды.
'use strict';

const DIRS = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west'];

const Hero = (() => {
  // Лист героя: 8 строк (направления), в строке 4 кадра покоя и 6 кадров шага.
  const FW = 64, FH = 80, FEET = 70, IDLE = 4, WALK = 6, SPEED = 118;
  const h = { x: 0, y: 0, dir: 0, walking: false, t: 0, outfit: START_OUTFIT, owned: new Set([START_OUTFIT]), change: null };

  function place(s) { h.x = s.x; h.y = s.y; h.dir = DIRS.indexOf(s.dir); }

  function update(dt, mx, my) {
    h.t += dt;
    if (h.change) {
      h.change.t += dt;
      if (h.change.t > .28) h.outfit = h.change.to;
      if (h.change.t > .7) h.change = null;
      h.walking = false; return;
    }
    const len = Math.hypot(mx, my);
    const was = h.walking;
    h.walking = len > .15;
    if (h.walking !== was) h.t = 0;
    if (!h.walking) return;
    const k = Math.min(1, len), v = SPEED * k * dt / len;
    // Поворот с запасом: у границы двух направлений герой не дёргается.
    const a = (Math.PI / 2 - Math.atan2(my, mx)) / (Math.PI / 4), diff = ((a - h.dir + 12) % 8) - 4;
    if (Math.abs(diff) > .6) h.dir = ((Math.round(a) % 8) + 8) % 8;
    const nx = h.x + mx * v, ny = h.y + my * v;
    if (!Room.blocked(nx, h.y)) h.x = nx;
    if (!Room.blocked(h.x, ny)) h.y = ny;
  }

  function wear(id) {
    h.owned.add(id);
    if (h.change || id === h.outfit) return false;
    h.change = { t: 0, to: id };
    h.dir = 0; h.t = 0;
    return true;
  }

  function draw(g, img) {
    const f = h.walking ? IDLE + Math.floor(h.t * 10) % WALK : Math.floor(h.t * 4) % IDLE;
    const x = Math.round(h.x) - FW / 2, y = Math.round(h.y) - FEET;
    g.drawImage(img[h.outfit], f * FW, h.dir * FH, FW, FH, x, y, FW, FH);
  }

  return Object.assign(h, { place, update, wear, draw });
})();
