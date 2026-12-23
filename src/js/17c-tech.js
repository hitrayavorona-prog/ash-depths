/* ---------- приёмы владения (бой на карте) ---------- */
// Приёмы открываются уровнем владения оружием в руках (5, 15, 25) и щита. Кнопки — рядом с «Ударом».
// hit: приём — это взмах оружием (нужна готовность оружия, считается за удар). Остальные — действия щитом или стойки.
const TECH=[
  {id:'lunge',w:'sword',lv:5,cd:6,hit:1,ic:'sword',n:Lx('Выпад'),d:Lx('рывок к врагу (достаёт через клетку) и укол ×1,8 — враг отлетает назад (голем и Страж устоят)')},
  {id:'parry',w:'sword',lv:15,cd:10,ic:'shield',n:Lx('Отбив'),d:Lx('1 с отбиваешь удар врага и бьёшь в ответ ×2. Кнопка вспыхивает, когда враг замахнулся — жми!'),hot:()=>anyWindup()},
  {id:'whirl',w:'sword',lv:25,cd:12,hit:1,ic:'burst',n:Lx('Вихрь'),d:Lx('герой крутится с клинком: удар ×1,2 по всем врагам рядом, они отлетают (кроме голема и Стража)')},
  {id:'rend',w:'axe',lv:5,cd:8,hit:1,ic:'drop',n:Lx('Рваная рана'),s:Lx('Рана'),d:Lx('удар и кровотечение на 3 с; 6 с враг бьёт на 25% слабее')},
  {id:'sunder',w:'axe',lv:15,cd:14,hit:1,ic:'burst',n:Lx('Раскол брони'),s:Lx('Раскол'),d:Lx('удар; 6 с броня врага вдвое слабее')},
  {id:'exec',w:'axe',lv:25,cd:10,hit:1,ic:'sword',n:Lx('Казнь'),d:Lx('урон ×3, если у врага меньше трети здоровья. Кнопка вспыхивает, а над врагом череп — когда можно добить'),hot:()=>{const n=tkPeek();return n>=0&&execLow(S.obj[n].m)}},
  {id:'stun',w:'mace',lv:5,cd:10,hit:1,ic:'burst',n:Lx('Оглушение'),d:Lx('удар; враг пропускает полтора своих удара (2–4,5 с), крепкие — меньше')},
  {id:'crush',w:'mace',lv:15,cd:9,hit:1,ic:'sword',n:Lx('Сокрушение'),d:Lx('урон ×2 сквозь броню')},
  {id:'quake',w:'mace',lv:25,cd:16,hit:1,ic:'burst',n:Lx('Землетрясение'),d:Lx('удар по всем рядом, каждый пропускает свой удар')},
  {id:'heavy',w:'th',lv:5,cd:10,hit:1,ic:'sword',n:Lx('Мощный удар'),s:Lx('Мощный'),d:Lx('только двуручным мечом, топором или булавой: удар ×1,5 и отброс на клетку; кого не сдвинуть (Страж, голем) — сбит замах')},
  {id:'leap',w:'bow',lv:5,cd:8,hit:1,ic:'bow',n:Lx('Отскок'),d:Lx('выстрел в упор сбивает врага с ног на 1 с (крепких — короче), а ты отпрыгиваешь на 2 клетки назад; враги вплотную к тебе тоже сбиты с ног')},
  {id:'pierce',w:'bow',lv:15,cd:10,hit:1,far:1,ic:'bow',n:Lx('Пронзающая стрела'),s:Lx('Пронзить'),d:Lx('стрела летит по прямой и ранит всех врагов на линии')},
  {id:'pin',w:'bow',lv:25,cd:14,hit:1,far:1,ic:'bow',n:Lx('Пригвоздить'),d:Lx('стрела пригвождает врага к полу: 3 с он не может сойти с места')},
  {id:'frost',w:'staff',lv:5,cd:10,hit:1,far:1,chg:1,ic:'staff',n:Lx('Стужа'),d:Lx('враг 4 с ходит и бьёт вдвое медленнее (крепкие — меньше); враги вплотную к тебе — тоже')},
  {id:'fireball',w:'staff',lv:15,cd:12,hit:1,far:1,chg:2,ic:'staff',n:Lx('Огненный шар'),s:Lx('Шар'),d:Lx('взрыв: цель и все враги вплотную к ней; задетые горят 2\u00a0сек.')},
  {id:'surge',w:'staff',lv:25,cd:20,hit:1,far:1,chg:'all',ic:'staff',n:Lx('Выплеск'),d:Lx('тратит все заряды: урон ×0,8 за каждый (нужно минимум 2)')},
  {id:'shstep',w:'dagger',lv:5,cd:6,hot:()=>shHot(),ic:'dagger',n:Lx('Теневой шаг'),s:Lx('Шаг'),d:Lx('появляешься за спиной врага (до 3 клеток); следующий удар — «врасплох» и ставит печать. Шагни во время замаха — удар пройдёт мимо')},
  {id:'hide',w:'dagger',lv:15,cd:20,ic:'dagger',n:Lx('Скрыться'),d:Lx('3 с тебя не видят: враги теряют след; первый удар из тени — «врасплох». Стража не обмануть')},
  {id:'gut',w:'dagger',lv:25,cd:12,hit:1,hot:()=>{const n=tkPeek();return n>=0&&helpless(S.obj[n].m)},ic:'dagger',n:Lx('Потрошение'),d:Lx('4 быстрых удара по ×0,7; по беззащитному (оглушён, замедлен, пригвождён, не видит тебя) — по ×1')},
  {id:'guard',w:'shield',lv:5,cd:15,ic:'shield',n:Lx('Оборона'),d:Lx('3 с урон по тебе −70%')},
  {id:'bash',w:'shield',lv:15,cd:10,ic:'shield',n:Lx('Толчок'),d:Lx('отбрасывает врага на клетку и сбивает замах (Стража не сдвинуть — только замах)')},
  {id:'wall',w:'shield',lv:25,cd:25,ic:'shield',n:Lx('Стена'),d:Lx('2 с полный блок')}];
/* Превращения приёмов (пункт 8, шаг 5б; срез — меч и лук): на вехах владения 10/20/30 приём можно один раз превратить — выбор из 3 вариантов с ролями
   (толпа / сильный враг / выживание). Выбор — в лагере (Арсенал → Приёмы), смена — там же за золото. Числа черновые, их подбирает бот. h.tv[id] = 0|1|2 */
const TVR=[[Lx('толпа'),'#ffb45a'],[Lx('сильный враг'),'#ff7a6a'],[Lx('выживание'),'#8ec8ff']];
const TV={
  lunge:{lv:10,v:[[Lx('Сквозной выпад'),Lx('задевает и врага за целью (×0,8)')],[Lx('Укол'),Lx('урон ×2,6 вместо ×1,8, без отброса')],[Lx('Выпад с отходом'),Lx('после удара шаг назад и 1,5 с уклонение +30%')]]},
  parry:{lv:20,v:[[Lx('Круговой отбив'),Lx('ответный удар — по всем врагам вплотную (×1,2)')],[Lx('Тяжёлый ответ'),Lx('ответный удар ×3 вместо ×2')],[Lx('Глухая защита'),Lx('окно отбива 1,6 с; удачный отбив лечит 8% здоровья')]]},
  whirl:{lv:30,v:[[Lx('Широкий вихрь'),Lx('бьёт всех в 2 клетках, а не только рядом')],[Lx('Разящий оборот'),Lx('один удар ×2,4 по цели, без задетых')],[Lx('Вихрь-заслон'),Lx('после вихря 2 с урон по тебе −40%')]]},
  leap:{lv:10,v:[[Lx('Сбивающий отскок'),Lx('сбиты с ног все враги в 2 клетках, а не только вплотную')],[Lx('Прицельный отскок'),Lx('следующий удар или выстрел за 5 с — ×2')],[Lx('Дальний отскок'),Lx('отпрыгиваешь на 3 клетки вместо 2')]]},
  pierce:{lv:20,v:[[Lx('Веер'),Lx('две стрелы веером — вторая линия рядом')],[Lx('Бронебойная'),Lx('по первой цели ×2 вместо ×1,2; линия до 3 клеток за целью')],[Lx('Сковывающая'),Lx('все задетые замедлены на 2 с')]]},
  pin:{lv:30,v:[[Lx('Двойной гвоздь'),Lx('пригвождает цель и ближайшего к ней врага')],[Lx('Мишень'),Lx('пригвождённый получает +30% урона')],[Lx('Крепкий гвоздь'),Lx('держит 4,5 с вместо 3')]]},
  /* 5в: топор, булава, посох, кинжал, щит (бумага docs/plans/talents.md). Лечение и «снова готов» за убийство — только не за серых врагов; «снова готов» — не чаще раза в 5 с;
     «следующий удар ×N» не складываются — берётся больший (nxSet). У «Стены» два варианта: null — роли нет */
  rend:{lv:10,v:[[Lx('Двойная рана'),Lx('задевает и второго врага рядом — он тоже кровоточит')],[Lx('Глубокая рана'),Lx('кровотечение ×1,6')],[Lx('Изнуряющая рана'),Lx('после Раны враг бьёт на 35% слабее, а не на 25%')]]},
  sunder:{lv:20,v:[[Lx('Раскол строя'),Lx('броня треснула и у врагов вплотную к цели')],[Lx('Глубокий раскол'),Lx('броня цели −75% вместо −50%, 9 с')],[Lx('Трофейная броня'),Lx('половина сбитой брони 6 с прибавляется тебе')]]},
  exec:{lv:30,v:[[Lx('Цепная казнь'),Lx('убил Казнью — приём снова готов (не чаще раза в 5 с; серые не в счёт)')],[Lx('Палач'),Lx('добивает с 40% здоровья, урон ×3,5')],[Lx('Кровавая казнь'),Lx('убийство Казнью лечит 15% здоровья (серые не в счёт)')]]},
  stun:{lv:10,v:[[Lx('Звон'),Lx('соседи цели тоже оглушены, вдвое короче')],[Lx('Тяжёлый звон'),Lx('оглушение на 1 с дольше (Стражу — на 0,5 с)')],[Lx('Передышка'),Lx('пока цель оглушена, лечишься на 2% в секунду (серые не в счёт)')]]},
  crush:{lv:20,v:[[Lx('Ударная волна'),Lx('волна ×0,6 сквозь броню бьёт врага за целью')],[Lx('Пролом'),Lx('урон ×2,6 вместо ×2')],[Lx('Сбивающий удар'),Lx('сбивает замах и отбрасывает цель')]]},
  quake:{lv:30,v:[[Lx('Широкий разлом'),Lx('бьёт всех в 2 клетках, а не только рядом')],[Lx('Удар в упор'),Lx('по цели ×2, соседей не задевает')],[Lx('Трещины'),Lx('задетые 3 с замедлены')]]},
  frost:{lv:10,v:[[Lx('Ледяная волна'),Lx('волна идёт дальше по линии на 3 клетки: ранит ×0,6 и замедляет')],[Lx('Ледяное копьё'),Lx('урон по цели ×1,8')],[Lx('Вечная стужа'),Lx('замедление на 60% дольше')]]},
  fireball:{lv:20,v:[[Lx('Большой взрыв'),Lx('взрыв задевает всех в 2 клетках от цели')],[Lx('Сгусток пламени'),Lx('по цели ×1,8, по соседям ×0,5')],[Lx('Взрывная волна'),Lx('взрыв отбрасывает врагов от цели')]]},
  surge:{lv:30,v:[[Lx('Россыпь'),Lx('заряды разлетаются по разным врагам в 3 клетках, по одному в каждого; лишние — в цель')],[Lx('Полный выплеск'),Lx('урон ×1 за заряд вместо ×0,8')],[Lx('Бережливый выплеск'),Lx('один заряд возвращается; 1 с урон по тебе −50%')]]},
  shstep:{lv:10,v:[[Lx('Сквозь строй'),Lx('шаг сквозь врагов: задевает всех на пути (×0,6)')],[Lx('Удар в спину'),Lx('враг 2 с беззащитен — даже Страж')],[Lx('Двойной шаг'),Lx('второй шаг можно сделать сразу, в течение 4 с')]]},
  hide:{lv:20,v:[[Lx('Ослепляющий дым'),Lx('выходя из тени, ослепляешь врагов вплотную на 1,5 с')],[Lx('Удар из тени'),Lx('первый удар из тени ×2 сверх «врасплох»')],[Lx('Отдышаться'),Lx('выход из тени лечит 10% здоровья')]]},
  gut:{lv:30,v:[[Lx('Веер ударов'),Lx('последние 2 удара — по соседнему врагу')],[Lx('Разделка'),Lx('по беззащитному 6 ударов вместо 4')],[Lx('Пиявка'),Lx('каждый удар лечит 2% здоровья (серые не в счёт)')]]},
  guard:{lv:10,v:[[Lx('Шипы'),Lx('каждый, кто бьёт, получает 20% своего удара')],[Lx('Терпение'),Lx('каждый принятый удар — +15% к следующему твоему (до +60%)')],[Lx('Долгая оборона'),Lx('4,5 с вместо 3')]]},
  bash:{lv:20,v:[[Lx('Таран'),Lx('толкает всех врагов вплотную')],[Lx('О стену'),Lx('врезался в стену — оглушён на 1 с')],[Lx('Мощный толчок'),Lx('отбрасывает на 3 клетки')]]},
  wall:{lv:30,v:[null,[Lx('Стена и меч'),Lx('после Стены следующий удар ×2')],[Lx('Крепость'),Lx('3 с вместо 2')]]}};
