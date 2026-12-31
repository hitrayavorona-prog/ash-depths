// Комната: сборка картинки из тайлов по карте, стены и столкновения.
'use strict';

const Room = (() => {
  const LO = 0, UP = 1, TR = 2; // пол, камень, лицевая грань стены
  let cells, W, H, solids = [], all = [];

  const cell = (r, c) => (r < 0 || c < 0 || r >= H || c >= W) ? UP : cells[r][c];

  function load(room) {
    H = room.map.length; W = room.map[0].length;
    cells = room.map.map((row, r) => [...row].map((ch, c) =>
      ch === '#' ? UP : room.map[r - 1][c] === '#' ? TR : LO));
    solids = room.props.filter(p => p.solid).map(p => ({
      x0: p.x - p.solid[0] / 2, x1: p.x + p.solid[0] / 2, y0: p.y - p.solid[1], y1: p.y, high: p.high, x: p.x, y: p.y }));
    all = solids;
  }

  // Тайл лежит на стыке четырёх клеток. Подходящий ищем по соседям 4×4 (255 — всё равно что).
  // Убрать из преград предметы, стоящие в этих точках (пустой список — вернуть все).
  function hide(pts) { solids = all.filter(s => !pts.some(p => p.x === s.x && p.y === s.y)); }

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

  // Ноги героя — прямоугольник 18×8 с центром в (x, y).
  function blocked(x, y, hw = 9, hh = 4) {
    for (const [px, py] of [[x - hw, y - hh], [x + hw, y - hh], [x - hw, y + hh], [x + hw, y + hh]])
      if (cell(Math.floor(py / CELL), Math.floor(px / CELL)) !== LO) return true;
    return solids.some(s => x + hw > s.x0 && x - hw < s.x1 && y + hh > s.y0 && y - hh < s.y1);
  }

  // Обо что ударится стрела в этой точке: 'stone', 'wood' или ничего. shot — чиста ли вся линия выстрела.
  function stops(x, y) {
    if (cell(Math.floor(y / CELL), Math.floor(x / CELL)) !== LO) return 'stone';
    const s = solids.find(s => s.high && x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1);
    return s ? s.high : '';
  }
  function shot(x0, y0, x1, y1) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 5);
    for (let i = 1; i <= n; i++) if (stops(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false;
    return true;
  }

  return { hide, stops, shot, solids: () => solids, load, paint, blocked, get w() { return W * CELL; }, get h() { return H * CELL; } };
})();
