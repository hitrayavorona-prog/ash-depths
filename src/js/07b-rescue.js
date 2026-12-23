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
  S.sealed=false;S.mood=0;const n=rscSpot(S.ey*W+S.ex);S.ex=S.ey=-1;S.rsc.n=n;rscThin(n,r&&r.mar&&!r.g?1:0);
  if(r&&r.mar&&!r.g){S.rsc.mar=1;marPut(n)} /* 3г: вещь подобрал Мародёр (решено при гибели); охрана — Мародёра нет */
  else if(r)S.obj[n]={k:'loot',L:{t:'gear',it:r.it},rsc:1};
  const d=bfs(S.t,n);let c=S.py*W+S.px;if(d[c]<0)return;
  const mark=q=>{const x=q%W,y=(q/W)|0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;const m=Y*W+X;if(!S.seen[m])S.seen[m]=1}};
  for(let k=0;k<W*H&&d[c]>0;k++){mark(c);const x=c%W,y=(c/W)|0;let nx=-1;for(const[dx,dy]of D4){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const q=Y*W+X;if(d[q]>=0&&d[q]<d[c]){nx=q;break}}if(nx<0)break;c=nx}mark(c)}
/* Правка владельца 2026-12-23 (числа пробные, итог — шаг 7): спасательная — короткая операция, а не весь рубеж заново.
   RSC_LEN — путь от входа до вещи: не ближе 12 и не дальше 30 шагов (вещь лежит на рубеже гибели, а не в точке гибели: рубеж строится заново).
   RSC_MON — на рубеже остаётся до 5 обычных врагов (без элиты): не больше RSC_NEAR таких, что почуют идущего по тропе; остальные — в стороне, их можно обойти. */
const RSC_LEN=[12,30],RSC_MON=5,RSC_NEAR=2;
function rscPath(n){const d=bfs(S.t,n),P=[];let c=S.py*W+S.px;if(d[c]<0)return P;for(let k=0;k<W*H;k++){P.push(c);if(d[c]<=0)break;const x=c%W,y=(c/W)|0;let nx=-1;for(const[dx,dy]of D4){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const q=Y*W+X;if(d[q]>=0&&d[q]<d[c]){nx=q;break}}if(nx<0)break;c=nx}return P}
// где лежит вещь: там, где была лестница вниз, если до неё 12–30 шагов; дальше — на той же тропе в 30 шагах; ближе — свободная клетка в 12–30 шагах
function rscSpot(n0){const st=S.py*W+S.px,ds=bfs(S.t,st),ok=q=>!S.t[q]&&q!==st&&(!S.obj[q]||q===n0);
  if(ds[n0]>=RSC_LEN[0]&&ds[n0]<=RSC_LEN[1])return n0;
  if(ds[n0]>RSC_LEN[1]){const P=rscPath(n0);for(let i=Math.min(P.length-1,RSC_LEN[1]);i>=RSC_LEN[0];i--)if(ok(P[i]))return P[i];return n0}
  const L=[];for(let q=0;q<W*H;q++)if(ds[q]>=RSC_LEN[0]+2&&ds[q]<=RSC_LEN[1]-6&&ok(q))L.push(q);if(L.length)return pick(L);
  let b=n0;for(let q=0;q<W*H;q++)if(ds[q]>ds[b]&&ds[q]<=RSC_LEN[1]&&ok(q))b=q;return b}
// враги рубежа: элиту убрать; оставить до RSC_NEAR у тропы (почуют идущего) и остальных — подальше, в обход
function rscThin(n,mar){const P=rscPath(n),M=[];
  for(let q=0;q<W*H;q++){const o=S.obj[q];if(!o||o.k!=='mon')continue;if(o.m.elite||o.m.legend){S.obj[q]=null;continue}
    let d=99;const x=q%W,y=(q/W)|0;for(const c of P){const v=Math.hypot(c%W-x,((c/W)|0)-y);if(v<d)d=v}M.push({q,d,near:d<=senseBase(o.m)+.5})}
  const sh=a=>{for(let i=a.length-1;i>0;i--){const j=R(0,i);[a[i],a[j]]=[a[j],a[i]]}return a},N=sh(M.filter(m=>m.near)),F=sh(M.filter(m=>!m.near&&m.d<=9)),X=sh(M.filter(m=>!m.near&&m.d>9));
  const keep=new Set(N.slice(0,RSC_NEAR).map(m=>m.q));for(const m of F.concat(X)){if(keep.size>=RSC_MON-(mar?1:0))break;keep.add(m.q)}
  for(const m of M)if(!keep.has(m.q))S.obj[m.q]=null}
