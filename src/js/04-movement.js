/* ---------- movement ---------- */
function path(tx,ty){
  const s=S.py*W+S.px,g=ty*W+tx,prev=new Int32Array(W*H).fill(-1);prev[s]=s;const q=[s];
  for(let i=0;i<q.length;i++){const c=q[i];if(c===g)break;const x=c%W,y=(c/W)|0;
    for(const[dx,dy]of D4){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const n=ny*W+nx;
      if(prev[n]!==-1||S.t[n]||!S.seen[n])continue;const o=S.obj[n];if(o&&o.k==='mon'&&n!==g)continue;prev[n]=c;q.push(n)}}
  if(prev[g]===-1)return null;const p=[];for(let c=g;c!==s;c=prev[c])p.push(c);return p.reverse();
}
const TRIV=6,DQ_HARD=1,DQ_DEAD=.5; // пороги метки: «Опасный» ниже 1, «Смертельно опасный» ниже 0,5 (замер ботом 2026-12-17: при q 1–1,6 бой стоит 9–18% здоровья, гибель почти нет; ниже 0,5 — частая гибель)
function danger(m,full){
  const pA=(atkMin()+atkMax())/2*(1-redM(m.def*4)),mA=Math.max(.01,(m.min+m.mx)/2*(1-red(armorPts(),m.f)));
  const k=Math.max(1,Math.ceil((full?m.max:m.hp)/pA)),d=Math.ceil(Math.max(1,full?maxHp():H_().hp)/mA),q0=d/k;
  // q0 — прежний счёт «удары до победы»: на нём держится баланс (опыт мастерства, «Ничтожный» и урезанная награда, «захват»), его не трогаем.
  // q — честная метка (пункт 2 «экономики уровней», 2026-12-17): время, за которое враг убьёт тебя, против времени, за которое ты убьёшь его.
  // Учтены мастерство, крит, благословения, скорость героя и врага, уворот, блок, а зелья — сколько успеешь выпить за бой (раз в PCD_S с).
  const h=H_(),wk=wKind(),hK=(1+.01*(wk?mLvl(wk):0))*(1+SP('dmg'))*(1+.5*crit())*(buff('mgt')?1.35:1)*(S.bl==='might'?1.2:S.bl==='weak'?.8:1);
  // удар на карте (аудит 2026-12-20): кинжал ×DAG_K, выстрел лука ×BOW_K (бронированная элита ×BOW_ARM), заряд посоха ×STAFF_K сквозь броню; q0 не трогаем
  const wM=wk==='dagger'?DAG_K:wk==='bow'?BOW_K*(elOf(m)===0?BOW_ARM:1):wk==='staff'?STAFF_K:1,pQ=wk==='staff'?(atkMin()+atkMax())/2:pA;
  const hDps=Math.max(.01,pQ*wM*hK/heroCd()),mHit=mA*PACE().dmg*(1+.06*.7)*(1-dodge())*(1-blk()/200)*(S.bl==='ward'?.8:1)*(1-SP('dr')),mDps=Math.max(.01,mHit/monCd(m));
  const tWin=(full?m.max:m.hp)/hDps,np=Math.min(h.potions||0,Math.floor(tWin/PCD_S)),hp=Math.max(1,full?maxHp():h.hp)+np*maxHp()*(has('v_alch')?.6:.4)*intK()*tmPotK();
  const q=hp/mDps/tWin;
  const lv=q0>=TRIV?[Lx('Ничтожный — награда за него мала'),'#9a948c']:q>=3?[Lx('Лёгкий противник'),'#9fe0a0']:q>=DQ_HARD?[Lx('По силам'),'#e3d36a']:q>=DQ_DEAD?[Lx('Опасный'),'#ff9a5a']:[Lx('Смертельно опасный'),'#ff5a4f'];
  return{k,d,lv,q,q0};
}
// приметы во внешности: одинаковый язык для всех монстров
function monSigns(m){const sk=skOf(m);if(!PXMON[sk]||m.beast)return'';const zt=pxZT(m.f||S.floor||1),t=m.sk?pxZ(zt):pxTier(m.f||S.floor||1),el=m.elite?AFX.findIndex(a=>a[0]===m.elite):-1,L=[];
  L.push((m.id==='golem'?[Lx('бурый камень — мелкие рубежи'),Lx('базальт — средняя глубина'),Lx('пепельный камень — большая глубина'),Lx('обсидиан с углями — самые глубины')]:sk==='rsk'?[Lx('светлые кости — рубежи 1–5'),Lx('серые кости — рубежи 6–10'),Lx('охристые кости — рубежи 11–15'),Lx('сизые кости — рубежи 16–20'),Lx('пепельные кости — рубежи 21–25'),Lx('чёрные кости — рубежи 26–30')]:(sk==='gob'||sk==='cut')?[Lx('болотная кожа — рубежи 1–5'),Lx('серо-зелёная кожа — рубежи 6–10'),Lx('охристая кожа — рубежи 11–15'),Lx('сизая кожа — рубежи 16–20'),Lx('пепельная кожа — рубежи 21–25'),Lx('чёрная кожа — рубежи 26–30')]:PXFUR[sk]?[Lx('бурый окрас — мелкие рубежи'),Lx('тёмный окрас — средняя глубина'),Lx('пепельный окрас — большая глубина'),Lx('чёрный окрас с угольками — самые глубины')]:[Lx('ржавое снаряжение — мелкие рубежи'),Lx('железное снаряжение — средняя глубина'),Lx('стальное снаряжение — большая глубина'),Lx('воронёное снаряжение — самые глубины')])[t]);
  if(m.sk&&pxA(zt))L.push(Lt`тлеющие трещины — пепельный круг ${pxA(zt)}`);
  const hrt=m.id==='golem',sg={golem:[Lx('белое сердце — броня'),Lx('красное сердце — бешенство'),Lx('зелёное сердце — живучесть'),Lx('голубое сердце — стремительность'),Lx('фиолетовое сердце — пришелец из глубин')],
    shade:[Lx('белый свет в капюшоне — броня'),Lx('красный свет в капюшоне — бешенство'),Lx('зелёный свет в капюшоне — живучесть'),Lx('голубой свет в капюшоне — стремительность'),Lx('фиолетовый свет в капюшоне — пришелец из глубин')],
    spider:[Lx('белый узор на брюшке — броня'),Lx('красный узор на брюшке — бешенство'),Lx('зелёный узор на брюшке — живучесть'),Lx('голубой узор на брюшке — стремительность'),Lx('фиолетовый узор на брюшке — пришелец из глубин')],
    gob:[Lx('белые глаза и тряпка — броня'),Lx('красные глаза и тряпка — бешенство'),Lx('зелёные глаза и тряпка — живучесть'),Lx('голубые глаза и тряпка — стремительность'),Lx('фиолетовые глаза и тряпка — пришелец из глубин')],
    cut:[Lx('белые глаза и повязка — броня'),Lx('красные глаза и повязка — бешенство'),Lx('зелёные глаза и повязка — живучесть'),Lx('голубые глаза и повязка — стремительность'),Lx('фиолетовые глаза и повязка — пришелец из глубин')],
    rsk:[Lx('белые глаза, стальная роспись — броня'),Lx('красные глаза и роспись — бешенство'),Lx('зелёные глаза и роспись — живучесть'),Lx('голубые глаза и роспись — стремительность'),Lx('фиолетовые глаза и роспись — пришелец из глубин')],
    dknight:[Lx('белые прорезь шлема и герб — броня'),Lx('красные прорезь шлема и герб — бешенство'),Lx('зелёные прорезь шлема и герб — живучесть'),Lx('голубые прорезь шлема и герб — стремительность'),Lx('фиолетовые прорезь шлема и герб — пришелец из глубин')]}[m.sk||m.id]||[Lx('белые глаза — броня'),Lx('красные глаза — бешенство'),Lx('зелёные глаза — живучесть'),Lx('голубые глаза — стремительность'),Lx('фиолетовые глаза — пришелец из глубин')];
  if(el>=0)L.push((hrt?Lx('каменные рога — элита'):PXFUR[sk]?Lx('рожки и шипы — элита'):Lx('рога — элита'))+', '+sg[el]);
  if(m.legend)L.push(Lx('золотая корона и рамка — легенда'));if(m.deep)L.push(sg[4]);
  return`<dt>${Lx('Приметы')}</dt><dd>${L.join('; ')}</dd>`}
