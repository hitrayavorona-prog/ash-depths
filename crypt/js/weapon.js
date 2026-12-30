// Оружие в руке. Картинка меча одна (лежит горизонтально, остриём вправо); здесь она ставится в руку для каждого кадра героя.
'use strict';

const Weapon = (() => {
  // Рука в каждом кадре листа героя: x, y начала клинка, угол в градусах, длина (в ракурсе меч короче).
  const HANDS = [
    [44,58,26,1.05],[44,58,26,1.05],[44,58,26,1.05],[44,58,26,1.05], // покой
    [54,53,-23,.99],[55,51,-31,.97],[52,55,-25,.98],[49,59,5,.94],[36,48,49,.92],[36,47,55,.97],[38,52,51,.95],[43,60,24,.96], // бег
    [44,57,19,1.05],[47,58,9,1.02],[47,57,8,1.05],[43,57,21,1.05],[40,56,30,1.05],[38,57,37,.99],[36,56,40,.99],[39,56,33,1.05], // шаг
    [33,56,47,.76],[26,52,147,.75],[28,41,-165,.73],[32,40,-161,.86],[62,46,0,.96],[64,45,0,.89],[61,45,0,.89],[39,58,36,.9], // удар сбоку
    [58,44,-11,1.02],[51,20,-94,.62],[33,23,177,.89],[41,24,177,1.05],[67,62,44,.66],[64,66,44,.62],[63,44,37,1.05], // удар сверху
  ];
  const STRING = '#d8cbb0';
  const SIZE = 96; // в ударе (кадры после 20-го) рукоять целиком закрыта руками и телом

  function pixels(img) {
    const c = document.createElement('canvas'), q = c.getContext('2d', { willReadFrequently: true }); c.width = img.width; c.height = img.height; q.drawImage(img, 0, 0);
    return q.getImageData(0, 0, c.width, c.height);
  }
  // Поворот пиксель-арта без мыла: в каждой точке берём самый частый цвет из девяти проб.
  function put(out, W, H, ox, src, w, x, y, deg, long, fist, back, front = -2.5) {
    const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), k = w.scale, data = src.data;
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const cu = (px + .5 - x) * c + (py + .5 - y) * s, cv = -(px + .5 - x) * s + (py + .5 - y) * c;
      if (Math.abs(cv) > src.height * k || cu < -48 || cu > 70) continue;
      if (fist && cu > back && cu < front && Math.abs(cv) < 4) continue; // здесь рукоять закрыта кулаком
      const seen = new Map(); let empty = 0, best = null, n = 0;
      for (let i = 0; i < 9; i++) {
        const dx = (i % 3 - 1) / 3, dy = ((i / 3 | 0) - 1) / 3, u = (cu + dx * c + dy * s) / k, v = (cv - dx * s + dy * c) / k;
        const sx = Math.floor(w.at[0] + (u > 0 ? u / long : u)), sy = Math.floor(w.at[1] + v), o = (sy * src.width + sx) * 4;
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
  // Лист меча: кадр в кадр с листом героя, рисуется поверх.
  const sheet = (img, w) => { const src = pixels(img); return canvas(SIZE * HANDS.length, SIZE, d => HANDS.forEach((h, i) => put(d, SIZE, SIZE, i * SIZE, src, w, ...h, true, i > 20 && i !== 27 ? -40 : -7))); };
  // Лук вдоль руки (рогами вверх), тетива натянута прямо. Для кадров покоя, шага и бега.
  function carry(img, w) {
    const src = pixels(strung(img, w));
    return canvas(SIZE * 20, SIZE, d => HANDS.slice(0, 20).forEach(([x, y, a], i) => {
      const r = a * Math.PI / 180; put(d, SIZE, SIZE, i * SIZE, src, w, x - Math.cos(r) * 4.5, y - Math.sin(r) * 4.5, a + 90, 1, true, -2.5, 2.5); }));
  }
  function strung(img, w) {
    const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = img.width; c.height = img.height;
    q.fillStyle = STRING; q.fillRect(Math.floor(w.tips[0][0]) - 1, w.tips[0][1], 2, w.tips[1][1] - w.tips[0][1]); q.drawImage(img, 0, 0); return c;
  }
  // Лук и стрела под любым углом: считаем один раз на каждые 5 градусов. Холст 80×80, середина — точка at.
  const turned = new Map();
  function turn(img, w, deg) {
    const a = (Math.round(deg / 5) * 5 % 360 + 360) % 360, key = img.src + a;
    if (!turned.has(key)) turned.set(key, canvas(80, 80, d => put(d, 80, 80, 0, pixels(img), w, 40, 40, a, 1, false)));
    return turned.get(key);
  }
  // Меч или лук целиком для ячейки.
  const icon = (img, w) => canvas(44, 48, d => w.bow ? put(d, 44, 48, 0, pixels(strung(img, w)), { ...w, scale: .68 }, 27, 26, -20, 1, false) : put(d, 44, 48, 0, pixels(img), w, 17, 31, -52, 1, false));

  return { sheet: (img, w) => w.bow ? carry(img, w) : sheet(img, w), icon, turn, STRING };
})();