// готовность к спасательной (карточка у Распорядителя): надлом и зелья — то, с чем герой выйдет
function rscReady(){const h=H_(),o=S.home,ck=SLOTS.filter(([k])=>h[k]&&h[k].crk).length,pt=o.potions||0;
  return `<div class="rscR"><b>${Lx('Готовность')}</b><span class="${ck?'bad':''}">${ck?Lt`Надлом: ${ck}`:Lx('Вещи целы')}</span><span class="${pt?'':'bad'}">${Lt`Зелья: ${pt}`}</span></div>`
    +(ck?`<p class="rscW">${Lx('Надломленные вещи слабее на 30%. Почини их у кузнеца перед выходом.')}</p>`:'')+(!pt?`<p class="rscW">${Lx('Зелий нет. Купи их у торговца перед выходом.')}</p>`:'')
    +`<p class="rscN">${Lx('Попытка тратится, только когда выйдешь. Можно закрыть и подготовиться.')}</p>`}
// начать спасательную вылазку (карточка у Распорядителя): 1 паёк — нет пайка: купить, в долг или голодным, как обычный спуск
function rscGo(id,force){const o=S.home,r=rscRec(id);if(!r)return;warCamp=0;
  if(o.food<1&&!force&&foodAsk(()=>rscGo(id),()=>rscGo(id,1),()=>warMenu()))return;
  r.st=1; /* начата: оплатить охрану после старта нельзя (3г) */
  startRaid(1);S.oq=null; /* заказы не засчитываются */S.rsc={id:r.id};S.dun=r.dun;
  enterFloor(r.fl,true);save();hud();const B=BIOMES[r.dun]||BIOMES.crypt;loading(Lt`${B.name} · рубеж ${r.fl}`,{k:'down'});
  say(Lt`Цель вылазки: вернуть ${r.it.name}. Иди по стрелке. Здесь нет добычи и перехода на следующий рубеж. Погибнешь или вернёшься без вещи — потеряешь её навсегда.`,Lx('Иди по стрелке за вещью.'))}
// взял вещь — Орден сразу выводит к костру
function rscTake(n){const o=S.obj[n];if(!o||!o.rsc||!rscOn())return;S.obj[n]=null;S.rsc.got=1;save();floatTxt(o.L.it.name,RAR[o.L.it.r||0].c);extract()}
// конец спасательной вылазки (вызывается из extract и defeat, после того как своё из рюкзака легло на склад). got — вещь взята
function rscEnd(got){const o=S.home,id=S.rsc&&S.rsc.id,i=(o.res||[]).findIndex(x=>x.id===id);if(i<0)return null;const r=o.res.splice(i,1)[0];
  return got?rscBack(r):rscLose(r)}
// вещь вернулась (сам или отряд Ордена); запись уже снята. Оружие Ордена Орден забирает: было надето — на его место встаёт своё
function rscBack(r){const o=S.home,h=H_(),ow=r.ow?itFind(r.ow):null,it=r.it;let on=0;if(ow){if(ow.k){h[ow.k]=it;on=1}else o.stash.splice(ow.i,1)}
  if(!on)o.stash.push(it);return{it,ok:1,on,ord:!!ow}}
// вещь потеряна навсегда: оружие Ордена, выданное взамен, остаётся у героя обычным (без метки и замка Ордена)
function rscLose(r){const ow=r.ow?itFind(r.ow):null;if(ow){delete ow.it.oW;delete ow.it.lk}return{it:r.it,ok:0,ow:ow?ow.it:null,g:r.g?1:0}}
/* ждёт одна вещь на героя (владелец 2026-12-21): новая гибель с новой оставленной вещью — прежняя потеряна навсегда.
   Старые сохранения с несколькими ждущими — остаётся последняя */