function enemyCard(n){
  const m=S.obj[n].m,z=danger(m),now=performance.now(),stL=mStates(m,now),stT=k=>{const t=k==='stun'?m.stunT:k==='pin'?m.pinT:k==='sund'?m.sund:k==='slow'?m.slowT:k==='bl'?now+(m.bl.left||0)*1000:k==='burn'?now+(m.brn.left||0)*1000:k==='conf'?m.cfT:0;return t?` ${Math.max(1,Math.ceil((t-now)/1000))} ${Lx('с')}`:''};
  dialog(m.name,(PXMON[skOf(m)]?'<canvas id="ecv" width="240" height="240" style="width:110px;height:110px;display:block;margin:-6px auto 4px"></canvas>':'')+Lt`<p style="color:${z.lv[1]};font-weight:700;margin-bottom:8px">${z.lv[0]}</p>${stL.length?`<p class="est">${stL.map(k=>`<span class="tkl" style="--c:${STV[k].c}"><img src="${stIcon(k)}" alt="">${STV[k].n}${stT(k)}</span>`).join('')}${mHelpSt(m,now)?`<span class="tkl" style="--c:${STV.help.c}">${STV.help.n}</span>`:''}</p>`:''}<dl class="sheet">${m.legend?Lt`<dt>Легенда</dt><dd>${(CLAN[S.dun]&&CLAN[S.dun][m.id]||MON.find(x=>x.id===m.id)).name} невиданной силы. О таких шепчутся у костров, встречаются они редко. За победу — эпическая или уникальная вещь и голова для Зала трофеев</dd>`:''}${m.boss?Lx('<dt>Босс</dt><dd>охраняет лестницу, за победу — эпическая вещь</dd>'):''}${m.deep?Lt`<dt>Пришелец</dt><dd>забрёл с ${m.deep}-го рубежа: силён не по глубине, но за победу — редкая вещь или лучше</dd>`:''}${(m.elite?Lt`<dt>Элита</dt><dd>${m.elite}: ${AFX.find(a=>a[0]===m.elite)[1]}; награда больше, может выпасть вещь</dd>`:'')+monSigns(m)+senseRow(m)}<dt>Нрав</dt><dd>${m.boss?Lx('стоит на страже'):isChasing(n)?Lx('агрессивный, преследует тебя'):m.coward?Lx('трусливый, сам не нападёт'):Lx('агрессивный')}</dd><dt>Здоровье</dt><dd>${m.hp} / ${m.max}</dd><dt>Удар</dt><dd>${m.min}–${m.mx}</dd><dt>Скорость</dt><dd>${SPEEDTXT(m)}</dd><dt>Прогноз</dt><dd>ты победишь за ≈${z.k} ${z.k===1?Lx('удар'):z.k<5?Lx('удара'):Lx('ударов')}, он тебя — за ≈${z.d}</dd></dl><p>${isChasing(n)?Lx('Если не нападёшь сам, он нагонит тебя и ударит первым.'):Lx('Если обойдёшь, враг останется на месте.')}</p>`,
    [[Lx('В бой'),()=>heroAttack(n)],[Lx('Обойти'),()=>say(Lt`Ты решил не связываться с врагом «${m.name}».`)]]);
  const ec=$('#ecv');if(ec)portrait(ec,skOf(m),monV(m));
}
// шаг факела: −1 огня (Живое пламя и благословение — иногда без траты); общее для игры и бота
function torchBurn(){if(fpOn)return;if(!(has('f_torch')&&Math.random()<.2)&&!(Math.random()<RB('torch'))&&!trPutT())S.torch=Math.max(0,S.torch-1)}
/* знакомая дорога (2026-12-20): шаг по клетке, где герой уже ходил, — ¼ света: огонь тратится на каждый четвёртый такой шаг. Счёт ровный, без случайности. Общее для игры и бота */
function torchKnown(n){if(S.surf||!S.vis)return 0;const k=S.vis[n];S.vis[n]=1;if(S.rst){if(k)S.rst.sk++;else S.rst.sn++}if(!k)return 0;S.tqT=1;S.tq=((S.tq||0)+1)%4;return S.tq?1:0}
/* стоя факел горит по времени (владелец 2026-12-21): лечиться стоя на месте больше не бесплатно, а в темноте время идёт и для тварей.
   Время копится только вне боя и только пока герой лечится (здоровье не полное) или стоит во тьме (факел 0).
   Думать, смотреть карту и вещи с полным здоровьем при свете — бесплатно; бой — как раньше, факел только за шаги (замер новичков 2026-12-21).
   Счёт — по активному времени игры (мс между кадрами, а не число кадров): медленный телефон тратит столько же. На паузе (окно, меню, свёрнуто) — ни огня, ни здоровья.
   Один общий счётчик S.idl: шаг в новую клетку гасит только своё время (STEP_T). Ходьба — без двойной траты;
   стоять, упираться в стену, водить пальцем внутри клетки, «шаг — стоп — шаг» — время всё равно копится.
   Восстановление здоровья — тоже здесь (было по таймеру раз в 0,5 с и шло даже в фоне) */
