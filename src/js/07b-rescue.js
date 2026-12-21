/* ---------- Спасательная вылазка (шаг 3в, docs/design/step3-death.md §4) ----------
   Гибель за Пеленой оставляет одну надетую вещь на рубеже (o.res: {id,it,dun,fl,t,mar,g,ow,st}). Вернуть её — одна спасательная вылазка:
   1 паёк, старт на рубеже гибели, вещь лежит там, где была лестница вниз, путь к ней отмечен. Добычи нет (сундуков, золота, находок, выпадений с врагов),
   заказы не засчитываются, лестницы вниз нет — Пелена, рекорд, прорыв и аванпосты не двигаются. Опыт и владение — как обычно.
   Взял вещь — Орден сразу выводит к костру. Погиб (это поражение: надлом, расходники остаются) или ушёл наверх без вещи — вещь потеряна навсегда;
   если вместо неё было выдано оружие Ордена — оно становится обычным (его можно продать, разобрать и улучшить).
   Мародёр (r.mar) и охрана (r.g) — шаг 3г. */
const RSC_NO={chest:1,lchest:1,gold:1,potion:1,food:1,oil:1,relic:1}; // на рубеже спасательной вылазки этого нет
const rscOn=()=>!!(S&&S.rsc&&inRaid());
const rscRec=id=>((S.home&&S.home.res)||[]).find(r=>r.id===id);
// вещь в винительном падеже для коротких строк («вернуть меч»): вид вещи, без имени
function itKind(it){if(!it)return Lx('вещь');if(it.type==='w')return[Lx('меч'),Lx('топор'),Lx('булаву'),Lx('лук'),Lx('посох'),Lx('кинжал')][it.v||0]||Lx('оружие');
  return{s:Lx('щит'),h:Lx('шлем'),a:Lx('доспех'),b:Lx('обувь')}[it.type]||Lx('вещь')}
// вид вещи с большой буквы, именительный падеж («Меч снова в твоих руках.»); заголовок «Ты вернул свой меч!» (свою булаву, свою обувь)
function itKindN(it){if(!it)return Lx('Вещь');if(it.type==='w')return[Lx('Меч'),Lx('Топор'),Lx('Булава'),Lx('Лук'),Lx('Посох'),Lx('Кинжал')][it.v||0]||Lx('Оружие');
  return{s:Lx('Щит'),h:Lx('Шлем'),a:Lx('Доспех'),b:Lx('Обувь')}[it.type]||Lx('Вещь')}
const rscTitle=it=>{const k=itKind(it),fem=it&&((it.type==='w'&&(it.v||0)===2)||it.type==='b');return fem?Lt`Ты вернул свою ${k}!`:Lt`Ты вернул свой ${k}!`};
// где сейчас вещь с этим id: на герое или на складе
function itFind(id){const h=H_(),o=S.home;for(const[k]of SLOTS)if(h[k]&&h[k].id===id)return{k,it:h[k]};const i=o.stash.findIndex(x=>x&&x.id===id);return i>=0?{i,it:o.stash[i]}:null}
// рубеж спасательной вылазки: после gen() — убрать добычу, Стража (аванпост так не открыть) и лестницу вниз; вещь — на месте лестницы, тропа к ней
function rscFloor(){const r=rscRec(S.rsc.id);
  for(let i=0;i<W*H;i++){const o=S.obj[i];if(o&&(RSC_NO[o.k]||(o.k==='mon'&&o.m.boss)))S.obj[i]=null}
  S.sealed=false;S.mood=0;const n=S.ey*W+S.ex;S.ex=S.ey=-1;S.rsc.n=n;
  if(r)S.obj[n]={k:'loot',L:{t:'gear',it:r.it},rsc:1};
  const d=bfs(S.t,n);let c=S.py*W+S.px;if(d[c]<0)return;
  const mark=q=>{const x=q%W,y=(q/W)|0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;const m=Y*W+X;if(!S.seen[m])S.seen[m]=1}};
  for(let k=0;k<W*H&&d[c]>0;k++){mark(c);const x=c%W,y=(c/W)|0;let nx=-1;for(const[dx,dy]of D4){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const q=Y*W+X;if(d[q]>=0&&d[q]<d[c]){nx=q;break}}if(nx<0)break;c=nx}mark(c)}
