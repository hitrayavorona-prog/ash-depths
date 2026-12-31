// Свет: темнота поверх комнаты, в которой огни прорезают тёплые круги; искры и пыль.
'use strict';

const Light = (() => {
  const AMBIENT = '#59638a';
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  const sparks = [], motes = [];
  const flick = (t, s) => 1 + .05 * Math.sin(t * 9 + s) + .04 * Math.sin(t * 23 + s * 2.3);

  function blob(x, y, r, stops) {
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    stops.forEach(([k, c]) => q.addColorStop(k, c));
    g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function update(dt, lights) {
    for (const l of lights) if (Math.random() < dt * 2.2 * l.k)
      sparks.push({ x: l.x + (Math.random() - .5) * 6, y: l.y - 4, vx: (Math.random() - .5) * 8, vy: -14 - Math.random() * 16, life: 1 });
    for (let i = sparks.length; i--;) {
      const s = sparks[i]; s.life -= dt * 1.1; if (s.g) s.vy += s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.life <= 0) sparks.splice(i, 1);
    }
    while (motes.length < 40) motes.push({ x: Math.random() * Room.w, y: Math.random() * Room.h, p: Math.random() * 9 });
    for (const m of motes) { m.p += dt; m.x += Math.sin(m.p * .7) * 3 * dt; m.y -= 2 * dt; if (m.y < 0) m.y = Room.h; }
  }

  function burst(x, y) {
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * 6.28, v = 20 + Math.random() * 45;
      sparks.push({ x, y: y - 28, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 12, life: .9, big: 1 });
    }
  }

  // Крошки и щепки от попадания: цвет и сколько.
  function chips(x, y, c, n = 9) {
    for (let i = n; i--;) { const a = Math.random() * 6.28, v = 20 + Math.random() * 60; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: .35 + Math.random() * .3, big: 1, c }); }
  }
  // Облачко пыли в точке попадания: короткое и бледное, без свечения.
  function puff(x, y) {
    for (let i = 7; i--;) { const a = Math.random() * 6.28, v = 8 + Math.random() * 22; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .16 + Math.random() * .14, big: i % 2, c: '232,224,204' }); }
  }
  // Брызги по ходу стрелы: большая часть летит дальше, насквозь, немного — назад, навстречу стрелку.
  function spray(x, y, dx, dy, c, n = 8) {
    for (let i = n; i--;) { const back = i % 4 === 0 ? -.45 : 1, v = (30 + Math.random() * 75) * back, a = Math.random() * 6.28, w = 14 + Math.random() * 16;
      sparks.push({ x, y, vx: dx * v + Math.cos(a) * w, vy: dy * v + Math.sin(a) * w - 14, g: 170, life: .28 + Math.random() * .3, big: i % 3 ? 0 : 1, c }); }
  }
  // Короткое кольцо искр: попадание в голову.
  function ring(x, y, c) { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; sparks.push({ x, y, vx: Math.cos(a) * 62, vy: Math.sin(a) * 62, life: .2, c }); } }
  // Солома из чучела: летит дальше по ходу стрелы и оседает.
  function straw(x, y, dx, dy) {
    for (let i = 14; i--;) { const v = 20 + Math.random() * 70, a = Math.random() * 6.28; sparks.push({ x, y, vx: dx * v + Math.cos(a) * 26, vy: dy * v + Math.sin(a) * 26 - 24, g: 150, life: .5 + Math.random() * .4, big: i % 2, c: i % 3 ? '226,190,92' : '250,226,150' }); }
  }
  // Стрела о камень: искры и серая крошка.
  function clink(x, y) {
    for (let i = 8; i--;) { const a = Math.random() * 6.28, v = 40 + Math.random() * 70; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10, life: .2 + Math.random() * .15, c: '255,236,170' }); }
    chips(x, y, '150,150,160', 6);
  }
  // Пыль из-под подошвы: на бегу заметнее.
  function step(x, y, n) {
    for (let i = n * 2; i--;) sparks.push({ x: x + (Math.random() - .5) * 8, y: y + (Math.random() - .5) * 3, vx: (Math.random() - .5) * 18, vy: -4 - Math.random() * 8, life: .3 + Math.random() * .2, big: 1, c: '120,116,112' });
  }
  function draw(out, cam, w, h, t, lights, hero) {
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = AMBIENT; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter';
    blob(hero.x - cam.x, hero.y - 24 - cam.y, 130, [[0, 'rgba(150,132,110,.85)'], [.5, 'rgba(90,80,70,.45)'], [1, 'rgba(0,0,0,0)']]);
    for (const l of lights) {
      const r = l.r * flick(t, l.s);
      blob(l.x - cam.x, l.y - cam.y, r, [[0, `rgba(255,196,120,${.95 * l.k})`], [.35, `rgba(214,130,66,${.62 * l.k})`], [.7, `rgba(120,62,34,${.3 * l.k})`], [1, 'rgba(0,0,0,0)']]);
    }
    out.globalCompositeOperation = 'multiply';
    out.drawImage(cv, 0, 0);
    out.globalCompositeOperation = 'lighter';
    for (const m of motes) {
      out.fillStyle = `rgba(150,160,190,${.1 + .1 * Math.sin(m.p)})`;
      out.fillRect(Math.round(m.x - cam.x), Math.round(m.y - cam.y), 1, 1);
    }
    for (const s of sparks) {
      out.fillStyle = `rgba(${s.c || '255,' + (120 + 100 * s.life | 0) + ',60'},${Math.min(1, s.life)})`;
      const z = s.big ? 2 : 1; out.fillRect(Math.round(s.x - cam.x), Math.round(s.y - cam.y), z, z);
    }
    out.globalCompositeOperation = 'source-over';
  }

  return { update, draw, burst, chips, spray, ring, straw, puff, clink, step };
})();