const IDLE_S=4,STEP_T=.5,REGEN=.005;
function vitalTick(raw){if(!S||!inRaid()||!S.t||S.surf||busy())return;const rt=raw>1000?0:Math.min(raw,250)/1000;if(!rt)return;
  if(CH().length||fpDuOn())return;const h=H_(),mh=maxHp(),heal=h.hp<mh&&h.hp>0;
  if(heal){S.rg=(S.rg||0)+mh*REGEN*rt*(1+SP('reg')+.4*bl('hearth'));if(S.rg>=1){const a=Math.floor(S.rg);S.rg-=a;h.hp=Math.min(mh,h.hp+a);hud()}}
  if(S.vale||!(heal||S.torch<=0))return;S.idl=(S.idl||0)+rt;while(S.idl>=IDLE_S){S.idl-=IDLE_S;torchTick()}}
function torchTick(skip){if(S.surf)return;
  const before=S.torch;if(!skip)torchBurn();if(S.rst&&S.torch<=0)S.rst.dk++;
  const w=before>30&&S.torch===30?Lx('Факел начинает тускнеть. Осталось 30 шагов света.'):before>10&&S.torch===10?Lx('Факел вот-вот погаснет! Из темноты доносятся звуки.'):before>0&&S.torch===0?Lx('Факел погас. Во тьме просыпаются твари.'):'';
  if(w)setTimeout(()=>say(w),0);
  const ch=S.torch<=0?.18:S.torch<15?.06:0;if(S.hzGap>0)S.hzGap--;if(S.torch>=15)S.hzN=0; /* снова светло — тьма «забыла» героя */
  if(ch&&!(S.hzGap>0)&&Math.random()<ch&&CH().filter(c=>S.obj[c.n]&&S.obj[c.n].m.id==='horror').length<3)spawnHorror();
}
/* передышка: после появления твари следующая — не раньше чем через HZ_GAPS шагов; тьма сгущается: 12, 12, 9, 6… (шаги идут и в бою — задержался во тьме, твари собираются в стаю); свет сбрасывает отсчёт */
const HZ_GAPS=[12,12,9,6];
function spawnHorror(){S.hzN=S.hzN||0;S.hzGap=HZ_GAPS[Math.min(S.hzN,HZ_GAPS.length-1)];S.hzN++;
  const d=bfs(S.t,S.py*W+S.px),c=[],wall=arOn(); /* пока стоит стена пепла — Тварь рождается только снаружи круга и ждёт у стены (решение владельца 2026-12-15) */
  for(let i=0;i<W*H;i++)if(d[i]>=3&&d[i]<=6&&!S.obj[i]&&!(wall&&arIn(i))&&!(i%W===S.ex&&((i/W)|0)===S.ey)&&!(i%W===S.ox&&((i/W)|0)===S.oy))c.push(i);
  if(!c.length)return;const n=pick(c),m=mkMon(MON.find(x=>x.id==='horror'),S.floor);m.spotted=1;m.coward=false;
  S.obj[n]={k:'mon',m};CH().push({n,t:0});FX.push({k:'alert',n,t0:performance.now()},{k:'edge',t0:performance.now()});
  setTimeout(()=>say(Lx('Из тьмы выползает Тварь и идёт на свет твоего факела!'),Lx('Из тьмы ползёт Тварь — на твой свет!')),0);
}
// чуткость: на каком расстоянии вид врага замечает героя (клетки). Яркий факел выдаёт тебя раньше, слабый — позже; ловкость и «Разведчик» помогают красться.
const SENSE={bat:3.5,shade:3,spider:2.5,ghoul:2,dknight:2,skel:1.5,golem:1.5,horror:4};
const senseBase=m=>SENSE[m.id]||2;
function senseR(m){let r=senseBase(m)+(S.torch>60?.5:S.torch>30?0:S.torch>0?-.5:-1)-Math.max(0,stA('agi')-5)*.05-(heroTr('shg')?TR_K.shg:0);return Math.max(1.2,r)} // «Тихий шаг» — на клетку позже
const senseTxt=m=>{const b=senseBase(m);return b>=3?Lx('замечает издалека'):b<=1.6?Lx('замечает только вблизи'):Lx('замечает на среднем расстоянии')};
const senseRow=m=>m.boss?'':'<dt>'+Lx('Чутьё')+'</dt><dd>'+senseTxt(m)+'</dd>';
// враг заметил героя: трус держится в стороне, остальные бросаются в погоню. Возвращает строку для сообщения.
function notice(n){const o=S.obj[n];if(!o||o.k!=='mon'||o.m.spotted)return'';if(o.m.dummy)return'';if((heroHidden()||performance.now()<trQuietT)&&!o.m.boss)return''; // герой скрыт в тени («Скрыться») или только что убил без шума («Тихая смерть») // манекен тренировки: стоит на месте и никого не замечает
  o.m.spotted=1;o.m.sus=0;
  if(o.m.coward===undefined)o.m.coward=Math.random()<info(o.m).coward;
  if(o.m.id==='deer'){deerFlee(n);return Lx('Олень заметил тебя и бросился прочь.')}
  if(o.m.boss)return Lt`${o.m.name} охраняет лестницу вниз. Вокруг — круг пепла: войдёшь в него — бой до конца.`;
  if(o.m.coward)return Lt`«${o.m.name}» заметил тебя, но держится в стороне.`;
  if(!isChasing(n))CH().push({n,t:0});FX.push({k:'alert',n,t0:performance.now()},{k:'edge',t0:performance.now()});return Lt`«${o.m.name}» заметил тебя и бросается в атаку!`}
