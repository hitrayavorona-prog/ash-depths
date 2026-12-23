/* ---------- buffs & potions ---------- */
const BUFF={spd:[15,Lx('Стремительность'),Lx('быстрее шаг, легче побег'),'wind'],mgt:[20,Lx('Ярость'),Lx('удары на 35% сильнее'),'burst']};
const buff=k=>S&&S.bf&&S.bf[k]>Date.now();
const POTS=[['potion',Lx('Зелье лечения'),Lx('лечит 40% здоровья; следующее — через 10 с'),0],['ps',Lx('Зелье стремительности'),Lx('15 с, до конца рубежа: шаг в 1,5 раза быстрее, побег +15%'),1],['pm',Lx('Зелье ярости'),Lx('20 с, до конца рубежа: удары на 35% сильнее'),2]];
const potCount=h=>(h.potions||0)+(h.ps||0)+(h.pm||0);
function drinkElixir(k,inFight){const h=H_(),b=k==='ps'?'spd':'mgt';if(!h[k])return false;h[k]--;S.bf=S.bf||{};S.bf[b]=Date.now()+BUFF[b][0]*1000;/* не складываются: второе зелье обновляет срок (блок «Сроки») */
  const t=Lt`Ты выпил зелье: «${BUFF[b][1]}» на ${BUFF[b][0]} секунд, до конца рубежа — ${BUFF[b][2]}.`;if(!inFight)say(t);floatTxt(BUFF[b][1]+'!','#9fd0ff');hud();save();return t}
function potMenu(inFight){const h=H_(),mh=maxHp(),pc=k=>k==='potion'?h.potions:h[k],opts=POTS.filter(p=>pc(p[0])>0);
  if(!opts.length)return;
  const pr=potReady();if(opts.length===1&&opts[0][0]==='potion')return inFight?fightDrink('potion'):drink(false);
  // зелье пьётся нажатием на его строку (кнопок под каждое зелье нет — просьба автора)
  const use=p=>inFight?fightDrink(p[0]):p[0]==='potion'?drink(false):drinkElixir(p[0],false),off=p=>p[0]==='potion'&&!pr;
  dialog(Lx('Зелья'),Lt`<p>Что выпить?${inFight?Lx(' Глоток займёт ход — враг успеет ударить.'):''}${pr?'':Lt` Зелье лечения можно выпить через ${potWait(inFight)}: два подряд организм не примет.`}</p>`+'<p class="hint">'+Lx('Нажми на зелье, чтобы выпить.')+'</p>',[[Lx('Отмена')]]);$('#dK button').classList.remove('main');
  $('#dB').insertAdjacentHTML('beforeend',opts.map((p,i)=>`<div class="row potr${off(p)?' off':''}" role="button" tabindex="0" data-pi="${i}"><canvas class="ic" width="88" height="88" data-pot="${p[3]}"></canvas><div><b>${p[1]} ×${pc(p[0])}${off(p)?' · '+potWait(inFight):''}</b><small>${p[2]}</small></div></div>`).join(''));
  $('#dB').onclick=e=>{const r=e.target.closest('.potr');if(!r||r.classList.contains('off'))return;$('#dlg').hidden=true;use(opts[+r.dataset.pi])};
  $('#dB').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){const r=e.target.closest('.potr');if(r){e.preventDefault();r.click()}}};
  $('#dB').querySelectorAll('canvas[data-pot]').forEach(cv=>{const c=cv.getContext('2d');c.drawImage(sprite('potion',+cv.dataset.pot,88),0,0,88,88)})}
function fightDrink(k){if(!F||F.over)return;let line;
  if(k==='potion'){const v=drink(true);if(!v)return;pop('#sH','+'+v,'h');line=Lt`<span class="heal">Ты пьёшь зелье: +${v} здоровья.</span>`}
  else{const t=drinkElixir(k,true);if(!t)return;line=`<span class="heal">${t}</span>`}
  F.r++;entry(Lx('Раунд ')+F.r,line+enemyHits());after()}
/* ---------- loot on the floor ---------- */
const LOOTN={gold:[Lx('Золото'),Lx('монеты в рюкзак')],potion:[Lx('Зелье лечения'),Lx('лечит 40% здоровья')],ps:[Lx('Зелье стремительности'),Lx('15 с, до конца рубежа: шаг в 1,5 раза быстрее, побег +15%')],pm:[Lx('Зелье ярости'),Lx('20 с, до конца рубежа: удары на 35% сильнее')],food:[Lx('Паёк еды'),Lx('пригодится в убежище')],oil:[Lx('Фляга масла'),Lx('факел +25')],picks:[Lx('Отмычка'),Lx('для запертых сундуков')]};
const lootName=L=>L.t==='gear'?L.it.name:L.t==='gold'?Lt`${L.v} золота`:L.t==='mat'?`${MATN[L.k][0]} ×${L.c||1}`:(L.c>1?`${LOOTN[L.t][0]} ×${L.c}`:LOOTN[L.t][0]);
const lootCol=L=>L.t==='gear'?RAR[L.it.r||0].c:L.t==='mat'?MATN[L.k][1]:L.t==='gold'?'#e3b14c':L.t==='ps'?'#6aa8ff':L.t==='pm'?'#ff8a3d':L.t==='potion'?'#ff5a4f':'#d8d0c4';
const LCV={};
function lootSpr(L){if(L.t==='gear'){const k=L.it.id;if(!LCV[k]){const cv=document.createElement('canvas');cv.width=cv.height=96;itemIcon(cv,L.it);LCV[k]=cv}return LCV[k]}
  if(L.t==='mat'){const k='m:'+L.k;if(!LCV[k]){const cv=document.createElement('canvas');cv.width=cv.height=96;matIcon(cv,L.k);LCV[k]=cv}return LCV[k]}
  return L.t==='potion'?sprite('potion',0):L.t==='ps'?sprite('potion',1):L.t==='pm'?sprite('potion',2):sprite(L.t==='picks'?'pick':L.t)}
/* предел зелий как у колчана: сверх кладовой не унести — остаток лежит на полу; возвращает, сколько не взято */
function potFull(){if(S.rs){if(S.rs.pf)return;S.rs.pf=1}/* «полно» — один раз, пока не выпил */floatTxt(Lt`Зелий полно: ${potMax()}/${potMax()}`,'#ff8a80');if(!S.home.potCapTip){S.home.potCapTip=1;hint(Lx('Больше зелий не унести. Выпей своё — и найденное можно будет подобрать: оно останется лежать здесь. Предел растёт с Кладовой в лагере.'),Lx('зелий больше не унести'))}}
function grantLoot(L){const h=H_(),b=S.bag;let left=0;
  if(L.t==='potion'){const c=L.c||1,g=Math.max(0,Math.min(c,potMax()-(h.potions||0)));left=c-g;if(!g){potFull();return left}if(left)L={...L,c:g};h.potions+=g}
  else if(L.t==='gold')b.gold+=L.v;else if(L.t==='ps'||L.t==='pm')h[L.t]=(h[L.t]||0)+(L.c||1);
  else if(L.t==='food')b.food+=L.c||1;else if(L.t==='oil')S.torch=Math.min(100,S.torch+25);else if(L.t==='picks')S.picks=(S.picks||0)+(L.c||1);else if(L.t==='gear')b.items.push(L.it);else if(L.t==='mat'){if(!b.mat)b.mat={};b.mat[L.k]=(b.mat[L.k]||0)+(L.c||1)}
  floatTxt('+ '+lootName(L),lootCol(L));if(left)potFull();hud();save();return left}
function chestFx(n,s,v){FX.push({k:'copen',n,s,v,t0:performance.now()});try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}}
function dropNear(n,it){const L={k:'loot',L:{t:'gear',it}};if(!S.obj[n]){S.obj[n]=L;return}for(const[dx,dy]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const q=n+dy*W+dx;if(q>=0&&q<W*H&&!S.t[q]&&!S.obj[q]&&q!==S.py*W+S.px){S.obj[q]=L;return}}S.bag.items.push(it)}
/* находки над героем (блок «Бой», шаг 3): 1,8 с; однотипное подряд («+3 золота», «+5 золота») складывается в одну надпись */
function floatTxt(t,col){const now=performance.now(),m=/^\+\s?(\d+)\s(.+)$/.exec(t);
  if(m){const f=FX.find(f=>f.k==='txt'&&f.sfx===m[2]&&now-f.t0<1200);if(f){f.n+=+m[1];f.t='+'+f.n+' '+m[2];f.t0=Math.max(f.t0,now-300);return}}
  FX.push(Object.assign({k:'txt',t,col,t0:now+FX.filter(f=>f.k==='txt'&&now-f.t0<300).length*260},m?{sfx:m[2],n:+m[1]}:{}))}
function spill(n0,list){const P=S.py*W+S.px,seen=new Set([n0]),q=[[n0,0]],c=[];
  while(q.length){const[n,d]=q.shift();if(n!==n0&&n!==P&&!S.obj[n]&&!(n%W===S.ex&&((n/W)|0)===S.ey)&&!(n%W===S.ox&&((n/W)|0)===S.oy))c.push(n);if(d>=3)continue;
    for(const[dx,dy]of D4){const x=n%W+dx,y=((n/W)|0)+dy;if(x<0||y<0||x>=W||y>=H)continue;const m=y*W+x;if(S.t[m]||seen.has(m))continue;seen.add(m);q.push([m,d+1])}}
  const now=performance.now();list.forEach((L,i)=>{const t=c.shift();if(t===undefined){grantLoot(L);return}S.obj[t]={k:'loot',L};S.seen[t]=2;FX.push({k:'fly',from:n0,to:t,L,t0:now+120+i*110})});save()}
// короткие подписи над добычей на карте (в свете факела): длинные «Фляга масла» налезали бы друг на друга после сундука; у вещей подписи нет — у них карточка
const LSHORT={potion:Lx('Зелье'),ps:Lx('Стремит.'),pm:Lx('Ярость'),food:Lx('Паёк'),oil:Lx('Масло'),picks:Lx('Отмычка')};
function lootShort(L){return L.t==='gold'?'+'+L.v:L.t==='gear'?'':L.t==='mat'?'+'+(L.c||1):LSHORT[L.t]||''}
function lootCard(n){const o=S.obj[n];if(!o||o.k!=='loot')return;const L=o.L,near=Math.hypot(S.hx-(n%W+.5),S.hy-(((n/W)|0)+.5))<=2.6;
  if(o.rsc){if(near)rscTake(n);else say(Lx('Подойди ближе и забери вещь. После этого ты сразу выйдешь к Воротам фронта.'));return} /* спасательная вылазка */
  if(L.t==='gear')return itemCard('g:'+n);
  dialog(lootName(L),`<canvas class="ic" id="icb" width="192" height="192" style="width:96px;height:96px;margin:0 auto 10px;display:block;border-color:${lootCol(L)}"></canvas><p style="text-align:center">${L.t==='mat'?MATN[L.k][2]+Lx(' — материал для кузницы'):LOOTN[L.t][1]}.</p>${near?'':Lx('<p style="text-align:center;color:var(--dim)">Подойди ближе, чтобы взять.</p>')}`,
    near?[[Lx('Взять'),()=>{if(S.obj[n]!==o)return;S.obj[n]=null;const left=grantLoot(L);if(left){L.c=left;S.obj[n]=o}}],[Lx('Оставить')]]:[[Lx('Закрыть')]]);
  const c=$('#icb').getContext('2d');c.drawImage(lootSpr(L),0,0,192,192)}
