// Лук в руке. Картинка лука одна (стоит, рогами влево); здесь она поворачивается, гнётся и ставится в руку.
'use strict';

const Weapon = (() => {
  const STRING = '#f1e8d0', SIZE = 96;

  function pixels(img) {
    const c = document.createElement('canvas'), q = c.getContext('2d', { willReadFrequently: true }); c.width = img.width; c.height = img.height; q.drawImage(img, 0, 0);
    return q.getImageData(0, 0, c.width, c.height);
  }
  // Поворот пиксель-арта без мыла: в каждой точке берём самый частый цвет из девяти проб.
  // (x, y) — куда встаёт точка at; fist — прятать рукоять под кулаком; bend — на сколько пикселей рога согнуты назад;
  // sq — сжатие вдоль своей оси: так лук и руки укорачиваются в ракурсе. lean — на сколько градусов рога довёрнуты от поперечного
  // положения к линии выстрела: лук держат стоймя, и при выстреле от нас или на нас он виден с ребра.
  function put(out, W, H, ox, src, w, x, y, deg, fist, bend = 0, sq = 1, lean = 0) {
    const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), k = w.scale, data = src.data, half = src.height / 2 * k;
    const L = lean * Math.PI / 180, tan = Math.tan(L), cos = Math.cos(L);
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const ru = (px + .5 - x) * c + (py + .5 - y) * s, rv = -(px + .5 - x) * s + (py + .5 - y) * c, cu = ru - rv * tan, cv = rv / cos;
      if (Math.abs(cv) > src.height * k || Math.abs(cu) > src.width * k + 8) continue; // заведомо мимо картинки
      if (fist && Math.abs(cu) < 2.5 && Math.abs(cv) < 4) continue;
      const seen = new Map(); let empty = 0, best = null, n = 0;
      for (let i = 0; i < 9; i++) {
        const dx = (i % 3 - 1) / 3, dy = ((i / 3 | 0) - 1) / 3, pv = rv - dx * s + dy * c, v = pv / cos, u = ru + dx * c + dy * s - pv * tan + bend * (v / half) ** 2;
        const sx = Math.floor(w.at[0] + u / (k * sq)), sy = Math.floor(w.at[1] + v / k), o = (sy * src.width + sx) * 4;
        if (sx < 0 || sy < 0 || sx >= src.width || sy >= src.height || data[o + 3] < 128) { empty++; continue; }
        const key = data[o] << 16 | data[o + 1] << 8 | data[o + 2], m = (seen.get(key) || 0) + 1; seen.set(key, m); if (m > n) { n = m; best = key; }
      }
      if (empty > 4) continue;
      const o = (py * out.width + ox + px) * 4; out.data[o] = best >> 16; out.data[o + 1] = best >> 8 & 255; out.data[o + 2] = best & 255; out.data[o + 3] = 255;
    }
  }
  function canvas(w, h, paint) {
    const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = w; c.height = h;
    const d = q.createImageData(w, h); paint(d); q.putImageData(d, 0, 0); return c;
  }
  function strung(img, w) {
    const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = img.width; c.height = img.height;
    q.fillStyle = STRING; q.fillRect(Math.floor(w.tips[0][0]) - 1, w.tips[0][1], 2, w.tips[1][1] - w.tips[0][1]); q.drawImage(img, 0, 0); return c;
  }
  // Лист «лук в опущенной руке»: кадр в кадр с покоем, бегом и шагом героя, рисуется поверх.
  // hands — кулак и угол предплечья в каждом кадре (js/skins.js).
  function sheet(img, w, hands) {
    const src = pixels(strung(img, w));
    return canvas(SIZE * hands.length, SIZE, d => hands.forEach(([x, y, a], i) => {
      const r = a * Math.PI / 180; put(d, SIZE, SIZE, i * SIZE, src, w, x - Math.cos(r) * 4.5, y - Math.sin(r) * 4.5, a + 90, true); }));
  }
  // Картинка под любым углом: считаем один раз на каждые 5 градусов. Холст 80×80, точка at — в середине.
  const cache = new WeakMap();
  // fist — под кулаком рукоять не рисуется: кулак нарисован на теле.
  function turn(img, w, deg, bend = 0, sq = 1, fist = false, lean = 0) {
    const a = (Math.round(deg / 5) * 5 % 360 + 360) % 360, key = [a, bend, w.scale, sq = Math.round(sq * 20) / 20, fist, lean = Math.round(lean / 5) * 5].join('|');
    if (!cache.has(img)) cache.set(img, { raw: pixels(img), turned: new Map() });
    const c = cache.get(img);
    if (!c.turned.has(key)) c.turned.set(key, canvas(80, 80, d => put(d, 80, 80, 0, c.raw, w, 40, 40, a, fist, bend, sq, lean)));
    return c.turned.get(key);
  }
  // --- Лук как тело в пространстве (проверочный лучник). Геометрия одна: рукоять at, концы tips, опора стрелы rest (data.js).
  // Мир: X вправо, Y к камере, z вверх. На экране x = X, y = ky·Y − z: высота без сокращения, глубина короче в ky раз.
  // space — как стоит лук при выстреле под углом deg на экране. R — раздел rig у героя (js/skins.js): ky, lift — на сколько градусов
  // линия стрелы поднята при выстреле от нас, cant — наклон лука. Возвращает A — единичный вектор вдоль стрелы и U — вдоль лука вверх:
  // оба как [x на экране, y на экране, глубина]; lam — во сколько раз линия стрелы на экране короче, чем в пространстве.
  // tilt — лук качнулся вперёд в своей плоскости (после спуска).
  function space(deg, R, tilt = 0) {
    const q = deg * Math.PI / 180, cq = Math.cos(q), sq = Math.sin(q), e = R.lift * Math.max(0, -sq) ** 2 * Math.PI / 180, c = Math.cos(e), s = Math.sin(e), K = R.ky;
    const qa = cq * cq * K * K + sq * sq, qb = 2 * s * sq, qc = s * s - K * K * c * c, lam = (-qb + Math.sqrt(qb * qb - 4 * qa * qc)) / (2 * qa);
    const f = Math.atan2((lam * sq + s) / (K * c), lam * cq / c), cf = Math.cos(f), sf = Math.sin(f), g = R.cant * sf * Math.PI / 180, cg = Math.cos(g), sg = Math.sin(g);
    const a = [cf * c, sf * c, s], u = [-cf * s * cg - sf * sg, -sf * s * cg + cf * sg, c * cg], pr = v => [v[0], K * v[1] - v[2], v[1]];
    const t = tilt * Math.PI / 180, ct = Math.cos(t), st = Math.sin(t);
    return { lam, A: pr(a), U: pr(u), At: pr(a.map((v, i) => v * ct - u[i] * st)), Ut: pr(u.map((v, i) => v * ct + a[i] * st)) };
  }
  // Средняя линия лука по картинке: в каждой строке — середина, ширина и косинус наклона плеча.
  const spines = new WeakMap();
  function spine(img) {
    if (spines.has(img)) return spines.get(img);
    const d = pixels(img), rows = [];
    for (let y = 0; y < d.height; y++) { let a = -1, b = -1; for (let x = 0; x < d.width; x++) if (d.data[(y * d.width + x) * 4 + 3] > 127) { if (a < 0) a = x; b = x; } rows.push({ c: (a + b + 1) / 2, w: b - a + 1 }); }
    rows.forEach((r, y) => { const dc = (rows[Math.min(rows.length - 1, y + 1)].c - rows[Math.max(0, y - 1)].c) / (y && y < rows.length - 1 ? 2 : 1); r.k = 1 / Math.hypot(1, dc); });
    const s = { d, rows }; spines.set(img, s); return s;
  }
  // Концы лука относительно рукояти при натяжении pull: [вдоль стрелы, вдоль лука]. Рога не тянутся — от рукояти до конца всегда одно расстояние.
  function tips(w, pull) {
    const brace = (w.at[0] - w.tips[0][0]) * w.scale, half = (w.tips[1][1] - w.at[1]) * w.scale, i = -brace - pull * w.bend * .85;
    return { i, j: Math.sqrt(brace * brace + half * half - i * i), brace, half };
  }
  // Лук — гнутый прут постоянной толщины: средняя линия ставится в пространство и проецируется, цвета поперёк берутся из картинки.
  // A, U — оси из space (вдоль стрелы и вдоль лука), (gx, gy) — рукоять, plot(x, y, цвет, глубина относительно рукояти, мимо центра точки).
  function rod(img, w, A, U, pull, gx, gy, plot) {
    const { d, rows } = spine(img), k = w.scale, T = tips(w, pull), b = -T.i - T.brace, kf = T.j / T.half, px = new Uint32Array(d.data.buffer);
    const at = y => { const y0 = Math.max(0, Math.min(rows.length - 2, Math.floor(y))), f = y - y0, r0 = rows[y0], r1 = rows[y0 + 1], c = r0.c + (r1.c - r0.c) * f;
      const t = (y + .5 - w.at[1]) * k / T.half, i = (c - w.at[0]) * k - b * t * t, j = (y + .5 - w.at[1]) * k * (1 - (1 - kf) * t * t); // j — вниз по картинке
      return [A[0] * i - U[0] * j, A[1] * i - U[1] * j, A[2] * i - U[2] * j, r0.w + (r1.w - r0.w) * f, r0.k + (r1.k - r0.k) * f, c]; };
    let nx = 0, ny = 0;
    for (let y = 0; y <= rows.length - 1; y += .25) {
      const p = at(y), p0 = at(Math.max(0, y - .5)), p1 = at(Math.min(rows.length - 1, y + .5)), tx = p1[0] - p0[0], ty = p1[1] - p0[1], L = Math.hypot(tx, ty) || 1;
      let mx = -ty / L, my = tx / L; const dot = mx * A[0] + my * A[1];
      if (Math.abs(dot) > .05 ? dot < 0 : mx * nx + my * ny < 0) { mx = -mx; my = -my; } // поперёк прута: в сторону выстрела — там у картинки выпуклая сторона
      nx = mx; ny = my;
      const th = Math.max(2.4, p[3] * k * p[4]), row = Math.min(d.height - 1, Math.round(y));
      for (let o = -th / 2 + .2; o < th / 2; o += .4) {
        const sx = Math.max(0, Math.min(d.width - 1, Math.floor(p[5] + (o / th) * rows[row].w))), col = px[row * d.width + sx];
        if (col >>> 24 < 128) continue;
        const X = gx + p[0] + mx * o, Y = gy + p[1] + my * o, ix = Math.floor(X), iy = Math.floor(Y);
        plot(ix, iy, col, p[2], (X - ix - .5) ** 2 + (Y - iy - .5) ** 2);
      }
    }
  }
  // Лук целиком для ячейки.
  const icon = (img, w) => canvas(44, 48, d => put(d, 44, 48, 0, pixels(strung(img, w)), { ...w, scale: .68 }, 27, 26, -20, false));

  return { sheet, icon, turn, STRING, space, rod, tips };
})();