// начать спасательную вылазку (карточка у Распорядителя): 1 паёк — нет пайка: купить, в долг или голодным, как обычный спуск
function rscGo(id,force){const o=S.home,r=rscRec(id);if(!r)return;warCamp=0;
  if(o.food<1&&!force&&foodAsk(()=>rscGo(id),()=>rscGo(id,1),()=>warMenu()))return;
  r.st=1; /* начата: оплатить охрану после старта нельзя (3г) */
  startRaid(1);S.oq=null; /* заказы не засчитываются */S.rsc={id:r.id};S.dun=r.dun;
  enterFloor(r.fl,true);save();hud();const B=BIOMES[r.dun]||BIOMES.crypt;loading(Lt`${B.name} · рубеж ${r.fl}`,{k:'down'});
  say(Lt`Спасательная вылазка: ${r.it.name}. Путь к месту гибели отмечен. Добычи здесь нет, лестницы вниз нет. Попытка одна: погибнешь или уйдёшь наверх без вещи — она потеряна навсегда.`,Lx('Спасательная вылазка: путь к вещи отмечен.'))}
// взял вещь — Орден сразу выводит к костру
function rscTake(n){const o=S.obj[n];if(!o||!o.rsc||!rscOn())return;S.obj[n]=null;S.rsc.got=1;save();floatTxt(o.L.it.name,RAR[o.L.it.r||0].c);extract()}
// конец спасательной вылазки (вызывается из extract и defeat, после того как своё из рюкзака легло на склад). got — вещь взята
function rscEnd(got){const o=S.home,h=H_(),id=S.rsc&&S.rsc.id,i=(o.res||[]).findIndex(x=>x.id===id);if(i<0)return null;const r=o.res.splice(i,1)[0],ow=r.ow?itFind(r.ow):null,it=r.it;
  if(got){let on=0;if(ow){if(ow.k){h[ow.k]=it;on=1}else o.stash.splice(ow.i,1)} /* оружие Ордена Орден забирает: было надето — на его место встаёт своё */
    if(!on)o.stash.push(it);return{it,ok:1,on,ord:!!ow}}
  return rscLose(r)}
// вещь потеряна навсегда: оружие Ордена, выданное взамен, остаётся у героя обычным (без метки и замка Ордена)
function rscLose(r){const ow=r.ow?itFind(r.ow):null;if(ow){delete ow.it.oW;delete ow.it.lk}return{it:r.it,ok:0,ow:ow?ow.it:null}}
/* ждёт одна вещь на героя (владелец 2026-12-21): новая гибель с новой оставленной вещью — прежняя потеряна навсегда.
   Старые сохранения с несколькими ждущими — остаётся последняя */
function rscNorm(){const o=S.home,L=o.res||[];while(L.length>1)rscLose(L.shift())}
// предупреждение перед обычной вылазкой, пока вещь ждёт: до какого рубежа этого фронта вещь не теряется
function rscWarn(b){const r=(S.home.res||[])[0];if(!r)return '';const pel=Math.max(PELENA_SAFE,bdOf(b)),k=itKind(r.it),N=itKindN(r.it);
  return Lt`${N} ждёт возвращения. До ${pel}-го рубежа включительно вещи при поражении не теряются. Если погибнешь глубже и оставишь там другую вещь, ${k} уже не вернуть.`}
