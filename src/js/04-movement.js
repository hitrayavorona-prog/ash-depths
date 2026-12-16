/* ---------- movement ---------- */
function path(tx,ty){
  const s=S.py*W+S.px,g=ty*W+tx,prev=new Int32Array(W*H).fill(-1);prev[s]=s;const q=[s];
  for(let i=0;i<q.length;i++){const c=q[i];if(c===g)break;const x=c%W,y=(c/W)|0;
    for(const[dx,dy]of D4){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const n=ny*W+nx;
      if(prev[n]!==-1||S.t[n]||!S.seen[n])continue;const o=S.obj[n];if(o&&o.k==='mon'&&n!==g)continue;prev[n]=c;q.push(n)}}
  if(prev[g]===-1)return null;const p=[];for(let c=g;c!==s;c=prev[c])p.push(c);return p.reverse();
}
const TRIV=6;
function danger(m,full){
  const pA=(atkMin()+atkMax())/2*(1-redM(m.def*4)),mA=Math.max(.01,(m.min+m.mx)/2*(1-red(armorPts())));
  const k=Math.max(1,Math.ceil((full?m.max:m.hp)/pA)),d=Math.ceil(Math.max(1,full?maxHp():H_().hp)/mA),q=d/k;
  const lv=q>=TRIV?[Lx('Ничтожный — награда за него мала'),'#9a948c']:q>=3?[Lx('Лёгкий противник'),'#9fe0a0']:q>=1.6?[Lx('По силам'),'#e3d36a']:q>=1?[Lx('Опасный'),'#ff9a5a']:[Lx('Смертельно опасный'),'#ff5a4f'];
  return{k,d,lv,q};
}
// приметы во внешности: одинаковый язык для всех монстров
function monSigns(m){const sk=skOf(m);if(!PXMON[sk])return'';const zt=pxZT(m.f||S.floor||1),t=m.sk?pxZ(zt):pxTier(m.f||S.floor||1),el=m.elite?AFX.findIndex(a=>a[0]===m.elite):-1,L=[];
  L.push((m.id==='golem'?[Lx('бурый камень — мелкие этажи'),Lx('базальт — средняя глубина'),Lx('пепельный камень — большая глубина'),Lx('обсидиан с углями — самые глубины')]:sk==='rsk'?[Lx('светлые кости — этажи 1–5'),Lx('серые кости — этажи 6–10'),Lx('охристые кости — этажи 11–15'),Lx('сизые кости — этажи 16–20'),Lx('пепельные кости — этажи 21–25'),Lx('чёрные кости — этажи 26–30')]:(sk==='gob'||sk==='cut')?[Lx('болотная кожа — этажи 1–5'),Lx('серо-зелёная кожа — этажи 6–10'),Lx('охристая кожа — этажи 11–15'),Lx('сизая кожа — этажи 16–20'),Lx('пепельная кожа — этажи 21–25'),Lx('чёрная кожа — этажи 26–30')]:PXFUR[sk]?[Lx('бурый окрас — мелкие этажи'),Lx('тёмный окрас — средняя глубина'),Lx('пепельный окрас — большая глубина'),Lx('чёрный окрас с угольками — самые глубины')]:[Lx('ржавое снаряжение — мелкие этажи'),Lx('железное снаряжение — средняя глубина'),Lx('стальное снаряжение — большая глубина'),Lx('воронёное снаряжение — самые глубины')])[t]);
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
  const m=S.obj[n].m,z=danger(m);
  dialog(m.name,(PXMON[skOf(m)]?'<canvas id="ecv" width="240" height="240" style="width:110px;height:110px;display:block;margin:-6px auto 4px"></canvas>':'')+Lt`<p style="color:${z.lv[1]};font-weight:700;margin-bottom:8px">${z.lv[0]}</p><dl class="sheet">${m.legend?Lt`<dt>Легенда</dt><dd>${(CLAN[S.dun]&&CLAN[S.dun][m.id]||MON.find(x=>x.id===m.id)).name} невиданной силы. О таких шепчутся у костров, встречаются они редко. За победу — эпическая или уникальная вещь и голова для Зала трофеев</dd>`:''}${m.boss?Lx('<dt>Босс</dt><dd>охраняет лестницу, за победу — эпическая вещь</dd>'):''}${m.deep?Lt`<dt>Пришелец</dt><dd>забрёл с ${m.deep}-го этажа: силён не по глубине, но за победу — редкая вещь или лучше</dd>`:''}${(m.elite?Lt`<dt>Элита</dt><dd>${m.elite}: ${AFX.find(a=>a[0]===m.elite)[1]}; награда больше, может выпасть вещь</dd>`:'')+monSigns(m)+senseRow(m)}<dt>Нрав</dt><dd>${m.boss?Lx('стоит на страже'):isChasing(n)?Lx('агрессивный, преследует тебя'):m.coward?Lx('трусливый, сам не нападёт'):Lx('агрессивный')}</dd><dt>Здоровье</dt><dd>${m.hp} / ${m.max}</dd><dt>Удар</dt><dd>${m.min}–${m.mx}</dd><dt>Скорость</dt><dd>${SPEEDTXT(m)}</dd><dt>Прогноз</dt><dd>ты победишь за ≈${z.k} ${z.k===1?Lx('удар'):z.k<5?Lx('удара'):Lx('ударов')}, он тебя — за ≈${z.d}</dd></dl><p>${isChasing(n)?Lx('Если не нападёшь сам, он нагонит тебя и ударит первым.'):Lx('Если обойдёшь, враг останется на месте.')}</p>`,
    [[Lx('В бой'),()=>heroAttack(n)],[Lx('Обойти'),()=>say(Lt`Ты решил не связываться с врагом «${m.name}».`)]]);
  const ec=$('#ecv');if(ec)portrait(ec,skOf(m),monV(m));
}
function torchTick(){if(S.surf)return;
  const before=S.torch;if(!(has('night')&&Math.random()<.2)&&!(Math.random()<RB('torch')))S.torch=Math.max(0,S.torch-1);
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
  setTimeout(()=>say(Lx('Из тьмы выползает Тварь и идёт на свет твоего факела!')),0);
}
// чуткость: на каком расстоянии вид врага замечает героя (клетки). Яркий факел выдаёт тебя раньше, слабый — позже; ловкость и «Разведчик» помогают красться.
const SENSE={bat:3.5,shade:3,spider:2.5,ghoul:2,dknight:2,skel:1.5,golem:1.5,horror:4};
const senseBase=m=>SENSE[m.id]||2;
function senseR(m){let r=senseBase(m)+(S.torch>60?.5:S.torch>30?0:S.torch>0?-.5:-1)-Math.max(0,stA('agi')-5)*.05-(has('scout')?.3:0);return Math.max(1.2,r)}
const senseTxt=m=>{const b=senseBase(m);return b>=3?Lx('замечает издалека'):b<=1.6?Lx('замечает только вблизи'):Lx('замечает на среднем расстоянии')};
const senseRow=m=>m.boss?'':'<dt>'+Lx('Чутьё')+'</dt><dd>'+senseTxt(m)+'</dd>';
// враг заметил героя: трус держится в стороне, остальные бросаются в погоню. Возвращает строку для сообщения.
function notice(n){const o=S.obj[n];if(!o||o.k!=='mon'||o.m.spotted)return'';if(o.m.dummy)return'';if(heroHidden()&&!o.m.boss)return''; // герой скрыт в тени («Скрыться») // манекен тренировки: стоит на месте и никого не замечает
  o.m.spotted=1;o.m.sus=0;
  if(o.m.coward===undefined)o.m.coward=Math.random()<info(o.m).coward;
  if(o.m.boss)return Lt`${o.m.name} охраняет лестницу вниз. Вокруг — круг пепла: войдёшь в него — бой до конца.`;
  if(o.m.coward)return Lt`«${o.m.name}» заметил тебя, но держится в стороне.`;
  if(!isChasing(n))CH().push({n,t:0});FX.push({k:'alert',n,t0:performance.now()},{k:'edge',t0:performance.now()});return Lt`«${o.m.name}» заметил тебя и бросается в атаку!`}