const TVCOST=[0,200,400,600]; // смена превращения: 200/400/600 золота за вехи 10/20/30
const TH_MEL=['sword','axe','mace'],thMel=()=>{const w=H_().weapon;return !!(w&&w.th)&&TH_MEL.includes(wKind())}; // «Мощный удар» — 4-й приём двуручного ближнего боя
const tOf=(t,k)=>t.w===k||(t.w==='th'&&TH_MEL.includes(k)); // приём относится к виду оружия k
const tvLv=t=>mLvl(t.w==='shield'?'shield':t.w==='th'?wKind():t.w);
function tv(id){const T=TV[id],h=H_();if(!T||!h.tv||h.tv[id]==null)return -1;const t=TECH.find(x=>x.id===id);return tvLv(t)>=T.lv?h.tv[id]:-1}
const tvReady=t=>!!TV[t.id]&&tvLv(t)>=TV[t.id].lv&&techOpen(t);
function tvNew(){const h=H_();return techPool().filter(t=>tvReady(t)&&!(h.tv&&h.tv[t.id]!=null))}
function tvSet(id,i){const h=H_(),T=TV[id];if(!T||i<0||i>2||!T.v[i])return false;const had=h.tv&&h.tv[id]!=null;if(had&&h.tv[id]===i)return false;
  const c=had?TVCOST[T.lv/10]:0;if(c&&S.home.gold<c)return false;if(c)S.home.gold-=c;(h.tv||(h.tv={}))[id]=i;save();return true}
const tkAlert=()=>techNew().length+tvNew().length;
var tkDodgeT=0,tkDrT=0,tkNxT=0,tkNxK=2; // tkNxK — множитель «следующего удара»
// «следующий удар ×N» (Прицельный отскок, Стена и меч, Удар из тени, Терпение): не складываются — берётся больший
function nxSet(k,ms){const now=performance.now();if(now<tkNxT&&tkNxK>k){tkNxT=Math.max(tkNxT,now+ms);return}tkNxK=k;tkNxT=now+ms}
// враг не серой метки: только за таких лечение и «снова готов» (на слабых не нафармить)
const notGrey=m=>!!m&&(m.boss||danger(m,true).q0<TRIV);
// 5в: время и значения вариантов (урон по герою, броня, лечение)
var tkBkU=0,tkSgT=0,tkArmT=0,tkArmV=0,tkExR=0,tkStH=null,tkGdN=0,tkS2=0,tkHideV=-1;
function tkInK(m){const now=performance.now();let k=1;if(m&&m.wkT&&now<m.wkT)k*=tv('rend')===2?.65:.75;if(now<tkSgT)k*=.5;return k}
function heal(p,o){const h=H_(),v=Math.max(1,Math.round(maxHp()*p));if(h.hp>=maxHp())return 0;h.hp=Math.min(maxHp(),h.hp+v);FX.push({k:'htxt',dx:0,t:'+'+v,col:'#7ee07a',t0:performance.now()+60});return v} // «Выпад с отходом» — уворот; «Вихрь-заслон» — меньше урона; «Прицельный отскок» — следующий удар ×2
// строка о росте владения: новый уровень, открытый приём, постоянный бонус
function mxUpTxt(k,l0,l1){const d=MAST.find(x=>x[0]===k);let t=Lt` Владение «${d[1]}»: уровень ${l1}!`;
  for(const q of TECH)if(tOf(q,k)&&q.lv>l0&&q.lv<=l1)t+=Lt` Открыт приём «${q.n}»: ${q.d}.`;
  for(const p of [10,20,30])if(p>l0&&p<=l1)t+=Lt` Бонус владения: ${d[2]} сильнее.`;
  for(const q of TECH)if(q.w===k&&TV[q.id]&&TV[q.id].lv>l0&&TV[q.id].lv<=l1)t+=Lt` Приём «${q.n}» можно превратить — выбери в лагере: Арсенал → Приёмы.`;return t}
// пассивки владения в бою на карте: топор — кровотечение, булава — оглушение
function mxPassive(o,s){if(s.miss||o.m.hp<=0)return;const wk=wKind(),now=performance.now();
  if(wk==='axe'&&!o.m.bl&&Math.random()<mRank('axe')*.08){o.m.bl={left:3,d:Math.max(2,Math.round(power()*.3)),next:now+1000};FX.push({k:'mtxt',o,t:bldOf(o.m).w,col:bldOf(o.m).c[1],t0:now+120,up:.35})}
  if(wk==='mace'&&!(o.m.stunT>now)&&Math.random()<mRank('mace')*.06){const c=mfCell(o);if(c>=0)stunHit(c,o,1,!!(o.m.drT>now))}}
var tkGuard=0,tkParry=0,tkWall=0,tkParryLen=1000;
// кинжалы: tkAmbT — до этого времени следующий удар кинжалом «врасплох» (после «Теневого шага»); tkHide — герой скрыт в тени
var tkAmbT=0,tkHide=0;
// связи приёмов (5в): какое состояние приём создаёт и по какому бьёт сильнее — видно в Арсенале до боя. Варианты превращений дополняют (TKSV).
const TKS={rend:{mk:['bl']},sunder:{mk:['sund']},stun:{mk:['stun']},quake:{mk:['stun']},leap:{mk:['stun']},pin:{mk:['pin']},frost:{mk:['slow']},shstep:{mk:['blind']},hide:{mk:['blind']},gut:{by:['help']}};
const TKSV={pierce:{2:{mk:['slow']}},pin:{1:{by:['pin']}},quake:{2:{mk:['slow']}},frost:{0:{mk:['slow']}},shstep:{1:{mk:['help']}},hide:{0:{mk:['blind']}},bash:{1:{mk:['stun']}}};
function tkLinks(id,v){const b=TKS[id]||{},x=(v!=null&&TKSV[id]&&TKSV[id][v])||{},u=a=>[...new Set(a)];return{mk:u([...(b.mk||[]),...(x.mk||[])]),by:u([...(b.by||[]),...(x.by||[])])}}
const heroHidden=()=>performance.now()<tkHide;
// «Казнь» добивает с трети здоровья, «Палач» — с 40%
function execLow(m){return m.hp<m.max*(tv('exec')===1?.4:1/3)}
// «Теневой шаг»: цель — враг в 3 клетках на виду; клетка за его спиной (напротив героя), иначе сбоку за спиной
// Теневой шаг горит, пока цель шага замахивается или готовит рывок (как Отбив у меча); первый раз — одна строка подсказки
const SH_ESC=1;function shHot(){const n=stepTgt();if(n<0||stepCell(n)<0)return false;const m=S.obj[n].m,on=!!(m.wu||m.ch);if(on&&S.home&&!S.home.shTip){S.home.shTip=1;hint(Lx('Враг замахнулся — Теневой шаг уведёт тебя из-под удара!'),Lx('замах — жми Теневой шаг'))}return on}
function stepTgt(){mfHero();const ok=q=>{if(q<0||!S.obj[q]||S.obj[q].k!=='mon'||S.seen[q]!==2)return false;const[x,y]=monPos(q);return Math.hypot(x-S.hx,y-S.hy)<=3.2&&los(S.px,S.py,q%W,(q/W)|0)};
  let n=mfCellM(mfTgt);if(!ok(n)){n=-1;let bd=9;for(let q=0;q<W*H;q++)if(ok(q)){const[x,y]=monPos(q),d=Math.hypot(x-S.hx,y-S.hy);if(d<bd){bd=d;n=q}}}return n}
function stepCell(n){const ex=n%W,ey=(n/W)|0,sx=Math.sign(ex-S.px),sy=Math.sign(ey-S.py);for(const[dx,dy]of[[sx,sy],[sx,0],[0,sy],[sx,-sy||1],[-sx||1,sy]]){if(!dx&&!dy)continue;const X=ex+dx,Y=ey+dy;if(leapFree(X,Y)&&!(X===S.px&&Y===S.py))return Y*W+X}return -1}
// беззащитный враг: оглушён, замедлен, пригвождён или не видит героя
function helpless(m){const now=performance.now();if(m.helpT>now)return true;if(m.boss)return m.stunT>now||m.slowT>now||m.pinT>now;return m.stunT>now||m.slowT>now||m.pinT>now||heroHidden()||now<tkAmbT||(!m.spotted&&!m.agg)}
// выход из тени (удар из тени или конец «Скрыться»): «Ослепляющий дым» — враги вплотную ослеплены 1,5 с; «Отдышаться» — лечение 10%
function hideExit(now){const v=tkHideV;tkHideV=-1;if(v===2)heal(.10);
  if(v===0){let k=0;for(let i=0;i<W*H;i++){const q=S.obj[i];if(!q||q.k!=='mon'||q.m.boss||q.m.hp<=0||!mfNear(i))continue;const ms=Math.round(1500*standK(q.m));q.m.blindT=now+ms;stunMon(i,q,ms,Lx('ослеплён'));k++}if(k){mfHero();FX.push({k:'smoke',x:S.hx,y:S.hy,t0:now,P:fxPuff(14)})}}}
// враг рядом замахнулся (красный «!») — для подсветки «Парирования»
const anyWindup=()=>{for(let n=0;n<W*H;n++){const o=S.obj[n];if(o&&o.k==='mon'&&o.m.wu&&mfNear(n))return true}return false};
// «Выпад»: враг вплотную — бьём на месте; через клетку — рывок на свободную клетку рядом с ним
let lungeTo=-1;
/* ---------- 6в: печати школ (владелец 2026-12-18, документ v2.1) ----------
   Действует одна печать (h.seal). Срабатывает от удара приёма (не от обычного удара), раз за применение на каждом враге (tkUseN):
   Огонь — горит 3 с; Кровь — кровоточит 3 с; Тень — растерян 2 с (Страж 1 с), бьёт мимо через раз; Сталь — броня расколота 3 с, по расколотой +3 с (до 9 с);
   Пелена — метка: следующий удар +40% (Жатва: +50%, +60%); Орден — перезарядка приёмов −25% (Скрыться и Оглушение — −12,5%). Горение по толпе (второстепенные цели) ×0,6. */
let tkUseN=0;
const SEAL_SCH={f_seal:'fire',b_seal:'blood',s_seal:'shadow',t_seal:'steel',v_seal:'veil'};
const sealCdK=id=>sealOn('o_seal')?(id==='hide'||id==='stun'?.875:.75):1;
const tkCdMs=t=>t.cd*1000*(1-SP('cd'))*sealCdK(t.id)*(1-.15*matSh().c)*(t.w==='shield'?({b:.7,t:1.3}[shKind()]||1):1); /* ткань −15% перезарядки; баклер −30%, башенный +30% у приёмов щита */
// горение: урон раз в секунду, как кровотечение; не складывается — продлевается
function burnMon(o,sec,k){if(has('f_fan'))sec+=1;const m=o.m,now=performance.now(),d=Math.max(1,Math.round(power()*.3*(k||1)));if(m.brn){m.brn.left=Math.max(m.brn.left,sec);m.brn.d=Math.max(m.brn.d,d)}else m.brn={left:sec,d,next:now+1000}}
function sealHit(o,side){const h=H_(),id=h&&h.seal;if(!id||!SEAL_SCH[id]||!has(id)||!o||!o.m||o.m.hp<=0)return;const m=o.m,now=performance.now();if(m.sealU===tkUseN)return;m.sealU=tkUseN;
  if(id==='f_seal')burnMon(o,3,side?.6:1);
  else if(id==='b_seal'){const d=Math.max(2,Math.round(power()*.3));if(m.bl){m.bl.left=Math.max(m.bl.left,3);m.bl.d=Math.max(m.bl.d,d)}else m.bl={left:3,d,next:now+1000}}
  else if(id==='s_seal'){if(!(m.cfT>now))m.cfN=0;m.cfT=Math.max(m.cfT||0,now+(m.boss?1000:2000))} /* новая растерянность не укорачивает прежнюю и не сбивает счёт промахов */
  else if(id==='t_seal'){if(m.sund>now)m.sund=Math.min(now+9000,m.sund+3000);else{m.sund=now+3000;m.sundK=.5}}
  else if(id==='v_seal'){if(!m.mk)m.mkJ=0;m.mk=Math.max(m.mk||0,1)}
  FX.push({k:'sburst',o,s:SEAL_SCH[id],t0:now+60,R:Math.random()})}