// уходишь наверх без вещи — предупредить
const rscOutTxt=()=>rscOn()&&!S.rsc.got?Lx('<p style="color:#ff9a80">Вещь ещё не взята. Уйдёшь наверх без неё — она потеряна навсегда.</p>'):'';
// карточки у Распорядителя: по одной на каждую ждущую вещь
function rscCards(){const o=S.home;rscNorm();const L=o.res||[];if(!L.length)return '';
  return L.map(r=>{const it=r.it,c=RAR[it.r||0].c,B=BIOMES[r.dun]||BIOMES.crypt,dz=floorDanger(r.fl);
    return `<div class="rscC" style="--c:${c}"><div class="rscT"><canvas class="ic" width="80" height="80" data-rsi="${r.id}" style="border-color:${c}"></canvas><div><h3>${Lx('Спасательная вылазка')}</h3><b style="color:${c}">${esc(it.name)}</b><small>${Lt`${B.name} · ${r.fl}-й рубеж`}</small>`
      +(dz?`<small>${Lx('Опасность:')} <b style="color:${dz.lv[1]}">${dz.q0>=TRIV?Lx('ничтожно'):dz.q>=3?Lx('легко'):dz.q>=DQ_HARD?Lx('по силам'):dz.q>=DQ_DEAD?Lx('опасно'):Lx('смертельно')}</b></small>`:'')+`</div></div>`
      +`<p>${Lx('Добычи нет, вниз нельзя. Попытка одна: погибнешь или уйдёшь без вещи — она потеряна навсегда.')}</p>`
      +`<button class="main" data-rsg="${r.id}">${Lx('Идти за вещью')}<small>${I('food')}${Lx('1 паёк')}</small></button></div>`}).join('')}
function rscIcons(B){B.querySelectorAll('canvas[data-rsi]').forEach(cv=>{const r=rscRec(cv.dataset.rsi);if(r)try{itemIcon(cv,r.it)}catch(e){}})}
/* ---------- Экран гибели v3 (макет m7, владелец 2026-12-21 «обсуждение закрыто») ----------
   Экран 1 «Ты погиб на N-м рубеже»: можно вернуть · потеряно безвозвратно · надломлено · сохранилось. Кнопки «Выбрать способ возврата», «В лагерь».
   Экран 2 «Возврат вещи»: способы с картинками. В 3в — «Самостоятельно»; «Охрана Ордена» и «Отряд Ордена» — шаг 3г. */
const RET_PIX={hero:['................','..........f.....','.........fF.....','..........w.....','.....hh...w.....','....hssh..w.....','....hssh..w.....','.....cc..aw.....','....cccc.a......','...ccaacca......','...c.aa.c.......','.....aa.........','.....ll.........','....l..l........','....l..l........','...bb..bb.......'],
 guard:['................','.p..........p...','.p..hh..hh..p...','.p.hssh.hssh.p..','.p.hssh.hssh.p..','.paoooa.aoooap..','..aoooa.aoooa...','..aoooa.aoooa...','...aaa...aaa....','...l.l.g.l.l....','...l.l.gGl.l....','..bb.bbgGbb.bb..','.......gg.......','..dddddddddddd..','................','................'],
 squad:['..G.............','..GGG...........','..GG....p...p...','..p.hh..p.hh.p..','..phssh.phssh.p.','..phssh.phssh.p.','.paoooappaoooap.','.paoooa.paoooa..','..aoooa..aoooa..','...aaa....aaa...','...l.l.hh.l.l...','...l.lhssh..l...','..bb.bhsshbb.bb.','.....aoooa......','.....aoooa......','.....bb.bb......']};
const RET_PC={f:'#ffcf5a',F:'#ff8a2a',w:'#8a5a2a',h:'#3a2a20',s:'#e0b080',c:'#6a2a2a',a:'#8a8f9a',l:'#4a4040',b:'#2a2020',p:'#c8c0b0',o:'#e3b14c',g:'#9a7a3a',G:'#f3d27a',d:'#3a3036'};
function retPic(cv){const g=cv.getContext('2d'),m=RET_PIX[cv.dataset.pic];if(m)m.forEach((r,y)=>[...r].forEach((ch,x)=>{const c=RET_PC[ch];if(c){g.fillStyle=c;g.fillRect(x,y,1,1)}}))}
const ucf=t=>t.charAt(0).toUpperCase()+t.slice(1);
// строка вещи: значок, имя, фронт и рубеж, третья строка — по месту
function rItem(it,dun,fl,line){const c=RAR[it.r||0].c,B=BIOMES[dun];return `<div class="ritem2" style="border-color:${c}"><div class="row"><canvas width="80" height="80" data-lf="0" style="border-color:${c}"></canvas><div><b style="color:${c}">${esc(it.name)}</b>`
  +(B&&fl?`<small>${Lt`${B.name} · ${fl}-й рубеж`}</small>`:'')+(line?`<span>${line}</span>`:'')+`</div></div></div>`}