let PEND=[];
const monSrc=m=>!m?'mon':m.boss?'boss':m.legend?'leg':m.id==='mimic'?'mimic':m.deep?'deep':m.elite?'elite':'mon';
function dropG(force,n,cut){const it=srcDo(monSrc(typeof F!=='undefined'&&F&&F.m),()=>rollItem(force)),M=cut?gearCut(it):null;
  if(M){M.forEach(L=>PEND.push({n,L}));return Lt`${M.map(lootName).join(', ')} — упало на землю.`}
  PEND.push({n,L:{t:'gear',it}});return Lt`«${it.name.replace(/[«»]/g,'')}» [${RAR[it.r||0].n}] — упало на землю.`}
/* Поток вещей (шаг 2 дорожной карты, 2026-12-21; docs/design/items-system.md §1): элита и запертые сундуки давали 75–85% вещей, 95% из них уходили
   торговцу, не надетыми. Теперь обычная или редкая вещь отсюда с долей GCUT(рубеж) приходит материалом — тем, что дал бы её разбор.
   Цель: обычная вылазка 1–3 вещи, глубокая 3–5, удача — больше (потолка нет). Эпические и уникальные не трогаем: их частота — шаги 4 и 7. */
const GCUT=f=>Math.min(.9,.4+(f||0)*.01);
function gearCut(it){if(!it||(it.r||0)>1||Math.random()>=GCUT(S.floor))return null;const o=salvOut(it); /* ровно то, что дал бы разбор (без бросков с шага 4а) */
  return MATK.filter(k=>o[k]).map(k=>({t:'mat',k,c:o[k]}))}
function flushPend(){if(!PEND.length||!inRaid())return PEND=[];const g={};PEND.forEach(x=>(g[x.n]=g[x.n]||[]).push(x.L));PEND=[];for(const n in g)spill(+n,g[n])}
const ptsBox=h=>Lx('<div class="ptsbox off"><b>+1</b><span>Характеристики растут сами: каждый уровень +1 к каждой.</span></div>');
function perkIcons(root){root.querySelectorAll('canvas[data-pi]').forEach(cv=>ticoDraw(cv,cv.dataset.pi))}
/* Свободный выбор талантов (владелец 2026-12-18: ORCDELVE — ММО-РПГ, герой на годы): берёшь любой доступный талант; легендарный — после 3 талантов
   своей школы. Окно «Новый талант!» показывает 3 совета без случайности: под оружие (связка с оружием/щитом, сначала свои школы), под билд
   (открытый легендарный, иначе следующий талант главной школы), новая школа (школа без талантов, по кругу; сначала талант под оружие, иначе боевой);
   без повторов, не хватает — «ещё вариант». «Все таланты» — сетка 6 школ. Тройки и переброска убраны. */
function schoolCnt(h,sc){return (h.perks||[]).filter(id=>{const p=perkOf(id);return p&&p[3]===sc&&p[4]!=='leg'}).length}
function perkAvail(h,id){const p=perkOf(id);return !!p&&!(h.perks||[]).includes(id)&&(p[4]!=='leg'||schoolCnt(h,p[3])>=3)}
/* Печать работает с оружием, только когда у героя уже открыт приём, от которого она срабатывает (владелец 2026-12-19: ложная подсказка обманывает):
   печати школ — от удара приёмом или от удара после «Теневого шага» (кинжал, 5-е владение; до 2026-12-20 здесь ошибочно считалось 25-е — «Вспороть»), печать Ордена — от любого приёма */
const sealSrcT=t=>t.hit||t.id==='shstep'; // приёмы, после которых печать школы срабатывает
function sealWorks(id,k){const p=perkOf(id);if(!p||p[4]!=='seal')return true;const ts=TECH.filter(t=>t.w===k&&techOpen(t));return id==='o_seal'?ts.length>0:ts.some(sealSrcT)}
/* Совет только тому таланту, которым герой уже может воспользоваться (владелец 2026-12-19): печати — при приёме, от которого они срабатывают;
   Связка, Первый в строю, Мастер приёмов — при любом открытом приёме. В «Все таланты» такой талант берётся свободно, с предупреждением */
const TK_NEED=['o_link','o_first','o_leg'];
// таланты, которым нужен эффект от другого источника: без него в советы не идут, в описании — что нужно
const sealLive=id=>{const h=H_();return !!h&&h.seal===id&&has(id)&&tkReady(id)};
const bleedSrc=()=>sealLive('b_seal')||has('b_leg')||wKind()==='axe'&&(techOpen(TECH.find(t=>t.id==='rend'))||mRank('axe')>0)||heroTmN('blood','w')>0;
const fireSrc=()=>sealLive('f_seal')||has('f_leg')||techOpen(TECH.find(t=>t.id==='fireball'))||heroTmAny('ash')>0||heroIns('basalt','first')||heroIns('basalt','kill');
const TK_SRC={b_cup:[bleedSrc,Lx('Нужна кровь: Печать Крови или топор с 5-го владения.')],f_fan:[fireSrc,Lx('Нужен огонь: Печать Огня или «Огненный шар» посоха.')],
  f_coal:[fireSrc,Lx('Нужен огонь: Печать Огня или «Огненный шар» посоха.')],v_reap:[()=>sealLive('v_seal'),Lx('Нужна действующая Печать Пелены.')],
  o_leg:[()=>TECH.filter(t=>techOpen(t)).length>=2,Lx('Нужны 2 открытых приёма.')]};
function tkReady(id){const p=perkOf(id);if(!p)return false;const ks=[wKind(),hasShield()?'shield':null].filter(Boolean);
  if(p[4]==='seal')return ks.some(k=>sealWorks(id,k));if(TK_SRC[id])return TK_SRC[id][0]();if(TK_NEED.includes(id))return TECH.some(t=>techOpen(t));return true}
function tkWarn(id){const p=perkOf(id);if(!p||tkReady(id))return '';if(TK_SRC[id])return `<p class="tw">${TK_SRC[id][1]}</p>`;const ks=[wKind(),hasShield()?'shield':null].filter(Boolean);let best=null;
  for(const k of ks)for(const t of TECH)if(t.w===k&&(p[4]!=='seal'||id==='o_seal'||sealSrcT(t))&&(!best||t.lv<best.lv))best={k,lv:t.lv};
  return best?`<p class="tw">${Lt`Заработает ${WPH[best.k]} на ${best.lv}-м владении.`}</p>`:''}
function wFit(id){const y=TSYN[id];return !!y&&[wKind(),hasShield()?'shield':null].some(k=>k&&y[0].includes(k)&&sealWorks(id,k))}
function perkRec(h){h.perks=h.perks||[];const SC=SCHOOLS.map(x=>x[0]),cnt=k=>schoolCnt(h,k),mine=SC.filter(k=>cnt(k)>0).sort((a,b)=>cnt(b)-cnt(a)||SC.indexOf(a)-SC.indexOf(b)),
    rank=k=>{const i=mine.indexOf(k);return i<0?9:i},A=PERKS.filter(p=>perkAvail(h,p[0])&&tkReady(p[0])),out=[],used=new Set(),
    pick=(L,lab)=>{const p=L.find(p=>!used.has(p[0]));if(p){used.add(p[0]);out.push([p[0],lab])}return !!p},byMine=L=>L.slice().sort((a,b)=>rank(a[3])-rank(b[3]));
  pick(byMine(A.filter(p=>wFit(p[0]))),'w');
  if(!pick(A.filter(p=>p[4]==='leg'),'b')){const top=mine.find(k=>A.some(p=>p[3]===k&&p[4]!=='leg'&&!used.has(p[0])))||(out[0]&&perkOf(out[0][0])[3]);if(top)pick(A.filter(p=>p[3]===top&&p[4]!=='leg'),'b')}
  const st=h.perks.length%SC.length,rot=SC.slice(st).concat(SC.slice(0,st)).filter(k=>!cnt(k)&&!out.some(x=>perkOf(x[0])[3]===k));
  for(const k of rot){const L=A.filter(p=>p[3]===k&&p[4]!=='leg');if(pick(L.filter(p=>wFit(p[0])),'n')||pick(L.filter(p=>p[4]==='fight'),'n')||pick(L,'n'))break}
  while(out.length<3&&pick(byMine(A),'x'));
  return out}
function perkOffer(T){const h=T||H_();h.offer=perkRec(h).map(x=>x[0]);return h.offer}
function perkTake(id,T){const h=T||H_(),p=perkOf(id);if(!p||!h.perkPts||!perkAvail(h,id))return false;h.perks.push(id);h.perkPts--;h.offer=[];delete h.perkBack;if(p[4]==='seal'&&!h.seal)h.seal=id;save();return true}
/* Новый уровень (пункт 8, решение владельца 2026-12-17): в вылазке бой не останавливается — короткая вспышка над героем;
   полный экран с цифрами — в лагере (после итогов вылазки или выхода из долины), один общий за все уровни. Талант выбирается только в лагере. */
function lvFlash(L,perk){floatTxt(Lt`Уровень ${L}!`,'#ffd65a');FX.push({k:'lvl',t0:performance.now()});if(perk)setTimeout(()=>{if(inRaid())floatTxt(Lx('Талант ждёт в лагере'),'#ffe29a')},900)}
const lvSnap=()=>({a:[atkMin(),atkMax()],hp:maxHp(),cr:crit()*100,dg:dodge()*100,bag:bagCap()});
function lvPending(){const o=S.home,h=H_();if(o.lvShown===undefined)o.lvShown=h.lvl;return h.lvl>o.lvShown}
/* Экран нового уровня по ориентиру владельца (2026-12-17): «Уровень 7 → 9!» в рамке с лаврами, сцена лагеря со столбом света и знаменем Ордена,
   «Герой стал сильнее» — только заметные прибавки (крит/уклонение от +1%), не больше 4 строк, рюкзак выделен; «Открыто» — только если есть что выбрать. */
function lvRows(A,B){const r=[],ap=A.a[0]+A.a[1],bp=B.a[0]+B.a[1];
  if(bp-ap>=2)r.push({p:2,ic:'sword',n:Lx('Удар'),a:A.a.join('–'),b:B.a.join('–'),d:'+'+Math.round((bp-ap)/2)});
  if(B.hp-A.hp>=1)r.push({p:3,ic:'heart',n:Lx('Здоровье'),a:A.hp,b:B.hp,d:'+'+(B.hp-A.hp)});
  if(B.cr-A.cr>=1)r.push({p:4,ic:'target',n:Lx('Крит'),a:Math.round(A.cr)+'%',b:Math.round(B.cr)+'%',d:'+'+Math.round(B.cr-A.cr)+'%'});
  if(B.dg-A.dg>=1)r.push({p:5,ic:'wind',n:Lx('Уклонение'),a:Math.round(A.dg)+'%',b:Math.round(B.dg)+'%',d:'+'+Math.round(B.dg-A.dg)+'%'});
  if(B.bag>A.bag)r.push({p:1,ic:'chest',n:Lx('Рюкзак'),a:A.bag,b:B.bag,d:'+'+(B.bag-A.bag),bag:1});
  return r.sort((x,y)=>x.p-y.p).slice(0,4).sort((x,y)=>(x.bag?9:x.p)-(y.bag?9:y.p))}
