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
    solids = room.props.filter(p => p.solid).map(p => ({
      x0: p.x - p.solid[0] / 2, x1: p.x + p.solid[0] / 2, y0: p.y - p.solid[1], y1: p.y }));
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

  // Ноги героя — прямоугольник 18×8 с центром в (x, y).
  function blocked(x, y) {
    const hw = 9, hh = 4;
    for (const [px, py] of [[x - hw, y - hh], [x + hw, y - hh], [x - hw, y + hh], [x + hw, y + hh]])
      if (cell(Math.floor(py / CELL), Math.floor(px / CELL)) !== LO) return true;
    return solids.some(s => x + hw > s.x0 && x - hw < s.x1 && y + hh > s.y0 && y - hh < s.y1);
  }

  return { load, paint, blocked, get w() { return W * CELL; }, get h() { return H * CELL; } };
})();