// самый глубокий открытый старт обычной вылазки на этом фронте
const startOf=b=>b&&BIOMES[b]?Math.max(1,...warStarts(b).filter(s=>!s.lk).map(s=>s.f)):1;
function deathSum(d,go){const L=d.left,ki=itKind(L),dun=d.dun;
  const sub=L?(d.crk.length?Lx('Ты зашёл дальше, чем защищает Пелена. Одна вещь осталась на рубеже, остальное надетое надломлено.'):Lx('Ты зашёл дальше, чем защищает Пелена. Надетая вещь осталась на рубеже.')):Lx('Ты зашёл дальше, чем защищает Пелена. Надетого не было — на рубеже ничего не осталось.');
  let h=`<canvas class="retcv sm" data-ok="0"></canvas><p class="dsub">${sub}</p>`;
  if(L)h+=`<div class="ddb ret"><h5>${I('chest')}${Lx('Можно вернуть')}</h5>`+rItem(L,dun,d.fl,Lt`Одна попытка вернуть ${ki}.`)
    +(d.ordW?`<p>${Lt`Пока не вернёшь ${ki}, Орден выдал простое оружие того же вида: <b>${esc(d.ordW.name)}</b>. Его нельзя продать, разобрать и улучшить.`}</p>`:'')+`</div>`;
  const ch=[];if(d.gold)ch.push(I('coin')+Lt`${d.gold} золота`);const nI=d.items.length;if(nI)ch.push(Lt`найденные вещи ×${nI}`);if(d.food)ch.push(Lt`пайки ×${d.food}`);
  MATK.forEach(k=>{if(d.mat&&d.mat[k])ch.push(`${MATN[k][0].toLowerCase()} ×${d.mat[k]}`)});if(d.heads)ch.push(Lx('трофейные головы ×')+d.heads);
  const g=d.gc||{};if(g.pot)ch.push(Lt`зелья ×${g.pot}`);if(g.arrows)ch.push(Lt`стрелы ×${g.arrows}`);if(g.picks)ch.push(Lt`отмычки ×${g.picks}`);
  const pv=d.prev?`<p>${Lt`Прежняя вещь, ждавшая возвращения, потеряна навсегда: <b>${esc(d.prev.it.name)}</b>.`}</p>`+(d.prev.ow?`<p>${Lt`Оружие Ордена теперь твоё: <b>${esc(d.prev.ow.name)}</b>. Его можно продать, разобрать и улучшить.`}</p>`:''):'';
  if(ch.length||d.ordLost||pv)h+=`<div class="ddb lost"><h5>${I('skull')}${Lx('Потеряно безвозвратно')}</h5>`+(ch.length?`<div class="chipl">${ch.map(t=>`<span>${t}</span>`).join('')}</div>`:'')+pv+(d.ordLost?`<p>${Lx('Сделанное для заказов в этой вылазке не засчитано.')}</p>`:'')+`</div>`;
  if(d.crk.length){const n=d.crk.length,ex=d.crk.find(it=>it.arm||it.hp||it.atk),f=x=>Math.round(x*CRACK_K);
    h+=`<div class="ddb crk"><h5>${I('burst')}${Lx('Надломлено')} · ${n} ${plural(n,Lx('вещь'),Lx('вещи'),Lx('вещей'))}</h5><div class="chipl">${d.crk.map((it,i)=>`<span style="color:${RAR[it.r||0].c}"><canvas width="48" height="48" data-ci="${i}"></canvas>${esc(it.name)}</span>`).join('')}</div>`
      +`<p>${Lx('Все свойства этих вещей слабее на 30%, пока кузнец не починит.')}</p>`;
    if(ex){const R=[];if(ex.atk)R.push([Lx('Урон'),`+${ex.atk} → +${f(ex.atk)}`]);if(ex.arm)R.push([Lx('Броня'),`${ex.arm} → ${f(ex.arm)}`]);if(ex.hp)R.push([Lx('Здоровье'),`+${ex.hp} → +${f(ex.hp)}`]);
      h+=`<div class="cmpx"><div>${Lt`Например, ${esc(ex.name)}:`}</div>${R.slice(0,2).map(([a,b])=>`<div>${a}<i>${b}</i></div>`).join('')}</div>`}
    h+=`</div>`}
  const pel=Math.max(PELENA_SAFE,d.hold||0);
  h+=`<div class="ddb keep"><h5>${I('shield')}${Lx('Сохранилось')}</h5><ul class="keepl"><li>${Lt`Уровень ${d.lvl} и все навыки`}</li><li>${Lx('Склад и всё в лагере')}</li>`
    +`<li>${d.hold?Lt`Закреплённый рубеж — ${d.hold}-й`:Lx('Закреплённого рубежа на этом фронте пока нет')}</li><li>${Lt`Рекорд глубины — ${d.rec}-й`}</li></ul>`
    +`<p class="ddn">${Lt`Обычная вылазка — с ${startOf(dun)}-го рубежа.`}</p><p class="ddn">${Lt`<b>Пелена — до ${pel}-го рубежа.</b> Там при поражении вещи не остаются внизу, но сумка пропадает, а надетое надламывается.`}</p></div>`;
  if(d.tip)h+=`<div class="sumtip">${d.tip}</div>`;
  if(L)h+=`<button class="btn2" data-dd="camp">${Lx('В лагерь')}</button><p class="after">${Lt`Вернуть ${ki} можно позже — у Распорядителя.`}</p>`;
  dialog(d.fl?Lt`Ты погиб на ${d.fl}-м рубеже`:Lx('Гибель'),h,L?[[Lx('Выбрать способ возврата'),()=>retScr(d,go)]]:[[Lx('В лагерь'),go]]);
  const B=$('#dB');dIcons(B,d);B.onclick=e=>{const t=e.target.closest('[data-dd]');if(t&&t.dataset.dd==='camp'){$('#dlg').hidden=true;go()}}}