function lvScreen(next){const o=S.home,h=H_();if(!lvPending())return next&&next();const l0=o.lvShown,l1=h.lvl,d=l1-l0;o.lvShown=l1;save();
  const keep={lvl:h.lvl};STK.forEach(k=>keep[k]=h[k]);h.lvl=l0;STK.forEach(k=>h[k]-=d*ST_UP);const A=lvSnap();Object.assign(h,keep);const B=lvSnap();
  const rows=lvRows(A,B).map((r,i)=>`<div class="lur${r.bag?' bag':''}" style="animation-delay:${.5+i*.35}s">${I(r.ic)}<span>${r.n}</span><s>${r.a}</s><i>→</i><b>${r.b}</b><em>${r.d}</em></div>`).join('');
  const t0=.5+4*.35,open=h.perkPts?`<h3 class="luh" style="animation-delay:${t0}s"><i></i>${Lx('Открыто')}<i></i></h3>
    <div class="luo" style="animation-delay:${t0+.2}s"><canvas class="lu3" width="26" height="18"></canvas><span><b>${Lx('Новый талант')}</b><small>${h.perkPts>1?Lt`Выбери 1 из 3 · выборов: ${h.perkPts}`:Lx('Выбери 1 из 3')}</small></span><button class="main" data-lupk="1">${Lx('Выбрать')}</button></div>`:'';
  const title=Lt`Уровень ${l0} → ${l1}!`;
  dialog(title,`<div class="luu"><canvas id="lvSc"></canvas><div class="lut1"><canvas class="lul" width="16" height="28"></canvas><span>${title}</span><canvas class="lul r" width="16" height="28"></canvas></div></div>
    <div class="lub"><h3 class="luh"><i></i>${Lx('Герой стал сильнее')}<i></i></h3><div class="lut">${rows}</div>${open}</div>`,
    h.perkPts?[[Lx('Позже'),()=>{if(next)next()}]]:[[Lx('Дальше'),()=>{if(next)next()}]]);
  $('#dT').hidden=true;$('#dlg .card').classList.add('lvc');if(h.perkPts){$('#dK button').classList.remove('main');$('#dK button').blur()}
  $('#dB').onclick=e=>{if(e.target.closest('[data-lupk]')){$('#dlg').hidden=true;perkDialog()}};
  $('#dB').querySelectorAll('.lul').forEach(lvLaurel);const c3=$('#dB .lu3');if(c3)lvCards(c3);lvScene($('#lvSc'))}
// лавровая ветвь — пиксели золотом: изогнутый стебель и листья-«капли» по обе стороны (правая — зеркально стилем)
function lvLaurel(cv){const g=cv.getContext('2d'),W0=cv.width,H0=cv.height,seen=new Set(),P=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W0||y>=H0)return;const k=x+','+y;if(seen.has(k)&&c!=='#ffe8a8')return;seen.add(k);g.fillStyle=c;g.fillRect(x,y,1,1)};
  const st=t=>[W0*.72-W0*.42*Math.sin(Math.PI*t*.85),H0-2-(H0-4)*t];
  const leaf=(t,side,len)=>{const[x0,y0]=st(t),[x1,y1]=st(t+.02),tx=x1-x0,ty=y1-y0,tl=Math.hypot(tx,ty);let nx=-ty/tl*side,ny=tx/tl*side;
    const dx=(nx+tx/tl*.9),dy=(ny+ty/tl*.9),dl=Math.hypot(dx,dy),ux=dx/dl,uy=dy/dl;
    for(let u=0;u<=len;u+=.4){const w=Math.sin(Math.PI*u/len)*1.25;for(let v=-w;v<=w;v+=.4)P(x0+ux*u-uy*v,y0+uy*u+ux*v,v<-w*.3?'#ffe8a8':'#e3b14c')}};
  for(let t=0;t<=1;t+=.01){const[x,y]=st(t);P(x,y,'#8a6020')}
  [.1,.28,.46,.64,.82].forEach(t=>leaf(t,1,6));[.19,.37,.55,.73].forEach(t=>leaf(t,-1,4.5));leaf(.97,1,4)}
// иконка «три карты»: фиолетовое свечение, золотая кайма, четырёхлучевая звезда
function lvCards(cv){const g=cv.getContext('2d'),F=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  F(1,4,24,12,'rgba(150,80,220,.22)');[[2,4],[16,4]].forEach(([x,y])=>{F(x,y,8,12,'#c9a24a');F(x+1,y+1,6,10,'#2a1840');F(x+2,y+2,4,8,'#3c2258')});
  F(8,1,10,16,'#ffd65a');F(9,2,8,14,'#2c1a46');F(10,3,6,12,'#3e2462');
  F(12,4,2,10,'#ffe29a');F(9,8,8,2,'#ffe29a');F(11,7,4,4,'#ffe29a');F(12,8,2,2,'#fff6d0')}
/* сцена: ночной лагерь, палатки, костёр слева, столб света за героем, знамя Ордена справа (синее, золотой лавр и меч) */
function lvScene(cv){if(!cv)return;const dp=Math.max(1,devicePixelRatio||1),cw=cv.clientWidth||300,ch=cv.clientHeight||150;cv.width=Math.round(cw*dp);cv.height=Math.round(ch*dp);
  const LW=120,LH=Math.round(120*ch/cw),k=cv.width/LW,off=document.createElement('canvas');off.width=LW;off.height=LH;const g=off.getContext('2d'),o=cv.getContext('2d');
  const F=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},P=(x,y,c)=>F(x,y,1,1,c),gy=Math.round(LH*.8),cx=LW/2;let st=performance.now();
  const fr=now=>{if(!cv.isConnected)return;const t=(now-st)/1000,fl=1+.06*Math.sin(t*7.3)+.04*Math.sin(t*12.1);
    ['#07070f','#0a0a16','#0d0d1c','#111022','#151226'].forEach((c,i,a)=>F(0,Math.floor(gy*i/a.length),LW,Math.ceil(gy/a.length)+1,c));
    for(let i=0;i<26;i++){const x=Math.floor(tHash(i+31)*LW),y=Math.floor(tHash(i+331)*gy*.6);if(Math.sin(t*(.7+tHash(i+7))+i*3)>-.3)P(x,y,i%4?'#2e2c48':'#7a76a0')}
    for(let x=0;x<LW;x++){const hh=LH*.14+LH*.06*(Math.sin(x*.09+1)*.6+Math.sin(x*.23)*.4),y0=Math.round(gy-hh);F(x,y0,1,gy-y0,'#100e18')} // ели и гряда
    for(let i=0;i<9;i++){const x=Math.round(tHash(i+90)*LW),hh=8+Math.round(tHash(i+91)*7);for(let j=0;j<hh;j++){const w=Math.round(j/hh*4);F(x-w,gy-hh+j,w*2+1,1,'#0b0a12')}}
    F(0,gy,LW,LH-gy,'#17110d');
    const tent=(x,w,hh,c0,c1)=>{for(let i=0;i<hh;i++){const hw=Math.round(w/2*i/hh);F(x-hw,gy-hh+i,hw,1,c1);F(x,gy-hh+i,hw,1,c0)}F(x-1,gy-Math.round(hh*.5),2,Math.round(hh*.5),'#1e140c')};
    tent(16,26,15,'#7a6448','#5c4a34');tent(106,24,14,'#7a6448','#5c4a34');
    // столб света: вертикальные полосы, кромки пульсируют
    g.globalCompositeOperation='lighter';for(let x=-9;x<=9;x++){const a=(1-Math.abs(x)/10)**1.3*(.5+.1*Math.sin(t*3+x));g.fillStyle=`rgba(255,200,90,${a.toFixed(3)})`;g.fillRect(Math.round(cx+x),0,1,gy+2)}
    for(let i=0;i<12;i++){const a=Math.PI*1.08+i/11*Math.PI*.84,L=LH;g.strokeStyle=`rgba(255,214,90,${(.12+.06*Math.sin(t*2+i)).toFixed(3)})`;g.lineWidth=1;g.beginPath();g.moveTo(cx,gy);g.lineTo(cx+Math.cos(a)*L*1.4,gy+Math.sin(a)*L);g.stroke()}
    [[26,.06],[16,.09]].forEach(([r,a])=>{g.fillStyle=`rgba(255,130,40,${a})`;const rr=r*fl;for(let y=-rr*.35;y<=rr*.35;y++){const w=rr*Math.sqrt(Math.max(0,1-(y/(rr*.35))**2));g.fillRect(Math.round(30-w),Math.round(gy+3+y),Math.round(w*2),1)}});
    [[22,.10],[13,.16],[7,.22]].forEach(([r,al])=>{g.fillStyle=`rgba(255,200,90,${al})`;for(let y=-r*.3;y<=r*.3;y++){const w=r*Math.sqrt(Math.max(0,1-(y/(r*.3))**2));g.fillRect(Math.round(cx-w),Math.round(gy+y),Math.round(w*2),1)}});
    g.globalCompositeOperation='source-over';
    F(cx-12,gy,24,2,'#3a2c1c');F(cx-10,gy-1,20,1,'#4e3c26'); // помост под героем
    // костёр
    F(26,gy+2,9,2,'#4a2a16');const ff=Math.floor(t*9)%3;[7,6,6,5,4,3,2,1].forEach((w,i)=>{const sx=ff===1&&i>1?1:ff===2&&i>1?-1:0;F(Math.round(30.5-w/2)+sx,gy+1-i,w,1,i<2?'#e2483f':i<4?'#ff9a3a':i<6?'#ffd36a':'#fff6d0')});
    // знамя Ордена: синее полотнище, золотая кайма, лавр и меч, хвост ласточкой; колышется
    {const px=94,top=Math.round(gy-LH*.5),bw=13,bh=Math.round(LH*.36);F(px,top-2,1,gy-top+2,'#6a5232');F(px-1,top-3,3,1,'#c9a25a');F(px-2,top,bw+4,1,'#8a6a3a');P(px-2,top-1,'#e3b14c');P(px+bw+1,top-1,'#e3b14c');
      for(let i=0;i<bw;i++){const wv=Math.round(Math.sin(t*2.2-i*.5)*.7),x=px+1+i,y0=top+1+wv,tail=Math.abs(i-(bw-1)/2)<1.5?3:0;F(x,y0,1,bh-tail,'#1e2f6e');P(x,y0,'#e3b14c');P(x,y0+bh-tail-1,'#e3b14c');if(i===0||i===bw-1)F(x,y0,1,bh-tail,'#e3b14c')}
      const mx=px+1+Math.floor(bw/2),my=top+4;F(mx,my,1,9,'#e3b14c');F(mx-1,my+7,3,1,'#e3b14c');[[-3,4],[-3,6],[-2,8],[-1,10],[3,4],[3,6],[2,8],[1,10]].forEach(([dx,dy])=>P(mx+dx,my+dy,'#c9a24a'))}
    // искры вокруг столба
    for(let i=0;i<10;i++){const ph=(t*.35+tHash(i+400))%1,x=cx+(tHash(i+500)-.5)*34,y=gy-ph*gy*.9;if(ph<.9)P(x,y,ph<.5?'#ffe29a':'#e3b14c')}
    o.imageSmoothingEnabled=false;o.clearRect(0,0,cv.width,cv.height);o.drawImage(off,0,0,LW*k,LH*k);
    const hs=Math.round(Math.min(LH*.62*k,(gy*k-52*dp)/.95)),bob=Math.round(Math.sin(t*2.1)*k*.4);o.drawImage(sprite('hero',0,hs/dp*1),Math.round(cx*k-hs/2),Math.round(gy*k-hs*.95)+bob,hs,hs);
    if(!RM)requestAnimationFrame(fr)};requestAnimationFrame(fr)}
