// Мишени: чучела, по которым пробуем стрельбу. Стоят в комнате как предметы с пометкой target.
'use strict';

const Targets = (() => {
  const list = [], extra = []; // extra — павшие противники: цифры урона над ними ещё видны
  // Цифры урона 3×5.
  const DIGITS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111'];

  function reset(props) {
    list.length = 0;
    for (const p of props) if (p.target) { Object.assign(p, TARGETS[p.target], { sway: 0, spin: 0, arrows: [], marks: [], hits: 0 }); list.push(p); }
  }
  // Попадание. a — стрела, (x, y) — где она на экране, half — её половина. Стрела остаётся в чучеле там, куда прилетела;
  // чучело качается от удара, из места попадания летит солома и пыль.
  function hit(f, a, x, y, half) {
    if (f.foe) return Foes.hit(f, a, x, y, half); // противник отвечает на стрелу сам
    const q = a.deg * Math.PI / 180, c = Math.cos(q), s = Math.sin(q);
    f.hits++; f.spin += (a.dx || (Math.random() - .5)) * 2.2;
    // Стрела входит в чучело: наконечник и часть древка уходят внутрь, снаружи торчит хвост. Точка входа (px, py) — от ног чучела.
    // Сбоку стрела входит у края тела, спереди (стрелок ниже) — в то место мишени, куда шла; в спину — тело закрывает её само.
    const front = a.dy < -.5, back = a.dy > .35, tx = a.to ? a.to[0] - f.x : x - f.x + c * half, ty = a.to ? a.to[1] - f.y : y - f.y + s * half;
    const bury = front ? 9 + Math.random() * 4 : 7 + Math.random() * 4; let px = tx, py = ty;
    // сбоку: стрела остаётся там, где ударила, а точка входа — на теле под ней; если под ней пусто, ищем тело дальше по ходу
    if (!front && !back) { px = x - f.x + c * (half - bury); py = y - f.y + s * (half - bury); if (shape) for (let d = 0; d < 12; d++) if (solid(px + c * d, py + s * d)) { px += c * d; py += s * d; break; } }
    let out = 0; if (back && shape) while (out < 40 && solid(tx - c * out, ty - s * out)) out++; // в спину: тело закрывает стрелу, наружу из-за силуэта торчит хвост
    const end = back ? [tx - c * (out + 8 - half), ty - s * (out + 8 - half)] : [px + c * (bury - half), py + s * (bury - half)];
    f.arrows.push({ kind: a.kind, deg: a.deg, x0: x - f.x, y0: y - f.y, x: end[0], y: end[1], px, py, c, s, back, head: !!a.head, t: 0 });
    if (f.arrows.length > 5) f.arrows.shift();
    f.marks.push({ n: a.dmg, t: 0, x: (Math.random() - .5) * 10, crit: !!a.head });
    Light.straw(f.x + px, f.y + py, a.dx, a.dy); Light.puff(f.x + px, f.y + py); if (a.head) Light.straw(f.x + px, f.y + py, a.dx * .5, a.dy * .5 - .4);
    Sound.play(a.head ? 'head' : 'straw');
  }
  // Силуэт чучела: где у рисунка тело, а где пусто.
  let shape = null;
  const solid = (lx, ly) => { const x = Math.round(lx + shape.w / 2), y = Math.round(ly + shape.h); return x >= 0 && y >= 0 && x < shape.w && y < shape.h && shape.a[(y * shape.w + x) * 4 + 3] > 80; };
  function learn(img) { const k = document.createElement('canvas'); k.width = img.width; k.height = img.height; const q = k.getContext('2d', { willReadFrequently: true }); q.drawImage(img, 0, 0); shape = { w: img.width, h: img.height, a: q.getImageData(0, 0, img.width, img.height).data }; }
  function update(dt) {
    for (const f of [...list, ...extra]) {
      f.spin += (-f.sway * 260 - f.spin * 9) * dt; f.sway += f.spin * dt; // пружина
      for (const a of f.arrows) a.t += dt;
      for (const m of f.marks) m.t += dt;
      while (f.marks.length && f.marks[0].t > .8) f.marks.shift();
    }
  }
  // Чучело со стрелами; стрелы в спину видны только хвостами.
  function draw(g, f, img, arrowImg) {
    if (!shape) learn(img);
    // nod — голова откинута ударом: { a — угол, x, y — сдвиг }. Только рисунок: место и хитбокс мишени не меняются.
    const w = img.width, h = img.height, n = f.nod, sk = TARGETS[f.kind || 'dummy'].skull, stick = (back, top) => {
      for (const a of f.arrows) if (a.back === back && (!n || a.head === top)) {
        const i = Weapon.turn(arrowImg[a.kind], ARROWS[a.kind], a.deg + Math.sin(a.t * 70) * 7 * Math.max(0, 1 - a.t * 4)), k = Math.min(1, a.t / .035); // за 35 мс стрела доходит до места
        g.save();
        if (!back) { const nx = -a.s * 40, ny = a.c * 40; g.beginPath(); g.moveTo(a.px + nx, a.py + ny); g.lineTo(a.px - nx, a.py - ny); g.lineTo(a.px - nx - a.c * 60, a.py - ny - a.s * 60); g.lineTo(a.px + nx - a.c * 60, a.py + ny - a.s * 60); g.clip(); } // всё, что за точкой входа, — внутри чучела
        g.drawImage(i, Math.round(a.x0 + (a.x - a.x0) * k) - 40, Math.round(a.y0 + (a.y - a.y0) * k) - 40); g.restore();
        if (!back && k === 1) { g.fillStyle = '#231712'; g.fillRect(Math.round(a.px) - 1, Math.round(a.py) - 1, 2, 2); } // прокол
      }
    };
    g.save(); g.translate(Math.round(f.x), Math.round(f.y)); g.rotate(f.sway);
    if (!n || !sk) { stick(true); g.drawImage(img, -Math.round(w / 2), -h); stick(false); g.restore(); return; }
    const [sx, sy, sw, sh, top] = sk, L = -Math.round(w / 2), nx = L + sx + sw / 2, ny = -h + sy + sh; // шея — ось наклона
    stick(true, false);
    g.save(); g.beginPath(); g.rect(L, -h, w, h); g.rect(L + sx, -h + sy, sw, top); g.clip('evenodd'); g.drawImage(img, L, -h); g.restore(); // тело без головы
    stick(false, false);
    g.translate(nx + n.x, ny + n.y); g.rotate(n.a); g.translate(-nx, -ny);
    stick(true, true); g.drawImage(img, sx, sy, sw, sh, L + sx, -h + sy, sw, sh); stick(false, true);
    g.restore();
  }
  // Цифры урона — поверх темноты, чтобы читались.
  function marks(g, c) {
    for (const f of [...list, ...extra]) for (const m of f.marks) {
      // выстрел в голову: цифра крупнее, горячего цвета, с восклицательным знаком, выскакивает с размахом
      const s = String(m.n), u = m.crit ? 3 : 2, pop = m.crit ? Math.max(0, 1 - m.t / .12) * 5 : 0, wide = s.length * 4 * u + (m.crit ? 3 * u : 0);
      const x0 = Math.round(f.x + m.x - c.x - wide / 2), y0 = Math.round(f.y - (f.art ? 76 : 62) - (m.crit ? 6 : 0) - m.t * 22 - pop - c.y);
      g.globalAlpha = Math.min(1, (.8 - m.t) * 4);
      for (const [col, d] of [['#0b0d14', 1], [m.crit ? '#ff8a3c' : '#ffe9a8', 0]]) { g.fillStyle = col;
        [...s].forEach((ch, i) => [...DIGITS[ch]].forEach((b, k) => b === '1' && g.fillRect(x0 + i * 4 * u + (k % 3) * u + d, y0 + (k / 3 | 0) * u + d, u, u)));
        if (m.crit) { const x = x0 + s.length * 4 * u + u; g.fillRect(x + d, y0 + d, u, u * 3); g.fillRect(x + d, y0 + u * 4 + d, u, u); } }
    }
    g.globalAlpha = 1;
  }

  return { list, extra, reset, hit, update, draw, marks };
})();
