// Герой: движение, кадры, смена одежды. Вид один — лицом к игроку, куда бы он ни шёл.
'use strict';

const Hero = (() => {
  // Лист героя: одна строка, 4 кадра покоя и 6 кадров шага.
  const FW = 64, FH = 80, FEET = 70, IDLE = 4, WALK = 6, SPEED = 118;
  const h = { x: 0, y: 0, walking: false, t: 0, outfit: START_OUTFIT, owned: new Set([START_OUTFIT]), change: null };

  function place(s) { h.x = s.x; h.y = s.y; }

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
    const nx = h.x + mx * v, ny = h.y + my * v;
    if (!Room.blocked(nx, h.y)) h.x = nx;
    if (!Room.blocked(h.x, ny)) h.y = ny;
  }

  function wear(id) {
    h.owned.add(id);
    if (h.change || id === h.outfit) return false;
    h.change = { t: 0, to: id };
    h.t = 0;
    return true;
  }

  function draw(g, img) {
    const f = h.walking ? IDLE + Math.floor(h.t * 10) % WALK : Math.floor(h.t * 4) % IDLE;
    const x = Math.round(h.x) - FW / 2, y = Math.round(h.y) - FEET;
    g.drawImage(img[h.outfit], f * FW, 0, FW, FH, x, y, FW, FH);
  }

  return Object.assign(h, { place, update, wear, draw });
})();