/* Окно выбора таланта (шаг 6б, макет v4): сцена лагеря и «Новый талант!», три карточки (медаль-иконка, имя, текст, строка связки,
   школа и прогресс к легендарному), выбранная приподнята; переброска 1 на выбор; «Взять …»; «Решить позже». */
const SCOL={fire:['#3a1608','#5a240c'],blood:['#3a0c0c','#5a1414'],shadow:['#201238','#4a2a7a'],steel:['#1a1e24','#4a525c'],veil:['#0a2624','#1e5650'],order:['#0c1630','#22407a']};
const schOf=k=>SCHOOLS.find(x=>x[0]===k);
const WPH={sword:Lx('с твоим мечом'),axe:Lx('с твоим топором'),mace:Lx('с твоей булавой'),bow:Lx('с твоим луком'),staff:Lx('с твоим посохом'),dagger:Lx('с твоим кинжалом'),shield:Lx('с твоим щитом')};
// строка связки: сначала изученный талант-пара, иначе надетое оружие (или щит)
function tSyn(id,T){const h=T||H_(),y=TSYN[id];if(!y)return '';const pr=y[1].find(x=>(h.perks||[]).includes(x));if(pr)return Lt`пара: «${perkOf(pr)[1]}»`;
  const w=[wKind(),hasShield()?'shield':null].find(k=>k&&y[0].includes(k)&&sealWorks(id,k));return w?WPH[w]:''}
function perkDialog(sel){
  const h=H_();if(!h.perkPts)return;const rec=perkRec(h),off=rec.map(x=>x[0]);h.offer=off;if(!off.length)return perkAll();if(!off.includes(sel))sel=off[0];const lgNext0=id=>perkOpens(h,id);
  const card=id=>{const p=perkOf(id),sc=schOf(p[3]),L=p[4]==='leg',a=schoolCnt(h,p[3]),b=a+(L?0:1),sy=tSyn(id,h),col=SCOL[p[3]];
    const sp=L?[...Array(7)].map((_,q)=>`<i class="sp" style="left:${8+q*13}%;top:${30+(q*37)%60}%;animation-delay:${q*.23}s"></i>`).join(''):'';
    const ft=L?Lx('легендарный'):a>=3?Lx('легендарный открыт'):`${a}/3 → ${b===3?'<b>3/3 ★</b>':b+'/3'}`;
    return `<button class="tc${id===sel?' sel':''}${L?' leg':''}" data-pk="${id}" style="${L?'--c:#ffd65a;--bg:#2e2008;--bg2:#6a4c14':`--c:${sc[2]};--bg:${col[0]};--bg2:${col[1]}`}"><span class="md"><canvas data-ti="${id}"></canvas></span>${L?`<i class="tag">${Lx('ЛЕГЕНДА')}</i>`:''}${sp}<h4${p[1].length>12?' class="lng"':''}>${p[1]}</h4><p>${p[2]}</p>${sy?`<em class="sy">${sy}</em>`:''}${lgNext0(id)?`<em class="ol">${Lt`★ откроет «${legOf(p[3])[1]}»`}</em>`:''}<span class="ft" style="color:${sc[2]}">${sc[1]}<span>${ft}</span></span></button>`};
  const lgNext=id=>perkOpens(h,id),lgTxt=id=>lgNext(id)?Lt`★ «${schOf(perkOf(id)[3])[1]}» 3/3 — откроется легендарный «${legOf(perkOf(id)[3])[1]}»`:'.';
  const sp=perkOf(sel);
  const n=h.perks.length+1,title=Lx('Новый талант!'),sub=Lt`выбор ${n} из ${PERK_LV.length}`;
  dialog(title,(h.perkBack?Lx('<p><b>Таланты обновлены: 6 школ.</b> Все прежние выборы вернулись — выбери заново.</p>'):'')+
   `<div class="luu sm"><canvas id="lvSc"></canvas><div class="lut1"><canvas class="lul" width="16" height="28"></canvas><span>${title}<small>${sub}</small></span><canvas class="lul r" width="16" height="28"></canvas></div></div>
   <div class="tgrid">${off.map(card).join('')}</div><p class="tlg"${lgNext(sel)?'':' style="visibility:hidden"'}>${lgTxt(sel)}</p>
   <div class="tact all"><button class="main tk" data-tk="1">${Lt`Взять «${sp[1]}»`}</button><button class="ab" data-all="1">☰ ${Lx('Все таланты')}</button></div><button class="tlater" data-later="1">${Lx('Решить позже')}</button>`+
   (h.perkPts>1?`<p class="hint" style="text-align:center;margin:2px 0 0">${Lt`Доступно выборов: ${h.perkPts}`}</p>`:''),[[Lx('Позже')]]);
  $('#dT').hidden=true;$('#dlg .card').classList.add('lvc');$('#dK').innerHTML='';
  $('#dB').querySelectorAll('.lul').forEach(lvLaurel);lvScene($('#lvSc'));$('#dB').querySelectorAll('canvas[data-ti]').forEach(c=>ticoDraw(c,c.dataset.ti));
  $('#dB').onclick=e=>{const c=e.target.closest('[data-pk]');if(c){sel=c.dataset.pk;$('#dB').querySelectorAll('.tc').forEach(x=>x.classList.toggle('sel',x===c));
      const t=$('#dB .tlg');t.innerHTML=lgTxt(sel);t.style.visibility=lgNext(sel)?'':'hidden';$('#dB [data-tk]').textContent=Lt`Взять «${perkOf(sel)[1]}»`;return}
    if(e.target.closest('[data-all]')){perkAll(sel);return}
    if(e.target.closest('[data-later]')){$('#dlg').hidden=true;return}
    if(e.target.closest('[data-tk]')){const p=perkOf(sel);if(!perkTake(sel))return;$('#dlg').hidden=true;hud();if(!inRaid())renderHome();say(Lt`Новый талант: ${p[1]}.`);if(h.perkPts>0)perkDialog()}};
}
/* 6е: пересборка талантов через черновик (владелец, ChatGPT и зам, 2026-12-18). Таланты выбираются сами из сетки школ (не тройками):
   число выборов — по уровню, легендарный — после 3 талантов школы; пока не нажал «Применить» — действует старый билд, золото не тронуто.
   Первый раз бесплатно, дальше 100 золота × уровень (на момент применения). Только в лагере. Обычный рост уровня — по-прежнему тройки. */
const rsTot=()=>PERK_LV.filter(l=>l<=H_().lvl).length;
function rsCost(){const h=H_();return h.rsN?100*h.lvl:0}
function rsDraft(){const h=H_(),d=h.draft;if(!d)return null;d.perkPts=Math.max(0,rsTot()-d.perks.length);return d}
function rsStart(){const h=H_();if(inRaid()||h.draft||!rsTot())return false;h.draft={perks:[],seal:null};save();return true}
function rsCancel(){const h=H_();if(inRaid())return false;delete h.draft;save();return true}
// можно ли взять/убрать талант в черновике: '' — можно, иначе причина
function rsWhy(id){const d=rsDraft(),p=perkOf(id);if(!d||!p)return '-';const on=d.perks.includes(id),sc=p[3],leg=PERKS.find(x=>x[3]===sc&&x[4]==='leg')[0];
  if(on)return p[4]!=='leg'&&d.perks.includes(leg)&&schoolCnt(d,sc)<=3?Lx('сначала убери легендарный этой школы'):'';
  if(p[4]==='leg'&&schoolCnt(d,sc)<3)return Lx('откроется, когда в школе будет 3/3');
  return d.perkPts?'':Lt`выбраны все ${rsTot()} — убери другой`}
function rsToggle(id){const d=rsDraft();if(inRaid()||!d||rsWhy(id))return false;const i=d.perks.indexOf(id),p=perkOf(id);
  if(i>=0){d.perks.splice(i,1);if(d.seal===id)d.seal=d.perks.find(x=>perkOf(x)[4]==='seal')||null}else{d.perks.push(id);if(p[4]==='seal'&&!d.seal)d.seal=id}save();return true}
function rsEdit(sel){const d=rsDraft();if(!d)return;const T=rsTot(),n=d.perks.length;if(!perkOf(sel))sel=d.perks[0]||'f_seal';
  const sch=([k,nm,c])=>{const m=schoolCnt(d,k),sl=PERKS.find(p=>p[3]===k&&p[4]==='seal')[0];
    return `<div class="tsch" style="--c:${c};--bg2:${SCOL[k][1]}"><div class="hd"><canvas data-ti="${sl}"></canvas>${nm}<em>${m}/3</em></div><div class="tiles">${PERKS.filter(p=>p[3]===k).map(p=>{const L=p[4]==='leg',on=d.perks.includes(p[0]);
      return `<button class="tl${p[4]==='seal'?' seal':''}${on?' on':''}${L?' lg'+(m<3&&!on?' lk':''):''}${p[0]===sel?' sel':''}" data-tl="${p[0]}" aria-label="${p[1]}"><canvas data-ti="${p[0]}"></canvas></button>`}).join('')}</div></div>`};
  const p=perkOf(sel),sc=schOf(p[3]),L=p[4]==='leg',on=d.perks.includes(sel),why=rsWhy(sel);
  const desc=`<div class="tdesc" style="--c:${L?'#ffd65a':sc[2]}"><canvas data-ti="${sel}"></canvas><div><b>${p[1]}</b><small>${sc[1]} · ${TKIND[p[4]]}</small><p>${p[2]}</p>${tkWarn(sel)}
    <button class="${on?'gb':'main'} rsb" data-rst="${sel}"${why?' disabled':''}>${why||(on?Lx('Убрать'):Lx('Взять'))}</button></div></div>`;
  dialog(Lx('Пересборка'),`<div class="tsum"><span>${Lt`Выбрано <b>${n} из ${T}</b>`}</span><span>${Lx('пока действует старый билд')}</span></div><div class="trs bar1"><div class="bar"><i style="width:${Math.round(n/T*100)}%"></i></div></div>`+
    SCHOOLS.map(sch).join('')+`<div id="tdW" class="tdw">${desc}</div>`,[[n<T?Lt`Готово (${n} из ${T})`:Lx('Готово'),()=>rsFinal(),n<T],[Lx('Сохранить на потом'),()=>perkPage()]]);
  $('#dB').querySelectorAll('canvas[data-ti]').forEach(c=>ticoDraw(c,c.dataset.ti));
  $('#dB').onclick=e=>{const t=e.target.closest('[data-tl]');if(t){const y=$('#dlg .card').scrollTop;rsEdit(t.dataset.tl);$('#dlg .card').scrollTop=y;return}
    const b=e.target.closest('[data-rst]');if(b&&!b.disabled&&rsToggle(b.dataset.rst)){const y=$('#dlg .card').scrollTop;rsEdit(b.dataset.rst);$('#dlg .card').scrollTop=y}}}
function rsApply(seal){const h=H_(),d=rsDraft(),c=rsCost();if(inRaid()||!d||d.perkPts||S.home.gold<c)return false;
  S.home.gold-=c;h.perks=d.perks.slice();h.seal=d.perks.includes(seal)&&perkOf(seal)[4]==='seal'?seal:d.seal;h.perkPts=0;h.offer=[];h.rr=1;delete h.perkBack;
  h.rsN=(h.rsN||0)+1;delete h.draft;save();return true}