/* ---------- 6г: отдача, боевые и «вне боя» таланты (документ талантов v2.1, макет 6г) ----------
   Раздуть пламя: по горящему +25%, горит на 1 с дольше. Жажда: кровотечение врага лечит (половина урона, не больше 3% здоровья в секунду, не со слабых).
   Беспощадность: по беззащитному +15%. Наковальня: отброшенный в стену или во врага — оглушён 1 с (с привыканием; слово «о стену!» — раз за бой).
   Жатва: удар метки убил — метка прыгает на ближайшего непомеченного в 3 клетках и растёт до ×3, не больше 3 прыжков.
   Связка: после приёма следующий удар +30% (с другими «следующий удар ×N» не складывается — берётся больший).
   Жар углей: убил горящего (не слабого) — факел +3. Резня: каждое убийство (не серого, не кровью/огнём) — удары на 10% быстрее на 6 с, до 3 раз.
   Шаг в сторону: увернулся или ушёл из-под начатого замаха — два следующих удара крит (не копится). Стойка: сдвинулся и простоял 1 с — следующий удар по тебе −40%, не чаще раза в 5 с.
   Первый в строю: первый приём в новом бою перезаряжается вдвое быстрее, не чаще раза в 20 с. */
var tgSlayN=0,tgSlayT=0,tkStepSeal=null,tgCrit=0,tgStand={mv:0,still:0,rdy:0,cd:0,px:-1,py:-1},tgLinkT=0,tgFightN=0,tgFightOn=0,tgFightOff=-1e9,tgFirstN=-1,tgFirstT=0,tgWallN=-1,tgCupW={t:0,v:0},tgCoal={t:0,n:0},tgRdyT={};
function tgReset(){tgLegReset();tgSlayN=0;tgSlayT=0;tkStepSeal=null;tgCrit=0;tgStand={mv:0,still:0,rdy:0,cd:0,px:-1,py:-1};tgLinkT=0;tgFightOn=0;tgFightOff=-1e9;tgFirstT=0;tgRdyT={}}
function tgCritSet(){if(!has('s_step'))return;if(!tgCrit)tgRdyT.crit=performance.now();tgCrit=2} // В3: два крита; новый уход не копит, а возвращает счёт к двум
// бой начался, если враги гонятся или рядом, а до этого 3 с было тихо; приём, начавший бой, тоже открывает новый бой
function tgFight(now,on){if(on){if(!tgFightOn){if(now-tgFightOff>3000)tgFightN++;tgFightOn=1}}else if(tgFightOn){tgFightOn=0;tgFightOff=now}}
function tgTick(now){tgFight(now,CH().length>0||mfEng);tgMoveTick(now)}
// шаги и стояние героя: пепел, Стойка (общее для игры и бота)
function tgMoveTick(now){
  tgAshTick(now);const st=tgStand;if(st.px!==S.px||st.py!==S.py){if(st.px>=0){st.mv=1;tgAshStep(st.px,st.py,now)}st.px=S.px;st.py=S.py;st.rdy=0;st.still=now}
  if(heroMoving())st.still=now;
  if(has('t_stand')&&st.mv&&!st.rdy&&now-st.still>=1000&&now>=st.cd){st.rdy=1;st.mv=0;tgRdyT.stand=now}}
// урон по герою: Стойка срезает 40%
function tgHurt(z){if(!z||z.dodge||!tgStand.rdy||!has('t_stand'))return;z.d=Math.max(1,Math.round(z.d*.6));tgStand.rdy=0;tgStand.cd=performance.now()+5000}
// «Наковальня»: враг упёрся в стену или в другого врага (вызывается из knockMon)
function tgAnvil(n,o){if(!has('t_anvil')||o.m.boss)return false;const m=o.m,now=performance.now();if(m.anvT>now-1000)return true;m.anvT=now;
  const rep=m.drT>now?(m.drN||0)+1:0;if(rep>=2){FX.push({k:'mtxt',o,t:Lx('устоял'),col:'#c8d8f0',t0:now+120,up:.35});return true}
  const w=tgWallN!==tgFightN;tgWallN=tgFightN;stunMon(n,o,Math.round(1000*standK(m)*(rep?.5:1)),w?Lx('о стену!'):0);m.drN=rep;m.drT=m.stunT+6000;
  if(w)FX[FX.length-1].big=true,FX[FX.length-1].up=.62;FX.push({k:'sburst',o,s:'steel',t0:now+40,R:Math.random()});return true}
// убийство героя: Резня, Жар углей, Жатва
function tgKill(o,n){const m=o.m,now=performance.now();
  if(has('b_slay')&&notGrey(m)&&!m.byBl&&!m.byBurn){if(!(now<tgSlayT)){tgSlayN=0;tgRdyT.slay=now}tgSlayN=Math.min(3,tgSlayN+1);tgSlayT=now+6000} // Резня: +10% за убийство, до 3, каждое обновляет 6 с; серые, кровь и огонь не в счёт
  if(has('f_coal')&&(m.brn||m.byBurn)&&notGrey(m))tgCoalAdd(3);
  if(m.reap&&has('v_reap'))tgReap(n,m);tgSplash(n,m)}
function tgReap(n,m){const j=m.mkJ||0,lv=m.reap;m.reap=0;if(j>=3)return;const X=n%W,Y=(n/W)|0;let best=-1,bd=9;
  for(let i=0;i<W*H;i++){const q=S.obj[i];if(i===n||!q||q.k!=='mon'||q.m.hp<=0||q.m.mk||S.seen[i]!==2)continue;const d=Math.hypot(i%W-X,((i/W)|0)-Y);if(d>3.2||d>=bd||!los(X,Y,i%W,(i/W)|0))continue;bd=d;best=i}
  if(best<0)return;const q=S.obj[best],nv=Math.min(3,lv+1),now=performance.now();q.m.mk=nv;q.m.mkJ=j+1;
  FX.push({k:'rjump',x0:X+.5,y0:Y+.5,o:q,t0:now});if(nv>lv)FX.push({k:'mtxt',o:q,t:Lt`Жатва ×${nv}`,col:'#4fd8c8',t0:now+260,up:.62,big:true})}
// «Жар углей»: факел +3; несколько убийств подряд складываются в одну прибавку, пламя коротко вспыхивает
function tgCoalAdd(v){const now=performance.now(),was=S.torch||0;S.torch=Math.min(100,was+v);const got=S.torch-was;if(got<=0)return;
  tgCoal.n=now-tgCoal.t<700?tgCoal.n+got:got;tgCoal.t=now;hud();const to=$('#rTo');if(!to)return;to.classList.remove('fl');void to.offsetWidth;to.classList.add('fl');
  let e=$('#rToP');if(!e){e=document.createElement('b');e.id='rToP';document.body.append(e)}const r=to.getBoundingClientRect();e.textContent='+'+tgCoal.n;e.style.left=Math.round(r.right+4)+'px';e.style.top=Math.round(r.top+r.height/2-9)+'px';e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
// «Жажда»: лечение от кровотечения врага
function tgCup(m,d){if(!has('b_cup')||!notGrey(m))return;const h=H_(),now=performance.now(),mh=maxHp();if(h.hp>=mh)return;if(now-tgCupW.t>1000){tgCupW.t=now;tgCupW.v=0}
  const v=Math.min(Math.max(1,Math.round(d*.5)),Math.ceil(mh*.03)-tgCupW.v);if(v<=0)return;tgCupW.v+=v;h.hp=Math.min(mh,h.hp+v);FX.push({k:'htxt',dx:0,t:'+'+v,col:'#7ee07a',t0:now+60})}
// «Первый в строю»: множитель перезарядки приёма
function tgFirstK(now){if(!tgFightOn&&now-tgFightOff>3000)tgFight(now,1);if(tgFirstN===tgFightN)return 1;tgFirstN=tgFightN;if(!has('o_first')||now<tgFirstT)return 1;tgFirstT=now+20000;return .5}

/* ---------- 6д: легендарные таланты (документ v2.1, макет 6д, рецензия ChatGPT по пунктам) ----------
   Пепельный след: за героем 2 с тлеет пепел; враг на нём загорается (одна цель — не чаще раза в 2 с).
   Неутолимый: убийство героя брызжет кровью — соседи убитого кровоточат 3 с; смерть от кровотечения брызг не даёт.
   Призрак: увернулся — 1 с враги (кроме Стража) теряют тебя: не бьют, беззащитны, кинжал бьёт «врасплох»; перезарядка 8 с.
   Бастион: простоял 2 с и выдержал удар (блок, Отбив и Стена тоже) — следующая автоатака даёт волну: соседи отлетают и получают ×0,6;
     Стража не отбрасывает, но бьёт; оглушение о стену — только с Наковальней; перезарядка 8 с; волна Бастион не заряжает.
   Второе дыхание: раз за вылазку смертельный удар оставляет 1 здоровья и 2 с защиты от смерти, без лечения.
   Мастер приёмов: 2 разных приёма за 6 с — следующий атакующий приём ×1,5 прямого урона (вся серия, без печатей);
     защитный заряд не тратит; новый заряд не копится; не чаще раза в 15 с от получения заряда. */
var tgAsh=[],tgGhostT=0,tgGhostCd=0,tgGhostN=-1,tgBast=0,tgBastCd=0,tgWindT=0,tgMsU=[],tgEmp=0,tgEmpU=-1,tgMsCd=0;
function tgLegReset(){tgAsh=[];tgGhostT=0;tgGhostCd=0;tgBast=0;tgBastCd=0;tgWindT=0;tgMsU=[];tgEmp=0;tgEmpU=-1;tgMsCd=0}
// Пепельный след: клетка, с которой ушёл герой, тлеет 2 с
function tgAshStep(x,y,now){if(!has('f_leg')||S.surf)return;tgAsh.push({x,y,t:now,map:S.t})}
function tgAshTick(now){if(!tgAsh.length)return;tgAsh=tgAsh.filter(a=>now-a.t<2000&&a.map===S.t);
  for(const a of tgAsh)ashTouch(S.obj[a.y*W+a.x],now)}
function ashTouch(o,now){if(!o||o.k!=='mon'||o.m.hp<=0||o.m.dummy||o.m.ashT>now-2000)return;o.m.ashT=now;burnMon(o,2,.6)}
// Неутолимый
function tgSplash(n,m){if(!has('b_leg')||m.byBl)return;const X=n%W,Y=(n/W)|0,now=performance.now(),d=Math.max(2,Math.round(power()*.3));
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!i&&!j)continue;const c=(Y+j)*W+X+i,q=S.obj[c];if(!q||q.k!=='mon'||q.m.hp<=0)continue;
    if(q.m.bl){q.m.bl.left=Math.max(q.m.bl.left,3);q.m.bl.d=Math.max(q.m.bl.d,d)}else q.m.bl={left:3,d,next:now+1000};mfAggro(c);FX.push({k:'bsplash',x0:X+.5,y0:Y+.5,o:q,t0:now})}}
// Призрак
function tgGhost(){const now=performance.now();if(!has('s_leg')||now<tgGhostCd)return;tgGhostT=now+1000;tgGhostCd=now+8000;tkAmbT=Math.max(tkAmbT,tgGhostT);
  for(let i=0;i<W*H;i++){const q=S.obj[i];if(q&&q.k==='mon'&&!q.m.boss){q.m.wu=0;if(q.m.at)q.m.at=Math.max(q.m.at,tgGhostT+wuMs(q.m)+60)}}
  FX.push({k:'ghost',t0:now});if(tgGhostN!==tgFightN){tgGhostN=tgFightN;FX.push({k:'htxt',dx:0,t:Lx('Призрак'),col:'#c8a0ff',t0:now+40})}}
const ghostOn=()=>performance.now()<tgGhostT;
// Бастион: удар выдержан, стоя на месте 2 с
function tgBastHit(){const now=performance.now();if(!has('t_leg')||tgBast||now<tgBastCd||now-tgStand.still<2000||heroMoving())return;tgBast=1;tgRdyT.bast=now}
function tgWave(){if(!tgBast)return;tgBast=0;const now=performance.now();tgBastCd=now+8000;mfHero();FX.push({k:'bwave',x:S.hx,y:S.hy,t0:now},{k:'shk',a:.6,t0:now});
  for(let i=0;i<W*H;i++){const q=S.obj[i];if(!q||q.k!=='mon'||q.m.hp<=0||!mfNear(i))continue;const s=techSide(i,.6,Lx('Бастион'),60);if(!s)continue;if(q.m.hp<=0){mfWin(i);continue}mfAggro(i);const m=q.m;later(()=>{const c=mfCellM(m);if(c>=0&&inRaid()&&m.hp>0)knockMon(c,S.obj[c],1)},80)}}
// Второе дыхание: true — герой спасён
function tgSave(h){if(h.hp>0)return false;const now=performance.now();if(now<tgWindT){h.hp=1;return true}
  if(!has('v_leg')||!S.rs||S.rs.v2)return false;S.rs.v2=1;h.hp=1;tgWindT=now+2000;FX.push({k:'wind',t0:now},{k:'htxt',dx:0,t:Lx('Второе дыхание!'),col:'#ffd65a',t0:now+40,sz:.44});save();return true}
// Мастер приёмов: учёт применений; возвращает множитель, если этот приём усилен
const TK_DEF=t=>!t.hit;
function tgMaster(t,now){if(tgEmp&&!TK_DEF(t)){tgEmp=0;tgEmpU=tkUseN}
  if(!has('o_leg'))return;tgMsU=tgMsU.filter(u=>now-u.t<6000);tgMsU.push({id:t.id,t:now});
  if(!tgEmp&&now>=tgMsCd&&new Set(tgMsU.map(u=>u.id)).size>=2){tgEmp=1;tgMsCd=now+15000;tgMsU=[];tgRdyT.emp=now}}