function rscNorm(){const o=S.home,L=o.res||[];while(L.length>1)rscLose(L.shift())}
// короткая строка на карточке фронта, пока вещь ждёт: до какого рубежа этого фронта она в безопасности (редактура 2026-12-22)
function rscWarn(b){return (S.home.res||[]).length?Lt`До ${Math.max(PELENA_SAFE,bdOf(b))}-го рубежа включительно оставленная вещь в безопасности.`:''}
// общее предупреждение — один раз: на карточке спасательной и в окне перед первой обычной вылазкой
function rscRisk(r){return Lx('При новой гибели на любом фронте, если там останется другая вещь, прежнюю уже не вернуть.')+(r&&r.g?' '+Lx('Плату за охрану этой вещи тоже не вернут.'):'')}
// уходишь наверх без вещи — предупредить
const rscOutTxt=()=>rscOn()&&!S.rsc.got?Lx('<p style="color:#ff9a80">Ты ещё не забрал вещь. Если выйдешь к Воротам фронта сейчас, потеряешь её навсегда.</p>'):'';
// карточки у Распорядителя: по одной на каждую ждущую вещь
function rscCards(){const o=S.home;rscNorm();const L=o.res||[];if(!L.length)return '';
  return L.map(r=>{const it=r.it,c=RAR[it.r||0].c,B=BIOMES[r.dun]||BIOMES.crypt,dz=floorDanger(r.fl);
    return `<div class="rscC" style="--c:${c}"><div class="rscT"><canvas class="ic" width="80" height="80" data-rsi="${r.id}" style="border-color:${c}"></canvas><div><h3>${Lx('Спасательная вылазка')}</h3><b style="color:${c}">${esc(it.name)}</b><small>${Lt`${B.name} · ${r.fl}-й рубеж`}</small>`
      +(dz?`<small>${Lx('Опасность:')} <b style="color:${dz.lv[1]}">${dz.q0>=TRIV?Lx('ничтожно'):dz.q>=3?Lx('легко'):dz.q>=DQ_HARD?Lx('по силам'):dz.q>=DQ_DEAD?Lx('опасно'):Lx('смертельно')}</b></small>`:'')+`</div></div>`
      +`<p>${Lx('В этой вылазке нет добычи. Заказы не засчитываются, но за победы ты получаешь опыт. На следующий рубеж пройти нельзя. Погибнешь или уйдёшь без вещи — потеряешь её навсегда.')}</p><p class="rscW">${rscRisk(r)}</p>`
      +(r.g?`<p class="rscG">${I('shield')}${Lx('Вещь под охраной Ордена. Мародёра не будет.')}</p>`:'')
      +rscReady()
      +`<button class="main" data-rsg="${r.id}">${Lx('Идти за вещью')}<small>${I('food')}${Lx('1 паёк')}</small></button>`
      +`<button class="btn2" data-rso="${r.id}">${r.g?Lx('Отряд Ордена'):Lx('Охрана или отряд')}</button></div>`}).join('')}
function rscIcons(B){B.querySelectorAll('canvas[data-rsi]').forEach(cv=>{const r=rscRec(cv.dataset.rsi);if(r)try{itemIcon(cv,r.it)}catch(e){}})}
/* ---------- шаг 3г: Мародёр, охрана Ордена, отряд Ордена (step3-death.md §3–4) ----------
   Мародёр: решено при гибели (r.mar, 40%), игрок не знает. На месте гибели пусто; Мародёр — обычный враг рубежа (не элита) рядом,
   с сиянием цвета вещи; погоня кончилась — возвращается на своё место. Победил — вещь упала, взял — к костру.
   Охрана (r.g): 1 медаль ИЛИ золото = цена вещи у торговца (не меньше 100); только пока спасательная не начата (r.st). Мародёра нет.
   Отряд: 1 медаль И золото ×3 от охраны; вещь сразу на складе. Без медали — нельзя. */