function rsBlock(){const h=H_(),d=rsDraft(),raid=inRaid(),c=rsCost(),T=rsTot();if(!T)return '';
  if(d){const n=d.perks.length,done=!d.perkPts;
    return `<div class="trs"><div class="tx"><b>${done?Lx('Новый билд готов'):Lt`Пересборка: ${n} из ${T}`}</b><span>${Lx('пока действует старый билд')}</span><div class="bar"><i style="width:${Math.round(n/T*100)}%"></i></div></div>
      <div class="col"><button class="gb" data-rs="on"${raid?' disabled':''}>${raid?Lx('в лагере'):done?Lx('Посмотреть'):Lx('Продолжить')}</button>${raid?'':`<button class="lnk" data-rs="no">${Lx('Отменить')}</button>`}</div></div>`}
  return `<div class="trs"><div class="tx"><b>${Lx('Пересобрать таланты')}</b><span>${Lx('выберешь заново сам; пока не применишь — действует старый билд')}</span></div>
    <button class="gb" data-rs="go"${raid?' disabled':''}>${raid?Lx('в лагере'):c?`⟳ ${c}<small>${Lx('золота')}</small>`:`⟳ ${Lx('Бесплатно')}<small>${Lx('первый раз')}</small>`}</button></div>`}
function rsFinal(seal,info){const h=H_(),d=rsDraft();if(!d)return;if(d.perkPts)return rsEdit();
  const seals=d.perks.filter(id=>perkOf(id)[4]==='seal');if(!seals.includes(seal))seal=d.seal||seals[0];
  const c=rsCost(),g=S.home.gold,lack=c-g,leg=L=>{const x=L.find(id=>perkOf(id)[4]==='leg');return x?`<b>★ ${perkOf(x)[1]}</b>`:''};
  const ic=(L,s)=>L.map(id=>{const p=perkOf(id);return `<i class="t${id===s?' sl':''}${p[4]==='leg'?' lg':''}${id===info?' in':''}" data-ri="${id}" style="--c:${schOf(p[3])[2]}"><canvas data-ti="${id}"></canvas></i>`}).join('');
  const ip=info&&perkOf(info),inf=ip?`<div class="tdesc ri" style="--c:${ip[4]==='leg'?'#ffd65a':schOf(ip[3])[2]}"><canvas data-ti="${info}"></canvas><div><b>${ip[1]}</b><small>${schOf(ip[3])[1]} · ${TKIND[ip[4]]}</small><p>${ip[2]}</p></div></div>`:`<p class="nt">${Lx('Нажми на значок — что он делает.')}</p>`;
  dialog(Lx('Новый билд готов'),`<div class="nb"><div class="nbr"><h6>${Lx('Сейчас')}${leg(h.perks)}</h6><div class="nbi">${ic(h.perks,h.seal)}</div></div>
    <div class="nbr new"><h6>${Lx('Новый')}${leg(d.perks)}</h6><div class="nbi">${ic(d.perks,seal)}</div></div>${inf}
    ${seals.length>1?`<div class="sl2"><span>${Lx('Активная печать')}</span>${seals.map(id=>`<button class="${id===seal?'on':''}" data-rsl="${id}" style="--c:${schOf(perkOf(id)[3])[2]}" aria-label="${perkOf(id)[1]}"><canvas data-ti="${id}"></canvas></button>`).join('')}</div>`:''}
    <div class="pr l"><span>${Lx('Цена')}</span><b>${c?Lt`${c} золота`:Lx('бесплатно')}</b></div><div class="pr"><span>${Lx('Останется')}</span><span>${Math.max(0,g-c)}</span></div>
    <p class="nt">${Lx('До применения действует старый билд.')}</p><p style="text-align:center;margin:4px 0 0"><button class="lnk" data-rse="1">${Lx('Изменить выбор')}</button></p></div>`,
    [[lack>0?Lt`Не хватает ${lack}`:c?Lt`Применить · ${c}`:Lx('Применить'),()=>{if(rsApply(seal)){say(Lx('Новый билд применён.'));hud();if(!inRaid())renderHome();perkPage()}},lack>0],[Lx('Позже')]]);
  $('#dB').querySelectorAll('canvas[data-ti]').forEach(cv=>ticoDraw(cv,cv.dataset.ti));
  $('#dB').onclick=e=>{if(e.target.closest('[data-rse]'))return rsEdit();const b=e.target.closest('[data-rsl]');if(b)return rsFinal(b.dataset.rsl,info);const i=e.target.closest('[data-ri]');if(i)rsFinal(seal,i.dataset.ri===info?null:i.dataset.ri)}}
// школа доходит до 3/3 этим талантом — откроется её легендарный
function perkOpens(h,id){const p=perkOf(id);return !!p&&p[4]!=='leg'&&schoolCnt(h,p[3])===2&&!(h.perks||[]).includes(legOf(p[3])[0])}
const legOf=sc=>PERKS.find(p=>p[3]===sc&&p[4]==='leg');
// «Все таланты»: сетка 6 школ, нажал — описание и «Взять»; жёлтая точка — советы; закрытые тоже нажимаются
function perkAll(sel){const h=H_();if(!h.perkPts)return;const rec=perkOffer(h);if(!perkOf(sel))sel=rec[0]||'f_seal';
  const sch=([k,nm,c])=>{const m=schoolCnt(h,k),sl=PERKS.find(p=>p[3]===k&&p[4]==='seal')[0];
    return `<div class="tsch" style="--c:${c};--bg2:${SCOL[k][1]}"><div class="hd"><canvas data-ti="${sl}"></canvas>${nm}<em>${m}/3</em></div><div class="tiles">${PERKS.filter(p=>p[3]===k).map(p=>{const L=p[4]==='leg',on=h.perks.includes(p[0]);
      return `<button class="tl${p[4]==='seal'?' seal':''}${on?' on':''}${L?' lg'+(m<3&&!on?' lk':''):''}${p[0]===sel?' sel':''}${rec.includes(p[0])&&!on?' rc':''}" data-tl="${p[0]}" aria-label="${p[1]}"><canvas data-ti="${p[0]}"></canvas></button>`}).join('')}</div></div>`};
  const p=perkOf(sel),sc=schOf(p[3]),L=p[4]==='leg',on=h.perks.includes(sel),why=on?Lx('уже изучен'):!perkAvail(h,sel)?Lx('откроется, когда в школе будет 3/3'):'';
  const desc=`<div class="tdesc" style="--c:${L?'#ffd65a':sc[2]}"><canvas data-ti="${sel}"></canvas><div><b>${p[1]}</b><small>${sc[1]} · ${TKIND[p[4]]}</small><p>${p[2]}</p>${tkWarn(sel)}
    ${perkOpens(h,sel)?`<em class="ol">${Lt`★ откроет «${legOf(p[3])[1]}»`}</em>`:''}<button class="${why?'gb':'main'} rsb" data-pt="${sel}"${why?' disabled':''}>${why||Lt`Взять «${p[1]}»`}</button></div></div>`;
  dialog(Lx('Все таланты'),`<div class="tsum t2"><span>${Lt`Выбор таланта <b>${h.perks.length+1} из ${PERK_LV.length}</b>`}</span><span>${Lx('Таланты можно пересобрать в лагере')}</span></div>`+
    SCHOOLS.map(sch).join('')+`<div id="tdW" class="tdw">${desc}</div>`,[[Lx('← К советам'),()=>perkDialog()],[Lx('Решить позже')]]);
  $('#dK button[data-i="0"]').classList.remove('main');
  $('#dB').querySelectorAll('canvas[data-ti]').forEach(c=>ticoDraw(c,c.dataset.ti));
  $('#dB').onclick=e=>{const t=e.target.closest('[data-tl]');if(t){const y=$('#dlg .card').scrollTop;perkAll(t.dataset.tl);$('#dlg .card').scrollTop=y;return}
    const b=e.target.closest('[data-pt]');if(b&&!b.disabled){const q=perkOf(b.dataset.pt);if(!perkTake(b.dataset.pt))return;$('#dlg').hidden=true;hud();if(!inRaid())renderHome();say(Lt`Новый талант: ${q[1]}.`);if(h.perkPts>0)perkDialog()}}}
/* 6в: страница «Таланты» (макет v4, владелец 2026-12-18): сводка, «Действует печать» (смена — только в лагере, бесплатно), 6 школ по 5 плиток, описание выбранного */
const TKIND={seal:Lx('печать'),pay:Lx('отдача'),fight:Lx('боевой'),out:Lx('вне боя'),leg:Lx('легендарный')};
function perkSealSet(id){const h=H_();if(inRaid()||!has(id)||perkOf(id)[4]!=='seal'||h.seal===id)return false;h.seal=id;save();return true}
function perkPage(sel){const h=H_(),own=h.perks||[],nx=PERK_LV.find(l=>l>h.lvl);
  if(!sel||!perkOf(sel))sel=own[0]||'f_seal';
  const seals=own.filter(id=>perkOf(id)[4]==='seal'),raid=inRaid();
  const desc=id=>{const p=perkOf(id),sc=schOf(p[3]),L=p[4]==='leg',on=own.includes(id),lk=L&&!on&&schoolCnt(h,p[3])<3;
    return `<div class="tdesc" style="--c:${L?'#ffd65a':sc[2]}"><canvas data-ti="${id}"></canvas><div><b>${p[1]}</b><small>${sc[1]} · ${TKIND[p[4]]} · ${on?Lx('изучен'):lk?Lx('откроется, когда в школе будет 3/3'):Lx('не изучен')}</small><p>${p[2]}</p>${tkWarn(id)}</div></div>`};
  const sch=([k,nm,c])=>{const n=schoolCnt(h,k),sl=PERKS.find(p=>p[3]===k&&p[4]==='seal')[0],lg=own.some(id=>{const p=perkOf(id);return p[3]===k&&p[4]==='leg'});
    return `<div class="tsch" style="--c:${c};--bg2:${SCOL[k][1]}"><div class="hd"><canvas data-ti="${sl}"></canvas>${nm}<em>${n}/3${lg?' ★':''}</em></div><div class="tiles">${PERKS.filter(p=>p[3]===k).map(p=>{const L=p[4]==='leg',on=own.includes(p[0]);
      return `<button class="tl${p[4]==='seal'?' seal':''}${on?' on':''}${L?' lg'+(n<3&&!on?' lk':''):''}${p[0]===sel?' sel':''}" data-tl="${p[0]}" aria-label="${p[1]}"><canvas data-ti="${p[0]}"></canvas></button>`}).join('')}</div></div>`};
  dialog(Lx('Таланты'),`<div class="tsum"><span>${Lt`Взято <b>${own.length} из ${PERK_LV.length}</b>`}</span><span>${h.perkPts?'':nx?Lt`следующий — <b>${nx}-й</b> уровень`:Lx('все выборы сделаны')}</span></div>`+
    (h.perkPts?`<button class="main" data-tpick="1" style="width:100%;margin-top:8px">${Lt`Выбрать талант (${h.perkPts})`}</button>`:'')+
    (seals.length?`<div class="tseal"><h5>${Lx('Действует печать')}</h5><div class="sw">${seals.map(id=>{const p=perkOf(id),sc=schOf(p[3]),on=h.seal===id;
      return `<button class="${on?'on':''}" data-seal="${id}" style="--c:${sc[2]}"${on||raid?' disabled':''}><canvas data-ti="${id}"></canvas><span>${p[1]}<b>${on?Lx('действует'):raid?Lx('сменить — в лагере'):Lx('нажми — сменить')}</b></span></button>`}).join('')}</div></div>`:'')+
    SCHOOLS.map(sch).join('')+rsBlock()+`<div id="tdW" class="tdw">${desc(sel)}</div>`,[[Lx('Закрыть')]]);
  const draw=()=>$('#dB').querySelectorAll('canvas[data-ti]').forEach(c=>ticoDraw(c,c.dataset.ti));draw();
  $('#dB').onclick=e=>{const t=e.target.closest('[data-tl]');if(t){sel=t.dataset.tl;$('#dB').querySelectorAll('.tl').forEach(x=>x.classList.toggle('sel',x===t));$('#tdW').innerHTML=desc(sel);ticoDraw($('#tdW canvas'),sel);return}
    const g=e.target.closest('[data-seal]');if(g){if(perkSealSet(g.dataset.seal)){say(Lt`Действует: ${perkOf(g.dataset.seal)[1]}.`);perkPage(sel);if(!inRaid())renderHome()}return}
    if(e.target.closest('[data-tpick]')){$('#dlg').hidden=true;perkDialog()}
    const r=e.target.closest('[data-rs]');if(r&&!r.disabled){const a=r.dataset.rs;if(a==='go'){rsStart();rsEdit()}else if(a==='on'){if(rsDraft().perkPts)rsEdit();else rsFinal()}else if(a==='no'){rsCancel();perkPage(sel)}}}}
