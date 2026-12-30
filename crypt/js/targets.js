// Мишени: чучела, по которым пробуем стрельбу. Стоят в комнате как предметы с пометкой target.
'use strict';

const Targets = (() => {
  const list = [];
  // Цифры урона 3×5.
  const DIGITS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111'];

  function reset(props) {
    list.length = 0;
    for (const p of props) if (p.target) { Object.assign(p, TARGETS[p.target], { sway: 0, spin: 0, arrows: [], marks: [], hits: 0 }); list.push(p); }
  }
  // Попадание. a — стрела, (x, y) — где она на экране, half — её половина. Стрела остаётся в чучеле там, куда прилетела;
  // чучело качается от удара, из места попадания летит солома и пыль.
  function hit(f, a, x, y, half) {
    const q = a.deg * Math.PI / 180, c = Math.cos(q), s = Math.sin(q);
    f.hits++; f.spin += (a.dx || (Math.random() - .5)) * 2.2;
    f.arrows.push({ kind: a.kind, deg: a.deg, x: x - f.x + c * 3, y: y - f.y + s * 3, back: a.dy > .35, t: 0 });
    if (f.arrows.length > 5) f.arrows.shift();
    f.marks.push({ n: a.dmg, t: 0, x: (Math.random() - .5) * 10 });
    const px = x + c * (half - 5), py = y + s * (half - 5); // где древко входит в чучело
    Light.straw(px, py, a.dx, a.dy); Light.puff(px, py); Sound.play('straw');
  }
  function update(dt) {
    for (const f of list) {
      f.spin += (-f.sway * 260 - f.spin * 9) * dt; f.sway += f.spin * dt; // пружина
      for (const a of f.arrows) a.t += dt;
      for (const m of f.marks) m.t += dt;
      while (f.marks.length && f.marks[0].t > .8) f.marks.shift();
    }
  }
  // Чучело со стрелами; стрелы в спину видны только хвостами.
  function draw(g, f, img, arrowImg) {
    const w = img.width, h = img.height, stick = back => {
      for (const a of f.arrows) if (a.back === back) {
        const i = Weapon.turn(arrowImg[a.kind], ARROWS[a.kind], a.deg + Math.sin(a.t * 70) * 10 * Math.max(0, 1 - a.t * 4));
        g.drawImage(i, Math.round(a.x) - 40, Math.round(a.y) - 40);
      }
    };
    g.save(); g.translate(Math.round(f.x), Math.round(f.y)); g.rotate(f.sway);
    stick(true); g.drawImage(img, -Math.round(w / 2), -h); stick(false);
    g.restore();
  }
  // Цифры урона — поверх темноты, чтобы читались.
  function marks(g, c) {
    for (const f of list) for (const m of f.marks) {
      const s = String(m.n), x0 = Math.round(f.x + m.x - c.x - s.length * 4), y0 = Math.round(f.y - 62 - m.t * 22 - c.y);
      g.globalAlpha = Math.min(1, (.8 - m.t) * 4);
      [...s].forEach((ch, i) => { for (const [col, d] of [['#0b0d14', 1], ['#ffe9a8', 0]]) { g.fillStyle = col;
        [...DIGITS[ch]].forEach((b, k) => b === '1' && g.fillRect(x0 + i * 8 + (k % 3) * 2 + d, y0 + (k / 3 | 0) * 2 + d, 2, 2)); } });
    }
    g.globalAlpha = 1;
  }

  return { list, reset, hit, update, draw, marks };
})();