const GUARD_MIN=100,SQUAD_K=3;
function guardGold(it){return Math.max(GUARD_MIN,itemVal(it))}
function squadGold(it){return guardGold(it)*SQUAD_K}
function marPut(n){const f=S.floor,d=bfs(S.t,n),dp=bfs(S.t,S.py*W+S.px),free=q=>!S.t[q]&&!S.obj[q]&&q!==n&&!(q%W===S.px&&((q/W)|0)===S.py);
  let L=[];for(let q=0;q<W*H;q++)if(d[q]>=3&&d[q]<=7&&dp[q]>=6&&free(q))L.push(q);
  if(!L.length)for(let q=0;q<W*H;q++)if(d[q]>=1&&d[q]<=10&&dp[q]>=3&&free(q))L.push(q);
  if(!L.length)return;const q=pick(L),pool=MON.filter(b=>b.from<=f&&(!b.to||f<=b.to)&&b.from<999&&!['bat','mimic','boss'].includes(b.id)),m=mkMon(pick(pool),f);
  m.mar=1;m.coward=false;m.hn=q;m.name=Lx('Мародёр')+' · '+m.name;S.obj[q]={k:'mon',m}}
// дошёл до места гибели, а там пусто
function rscTick(){const R=S.rsc;if(!R||!R.mar||R.mf||R.got)return;const x=R.n%W,y=(R.n/W)|0;if(Math.max(Math.abs(S.px-x),Math.abs(S.py-y))>2)return;
  R.mf=1;save();FX.push({k:'alert',n:R.n,t0:performance.now()});say(Lx('Мародёр забрал твою вещь. Иди по стрелке, чтобы найти его.'))}
// куда указывает стрелка спасательной: к месту гибели, к Мародёру (когда пусто) или к упавшей вещи
function rscTarget(){const R=S.rsc;if(!R||R.got)return null;const r=rscRec(R.id);if(!r)return null;const c=RAR[r.it.r||0].c;
  if(R.mar&&R.mf&&!R.mk)for(let i=0;i<W*H;i++){const o=S.obj[i];if(o&&o.k==='mon'&&o.m.mar)return[i%W,(i/W)|0,c]}
  const o=S.obj[R.n];return(R.mar&&!R.mf)||(o&&o.rsc)?[R.n%W,(R.n/W)|0,c]:null}
// Мародёр повержен: вещь падает на его клетку
function rscMarDrop(n){const R=S.rsc,r=R&&rscRec(R.id);if(!r)return '';S.obj[n]={k:'loot',L:{t:'gear',it:r.it},rsc:1};R.n=n;R.mk=R.mf=1;S.seen[n]=2;save();return ' '+Lx('Подбери свою вещь.')}
// оплатить охрану (до начала спасательной); медаль — следующая из накопленных знаков, если их уже 10
function rscGuard(r,pay){const o=S.home;if(!r||r.st||r.g)return false;const g=guardGold(r.it);
  if(pay==='med'){if(!(o.med>0))return false;o.med--;znAdd(0)}else{if(o.gold<g)return false;o.gold-=g}
  r.g=1;r.gp=pay==='med'?{med:1}:{gold:g};save();return true}
// отряд Ордена: вещь сразу на складе (или в руках вместо оружия Ордена)
function rscSquad(r){const o=S.home,g=squadGold(r.it),i=(o.res||[]).indexOf(r);if(i<0||!(o.med>0)||o.gold<g)return null;
  o.med--;o.gold-=g;znAdd(0);o.res.splice(i,1);const x=rscBack(r);dLog('medu',{I:r.it.name});save();return x}
function guardDone(d,go,back){const ki=itKind(d.left),war=!!d.war;hud&&hud();
  dialog(Lx('Охрана нанята'),`<p>${war?Lx('Бойцы Ордена охраняют твою вещь от Мародёра. За ней отправишься сам. Понадобится 1 паёк.'):Lx('Бойцы Ордена охраняют твою вещь от Мародёра. За ней отправишься сам: выбери спасательную вылазку у Распорядителя. Понадобится 1 паёк.')}</p>`,
    war?[[Lx('Идти за вещью · 1 паёк'),()=>{const r=(S.home.res||[]).find(x=>x.it===d.left);if(r)rscGo(r.id)}],[Lx('Позже'),back]]:[[Lx('В лагерь'),go]])}