// каждый кадр: враг в радиусе чуткости и в прямой видимости — над ним «?»; герой не ушёл за PACE().sus — враг заметил его
function susTick(now){if(S.vale)valeTick();if(S.surf||!S.t||heroHidden())return;if(S.hx===undefined){S.hx=S.px+.5;S.hy=S.py+.5}const msgs=[];
  for(let n=0;n<W*H;n++){const o=S.obj[n];if(!o||o.k!=='mon')continue;const m=o.m;
    /* временно до шага 6 (владелец 2026-12-21): трус, к которому герой подошёл вплотную, «загнан в угол» и дерётся — не стоит рядом без дела */
    if(m.spotted&&m.coward&&!m.boss&&!m.dummy&&m.id!=='deer'&&!isChasing(n)&&MF()&&S.seen[n]===2&&mfNear(n)){m.coward=false;mfAggro(n);msgs.push(Lt`«${m.name}» загнан в угол и бросается на тебя!`);continue}
    if(m.spotted||m.boss||m.dummy||isChasing(n)){m.sus=0;continue}
    if(now<trQuietT){m.sus=0;continue} // «Тихая смерть»: остальные тебя не заметили
    const x=n%W,y=(n/W)|0,d=Math.hypot(x+.5-S.hx,y+.5-S.hy);
    if(d>senseR(m)||!los(S.px,S.py,x,y)){m.sus=0;continue}
    if(!m.sus){m.sus=now;FX.push({k:'sus',n,t0:now});if(S.home&&!S.home.susTip){S.home.susTip=1;hint(Lx('Над врагом «?» — он что-то почуял. Отойди, пока не заметил, или нападай первым. Слабый факел и ловкость помогают красться.'),Lx('над врагом «?» — он тебя почуял'))}}
    else if(now-m.sus>=PACE().sus){const t=notice(n);if(t)msgs.push(t)}}
  if(msgs.length)say(msgs.join(' ')+(msgs.length>1?Lx(' Осторожно!'):''))}