const empK=()=>tgEmpU===tkUseN?1.5:1;
// начало приёма — общие правила для игры и бота-замерщика: счёт применений (печати), Мастер приёмов, Связка; ответ — перезарядка, мс (с Первым в строю)
function tkBegin(t,now,noCd){tkUseN++;tgMaster(t,now);const cd=noCd?0:tkCdMs(t)*tgFirstK(now);if(has('o_link'))tgLinkT=now+6000;return cd}
// отложенное действие (отброс после удара): у бота — сразу, его часы — время симуляции
function later(fn,ms){if(window.__sync)fn();else setTimeout(fn,ms)}

function lungeTgt(){lungeTo=-1;const a=techTarget(false);if(a>=0)return a;mfHero();let best=-1,bd=9;
  for(let n=0;n<W*H;n++){const o=S.obj[n];if(!o||o.k!=='mon'||S.seen[n]!==2)continue;const[x,y]=monPos(n),d=Math.hypot(x-S.hx,y-S.hy);if(d>2.9||!los(S.px,S.py,n%W,(n/W)|0))continue;
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!i&&!j)continue;const X=S.px+i,Y=S.py+j;if(!leapFree(X,Y)||Math.max(Math.abs(X-n%W),Math.abs(Y-((n/W)|0)))>1)continue;const dd=d+(o.m===mfTgt?-5:0);if(dd<bd){bd=dd;best=n;lungeTo=Y*W+X}}}
  if(best>=0)mfTgt=S.obj[best].m;return best} // var: панель «Действует сейчас» читает их и до загрузки этого файла
// действующие сейчас приёмы на время: [id, цвет, сколько мс осталось]
function techFx(){const now=performance.now(),L=[];if(!inRaid())return L;for(const[id,t,c]of [['guard',tkGuard,'#ffe29a'],['wall',tkWall,'#9cc2f0'],['parry',tkParry,'#ffe066'],['lunge',tkDodgeT,'#8ec8ff'],['whirl',tkDrT,'#8ec8ff'],['leap',tkNxT,'#ff7a6a']])if(now<t)L.push([id,c,t-now]);return L}
const techOpen=t=>t.w==='shield'?hasShield()&&mLvl('shield')>=t.lv:t.w==='th'?thMel()&&mLvl(wKind())>=t.lv:wKind()===t.w&&mLvl(t.w)>=t.lv;
/* Набор приёмов (пункт 8, шаг 5а, 2026-12-17): в бою не больше 4 кнопок. Без щита у оружия 3 приёма — все в слотах.
   Со щитом открытых бывает до 6 — игрок выбирает 4 в Арсенале → «Приёмы»; набор хранится для каждого вида оружия (h.tks[вид]).
   Не выбрано — первые открытые по порядку (оружие, потом щит). Новый приём встаёт в свободный слот сам; слотов нет — «!» на вкладке. */
const TK_MAX=4;
const techPool=()=>TECH.filter(t=>t.w===wKind()||(t.w==='shield'&&hasShield())||(t.w==='th'&&thMel()));
function techSlots(){const open=TECH.filter(techOpen);if(open.length<=TK_MAX)return open;const h=H_(),sel=(((h.tks||{})[wKind()])||[]).filter(id=>open.some(t=>t.id===id)).slice(0,TK_MAX);
  for(const t of open)if(sel.length<TK_MAX&&!sel.includes(t.id))sel.push(t.id);return sel.map(id=>TECH.find(t=>t.id===id))}
// поставить приём в слот i: если он уже в другом слоте — меняются местами
function techSet(i,id){const h=H_(),k=wKind();if(!k)return;const cur=techSlots().map(t=>t.id),j=cur.indexOf(id);if(j>=0)cur[j]=cur[i];cur[i]=id;(h.tks||(h.tks={}))[k]=cur.filter(Boolean);save()}
// открытый приём, которого нет в слотах и который игрок ещё не видел во вкладке — «!»
function techNew(){const h=H_(),on=techSlots().map(t=>t.id),seen=h.tkSeen||[];return TECH.filter(techOpen).filter(t=>!on.includes(t.id)&&!seen.includes(t.id))}
const techList=techSlots;
// цвет названия приёма по оружию
const TCOL={sword:'#ffe29a',axe:'#ff9a5a',mace:'#ffd23a',bow:'#c8f0a0',staff:'#c79dff',shield:'#9cc2f0',dagger:'#d8b8ff',th:'#ffb070'};
const techCd=id=>Math.max(0,(((S.tcd||{})[id]||0)-Date.now())/1000);
const techGuard=()=>performance.now()<tkGuard;
// цель приёма: как у «Удара» — выбранная, иначе ближайшая рядом
function techTarget(far){let n=mfCellM(mfTgt);const ok=q=>q>=0&&(mfNear(q)||far&&mfCan(q));if(!ok(n)){n=mfNearest(far);if(n>=0)mfTgt=S.obj[n].m}return ok(n)?n:-1}
// «Отскок»: сначала на 2 клетки назад (обе свободны), иначе на 1 клетку — прямо назад или наискосок
const leapFree=(X,Y)=>{const q=Y*W+X;return X>=1&&Y>=1&&X<W-1&&Y<H-1&&!S.t[q]&&!S.obj[q]&&!arCross(q)&&!(X===S.ex&&Y===S.ey)&&!(X===S.ox&&Y===S.oy)};
function leapCell(n){const x=S.px,y=S.py,dx=Math.sign(x-n%W),dy=Math.sign(y-((n/W)|0));
  for(const[a,b]of[[dx,dy],dx&&dy?[dx,0]:[dx||1,dy||1],dx&&dy?[0,dy]:[dx||-1,dy||-1]]){if(!a&&!b)continue;if(leapFree(x+a,y+b)&&leapFree(x+2*a,y+2*b)&&los(x,y,x+2*a,y+2*b)&&Math.hypot(x+2*a-n%W,y+2*b-((n/W)|0))>Math.hypot(x-n%W,y-((n/W)|0))+1)return (y+2*b)*W+x+2*a}
  return leapCell1(n)}
// «Дальний отскок»: на 3 клетки назад (все три свободны), иначе как обычно
function leapCell3(n){const x=S.px,y=S.py,dx=Math.sign(x-n%W),dy=Math.sign(y-((n/W)|0));
  for(const[a,b]of[[dx,dy],dx&&dy?[dx,0]:[dx||1,dy||1],dx&&dy?[0,dy]:[dx||-1,dy||-1]]){if(!a&&!b)continue;if(leapFree(x+a,y+b)&&leapFree(x+2*a,y+2*b)&&leapFree(x+3*a,y+3*b)&&los(x,y,x+3*a,y+3*b)&&Math.hypot(x+3*a-n%W,y+3*b-((n/W)|0))>Math.hypot(x-n%W,y-((n/W)|0))+2)return (y+3*b)*W+x+3*a}
  return leapCell(n)}
function leapCell1(n){const P=S.py*W+S.px,x=S.px,y=S.py,dx=Math.sign(x-n%W),dy=Math.sign(y-((n/W)|0));
  const C=[[dx,dy],dx&&dy?[dx,0]:[dx||1,dy||1],dx&&dy?[0,dy]:[dx||-1,dy||-1]];
  for(const[a,b]of C){if(!a&&!b)continue;const X=x+a,Y=y+b,q=Y*W+X;if(X<1||Y<1||X>=W-1||Y>=H-1||S.t[q]||S.obj[q]||q===P||arCross(q)||(X===S.ex&&Y===S.ey)||(X===S.ox&&Y===S.oy))continue;
    if(Math.hypot(X-n%W,Y-((n/W)|0))<=Math.hypot(x-n%W,y-((n/W)|0)))continue;return q}return -1}
// «Пронзающая стрела»: все враги на прямой от героя через цель, в дальности лука и без стен
function pierceLine(n){mfHero();const[tx,ty]=monPos(n),dx=tx-S.hx,dy=ty-S.hy,dl=Math.hypot(dx,dy)||1,ux=dx/dl,uy=dy/dl,r=bowR(),L=[];
  for(let i=0;i<W*H;i++){const o=S.obj[i];if(i===n||!o||o.k!=='mon'||S.seen[i]!==2)continue;const[x,y]=monPos(i),vx=x-S.hx,vy=y-S.hy,t=vx*ux+vy*uy;
    if(t<=0||t>r+.3||Math.abs(vx*uy-vy*ux)>.55||!los(S.px,S.py,i%W,(i/W)|0))continue;L.push(i)}return L}
function techSay(t,col){mfHero();FX.push({k:'htxt',dx:0,t,col:col||'#ffe29a',t0:performance.now()})}
// оглушение меряется в ударах врага: «Оглушение» — полтора удара (2–4,5 с), владение булавой и «Землетрясение» — один удар (1,2–3 с).
// Стойкость тела укорачивает оглушение, Страж оглушается вдвое короче. Привыкание: повтор в течение 6 с после конца — вдвое короче, третий раз — «устоял»
const STAND={bat:0,spider:0,ghoul:.1,skel:.2,dknight:.3,shade:.3,horror:.3,golem:.5};
// стойкость тела: насколько короче на враге действуют оглушение, сбивание с ног и замедление
const standK=m=>1-(STAND[m.id]||0);
function stunMs(m,att){const cd=monCd(m)*1000,big=att>=1.5;let ms=Math.min(big?4500:3000,Math.max(big?2000:1200,att*cd))*(1-(STAND[m.id]||0));if(m.boss)ms*=.5;return Math.round(ms)}
function stunHit(n,o,att,quiet){const m=o.m,now=performance.now();let ms=stunMs(m,att);const rep=m.drT>now?(m.drN||0)+1:0;
  if(rep>=2){if(!quiet)FX.push({k:'mtxt',o,t:Lx('устоял'),col:'#c8d8f0',t0:now+120,up:.35});return 0}
  if(rep===1)ms=Math.round(ms*.5);m.drN=rep;stunMon(n,o,ms,quiet?0:undefined);m.drT=m.stunT+6000;return ms}
// полёт снаряда посоха: 14 клеток в секунду, не меньше 0,09 с
function flyMs(x,y){return Math.max(90,Math.hypot(x-S.hx,y-S.hy)/14*1000)}
// замедление: время врага течёт вдвое медленнее, пока действует, — и для уже начатого удара. r — сколько осталось до удара, L — сколько ещё длится замедление
const slowStretch=(r,L)=>r*2<=L?r*2:L+(r-L/2);
function slowMon(m,ms){const now=performance.now(),was=m.slowT>now;m.slowT=Math.max(was?m.slowT:0,now+ms); /* короткое замедление не укорачивает длинное: берётся большее */if(!was&&m.at&&m.at>now)m.at=now+slowStretch(m.at-now,ms)}
// часы удара врага стоят, пока он оглушён; после — полный замах, без внезапного удара
function stunMon(n,o,ms,lb){const now=performance.now();const left=o.m.at&&o.m.at>now&&!(o.m.stunT>now)?o.m.at-now:0;o.m.stunT=Math.max(o.m.stunT>now?o.m.stunT:0,now+ms);o.m.wu=0;if(o.m.at)o.m.at=Math.max(o.m.stunT+left,o.m.stunT+wuMs(o.m)+100);const c=CH().find(c=>c.n===n);if(c)c.w=Math.max(c.w||0,ms/1000);
  if(lb!==0)FX.push({k:'mtxt',o,t:lb||Lx('оглушён'),col:'#ffe066',t0:now+120,up:.35})}
// soft — отброс от удара оружием (Выпад, Вихрь): голем его не замечает. Страж не сдвигается никогда — у него сбит только замах
var knWall=0; // последний отброс упёрся в стену («О стену»)
function knockMon(n,o,quiet,soft,from){const P=S.py*W+S.px,F0=from!=null&&from!==n?from:P,dx=Math.sign(n%W-F0%W),dy=Math.sign(((n/W)|0)-((F0/W)|0)),d=Math.abs(n%W-F0%W)>=Math.abs(((n/W)|0)-((F0/W)|0))?[dx,0]:[0,dy],X=n%W+d[0],Y=((n/W)|0)+d[1],q=Y*W+X,t0=performance.now();
  knWall=0;const say=t=>{if(!quiet)FX.push({k:'mtxt',o,t,col:'#9cc2f0',t0:t0+80,up:.35})};
  if(soft&&(STAND[o.m.id]||0)>=.5){say(Lx('не сдвинулся'));return false}
  o.m.wu=0;o.m.at=t0+monCd(o.m)*1000;
  if(o.m.boss){say(Lx('замах сбит'));return false}
  if(X<0||Y<0||X>=W||Y>=H||S.t[q]||S.obj[q]||q===P||(X===S.ex&&Y===S.ey)||(X===S.ox&&Y===S.oy)){const ob=!S.t[q]&&S.obj[q]&&S.obj[q].k==='mon';if(!tgAnvil(n,o))say(ob?Lx('упёрся во врага'):Lx('упёрся в стену'));fxDust(n%W+.5,((n/W)|0)+.85,4);knWall=1;return false}
  say(Lx('отброшен'));FX.push({k:'kslide',m:o.m,dx:n%W-X,dy:((n/W)|0)-Y,t0,dur:200});fxDust(n%W+.5,((n/W)|0)+.85,6);
  S.obj[q]=o;S.obj[n]=null;const c=CH().find(c=>c.n===n);if(c){c.n=q;c.fx=X+.5;c.fy=Y+.5;c.w=Math.max(c.w||0,.4)}const r=retAt(n);if(r){r.n=q;r.fx=X+.5;r.fy=Y+.5}insKb(o);return true}