// каждый кадр: враг в радиусе чуткости и в прямой видимости — над ним «?»; герой не ушёл за PACE().sus — враг заметил его
function susTick(now){if(S.surf||!S.t||heroHidden())return;if(S.hx===undefined){S.hx=S.px+.5;S.hy=S.py+.5}const msgs=[];
  for(let n=0;n<W*H;n++){const o=S.obj[n];if(!o||o.k!=='mon')continue;const m=o.m;if(m.spotted||m.boss||m.dummy||isChasing(n)){m.sus=0;continue}
    const x=n%W,y=(n/W)|0,d=Math.hypot(x+.5-S.hx,y+.5-S.hy);
    if(d>senseR(m)||!los(S.px,S.py,x,y)){m.sus=0;continue}
    if(!m.sus){m.sus=now;FX.push({k:'sus',n,t0:now});if(S.home&&!S.home.susTip){S.home.susTip=1;say(Lx('Над врагом «?» — он что-то почуял. Отойди, пока не заметил, или нападай первым. Слабый факел и ловкость помогают красться.'))}}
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
  if(!walking||!walking.length||busy()){walking=null;return}
  const n=walking.shift(),x=n%W,y=(n/W)|0,o=S.obj[n];
  if(!arStep(n)){walking=null;return} // стена пепла: выход из арены Стража — только через выбор
  if(o&&o.k==='trap'&&o.found){walking=null;return trapMenu(n)}
  // ловушка не видна заранее: проявляется, когда на неё наступаешь. С шансом (от ловкости) герой успевает остановиться — тогда выбор;
  // после «Обойти» она остаётся видна на полу. Не успел — срабатывает (ниже, при входе на клетку).
  if(o&&o.k==='trap'&&!o.chk){o.chk=1;if(Math.random()<trapNotice()){o.found=1;S.seen[n]=Math.max(S.seen[n]||0,1);FX.push({k:'alert',n,t0:performance.now()});walking=null;return trapMenu(n,true)}}
  if(o&&o.k==='chest'&&o.mimic){walking=null;const m=mkMon(MON.find(x=>x.id==='mimic'),S.floor);m.spotted=1;m.coward=false;S.obj[n]={k:'mon',m};S.seen[n]=2;
    const t0=performance.now();FX.push({k:'lunge',n,id:'mimic',t0},{k:'flash',t0:t0+150});lock=1;try{navigator.vibrate&&navigator.vibrate(90)}catch(e){}say(Lx('Сундук распахивает пасть — это мимик!'));setTimeout(()=>{lock=0;if(MF())mfAggro(n);else ambush([n],Lx('бросается на тебя!'))},550);save();return}
  if(o&&o.k==='mon'){walking=null;const fresh=S.seen[n]<2;S.seen[n]=2;if(fresh)say(Lt`Из тумана выходит враг «${o.m.name}»!`);heroAttack(n);return}
  S.px=x;S.py=y;reveal(x,y);torchTick();arEnter();
  let stop=false;
  if(o){if(o.k==='den'||o.k==='way')setTimeout(()=>{if(!lock&&!busy()&&S.obj[n]===o)(o.k==='den'?denMenu(n):wayMenu())},0);else if(o.k==='altar')setTimeout(()=>{if(!lock&&!busy())altarMenu(o)},0);else if(o.k==='relic')setTimeout(()=>{if(!lock&&!busy()&&S.obj[n]===o)relicMenu(n)},0);else if(o.k==='brazier'){if(!o.used){o.used=1;S.torch=Math.min(100,S.torch+35);say(Lx('Ты зажёг факел от жаровни: +35 к свету.'))}else say(Lx('Жаровня прогорела, здесь только остывшие угли.'))}else if(o.k==='lchest')setTimeout(()=>{if(!lock&&!busy()&&S.obj[n]===o)lockMenu(n)},0);else take(n,o);stop=true}
  if((x===S.ex&&y===S.ey)||(x===S.ox&&y===S.oy)){if(CH().length&&!arOn()){CH().forEach(c=>{const o=S.obj[c.n];if(o&&o.k==='mon'){o.m.spotted=0;if(o.m.hn!==undefined&&o.m.hn!==c.n)RT().push({n:c.n,fx:c.fx,fy:c.fy,w:1.2})}});S.chasers=[];say(Lx('Ты оторвался от погони.'))}}
  else chaseTick();
  spot();
  if(busy()&&!$('#fight').hidden){walking=null;save();hud();return}
  if(x===S.ex&&y===S.ey){if(!(S.sealed&&arOn())){stop=true;askExit()}} /* в бою со Стражем (стена пепла поднята) лестница молчит — герой просто пробегает (комментарий владельца) */
  else if(x===S.ox&&y===S.oy){stop=true;askOut()}
  save();hud();tipCheck();
  if(stop||!walking||!walking.length){walking=null;if(!stop&&holdDir&&!holdT)holdT=setTimeout(()=>{holdT=0;holdWalk()},170);return}
  setTimeout(step,115);
}
function take(n,o){
  if(o.k==='loot'){if(o.L.t==='gear'){setTimeout(()=>{if(S.obj[n]===o&&!busy())itemCard('g:'+n)},0);return}S.obj[n]=null;const left=grantLoot(o.L);if(left){o.L.c=left;S.obj[n]=o}return}
  const b=S.bag,h=H_();S.obj[n]=null;
  // всплывающая надпись над героем, как у добычи из сундука
  const fl=L=>floatTxt('+ '+lootName(L),lootCol(L));
  if(o.k==='potion'){if(h.potions>=potMax()){S.obj[n]=o;potFull();return}h.potions++;say(Lx('Найдено зелье лечения.'));fl({t:'potion'})}
  else if(o.k==='gold'){const v=gm(o.v);b.gold+=v;say(Lt`Горсть монет: +${v} золота в рюкзак.`);fl({t:'gold',v})}
  else if(o.k==='food'){b.food++;say(Lx('Найден паёк. Съешь его на привале у лестницы вниз — или донеси до убежища.'));fl({t:'food'})}
  else if(o.k==='oil'){S.torch=Math.min(100,S.torch+25);say(Lx('Фляга масла: факел +25.'));fl({t:'oil'})}
  else if(o.k==='trap'){setTimeout(()=>springTrap(o.kind),0)}
  else if(o.k==='chest'){
    const r=Math.random(),L=[];
    if(r<.08){say(Lx('Сундук пуст. Кто-то побывал здесь раньше.'));chestFx(n,'chest',0);return}
    else if(r<.39)L.push({t:'gold',v:gm(R(14,28)*GF(S.floor))});
    else if(r<.48){const x=Math.random();L.push({t:x<.7?'potion':x<.85?'ps':'pm'})}
    else if(r<.6)L.push({t:'food',c:R(1,2)});
    else if(r<.72)L.push({t:'oil'});
    else if(r<.8)L.push({t:'picks',c:R(1,2)});
    else L.push({t:'gear',it:rollItem()});
    if(Math.random()<.4)L.push({t:'gold',v:gm(R(5,12)*GF(S.floor))});
    chestFx(n,'chest',0);spill(n,L);say(Lt`Сундук открыт! Добыча высыпалась рядом: ${L.map(lootName).join(', ')}. Нажми на предмет, чтобы рассмотреть.`);
  }
}
function lockMenu(n){
  const o=S.obj[n],L=LOCKS[o.tier],pk=S.picks||0,chased=CH().length>0;
  const btn=[];
  if(!chased&&pk)btn.push([Lt`Отмычкой (есть ${pk})`,()=>pickStart(n)]);
  if(!chased)btn.push([Lt`Силой · кубик ${forceNeed(o.tier)}+`,()=>forceOpen(n)]);
  btn.push([Lx('Оставить'),()=>say(Lt`${L.n} подождёт. Сундук останется здесь.`)]);
  dialog(Lx('Запертый сундук'),Lt`<p><b style="color:var(--ink)">${L.n}</b>: ${L.pins} ${plural(L.pins,Lx('штифт'),Lx('штифта'),Lx('штифтов'))}. Внутри наверняка вещь, и редкая попадается чаще, чем просто на полу.</p>${chased?Lx('<p style="color:#ff7a70">За тобой гонятся — сейчас не до замков. Оторвись и вернись.</p>'):Lt`<p>${pk?Lx('Отмычкой: лови момент, когда метка в зелёной зоне. Промах сбивает штифт, а отмычка может сломаться.'):Lx('Отмычек нет — их продаёт торговец в убежище.')} Силой: бросок d20. Высокий бросок — добыча цела, пониже — хрупкое разобьётся, ниже порога — сундук в щепки. Сила снижает пороги. Взлом громкий — враги рядом услышат.</p>`}`,btn);
}
function lockLoot(n,tier,broken){
  const o=S.obj[n],b=S.bag,h=H_();S.obj[n]=null;oqChest();
  const L=[{t:'gold',v:gm(R(20,36)*GF(S.floor)*(1+tier*.5))}];
  if(!broken)L.push({t:'gear',it:rollItem(undefined,2+tier*.5,.25)});
  if(!broken&&Math.random()<.35)L.push({t:Math.random()<.5?'potion':'oil'});
  if(!broken&&Math.random()<.25)L.push({t:Math.random()<.5?'ps':'pm'});
  chestFx(n,'lchest',tier);spill(n,L);hud();save();
  return Lt`Сундук открыт! Добыча высыпалась рядом: ${L.map(lootName).join(', ')}.`+(broken?Lx(' От удара разбилось всё хрупкое: вещь и склянки внутри. Уцелело только золото.'):'')+Lx(' Нажми на предмет, чтобы рассмотреть.');
}
function forceOpen(n){
  const o=S.obj[n];torchTick();const r=forceRoll(o.tier),ok=r.out!=='fail',br=r.out==='broke';lock=1;stopMove();
  diceRoll({title:LOCKS[o.tier].n,need:r.need,clean:r.clean,note:Lx('Сила и «Громила» снижают пороги.'),roll:r,
    verdict:{crit:Lx('Крит! Замок слетел'),open:Lx('С запасом — добыча цела'),broke:Lx('Впритык — хрупкое разобьётся'),fail:Lx('Провал — сундук не выдержит')}},()=>
  chestAnim(o.tier,ok?(br?'broke':'open'):'fail',()=>{lock=0;if(S.obj[n]!==o)return;const c=noise(6),nz=c?Lt` Грохот разбудил врагов поблизости: ${c}.`:''; // взлом — громко
    if(ok)say(lockLoot(n,o.tier,br)+nz);else{S.obj[n]=null;say(Lx('Крышка трещит, и сундук разлетается в щепки вместе со всем содержимым.')+nz);hud();save()}}));
}
function chestAnim(tier,out,done){
  let ov=$('#forge');if(!ov){ov=document.createElement('div');ov.id='forge';ov.innerHTML='<canvas></canvas><div class="fres"></div>';document.body.append(ov)}
  const cv=ov.querySelector('canvas'),fr=ov.querySelector('.fres');fr.innerHTML='';fr.className='fres';ov.hidden=false;
  const W=340,H=300,dpr=Math.min(3,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');
  const cx=W/2,iy=185,cs=240,y0=iy-cs*.58,ch=sprite('lchest',tier,cs),CW=ch.width,CH=ch.height,P={x:cx+148,y:228},L=150,hy0=y0+cs*.36,aHit=Math.atan2(hy0-P.y,cx+14-P.x),aUp=aHit+1.0;
  const HITS=RM?[0.12,0.24,0.36]:[0.5,0.95,1.45],END=HITS[2],wk=wKind();
  const parts=[],shards=[],rnd=(a,b)=>a+Math.random()*(b-a);let shake=0,flash=0,hitN=0,last=0,t0=performance.now(),fin=false,lid=null;
  const cracks=[0,1,2].map(k=>{const pts=[[cx+rnd(-25,25),y0+cs*rnd(.58,.68)]];for(let j=0;j<4;j++){const p=pts[pts.length-1],a=k*2.1+rnd(-.5,.5);pts.push([p[0]+Math.cos(a)*rnd(10,18),p[1]+Math.sin(a)*rnd(10,18)])}return pts});
  const splint=(n)=>{for(let i=0;i<n;i++){const a=rnd(-Math.PI*.95,-Math.PI*.05),v=rnd(120,300);parts.push({x:cx+rnd(-40,40),y:hy0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.5,.9),t:0,r:rnd(0,6),vr:rnd(-12,12),w:rnd(3,8),k:'w'})}};
  const spark=(n,col)=>{for(let i=0;i<n;i++){const a=rnd(-Math.PI*.9,-Math.PI*.1),v=rnd(150,330);parts.push({x:cx+rnd(-20,20),y:hy0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.5,.9),t:0,c:col,k:'s'})}};
  const coins=n=>{for(let i=0;i<n;i++){const a=rnd(-Math.PI*.8,-Math.PI*.2),v=rnd(160,300);parts.push({x:cx+rnd(-25,25),y:y0+cs*.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.9,1.3),t:0,k:'c'})}};
  const smoke=()=>{for(let i=0;i<16;i++)parts.push({x:cx+rnd(-40,40),y:iy+rnd(-20,30),vx:rnd(-25,25),vy:rnd(-60,-25),l:rnd(.9,1.5),t:0,r:rnd(10,18),k:'m'})};
  const shatter=()=>{const n=3,q=CW/n;for(let a=0;a<n;a++)for(let b=0;b<n;b++)shards.push({sx:a*q,sy:b*q,q,x:cx+(a-1)*cs/3,y:y0+(b+.5)*cs/3,vx:(a-1)*rnd(90,170),vy:(b-1.6)*rnd(80,150)-rnd(60,140),r:0,vr:rnd(-7,7),t:0})};
  const ease=x=>1-Math.pow(1-x,3);
  function wAng(t){if(t>END)return aHit+Math.min(1,(t-END)/.35)*1.0;let st=0;for(const h of HITS){if(t<=h){const d=h-st,p=(t-st)/d;return p<.62?aHit+(aUp-aHit)*ease(p/.62):aUp-(aUp-aHit)*Math.pow((p-.62)/.38,2)}st=h}return aHit}
  function weapon(a,al){g.save();g.globalAlpha=al;g.translate(P.x,P.y);g.rotate(a);
    if(wk==='sword'){g.fillStyle='#4a3222';g.fillRect(0,-4,28,8);g.fillStyle='#d1a54c';g.fillRect(26,-14,6,28);g.fillStyle=grad(g,0,-6,0,6,'#f4f6fa','#8a909a');g.beginPath();g.moveTo(32,-6);g.lineTo(L+8,-3);g.lineTo(L+18,0);g.lineTo(L+8,3);g.lineTo(32,6);g.fill()}
    else{g.fillStyle=grad(g,0,-4,0,4,'#8a5a34','#4a2f1a');g.fillRect(0,-4.5,L,9);g.translate(L,0);
      if(wk==='axe'){g.fillStyle=grad(g,-10,-30,20,30,'#d6dbe3','#4e545e');g.beginPath();g.moveTo(-8,-6);g.quadraticCurveTo(0,-30,16,-32);g.quadraticCurveTo(24,0,16,32);g.quadraticCurveTo(0,30,-8,6);g.closePath();g.fill();g.strokeStyle='#22252b';g.lineWidth=2;g.stroke()}
      else if(wk==='mace'){g.fillStyle='#5e646e';for(let i=0;i<8;i++){const an=i/8*Math.PI*2;g.beginPath();g.moveTo(Math.cos(an)*12,Math.sin(an)*12);g.lineTo(Math.cos(an+.2)*24,Math.sin(an+.2)*24);g.lineTo(Math.cos(an+.4)*12,Math.sin(an+.4)*12);g.fill()}g.beginPath();g.arc(4,0,15,0,7);g.fillStyle=grad(g,-10,-15,15,15,'#c9ced6','#4e545e');g.fill()}
      else{g.beginPath();g.ellipse(4,0,18,13,0,0,7);g.fillStyle=grad(g,-10,-13,15,13,'#9a7a58','#4a3020');g.fill()}}
    g.restore()}
  const res={open:[Lx('Замок поддался!'),Lx('Крышка слетела — добыча цела.')],broke:[Lx('Сундук треснул'),Lx('Золото уцелело, а вещь и склянки внутри разбиты.')],fail:[Lx('В щепки!'),Lx('Сундук разлетелся вместе со всем содержимым.')]}[out];
  function finish(){if(fin)return;fin=true;fr.innerHTML=`<div class="ft">${res[0]}</div><div class="fg">${res[1]}</div><button class="main">${Lx('Дальше')}</button>`;fr.classList.add('on');fr.querySelector('button').onclick=e=>{e.stopPropagation();close()}}
  function close(){ov.hidden=true;ov.onclick=null;cancelAnimationFrame(raf);done&&done()}
  ov.onclick=()=>{if(fin){close();return}t0-=8000};
  let raf;
  function frame(now){const t=(now-t0)/1000,dt=Math.min(.05,last?(now-last)/1000:0);last=now;
    while(hitN<3&&t>=HITS[hitN]){hitN++;shake=hitN===3?11:6;flash=1;splint(hitN===3?14:7);spark(6,'#ffd36a');
      if(hitN===3){if(out==='fail'){shatter();smoke();splint(20)}else{lid={y:0,vy:-420,r:0,vr:out==='open'?-5:-9,t:0};coins(out==='open'?18:8);if(out==='broke'){smoke();splint(10)}}}}
    shake=Math.max(0,shake-dt*40);flash=Math.max(0,flash-dt*6);
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
    const bg=g.createRadialGradient(cx,iy,10,cx,iy,230);bg.addColorStop(0,`rgba(255,150,70,${.2+flash*.25})`);bg.addColorStop(1,'rgba(20,12,10,0)');g.fillStyle=bg;g.fillRect(0,0,W,H);
    
    g.save();g.translate(rnd(-shake,shake),rnd(-shake,shake));
    const x0=cx-cs/2,jump=hitN&&hitN<3&&t-HITS[hitN-1]<.12?-5:0;
    if(lid&&out==='open'){const k=Math.min(1,(t-END)/.5),r=50+k*110;g.save();g.globalAlpha=(1-k)*.9;g.strokeStyle='#ffd36a';g.lineWidth=5*(1-k)+1;g.beginPath();g.arc(cx,y0+cs*.5,r,0,7);g.stroke();g.restore();
      const by=y0+cs*.52,bm=g.createLinearGradient(0,by-160,0,by);bm.addColorStop(0,'rgba(255,220,120,0)');bm.addColorStop(1,`rgba(255,220,120,${.55*(1-k*.4)})`);g.fillStyle=bm;g.beginPath();g.moveTo(cx-20,by-160);g.lineTo(cx+20,by-160);g.lineTo(cx+60,by);g.lineTo(cx-60,by);g.fill()}
    if(!(hitN>=3&&out==='fail')){
      if(lid){g.drawImage(ch,0,CH*.53,CW,CH*.47,x0,y0+cs*.53,cs,cs*.47);
        lid.t+=dt;lid.vy+=900*dt;lid.y+=lid.vy*dt;lid.r+=lid.vr*dt;const la=Math.max(0,1-lid.t/1.1);if(la){g.save();g.globalAlpha=la;g.translate(cx+lid.t*70,y0+cs*.43+lid.y);g.rotate(lid.r*.3);g.drawImage(ch,0,CH*.3,CW,CH*.23,-cs/2,-cs*.13,cs,cs*.23);g.restore()}}
      else g.drawImage(ch,x0,y0+jump,cs,cs)}
    if(!lid&&hitN<3||out==='broke'&&lid){g.save();g.lineCap='round';for(let k=0;k<Math.min(hitN,3);k++){const c=cracks[k];g.strokeStyle='#120a06';g.lineWidth=3;g.beginPath();c.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}g.restore()}
    for(const q of shards){q.t+=dt;q.vy+=520*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.r+=q.vr*dt;const al=Math.max(0,1-q.t/1);if(!al)continue;g.save();g.globalAlpha=al;g.translate(q.x,q.y);g.rotate(q.r);const s3=cs/3;g.drawImage(ch,q.sx,q.sy,q.q,q.q,-s3/2,-s3/2,s3,s3);g.restore()}
    g.restore();
    weapon(wAng(t),t>END?Math.max(0,1-(t-END)/.4):1);
    for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.t+=dt;if(q.t>q.l){parts.splice(i,1);continue}const a=1-q.t/q.l;
      if(q.k==='m'){q.x+=q.vx*dt;q.y+=q.vy*dt;g.fillStyle=`rgba(120,110,100,${a*.45})`;g.beginPath();g.arc(q.x,q.y,q.r*(1.6-a*.6),0,7);g.fill();continue}
      q.vy+=(q.k==='c'?700:600)*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;
      if(q.k==='w'){q.r+=q.vr*dt;g.save();g.globalAlpha=a;g.translate(q.x,q.y);g.rotate(q.r);g.fillStyle='#8a5a34';g.fillRect(-q.w,-1.5,q.w*2,3);g.restore()}
      else if(q.k==='c'){g.globalAlpha=Math.min(1,a*1.5);g.fillStyle='#ffd36a';g.beginPath();g.ellipse(q.x,q.y,5*Math.abs(Math.cos(q.t*9)),5,0,0,7);g.fill();g.globalAlpha=1}
      else{g.fillStyle=q.c;g.globalAlpha=a;g.fillRect(q.x-1.5,q.y-1.5,3,3);g.globalAlpha=1}}
    if(t>END+.7)finish();
    raf=requestAnimationFrame(frame)}
  raf=requestAnimationFrame(frame);
}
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
function pickZone(){const w=Math.min(.34,(P.L.zone*.75+stA('agi')*.004)*(has('burglar')?1.4:1));P.w=w;P.z=0;P.sw=Math.max(650,(P.L.sweep-P.set*80)*(.85+Math.random()*.35));P.t0=performance.now()}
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
  if(Math.random()<(has('burglar')?.2:.4)){S.picks--;save();hud();
    const cd=$('#pick .card');cd.classList.remove('shake');void cd.offsetWidth;cd.classList.add('shake');try{navigator.vibrate&&navigator.vibrate([70,40,90])}catch(e){}
    pickFx(Lx('Хрусь!'),'r');
    if(S.picks<=0){P.busy=1;pickUi(Lx('Отмычка сломалась. Больше отмычек нет.'),{broke:1,fall:drop?P.set:-1});setTimeout(()=>{pickClose();floatTxt(Lx('Все отмычки сломаны!'),'#ff5a4f');say(Lx('Последняя отмычка сломалась. Сундук остался запертым — можно попробовать силой.'))},1300);return}
    pickZone();pickUi(Lt`Отмычка сломалась${drop?Lx(', и штифт сорвался вниз'):''}! Берёшь новую.`,{broke:1,fall:drop?P.set:-1});return}
  pickZone();pickUi(drop?Lx('Мимо — штифт сорвался вниз.'):Lx('Мимо. Отмычка уцелела.'),{fall:drop?P.set:-1});pickFx(Lx('Мимо'),'n');save();
}
$('#ptry').onclick=pickTry;
$('#qgo').onclick=qteTry;$('#qbox').addEventListener('pointerdown',e=>{e.preventDefault();qteTry()});
$('#pins').addEventListener('pointerdown',e=>{e.preventDefault();pickTry()});
$('#pquit').onclick=()=>{pickClose();save();hud();say(Lx('Ты отступил от замка. Сундук остался на месте.'))};
const TRAPS={spikes:{n:Lx('Шипы'),dmg:.18,t:1050,txt:Lx('Из пола выстреливают шипы!')},darts:{n:Lx('Дротики'),dmg:.12,t:850,txt:Lx('Из стены летят дротики!')},rocks:{n:Lx('Обвал'),dmg:.15,t:1150,txt:Lx('С потолка сыплются камни!'),noise:1}};
const BLESS={might:[Lx('Ярость'),Lx('+20% к урону до конца вылазки')],ward:[Lx('Защита'),Lx('−20% урона по тебе до конца вылазки')],weak:[Lx('Слабость'),Lx('−20% к урону до конца вылазки')]};
function noise(r){const d=bfs(S.t,S.py*W+S.px);let c=0;for(let i=0;i<W*H;i++){const o=S.obj[i];if(!o||o.k!=='mon'||o.m.boss||o.m.dummy||d[i]<1||d[i]>r||isChasing(i))continue;
  if(o.m.coward===undefined)o.m.coward=Math.random()<info(o.m).coward;if(o.m.coward)continue;o.m.spotted=1;CH().push({n:i,t:0});FX.push({k:'alert',n:i,t0:performance.now()});c++}return c}