function setBlock(it){const sf=setOf(it);if(sf===null)return '';const st=SETS[sf],c=setCnt(sf);
  return Lt`<div class="setb"><div class="seth">Сет «${st.n}» · надето ${c} из 5</div>${st.b.map(([n,,t])=>Lt`<div class="${c>=n?'on':''}">${n} вещи: ${t}</div>`).join('')}</div>`}
function setsActive(){return Object.keys(SETS).map(Number).map(sf=>[sf,setCnt(sf)]).filter(([,c])=>c>=2).map(([sf,c])=>Lt`<dt>Сет</dt><dd>«${SETS[sf].n}» ${c}/5: ${SETS[sf].b.filter(([n])=>c>=n).map(x=>x[2]).join('; ')}</dd>`).join('')}
// летопись вещи (шаг 2): откуда вещь и что прошла с героем — отдельный блок в карточке. Старые вещи — «до летописи», без выдуманной истории
const ORGN={mon:Lx('с врага'),elite:Lx('с элиты'),boss:Lx('трофей Стража'),leg:Lx('трофей Легенды'),mimic:Lx('из пасти мимика'),deep:Lx('с пришельца из глубин'),chest:Lx('из сундука'),lock:Lx('из запертого сундука'),br:Lx('награда Ордена за прорыв'),shop:Lx('куплено у торговца'),start:Lx('снаряжение новичка'),ord:Lx('награда за заказ'),order:Lx('выдано Орденом взамен потерянного'),adm:Lx('из пульта'),raid:Lx('найдено в вылазке'),camp:Lx('из лагеря')};
const pl3=(n,a,b,c)=>{const d=n%10,e=n%100;return d===1&&e!==11?a:d>=2&&d<=4&&(e<12||e>14)?b:c};
const agoTxt=t=>{if(!t)return'';const d=Math.floor((Date.now()-t)/864e5);return d<1?(Date.now()-t<36e5?Lx('только что'):Lx('сегодня')):pl3(d,Lt`${d} день назад`,Lt`${d} дня назад`,Lt`${d} дней назад`)};
function orgParts(it){const g=it.org,x=it.hs||{},P=[],H=[];
  if(!g)P.push(Lx('до летописи — вещь старше записей'));
  else{P.push(ORGN[g.s]||ORGN.raid);if(g.f)P.push(Lt`${g.f}-й рубеж`);const B=BIOMES[g.d];if(B)P.push(B.name);const a=agoTxt(g.t);if(a)P.push(a)}
  if(x.r)H.push(pl3(x.r,Lt`${x.r} вылазка`,Lt`${x.r} вылазки`,Lt`${x.r} вылазок`));if(x.g)H.push(pl3(x.g,Lt`${x.g} Страж`,Lt`${x.g} Стража`,Lt`${x.g} Стражей`));if(x.l)H.push(pl3(x.l,Lt`${x.l} Легенда`,Lt`${x.l} Легенды`,Lt`${x.l} Легенд`));if(it.pf)H.push(Lt`усилено до ${it.pf}-го рубежа`);
  return[P,H]}
function orgLine(it){if(!it)return'';const[P,H]=orgParts(it);
  return`<div class="ltb"><h5>${I('scroll')}${Lx('Летопись вещи')}</h5><p class="orgl"><span>${Lx('Откуда')}</span><span>${P.join(' · ')}</span></p>`+(H.length?`<p class="orgl"><span>${Lx('С героем')}</span><span>${H.join(' · ')}</span></p>`:'')+`</div>`}
/* общий дизайн карточки (шаг 2, владелец 2026-12-21 «Делай»): одна карточка в лагере и в вылазке — разные только кнопки.
   «Мощь» из сравнения убрана (не подталкивать выбор по одной цифре). Рамка редкости: обычная — спокойная, редкая — лёгкое свечение,
   эпическая — яркое, уникальная — тлеющая. Замок защищает от своих нажатий (продать, разобрать, выбросить, отметить), но не от гибели */
const rq=it=>' rq'+Math.min(3,(it&&it.r)||0);
const matIc=(k,n)=>`<span class="mic"><canvas width="40" height="40" data-mat="${k}"></canvas>${n}</span>`;
const salIcons=it=>{const p=salvagePreview(it);return MATK.filter(k=>p[k]).map(k=>matIc(k,p[k])).join('')};
const LKN=()=>Lx('Под замком: не продать, не разобрать и не выбросить по ошибке. От гибели не спасает.');
function cardCore(it,key){const h=H_(),worn=key[0]==='h',sl=worn?key.slice(2):slotOf(it.type),cur=worn?it:h[sl],r=RAR[it.r||0],
    ok2=it.type==='w'&&cur&&!worn&&otherKind(it,cur),kn=it.type==='w'?MAST[it.v||0][1]:SLOTS.find(x=>x[0]===sl)[2],two=!worn&&canOff(it);
  const A=heroSnap(),B=worn?null:heroWith(it,two&&!h.shield?'shield':undefined),dir=(a,b,up)=>a===b?'':((b>a)===up?'<i class="cu">▲</i>':'<i class="cd">▼</i>');
  const row=(n,a,b,d)=>`<tr><td>${n}</td><td class="${B?'ca':'cb'}">${a}</td>${B?`<td class="cb">${b}</td><td class="cd0">${d||''}</td>`:''}</tr>`;
  const num=(n,k,u='')=>{const a=A[k],b=B?B[k]:a;if(!a&&!b)return'';if(B&&a===b&&!it[k])return'';const d=B&&a!==b?`${dir(a,b,true)}<b class="${b>a?'gu':'gd'}">${b>a?'+':''}${Math.round((b-a)*10)/10}${u}</b>`:'';return row(n,a+u,b+u,d)};
  let T='';if(it.type==='w'||(B&&(A.dmg[0]!==B.dmg[0]||A.dmg[1]!==B.dmg[1]))){const a=(A.dmg[0]+A.dmg[1])/2,b=B?(B.dmg[0]+B.dmg[1])/2:a,d=Math.round(b-a);T+=row(Lx('Урон'),A.dmg.join('–'),B?B.dmg.join('–'):'',d?`${dir(a,b,true)}<b class="${d>0?'gu':'gd'}">${d>0?'+':''}${d}</b>`:'')}
  T+=num(Lx('Броня'),'arm')+num(Lx('Здоровье'),'hp')+num(Lx('Блок'),'blk','%')+num(Lx('Побег'),'flee','%');
  /* материалы: строки в той же таблице — целые проценты; перезарядка: меньше — лучше */
  const pc=(n,k,f,up,inv)=>{const a=A[k],b=B?B[k]:a;if(!B||a===b)return'';return row(n,f(a),f(b),`${dir(a,b,up)}<b class="${(b>a)===up?'gu':'gd'}">${(b>a)!==!!inv?'+':'−'}${Math.abs(b-a)}%</b>`)}; /* inv: в таблице хранится «на сколько короче» — рост показываем как «−N%» (время меньше) */
  T+=pc(Lx('Урон приёмов'),'tkD',v=>v?'+'+v+'%':'0',true)+pc(Lx('Перезарядка'),'tkC',v=>v?'−'+v+'%':'0',true,1)+pc(Lx('Уклонение'),'dg',v=>v+'%',true)+pc(Lx('Перезарядка щита'),'shC',v=>v>0?'+'+v+'%':v<0?'−'+(-v)+'%':'0',false);
  if(it.type==='w'&&B&&A.spd!==null){if(SPDW(A.spd)!==SPDW(B.spd))T+=row(Lx('Скорость удара'),SPDW(A.spd),SPDW(B.spd),dir(A.spd,B.spd,false));if(A.rng!==B.rng)T+=row(Lx('Дальность'),A.rng?Lx('дальний'):Lx('ближний'),B.rng?Lx('дальний'):Lx('ближний'),'<i class="cn">≠</i>')}
  if(worn){const ev=k=>Math.round((it[k]||0)*crkK(it));T=[[Lx('Урон'),'atk','+',''],[Lx('Броня'),'arm','+',''],[Lx('Здоровье'),'hp','+',''],[Lx('Блок'),'blk','+','%'],[Lx('Побег'),'flee','+','%']].filter(([,k])=>it[k]).map(([n,k,pf,u])=>row(n,it.crk?`<span style="color:#ff7a70">${pf+ev(k)+u}</span> <s style="opacity:.55">${it[k]}${u}</s>`:pf+ev(k)+u)).join('')}
  const badge=it.crk?`<span class="bdg2 r">${Lx('надломлено −30%')}</span>`:worn?`<span class="bdg2 n">${Lx('надето')}</span>`:ok2?`<span class="bdg2 n">${Lt`другое оружие · владение ${mLvl(WK[it.v||0])}`}</span>`:!cur?`<span class="bdg2 g">${Lx('▲ место пустое')}</span>`:''; /* «сильнее/слабее надетого» убрано (2026-12-20): ткань слабее лат по броне, но может быть лучше для сборки */
  const f=itFl(it),lkOk='sbhv'.includes(key[0])&&!it.oW;
  return`<div class="ist"><canvas class="ic${rq(it)}" width="176" height="176" data-cic="1" style="border-color:${r.c}"></canvas><div><h3>${itemName(it,1)}</h3><small style="color:${r.c}">${r.n} · ${kn.toLowerCase()}${isTH(it)?' · '+Lx('двуручное'):''}${f?' · '+Lt`${f}-й рубеж`:''}</small>${badge}</div>`
    +(lkOk?`<button class="lkb${it.lk?' on':''}" data-lk="1" aria-label="${Lx('Замок')}">${I('lock')}</button>`:'')+(lkJust?`<p class="lkn tmp">${lkJust>0?LKN():Lx('Замок снят.')}</p>`:'')+`</div>`
    +(T?`<table class="cmp">${B?`<tr class="chd"><th>${Lx('Если надеть')}</th><th>${cur?Lx('сейчас'):'—'}</th><th>${Lx('станет')}</th><th></th></tr>`:''}${T}</table>`:'')+(it.flee?`<p class="cmini">${Lx('Побег: легче уйти от врага, который стоит вплотную.')}</p>`:'')+potHint(it,key)+propLine(it)+traitLine(it)+temperLine(it)+insertLine(it)
    +(it.oW?`<p class="pinl">${Lx('Оружие Ордена: не продаётся, не разбирается, не точится. Орден заберёт его, когда вернёшь своё.')}</p>`:'')+matLine(it)+setBlock(it)+(it.r===3?`<p class="lore">${UL[it.type][it.v||0]}</p>`:it.r===2&&it.lore!==undefined?`<p class="lore">${EL[it.lore]}</p>`:'')+orgLine(it)}