// экран 2 «Возврат вещи»: 3в — только «Самостоятельно» (охрана и отряд — 3г)
function retScr(d,go){const L=d.left,ki=itKind(L);
  const h=`<div style="margin-bottom:10px">${rItem(L,d.dun,d.fl)}</div>`
    +`<button class="ddo on" data-ro="self"><canvas class="pic" width="16" height="16" data-pic="hero"></canvas><span class="tx"><b>${Lx('Самостоятельно')}</b><span class="pr">${I('food')}${Lx('1 паёк')}</span>`
    +`<small>${Lt`Спасательная вылазка: идёшь на рубеж сам и забираешь ${ki}.`}</small><small class="rk">${ucf(Lt`${ki} может забрать Мародёр — придётся его победить. Провалишь вылазку — вещь потеряна навсегда.`)}</small></span></button>`
    +`<button class="btn2" data-dd="back">${Lx('Назад')}</button>`;
  dialog(Lx('Возврат вещи'),h,[[Lx('Вернусь сам · спасательная вылазка у Распорядителя'),go]]);
  const B=$('#dB');dIcons(B,d);B.querySelectorAll('canvas[data-pic]').forEach(retPic);B.onclick=e=>{const t=e.target.closest('[data-dd]');if(t&&t.dataset.dd==='back')deathSum(d,go)}}
function dIcons(B,d){B.querySelectorAll('canvas[data-lf]').forEach(c=>{try{itemIcon(c,d.left||(d.rsc&&d.rsc.it))}catch(e){}});B.querySelectorAll('canvas[data-ci]').forEach(c=>{try{itemIcon(c,d.crk[+c.dataset.ci])}catch(e){}})}
// итог спасательной вылазки — блок в «Ты вернулся» / «Поражение»
function rscSum(d){const r=d.rsc;if(!r)return '';
  if(r.ok){const N=itKindN(r.it);return `<div class="ddb ok">`+rItem(r.it,'',0,r.on?Lt`${N} снова в твоих руках.`:Lt`${N} ждёт тебя на складе.`)+(r.ord?`<p>${Lx('Оружие, выданное взамен, возвращено Ордену.')}</p>`:'')+`</div>`}
  return `<div class="ddb lost"><h5>${I('skull')}${Lx('Потеряно навсегда')}</h5>`+rItem(r.it,'',0,Lx('Попытка была одна — вещь не вернуть.'))
    +(r.ow?`<p>${Lt`Оружие Ордена теперь твоё: <b>${esc(r.ow.name)}</b>. Его можно продать, разобрать и улучшить.`}</p>`:'')+`</div>`}
