// Интерфейс: управление, ячейки одежды, подсказки.
'use strict';

const UI = (() => {
  const $ = id => document.getElementById(id);
  const keys = new Set(), stick = { id: null, x0: 0, y0: 0, x: 0, y: 0 };
  let onAct = () => {}, toastTimer = 0, held = false, tapped = false;
  const CODES = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };

  function init(images, act) {
    onAct = act;
    addEventListener('keydown', e => {
      if (CODES[e.code]) { keys.add(CODES[e.code]); e.preventDefault(); }
      else if ((e.code === 'KeyE' || e.code === 'Enter') && !e.repeat && e.target.tagName !== 'BUTTON') { onAct(); e.preventDefault(); }
      else if (e.code === 'Space' || e.code === 'KeyJ') { if (!e.repeat) tapped = true; held = true; e.preventDefault(); }
      else if (/^Digit[1-4]$/.test(e.code)) pick(Object.keys(OUTFITS)[e.code.slice(5) - 1]);
    });
    addEventListener('keyup', e => { keys.delete(CODES[e.code]); if (e.code === 'Space' || e.code === 'KeyJ') held = false; });
    addEventListener('blur', () => { keys.clear(); held = false; release(); });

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
    press($('act'), () => onAct());
    // Удар: касание — один раз, удержание — бьёт дальше, как только готов.
    $('hit').addEventListener('pointerdown', e => { e.preventDefault(); tapped = held = true; });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('hit').addEventListener(n, () => { held = false; });
    $('hit').addEventListener('contextmenu', e => e.preventDefault());

    $('slots').innerHTML = Object.keys(OUTFITS).map(id => `<button id="slot-${id}"><canvas width="44" height="48"></canvas></button>`).join('');
    for (const id in OUTFITS) press($('slot-' + id), () => pick(id));
    refresh(images);
  }

  // pointerdown, а не click: пока один палец ведёт героя, click от второго на телефоне не приходит.
  function press(b, f) {
    b.addEventListener('pointerdown', e => { e.preventDefault(); f(); });
    b.addEventListener('click', e => { if (!e.detail) f(); });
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

  const was = {};
  function set(k, v, f) { if (was[k] !== v) { was[k] = v; f(v); } }
  function fight(hp, ready) {
    set('hp', Math.max(0, hp), v => { $('hp').firstElementChild.style.width = v / HERO_FIGHT.hp * 100 + '%'; $('hp').lastElementChild.textContent = v; });
    set('low', hp <= 30, v => $('hp').classList.toggle('low', v));
    set('ready', Math.round(ready * 20) / 20, v => $('hit').style.setProperty('--k', v));
    set('dead', hp <= 0, v => { $('dead').hidden = !v; });
  }
  function read() {
    const [mx, my] = move(), hit = held || tapped; tapped = false;
    return { mx, my, hit };
  }

  function move() {
    const x = keys.has('r') - keys.has('l'), y = keys.has('d') - keys.has('u');
    return x || y ? [x, y] : [stick.x, stick.y];
  }
  return { init, press, read, fight, action, toast, dressed, refresh };
})();
