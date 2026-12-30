// Интерфейс: управление, ячейки одежды, подсказки.
'use strict';

const UI = (() => {
  const $ = id => document.getElementById(id);
  const keys = new Set(), stick = { id: null, x0: 0, y0: 0, x: 0, y: 0 };
  let onAct = () => {}, toastTimer = 0;
  const CODES = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };

  function init(images, act) {
    onAct = act;
    addEventListener('keydown', e => {
      if (CODES[e.code]) { keys.add(CODES[e.code]); e.preventDefault(); }
      else if ((e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') && !e.repeat && e.target.tagName !== 'BUTTON') { onAct(); e.preventDefault(); }
      else if (/^Digit[1-4]$/.test(e.code)) pick(Object.keys(OUTFITS)[e.code.slice(5) - 1]);
    });
    addEventListener('keyup', e => keys.delete(CODES[e.code]));
    addEventListener('blur', () => { keys.clear(); release(); });

    // Джойстик появляется там, где палец коснулся экрана.
    const view = $('view');
    view.addEventListener('pointerdown', e => {
      if (stick.id !== null) return;
      stick.id = e.pointerId; stick.x0 = e.clientX; stick.y0 = e.clientY; stick.x = stick.y = 0;
      try { view.setPointerCapture(e.pointerId); } catch {}
      $('stick').style.transform = `translate(${e.clientX}px,${e.clientY}px)`; $('stick').hidden = false; $('knob').style.transform = '';
    });
    view.addEventListener('pointermove', e => {
      if (e.pointerId !== stick.id) return;
      let dx = e.clientX - stick.x0, dy = e.clientY - stick.y0; const l = Math.hypot(dx, dy), R = 44;
      if (l > R) { dx *= R / l; dy *= R / l; }
      stick.x = dx / R; stick.y = dy / R; $('knob').style.transform = `translate(${dx}px,${dy}px)`;
    });
    for (const n of ['pointerup', 'pointercancel']) view.addEventListener(n, e => e.pointerId === stick.id && release());
    $('act').addEventListener('click', () => onAct());

    $('slots').innerHTML = Object.keys(OUTFITS).map(id => `<button id="slot-${id}"><canvas width="44" height="48"></canvas></button>`).join('');
    for (const id in OUTFITS) $('slot-' + id).addEventListener('click', e => { pick(id); e.currentTarget.blur(); });
    refresh(images);
  }

  function release() { stick.id = null; stick.x = stick.y = 0; $('stick').hidden = true; }

  function pick(id) {
    if (!Hero.owned.has(id)) return toast('Ещё не найдено', 'Осмотрите комнату.');
    if (Hero.wear(id)) dressed(id);
  }
  function dressed(id) { Light.burst(Hero.x, Hero.y); toast(OUTFITS[id].name, OUTFITS[id].note); refresh(); }

  let imgs;
  function refresh(images) {
    imgs = images || imgs;
    const now = Hero.change ? Hero.change.to : Hero.outfit;
    for (const id in OUTFITS) {
      const b = $('slot-' + id), g = b.firstChild.getContext('2d'), has = Hero.owned.has(id);
      g.clearRect(0, 0, 44, 48); g.globalCompositeOperation = 'source-over';
      g.drawImage(imgs[id], 10, 8, 44, 48, 0, 0, 44, 48);
      if (!has) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2c3344'; g.fillRect(0, 0, 44, 48); }
      b.classList.toggle('on', id === now); b.classList.toggle('no', !has);
      b.setAttribute('aria-label', has ? OUTFITS[id].name : 'Не найдено'); b.setAttribute('aria-pressed', id === now);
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

  function move() {
    const x = keys.has('r') - keys.has('l'), y = keys.has('d') - keys.has('u');
    return x || y ? [x, y] : [stick.x, stick.y];
  }
  return { init, move, action, toast, dressed, refresh };
})();