function squadDone(x,go){if(!x)return go();const N=itKindN(x.it);
  dialog(Lx('Отряд Ордена вернул твою вещь!'),`<div class="ddb ok">`+rItem(x.it,'',0,x.on?Lt`${N} снова в твоих руках.`:Lt`${N} ждёт тебя на складе.`)+(x.ord?`<p>${Lx('Выданное оружие возвращено Ордену.')}</p>`:'')+`</div>`,[[Lx('В лагерь'),go]]);
  const B=$('#dB');B.querySelectorAll('canvas[data-lf]').forEach(c=>{try{itemIcon(c,x.it)}catch(e){}})}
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
/* ---------- общие блоки итоговых экранов (владелец 2026-12-22): поражение и гибель — одни формулировки и одна структура ---------- */
// «Потеряно навсегда»: всё из сумки и найденное (даже надетое); при гибели — и зелья, стрелы, отмычки. top — строка сверху (вещь спасательной вылазки)
function sumLost(d,top){const ch=[];if(d.gold)ch.push(I('coin')+Lt`${d.gold} золота`);const nI=d.items.length;if(nI)ch.push(Lt`вещи из вылазки ×${nI}`);if(d.food)ch.push(Lt`пайки ×${d.food}`);
  MATK.forEach(k=>{if(d.mat&&d.mat[k])ch.push(`${MATN[k][0].toLowerCase()} ×${d.mat[k]}`)});if(d.heads)ch.push(Lx('трофейные головы ×')+d.heads);
  if(d.dead){const g=d.gc||{};if(g.pot)ch.push(Lt`зелья ×${g.pot}`);if(g.arrows)ch.push(Lt`стрелы ×${g.arrows}`);if(g.picks)ch.push(Lt`отмычки ×${g.picks}`)}
  const pv=d.prev?`<p>${Lt`Ты оставил на рубеже другую вещь, поэтому прежнюю уже не вернуть: <b>${esc(d.prev.it.name)}</b>.`}${d.prev.g?' '+Lx('Плату за охрану прежней вещи не вернут.'):''}</p>`+(d.prev.ow?`<p>${Lt`Орден оставляет тебе выданное оружие: <b>${esc(d.prev.ow.name)}</b>. Теперь его можно продать, разобрать или улучшить.`}</p>`:''):'';
  if(!(top||ch.length||d.ordLost||pv))return '';
  return `<div class="ddb lost"><h5>${I('skull')}${Lx('Потеряно навсегда')}</h5>`+(top||'')+(ch.length?`<div class="chipl">${ch.map(t=>`<span>${t}</span>`).join('')}</div>`:'')+pv+(d.ordLost?`<p>${Lx('Прогресс заказов за эту вылазку не засчитан.')}</p>`:'')+`</div>`}
function sumCrk(d){if(!d.crk.length)return '';const n=d.crk.length,ex=d.crk.find(it=>it.arm||it.hp||it.atk),f=x=>Math.round(x*CRACK_K);
  let h=`<div class="ddb crk"><h5>${I('burst')}${Lx('Надломлено')} · ${n} ${plural(n,Lx('вещь'),Lx('вещи'),Lx('вещей'))}</h5><div class="chipl">${d.crk.map((it,i)=>`<span style="color:${RAR[it.r||0].c}"><canvas width="48" height="48" data-ci="${i}"></canvas>${esc(it.name)}</span>`).join('')}</div>`
    +`<p>${Lx('Характеристики вещей снижены на 30% до починки.')}</p>`;
  if(ex){const R=[];if(ex.atk)R.push([Lx('Урон'),`+${ex.atk} → +${f(ex.atk)}`]);if(ex.arm)R.push([Lx('Броня'),`${ex.arm} → ${f(ex.arm)}`]);if(ex.hp)R.push([Lx('Здоровье'),`+${ex.hp} → +${f(ex.hp)}`]);
    h+=`<details class="ddx"><summary>${Lx('Пример')}</summary><div class="cmpx"><div>${esc(ex.name)} · ${Lx('было → стало')}</div>${R.slice(0,2).map(([a,b])=>`<div>${a}<i>${b}</i></div>`).join('')}</div></details>`}
  return h+`</div>`}
