// Интерфейс: управление, ячейки одежды, подсказки.
'use strict';

const UI = (() => {
  const $ = id => document.getElementById(id);
  const ITEMS = { ...OUTFITS, ...(Object.keys(WEAPONS).length > 1 ? WEAPONS : {}) }; // пока лук один, ячейка для него не нужна
  const PAD = { zone: 105, dead: 7, full: 30, tap: 300 }; // точки экрана и миллисекунды
  // Схемы управления (для сравнения). tap — касание круга стреляет, движение отменяет.
  // trigger — «курок»: круг встаёт под палец в любом месте; палец в середине — стреляет подряд, чуть сдвинул — идёт,
  //   вернул в середину или отпустил после ходьбы — стреляет. Чтобы смена направления через середину не давала выстрела, в середине нужно задержаться на dwell мс.
  // auto — автоатака: герой сам стреляет, когда стоит и есть цель; палец нужен только для ходьбы.
  const TRIG = { dead: 12, dwell: 80 }, SCHEMES = ['tap', 'trigger', 'auto'];
  let scheme = 'tap';
  const free = () => scheme !== 'tap' && Bow.mode() === 'new', dead = () => free() && scheme === 'trigger' ? TRIG.dead : PAD.dead;
  const keys = new Set(), stick = { id: null, x0: 0, y0: 0, x: 0, y: 0 };
  let onAct = () => {}, toastTimer = 0, held = false, tapped = false;
  const CODES = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };

  function init(images, icons, act) {
    onAct = act;
    addEventListener('keydown', e => {
      Sound.wake();
      if (CODES[e.code]) { keys.add(CODES[e.code]); e.preventDefault(); }
      else if ((e.code === 'KeyE' || e.code === 'Enter') && !e.repeat && e.target.tagName !== 'BUTTON') { onAct(); e.preventDefault(); }
      else if (e.code === 'Space' || e.code === 'KeyJ') { if (!e.repeat) { tapped = true; Bow.touch(); } held = true; e.preventDefault(); }
      else if (/^Digit[1-9]$/.test(e.code)) { const id = Object.keys(ITEMS)[e.code.slice(5) - 1]; if (id) pick(id); }
    });
    addEventListener('keyup', e => { keys.delete(CODES[e.code]); if (e.code === 'Space' || e.code === 'KeyJ') held = false; });
    addEventListener('blur', () => { keys.clear(); held = false; release(); });

    // Круг ходьбы — как в 3D-ядре. Коснулся круга или рядом — он встаёт под палец. Повёл — идём.
    // Короткое касание без движения — выстрел; держишь палец на месте — стреляет подряд. Отпустил — круг возвращается на место.
    const view = $('view'), pad = $('pad');
    view.addEventListener('pointerdown', e => {
      Sound.wake();
      if (stick.id !== null) return;
      const r = pad.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (!free() && Math.hypot(e.clientX - x, e.clientY - y) > PAD.zone) return; // в новых схемах круг встаёт под палец где угодно
      e.preventDefault();
      const half = r.width / 2, cx = Math.max(half, Math.min(innerWidth - half, e.clientX)), cy = Math.max(half, Math.min(innerHeight - half, e.clientY));
      if (Bow.mode() === 'new') { tapped = true; Bow.touch(); } // новая стрельба: команда — само касание, а не отпускание пальца
      Object.assign(stick, { id: e.pointerId, x0: cx, y0: cy, t: e.timeStamp, t0: performance.now(), moved: false, x: 0, y: 0, out: false, mid: performance.now() });
      try { view.setPointerCapture(e.pointerId); } catch {}
      pad.style.transform = `translate(${cx - x}px,${cy - y}px)`; lead(e);
    });
    view.addEventListener('pointermove', e => e.pointerId === stick.id && lead(e));
    view.addEventListener('pointerup', e => {
      if (e.pointerId !== stick.id) return;
      if (Bow.mode() === 'old' && !stick.moved && e.timeStamp - stick.t <= PAD.tap) { tapped = true; Bow.touch(); }
      if (free() && scheme === 'trigger' && stick.moved) { tapped = true; Bow.touch(); } // курок: отпустил палец после ходьбы — выстрел
      release();
    });
    view.addEventListener('pointercancel', e => e.pointerId === stick.id && release());
    document.addEventListener('touchmove', e => e.cancelable && e.preventDefault(), { passive: false });
    press($('act'), () => onAct());
    // Какой лучник: «А» — шестнадцать поз, «В» — проверочный, позы по 3D-манекену.
    const look = () => { $('look').textContent = Hero.look === 'v' ? 'Лучник: В' : 'Лучник: А'; $('look').setAttribute('aria-pressed', Hero.look === 'v'); };
    press($('look'), () => { Hero.look = Hero.look === 'v' ? 'a' : 'v'; Hero.shot = null; look(); }); look();
    press($('diag'), () => { Hero.diag = !Hero.diag; $('diag').setAttribute('aria-pressed', Hero.diag); });

    $('slots').innerHTML = Object.keys(ITEMS).map(id => `<button id="slot-${id}"${WEAPONS[id] ? ' class="arm"' : ''}><canvas width="44" height="48"></canvas></button>`).join('');
    for (const id in ITEMS) press($('slot-' + id), () => pick(id));
    refresh(images, icons);
  }

  // pointerdown, а не click: пока один палец ведёт героя, click от второго на телефоне не приходит.
  function press(b, f) {
    b.addEventListener('pointerdown', e => { e.preventDefault(); f(); });
    b.addEventListener('click', e => { if (!e.detail) f(); });
  }

  function lead(e) {
    const dx = e.clientX - stick.x0, dy = e.clientY - stick.y0, l = Math.hypot(dx, dy);
    if (l < dead()) { if (stick.out) { stick.out = false; stick.mid = performance.now(); if (free() && scheme === 'trigger') Bow.touch(); } stick.x = stick.y = 0; } // палец вернулся в середину
    else { stick.out = true; const k = Math.min(1, .35 + (l - dead()) / (PAD.full - dead()) * .65) / l; stick.x = dx * k; stick.y = dy * k; stick.moved = true; }
    const c = Math.min(1, 22 / (l || 1)); $('knob').style.transform = `translate(${dx * c}px,${dy * c}px)`;
  }
  function release() { stick.id = null; stick.x = stick.y = 0; $('pad').style.transform = $('knob').style.transform = ''; }

  function pick(id) {
    if (!Hero.owned.has(id)) return toast('Ещё не найдено', 'Осмотрите комнату.');
    if (Hero.wear(id)) dressed(id);
  }
  function dressed(id) { Light.burst(Hero.x, Hero.y); toast(ITEMS[id].name, ITEMS[id].note); refresh(); }

  let imgs, marks;
  function refresh(images, icons) {
    imgs = images || imgs; marks = icons || marks;
    const now = [Hero.outfit, Hero.weapon]; if (Hero.change) now[Hero.change.what === 'weapon' ? 1 : 0] = Hero.change.to;
    for (const id in ITEMS) {
      const b = $('slot-' + id), g = b.firstChild.getContext('2d'), has = Hero.owned.has(id);
      g.clearRect(0, 0, 44, 48); g.globalCompositeOperation = 'source-over';
      if (marks[id]) g.drawImage(marks[id], 0, 0); else g.drawImage(imgs[id], 26, 14, 44, 48, 0, 0, 44, 48);
      if (!has) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2c3344'; g.fillRect(0, 0, 44, 48); }
      b.classList.toggle('on', now.includes(id)); b.classList.toggle('no', !has);
      b.setAttribute('aria-label', has ? ITEMS[id].name : 'Не найдено'); b.setAttribute('aria-pressed', now.includes(id));
    }
  }

  function toast(title, text) {
    $('toast').innerHTML = ''; const b = document.createElement('b'), s = document.createElement('span');
    b.textContent = title; s.textContent = text || ''; $('toast').append(b, s);
    $('toast').classList.add('show'); clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('show'), 3200);
  }

  function action(label) {
    const a = $('act'); if ((a.dataset.t || '') === (label || '')) return;
    a.dataset.t = label || ''; a.hidden = !label; if (label) a.firstChild.textContent = label;
  }

  const was = {};
  function set(k, v, f) { if (was[k] !== v) { was[k] = v; f(v); } }
  function ready(k) { set('ready', Math.round(k * 20) / 20, v => $('pad').style.setProperty('--k', v)); }
  function read() {
    const [mx, my] = move(), still = stick.id !== null && !stick.moved, now = performance.now(); let hit = held || tapped && (!stick.moved || stick.id === null) || still && (Bow.mode() === 'new' || now - stick.t0 > PAD.tap); tapped = false; // прежний режим ждал 300 мс
    if (free() && scheme === 'trigger' && stick.id !== null && !stick.out && stick.moved && now - stick.mid > TRIG.dwell) hit = true; // курок: палец задержался в середине
    if (free() && scheme === 'auto' && !mx && !my && Bow.target()) hit = true;                                                 // автоатака: стоит и есть цель
    return { mx, my, hit };
  }

  function move() {
    const x = keys.has('r') - keys.has('l'), y = keys.has('d') - keys.has('u');
    return x || y ? [x, y] : [stick.x, stick.y];
  }
  return { scheme(v) { if (v) scheme = v; return scheme; }, SCHEMES, init, press, read, ready, action, toast, dressed, refresh };
})();