function spot(){
  const msgs=[];
  // ловушки больше не замечаются на ходу рядом — только когда на них наступаешь (см. step)
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=S.px+i,Y=S.py+j;if(X<0||Y<0||X>=W||Y>=H)continue;const n=Y*W+X,o=S.obj[n];
    if(!o||o.k!=='mon'||o.m.spotted)continue;const t=notice(n);if(t){msgs.push(t);if(!o.m.agg)o.m.surp=performance.now()}} // подошёл вплотную незамеченным — миг на удар «врасплох»
  if(msgs.length)say(msgs.join(' ')+(msgs.length>1?Lx(' Осторожно!'):''));
  return msgs.length;
}
function go(tx,ty){
  if(busy()||walking)return;
  let dx=tx-S.px,dy=ty-S.py;if(!dx&&!dy)return;
  if(Math.abs(dx)>=Math.abs(dy)){dx=Math.sign(dx);dy=0}else{dy=Math.sign(dy);dx=0}
  const x=S.px+dx,y=S.py+dy;
  if(x<0||y<0||x>=W||y>=H||S.t[y*W+x]){say(Lx('Там стена.'));return}
  const o=S.obj[y*W+x];
  if(o&&o.k==='mon'&&S.seen[y*W+x])return enemyCard(y*W+x);
  walking=[y*W+x];step();
}
function step(){
  if(!walking||!walking.length||busy()||trHeld(performance.now())){walking=null;return} // капкан/оглушение — ни шагу
  const n=walking.shift(),x=n%W,y=(n/W)|0;let o=S.obj[n];
  if(!arStep(n)){walking=null;return} // стена пепла: выход из арены Стража — только через выбор
  // ловушка не видна заранее: проявляется, когда на неё наступаешь. С шансом (от Ловкости) герой успевает остановиться — она остаётся видна,
  // а с механизма он снимает золото и материалы. Не успел — срабатывает прямо на карте (take → trapSpring). Замеченную можно обойти; наступишь — сработает.
  if(o&&o.k==='trap'&&!o.found&&!o.chk){o.chk=1;if(Math.random()<trapNotice()){o.found=1;S.seen[n]=Math.max(S.seen[n]||0,1);FX.push({k:'alert',n,t0:performance.now()});walking=null;stopMove();trapReward(o.kind);return}}
  if(o&&o.k==='chest'&&o.mimic){walking=null;const m=mkMon(MON.find(x=>x.id==='mimic'),S.floor);m.spotted=1;m.coward=false;S.obj[n]={k:'mon',m};S.seen[n]=2;
    const t0=performance.now();FX.push({k:'lunge',n,id:'mimic',t0},{k:'flash',t0:t0+150});lock=1;try{navigator.vibrate&&navigator.vibrate(90)}catch(e){}say(Lx('Сундук распахивает пасть — это мимик!'));setTimeout(()=>{lock=0;if(MF())mfAggro(n);else ambush([n],Lx('бросается на тебя!'))},550);save();return}
  if(o&&o.k==='mon'){walking=null;const fresh=S.seen[n]<2;S.seen[n]=2;if(fresh)say(Lt`Из тумана выходит враг «${o.m.name}»!`);heroAttack(n);return}
  const quiet=objQuiet(n); /* в бою (и после закрытого окна, пока не отошёл) ходьба по предмету окон не открывает — см. 16-input.js */
  S.px=x;S.py=y;reveal(x,y);S.idl=Math.max(0,(S.idl||0)-STEP_T);torchTick(torchKnown(n));arEnter();noAskTick();if(S.rsc)rscTick();
  let stop=false;
  if(o&&quiet&&(o.k==='altar'||o.k==='lchest'||o.k==='loot'&&o.L.t==='gear'))o=null;
  if(o){if(o.k==='altar'){objAsked(n);setTimeout(()=>{if(!lock&&!busy())altarMenu(o)},0)}else if(o.k==='relic')relicTake(n);else if(o.k==='brazier'){if(!o.used){S.torch=Math.min(100,S.torch+35);if(S.rst)S.rst.br++;say(Lx('Ты зажёг факел от жаровни: +35 к свету. Жаровня прогорела — осталась зола, через неё можно пройти.'),Lx('Факел ожил от жаровни: +35 света.'))}brazAsh(n)}else if(o.k==='lchest'){objAsked(n);setTimeout(()=>{if(!lock&&!busy()&&S.obj[n]===o)lockMenu(n)},0)}else{if(o.k==='loot'&&o.L.t==='gear')objAsked(n);take(n,o)}stop=true}
  if((x===S.ex&&y===S.ey)||(x===S.ox&&y===S.oy)){if(CH().length&&!arOn()){CH().forEach(c=>{const o=S.obj[c.n];if(o&&o.k==='mon'){o.m.spotted=0;if(o.m.hn!==undefined&&o.m.hn!==c.n)RT().push({n:c.n,fx:c.fx,fy:c.fy,w:1.2})}});S.chasers=[];say(Lx('Ты оторвался от погони.'))}}
  else chaseTick();
  spot();
  if(busy()&&!$('#fight').hidden){walking=null;save();hud();return}
  if(x===S.ex&&y===S.ey){if(!(S.sealed&&arOn())&&!quiet){stop=true;objAsked(n);askExit()}else if(quiet)cmbHint(n)} /* в бою со Стражем (стена пепла поднята) лестница молчит — герой просто пробегает (комментарий владельца) */
  else if(x===S.ox&&y===S.oy){if(!quiet){stop=true;objAsked(n);askOut()}else cmbHint(n)}
  save();hud();tipCheck();
  if(stop||!walking||!walking.length){walking=null;if(!stop&&holdDir&&!holdT)holdT=setTimeout(()=>{holdT=0;holdWalk()},170);return}
  setTimeout(step,115);
}
// жаровня отдала огонь — становится золой на полу (узор пола, не предмет): через неё ходят герой и враги, путь тапом идёт насквозь
const ASH_DEC=99;function brazAsh(n){S.obj[n]=null;if(S.dec)S.dec[n]=ASH_DEC}
function take(n,o){
  if(o.k==='loot'){if(o.rsc)return rscTake(n);if(o.L.t==='gear'){setTimeout(()=>{if(S.obj[n]===o&&!busy())itemCard('g:'+n)},0);return}S.obj[n]=null;const left=grantLoot(o.L);if(left){o.L.c=left;S.obj[n]=o}return}
  const b=S.bag,h=H_();S.obj[n]=null;
  // всплывающая надпись над героем, как у добычи из сундука
  const fl=L=>floatTxt('+ '+lootName(L),lootCol(L));
  if(o.k==='potion'){if(h.potions>=potMax()){S.obj[n]=o;potFull();return}h.potions++;say(Lx('Найдено зелье лечения.'));fl({t:'potion'})}
  else if(o.k==='gold'){const v=gm(o.v);b.gold+=v;say(Lt`Горсть монет: +${v} золота в рюкзак.`);fl({t:'gold',v})}
  else if(o.k==='food'){b.food++;say(Lx('Найден паёк. Съешь его на привале у лестницы вниз — или донеси до убежища.'),Lx('Паёк. Съешь у лестницы — или донеси.'));fl({t:'food'})}
  else if(o.k==='oil'){S.torch=Math.min(100,S.torch+25);if(S.rst)S.rst.oil++;say(Lx('Фляга масла: факел +25.'));fl({t:'oil'})}
  else if(o.k==='trap')trapSpring(n,o.kind);
  else if(o.k==='chest'){
    const r=Math.random(),L=[];
    if(r<.08){say(Lx('Сундук пуст. Кто-то побывал здесь раньше.'));chestFx(n,'chest',0);return}
    else if(r<.39)L.push({t:'gold',v:gm(R(14,28)*GF(S.floor))});
    else if(r<.48){const x=Math.random();L.push({t:x<.7?'potion':x<.85?'ps':'pm'})}
    else if(r<.6)L.push({t:'food',c:R(1,2)});
    else if(r<.72)L.push({t:'oil'});
    else if(r<.8)L.push({t:'picks',c:R(1,2)});
    else L.push({t:'gear',it:srcDo('chest',()=>rollItem())});
    if(Math.random()<.4)L.push({t:'gold',v:gm(R(5,12)*GF(S.floor))});
    if(S.floor>=ORE_CHEST_F&&Math.random()<ORE_CHEST_P)bagOre(1);
    if(S.floor>=FM_F&&fmHere()&&Math.random()<FM_CHEST_P)bagFm(1);
    chestFx(n,'chest',0);spill(n,L);say(Lt`Сундук открыт! Добыча высыпалась рядом: ${L.map(lootName).join(', ')}. Нажми на предмет, чтобы рассмотреть.`);
  }
}
function lockMenu(n){
  const o=S.obj[n],L=LOCKS[o.tier],pk=S.picks||0,chased=CH().length>0;
  if(chased){floatTxt(Lx('Сначала оторвись от погони'),'#ff9a5a');return} /* в погоне окно с одной кнопкой «Оставить» только мешало бою */
  const btn=[];
  if(!chased&&pk)btn.push([Lt`Отмычкой (есть ${pk})`,()=>pickStart(n)]);
  if(!chased)btn.push([Lt`Силой · кубик ${forceNeed(o.tier)}+`,()=>forceOpen(n)]);
  btn.push([Lx('Оставить'),()=>say(Lt`${L.n} подождёт. Сундук останется здесь.`)]);
  dialog(Lx('Запертый сундук'),Lt`<p><b style="color:var(--ink)">${L.n}</b>: ${L.pins} ${plural(L.pins,Lx('штифт'),Lx('штифта'),Lx('штифтов'))}. Внутри — вещь или материалы для кузницы, и редкая вещь попадается чаще, чем просто на полу.</p>${chased?Lx('<p style="color:#ff7a70">За тобой гонятся — сейчас не до замков. Оторвись и вернись.</p>'):Lt`<p>${pk?Lx('Отмычкой: лови момент, когда метка в зелёной зоне. Промах сбивает штифт, а отмычка может сломаться.'):Lx('Отмычек нет — их продаёт торговец в убежище.')} Силой: бросок d20. Высокий бросок — добыча цела, пониже — хрупкое разобьётся, ниже порога — сундук в щепки. Сила снижает пороги. Взлом громкий — враги рядом услышат.</p>`}`,btn);
}
function lockLoot(n,tier,broken){
  const o=S.obj[n],b=S.bag,h=H_();S.obj[n]=null;oqChest();
  const L=[{t:'gold',v:gm(R(20,36)*GF(S.floor)*(1+tier*.5))}];
  if(!broken){const it=srcDo('lock',()=>rollItem(undefined,2+tier*.5,.25)),M=gearCut(it);if(M)L.push(...M);else L.push({t:'gear',it})}
  if(!broken&&Math.random()<.35)L.push({t:Math.random()<.5?'potion':'oil'});
  if(!broken&&Math.random()<.25)L.push({t:Math.random()<.5?'ps':'pm'});
  if(!broken&&S.floor>=ORE_CHEST_F&&Math.random()<ORE_LCHEST_P)bagOre(1);
  if(!broken&&S.floor>=FM_F&&fmHere()&&Math.random()<FM_LCHEST_P)bagFm(1);
  chestFx(n,'lchest',tier);spill(n,L);hud();save();
  return Lt`Сундук открыт! Добыча высыпалась рядом: ${L.map(lootName).join(', ')}.`+(broken?Lx(' От удара разбилось всё хрупкое: вещь и склянки внутри. Уцелело только золото.'):'')+Lx(' Нажми на предмет, чтобы рассмотреть.');
}
/* бросок записывается в сундук и в сохранение ДО показа кубика (поиск лазеек, 2026-12-20): перезагрузка его не перебросит —
   при загрузке исход уже сделанного броска применяется сам (forceBack), ровно один раз */
