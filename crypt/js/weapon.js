// Лук в руке. Картинка лука одна (стоит, рогами влево); здесь она поворачивается, гнётся и ставится в руку.
'use strict';

const Weapon = (() => {
  // Рука с луком в кадрах покоя, бега и шага листа героя: x, y кулака и угол предплечья в градусах.
  const HANDS = [
    [44,58,26],[44,58,26],[44,58,26],[44,58,26], // покой
    [54,53,-23],[55,51,-31],[52,55,-25],[49,59,5],[36,48,49],[36,47,55],[38,52,51],[43,60,24], // бег
    [44,57,19],[47,58,9],[47,57,8],[43,57,21],[40,56,30],[38,57,37],[36,56,40],[39,56,33], // шаг
  ];
  const STRING = '#f1e8d0', SIZE = 96;

  function pixels(img) {
    const c = document.createElement('canvas'), q = c.getContext('2d', { willReadFrequently: true }); c.width = img.width; c.height = img.height; q.drawImage(img, 0, 0);
    return q.getImageData(0, 0, c.width, c.height);
  }
  // Поворот пиксель-арта без мыла: в каждой точке берём самый частый цвет из девяти проб.
  // (x, y) — куда встаёт точка at; fist — прятать рукоять под кулаком; bend — на сколько пикселей рога согнуты назад.
  function put(out, W, H, ox, src, w, x, y, deg, fist, bend = 0) {
    const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), k = w.scale, data = src.data, half = src.height / 2 * k;
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const cu = (px + .5 - x) * c + (py + .5 - y) * s, cv = -(px + .5 - x) * s + (py + .5 - y) * c;
      if (Math.abs(cv) > src.height * k || Math.abs(cu) > src.width * k + 8) continue; // заведомо мимо картинки
      if (fist && Math.abs(cu) < 2.5 && Math.abs(cv) < 4) continue;
      const seen = new Map(); let empty = 0, best = null, n = 0;
      for (let i = 0; i < 9; i++) {
        const dx = (i % 3 - 1) / 3, dy = ((i / 3 | 0) - 1) / 3, v = cv - dx * s + dy * c, u = cu + dx * c + dy * s + bend * (v / half) ** 2;
        const sx = Math.floor(w.at[0] + u / k), sy = Math.floor(w.at[1] + v / k), o = (sy * src.width + sx) * 4;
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
  function sheet(img, w) {
    const src = pixels(strung(img, w));
    return canvas(SIZE * HANDS.length, SIZE, d => HANDS.forEach(([x, y, a], i) => {
      const r = a * Math.PI / 180; put(d, SIZE, SIZE, i * SIZE, src, w, x - Math.cos(r) * 4.5, y - Math.sin(r) * 4.5, a + 90, true); }));
  }
  // Картинка под любым углом: считаем один раз на каждые 5 градусов. Холст 80×80, точка at — в середине.
  const cache = new WeakMap();
  function turn(img, w, deg, bend = 0) {
    const a = (Math.round(deg / 5) * 5 % 360 + 360) % 360, key = a + '|' + bend;
    if (!cache.has(img)) cache.set(img, { raw: pixels(img), turned: new Map() });
    const c = cache.get(img);
    if (!c.turned.has(key)) c.turned.set(key, canvas(80, 80, d => put(d, 80, 80, 0, c.raw, w, 40, 40, a, false, bend)));
    return c.turned.get(key);
  }
  // Лук целиком для ячейки.
  const icon = (img, w) => canvas(44, 48, d => put(d, 44, 48, 0, pixels(strung(img, w)), { ...w, scale: .68 }, 27, 26, -20, false));

  return { sheet, icon, turn, STRING };
})();