// второстепенная цель приёма по площади: урон без полной анимации
// mag — магия посоха (сквозь броню, как по главной цели); arw — стрела (бронированная элита почти не чувствует, как главная цель)
function techSide(n,k,label,dl,how,stk){const o=S.obj[n];if(!o||o.k!=='mon'||arShield(n))return null;if(label!==Lx('Бастион'))k*=empK();if(how==='arw'&&elOf(o.m)===0)k*=BOW_ARM;if(how==='mag')o.m.crush=1;const s=strike(k,label,o.m,stk);delete o.m.crush;if(!s.miss&&label!==Lx('Бастион'))sealHit(o,1); /* волна Бастиона — талант, не приём: печати не ставит (владелец 2026-12-20) */const t0=performance.now()+(dl||0);FX.push({k:'mhit',o,t0,miss:!!s.miss,cr:!!s.cr},{k:'mtxt',o,t:s.miss?Lx('уклон'):s.pop[0],col:s.miss?'#fff0e0':s.tr?TR_COL:s.st?STV[s.st].c:'#fff0e0',big:(!!s.st||!!s.tr)&&!s.miss,t0});if(s.st&&!s.miss)stHitFx(o,s.st,t0);return s}
function techUse(id){const t=TECH.find(x=>x.id===id);if(!t||!inRaid()||!MF()||busy()||F||!techSlots().includes(t)||techCd(id)>0||performance.now()<trStun)return false;
  const now=performance.now();let n=-1;
  if(t.w==='staff'&&Math.floor(H_().chg||0)<(t.chg==='all'?2:t.chg)){if(now>mfSayT){mfSayT=now+2000;say(Lx('Не хватает зарядов для приёма.'))}return false}
  if(t.w==='bow'&&!(S.arrows>0)){if(now>mfSayT){mfSayT=now+2000;say(Lx('Нет стрел для приёма.'))}return false}
  if(id==='shstep'){n=stepTgt();if(n<0||stepCell(n)<0){if(now>mfSayT){mfSayT=now+2000;say(n<0?Lx('Рядом нет врага для приёма.'):Lx('За спиной врага нет места.'))}return false}}
  if(t.hit||id==='bash'){n=id==='lunge'?lungeTgt():techTarget(!!t.far);if(n<0){if(now>mfSayT){mfSayT=now+2000;say(t.far?Lx('Нет врага на линии выстрела.'):Lx('Рядом нет врага для приёма.'))}return false}if(t.hit&&now<mfNext){tkQ={id,t0:now};mfBuf=null;tkSig='';return false}}
  (S.tcd||(S.tcd={}))[id]=admNoCdOn?(tkBegin(t,now,1),0):Date.now()+tkBegin(t,now);fxBanner(t.n,TCOL[t.w]);
  const o=n>=0?S.obj[n]:null,near=()=>{const L=[];for(let i=0;i<W*H;i++){const q=S.obj[i];if(q&&q.k==='mon'&&i!==n&&mfNear(i))L.push(i)}return L};
  if(id==='shstep'){const q=stepCell(n),fx=S.px,fy=S.py,v=tv('shstep');stopMove();
    // «Двойной шаг»: после первого — второй сразу (4 с), после второго — обычная перезарядка
    if(v===2){if(now<tkS2)tkS2=0;else{tkS2=now+4000;if(S.tcd&&!admNoCdOn)S.tcd.shstep=Date.now()+300}}
    // «Сквозь строй»: враги на пути (кроме цели) — ×0,6
    const path=v===0?(()=>{const tx=q%W+.5,ty=((q/W)|0)+.5,ax=fx+.5,ay=fy+.5,vx=tx-ax,vy=ty-ay,L2=vx*vx+vy*vy||1,L=[];for(let i=0;i<W*H;i++){const p=S.obj[i];if(i===n||!p||p.k!=='mon'||S.seen[i]!==2)continue;const[mx,my]=monPos(i),u=Math.max(0,Math.min(1,((mx-ax)*vx+(my-ay)*vy)/L2));if(Math.hypot(ax+vx*u-mx,ay+vy*u-my)<=.75)L.push(i)}return L})():[];tpath=null;mfHero();FX.push({k:'smoke',x:S.hx,y:S.hy,t0:now,P:fxPuff(12)});
    S.px=q%W;S.py=(q/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;reveal(S.px,S.py);const[x,y]=monPos(n);S.face=x<S.hx?-1:1;mfTgt=o.m;
    FX.push({k:'shtrail',x0:fx+.5,y0:fy+.5,x1:S.hx,y1:S.hy,t0:now},{k:'smoke',x:S.hx,y:S.hy,t0:now+60,P:fxPuff(10)});
    // враг потерял героя из виду: замах сорван, разворачивается
    // Ускользнуть (2026-12-19): шаг во время замаха или рывка — начатый удар проходит мимо (рывок мимо сам: герой за спиной, не на линии)
    const esc=!!(o.m.wu||o.m.ch);if(o.m.wu){o.m.wu=0;o.m.at=(o.m.at||now)+(o.m.slowT>now?slowStretch(monCd(o.m)*1000,o.m.slowT-now):monCd(o.m)*1000)}
    else if(!o.m.boss){o.m.wu=0;o.m.at=Math.max(o.m.at||0,now+wuMs(o.m)+500)}
    if(esc){tgCritSet();FX.push({k:'htxt',dx:htxtDx(),t:Lx('Ускользнул!'),col:'#c79dff',t0:now})}tkAmbT=now+1500;tkStepSeal=o.m; // следующий удар по цели ставит печать (раз за шаг)
    if(v===1){o.m.helpT=now+2000;techSay(Lx('удар в спину'),'#c79dff')}
    for(const i of path){const p=S.obj[i];const s=techSide(i,.6*DAG_K,t.n,40);if(!s)continue;if(p.m.hp<=0){mfWin(i);continue}mfAggro(i)}mfNext=Math.min(mfNext,now+120);try{navigator.vibrate&&navigator.vibrate(20)}catch(e){}}
  else if(id==='hide'){tkHide=now+3000;tkAmbT=0;tkHideV=tv('hide');if(tkHideV===1)nxSet(2,3000);stopMove();mfHero();FX.push({k:'smoke',x:S.hx,y:S.hy,t0:now,P:fxPuff(16)});
    // все, кто гнался или дрался, теряют след и уходят на пост (кроме Стража)
    for(const c of CH().slice()){const q=S.obj[c.n];if(!q||q.k!=='mon'||q.m.boss)continue;q.m.spotted=0;q.m.agg=0;q.m.wu=0;q.m.at=0;q.m.sus=0;if(q.m.hn!==undefined&&q.m.hn!==c.n)RT().push({n:c.n,fx:c.fx,fy:c.fy,w:1.2})}
    S.chasers=CH().filter(c=>{const q=S.obj[c.n];return q&&q.m.boss});
    for(let i=0;i<W*H;i++){const q=S.obj[i];if(q&&q.k==='mon'&&!q.m.boss&&q.m.agg){q.m.agg=0;q.m.spotted=0;q.m.wu=0;q.m.at=0}}
    techSay(Lx('скрылся'),'#d8b8ff')}
  else if(id==='guard'){tkGuard=now+(tv('guard')===2?4500:3000);tkGdN=0;tkBkU=0}
  else if(id==='parry'){tkParry=now+(tv('parry')===2?1600:tkParryLen)}
  else if(id==='wall'){const v=tv('wall');tkWall=now+(v===2?3000:2000);if(v===1)nxSet(2,tkWall-now+5000)}
  else if(id==='bash'){mfAggro(n);mfHero();const[x,y]=monPos(n),dx=x-S.hx,dy=y-S.hy,dl=Math.hypot(dx,dy)||1;S.face=dx<0?-1:1;
    // рывок щитом вперёд, глухой удар: синяя вспышка-щит в точке удара, тряска
    FX.push({k:'hsw',dx:dx/dl,dy:dy/dl,t0:now},{k:'sbash',x:S.hx+dx/dl*.55,y:S.hy+dy/dl*.55,t0:now+40},{k:'shk',a:.55,t0:now+40});if(!RM)mfStop=Math.max(mfStop,now+60);
    const v=tv('bash'),nap=heroTr('nap')?1:0,more=(v===2?2:0)+nap,push=(q,k)=>{const c=mfCellM(q.m);if(c<0||!inRaid()||q.m.hp<=0)return;const ok=knockMon(c,q,k>0);
        // «Напор»: враг улетает на клетку дальше, а герой шагает на его прежнее место (только за главной целью, один раз)
        if(ok&&nap&&q===o&&k===0&&!S.obj[c]&&!S.t[c]&&H_().hp>0){const fx=S.px,fy=S.py;stopMove();tpath=null;S.px=c%W;S.py=(c/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;reveal(S.px,S.py);torchTick(torchKnown(c));arEnter();if(S.rsc)rscTick(); /* шаг «Напора» — обычный шаг: факел, круг Стража, спасательная вылазка */fxJump(fx,fy,150,.08);fxDust(fx+.5,fy+.85,6);trTip('nap')}
        // «О стену»: врезался — оглушён на 1 с (Стражу — только сбитый замах)
        if(!ok&&knWall&&v===1&&!q.m.boss&&!(q.m.anvT>performance.now()-50)){const c2=mfCellM(q.m);if(c2>=0)stunMon(c2,q,Math.round(1000*standK(q.m)),Lx('о стену!'))}
        // «Мощный толчок»: ещё 2 клетки
        if(ok&&k<more)setTimeout(()=>push(q,k+1),90)};
    setTimeout(()=>push(o,0),60);
    // «Таран»: толкает всех вплотную
    if(v===0)for(const i of near()){const q=S.obj[i];mfAggro(i);setTimeout(()=>push(q,0),90)}
    try{navigator.vibrate&&navigator.vibrate(35)}catch(e){}}
  else if(id==='lunge'){const bh=(()=>{const X=n%W+Math.sign(n%W-S.px),Y=((n/W)|0)+Math.sign(((n/W)|0)-S.py),q=Y*W+X;return X>=0&&Y>=0&&X<W&&Y<H&&S.obj[q]&&S.obj[q].k==='mon'?q:-1})(); /* «Сквозной выпад»: враг за целью — по линии от места, откуда герой начал выпад */
    if(lungeTo>=0){const fx=S.px,fy=S.py;stopMove();tpath=null;S.px=lungeTo%W;S.py=(lungeTo/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;reveal(S.px,S.py);fxJump(fx,fy,150,.08);fxDust(fx+.5,fy+.85,7)}
    const[x1,y1]=monPos(n);FX.push({k:'thr',x0:S.hx,y0:S.hy,x1,y1,t0:now+(lungeTo>=0?120:0)});
    const v=tv('lunge'),dl0=lungeTo>=0?120:0;
    mfHit(o,false,{k:v===1?2.6:1.8,l:t.n,dl:dl0,after:(q,s)=>{const c=mfCell(q);if(v!==1&&!s.miss&&c>=0&&q.m.hp>0&&!q.m.boss)setTimeout(()=>{const c2=mfCellM(q.m);if(c2>=0&&inRaid())knockMon(c2,q,0,1)},lungeTo>=0?150:40);
      if(v===2&&inRaid()&&H_().hp>0)setTimeout(()=>{const c2=mfCellM(q.m),b=c2>=0?leapCell1(c2):-1;tkDodgeT=performance.now()+1500;techSay(Lx('уклонение +30%'),'#8ec8ff');if(b>=0){const fx=S.px,fy=S.py;stopMove();tpath=null;S.px=b%W;S.py=(b/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;reveal(S.px,S.py);fxJump(fx,fy,200,.2)}},dl0+60)}});
    if(v===0&&bh>=0){const q=S.obj[bh];const s2=techSide(bh,.8,t.n,dl0+60);if(s2){if(q.m.hp<=0)mfWin(bh);else mfAggro(bh)}}}
  else if(id==='frost'){mfHero();const v=tv('frost'),FL=v===2?6400:4000,[x,y]=monPos(n),fl=flyMs(x,y);FX.push({k:'ishot',x0:S.hx,y0:S.hy,x1:x,y1:y,t0:now,dur:fl});
    // «Ледяная волна»: враги на линии за целью (до 3 клеток) — ×0,6 и замедлены
    const wave=v===0?(()=>{const dx=x-S.hx,dy=y-S.hy,dn=Math.hypot(dx,dy)||1,ux=dx/dn,uy=dy/dn,L=[];for(let i=0;i<W*H;i++){const q=S.obj[i];if(i===n||!q||q.k!=='mon'||S.seen[i]!==2)continue;const[qx,qy]=monPos(i),vx=qx-S.hx,vy=qy-S.hy,tt=vx*ux+vy*uy;if(tt<=dn||tt>dn+3.2||Math.abs(vx*uy-vy*ux)>.6||!los(n%W,(n/W)|0,i%W,(i/W)|0))continue;L.push(i)}return L})():[];
    // морозное кольцо: враги вплотную к герою (кроме цели) замедлены так же — против толпы; один на один ничего не меняется
    if(mfHit(o,false,{k:v===1?1.8:1,l:t.n,shot:1,noArw:1,dl:fl,after:(q,s)=>{if(s.miss||q.m.hp<=0)return;slowMon(q.m,Math.round(FL*standK(q.m)));setTimeout(()=>{if(inRaid())FX.push({k:'iburst',x,y,t0:performance.now()})},fl);
      FX.push({k:'mtxt',o:q,t:Lx('замедлен'),col:'#9fe0ff',t0:now+fl+80,up:.35})}})){let ring=0;
      for(let i=0;i<W*H;i++){const q=S.obj[i];if(!q||q.k!=='mon'||q===o||q.m.hp<=0||!mfNear(i))continue;ring++;slowMon(q.m,Math.round(FL*standK(q.m)));FX.push({k:'mtxt',o:q,t:Lx('замедлен'),col:'#9fe0ff',t0:now+80,up:.35})}
      if(ring)FX.push({k:'iburst',x:S.hx,y:S.hy,t0:now});
      for(const i of wave){const q=S.obj[i],[qx,qy]=monPos(i),d=fl+Math.hypot(qx-x,qy-y)/14*1000;const s=techSide(i,.6,t.n,d,'mag');if(!s)continue;if(q.m.hp<=0){mfWin(i);continue}mfAggro(i);if(!s.miss){slowMon(q.m,Math.round(FL*standK(q.m)));setTimeout(()=>{if(inRaid())FX.push({k:'iburst',x:qx,y:qy,t0:performance.now()})},d)}}}}
  else if(id==='fireball'){const c0=n,side=[],v=tv('fireball'),r=v===0?2:1;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const X=c0%W+dx,Y=((c0/W)|0)+dy,q=Y*W+X;if((dx||dy)&&X>=0&&Y>=0&&X<W&&Y<H&&S.obj[q]&&S.obj[q].k==='mon'&&(r<2||Math.hypot(dx,dy)<=2.3&&los(c0%W,(c0/W)|0,X,Y)))side.push(q)}
    mfHero();const[bx,by]=monPos(c0),fl=flyMs(bx,by)*1.4;FX.push({k:'fball',x0:S.hx,y0:S.hy,x1:bx,y1:by,t0:now,dur:fl});
    let mm=0;if(mfHit(o,false,{k:v===1?1.8:1,l:t.n,shot:1,noArw:1,dl:fl,after:(q,s)=>{mm=!!s.miss;if(!s.miss&&q.m.hp>0)burnMon(q,2,1)}})){H_().chg=Math.max(0,H_().chg-1);
      setTimeout(()=>{if(!inRaid())return;const t2=performance.now();FX.push({k:'fboom',x:bx,y:by,t0:t2,E:fxEmbers(16)},{k:'scorch',x:bx,y:by+.32,t0:t2},{k:'shk',a:.75,t0:t2});if(!RM)mfStop=Math.max(mfStop,t2+80);try{navigator.vibrate&&navigator.vibrate([20,20,50])}catch(e){}},fl);
      let hitAny=0;for(const i of side){const q=S.obj[i];const s=techSide(i,v===1?.5:1,t.n,fl+40,'mag');if(!s)continue;if(!s.miss){hitAny=1;if(q.m.hp>0)burnMon(q,2,.6)}if(q.m.hp<=0){mfWin(i);continue}mfAggro(i);
        // «Взрывная волна»: отбрасывает от места взрыва
        if(v===2&&!s.miss)setTimeout(()=>{const c=mfCellM(q.m);if(c>=0&&q.m.hp>0&&inRaid())knockMon(c,q,0,0,c0)},fl+60)}
      // главная цель увернулась, но взрыв задел соседей — приём не возвращается раньше
      if(mm&&hitAny&&!admNoCdOn)S.tcd.fireball=Date.now()+tkCdMs(t)}}
  else if(id==='surge'){const c=Math.floor(H_().chg),v=tv('surge'),per=v===1?1:.8;mfHero();const[x,y]=monPos(n);
    // «Россыпь»: по одному заряду в разных врагов в 3 клетках (ближние первыми), остальные — в цель
    const oth=v===0?(()=>{const L=[];for(let i=0;i<W*H;i++){const q=S.obj[i];if(i===n||!q||q.k!=='mon'||S.seen[i]!==2||q.m.hp<=0)continue;const[qx,qy]=monPos(i),d=Math.hypot(qx-S.hx,qy-S.hy);if(d<=3.2&&los(S.px,S.py,i%W,(i/W)|0))L.push([d,i])}return L.sort((a,b)=>a[0]-b[0]).slice(0,c-1).map(a=>a[1])})():[],ct=c-oth.length;
    if(mfHit(o,false,{k:per*ct,l:t.n,shot:1,noArw:1,dl:70})){H_().chg=Math.max(0,H_().chg-(c-1)+(v===2?1:0));techSay(Lt`выплеск ×${c}`,'#c79dff');if(v!==2&&o.m.hp>0&&heroTr('isk'))trSlow(o); /* «Последняя искра»: Выплеск тратит все заряды */FX.push({k:'beam',x0:S.hx,y0:S.hy,x1:x,y1:y,t0:now,w:ct},{k:'shk',a:Math.min(1,.3+.12*c),t0:now+70});if(!RM)mfStop=Math.max(mfStop,now+70+30*c);
      if(v===2){tkSgT=now+1000;techSay(Lx('заряд вернулся'),'#c79dff')}
      for(const i of oth){const q=S.obj[i],[qx,qy]=monPos(i);FX.push({k:'beam',x0:S.hx,y0:S.hy,x1:qx,y1:qy,t0:now+40,w:1});const s=techSide(i,per,t.n,110,'mag');if(!s)continue;if(q.m.hp<=0){mfWin(i);continue}mfAggro(i)}}}
  else if(id==='leap'){const v=tv('leap'),q=v===2?leapCell3(n):leapCell(n);if(v===1)setTimeout(()=>{tkNxT=performance.now()+5000;techSay(Lx('следующий ×2'),'#ff7a6a')},80);mfHit(o,false,{k:1,l:t.n,shot:1,dl:60,after:(m,s)=>{const c=mfCell(m);if(!s.miss&&c>=0&&m.m.hp>0&&!m.m.boss)stunMon(c,m,Math.round(1000*standK(m.m)),Lx('сбит с ног'))}});
    // против толпы: остальные враги вплотную к герою тоже сбиты с ног (Стража не сбить); один на один как прежде
    mfHero();for(let i=0;i<W*H;i++){const p2=S.obj[i];if(!p2||p2.k!=='mon'||p2===o||p2.m.hp<=0||p2.m.boss)continue;if(v===0){const[x,y]=monPos(i);if(Math.hypot(x-S.hx,y-S.hy)>2.3)continue}else if(!mfNear(i))continue;stunMon(i,p2,Math.round(1000*standK(p2.m)),Lx('сбит с ног'))}
    if(q>=0&&H_().hp>0&&inRaid()){const fx=S.px,fy=S.py;stopMove();tpath=null;S.px=q%W;S.py=(q/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;reveal(S.px,S.py);
      fxJump(fx,fy,Math.hypot(S.px-fx,S.py-fy)>1.5?420:320,.6);fxDust(fx+.5,fy+.85,9);setTimeout(()=>{if(inRaid())fxDust(S.hx,S.hy+.35,10)},Math.hypot(S.px-fx,S.py-fy)>1.5?400:300)}
    else techSay(Lx('некуда отскочить'),'#c8d8f0')}
  else if(id==='pierce'){const side=pierceLine(n),[x0,y0]=[S.hx,S.hy],[tx,ty]=monPos(n),dl=Math.hypot(tx-x0,ty-y0)||1,ux=(tx-x0)/dl,uy=(ty-y0)/dl,SP_=22;
    // стрела летит до конца дальности или до стены
    let L=.5;while(L<bowR()+.5){const X=Math.floor(x0+ux*(L+.25)),Y=Math.floor(y0+uy*(L+.25));if(X<0||Y<0||X>=W||Y>=H||S.t[Y*W+X])break;L+=.25}
    FX.push({k:'parw',x0,y0,x1:x0+ux*L,y1:y0+uy*L,t0:now,dur:L/SP_*1000});const at=i=>{const[x,y]=monPos(i);return Math.hypot(x-x0,y-y0)/SP_*1000};
    const v=tv('pierce'),[mx_,my_]=monPos(n),dn=Math.hypot(mx_-x0,my_-y0),sl=(q,d)=>{if(v===2&&q.m.hp>0){slowMon(q.m,Math.round(2000*standK(q.m)));FX.push({k:'mtxt',o:q,t:Lx('замедлен'),col:'#9fe0ff',t0:performance.now()+d+60,up:.35})}};
    mfHit(o,false,{k:v===1?2:1.2,l:t.n,shot:1,noArw:1,dl:at(n),after:(q,s)=>{if(!s.miss)sl(q,at(n))}});
    for(const i of side){const q=S.obj[i];if(v===1){const[x,y]=monPos(i);if(Math.hypot(x-x0,y-y0)>dn+3.2)continue}const s=techSide(i,1,t.n,at(i),'arw');if(!s)continue;if(q.m.hp<=0){mfWin(i);continue}mfAggro(i);if(!s.miss)sl(q,at(i))}
    if(v===0){// вторая стрела веером: линия на ±0,35 рад — в сторону, где больше врагов
      const line=a=>{const c=Math.cos(a),sn=Math.sin(a),vx=ux*c-uy*sn,vy=ux*sn+uy*c,L2=[];for(let i=0;i<W*H;i++){const q=S.obj[i];if(i===n||side.includes(i)||!q||q.k!=='mon'||S.seen[i]!==2)continue;const[x,y]=monPos(i),wx=x-x0,wy=y-y0,tt=wx*vx+wy*vy;if(tt<=0||tt>bowR()+.3||Math.abs(wx*vy-wy*vx)>.55||!los(S.px,S.py,i%W,(i/W)|0))continue;L2.push(i)}return[L2,vx,vy]};
      const A1=line(.35),A2=line(-.35),[L2,vx,vy]=A1[0].length>=A2[0].length?A1:A2;FX.push({k:'parw',x0,y0,x1:x0+vx*bowR(),y1:y0+vy*bowR(),t0:now+40,dur:bowR()/SP_*1000});
      for(const i of L2){const q=S.obj[i];const s=techSide(i,1,t.n,at(i)+40,'arw');if(!s)continue;if(q.m.hp<=0){mfWin(i);continue}mfAggro(i)}}}
  else if(id==='pin'){const v=tv('pin'),ms=v===2?4500:3000,pinIt=(q,c)=>{q.m.pinT=now+ms;q.m.pinX=v===1?1:0;const ch=CH().find(x=>x.n===c);if(ch)ch.w=Math.max(ch.w||0,ms/1000);FX.push({k:'mtxt',o:q,t:Lx('пригвождён'),col:'#9fd0ff',t0:now+120,up:.35})};
    mfHit(o,false,{k:1,l:t.n,shot:1,after:(q,s)=>{const c=mfCell(q);if(s.miss||c<0||q.m.hp<=0)return;pinIt(q,c);
      if(v===0){const[x,y]=monPos(c);let b=-1,bd=2.3;for(let i=0;i<W*H;i++){const p2=S.obj[i];if(!p2||p2.k!=='mon'||p2===q||p2.m.hp<=0||S.seen[i]!==2)continue;const[x2,y2]=monPos(i),d=Math.hypot(x2-x,y2-y);if(d<=bd){bd=d;b=i}}if(b>=0)pinIt(S.obj[b],b)}}})}
  else if(id==='gut'){const hl=helpless(o.m),k=hl?1:.7,[x,y]=monPos(n),v=tv('gut'),N=v===1&&hl?6:4,lf=q=>{if(v===2&&notGrey(q.m))heal(.02)};let sd=1;
    // «Веер ударов»: последние 2 удара — по другому врагу вплотную к герою
    const alt=v===0?near()[0]:undefined;
    // 4 удара: первый — обычным ударом (с «врасплох», если положено), остальные — через 0,09 с, руки по очереди
    mfHit(o,false,{k,l:t.n,noArc:1,st:hl?'help':0,after:(q,s)=>{if(!s.miss){FX.push({k:'xsl',x,y,t0:now,d:1});lf(q)}}});
    const am=alt!==undefined?S.obj[alt].m:null;
    for(let i=1;i<N;i++)setTimeout(()=>{if(!inRaid())return;let m=o.m,c=mfCellM(m);if(am&&i>=N-2&&am.hp>0&&mfCellM(am)>=0){m=am;c=mfCellM(am)}if(c<0||m.hp<=0)return;const ob=S.obj[c];const h2=m===o.m?hl:helpless(m);mfHero();const[x2,y2]=monPos(c),t2=performance.now(),dx=x2-S.hx,dy=y2-S.hy,dl=Math.hypot(dx,dy)||1;
      FX.push({k:'hsw',dx:dx/dl,dy:dy/dl,t0:t2},{k:'xsl',x:x2,y:y2,t0:t2,d:i%2?-1:1});const s=techSide(c,(h2?1:.7)*DAG_K,t.n,0,0,h2?'help':0);if(s&&!s.miss){FX.push({k:'shk',a:.25+.1*Math.min(i,3),t0:t2});lf(ob)}if(m.hp<=0)mfWin(c);else mfAggro(c)},i*90);}
  else if(id==='exec'){const v=tv('exec'),low=execLow(o.m),[x,y]=monPos(n);
    // лезвие падает 0,12 с — цифры, брызги и стоп-кадр в миг удара
    const DL=120;FX.push({k:'guil',x,y,t0:now});mfHit(o,false,{k:low?(v===1?3.5:3):1,l:t.n,noArc:1,dl:DL,after:(q,s)=>{if(s.miss)return;const kill=q.m.hp<=0;
      if(kill&&notGrey(q.m)){if(v===2)heal(.15);if(v===0&&now>=tkExR){tkExR=now+5000;if(S.tcd)S.tcd.exec=0;setTimeout(()=>techSay(Lx('Казнь снова готова'),'#ff9a5a'),DL+60)}}
      setTimeout(()=>{if(!inRaid())return;const t2=performance.now();fxSpray(x,y,q.m,low?18:10,0,.4);if(low){FX.push({k:'shk',a:.8,t0:t2});if(!RM)mfStop=Math.max(mfStop,t2+(kill?170:110))}},DL)}})}
  else if(id==='heavy'){const[x,y]=monPos(n),dx=x-S.hx,dy=y-S.hy,dl=Math.hypot(dx,dy)||1;S.face=dx<0?-1:1;mfAggro(n);
    // «Мощный удар» (двуручное): тяжёлый удар ×1,5, враг отлетает на клетку; кого не сдвинуть — сбит замах
    FX.push({k:'hsw',dx:dx/dl,dy:dy/dl,t0:now},{k:'shk',a:.6,t0:now+60});
    mfHit(o,false,{k:1.5,l:t.n,dl:60,after:(q,s)=>{if(s.miss)return;setTimeout(()=>{const c=mfCellM(q.m);if(c<0||!inRaid()||q.m.hp<=0)return;
      if(!q.m.boss&&(STAND[q.m.id]||0)>=.5){q.m.wu=0;q.m.at=performance.now()+monCd(q.m)*1000;FX.push({k:'mtxt',o:q,t:Lx('замах сбит'),col:'#9cc2f0',t0:performance.now()+80,up:.35})}
      else knockMon(c,q,0)},40)}})}
  else if(id==='crush'){// замах вверх (герой привстаёт), удар сверху: трещины в полу, осколки брони
    const dur=230;stopMove();tpath=null;mfNext=now+dur+20;mfHero();S.face=monPos(n)[0]<S.hx?-1:1;fxJump(S.px,S.py,dur,.38);
    setTimeout(()=>{if(!inRaid()||H_().hp<=0)return;mfNext=0;const t2=performance.now(),c=mfCellM(o.m);
      if(c>=0&&S.obj[c]===o&&mfNear(c)){const[x,y]=monPos(c);FX.push({k:'crater',x,y:y+.32,t0:t2,R:.85,L:crackRays(.85,7)});fxDust(x,y+.35,10);
        const v=tv('crush'),bh=(()=>{const X=c%W+Math.sign(c%W-S.px),Y=((c/W)|0)+Math.sign(((c/W)|0)-S.py),q=Y*W+X;return X>=0&&Y>=0&&X<W&&Y<H&&S.obj[q]&&S.obj[q].k==='mon'?q:-1})();
        mfHit(o,false,{k:v===1?2.6:2,l:t.n,pierce:1,after:(q,s)=>{if(s.miss)return;
          if(v===2&&q.m.hp>0){const c2=mfCellM(q.m);if(c2>=0)knockMon(c2,q)}
          // «Ударная волна»: враг за целью получает ×0,6 сквозь броню
          if(v===0&&bh>=0){const p=S.obj[bh];const s2=techSide(bh,.6,t.n,80,'mag');if(s2){if(p.m.hp<=0)mfWin(bh);else mfAggro(bh)}}const P=[];for(let i=0;i<10;i++)P.push({vx:(Math.random()-.5)*2.6,vy:-.5-Math.random()*1.5,c:['#c8ccd4','#8a929c','#f0f4f8','#5a6068'][i%4]});
          FX.push({k:'deb',x,y,P,t0:t2},{k:'shk',a:.9,t0:t2});if(!RM)mfStop=Math.max(mfStop,t2+120)}})}
      else{mfHero();FX.push({k:'crater',x:S.hx+S.face*.5,y:S.hy+.35,t0:t2,R:.45,L:crackRays(.45,5)},{k:'shk',a:.5,t0:t2});fxDust(S.hx+S.face*.5,S.hy+.35,8)}
      try{navigator.vibrate&&navigator.vibrate([10,30,50])}catch(e){}},dur)}
  else if(id==='rend'){const[x,y]=monPos(n),v=tv('rend'),bd=()=>Math.max(2,Math.round(power()*.35*(v===1?1.6:1))),bleed=q=>{const B=bldOf(q.m);q.m.bl={left:3,d:bd(),next:now+1000};q.m.wkT=now+6000;FX.push({k:'mtxt',o:q,t:B.w,col:B.c[1],t0:now+140,up:.35})};
    mfHit(o,false,{k:1,l:t.n,noArc:1,after:(q,s)=>{if(s.miss)return;const B=bldOf(q.m);FX.push({k:'rslash',x,y,t0:now,col:q.m.id==='skel'?'#8a8070':B.c[0]});fxSpray(x,y,q.m,14,(x-S.hx)*.8,(y-S.hy)*.8);
      if(q.m.hp>0)bleed(q)}});
    // «Двойная рана»: второй враг вплотную к герою — тоже удар и кровотечение
    if(v===0){const L=near();if(L.length){const i=L[0],q=S.obj[i],s2=techSide(i,1,t.n,60);if(s2){if(q.m.hp<=0)mfWin(i);else{mfAggro(i);if(!s2.miss)bleed(q)}}}}}
  else if(id==='sunder'){const[x,y]=monPos(n);mfHit(o,false,{k:1,l:t.n,after:(q,s)=>{if(s.miss)return;const P=[[0,-.45]];let cx=0;for(let i=1;i<=5;i++){cx+=(i%2?1:-1)*(.08+Math.random()*.08);P.push([cx,-.45+i*.18])}
      const D=[];for(let i=0;i<12;i++)D.push({vx:(Math.random()-.5)*2.8,vy:-.4-Math.random()*1.4,c:['#c8ccd4','#8a929c','#f0f4f8','#ff9a5a'][i%4]});FX.push({k:'sundfx',x,y,P,t0:now},{k:'deb',x,y,P:D,t0:now+60});
      const v=tv('sunder');if(q.m.hp>0){q.m.sund=now+(v===1?9000:6000);q.m.sundK=v===1?.25:.5;FX.push({k:'mtxt',o:q,t:Lx('броня треснула'),col:'#ff9a5a',t0:now+120,up:.35})}
      // «Раскол строя»: броня трескается и у врагов вплотную к цели
      if(v===0){const c=mfCell(q);if(c>=0)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=c%W+i,Y=((c/W)|0)+j,p=S.obj[Y*W+X];if((i||j)&&X>=0&&Y>=0&&X<W&&Y<H&&p&&p.k==='mon'&&p.m.hp>0){p.m.sund=now+6000;p.m.sundK=.5;FX.push({k:'mtxt',o:p,t:Lx('броня треснула'),col:'#ff9a5a',t0:now+160,up:.35})}}}
      // «Трофейная броня»: половина сбитой брони — тебе на 6 с
      if(v===2&&q.m.def>0){tkArmT=now+6000;tkArmV=Math.round(q.m.def*4*.5);techSay(Lt`броня +${tkArmV}`,'#ff9a5a')}}})}
  else if(id==='stun'){const v=tv('stun');mfHit(o,false,{k:1,l:t.n,after:(q,s)=>{const c=mfCell(q);if(!s.miss&&c>=0){const ms=stunHit(c,q,1.5);const[x,y]=monPos(c);fxBonk(x,y-.32);
      // «Тяжёлый звон»: +1 с (Стражу +0,5 с); привыкание считается от нового конца
      if(v===1&&ms>0){const add=q.m.boss?500:1000;q.m.stunT+=add;q.m.drT+=add;if(q.m.at)q.m.at+=add;const ch=CH().find(z=>z.n===c);if(ch)ch.w=Math.max(ch.w||0,(q.m.stunT-performance.now())/1000)}
      // «Передышка»: пока цель оглушена — лечение 2% в секунду (techTick)
      if(v===2&&ms>0&&notGrey(q.m))tkStH={m:q.m,next:performance.now()+1000};
      // «Звон»: соседи цели оглушены вдвое короче (без привыкания цели)
      if(v===0)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=c%W+i,Y=((c/W)|0)+j,p=S.obj[Y*W+X];if((i||j)&&X>=0&&Y>=0&&X<W&&Y<H&&p&&p.k==='mon'&&p.m.hp>0){stunHit(Y*W+X,p,.75);mfAggro(Y*W+X)}}}}})}
  else if(id==='whirl'){const v=tv('whirl'),side=v===1?[]:v===0?(()=>{mfHero();const L=[];for(let i=0;i<W*H;i++){const q=S.obj[i];if(!q||q.k!=='mon'||i===n||S.seen[i]!==2)continue;const[x,y]=monPos(i);if(Math.hypot(x-S.hx,y-S.hy)<=2.3&&los(S.px,S.py,i%W,(i/W)|0))L.push(i)}return L})():near(),dur=380;if(v===2){tkDrT=now+2000+dur;techSay(Lx('заслон'),'#8ec8ff')}mfHero();const[tx,ty]=monPos(n),a0=Math.atan2(ty-S.hy,tx-S.hx)-.6;FX.push({k:'hspin',t0:now,dur},{k:'wring',t0:now,dur,a0});
    // каждый враг получает удар, когда до него доходит клинок; отлетает от героя
    const dl=i=>{const[x,y]=monPos(i);let a=Math.atan2(y-S.hy,x-S.hx)-a0;while(a<0)a+=Math.PI*2;return Math.min(dur,a/(Math.PI*2.2)*dur)};
    const kb=(q,d)=>setTimeout(()=>{const c=mfCellM(q.m);if(c>=0&&q.m.hp>0&&!q.m.boss&&inRaid())knockMon(c,q,1,1)},d+30);
    mfHit(o,false,{k:v===1?2.4:1.2,l:t.n,noArc:1,dl:dl(n),after:(q,s)=>{if(!s.miss)kb(q,dl(n))}});
    for(const i of side){const q=S.obj[i],d=dl(i);const s=techSide(i,1.2,t.n,d);if(!s)continue;if(q.m.hp<=0){mfWin(i);continue}mfAggro(i);if(!s.miss)kb(q,d)}
    try{navigator.vibrate&&navigator.vibrate([20,40,20,40,30])}catch(e){}}
  else if(id==='quake'){// прыжок на месте и удар в пол: волна идёт кольцом, все рядом получают удар, когда до них дошла волна, и оглушены
    const dur=280;stopMove();tpath=null;mfNext=now+dur+20;fxJump(S.px,S.py,dur,.6);
    setTimeout(()=>{if(!inRaid()||H_().hp<=0)return;mfNext=0;mfHero();const t2=performance.now(),k=.6,hx=S.hx,hy=S.hy,R=1.5;
      FX.push({k:'qwave',x:hx,y:hy+.3,t0:t2,R},{k:'crater',x:hx,y:hy+.32,t0:t2,R:1.5,L:crackRays(1.5,10)},{k:'shk',a:1,t0:t2});fxDust(hx,hy+.35,14);if(!RM)mfStop=Math.max(mfStop,t2+120);
      const v=tv('quake'),dl=i=>{const[x,y]=monPos(i);return Math.max(0,Math.hypot(x-hx,y-hy)-.35)/R*450},c=mfCellM(o.m),
        inR=i=>{if(v===0){const[x,y]=monPos(i);return Math.hypot(x-hx,y-hy)<=2.3&&S.seen[i]===2&&los(S.px,S.py,i%W,(i/W)|0)}return mfNear(i)},
        crack=q=>{if(v===2&&q.m.hp>0){slowMon(q.m,Math.round(3000*standK(q.m)));FX.push({k:'mtxt',o:q,t:Lx('замедлен'),col:'#9fe0ff',t0:performance.now()+300,up:.55})}};
      if(c>=0&&S.obj[c]===o&&mfNear(c))mfHit(o,false,{k:v===1?2:k,l:t.n,noArc:1,dl:dl(c),after:(q,s)=>{const c2=mfCell(q);if(c2>=0&&q.m.hp>0){stunHit(c2,q,1,1);if(!s.miss)crack(q)}}});
      if(v!==1)for(let i=0;i<W*H;i++){const q=S.obj[i];if(!q||q.k!=='mon'||q===o||!inR(i))continue;const s=techSide(i,k,t.n,dl(i));if(!s)continue;if(q.m.hp<=0){mfWin(i);continue}mfAggro(i);stunHit(i,q,1,1);if(!s.miss)crack(q)}
      try{navigator.vibrate&&navigator.vibrate([40,30,80])}catch(e){}},dur)}
  return true}
// враг бьёт героя: «Стена» гасит удар, «Парирование» отбивает и бьёт в ответ. true — удар не прошёл
function techDef(n,o){const now=performance.now();
  if(now<tkWall){techSay(Lx('стена'),'#9cc2f0');const otp=!o.m.dummy&&trBlock();fxBlock(n,otp?TR_COL:'#9cc2f0',1);if(!o.m.dummy)insBlk(o);return true} /* «Стена» — блок щита: запускает вставку «отбил удар щитом» и черту «Ответ» (её предел — раз в 4 сек.) */
  if(now<tkParry){tkParry=0;mfHero();const[x,y]=monPos(n),dx=x-S.hx,dy=y-S.hy,dl=Math.hypot(dx,dy)||1;
    FX.push({k:'clang',x:S.hx+dx/dl*.5,y:S.hy+dy/dl*.5,t0:now},{k:'shk',a:.6,t0:now},{k:'tban',t:Lx('Парировал!'),col:heroTr('otv')?TR_COL:'#ffe066',t0:now});if(!RM)mfStop=Math.max(mfStop,now+140);if(heroTr('otv')&&S.tcd&&S.tcd.parry){S.tcd.parry=Math.min(S.tcd.parry,Date.now()+TR_K.otvCd);trTip('otv')}
    const v=tv('parry'),s=strike((v===1?3:v===0?1.2:2)*clothK(),Lx('Ответный удар'),o.m);if(!s.miss)sealHit(o,0);FX.push({k:'hsw',dx:dx/dl,dy:dy/dl,t0:now+140},{k:'thr',x0:S.hx,y0:S.hy,x1:x,y1:y,col:'#ffe066',t0:now+150},{k:'mhit',o,t0:now+160,miss:!!s.miss,cr:!!s.cr},{k:'mtxt',o,t:s.miss?Lx('уклон'):s.pop[0],col:'#ffd36a',big:true,t0:now+170});
    if(v===2){const h=H_(),hl=Math.max(1,Math.round(maxHp()*.08));h.hp=Math.min(maxHp(),h.hp+hl);FX.push({k:'htxt',dx:0,t:'+'+hl,col:'#7ee07a',t0:now+200})}
    if(v===0)for(let i=0;i<W*H;i++){const q=S.obj[i];if(!q||q.k!=='mon'||q===o||q.m.hp<=0||!mfNear(i))continue;const s2=techSide(i,1.2,Lx('Ответный удар'),160);if(!s2)continue;if(q.m.hp<=0)mfWin(i);else mfAggro(i)}
    try{navigator.vibrate&&navigator.vibrate([30,30,60])}catch(e){}if(o.m.hp<=0)mfWin(n);return true}
  return false}
// каждый кадр: кровотечение на врагах
// приём, нажатый, пока оружие ещё не готово после удара: запоминается и срабатывает сам (ждёт до 2,5 с)
let tkQ=null;
function techTick(now){tgTick(now);if(tkStH){const m=tkStH.m;if(!(m.stunT>now)||m.hp<=0||!inRaid())tkStH=null;else if(now>=tkStH.next){tkStH.next+=1000;heal(.02)}}
  if(tkHideV>=0&&now>=tkHide)hideExit(now);if(tkQ){if(now-tkQ.t0>2500||!inRaid()){tkQ=null;tkSig=''}else if(now>=mfNext){const id=tkQ.id;tkQ=null;tkSig='';techUse(id)}}
  dotTick(now)}
// кровотечение и горение: урон раз в секунду (общее для игры и бота); true — кто-то погиб (за раз — один)
function dotTick(now){
  for(let n=0;n<W*H;n++){const o=S.obj[n];if(!o||o.k!=='mon'||!o.m.bl)continue;const b=o.m.bl;if(now<b.next)continue;
    o.m.hp-=b.d;FX.push({k:'mtxt',o,t:'−'+b.d,col:'#e2483f',t0:now});tgCup(o.m,b.d);b.left--;b.next=now+1000;if(b.left<=0)delete o.m.bl;if(o.m.hp<=0){o.m.byBl=1;mfWin(n);return true}}
  // 6в: горение — урон раз в секунду, оранжевая цифра
  for(let n=0;n<W*H;n++){const o=S.obj[n];if(!o||o.k!=='mon'||!o.m.brn)continue;const b=o.m.brn;if(now<b.next)continue;
    o.m.hp-=b.d;FX.push({k:'mtxt',o,t:'−'+b.d,col:'#ff8a3a',t0:now});b.left--;b.next=now+1000;if(b.left<=0)delete o.m.brn;if(o.m.hp<=0){o.m.byBurn=1;mfWin(n);return true}}
  return false}
// кнопки приёмов (не больше 4): дугой вокруг «Удара»
const tkB=document.createElement('div');tkB.id='tkB';$('#view').append(tkB);
// приёмы и «Вспышка» — по отпусканию пальца внутри кнопки (relBtn); «Вспышка» первые 0,3 с после появления не нажимается
let tkSig='',tkPr=null;
relBtn(tkB,t=>t.closest&&t.closest('button[data-t]'),k=>tkB.querySelector(`button[data-t="${k}"]`),k=>k==='brk'?(performance.now()-brkShown>=BRK_GUARD&&brkUse()):techUse(k),k=>{tkPr=k;tkSig='';if(!k)tkNameOff()},tkName);
function techUi(){if(tkB._rc)tkB._rc();if(!tkTipOk&&performance.now()>tkTipN){tkTipN=performance.now()+300;setTimeout(techTip,0)}const show=inRaid()&&MF()&&!atkB.hidden,L=show?techList():[],now=performance.now();let sig;
  const hot=t=>!!(t.hot&&techCd(t.id)<=0&&t.hot());sig=L.map(t=>t.id+':'+Math.ceil(techCd(t.id)*4)+(t.hit&&now<mfNext?'w':'')+(hot(t)?'h':'')+(tkQ&&tkQ.id===t.id?'q':'')+(tkPr===t.id?'p':'')).join(',')+(tkPr==='brk'?'P':''),bk=show?brkBtn():{h:'',s:''};sig+='|'+bk.s+(sealOn('o_seal')?'o':'');if(sig===tkSig)return;tkSig=sig;
  const os=sealOn('o_seal');tkSet(L.map((t,i)=>{const cd=techCd(t.id),p=cd>0?1-cd/(tkCdMs(t)/1000):1,[pr,pb]=tkPos(i),pos=`right:${pr}px;bottom:${pb}px`;
    return `<button data-t="${t.id}" class="${cd>0?'cd':''}${os?' os':''}${hot(t)?' hot':''}${tkQ&&tkQ.id===t.id?' q':''}${tkPr===t.id?' pr':''}" style="${pos};--p:${(p*100).toFixed(0)}%" aria-label="${t.n}">${tkImg(t)}${tv(t.id)>=0?'<i class="tvb">✦</i>':''}${cd>0?`<i class="cdn">${Math.ceil(cd)}</i>`:''}${t.chg?`<i class="cst">${t.chg==='all'?Lx('все'):t.chg}</i>`:''}</button>`}).join('')+bk.h)}
/* боевая панель (блок «Бой», шаг 2, 2026-12-18): у каждого слота своё постоянное место — мышечная память.
   Дуга вокруг «Удара» (его центр — 52 pt от правого и нижнего края), радиус 124, шаг 32°: между кнопками 56 pt ≈12 pt.
   Место 1 дуги — зелье, приёмы 1–3 — выше по дуге, 4-й — слева от зелья; «Вспышка» — своё место слева выше. */
const ARC_R=124,ARC_A0=0,ARC_ST=32*Math.PI/180; // владелец 2026-12-18: правильная дуга R=124 pt от центра «Удара», шаг 32° (промежуток 56-pt кнопок ≈12 pt)
const arcPos=i=>{const th=ARC_A0+i*ARC_ST;return[Math.round(52+ARC_R*Math.cos(th)-28),Math.round(52+ARC_R*Math.sin(th)-28)]};
/* владелец 2026-12-18: зелье навсегда на первом месте дуги, рядом с «Ударом» (кнопка на крайний случай — ближе всех к пальцу, никогда не двигается).
   Приёмы 1–3 — выше по дуге, 4-й — слева от зелья, в линию с «Ударом». Ни одна кнопка не переезжает. Промежутки: приёмы 12 pt, вокруг зелья и «Вспышки» ≥14 pt (случайное нажатие тратит зелье или огонь). */
const tkPos=i=>{const[r,b]=ctlC('tk',i);return[r-28,b-28]}; // место — по раскладке (17a-ctl.js); в прежней: // 4-й — слева от зелья, центр в линию с центром «Удара», 14 pt от зелья
// подписей под кнопками в бою нет (владелец 2026-12-18): названия — в Арсенале и в подсказке при открытии приёма; в бою — по долгому нажатию
function tkName(k,el){const t=TECH.find(x=>x.id===k),nm=k==='brk'?Lx('Вспышка'):t?t.n:'';if(!nm||!el)return;let tip=$('#tkTip');if(!tip){tip=document.createElement('div');tip.id='tkTip';$('#view').append(tip)}
  const v=$('#view').getBoundingClientRect(),r=el.getBoundingClientRect();tip.textContent=nm+(t?' · '+Lt`${t.cd} с`:'');tip.hidden=false;tip.style.right=Math.max(4,Math.round(v.right-(r.left+r.right)/2-tip.offsetWidth/2))+'px';tip.style.bottom=Math.round(v.bottom-r.top+8)+'px'}
const tkNameOff=()=>{const tip=$('#tkTip');if(tip)tip.hidden=true};
/* кнопки обновляются на месте, по data-t: кнопку под пальцем нельзя пересоздавать — иначе отпускание пальца до неё не дойдёт */
function tkSet(html){const tmp=document.createElement('div');tmp.innerHTML=html;const nw=[...tmp.children],keep=new Set(nw.map(b=>b.dataset.t));
  for(const o of [...tkB.children])if(!keep.has(o.dataset.t))o.remove();
  for(const b of nw){const o=tkB.querySelector(`button[data-t="${b.dataset.t}"]`);if(!o){tkB.append(b);continue}
    for(const a of ['class','style','aria-label']){const v=b.getAttribute(a)||'';if((o.getAttribute(a)||'')!==v)o.setAttribute(a,v)}if(o.innerHTML!==b.innerHTML)o.innerHTML=b.innerHTML}}
// раздел «Владение» на Арене: уровни, опыт, приёмы и бонусы каждого оружия
function masteryHtml(h){
  return '<h2>'+Lx('Владение')+'</h2><p class="hint" style="margin-bottom:4px">'+Lx('Растёт за победы оружием этого вида (щит — если он надет). Опыт зависит от силы врага: за слабых (серая метка) — ничего. Каждый уровень оружия — +1% урона. Оружие, что отстаёт от лучшего больше чем на 5 уровней, учится втрое быстрее.')+'</p>'
  +MAST.map(([k,n,e,per])=>{const l=mLvl(k),[x,nx]=mXp(k),r=mRank(k);
    const tl=TECH.filter(t=>tOf(t,k)).map(t=>`<span class="tch${l>=t.lv?' on':''}">${t.n}${t.w==='th'?' ('+Lx('двуруч.')+')':''} <i>${l>=t.lv?'✓':t.lv}</i></span>`).join(''),nt=TECH.find(t=>tOf(t,k)&&l<t.lv),ct=mxCatch(k)>1;
    return `<div class="row"><div><b>${n} · ${Lx('уровень')} ${l} / 30</b><small>${Lx('бонус')}: ${e} — ${r?Lt`ступень ${r} из 3`:Lx('с 10-го уровня')} (${per}${Lx(' за ступень')})</small><div class="tchs">${tl}</div>${nt||ct?`<small class="nxt">${nt?Lt`Дальше: «${nt.n}» — через ${nt.lv-l} ур.`:''}${nt&&ct?' · ':''}${ct?Lx('догоняет: опыт ×3'):''}</small>`:''}<div class="xp" style="margin-top:4px"><i style="width:${l>=30?100:Math.min(100,x/nx*100)}%"></i></div></div></div>`}).join('')
  +(MF()?'':'<h2>'+Lx('Приёмы')+'</h2>'+SKILLS.map(k=>Lt`<div class="row"><div><b style="${h.lvl<k.lvl?'opacity:.5':''}">${k.name}</b><small>${k.info} · перезарядка ${k.cd} с${h.lvl<k.lvl?Lt` · откроется на ${k.lvl}-м уровне`:''}</small></div></div>`).join('')+'<p class="hint">'+Lx('Это приёмы боя на экране. В бою на карте приёмы дают уровни владения.')+'</p>')}