const TRAPMG={spikes:{g:Lx('Заклинить плиту'),d:Lx('Под плитой — пружины шипов. Запомни, в каком порядке они щёлкнут, и прижми их в том же порядке.'),r:Lx('детали механизма и окалина')},
  darts:{g:Lx('Перерезать нити'),d:Lx('Дротики спускаются натянутыми нитями. Режь серые нити, когда лезвие над ними, пока не вышло время. Красную — сигнальную — не трогай. Чем глубже, тем живее нити.'),r:Lx('детали механизма и золото с наконечников')},
  rocks:{g:Lx('Подпереть свод'),d:Lx('Свод держится на честном слове. Удерживай подпорку ровно: жми на левую или правую половину, чтобы выправить крен.'),r:Lx('детали механизма, окалина, иногда лунная сталь')}};
const trapDiff=()=>Math.max(0,Math.min(1.2,(S.floor-1)/8-(stA('agi')-5)*.03));
const diffTxt=d=>d<.35?Lx('лёгкая'):d<.75?Lx('средняя'):Lx('трудная');
const trapNotice=()=>Math.min(.9,.45+stA('agi')*.03);
function trapMenu(n,fresh){
  const o=S.obj[n],T=TRAPS[o.kind],M=TRAPMG[o.kind],d=trapDiff();S.hx=S.px+.5;S.hy=S.py+.5;stopMove();
  dialog(Lt`Ловушка: ${T.n.toLowerCase()}`,'<canvas id="trc" width="192" height="192" style="width:72px;height:72px;display:block;margin:0 auto 6px;border:2px solid #ff4a3d;border-radius:8px;background:#1a1416"></canvas>'+(fresh?Lx('<p>Под ногой щёлкнула плита — ты успел остановиться! Ловушка прямо перед тобой.</p>'):'')+Lt`<p>Перед тобой ловушка — на клетке, куда ты шагнул. Обойди её или обезвредь.</p><dl class="sheet"><dt>Как</dt><dd>${M.g.toLowerCase()}</dd><dt>Сложность</dt><dd>${diffTxt(d)}</dd><dt>Награда</dt><dd>${M.r}</dd><dt>Неудача</dt><dd>ловушка сработает</dd></dl>`,
    [[Lx('Обезвредить'),()=>miniGame(o.kind,d,ok=>{if(S.obj[n]!==o)return;S.obj[n]=null;if(ok)trapReward(o.kind);else{say(Lx('Механизм щёлкает в руках…'));springTrap(o.kind)}})],[Lx('Обойти'),()=>say(Lx('Ты решил не рисковать. Ловушка отмечена на полу — обходи её стороной.'))]]);
  $('#dlg').classList.add('low');const tc=$('#trc');if(tc)tc.getContext('2d').drawImage(sprite('trap',ov(o),96),0,0,192,192);
}
function trapReward(kind){const b=S.bag,f=S.floor;if(!b.mat)b.mat={};const add=(k,n)=>{b.mat[k]=(b.mat[k]||0)+n;floatTxt(`+${n} ${MATN[k][0].toLowerCase()}`,MATN[k][1])};
  const v=gm(R(6,12)*GF(f)*(kind==='darts'?1.6:1));b.gold+=v;floatTxt(Lt`+${v} золота`,'#ffd36a');
  if(kind==='spikes')add('scale',R(1,2));if(kind==='rocks'){add('scale',1);if(Math.random()<.25)add('moon',1)}
  say(kind==='darts'?Lt`Ловушка обезврежена! В рюкзак: ${v} золота.`:Lt`Ловушка обезврежена! В рюкзак: ${v} золота и материалы. Материалы останутся твоими, если донесёшь их до выхода.`);hud();save()}