function forceOpen(n){
  const o=S.obj[n];if(!o.fr){torchTick();o.fr=forceRoll(o.tier);save()}const r=o.fr;lock=1;stopMove();
  diceRoll({title:LOCKS[o.tier].n,need:r.need,clean:r.clean,note:Lx('Сила и «Громила» снижают пороги.'),roll:r,
    verdict:{crit:Lx('Крит! Замок слетел'),open:Lx('С запасом — добыча цела'),broke:Lx('Впритык — хрупкое разобьётся'),fail:Lx('Провал — сундук не выдержит')}},()=>
  {lock=0;if(S.obj[n]!==o)return;forceEnd(n,o)});
}
function forceEnd(n,o){const r=o.fr,ok=r.out!=='fail',br=r.out==='broke';delete o.fr;const c=noise(6),nz=c?Lt` Грохот разбудил врагов поблизости: ${c}.`:''; // взлом — громко; итог сразу на карте, без отдельной сцены
  if(br)chestBreak(n,o.tier,false);
  if(ok)say(lockLoot(n,o.tier,br)+nz);else{chestBreak(n,o.tier,true);S.obj[n]=null;say(Lx('Крышка трещит, и сундук разлетается в щепки вместе со всем содержимым.')+nz,Lx('Сундук — в щепки. Вместе с добром.'));hud();save()}}