// «Сохранилось» + «Следующая вылазка». При поражении зелья, стрелы и отмычки остаются — отдельной строкой
function sumKeep(d){const dun=d.dun,pel=Math.max(PELENA_SAFE,d.hold||0),g=d.gc||{},cs=[];
  if(!d.dead){if(g.pot)cs.push(Lt`зелья ×${g.pot}`);if(g.arrows)cs.push(Lt`стрелы ×${g.arrows}`);if(g.picks)cs.push(Lt`отмычки ×${g.picks}`)}
  return `<div class="ddb keep"><h5>${I('shield')}${Lx('Сохранилось')}</h5><ul class="keepl"><li>${Lt`Уровень ${d.lvl} и все навыки`}${d.xp?` · ${Lt`+${d.xp} опыта`}`:''}</li><li>${Lx('Всё, что было в лагере')}</li>`
    +(cs.length?`<li>${ucf(cs.join(', '))}</li>`:'')
    +(dun?`<li>${d.hold?Lt`Закреплённый рубеж — ${d.hold}-й`:Lx('Закреплённый рубеж — пока нет')}</li><li>${Lt`Рекорд глубины — ${d.rec}-й`}</li>`:'')+`</ul>`
    +(dun?`<div class="dnx"><h6>${Lx('Следующая вылазка')}</h6><p><span>${Lx('Доступный старт')}</span><b>${Lt`${startOf(dun)}-й рубеж`}</b></p><p><span>${Lx('Защита Пелены')}</span><b class="ok">${Lt`рубежи 1–${pel}`}</b></p>`
    +`<details class="ddx"><summary>${Lx('Что даёт защита Пелены?')}</summary><p>${Lx('Если здоровье закончится в пределах защиты, это поражение: надетые вещи из лагеря останутся у тебя, но их придётся починить. Сумка и вся добыча пропадут — даже вещи, которые ты успел надеть. Зелья, стрелы и отмычки сохранятся.')}</p></details></div>`:'')+`</div>`}
function deathSum(d,go){const L=d.left,dun=d.dun;
  const sub=L?(d.crk.length?Lx('На этом рубеже Пелена уже не действует. Одна из твоих надетых вещей осталась там, остальные надломлены.'):Lx('На этом рубеже Пелена уже не действует. Твоя вещь осталась там.')):Lx('На этом рубеже Пелена уже не действует. Нет вещей, которые можно вернуть.');
  let h=`<canvas class="retcv sm" data-ok="0"></canvas><p class="dsub">${sub}</p>`;
  if(L)h+=`<div class="ddb ret"><h5>${I('chest')}${Lx('Можно вернуть')}</h5>`+rItem(L,dun,d.fl,Lx('Одна попытка забрать вещь самому.'))
    +(d.ordW?`<p>${Lt`Взамен Орден выдал оружие того же вида: <b>${esc(d.ordW.name)}</b>. Его нельзя продать, разобрать или улучшить.`}</p>`:'')+`</div>`;
  h+=sumLost(d)+sumCrk(d)+sumKeep(d);
  if(d.tip)h+=`<div class="sumtip">${d.tip}</div>`;
  if(L)h+=`<button class="btn2" data-dd="camp">${Lx('В лагерь')}</button><p class="after">${Lx('Вернуть вещь можно позже у Распорядителя.')}</p>`;
  dialog(d.fl?Lt`Ты погиб на ${d.fl}-м рубеже`:Lx('Гибель'),h,L?[[Lx('Выбрать способ возврата'),()=>retScr(d,go)]]:[[Lx('В лагерь'),go]]);
  const B=$('#dB');dIcons(B,d);B.onclick=e=>{const t=e.target.closest('[data-dd]');if(t&&t.dataset.dd==='camp'){$('#dlg').hidden=true;go()}}}
// поражение — тот же экран, что гибель, без «Можно вернуть»; пал в спасательной вылазке — её вещь первой строкой в «Потеряно навсегда»
function defSum(d,go){const r=d.rsc&&!d.rsc.ok?d.rsc:null;
  const sub=r?Lx('Ты пал в спасательной вылазке. Орден вернул тебя в лагерь.'):d.crk.length?Lx('Пелена защищает этот рубеж и вернула тебя в лагерь. Надетые вещи из лагеря надломлены.'):Lx('Пелена защищает этот рубеж и вернула тебя в лагерь.');
  let h=`<canvas class="retcv sm" data-ok="0"></canvas><p class="dsub">${sub}</p>`+(d.rsc&&d.rsc.ok?rscSum(d):'');
  const top=r?rItem(r.it,'',0,Lx('Спасательная вылазка не удалась.'))+(r.ow?`<p>${Lt`Орден оставляет тебе выданное оружие: <b>${esc(r.ow.name)}</b>. Теперь его можно продать, разобрать или улучшить.`}</p>`:''):'';
  h+=sumLost(d,top)+sumCrk(d)+sumKeep(d);
  if(d.tip)h+=`<div class="sumtip">${d.tip}</div>`;
  dialog(d.fl?Lt`Поражение на ${d.fl}-м рубеже`:Lx('Поражение'),h,[[Lx('В лагерь'),go]]);
  const B=$('#dB');dIcons(B,d)}
