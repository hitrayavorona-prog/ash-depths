// Панель сравнительной сборки: вариант, бой и замеры. Только для ручной проверки, в игру не входит.
'use strict';
addEventListener('load', () => { const wait = setInterval(() => { if (!window.CRYPT || !CRYPT.Hero.soul) return; clearInterval(wait);
  const css = 'position:fixed;z-index:6;font:13px/1.25 sans-serif;padding:9px 11px;border-radius:8px;border:1px solid #6b6450;background:rgba(14,16,24,.85);color:#f0e6cf;';
  const st = document.createElement('style'); st.textContent = '#trial,#place{display:none!important}'; document.head.appendChild(st); // вместо них — кнопки внизу слева: сверху они закрывали врагов
  const NAMES = Object.keys(Balans.LIST), KEY = 'krypta-balans'; let at = 3, pin = false, last = null; let all = {}; try { all = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { all = {}; }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { /* хранилище закрыто — замеры живут до перезагрузки */ } };
  const go = () => { last = null; if (CRYPT.place !== 'spits') CRYPT.enter('spits', at); Foes.start(at); text(); };
  const add = (low, f) => { const b = document.createElement('button'); b.style.cssText = css + `left:8px;bottom:calc(env(safe-area-inset-bottom) + ${low}px)`; b.onclick = () => { f(); b.blur(); }; document.body.appendChild(b); return b; };
  const bv = add(92, () => { Balans.set(NAMES[(NAMES.indexOf(Balans.name) + 1) % NAMES.length]); go(); }), bf = add(52, () => { at = at % 5 + 1; go(); }), bm = add(12, () => { pin = !pin; text(); }); bv.id = 'variant'; bf.id = 'boi'; bm.id = 'zamery';
  const box = document.createElement('div'); box.id = 'itog'; box.style.cssText = css + 'left:8px;right:8px;top:calc(env(safe-area-inset-top) + 150px);pointer-events:none;font-size:12px'; document.body.appendChild(box);
  const n1 = v => v.toFixed(1).replace('.', ','), sum = (L, k) => L.reduce((a, q) => a + q[k], 0) / L.length;
  function text() { bv.textContent = 'Вариант: ' + Balans.name; bf.textContent = 'Бой: ' + ROOMS.spits.fights[at].name; bm.textContent = pin ? 'Замеры: всегда' : 'Замеры: после боя';
    const td = 'padding:2px 0 2px 8px;text-align:right', rows = NAMES.filter(n => (all[at + n] || []).length).map(n => { const L = all[at + n]; return `<tr${n === Balans.name ? ' style="color:#ffcf6b"' : ''}><td>${n}</td>` + [L.length, n1(sum(L, 't')), n1(sum(L, 'dmg')), n1(sum(L, 'spits')), n1(sum(L, 'both')), n1(sum(L, 'cut'))].map(x => `<td style="${td}">${x}</td>`).join('') + '</tr>'; });
    box.innerHTML = (last ? `<div style="margin-bottom:6px"><b>${last.dead ? 'Погиб' : 'Победа'}, ${last.name}</b><br>Бой ${n1(last.t)} с, урон ${last.dmg}, плевков ${last.spits}, попало ${last.hits}.<br>Вместе ${n1(last.both)} с. Прервано натяжений: ${last.cut} (${n1(last.cutT)} с). Готовый лук ждал, пока ты шёл: ${n1(last.idle)} с.</div>` : '') +
      (rows.length ? `<div style="opacity:.75">В среднем за бой:</div><table style="border-collapse:collapse;width:100%"><tr style="opacity:.75"><td></td>${['боёв', 'сек', 'урон', 'плевков', 'вместе', 'срывов'].map(x => `<td style="${td}">${x}</td>`).join('')}</tr>${rows.join('')}</table>` : 'Замеров для этого боя пока нет.'); }
  Balans.done = r => { last = r; const { t, both, dmg, spits, hits, cut, cutT, idle } = r, k = at + r.name; (all[k] = all[k] || []).push({ t, both, dmg, spits, hits, cut, cutT, idle }); keep(); text(); };
  setInterval(() => { box.hidden = !(pin || last && !(Balans.cur && Balans.cur.on) && (!Balans.cur || !CRYPT.Hero.walking)); }, 100); // во время боя убирается сама
  window.BalansPanel = { go, get at() { return at; } }; go(); }, 30); });