function forceBack(){(S.obj||[]).forEach((o,n)=>{if(o&&o.k==='lchest'&&o.fr)forceEnd(n,o)})}
// щепки на карте: big — сундук разлетается на куски (провал), иначе — только щепки (треснул, хрупкое разбилось)
function chestBreak(n,v,big){const rnd=(a,b)=>a+Math.random()*(b-a),P=[],C=['#6b4426','#8a5a34','#3c2414','#b08040'];
  for(let i=0;i<(big?16:8);i++)P.push({vx:rnd(-1.3,1.3),vy:rnd(-1.5,-.4),c:C[i%4],s:Math.random()<.4?2:1});
  const t0=performance.now();FX.push({k:'cbreak',n,v,big,P,t0},{k:'shk',a:big?.6:.3,t0});try{navigator.vibrate&&navigator.vibrate(big?[40,30,70]:40)}catch(e){}}
let P=null;
function pickStart(n){
  if(!tutSeen('lock'))return teach('lock',Lx('Как взломать замок'),Lx('<p>В замке несколько штифтов — их видно сверху. Отмычка подбрасывает текущий штифт вверх и вниз.</p><p>Когда штифт <b>замер наверху у золотой линии</b>, а на полоске горит зелёная зона, — жми. Штифт встанет на место, и ты перейдёшь к следующему.</p><p>Промахнёшься — штифт может сорваться вниз, а отмычка — сломаться. Спешить некуда: дождись удобного момента. «Отступить» — уйти от замка без потерь.</p>'),()=>pickStart(n));
  const o=S.obj[n],L=LOCKS[o.tier];
  P={n,tier:o.tier,L,set:0,t0:performance.now(),z:0,busy:0};pickZone();
  // окно взлома с прошлого сундука: надпись «Открыто!», тряска и цвет полоски не должны проиграться заново
  $('#pfx').textContent='';$('#pfx').className='';$('#lbar').classList.remove('bad','ok');$('#pick .card').classList.remove('shake');
  $('#pT').textContent=L.n;$('#pick').hidden=false;pickUi(Lx('Отмычка подбрасывает штифт. Жми, когда он замрёт наверху у золотой линии.'));$('#ptry').focus();
  requestAnimationFrame(pickTick);
}
function pickZone(){const w=Math.min(.34,(P.L.zone*.75+stA('agi')*.004));P.w=w;P.z=0;P.sw=Math.max(650,(P.L.sweep-P.set*80)*(.85+Math.random()*.35));P.t0=performance.now()}
function pickPh(ts){const t=(((ts-P.t0)%P.sw)+P.sw)%P.sw/P.sw,w=P.w,e=x=>1-(1-x)*(1-x);
  if(t<.3)return{p:e(t/.3),hold:t>.27};if(t<.3+w)return{p:1,hold:true};if(t<.3+w+.22)return{p:1-e((t-.3-w)/.22),hold:t<.3+w+.025};return{p:0,hold:false}}
function pickFx(t,c){const e=$('#pfx');e.textContent=t;e.className=c;void e.offsetWidth;e.className=c+' go'}
function pickUi(t,fx={}){
  const L=$('#pins');L.innerHTML=Array.from({length:P.L.pins},(_,i)=>`<div class="pin${i<P.set?' on':''}${i===P.set?' cur':''}${fx.jump===i?' jump':''}${fx.fall===i?' fall':''}"><i class="sp"></i><i class="dr"></i><i class="kp"></i></div>`).join('')+`<div class="lp${fx.broke?' broke':''}"><b></b><u></u></div>`;
  const cur=L.querySelectorAll('.pin')[Math.min(P.set,P.L.pins-1)];const lp=L.querySelector('.lp');
  if(cur)lp.style.width=(cur.offsetLeft+cur.offsetWidth/2+6)+'px';
  if(fx.broke)setTimeout(()=>{if(P&&!P.busy)pickUi(t)},650);
  $('#pzn').style.left=P.z*100+'%';$('#pzn').style.width=P.w*100+'%';
  $('#pk').innerHTML=(t?t:'&nbsp;')+Lt`<div class="picks" title="Отмычки">${Array.from({length:Math.min(10,Math.max(S.picks||0,0))},()=>'<i></i>').join('')}${fx.broke?'<i class="x"></i>':''}</div><span style="font-size:12px">отмычек: ${S.picks||0}</span>`;
}
function pickTick(ts){if(!P||$('#pick').hidden)return;
  if(!P.busy){const ph=pickPh(ts),pin=$('#pins .pin.cur'),lp=$('#pins .lp');
    if(pin){pin.querySelectorAll('.dr,.kp').forEach(e=>{e.style.transition='none';e.style.transform=`translateY(${-22*ph.p}px)`});pin.classList.toggle('top',ph.hold)}
    if(lp){lp.style.transition='none';lp.style.transformOrigin='0 50%';lp.style.transform=`rotate(${-Math.atan2(22*ph.p,lp.offsetWidth)*57.3}deg)`}}
  requestAnimationFrame(pickTick)}
