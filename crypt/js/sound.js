// Звук: короткие шумы и тоны, собранные на лету. У Плевуна — записанные (js/spit-sound.js); пока не раскодированы, играет собранный на лету.
'use strict';

const Sound = (() => {
  let ac = null, hiss = null;
  // Браузер разрешает звук только после касания.
  function wake() {
    try {
      if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); }
      if (ac.state !== 'running') { ac.resume(); const b = ac.createBufferSource(); b.buffer = ac.createBuffer(1, 1, 22050); b.connect(ac.destination); b.start(0); } // пустой щелчок: без него часть телефонов звук не открывает
      decode();
      // suspended или interrupted (телефон свернул страницу, звонок)
    } catch { ac = null; }
  }
  // Будим звук любым касанием, где бы оно ни было (кнопки тоже), и на отпускании пальца: часть телефонов разрешает звук только тогда.
  for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, wake, true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ac) wake(); });
  // Телефон открывает звук только коротким касанием (не ведением пальца), а в автоматическом бою коротких касаний нет.
  // Поэтому вход — один тап по заставке: он и открывает звук. В автоматических проверках заставки нет.
  addEventListener('load', () => { if (navigator.webdriver || /[?&]nostart/.test(location.search)) return;
    const v = document.createElement('div'); v.id = 'gate'; v.textContent = 'Коснитесь, чтобы войти';
    v.style.cssText = 'position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;background:rgba(6,7,12,.82);color:#dfe6f2;font:16px/1.4 sans-serif;letter-spacing:.04em;touch-action:manipulation';
    const go = () => { wake(); v.remove(); }; v.addEventListener('click', go); v.addEventListener('touchend', go); document.body.appendChild(v); });
  function noise() {
    if (!hiss) { hiss = ac.createBuffer(1, ac.sampleRate * .4, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const n = ac.createBufferSource(); n.buffer = hiss; return n;
  }
  // Тон: частота от f0 к f1 за len секунд. Шум: через фильтр kind на частоте от f0 к f1.
  function voice(src, vol, len, at) {
    const g = ac.createGain(), t = ac.currentTime + at;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    src.connect(g).connect(ac.destination); if (src.start) { src.start(t); src.stop(t + len + .02); } // у фильтра шума запуска нет: шум запускает rush
  }
  function tone(type, f0, f1, vol, len, at = 0) {
    const o = ac.createOscillator(), t = ac.currentTime + at; o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); voice(o, vol, len, at);
  }
  function rush(kind, f0, f1, vol, len, at = 0) {
    const f = ac.createBiquadFilter(), t = ac.currentTime + at, n = noise(); f.type = kind; f.Q.value = 1.2;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); n.connect(f); voice(f, vol, len, at); n.start(t); n.stop(t + len + .02);
  }
  // Записанные звуки: раскодируются, как только звук открыт. skip — тишина, которую добавляет в начало mp3.
  let raw = {}; const bank = {}, live = {};
  function load(q) { Object.assign(raw, q); if (ac) decode(); }
  function decode() {
    const q = raw; raw = {};
    for (const k in q) try { const b = Uint8Array.from(atob(q[k]), c => c.charCodeAt(0)).buffer, keep = a => { const d = a.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .004) i++; bank[k] = { a, skip: Math.max(0, i / a.sampleRate - .002) }; };
      const p = ac.decodeAudioData(b, keep, () => {}); if (p && p.catch) p.catch(() => {}); } catch {}
  }
  function clip(name, vol = 1, spread = .05, at = 0) { // каждый раз чуть выше или ниже — повтор не режет слух
    const q = bank[name]; if (!q) return false; const n = ac.createBufferSource(), g = ac.createGain(); n.buffer = q.a; n.playbackRate.value = 1 + (Math.random() * 2 - 1) * spread; g.gain.value = vol; n.connect(g).connect(ac.destination); n.start(ac.currentTime + at, q.skip); live[name] = n; return true;
  }
  const hush = (...k) => { for (const n of k) if (live[n]) { try { live[n].stop(ac.currentTime); } catch {} live[n] = null; } };
  const SOUNDS = {
    draw: () => rush('bandpass', 500, 1100, .05, .28),                                              // скрип натяжения
    loose: () => { tone('triangle', 240, 95, .3, .16); rush('highpass', 2500, 1500, .12, .05); rush('bandpass', 1500, 500, .1, .22, .03); }, // тетива и свист
    head: () => { rush('lowpass', 1500, 350, .6, .12); tone('sine', 190, 75, .45, .12); tone('triangle', 520, 260, .16, .07); rush('highpass', 3000, 2000, .1, .05, .01); }, // в голову: плотнее и звонче
    flesh: () => { rush('highpass', 2600, 1400, .16, .025); rush('lowpass', 900, 160, .7, .12); tone('sine', 130, 48, .55, .14); rush('bandpass', 620, 240, .22, .16, .03); }, // стрела в мертвеца: щелчок входа, глухой удар, вязкий хвост                // стрела в мертвеца
    skull: () => { rush('highpass', 3200, 1800, .22, .03); tone('square', 520, 150, .16, .06); rush('lowpass', 1500, 260, .7, .12); tone('sine', 170, 52, .55, .16); tone('triangle', 880, 610, .1, .2, .02); rush('bandpass', 1900, 700, .14, .09, .05); }, // в голову: сухой треск
    groan: () => { tone('sawtooth', 95, 70, .1, .32); rush('bandpass', 420, 260, .08, .3); },           // заметил, замахивается
    wake: () => { tone('sawtooth', 58, 122, .15, .42); tone('sawtooth', 61, 129, .08, .42, .02); rush('bandpass', 240, 900, .22, .46); rush('highpass', 2400, 1600, .05, .16, .14); }, // заметил: хрип на вдохе, снизу вверх — не спутать с замахом
    swing: () => { rush('bandpass', 900, 250, .3, .14); tone('sine', 90, 50, .3, .12, .08); },          // удар руками
    gurgle: () => { for (let i = 0; i < 6; i++) tone('sine', 110 + i * 16, 190 + i * 26, .12 + i * .015, .09, i * .12); rush('lowpass', 300, 900, .12, .7); }, // Плевун раздувает горло: бульканье выше и чаще
    alert: () => { clip('notice') || SOUNDS.gurgle(); },                                            // Плевун заметил
    brew: () => { clip('brew', 1, .03) || SOUNDS.gurgle(); },                                       // замах: мешок наливается
    brim: () => { clip('brim'); },                                                                  // предел: направление закреплено, сейчас плюнет
    tread: () => { clip('tread', 1, .1); },                                                         // тяжёлый шаг
    wet: () => { clip('wet'); },                                                                    // стрела в мешок, поверх flesh
    choke: () => { hush('brew', 'brim', 'notice'); clip('choke'); },                                // гибель
    snap: () => { hush('brew', 'brim', 'notice'); clip('snap', 1, .05, .05); },                      // голова слетела: хруст сразу вслед за ударом стрелы
    spit: () => { hush('brew', 'brim'); if (clip('spit')) { tone('sine', 190, 60, .3, .13); return; } rush('bandpass', 700, 260, .4, .12); tone('sine', 210, 70, .35, .12); },             // плевок
    splat: () => { if (clip('splat')) return; rush('lowpass', 1300, 260, .4, .12); rush('highpass', 3200, 2200, .05, .35, .05); }, // капля разбилась и шипит
    sniff: () => { rush('highpass', 2600, 3400, .1, .05); rush('highpass', 2800, 3600, .1, .05, .09); tone('sine', 1500, 1900, .06, .07, .18); }, // Крыса заметила: втянула воздух и пискнула
    coil: () => { for (let i = 0; i < 5; i++) rush('bandpass', 1500 + i * 220, 1100, .07, .03, i * .09); },          // сжалась: скребёт когтями, чаще и выше
    hiss: () => { rush('highpass', 3200, 4800, .2, .2); tone('sawtooth', 620, 980, .05, .18); },                     // точка закреплена: шипит, сейчас прыгнет
    leap: () => { tone('triangle', 1500, 900, .2, .12); rush('bandpass', 1400, 500, .22, .14); },                   // прыжок
    land: () => { rush('lowpass', 900, 240, .3, .09); rush('bandpass', 1900, 1200, .1, .12, .06); },                // шлёпнулась, скользит когтями
    bump: () => { rush('lowpass', 700, 120, .5, .14); tone('triangle', 1300, 500, .16, .16, .04); },                // о камень
    squeak: () => tone('triangle', 1900, 1250, .2, .1), squeal: () => { tone('triangle', 2100, 520, .24, .36); tone('sawtooth', 1050, 260, .07, .34); }, // ранена; гибель
    fall: () => { rush('lowpass', 500, 120, .5, .22); tone('sine', 80, 45, .45, .22); },         // упал
    soul: () => { tone('sine', 150, 46, .6, .22); rush('lowpass', 520, 110, .45, .16); tone('sine', 660, 310, .2, .42); tone('sine', 668, 302, .16, .46, .015); rush('bandpass', 2400, 700, .1, .34, .03); }, // удар по душе: глухой толчок и гаснущий двойной тон
    ouch: () => { tone('triangle', 420, 180, .3, .16); rush('highpass', 1800, 900, .12, .1); },         // героя задели
    straw: () => { rush('lowpass', 1100, 300, .5, .11); tone('sine', 130, 70, .35, .1); },          // в чучело
    wood: () => { tone('sine', 340, 170, .35, .07); rush('lowpass', 2400, 800, .2, .04); },         // в дерево
    stone: () => { tone('square', 2600, 2100, .07, .05); tone('sine', 3400, 3000, .1, .09); rush('highpass', 3500, 3000, .12, .04); }, // о камень
    floor: () => rush('lowpass', 1600, 500, .14, .06),                                              // упала на пол
  };
  function play(name) { if (ac && ac.state === 'running') try { SOUNDS[name](); } catch {} }

  return { wake, play, load };
})();