// свойство вещи и что о нём знает Книга: без этой строки у эпической вещи свойства не видно вовсе
function traitLine(it){const id=itTr(it);if(!id)return'';const st=trSt(id);return`<p class="kprop">${Lt`Черта «${trN(id)}»`}${it.trI?' · '+Lx('родная'):' · '+Lx('поставлена кузнецом')} · <em class="${st===2?'ok':''}">${st===2?Lx('изучена'):Lx('изучишь при разборе')}</em></p><p class="ktr">${trT(id)}</p>`}
function insertLine(it){const q=itIns(it);return q?`<p class="kprop">${Lx('Вставка')}: ${insN(q.id).toLowerCase()}</p><p class="ktr">+ ${insTx(q.id,q.c)}</p>`:''}
function temperLine(it){const id=itTm(it);if(!id)return'';const T=tmTx(id,tmSide(it));return`<p class="kprop">${tmN(id)}</p><p class="ktr">+ ${T[0]}<br>− ${T[1]}</p>`}
function propLine(it){const k=itPK(it);if(!k)return'';return`<p class="kprop">${Lt`Свойство «${pkN(k)}»`} · <em class="${bkSt(k)?'ok':''}">${bkSt(k)?Lx('изучено'):Lx('изучишь при разборе')}</em></p>`}
let lkJust=0; /* подсказка о замке — только сразу после нажатия, 3 с, место в карточке не занимает */
function lkTog(it){if(it.oW)return;if(it.lk)delete it.lk;else it.lk=1;lkJust=it.lk?1:-1;save()}
// карточка в вылазке (и для торговца, и для «Добычи»): тот же вид — панель снизу, кнопки свои. Окно (#dlg) — бой на паузе, как раньше
function itemCard(key,back,ro){ // ro — только посмотреть (из окна «Что выбросить?»): без кнопок «Надеть» и «Выбросить»
  if(!back&&(key[0]==='s'||key[0]==='h')&&!inRaid())return homeCard(key); // в лагере — панель снизу со сравнением
  const it=itemBy(key);if(!it)return;if(it.nw&&key[0]!=='m'){delete it.nw;save()}const h=H_(),worn=key[0]==='h',sl=worn?key.slice(2):slotOf(it.type),two=!worn&&canOff(it); // two — кинжал: можно в правую или левую руку
  let body=cardCore(it,key);
  if(key[0]==='b'||key[0]==='g')body+=`<p class="cmini">${Lx('В лагере: ')}${Lt`продашь за ${itemVal(it)}`} · ${salIcons(it)?Lx('разберёшь на')+' '+salIcons(it):Lx('разбор ничего не даст')}</p>`;
  if(two)body+=`<p class="cmini">${Lx('В левой руке')}: ${h.shield?itemName(h.shield):Lx('пусто')}</p>`;
  if(key[0]==='m')body+=Lt`<p class="cmini">Цена покупки: ${buyVal(it)} золота</p>`;
  const fe=fightOn()&&slotOf(it.type)==='weapon'&&!h.weapon&&!handOff(it).length, /* первая вылазка, п.5: рука пустая — оружие можно взять и в бою; менять — нельзя */
    fBlk=side=>fightOn()&&!(fe&&side!=='shield'),btn=[],fl=fightOn()&&!fe,flP=fl?`<p style="color:#ff7a70;text-align:center">${Lx('Сначала выйди из боя — в бою вещи не меняются.')}</p>`:''; /* поиск лазеек, 2026-12-20: окно вещи ставит бой на паузу — щит, лук и двуручное менялись по очереди ради всех приёмов */
  // кинжал: главная (первая) кнопка — свободная левая рука; если левая занята — правая. Чтобы не надеть дважды в ту же руку
  const hands=f=>(h.shield?[[Lx('В правую руку'),f()],[Lx('В левую руку'),f('shield'),1]]:[[Lx('В левую руку'),f('shield'),1],[Lx('В правую руку'),f()]]).map(x=>[x[0],x[1],fl||(!!x[2]&&fightOn())]);
  const bw=side=>()=>{const i=+key.split(':')[1];if(S.bag.items[i]!==it||fBlk(side))return;if(handOff(it,side).length>bagFree()+1){say(Lx('Рюкзак полон — некуда убрать вторую руку. Освободи место.'),Lx('Рюкзак полон — освободи место.'));return}wkAsk(it,()=>{if(S.bag.items[i]!==it||fBlk(side)||handOff(it,side).length>bagFree()+1)return;S.bag.items.splice(i,1);wear(it,x=>S.bag.items.push(x),side);save();hud();say(Lt`Ты надел: ${it.name}.`);back&&back()},side,Lx('В рюкзак'))};
  const show=(b,t)=>{dialog(it.name,b,btn);sheetMode(it,key,back)};
  if(key[0]==='b'&&!ro)btn.push(...(two?hands(bw):[[Lx('Надеть'),bw(),fl]]),[it.oW?Lx('Выбросить · Орденское'):it.lk?Lx('Выбросить · под замком'):Lx('Выбросить'),()=>{const i=+key.split(':')[1];if(S.bag.items[i]!==it||it.lk)return;bagDrop(i);back&&back()},!!it.lk]);
  if(key[0]==='g'){const n=+key.split(':')[1],o=S.obj[n],near=Math.hypot(S.hx-(n%W+.5),S.hy-(((n/W)|0)+.5))<=2.6;
    const full=bagFree()<=0;
    if(near){const gw=side=>()=>{if(S.obj[n]!==o||fBlk(side))return;wkAsk(it,()=>{if(S.obj[n]!==o||fBlk(side))return;S.obj[n]=null;wear(it,was=>{if(bagFree()>0)S.bag.items.push(was);else{dropNear(n,was);say(Lt`Рюкзак полон — ${was.name} осталось лежать на земле.`)}},side);floatTxt(Lx('Надето: ')+it.name,RAR[it.r||0].c);save();hud()},side)};btn.push(...(two?hands(gw):[[Lx('Надеть'),gw(),fl]]),full?[Lx('Поменять…'),()=>swapDlg(n)]:[Lx('В рюкзак'),()=>{if(S.obj[n]!==o)return;if(bagFree()<=0)return swapDlg(n);S.obj[n]=null;grantLoot(o.L)}],[Lx('Оставить')]);return show(body+flP+(full?`<p style="color:#ff7a70;text-align:center">${bagFullTxt()}</p>`:`<p class="hint" style="text-align:center">${bagLine()}</p>`))}
    else{btn.push([Lx('Закрыть')]);return show(body+Lx('<p style="text-align:center;color:var(--dim)">Подойди ближе, чтобы взять.</p>'))}}
  if(key[0]==='m'){const i=+key.split(':')[1],pr=buyVal(it);btn.push([Lt`Купить · ${pr}`,()=>{const b=document.querySelector(`#homeBody [data-mbuy="${i}"]`);if(b&&!b.disabled)b.click()},S.home.gold<pr])}
  if(worn&&!inRaid()&&S.mode==='home')btn.push([Lx('Снять'),()=>{if(h[sl]!==it)return;S.home.stash.push(it);h[sl]=null;fixHands();h.hp=maxHp();save();renderHome();hud()}],[Lx('В кузницу →'),()=>goSmith(key)]);
  if(worn&&inRaid())btn.push([Lx('Снять в рюкзак'),()=>{if(bagFree()<=0||fightOn())return;S.bag.items.push(it);h[sl]=null;fixHands();h.hp=Math.min(h.hp,maxHp());save();hud();back&&back()},bagFree()<=0||fl]);
  btn.push([back?Lx('Назад'):Lx('Закрыть'),back||null]);
  show(body+(inRaid()&&(worn||key[0]==='b')?flP:''));
}
// окно в виде панели снизу (как в лагере): заголовок — в самой карточке, иконка, значки материалов, замок
function sheetMode(it,key,back){const D=$('#dlg');D.classList.add('isd');$('#dT').hidden=true;const B=$('#dB'),cv=B.querySelector('canvas[data-cic]');if(cv)itemIcon(cv,it);matIcons(B);
  const lb=B.querySelector('[data-lk]');if(lb)lb.onclick=e=>{e.stopPropagation();lkTog(it);itemCard(key,back);lkJust=0}}
// медаль и знаки Ордена (пункт 9): строка в карточке героя — появляется после первого прорыва
function medLine(){const o=S.home;if(!o.brTip&&!o.zn&&!o.med&&!o.medU)return'';return`<p class="ctl" style="color:#e8c46a">`+(o.med?Lt`Медаль Ордена ✓ · знаки ${o.zn||0} / ${ZN_MED}`:Lt`Знаки Ордена: ${o.zn||0} / ${ZN_MED} — до медали`)+'</p>'}
function sheet(){
  const h=H_();
  const bag=inRaid()?S.bag.items:[];
  // строка рюкзака и заказы вставляются после слотов снаружи переводимого текста (чтобы не менять ключ перевода)
  const body=()=>{const t=body0(),k=t.indexOf('</div>')+6;return t.slice(0,k)+medLine()+(inRaid()?`<p class="ctl"${bagFree()<=0?' style="color:#ff7a70"':''}>${bagLine()}</p>`:'')+ordSheet()+t.slice(k)};
  const body0=()=>Lt`<canvas id="shp" width="192" height="192" style="width:96px;height:96px;display:block;margin:0 auto 8px;border-radius:50%;border:1px solid var(--line);background:radial-gradient(circle at 50% 60%,#2e2833,#141116 70%)"></canvas>
  <div class="slots">${SLOTS.map(([k,t,n])=>h[k]?`<button data-it="h:${k}"><canvas class="ic" width="104" height="104" data-ic="h:${k}" style="border-color:${RAR[h[k].r||0].c}"></canvas>${powB(h[k])}${n}</button>`:`<button disabled><span class="ic slot0">${I({weapon:'sword',shield:'shield',helmet:'helm',armor:'armor',boots:'boot'}[k])}</span>${n}</button>`).join('')}</div>
  ${bag.length?Lt`<p class="ctl">В рюкзаке — нажми, чтобы рассмотреть или надеть:</p><div class="slots">${bag.map((it,i)=>`<button data-it="b:${i}"><canvas class="ic" width="104" height="104" data-ic="b:${i}" style="border-color:${RAR[it.r||0].c}"></canvas>${powB(it)}</button>`).join('')}</div>`:''}${ptsBox(h)}${STATS.map(([k,n,d])=>Lt`<div class="st"><span>${I(k==='vit'?'heart':k)}<b style="font-size:16px;color:var(--ink)">${n}</b> · ${d}</span><b>${h[k]}${RB(k)?`<span style="color:#9fe0a0;font-size:13px"> +${RB(k)}</span>`:''}</b><small class="stu">+1/ур.</small></div>`).join('')}
  <dl class="sheet"><dt>Уровень</dt><dd>${h.lvl} (опыт ${h.xp} / ${need(h.lvl)})</dd><dt>Здоровье</dt><dd>${h.hp} / ${maxHp()}</dd><dt>Урон</dt><dd>${atkMin()}–${atkMax()}</dd><dt>Крит / уклонение</dt><dd>${Math.round(crit()*100)}% / ${Math.round(dodge()*100)}%</dd><dt>Броня</dt><dd>${armorPts()} (−${Math.round(red(armorPts())*100)}% урона)</dd>${blk()?Lt`<dt>Блок щитом</dt><dd>${blk()}% (−50% урона)</dd>`:''}${gsum('flee')?Lt`<dt>Побег</dt><dd>+${gsum('flee')}%</dd>`:''}${setsActive()}<dt>Приёмы</dt><dd>${SKILLS.filter(k=>h.lvl>=k.lvl).map(k=>k.name).join(', ')||Lx('пока нет')}</dd><dt>Побеждено</dt><dd>${h.kills}</dd>${inRaid()?Lt`<dt>Рюкзак</dt><dd>${bagTxt()}</dd><dt>Отмычки</dt><dd>${S.picks||0}</dd>`:''}</dl>${activeFx()}`;
  dialog(Lx('Герой'),body(),[[Lx('Закрыть')],...(h.perkPts&&!inRaid()?[[Lx('Талант'),perkDialog]]:[])]); // «Новая игра» — на титульном экране и в убежище, здесь лишняя (комментарий автора 2026-12-15)
  $('#dB').onclick=e=>{const it=e.target.closest('[data-it]');if(it)return itemCard(it.dataset.it,sheet);};
  drawDlg();
}