// экран 2 «Возврат вещи» (макет m7_return): самостоятельно · охрана Ордена · отряд Ордена. Открывается с экрана гибели и с карточки у Распорядителя.
// st: {sel:'self'|'guard'|'squad', pay:'med'|'gold'}; back — «Назад», go — «Вернусь сам» (с экрана гибели — в лагерь, у Распорядителя — в вылазку)
function retScr(d,go,back,st){const L=d.left,ki=itKind(L),o=S.home,r=(o.res||[]).find(x=>x.it===L||x.it.id===L.id);if(!r)return go();
  back=back||(()=>deathSum(d,go));const war=!!d.war,med=(o.med||0)>0,gg=guardGold(L),sg=squadGold(L),gOk=o.gold>=gg,qOk=med&&o.gold>=sg;
  st=st||{sel:'self',pay:gOk?'gold':'med'};if(st.pay==='gold'&&!gOk&&med)st.pay='med';if(st.pay==='med'&&!med&&gOk)st.pay='gold';
  const canG=!r.st&&(med||gOk);if(st.sel==='guard'&&!canG||st.sel==='squad'&&!qOk)st.sel='self';
  const rk=Lx('Погибнешь или уйдёшь без вещи — потеряешь её навсегда.');
  let h=`<div style="margin-bottom:10px">${rItem(L,d.dun,d.fl)}</div>`
    +`<div class="ddo${st.sel==='self'?' on':''}" data-ro="self" role="button"><canvas class="pic" width="16" height="16" data-pic="hero"></canvas><span class="tx"><b>${Lx('Забрать самому')}</b><span class="pr">${I('food')}${Lx('1 паёк')}</span>`
    +`<small>${Lx('Отправишься на рубеж гибели за своей вещью.')}</small><small class="rk">${r.g?rk:Lx('Мародёр мог забрать вещь. Если это случилось, придётся его победить.')+' '+rk}</small></span></div>`;
  if(r.g)h+=`<div class="ddo paid"><canvas class="pic" width="16" height="16" data-pic="guard"></canvas><span class="tx"><b>${Lx('Охрана Ордена')} ✓</b><small>${Lx('Оплачено. Бойцы охраняют вещь от Мародёра, но за ней идёшь ты сам. Вылазка стоит 1 паёк.')}</small></span></div>`;
  else h+=`<div class="ddo${st.sel==='guard'?' on':''}${canG?'':' off'}" data-ro="guard" role="button"><canvas class="pic" width="16" height="16" data-pic="guard"></canvas><span class="tx"><b>${Lx('Охрана Ордена')}</b>`
    +`<span class="pchl"><span class="pch${st.pay==='med'?' on':''}${med?'':' off'}" data-pay="med">${I('crown')}${Lx('1 медаль')}</span><span class="por">${Lx('или')}</span><span class="pch${st.pay==='gold'?' on':''}${gOk?'':' off'}" data-pay="gold">${I('coin')}${Lt`${gg} золота`}</span></span>`
    +`<small>${Lx('Бойцы охраняют вещь от Мародёра, но за ней идёшь ты сам. Вылазка стоит 1 паёк.')}</small><small class="rk">${rk}</small>`
    +`<small class="rk">${Lx('Если после оплаты погибнешь в обычной вылазке и оставишь другую вещь, прежнюю уже не вернуть. Плату за охрану не вернут.')}</small>`
    +(r.st?`<small class="rk">${Lx('Вылазка уже началась. Нанять охрану нельзя.')}</small>`:!canG?`<small class="rk">${Lt`Для охраны нужна 1 медаль или ${gg} золота.`}</small>`:'')+`</span></div>`;
  h+=`<div class="ddo${st.sel==='squad'?' on':''}${qOk?'':' off'}" data-ro="squad" role="button"><canvas class="pic" width="16" height="16" data-pic="squad"></canvas><span class="tx"><b>${Lx('Отряд Ордена')}</b><span class="pr">${I('crown')}${Lt`1 медаль и ${sg} золота`}</span>`
    +`<small>${Lx('Бойцы сразу вернут вещь в лагерь. Тебе не придётся идти на фронт.')}</small>`
    +(!med?`<small class="rk">${Lx('Не хватает медали Ордена.')}</small>`:'')+(o.gold<sg?`<small class="rk">${Lt`Для вызова отряда нужно ${sg} золота.`}</small>`:'')+`</span></div>`;
  h+=(!war&&st.sel==='self'?`<p class="after">${Lx('За вещью отправишься позже у Распорядителя.')}</p>`:'')+`<button class="btn2" data-dd="back">${Lx('Назад')}</button>`;
  const payTxt=st.pay==='med'?Lx('1 медаль'):Lt`${gg} золота`;
  const btn=st.sel==='guard'?[Lt`Оплатить охрану · ${payTxt}`,()=>{rscGuard(r,st.pay);guardDone(d,go,back)}]
    :st.sel==='squad'?[Lt`Вызвать отряд · 1 медаль и ${sg} золота`,()=>squadDone(rscSquad(r),go)]
    :[war?Lx('Идти за вещью · 1 паёк'):Lx('В лагерь'),war?()=>rscGo(r.id):go];
  const sc=dlgScroll();dialog(Lx('Как вернуть вещь?'),h,[btn]);dlgScroll(sc);
  const B=$('#dB');dIcons(B,d);B.querySelectorAll('canvas[data-pic]').forEach(retPic);
  B.onclick=e=>{const t=e.target.closest('[data-dd],[data-pay],[data-ro]');if(!t)return;
    if(t.dataset.dd==='back')return back();
    if(t.dataset.pay){if(t.classList.contains('off'))return;st.pay=t.dataset.pay;st.sel='guard';return retScr(d,go,back,st)}
    if(t.dataset.ro&&!t.classList.contains('off')){st.sel=t.dataset.ro;retScr(d,go,back,st)}}}
