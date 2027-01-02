// Лаборатория боя: список ситуаций (scenes.js), полоска во время боя, отчёт (meter.js) и технические настройки. В бой не вмешивается: только запускает, ставит на паузу и показывает.
// Прежняя стрельба — по адресу ?fire=old, управление касанием — ?pad=tap. Открыто с ?room= или ?foes= (тесты и снимки) — отчёт сам не появляется.
'use strict';
addEventListener('load', () => { const wait = setInterval(() => { if (!window.CRYPT || !CRYPT.Hero.soul) return; clearInterval(wait);
  const { Hero, Foes, Bow } = CRYPT, Q = location.search, auto = !/[?&](room|foes)=/.test(Q);
  if (/[?&]fire=old/.test(Q)) Bow.mode('old'); { const m = /[?&]pad=(tap|auto)\b/.exec(Q); if (m) UI.scheme(m[1]); }

  // --- Технические настройки. fair: 1 — от неё зависит бой: её замеры хранятся отдельно, и бой начинается заново.
  const S = FOES.spit.spit, D = FOES.dead, P = FOES.spit, LOOKS = [D.art, D.old]; let journal = /[?&]log/.test(Q);
  const DET = { 'лук сразу': [.6, 180, true, true, false, .6], 'лук ждёт': [.7, 180, true, true, true, .6], прежнее: [.4, 260, false, false, false, 0] }; let det = 'лук сразу';
  const OPTS = [
    ['Перемещение врагов', [
      { id: 'move', name: 'Перемещение', note: 'Новое — каждый выбирает место под свою задачу. Прежнее — все идут к герою.', fair: 1, keep: 1, list: [[true, 'новое'], [false, 'прежнее']], get: () => Tact.on, set: v => { Tact.on = v; } },
      { id: 'gait', name: 'Походка Плевуна', fair: 1, keep: 1, list: [[true, 'тяжёлая'], [false, 'прежняя']], get: () => Gait.on, set: v => { Gait.on = v; } },
      { id: 'why', name: 'Показ решений', note: 'Крест — выбранное место, линия — путь, число — расстояние до героя, подпись — почему идёт. Точки — рассмотренные места.', keep: 1, list: [[false, 'нет'], [true, 'да']], get: () => Tact.show, set: v => { Tact.show = v; } }]],
    ['Баланс Плевуна', [
      { id: 'keep', name: 'Дальность атаки', fair: 1, list: [[180, '180'], [200, '200']], get: () => S.keep, set: v => { S.keep = v; } },
      { id: 'rest', name: 'Пауза между плевками, с', fair: 1, list: [[1.2, '1,2'], [.8, '0,8']], get: () => S.rest, set: v => { S.rest = v; } },
      { id: 'dmg', name: 'Урон плевка', fair: 1, list: [[8, '8'], [10, '10'], [12, '12']], get: () => S.dmg, set: v => { S.dmg = P.dmg = v; } }]],
    ['Поведение и прицеливание', [
      { id: 'det', name: 'Обнаружение', note: '«Лук ждёт» — стреляет с началом погони. «Прежнее» — как до 1 января.', fair: 1, list: Object.keys(DET).map(k => [k, k]), get: () => det, set: v => { det = v; [D.wake, D.see, D.fair, Bow.calm, Bow.hold, P.wake] = DET[v]; P.fair = D.fair; P.see = D.fair ? 220 : 260; } },
      { id: 'aim', name: 'Смена цели', note: 'Насколько ближе должен быть другой враг, чтобы лук перешёл на него.', fair: 1, list: [[.85, 'на 15 %'], [1, 'строго ближайший'], [.5, 'вдвое']], get: () => Bow.keep, set: v => { Bow.keep = v; } },
      { id: 'crowd', name: 'Толпа', note: 'Только для прежнего перемещения.', fair: 1, list: [[true, 'обход'], [false, 'прежняя']], get: () => Foes.crowd, set: v => { Foes.crowd = v; } }]],
    ['Просмотр', [
      { id: 'slow', name: 'Скорость', fair: 1, list: [[1, '1×'], [.5, '½'], [.25, '¼'], [.1, '⅒']], get: () => CRYPT.slow || 1, set: v => { CRYPT.slow = v; } },
      { id: 'zones', name: 'Области попадания', note: 'Голубое — душа, красное — капля. Зелёное — куда попадают стрелы, оранжевое — голова.', list: [[false, 'нет'], [true, 'да']], get: () => Spit.show, set: v => { Spit.show = v; } },
      { id: 'points', name: 'Точки прицела', list: [[false, 'нет'], [true, 'да']], get: () => !!Hero.diag, set: v => { Hero.diag = v; } },
      { id: 'journal', name: 'Журнал выстрелов', note: 'Миллисекунды от команды до попадания.', list: [[false, 'нет'], [true, 'да']], get: () => journal, set: v => { journal = v; } },
      { id: 'look', name: 'Рисунок Мертвеца', redo: 1, list: [[0, 'новый'], [1, 'прежний']], get: () => LOOKS.indexOf(D.art), set: v => { D.art = LOOKS[v]; } }]]];
  const ALL = OPTS.flatMap(g => g[1]), BASE = new Map(ALL.map(o => [o, o.get()])), own = () => ALL.filter(o => o.fair && o.get() !== BASE.get(o)).map(o => `${o.name.split(',')[0].toLowerCase()} ${o.list.find(q => q[0] === o.get())[1]}`).join(', ');

  // --- Каталог и замеры. Ключ замера: ситуация / вариант @ отпечаток расстановки и чисел # свои настройки. Поменяются расстановка или числа — старые замеры с новыми не смешаются.
  const fight = v => ROOMS[v[2]].fights[v[3]], V = (s, id) => s.variants.find(v => v[0] === id) || s.variants[0];
  const crew = v => { const n = {}; for (const e of fight(v) ? fight(v).at : []) n[e[2] || 'dead'] = (n[e[2] || 'dead'] || 0) + 1; return Object.keys(n).map(k => FOES[k].name + (n[k] > 1 ? ' ×' + n[k] : '')).join(', ') || 'без врагов'; };
  const NUM = JSON.stringify(['движение 2', WEAPONS.bow.shot, Object.keys(FOES).filter(k => k !== 'rat').map(k => Object.entries(FOES[k]).filter(([, v]) => typeof v !== 'object' || v === S))]), RAT = JSON.stringify(Object.entries(FOES.rat).filter(([, v]) => typeof v !== 'object' || v === FOES.rat.leap)); // числа Крысы входят только в бои с ней: прежние замеры не пропадают
  const mark = v => { let h = 7; for (const c of JSON.stringify([fight(v), ROOMS[v[2]].map]) + NUM + (fight(v) && fight(v).at.some(e => e[2] === 'rat') ? RAT : '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); };
  const KEY = 'krypta-lab', F = ['t', 'dmg', 'attacks', 'hits', 'both', 'idle', 'cut'], keyOf = (s, v, o = own()) => `${s.id}/${v[0]}@${mark(v)}${o ? '#' + o : ''}`;
  let mem = { runs: {}, pick: {} }; try { const q = JSON.parse(localStorage.getItem(KEY)); if (q && q.runs && q.pick) mem = q; } catch { /* хранилище закрыто или испорчено — живём до перезагрузки */ }
  for (const o of ALL) if (o.keep && mem.opts && o.list.some(q => q[0] === mem.opts[o.id])) o.set(mem.opts[o.id]); // эти три помнит и после перезагрузки
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* то же */ } };
  const record = (k, r) => { const a = mem.runs[k] = mem.runs[k] || { n: 0, dead: 0, sum: F.map(() => 0) }; a.n++; if (r.end === 'dead') a.dead++; F.forEach((f, i) => { a.sum[i] += r[f]; }); save(); };
  const mean = k => { const a = mem.runs[k]; return a && a.n ? Object.fromEntries(F.map((f, i) => [f, a.sum[i] / a.n])) : null; };

  // --- Запуск. Комната собирается заново, поэтому здоровье, враги, стрелы, капли, таймеры, находки и искры прошлого боя не остаются.
  let scene = null, vari = null, last = null, dirty = false, timer = 0, left = false;
  function launch(s, v) {
    clearTimeout(timer); scene = s; vari = v; last = null; dirty = left = false; mem.pick[s.id] = v[0]; save(); Meter.drop();
    if (Hero.soul.dead || Meter.lull < .5) { Hero.soul.die(); Hero.soul.revive(); } Light.update(9, []); $('toast').classList.remove('show');
    Object.assign(Hero, { face: [1, 0], side: 1, view: 'front' }); CRYPT.enter(v[2], v[3]); show(null); CRYPT.pause = false; bar();
  }
  const again = () => launch(scene, vari), next = () => { const L = SCENES.filter(s => s.group !== 'service'), s = L[(L.indexOf(scene) + 1) % L.length]; launch(s, V(s, mem.pick[s.id])); };
  Meter.on.end = r => { if (!scene || CRYPT.place !== vari[2] || Foes.trial !== vari[3]) return; r.key = keyOf(scene, vari); r.own = own(); last = r; if (r.end !== 'left') record(r.key, r);
    if (!auto) return; clearTimeout(timer); if (r.end === 'dead' || r.end === 'win' && scene.until !== 'exit') timer = setTimeout(report, r.end === 'dead' ? 1300 : 1000); else bar(); }; // дать упасть и врагу, и душе
  setInterval(() => { // вышел в дверь — отчёт, пока зал не начался заново
    if (!auto || !scene || scene.until !== 'exit' || left || CRYPT.leaving < .8 || sheet) return; left = true; if (Meter.cur) Meter.stop(); report(); }, 80);

  // --- Экран
  const $ = id => document.getElementById(id), el = (cls, html) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; }, n1 = v => (Math.round(v * 10) / 10).toFixed(1).replace('.', ','), n0 = v => Number.isInteger(v) ? String(v) : n1(v);
  const ICON = { menu: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>', redo: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.5-5.8M20 3v4.5h-4.5"/></svg>' };
  const strip = el('', `<div id="labname"></div><button id="labmenu" aria-label="Лаборатория">${ICON.menu}</button><button id="labredo" aria-label="Начать бой заново">${ICON.redo}</button><button id="labsum" hidden>Итог</button>`); strip.id = 'labbar'; document.body.appendChild(strip);
  UI.press($('labmenu'), () => list()); UI.press($('labredo'), () => scene ? again() : Foes.start(Foes.trial)); UI.press($('labsum'), () => report());
  const full = () => scene.name + (scene.variants.length > 1 ? ' · ' + vari[1] : '');
  function bar() { const f = ROOMS[CRYPT.place].fights[Foes.trial]; $('labname').textContent = (scene ? full() : ROOMS[CRYPT.place].name + (f ? ' · ' + f.name : '')) + (own() ? ' · свои настройки' : ''); $('labsum').hidden = !(auto && last && scene && scene.until === 'exit'); }

  let sheet = null, born = 0;
  // Открыть лист (или закрыть: null). Пока он открыт, игра на паузе, а палец, который вёл героя, отпущен.
  function show(e) { if (sheet) sheet.remove(); const was = sheet; sheet = e; strip.hidden = !!e; if (!e) { if (was) CRYPT.pause = false; return; }
    if (!was) { dispatchEvent(new Event('blur')); born = performance.now(); } CRYPT.pause = true; e.addEventListener('touchmove', q => q.stopPropagation(), { passive: true }); // в игре движение пальца запрещено целиком, а список должен прокручиваться
    e.addEventListener('click', q => { const b = q.target.closest('[data-do]'); if (b && performance.now() - born > 350) ACT[b.dataset.do](b.dataset.a, b.dataset.b); }); document.body.appendChild(e); } // первые мгновения не слушает: палец мог ещё вести героя
  const note = () => { mem.opts = Object.fromEntries(ALL.filter(o => o.keep).map(o => [o.id, o.get()])); save(); };
  const move = act => `<div class="chips" style="margin-top:10px">${ALL[0].list.map(([v, t], i) => btn(act, 'Перемещение: ' + t, ALL[0].get() === v ? 'on' : '', act === 'opt' ? 'move' : i, i)).join('')}</div>`;
  const ACT = {
    go: (id, v) => { const s = SCENES.find(q => q.id === id); launch(s, V(s, v || mem.pick[id])); }, again, next, list: () => list(), tech: () => tech(), report: () => report(), compare: () => compare(),
    back: () => { if (dirty && scene) again(); else { show(null); bar(); } },
    opt: (id, i) => { const o = ALL.find(q => q.id === id), v = o.list[i][0]; if (o.get() === v) return; o.set(v); note(); if (o.fair || o.redo) dirty = true; sheet.id === 'lablist' ? list(true) : tech(); },
    // Прямо из сравнения: тот же бой с другим перемещением
    swap: i => { const o = ALL[0]; o.set(o.list[i][0]); note(); again(); },
    base: () => { for (const o of ALL) if (o.get() !== BASE.get(o)) { o.set(BASE.get(o)); dirty = true; } note(); tech(); },
    wipe: (sure) => { if (!sure) return tech(true); mem.runs = {}; save(); tech(); } };
  const btn = (act, text, cls = '', a = '', b = '') => `<button class="${cls}" data-do="${act}" data-a="${a}" data-b="${b}">${text}</button>`;
  const card = s => { const now = V(s, mem.pick[s.id]); return `<div class="scene${s === scene ? ' on' : ''}"><button class="go" data-do="go" data-a="${s.id}"><i>${crew(now)}</i><b>${s.name}</b><small>${s.task}</small></button>` +
    (s.variants.length > 1 ? `<div class="chips">${s.variants.map(v => btn('go', v[1], v === now ? 'on' : '', s.id, v[0])).join('')}</div>` : '') + '</div>'; };
  function open(cls, body, foot, keep) { const y = keep && sheet ? sheet.querySelector('.body').scrollTop : 0, e = el('lab ' + cls, `<div class="body">${body}</div><div class="foot">${foot}</div>`); show(e); e.querySelector('.body').scrollTop = y; return e; }

  function list(stay) { clearTimeout(timer); const live = !scene || Foes.active && !dirty && !Foes.down && !left;
    const e = open('full', '<h1>Лаборатория боя</h1>' + move('opt') + Object.keys(GROUPS).filter(g => g !== 'service').map(g => `<h2>${GROUPS[g]}</h2>` + SCENES.filter(s => s.group === g).map(card).join('')).join(''), btn('tech', 'Технические настройки') + btn(live ? 'back' : 'again', live ? 'Продолжить бой' : 'Повторить бой', 'main'), stay); e.id = 'lablist';
    const on = e.querySelector('.scene.on'), b = e.querySelector('.body'); if (on && !stay) b.scrollTop = Math.max(0, on.offsetTop - b.clientHeight * .5); }

  const TILES = [['t', 'время боя, с', n1], ['dmg', 'урон', n0], ['hits', 'попаданий из атак врагов', n0], ['both', 'двое и больше разом, с', n1], ['idle', 'готовый лук ждал, с', n1], ['cut', 'прервано натяжений', n0]];
  const val = (r, [k, , f]) => k === 'hits' ? `${f(r.hits)} из ${f(r.attacks)}` : f(r[k]);
  function report() { clearTimeout(timer); $('toast').classList.remove('show'); const r = last, k = r && r.key, m = k && mean(k), n = k && mem.runs[k] ? mem.runs[k].n : 0;
    const head = !r ? 'Вышел без боя' : { win: 'Победа', dead: 'Душа пала', left: 'Вышел, враги остались' }[r.end];
    open('sheet', `<h1>${head}</h1><p>${full()}${r && r.own ? ' · ' + r.own : ''}</p>` + (r ? `<div class="nums">${TILES.map(q => `<div><b>${val(r, q)}</b><span>${q[1]}</span></div>`).join('')}</div>` : '<p>Никто не проснулся, замеров нет.</p>') +
      (r && r.end === 'left' ? '<p>В средние не вошло: бой не закончен.</p>' : n > 1 ? `<p>В среднем за ${n} ${n % 10 > 1 && n % 10 < 5 && (n < 12 || n > 14) ? 'боя' : n % 10 === 1 && n !== 11 ? 'бой' : 'боёв'}: ${n1(m.t)} с, урон ${n1(m.dmg)}.</p>` : ''),
      (scene.until === 'exit' && !left && r && r.end === 'win' ? '<button class="main" style="grid-column:1/-1" data-do="back">Вернуться в зал</button>' : '') + btn('compare', scene.variants.length > 1 ? 'Сравнить с другим вариантом' : 'Все замеры') + btn('next', 'Следующий сценарий') + btn('list', 'Вернуться к списку') + btn('again', 'Повторить бой', 'main')).id = 'labreport'; }

  function compare() { const SHORT = ['время', 'урон', 'попало', 'разом', 'лук ждал', 'срывов'], row = (name, k, on, act) => { const m = mean(k), a = mem.runs[k]; return `<button class="cmp${on ? ' on' : ''}" ${act}><b>${name}</b><i>${m ? `боёв ${a.n}${a.dead ? ', гибелей ' + a.dead : ''}` : 'не сыгран'}</i>` + (m ? `<div>${TILES.map((q, i) => `<span>${q[0] === 'hits' ? n1(m.hits) + '/' + n1(m.attacks) : n1(m[q[0]])}<small>${SHORT[i]}</small></span>`).join('')}</div>` : '') + '</button>'; };
    const now = own(), rows = scene.variants.map(v => row(v[1], keyOf(scene, v), v === vari, `data-do="go" data-a="${scene.id}" data-b="${v[0]}"`));
    const rest = scene.variants.flatMap(v => { const b = keyOf(scene, v, ''); return Object.keys(mem.runs).filter(k => (k === b || k.startsWith(b + '#')) && k !== keyOf(scene, v)).map(k => row(`${v[1]} · ${k.split('#')[1] || 'игровые настройки'}`, k, false, 'disabled')); });
    open('sheet', `<h1>${scene.name}</h1><p>Среднее за бой${now ? ' · ' + now : ''}. Нажми вариант, чтобы сыграть.</p>${move('swap')}<div style="height:12px"></div>${rows.join('')}${rest.length ? '<h2>С другими настройками</h2>' + rest.join('') : ''}`, btn('list', 'Вернуться к списку') + btn('report', 'К отчёту', 'main')).id = 'labcompare'; }

  function tech(sure) { const o = own(); open('full', '<h1>Технические настройки</h1><p>' + (o ? `Изменено: ${o}. Замеры с этими настройками хранятся отдельно.` : 'Всё как в игре.') + '</p>' +
      OPTS.map(([g, L]) => `<h2>${g}</h2>` + L.map(q => `<div class="opt"><p><b>${q.name}</b>${q.note ? '<br>' + q.note : ''}</p><div class="chips">${q.list.map(([v, t], i) => btn('opt', t, q.get() === v ? 'on' : '', q.id, i)).join('')}</div></div>`).join('')).join('') +
      `<h2>${GROUPS.service}</h2>` + SCENES.filter(s => s.group === 'service').map(card).join('') + '<a class="wide" href="gait.html">Походка прежнего Мертвеца</a>' + btn('base', 'Вернуть игровые настройки', 'wide') + btn('wipe', sure ? 'Точно стереть все замеры?' : 'Стереть замеры', 'wide', sure ? 1 : ''),
      btn('list', 'К списку') + btn('back', scene && dirty ? 'Начать бой заново' : 'Вернуться в бой', 'main'), true).id = 'labtech'; }

  // Журнал выстрелов: строка на выстрел, миллисекунды от касания — принято, натяжение, выстрел, попадание. Без касания отсчёт от принятия.
  const box = document.createElement('pre'); box.id = 'journal'; box.style.cssText = 'position:fixed;left:8px;top:calc(env(safe-area-inset-top) + 30px);z-index:5;margin:0;font:11px/1.35 monospace;color:#dfe6f2;background:rgba(10,12,18,.72);padding:6px 8px;border-radius:6px;pointer-events:none;white-space:pre'; box.hidden = !journal; document.body.appendChild(box);
  const ms = (e, k, from) => e[k] ? String(Math.round(e[k].real - from.real)).padStart(4) : '   –';
  setInterval(() => { box.hidden = !journal; if (!journal) return; const rows = Bow.journal.slice(-6).map(e => { const from = e.touch || e.accept; return (e.touch ? 'кас.' : 'удер') + ms(e, 'accept', from) + ms(e, 'pull', from) + ms(e, 'loose', from) + ms(e, 'hit', from); }); box.textContent = 'мс от касания\n     прин нат. выст поп.\n' + rows.join('\n'); }, 150);

  // Игра уже началась со своего боя: это тоже ситуация из каталога, если она там есть.
  for (const s of SCENES) for (const v of s.variants) if (!scene && v[2] === CRYPT.place && v[3] === Foes.trial) { scene = s; vari = v; } bar();
  window.LAB = { launch: (id, v) => ACT.go(id, v), list, report, get scene() { return scene && scene.id; }, get variant() { return vari && vari[0]; }, get last() { return last; }, get runs() { return mem.runs; }, get sheet() { return sheet && sheet.id; } }; // для проверок
}, 30); });
