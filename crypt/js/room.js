// Комната: сборка картинки из тайлов по карте, стены и столкновения.
'use strict';

const Room = (() => {
  const LO = 0, UP = 1, TR = 2; // пол, камень, лицевая грань стены
  let cells, W, H, solids = [];

  const cell = (r, c) => (r < 0 || c < 0 || r >= H || c >= W) ? UP : cells[r][c];

  function load(room) {
    H = room.map.length; W = room.map[0].length;
    cells = room.map.map((row, r) => [...row].map((ch, c) =>
      ch === '#' ? UP : room.map[r - 1][c] === '#' ? TR : LO));
    dist = null;
    solids = room.props.filter(p => p.solid).map(p => ({
      x0: p.x - p.solid[0] / 2, x1: p.x + p.solid[0] / 2, y0: p.y - p.solid[1], y1: p.y, high: p.high }));
  }

  // Тайл лежит на стыке четырёх клеток. Подходящий ищем по соседям 4×4 (255 — всё равно что).
  function tileFor(r, c) {
    return TILESET.find(t => t.p.every((v, i) =>
      v === 255 || v === cell(r - 2 + (i >> 2), c - 2 + (i & 3))));
  }

  function paint(tiles) {
    const cv = document.createElement('canvas');
    cv.width = W * CELL; cv.height = H * CELL;
    const g = cv.getContext('2d');
    for (let r = 0; r <= H; r++) for (let c = 0; c <= W; c++) {
      const t = tileFor(r, c);
      if (t) g.drawImage(tiles, t.x, t.y, CELL, CELL, c * CELL - CELL / 2, r * CELL - CELL / 2, CELL, CELL);
      else console.warn('Нет тайла для стыка', r, c);
    }
    return cv;
  }

  // Ноги бойца — прямоугольник 18×8 с центром в (x, y).
  function blocked(x, y, hw = 9, hh = 4) {
    for (const [px, py] of [[x - hw, y - hh], [x + hw, y - hh], [x - hw, y + hh], [x + hw, y + hh]])
      if (cell(Math.floor(py / CELL), Math.floor(px / CELL)) !== LO) return true;
    return solids.some(s => x + hw > s.x0 && x - hw < s.x1 && y + hh > s.y0 && y - hh < s.y1);
  }

  // Свободна ли прямая: для взгляда мешает только камень, для пути — ещё и предметы.
  function clear(x0, y0, x1, y1, walk) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6);
    for (let i = 1; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (walk ? blocked(x, y, 8) : cell(Math.floor(y / CELL), Math.floor(x / CELL)) !== LO) return false;
    }
    return true;
  }

  // Остановит ли стрелу эта точка: камень или высокий предмет. shot — чиста ли вся линия выстрела.
  const stops = (x, y) => cell(Math.floor(y / CELL), Math.floor(x / CELL)) !== LO || solids.some(s => s.high && x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1);
  function shot(x0, y0, x1, y1) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 5);
    for (let i = 1; i <= n; i++) if (stops(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false;
    return true;
  }

  // Карта пути к герою: шаги по сетке 16 пикселей, одна на всех врагов. Обновляется раз в четверть секунды.
  const G = 16; let dist = null, age = 0;
  function track(hero, dt) {
    if (dist && (age -= dt) > 0) return;
    age = .25;
    const gw = W * CELL / G, gh = H * CELL / G;
    dist = new Float32Array(gw * gh).fill(Infinity);
    const s = Math.floor(hero.y / G) * gw + Math.floor(hero.x / G), q = [s]; dist[s] = 0;
    for (let i = 0; i < q.length; i++) {
      const c = q[i] % gw, r = (q[i] - c) / gw;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = (r + dr) * gw + c + dc;
        if (dist[k] !== Infinity || blocked((c + dc + .5) * G, (r + dr + .5) * G, 8)) continue;
        dist[k] = dist[q[i]] + 1; q.push(k);
      }
    }
  }
  // Куда идти из точки: самая близкая к герою клетка, до которой можно дойти по прямой.
  function way(x, y) {
    const gw = W * CELL / G, c = Math.floor(x / G), r = Math.floor(y / G); let best = null, bd = Infinity;
    for (let dr = -3; dr <= 3; dr++) for (let dc = -3; dc <= 3; dc++) {
      const d = dist[(r + dr) * gw + c + dc], tx = (c + dc + .5) * G, ty = (r + dr + .5) * G;
      if (d < bd && Math.hypot(tx - x, ty - y) > 3 && clear(x, y, tx, ty, true)) { bd = d; best = [tx - x, ty - y]; }
    }
    return best;
  }

  return { forget() { dist = null; }, track, way, clear, stops, shot, solids: () => solids, load, paint, blocked, get w() { return W * CELL; }, get h() { return H * CELL; } };
})();
