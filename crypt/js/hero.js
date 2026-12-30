// Герой: движение, кадры, смена одежды. Ходит всегда лицом к игроку; бьёт в пол-оборота вправо, влево — тот же рисунок зеркально.
'use strict';

// Перекрашенная копия листа для вспышки попадания (фильтры холста на iPhone не работают).
const tint = (() => {
  const done = new Map();
  return (img, color) => {
    if (!done.has(img)) { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = img.width; c.height = img.height; q.drawImage(img, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = color; q.fillRect(0, 0, c.width, c.height); done.set(img, c); }
    return done.get(img);
  };
})();

const Hero = (() => {
  // Лист героя: одна строка кадров 96×96 — 4 покоя, 6 шага, 8 удара.
  const FW = 96, FH = 96, FEET = 78, IDLE = 4, WALK = 6, SPEED = 118;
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

  // Кадр удара по времени: три кадра замаха, на HERO_FIGHT.windup меч уже впереди, дальше возврат.
  const HIT = [[.045, 0], [.09, 1], [.15, 3], [.23, 4], [.3, 5], [.36, 6], [9, 7]];

  function draw(g, img) {
    const a = h.atk, sheet = img[h.outfit];
    const f = a ? IDLE + WALK + HIT.find(q => a.t < q[0])[1] : h.walking ? IDLE + Math.floor(h.t * 10) % WALK : Math.floor(h.t * 4) % IDLE;
    g.save(); g.translate(Math.round(h.x), Math.round(h.y));
    if (h.hp <= 0) { g.rotate(-Math.PI / 2); g.translate(0, 28); }
    else if (a) { const k = a.t < HERO_FIGHT.windup ? -2 : a.t < .3 ? 5 : 2; g.translate(Math.round(a.x * k), Math.round(a.y * k)); if (a.side < 0) g.scale(-1, 1); }
    g.drawImage(h.flash > 0 ? tint(sheet, '#ff8a70') : sheet, f * FW, 0, FW, FH, -FW / 2, -FEET, FW, FH);
    g.restore();
  }

  return Object.assign(h, { place, heal, shift, update, wear, draw });
})();