function pickClose(){$('#pick').hidden=true;P=null}
function pickTry(){
  if(!P||P.busy)return;const now=performance.now(),bar=$('#lbar');
  bar.classList.remove('bad','ok');void bar.offsetWidth;
  if(pickPh(now).hold){
    P.set++;bar.classList.add('ok');try{navigator.vibrate&&navigator.vibrate(20)}catch(e){}
    if(P.set>=P.L.pins){const n=P.n,t=P.tier;P.busy=1;pickUi(Lx('Замок поддался!'),{jump:P.set-1});pickFx(Lx('Открыто!'),'g');setTimeout(()=>{pickClose();say(lockLoot(n,t,false))},900);return}
    pickZone();pickUi(Lx('Штифт встал на место. Следующий!'),{jump:P.set-1});pickFx(Lx('Щёлк!'),'g');return}
  bar.classList.add('bad');try{navigator.vibrate&&navigator.vibrate([30,40,30])}catch(e){}
  const drop=P.set>0;if(drop)P.set--;torchTick();
  if(Math.random()<.4){S.picks--;save();hud();
    const cd=$('#pick .card');cd.classList.remove('shake');void cd.offsetWidth;cd.classList.add('shake');try{navigator.vibrate&&navigator.vibrate([70,40,90])}catch(e){}
    pickFx(Lx('Хрусь!'),'r');
    if(S.picks<=0){P.busy=1;pickUi(Lx('Отмычка сломалась. Больше отмычек нет.'),{broke:1,fall:drop?P.set:-1});setTimeout(()=>{pickClose();floatTxt(Lx('Все отмычки сломаны!'),'#ff5a4f');say(Lx('Последняя отмычка сломалась. Сундук остался запертым — можно попробовать силой.'),Lx('Последняя отмычка — пополам. Осталась сила.'))},1300);return}
    pickZone();pickUi(Lt`Отмычка сломалась${drop?Lx(', и штифт сорвался вниз'):''}! Берёшь новую.`,{broke:1,fall:drop?P.set:-1});return}
  pickZone();pickUi(drop?Lx('Мимо — штифт сорвался вниз.'):Lx('Мимо. Отмычка уцелела.'),{fall:drop?P.set:-1});pickFx(Lx('Мимо'),'n');save();
}
$('#ptry').onclick=pickTry;
$('#pins').addEventListener('pointerdown',e=>{e.preventDefault();pickTry()});
$('#pquit').onclick=()=>{pickClose();save();hud();say(Lx('Ты отступил от замка. Сундук остался на месте.'))};
const TRAPS={spikes:{n:Lx('Капкан'),dmg:.12,txt:Lx('Лязг — капкан захлопнулся на ноге!')},darts:{n:Lx('Дротики'),dmg:.10,txt:Lx('Из стены летят дротики!')},rocks:{n:Lx('Камнепад'),dmg:.12,txt:Lx('Потолок трещит — сейчас посыплются камни!')}}; // 'spikes' — капкан (старое имя в сохранениях); как срабатывают — 17g-traps.js
const BLESS={might:[Lx('Ярость'),Lx('+20% к урону до конца вылазки')],ward:[Lx('Защита'),Lx('−20% урона по тебе до конца вылазки')],weak:[Lx('Слабость'),Lx('−20% к урону до конца вылазки')]};
function noise(r){const d=bfs(S.t,S.py*W+S.px);let c=0;for(let i=0;i<W*H;i++){const o=S.obj[i];if(!o||o.k!=='mon'||o.m.boss||o.m.dummy||o.m.duel||d[i]<1||d[i]>r||isChasing(i))continue;
  if(o.m.coward===undefined)o.m.coward=Math.random()<info(o.m).coward;if(o.m.coward)continue;o.m.spotted=1;CH().push({n:i,t:0});FX.push({k:'alert',n:i,t0:performance.now()});c++}return c}
const trapNotice=()=>Math.min(.9,.45+stA('agi')*.03);
// заметил ловушку (Ловкость) — остановился и снял с механизма золото и материалы (раньше — за обезвреживание; мини-игр больше нет)
function trapReward(kind){const b=S.bag,f=S.floor;if(!b.mat)b.mat={};const add=(k,n)=>{b.mat[k]=(b.mat[k]||0)+n;floatTxt(`+${n} ${MATN[k][0].toLowerCase()}`,MATN[k][1])};
  const v=gm(R(6,12)*GF(f)*(kind==='darts'?1.6:1));b.gold+=v;floatTxt(Lt`+${v} золота`,'#ffd36a');
  if(kind==='spikes')add('scale',R(1,2));if(kind==='rocks'){add('scale',1);if(Math.random()<.25)add('moon',1)}
  const nm=TRAPS[kind].n;say(kind==='darts'?Lt`Ты заметил ловушку «${nm}» и вовремя остановился. С механизма: ${v} золота. Обойди её — наступишь, сработает.`:Lt`Ты заметил ловушку «${nm}» и вовремя остановился. С механизма: ${v} золота и материалы (твои, если донесёшь до выхода). Обойди её — наступишь, сработает.`,Lt`Ловушка «${nm}» — вовремя замер. +${v} золота.`);hud();save()}
