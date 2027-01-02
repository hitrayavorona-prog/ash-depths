// Проверочные кнопки: схема управления (касание или автоатака), журнал времени выстрела и замедленный просмотр. Прежняя стрельба — только по адресу ?fire=old.
'use strict';
addEventListener('load', () => { const wait = setInterval(() => { if (!window.CRYPT) return; clearInterval(wait);
  const css = 'position:fixed;right:8px;z-index:5;font:12px/1 sans-serif;padding:8px 10px;border-radius:8px;border:1px solid #556;background:rgba(14,16,24,.78);color:#dfe6f2';
  const add = (top, text, f) => { const b = document.createElement('button'); b.style.cssText = css + `;top:calc(env(safe-area-inset-top) + ${top}px)`; b.textContent = text(); b.onclick = () => { f(); b.textContent = text(); b.blur(); }; b.className = 'lab'; document.body.appendChild(b); return b; };
  { const st = document.createElement('style'), b = document.createElement('button'); st.textContent = 'body:not(.lab-on) .lab, body:not(.lab-on) #trial{display:none!important}'; document.head.appendChild(st); // проверочные кнопки свёрнуты: они закрывали правый верхний угол комнаты
    b.id = 'lab'; b.style.cssText = css.replace('right', 'left') + ';top:calc(env(safe-area-inset-top) + 30px)'; const t = () => { b.textContent = document.body.classList.contains('lab-on') ? 'Скрыть' : 'Проверка'; }; b.onclick = () => { document.body.classList.toggle('lab-on'); t(); b.blur(); }; t(); document.body.appendChild(b); }
  add(188, () => 'Место: ' + ROOMS[CRYPT.place].name, () => { const K = Object.keys(ROOMS); CRYPT.enter(K[(K.indexOf(CRYPT.place) + 1) % K.length]); }).id = 'place'; // зал, прежняя арена, простор
  if (/[?&]fire=old/.test(location.search)) Bow.mode('old');
  const NAMES = { tap: 'касание', auto: 'авто' }; const m = /[?&]pad=(\w+)/.exec(location.search); if (m && NAMES[m[1]]) UI.scheme(m[1]);
  // Кнопки ручной стрельбы нет: в игре только автоматическая. Адрес ?pad=tap — для проверок.
  let on = /[?&]log/.test(location.search); const box = document.createElement('pre'); box.id = 'journal';
  box.style.cssText = 'position:fixed;left:8px;top:calc(env(safe-area-inset-top) + 66px);z-index:5;margin:0;font:11px/1.35 monospace;color:#dfe6f2;background:rgba(10,12,18,.72);padding:6px 8px;border-radius:6px;pointer-events:none;white-space:pre';
  document.body.appendChild(box); add(44, () => 'Журнал: ' + (on ? 'да' : 'нет'), () => { on = !on; }).id = 'log';
  const SLOW = [1, .5, .25, .1]; add(80, () => 'Скорость: ' + ['1×', '½', '¼', '⅒'][SLOW.indexOf(CRYPT.slow || 1)], () => { CRYPT.slow = SLOW[(SLOW.indexOf(CRYPT.slow || 1) + 1) % SLOW.length]; }).id = 'slow'; // замедленный просмотр анимаций
  const D = FOES.dead, LOOKS = [D.art, D.old]; add(152, () => 'Мертвец: ' + (D.art === D.old ? 'прежний' : 'новый'), () => { D.art = LOOKS[D.art === LOOKS[0] ? 1 : 0]; if (Foes.trial) Foes.start(Foes.trial); }).id = 'foelook'; // сравнить новый рисунок с прежним
  const again = () => { if (Foes.trial) Foes.start(Foes.trial); };
  // Обнаружение целиком, вместе с расстановкой. «лук сразу» — основной: стреляет, как только враг начал просыпаться; «лук ждёт» — с началом погони; «прежнее» — как на записи 1 января.
  const RULES = { 'лук сразу': [.6, 180, true, true, false, 4, .6], 'лук ждёт': [.7, 180, true, true, true, 4, .6], прежнее: [.4, 260, false, false, false, 5, 0] }, KEYS = Object.keys(RULES); let rule = KEYS[0];
  const rules = name => { let n, w; rule = name; [D.wake, D.see, D.fair, Bow.calm, Bow.hold, n, w] = RULES[name]; FOES.spit.wake = w; FOES.spit.fair = D.fair; FOES.spit.see = D.fair ? 220 : 260; if (CRYPT.place === 'hall') Foes.start(n); else again(); };
  add(224, () => 'Обнаружение: ' + rule, () => rules(KEYS[(KEYS.indexOf(rule) + 1) % 3])).id = 'rules';
  add(260, () => 'Толпа: ' + (Foes.crowd ? 'обход' : 'прежняя'), () => { Foes.crowd = !Foes.crowd; again(); }).id = 'crowd'; // обходят друг друга заранее или только расталкиваются
  const KEEP = { 'ближе на 15 %': .85, 'строго ближайший': 1, 'прежняя (вдвое)': .5 }, KN = Object.keys(KEEP), kn = () => KN.find(k => KEEP[k] === Bow.keep);
  add(296, () => 'Смена цели: ' + kn(), () => { Bow.keep = KEEP[KN[(KN.indexOf(kn()) + 1) % 3]]; }).id = 'keep'; // когда лук переходит на другого врага
  add(332, () => 'Области попадания: ' + (Spit.show ? 'да' : 'нет'), () => { Spit.show = !Spit.show; }).id = 'zones'; // тело души и капля, как их считает игра
  add(116, () => 'Походка', () => { location.href = 'gait.html'; }).id = 'gait'; // проверка походки прежнего мертвеца: камера стоит, боя нет
  // Строка на выстрел, миллисекунды от касания: принято, натяжение, выстрел, попадание. Без касания (палец держат) отсчёт от принятия.
  const ms = (e, k, from) => e[k] ? String(Math.round(e[k].real - from.real)).padStart(4) : '   –';
  setInterval(() => { box.hidden = !on; if (!on) return; const rows = Bow.journal.slice(-6).map(e => { const from = e.touch || e.accept; return (e.touch ? 'кас.' : 'удер') + ms(e, 'accept', from) + ms(e, 'pull', from) + ms(e, 'loose', from) + ms(e, 'hit', from); });
    box.textContent = 'мс от касания\n     прин нат. выст поп.\n' + rows.join('\n'); }, 150);
}, 30); });
