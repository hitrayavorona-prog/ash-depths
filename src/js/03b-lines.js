/* ---------- строки над картой (блок «Бой», шаг 3, владелец 2026-12-18) ----------
   Одна узкая строка под шапкой; ничего не сдвигает и не ловит палец (сквозь неё можно вести героя).
   • событие — 3–4 с (короткая версия; полная — в журнале);
   • угроза (погоня) — своя красная строка, держится, пока опасность есть; события тогда идут строкой ниже;
   • совет — золотая строка «Совет: …» 5–6 с, затем сворачивается в значок «?» справа под шапкой; тап — совет целиком.
     Каждый обучающий совет показывается один раз. */
let rmsgT=0,thrTx='',hintFull='';
function rToast(t,c,ms){const e=$('#rmsg');if(!e||!inRaid()||!t||fpOn)return; /* в пробе боя подсказок вылазки нет */e.textContent=t;e.style.color=c&&c!=='hint'?c:'';e.classList.toggle('low',!!thrTx);e.classList.toggle('hint',c==='hint');
  e.hidden=false;e.classList.remove('out');void e.offsetWidth;e.classList.add('in');clearTimeout(rmsgT);
  rmsgT=setTimeout(()=>{e.classList.add('out');rmsgT=setTimeout(()=>{e.hidden=true},400)},ms||Math.min(4000,2600+t.length*25))}
// угроза: t — текст, пустой — угрозы больше нет
function threat(t){const e=$('#rthr');if(!e)return;t=inRaid()&&t||'';if(t===thrTx)return;thrTx=t;$('#rmsg').classList.toggle('low',!!t);if(!t){e.hidden=true;return}e.textContent=t;if(e.hidden){e.hidden=false;e.classList.remove('in');void e.offsetWidth;e.classList.add('in')}}
setInterval(()=>{if(thrTx&&(!inRaid()||!(S.chasers||[]).length))threat('')},400);
// обучающий совет: короткая строка, потом «?»; полный текст — по тапу и в журнале
function hint(full,short){if(!full||fpOn)return;if(!inRaid()){say(full);return}if(LOG[0]!==full){LOG.unshift(full);if(LOG.length>30)LOG.length=30}
  if(!inRaid())return;hintFull=full;tipLast=performance.now();const q=$('#rq');q.hidden=false;q.classList.remove('new');void q.offsetWidth;q.classList.add('new');
  rToast(Lx('Совет')+': '+(short||full),'hint',5500)}
function hintOpen(){if(!hintFull)return;const e=$('#tip');e.innerHTML=`<div><b>${Lx('Совет')}</b>${hintFull}</div><span class="x" aria-hidden="true">×</span>`;e.classList.toggle('fx',!$('#fxbar').hidden);e.classList.remove('out');e.hidden=false;
  clearTimeout(tipT);tipT=setTimeout(tipHide,Math.max(8000,hintFull.length*70));$('#rq').hidden=true;hintFull=''}
// новый рубеж или конец вылазки: прочитанный или нет — значок убираем, строки гасим
function linesReset(){hintFull='';threat('');const q=$('#rq');if(q)q.hidden=true}
let chLogK=''; // состав погони, уже записанный в журнал
function logLine(t){if(t&&LOG[0]!==t){LOG.unshift(t);if(LOG.length>30)LOG.length=30}}