// прокрутка окна сохраняется при перерисовке (выбор способа внизу экрана не должен бросать наверх)
function dlgScroll(v){const c=$('#dlg .card');if(v===undefined)return c?c.scrollTop:0;if(c)c.scrollTop=v}
// «потерян / потеряна / потеряно» по роду вещи (булава, обувь — ж.р.; оружие без вида — ср.р.)
const lostW=it=>!it?Lx('потеряна'):(it.type==='w'&&(it.v||0)===2)||it.type==='b'?Lx('потеряна'):it.type==='w'&&(it.v||0)>5?Lx('потеряно'):Lx('потерян');
function dIcons(B,d){B.querySelectorAll('canvas[data-lf]').forEach(c=>{try{itemIcon(c,d.left||(d.rsc&&d.rsc.it))}catch(e){}});B.querySelectorAll('canvas[data-ci]').forEach(c=>{try{itemIcon(c,d.crk[+c.dataset.ci])}catch(e){}})}
// итог спасательной вылазки — блок в «Ты вернулся» / «Поражение»
function rscSum(d){const r=d.rsc;if(!r)return '';
  if(r.ok){const N=itKindN(r.it);return `<div class="ddb ok"><h5>${I('chest')}${Lx('Возвращено')}</h5>`+rItem(r.it,'',0,r.on?Lt`${N} снова в твоих руках.`:Lt`${N} ждёт тебя на складе.`)+(r.ord?`<p>${Lx('Выданное оружие возвращено Ордену.')}</p>`:'')+`</div>`}
  return `<div class="ddb lost"><h5>${I('skull')}${Lx('Потеряно навсегда')}</h5>`+rItem(r.it,'',0,Lx('Спасательная вылазка не удалась.'))
    +(r.ow?`<p>${Lt`Орден оставляет тебе выданное оружие: <b>${esc(r.ow.name)}</b>. Теперь его можно продать, разобрать или улучшить.`}</p>`:'')+`</div>`}
