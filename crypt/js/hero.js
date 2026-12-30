// Герой: движение, кадры, смена одежды. Вид один — лицом к игроку, куда бы он ни шёл.
'use strict';

const Hero = (() => {
  // Лист героя: одна строка, 4 кадра покоя и 6 кадров шага.
  const FW = 64, FH = 80, FEET = 70, IDLE = 4, WALK = 6, SPEED = 118;
  const h = { x: 0, y: 0, walking: false, t: 0, outfit: START_OUTFIT, owned: new Set([START_OUTFIT]), change: null,
    r: HERO_FIGHT.r, hp: HERO_FIGHT.hp, face: [0, 1], atk: null, wait: 0, safe: 0, push: null, flash: 0 };

  function place(s) { h.x = s.x; h.y = s.y; }
  function heal() { h.hp = HERO_FIGHT.hp; h.atk = h.push = null; h.wait = h.safe = h.flash = 0; }
  function shift(dx, dy) {
    if (!Room.blocked(h.x + dx, h.y)) h.x += dx;
    if (!Room.blocked(h.x, h.y + dy)) h.y += dy;
  }

  function update(dt, mx, my) {
    h.t += dt;
    h.wait -= dt; h.safe -= dt; h.flash -= dt;
    if (h.push) { shift(h.push.x * dt, h.push.y * dt); if ((h.push.t -= dt) <= 0) h.push = null; }
    if (h.hp <= 0) { h.walking = false; return; }
    if (h.change) {
      h.change.t += dt;
      if (h.change.t > .28) h.outfit = h.change.to;
      if (h.change.t > .7) h.change = null;
      h.walking = false; return;
    }
    // В замахе ноги стоят (подшаг делает бой); дальше удар можно оборвать шагом.
    if (h.atk && h.atk.t < HERO_FIGHT.windup) { h.walking = false; return; }
    const len = Math.hypot(mx, my);
    const was = h.walking;
    h.walking = len > .15;
    if (h.walking !== was) h.t = 0;
    if (!h.walking) return;
    const k = Math.min(1, len), v = SPEED * k * dt / len;
    h.face = [mx / len, my / len];
    shift(mx * v, my * v);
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
    let ox = 0, oy = 0;
    if (h.atk) { const a = h.atk, k = a.t < HERO_FIGHT.windup ? -2 : a.t < .26 ? 4 : 0; ox = Math.round(a.x * k); oy = Math.round(a.y * k); }
    const x = Math.round(h.x) - FW / 2 + ox, y = Math.round(h.y) - FEET + oy;
    if (h.hp <= 0) { g.save(); g.translate(Math.round(h.x), Math.round(h.y)); g.rotate(-Math.PI / 2); g.drawImage(img[h.outfit], 0, 0, FW, FH, -FW / 2, -FEET + 28, FW, FH); g.restore(); return; }
    if (h.flash > 0) g.filter = 'brightness(1.6) sepia(1) hue-rotate(-50deg) saturate(4)';
    g.drawImage(img[h.outfit], f * FW, 0, FW, FH, x, y, FW, FH);
    g.filter = 'none';
  }

  return Object.assign(h, { place, heal, shift, update, wear, draw });
})();