const SPDW=v=>v<.8?Lx('быстро'):v<=1.1?Lx('средне'):Lx('медленно');
/* блок «Броня и щиты»: названия материалов и видов щита, метка в углу ячейки, строка материала в карточке, «Свойства героя» в Арсенале */
const MAT_N={c:Lx('Ткань'),l:Lx('Кожа'),p:Lx('Латы')},MAT_L={c:Lx('Т'),l:Lx('К'),p:Lx('Л')},SH_N={b:Lx('Баклер'),r:Lx('Боевой щит'),t:Lx('Башенный щит')};
const FR={.25:'¼',.5:'½',.75:'¾',1:'1'},frT=x=>FR[x]||String(Math.round(x*100)/100);
function matTag(it){const m=itMat(it);if(m)return`<i class="mtag m-${m}">${MAT_L[m]}</i>`;
  return''} /* щит меткой не помечаем: его вид виден по форме (баклер — круглый, боевой — треугольный, башенный — прямоугольный) */
const mChip=it=>{const m=itMat(it),k=itSk(it);return m?`<span class="mchip m-${m}">${MAT_N[m]}</span>`:k?`<span class="mchip m-s">${SH_N[k]}</span>`:''};
// что даёт сама вещь — её доля свойства (доспех ½, шлем и обувь ¼), целыми процентами
function matLine(it){const m=itMat(it),k=itSk(it);if(!m&&!k)return'';let t;
  if(m){const s=MSH[slotOf(it.type)]||0,q=x=>Math.round(x*s);t=Lx('Даёт: ')+(m==='c'?Lt`урон приёмов +${q(20)}%, перезарядка −${q(15)}%`:m==='l'?Lt`уклонение +${q(12)}% сверх предела`:Lt`здоровье +${q(10)}%`)}
  else t=k==='b'?Lx('приёмы щита на 30% быстрее'):k==='t'?Lx('приёмы щита на 30% медленнее'):Lx('без особенностей');
  return`<p class="mline">${mChip(it)} ${t}</p>`+(k==='b'?`<div class="msec"><h5>${Lx('Ответная защита')}</h5><p>${Lx('Удар, принятый в «Обороне», сразу готовит «Толчок» — раз за одну «Оборону».')}</p></div>`:'')}
function heroProps(){const S0=matSh(),k=shKind(),R=[],ms=['c','l','p'].filter(m=>S0[m]);
  if(ms.length)R.push([Lx('Материалы'),ms.map(m=>`<span class="mchip m-${m}">${MAT_N[m]} ${frT(S0[m])}</span>`).join('')]);
  if(S0.c)R.push([Lx('Приёмы'),Lt`урон +${Math.round(20*S0.c)}% · перезарядка −${Math.round(15*S0.c)}%`]);
  if(S0.l)R.push([Lx('Уклонение'),`${Math.round(dodge()*100)}%`]);
  if(S0.p)R.push([Lx('Здоровье'),`+${Math.round(10*S0.p)}%`]);
  if(k==='b')R.push([SH_N.b,Lx('приёмы щита −30% · «Толчок» после «Обороны»')]);else if(k==='t')R.push([SH_N.t,Lx('приёмы щита +30% к перезарядке')]);
  const b=gsum('blk'),f=gsum('flee');if(b||f)R.push([[b?Lx('Блок'):'',f?Lx('Побег'):''].filter(Boolean).join(' · '),[b?Math.round(b*10)/10+'%':'',f?'+'+Math.round(f*10)/10+'%':''].filter(Boolean).join(' · ')]);
  return R.length?`<div class="hprop"><h4>${Lx('Свойства героя')}</h4>${R.map(([a,v])=>`<div class="r"><span>${a}</span><span>${v}</span></div>`).join('')}</div>`:''}
function heroSnap(){const h=H_(),k=wKind(),ms=matSh(),sk=shKind();return{tkD:Math.round(20*ms.c),tkC:Math.round(15*ms.c),dg:Math.round(dodge()*100),shC:sk==='b'?-30:sk==='t'?30:0,dmg:[atkMin(),atkMax()],arm:armorPts(),hp:maxHp(),blk:Math.round(gsum('blk')*10)/10,flee:Math.round(gsum('flee')*10)/10,pw:heroPow(),spd:k?WSPD[k]:null,rng:k?(k==='bow'||k==='staff'):null}}
function heroWith(it,side){const h=H_(),keep=SLOTS.map(([k])=>h[k]),sl=side||slotOf(it.type);handOff(it,side).forEach(k=>h[k]=null);h[sl]=it;const r=heroSnap();SLOTS.forEach(([k],i)=>h[k]=keep[i]);return r}
// карточка вещи в лагере (2026-12-16, общий дизайн шага 2): панель снизу; таблица «было → стало» по герою целиком (с учётом второй руки);
// кнопки: «Надеть» крупно, «Продать» и «Разобрать» в ряд (под замком — неактивны), «В кузницу →»; закрытие — свайп вниз или тап мимо
function homeCard(key){const it=itemBy(key);if(!it)return;const o=S.home,h=H_(),worn=key[0]==='h',sl=worn?key.slice(2):slotOf(it.type),ok=()=>itemBy(key)===it,two=!worn&&canOff(it);
  const B1=[],B2=[],B3=[];const close=()=>{const e=$('#isheet');if(e){e.classList.add('out');setTimeout(()=>e.remove(),180)}},act=f=>()=>{f();close()};
  const fixB=()=>{const c=fixCost(it),mk=MATK.find(k=>c.m[k]);return[Lt`Починить · ${c.g} зол.`+(mk?` + ${MATN[mk][0].toLowerCase()}`:''),act(()=>{if(!ok())return;const ok3=fixAnim(key);rdNote=[ok3?Lx('Починено — снова в полную силу'):Lx('Не хватает золота или материала'),ok3,Date.now()];save();renderHome();hud()}),'main']};
  if(worn){if(it.crk)B1.push(fixB());B2.push([Lx('Снять'),act(()=>{if(h[sl]!==it)return;o.stash.push(it);h[sl]=null;fixHands();h.hp=maxHp();save();renderHome();hud()})]);if(tab!=='smith')B2.push([Lx('В кузницу →'),act(()=>goSmith(key))])}
  else{const i=+key.split(':')[1],sw=side=>act(()=>{if(!ok())return;wkAsk(it,()=>{if(!ok())return;o.stash.splice(i,1);wear(it,x=>o.stash.push(x),side);h.hp=maxHp();save();renderHome();hud()},side)});
    if(two)(h.shield?[[Lx('В правую руку'),sw()],[Lx('В левую руку'),sw('shield')]]:[[Lx('В левую руку'),sw('shield')],[Lx('В правую руку'),sw()]]).forEach((b,q)=>B1.push([b[0],b[1],q?'':'main']));else B1.push([Lx('Надеть'),sw(),'main']);
    const sv=salIcons(it);
    B2.push([Lt`Продать · ${itemVal(it)}`,act(()=>{if(!ok()||it.lk)return;sellAsk(it,()=>{const q=o.stash.indexOf(it);if(q<0)return;o.stash.splice(q,1);o.gold+=itemVal(it);dLog('sell',{G:itemVal(it)},{sum:'G'});save();renderHome();hud()})}),'',!!it.lk],[sv?Lx('Разобрать: ')+sv:Lx('Разобрать: ничего'),act(()=>{if(!it.lk)salvageDlg(i)}),'',!!it.lk]);
    if(it.crk)B3.push(fixB().slice(0,2));
    if(tab!=='smith')B3.push([Lx('В кузницу →'),act(()=>goSmith(key))])} /* в самой кузнице кнопка лишняя */
  const old=$('#isheet');if(old)old.remove();const el=document.createElement('div');el.id='isheet';
  const bt=(L,n)=>L.length?`<div class="isb${n}">${L.map(([t,f,c,d],q)=>`<button data-b${n}="${q}" class="${c||''}"${d?' disabled':''}>${t}</button>`).join('')}</div>`:'';
  el.innerHTML=`<div class="isbg"></div><div class="isp"><i class="ishd"></i>`+cardCore(it,key)+bt(B1,1)+bt(B2,2)+bt(B3,3)+`<p class="ishint">${Lx('свайп вниз — закрыть')}</p></div>`;
  document.body.appendChild(el);itemIcon(el.querySelector('canvas[data-cic]'),it);matIcons(el);
  if(it.nw){delete it.nw;save();const c=document.querySelector(`#homeBody [data-ic="${key}"]`),g=c&&c.parentElement.querySelector('.tg.nw');if(g)g.remove()} /* открыли — уже не «Новое» */
  el.querySelector('.isbg').onclick=close;const pb=el.querySelector('[data-pot]');if(pb)pb.onclick=act(()=>goSmith(key,'rep'));[[B1,1],[B2,2],[B3,3]].forEach(([L,n])=>el.querySelectorAll(`[data-b${n}]`).forEach(b=>b.onclick=L[+b.dataset['b'+n]][1]));
  const lb=el.querySelector('[data-lk]');if(lb)lb.onclick=()=>{lkTog(it);const y=el.querySelector('.isp').scrollTop;homeCard(key);lkJust=0;const p=$('#isheet .isp');if(p){p.style.animation='none';p.scrollTop=y}const bg=$('#isheet .isbg');if(bg)bg.style.animation='none';renderHome()};
  const P=el.querySelector('.isp');let y0=null,dy=0;P.addEventListener('touchstart',e=>{if(P.scrollTop>0)return;y0=e.touches[0].clientY;dy=0;P.style.transition='none'},{passive:true});
  P.addEventListener('touchmove',e=>{if(y0===null)return;dy=Math.max(0,e.touches[0].clientY-y0);P.style.transform=`translateY(${dy}px)`},{passive:true});
  P.addEventListener('touchend',()=>{if(y0===null)return;y0=null;P.style.transition='';if(dy>80)close();else P.style.transform=''})}
