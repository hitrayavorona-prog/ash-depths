// Бот-симуляция экономики на настоящем коде игры (index.html, режим #test).
// Темп боя: PACE=calm (now/calm/calmer). Запуск: NODE_PATH=$(npm root -g) node tools/sim.js [прогонов] [вылазок] [тип игрока]
// Типы игрока: base — зачищает рубеж целиком, вглубь не дальше рекорда+1;
//   mid — берёт всё в 11 шагах; dive — в 7 шагах; push — как dive, но не боится «Опасных» и идёт вглубь, пока есть силы.
//   Добавка nog (например dive-nog) — не пользоваться Вратами. Бот всегда зажигает жаровни и подбирает масло.
// Упрощения: бот бьёт без промахов по ритму (серия ×1), враги не сбегаются толпой, ловушки — случайно, замки — 80% отмычкой.
// WPN=sword|axe|mace|bow|staff|dagger — бот играет только этим оружием (меч — со щитом, кинжалы — парой) и пользуется приёмами по мере владения.
//   Приёмы и постоянные бонусы владения считаются в бою бота по числам игры (время боя — расчётное). Лук и посох стреляют, пока враг подходит,
//   но не убегают от врага (не «кайтят»). Кинжал: половина врагов застаётся «врасплох» первым ударом. Без WPN — прежний бот (меч без приёмов).
//   KITE=1 — лук и посох отходят от врага, как живой стрелок, но с ограничениями: реакция KRD с (0,5), в доле KBLK (0,35) случаев отойти некуда
//   (стена, тупик, другой враг), не больше KMAX (3) отходов за бой; отход только от врага медленнее героя (или оглушённого/пригвождённого).
//   В сводке — доля врагов, убитых без единого удара по герою (медленные / быстрые).
//   Подстройка без пересборки: KD='формула' / KH='формула' — рост удара / здоровья врагов по рубежу f (в игре сейчас: удар 1+.22*(f-1)+.15*max(0,f-10), здоровье 1+.3*(f-1)).
//   STKB=6 — отбрасывание древком посоха (в игре с 2026-12-15 — STAFF_KB, по умолчанию берётся оттуда): «Удар посохом» отбрасывает врага на клетку (не Стража, не крепких), перезарядка 6 с. AURA=12 — проба: двое и больше вплотную — все подошедшие замедлены на 4 с, перезарядка 12 с. Без зарядов. Игру не меняют.
//   FARM=3 — «фармер»: не глубже 3-го рубежа, без врат (FARMAT=15 — так с 15-й вылазки, до того как обычно). CAUT=1 — «осторожный новичок»: играет как push, но за вылазку не глубже рекорда +1. (POL без push — сверхосторожный: обходит весь рубеж, рискованных боёв избегает, до Стража 5-го рубежа не доходит.)
//   ветеран Ордена (после 20-го рубежа) — бот покупает у него окалину и лунную сталь для заточки, как в игре; VET=0 — без ветерана, VET=N — проба со своей ценой
//   LASTF=0 — бот не стартует с «рекорд − 1» (по умолчанию стартует, если враги там «По силам»)
//   BQ=1 — бой со Стражем, когда честная метка не ниже BQ (1 — «По силам», 0,5 — «Опасный»)
//   RETR=3 — «живой игрок»: после провала следующие RETRN (2) вылазки отступает — ворота не глубже рекорда−3 и не спускается ниже рекорда−3 (фармит), потом снова на рекорд.
//   SAVEF=1 — начинать вылазку с пройденного рубежа 1–4 (если нет врат).
//   MBUY=20 — проба: торговец продаёт материалы (цена от редкости и роста цен). UPGK=.5 — проба: золото за улучшение не меньше половины цены вещи.
//   Перерыв между зельями — строго по времени игры PCD_S (как у живого игрока в бою на карте; раньше бот пил после 3 действий — щедрее).
//   TLV=N — бот уходит с рубежа, когда света меньше N (по умолчанию 22); TLV=0 — не боится тьмы (исследователь: с POL=base зачищает рубеж целиком).
//   FSTEP=N — шагов в секунду боя (факел и Твари считаются и в бою, как у живого игрока); по умолчанию 0 (как раньше).
//   DRINK=.5 — бот пьёт зелье, когда здоровья меньше половины (по умолчанию .35; живой игрок пьёт смелее).
//   FORGE=1 — бот улучшает надетые вещи в кузнице (как живой игрок) и разбирает добычу на нужные для этого материалы.
//   PATCH='[["было","стало"]]' — проба любой правки игры без пересборки (только для бота).
//   KMAXB=N — сколько раз за бой со Стражем стрелок может отойти (по умолчанию как KMAX).
//   SAVEA=N — лучник бережёт N стрел для Стража: по обычным врагам не стреляет, если стрел N или меньше (бьёт ножом).
//   ARW=N — у лучника всегда N стрел в начале вылазки (проверка, хватает ли стрел).
//   Итог по рубежам: время боя, потеря здоровья за бой и гибели — пишется в сводку «бои по глубине».
// Шаг 7 (таланты): часы игры всегда идут по времени бота, а таланты, состояния врагов, кровь и горение, отброс и печати считает САМА ИГРА
//   (tkBegin, sealHit, techSide, dotTick, knockMon, tgHurt/tgSave/tgGhost/tgBastHit/tgWave, linkK, cfMiss, mxPassive). Бот решает только, где стоять и что нажать:
//   к врагу подходит на соседнюю клетку (стена за его спиной — настоящая), подошедшие враги встают на свободные клетки рядом с героем.
//   Таланты выбираются в лагере перед вылазкой, как в игре: BUILD='t_seal,t_anvil,…' — порядок сборки (первая печать списка — действующая),
//   BUILD=none — без талантов, без BUILD — первый совет игры (новичок). PK0=N — только для проверки: N очков талантов сразу.
//   В сводке — «таланты сработали (на игру)»: счёт по каждому таланту и отбросы (сдвинулся / упёрся в стену или врага).
//   Ограничения: в бою герой не ходит, кроме отхода стрелка (KITE) — он условный (герой не двигается по карте; пепел — по времени подхода врага).
// SEED=N — одинаковая случайность: зерно на игру/вылазку/рубеж (одни и те же карты для разных вариантов) и ровные «часы» по времени бота.
// NOV=careful|normal|curious — «живой новичок» (владелец 2026-12-20): решения и профили — tools/bot/brain.js и profiles.js, здесь — его зрение, руки и счётчик.
//   Запуск: NOV=normal WPN=sword PACE=calm KITE=1 CROWD=1 node tools/sim.js 20 30 nov; отчёт — node tools/bot/report.js файлы.json. Прежний бот при этом не меняется.
// FAST=1 — быстрый бот ТОЛЬКО для замеров баланса: в его копии игры отключены сохранение, вывод реплик и перерисовка экранов.
//   Игра не меняется. Если какой-то кусок не найден (игра изменилась) — бот падает с ошибкой, а не мерит молча что-то не то.
//   Проверка: SEED=1 без FAST и с FAST должны дать одинаковый результат (tools/simcheck.sh).
const FAST_STUBS=[
 ["function save(){S.ts=Date.now();S.gv=GVER;tmKeep();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}","function save(){S.ts=Date.now();S.gv=GVER}",'save'],
 ["function say(t,sh){const m=$('#msg');m.textContent=t;m.scrollTop=0;","function say(t,sh){",'say'],
 ["function hud(){mfBtn();bagHud();","function hud(){return;",'hud'],
 ["function floatTxt(t,col){const now=performance.now(),","function floatTxt(t,col){return;const now=performance.now(),",'float'],
 ["function renderHome(){","function renderHome(){if(tab==='hub')ordTick();else if(tab==='shop')mStock();return;" /* заказы и товар создаются, когда игрок их видит — как в игре */,'home']];
const {chromium}=require('playwright');const SIMG=require('path').join(require('os').tmpdir(),'ash_simg_'+process.pid+'.html');const fs0=require('fs');{let h=fs0.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');const k='if(location.hash==="#test")window.__ash=';if(!h.includes(k))throw 'no hook';if(process.env.KD){const re=/kd=.*?(?=,hp=Math\.round\(b\.hp)/;if(!re.test(h))throw 'no kd';h=h.replace(re,'kd='+process.env.KD)}if(process.env.PATCH){for(const[x,y]of JSON.parse(process.env.PATCH)){if(!h.includes(x))throw 'no patch '+x;h=h.split(x).join(y)}}if(process.env.KH){const a='kh=1+.3*(f-1)';if(!h.includes(a))throw 'no kh';h=h.replace(a,'kh='+process.env.KH)}if(process.env.FAST){const FS=process.env.FAST==='1'?null:process.env.FAST.split(',');for(const[x,y,nm]of FAST_STUBS){if(FS&&!FS.includes(nm))continue;if(h.split(x).length!==2)throw 'FAST: заглушка не найдена (игра изменилась?): '+x.slice(0,60);h=h.replace(x,y)}}
h=h.replace(k,'window.__ev=s=>eval(s);window.__seed=s=>{let a=s>>>0;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};'+k);fs0.writeFileSync(SIMG,h)}
const RUNS=+process.argv[2]||6,RAIDS=+process.argv[3]||40,POL=process.argv[4]||'base',WPN=process.env.WPN||'';
(async()=>{const b=await chromium.launch();const all=[];
for(let run=0;run<RUNS;run++){
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+SIMG+'#test');await p.evaluate(PC=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1}');localStorage.setItem('ashdepths_pace',PC)},process.env.PACE||'now');await p.reload();await p.waitForTimeout(300);
if(process.env.NOV){await p.evaluate(NL=>{const m=/lim=([0-9])/.exec(NL||''),L=m?+m[1]:9;window.__exr={};window.__exitRoll=f=>{if(f<=3||f%5===0)return true;if(!(f in window.__exr)){let run=0;for(let g=f-1;g>3&&g%5!==0&&window.__exr[g]===false;g--)run++;window.__exr[f]=run>=L?true:Math.random()<.55}return window.__exr[f]}},process.env.NL||''); /* lim=1 — не больше одного рубежа без выхода подряд */ /* проба «выход ниже известен заранее»: судьба рубежа решается один раз */
  for(const f of ['profiles','brain'])await p.addScriptTag({content:fs0.readFileSync(require('path').join(__dirname,'bot',f+'.js'),'utf8')})} /* «живой новичок»: решения и профиль — отдельными скриптами */
await p.evaluate(([SD,RN])=>{if(SD)__seed(SD*7919+RN*104729+13);newRun();__ash.S().home.mf=1;document.getElementById('title').hidden=true},[+process.env.SEED||0,run]);
const BOT=([RAIDS,POL,WPN])=>{const GATES=!/nog/.test(POL);const TL=process_env_TLV!==''&&process_env_TLV!==undefined?+process_env_TLV:22,RAD=/dive|push/.test(POL)?7:POL==='mid'?11:999,TD=POL==='base'?40:28;
 const A=__ash,HR=()=>S.hero,O=()=>S.home;
 const NL=String(process_env_NL||''); /* пробы света (блок «Выход наверх и свет»): dist — решает по расстоянию до выхода; glow — выход виден сквозь туман; vis=.5 — шаг по знакомой клетке тратит долю света; fore — у лестницы сказано, есть ли ниже выход */
 const NLo=k=>{const m=NL.match(new RegExp(k+'(=([0-9.]+))?'));return m?(m[2]!==undefined?+m[2]:1):0};
 const NB=process_env_NOV&&typeof novBrain==='function'?novBrain(NOV_PROFILES[process_env_NOV],null,{dist:!!NLo('dist'),oilMax:NLo('oil')||2,coach:!!NLo('coach')}):null; /* «живой новичок»: решения и профиль из tools/bot */
 const SEED=+(process_env_SEED||0),RUN=+(process_env_RUN||0);let RI=0;const rs=(r,f)=>{if(SEED)__seed(((SEED*7919+RUN*104729)^(r*1000003+f*7907))>>>0)};
 const PREF=['t_tough','v_alch','f_torch','s_track','b_bers','t_seal','t_stand','b_seal','b_cup']; // таланты 6 школ (6а): сначала те, у кого уже есть действие в коде
 const SPL={bow:['vit','agi','agi'],dagger:['vit','agi','agi'],staff:['vit','int','agi']}[WPN]||['vit','str','agi'];
 const spend=()=>{const h=HR();while(h.pts>0){const k=SPL[h.pts%3];h[k]++;h.pts--}};
 // таланты (шаг 7): выбираются в лагере перед вылазкой, как в игре. BUILD='id,id,…' — порядок сборки (первая печать в списке — действующая); BUILD=none — без талантов; без BUILD — первый совет игры (новичок)
 const MYB=(process_env_BUILD||'').split(',').filter(Boolean);
 let pk0=+(process_env_PK0||0); // PK0=N — только для проверки: N очков талантов сразу (все таланты сборки с первой вылазки)
 const spendPerks=()=>{const h=HR();if(pk0){h.perkPts=(h.perkPts||0)+pk0;pk0=0}if(MYB[0]==='none')return;for(let g=0;g<20&&(h.perkPts||0)>0;g++){let id=MYB.find(x=>perkAvail(h,x));if(!id)id=perkOffer()[0];if(!id||!perkTake(id))break}
   const sl=MYB.find(x=>/_seal$/.test(x)&&h.perks.includes(x));if(sl)h.seal=sl};
 let T=0,lastPot=-99,st;Date.now=()=>1.8e12+(RI*1e5+T)*1000;performance.now=()=>(RI*1e5+T)*1000+1;window.__sync=1; /* часы игры = время бота (таланты и состояния врагов считает сама игра) */
 const msT=E=>(RI*1e5+E)*1000+1,secOf=v=>(v-1)/1000-RI*1e5,pnow=()=>performance.now(),cellOf=mm=>mfCellM(mm);
const CROWD=/1/.test(process_env_CROWD),AMBR=/rule/.test(process_env_AMB);                 // время в секундах симуляции
 const regen=sec=>{const h=HR(),mh=A.maxHp();h.hp=Math.min(mh,h.hp+mh*.005*sec*(1+.4*bl('hearth')))};
 const torch=(n,nb)=>{for(let i=0;i<n;i++){const s=S;if(!nb)torchBurn();
   if(s.torch<=0)st.dark++;const ch=s.torch<=0?.18:s.torch<15?.06:0;if(hzG>0)hzG--;if(s.torch>=15)hzN=0;if(ch&&!(hzG>0)&&Math.random()<ch){st.hz++;if(inHor)st.grpN=(st.grpN||0)+1;hzG=typeof HZ_GAPS==='object'?HZ_GAPS[Math.min(hzN,HZ_GAPS.length-1)]:0;hzN++}}};let hzG=0,hzN=0,inHor=0;const FSTEP=+(process_env_FSTEP||0);
 /* IDLE — как в игре (2026-12-21): стоя (бой, раздумья) факел горит по времени: тик на IDLE с; THINK — секунд раздумий на каждый рубеж (живой игрок смотрит карту и вещи).
    IDLE=game — взять из игры (IDLE_S); пусто/0 — без расхода стоя (как раньше) */
 const IDLE=process_env_IDLE==='game'?(typeof IDLE_S==='number'?IDLE_S:0):+(process_env_IDLE||0),THINK=+(process_env_THINK||0);let idA=0;
 /* как в игре (vitalTick): вне боя время стоя тратит факел, только пока герой лечится или стоит во тьме; в бою — только шаги.
   think(сек) — живой игрок думает/смотрит карту; REST=доля — после боя стоит и лечится до полного, если здоровья меньше этой доли */
const healT=sec=>{const h=HR(),mh=A.maxHp(),v=mh*.005*(1+.4*bl('hearth'));return h.hp>=mh?0:Math.min(sec,(mh-h.hp)/v)};
const think=sec=>{const hs=S.torch<=0?sec:healT(sec);T+=sec;regen(sec);idle(hs)};const REST=+(process_env_REST||0);
const rest=()=>{if(!REST)return;const h=HR(),mh=A.maxHp();if(h.hp<=0||h.hp>=mh*REST)return;const t=healT(1e4);st.restT=(st.restT||0)+t;st.restN=(st.restN||0)+1;think(t)};
const idle=sec=>{if(!IDLE||!(sec>0))return;st.idleT=(st.idleT||0)+sec;idA+=sec;let n=0;while(idA>=IDLE){idA-=IDLE;n++}if(n){st.idleTk=(st.idleTk||0)+n;torch(n)}};
 const walk=to=>{const s=S,D=bfs(s.t,s.py*W+s.px),d=D[to];const n=d>0?d:3;st.steps+=n;let kn=0;if(d>0&&typeof torchKnown==='function'){let q=to;for(let g=0;g<d&&q>=0;g++){if(torchKnown(q))kn++;let nx=-1;const X=q%W,Y=(q/W)|0;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=(Y+j)*W+X+i;if(X+i<0||Y+j<0||X+i>=W||Y+j>=H)continue;if(D[u]===D[q]-1){nx=u;break}}q=nx}} /* знакомые клетки пути — ¼ света, как в игре */torch(n-kn);torch(kn,1);regen(n*.6);T+=n*.6;let c=to;
   if(s.obj[to]&&s.obj[to].k==='mon'&&d>0){const X=to%W,Y=(to/W)|0;let b=-1;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const q=(Y+j)*W+X+i;if(X+i<0||Y+j<0||X+i>=W||Y+j>=H||s.t[q]||(s.obj[q]&&q!==s.py*W+s.px))continue;if(D[q]>=0&&D[q]<d&&(b<0||D[q]<D[b]))b=q}if(b>=0)c=b} // к врагу — на соседнюю клетку (стена за его спиной — настоящая)
   s.px=c%W;s.py=(c/W)|0;reveal(s.px,s.py);return d>=0};
 // бой на карте: удары по времени, враг с замахом. true — победа
 /* FSTEP — шагов в секунду боя: живой игрок двигается в бою, и факел тратится (бот раньше этого не учитывал); твари, вылезшие во время боя с Тварью, — «стая» (st.grpN) */
 const fightAt=n=>{if(NB)NB.fightStart();const t0=T,o=S.obj[n],h0=o&&o.m&&o.m.id==='horror';tgFight(pnow(),1);const r=WPN?fightW(n):fightA(n);tgFight(pnow(),0);FX.length=0;if(r&&FSTEP){if(h0)inHor=1;torch(Math.round((T-t0)*FSTEP));inHor=0}if(r)rest();return r};
 const fightA=n=>{const s=S,h=HR(),o=s.obj[n],m=o.m,mh=()=>A.maxHp();let th=heroCd(),tm=monCd(m)+.42,hits=0;st.fights++;
   for(let g=0;g<2000;g++){
     if((NB?NB.drink(h.hp/mh(),h.potions):h.hp<mh()*(+(process_env_DRINK||.35)))&&h.potions>0&&(T-lastPot>=PCD_S)){s.pcdT=0;drink(true);lastPot=T;hits=0;st.pot++}
     if(th<=tm){T+=th;tm-=th;th=heroCd();hits++;strike(1.08,'',m);
       if(m.hp<=0){mfWin(n);spend();return true}}
     else{T+=tm;th-=tm;tm=monCd(m);const z=dmgHero(m,false);if(!z.dodge)h.hp-=z.d;if(typeof trRubTick==='function'){const u=S.rubU;trRubTick();if(!u&&S.rubU)st.nRub=(st.nRub||0)+1}if(z.otp)st.nOtp=(st.nOtp||0)+1;
       if(h.hp<=0){A.fight(n);h.hp=0;die();A.F().done();return false}}}
   return true};
 // ---- бой оружием WPN с приёмами (сим-время T, секунды). Числа — из игры: strike, dmgHero, monCd, stunMs, TECH, стойкость
 const FL=[];
 const fightW=(n,ex,pre)=>{const s=S,h=HR(),o=s.obj[n],m=o.m,wk=wKind(),mh=()=>A.maxHp(),cdT=(h._cd=h._cd||{}),pn=performance.now(),t0=T,hp0=h.hp;let ctrE=0,bkU=0;st.fights++;
   const boss=!!m.boss,heavy=(STAND[m.id]||0)>=.5,v0=HSPD*Math.max(.3,spd(m))*.85;
   let dCh=0,dSw=0,mhB=mh(),bossC=(dead,fin)=>{if(boss)(st.bossC=st.bossC||[]).push([dead,dCh/mhB,dSw/mhB,fin,wk==='bow'?S.arrows<=0:wk==='staff'?h.chg<1:false,s.floor])},chW=0,chNext=boss&&typeof CHG_FIRST==='number'?CHG_FIRST/1000:0,arw0=S.arrows,tripE=0,HC=0,stunE=0,slowE=0,sundE=0,pinE=0,drN=0,drE=0,guardE=0,wallE=0,amb=wk==='dagger'&&!boss&&!pre&&(AMBR?(senseR(m)-1)/HSPD<PACE().sus/1000:Math.random()<.5),bl=null,win=false,hmin=h.hp,exDead=false,crowd=0,brkE=-1;
   if(wk==='dagger'&&!boss&&!pre){st.ambN=(st.ambN||0)+1;if(amb)st.amb=(st.amb||0)+1}
   // толпа (CROWD=1): враги в радиусе чутья и на виду замечают героя (пауза «?»), добегают со своей скоростью и бьют сами по себе — как в игре
   if(!ex){ex=[];if(CROWD){const d=bfs(s.t,s.py*W+s.px);for(let i=0;i<W*H;i++){if(i===n)continue;const q=s.obj[i];if(!q||q.k!=='mon'||q.m.boss||q.m.dummy||q.m.hp<=0)continue;
     const x=i%W,y=(i/W)|0;if(!window.__bAll&&(Math.hypot(x-s.px,y-s.py)>senseR(q.m)||!los(s.px,s.py,x,y)))continue; /* стенд «толпа»: в бой идут все поставленные враги */if(q.m.coward===undefined)q.m.coward=Math.random()<info(q.m).coward;if(q.m.coward)continue;
     const pd=d[i];if(pd<0||pd>14)continue;const arr=T+PACE().sus/1000+Math.max(0,pd-1)/(HSPD*Math.max(.3,spd(q.m))*.85);ex.push({n:i,m:q.m,arr,next:arr+Math.max(PACE().first,wuMs(q.m)+60)/1000})}}}
   if(!pre){const L=[m,...ex.map(x=>x.m)];(st.grp=st.grp||[]).push([s.floor,L.length,L.filter(z=>z.id==='golem').length,L.filter(z=>z.id==='golem'||z.id==='dknight').length])} // состав боя: рубеж, всего, големов, тяжёлых
   // очередь на атаку, как в игре (ATK_MAX): бьют не больше ATK_MAX врагов разом (главный враг боя — один из них), остальные ждут в шаге и не бьют; место освободилось — подходит следующий
   const exRun=()=>{const cap=typeof ATK_MAX==='function'?ATK_MAX(s.floor)-1:1e9;let act=ex.filter(x=>x.m.hp>0&&x.arr<=T&&x.tok).length;const crw=()=>{const c=act+1;if(c>=3&&!(crowd&1)){crowd|=1;st.cr3=(st.cr3||0)+1}if(c>=4&&!(crowd&2)){crowd|=2;st.cr4=(st.cr4||0)+1}};crw();for(const x of ex){if(x.m.hp<=0||x.arr>T)continue;if(!x.tok){if(act>=cap)continue;if(PHYS){if((x.back||0)>T)continue;place(x);if(!near1(xn(x)))continue}x.tok=1;act++;crw();place(x);x.next=Math.max(x.next,T+Math.max(PACE().first,wuMs(x.m)+60)/1000)}x.hit=1;while(x.next<=T){x.next+=x.slowE>x.next?slowStretch(monCd(x.m)*1000,(x.slowE-x.next)*1000)/1000:monCd(x.m);if(cfMiss(x.m))continue;if(wallE>T){tgBastHit();continue}const z=dmgHero(x.m,guardE>T);const dd=hurt(x.m,z);if(dd){taken++;hmin=Math.min(hmin,h.hp);gHit(x.m,z);if(x.m.hp<=0){fin(xn(x),x.m);break}}if(h.hp<=0){exDead=true;return}}}};
   // принятый за «Оборону» удар: «Шипы» — 20% обратно, «Терпение» — +15% к следующему удару (до +60%)
   const gHit=(q,z)=>{if(!(guardE>T))return;const v=TVg('guard');if(v===0)q.hp-=Math.max(1,Math.round(z.d/.3*.2));if(v===1){gdN++;nxSet(1+.15*Math.min(4,gdN),5000)}};
   // морозное кольцо «Стужи»: подошедшие враги замедлены, как в игре (slowMon растягивает и уже начатый замах)
   const ring=(D=4)=>{if(!/вплотную/.test(TECH.find(t=>t.id==='frost').d))return; // правило есть в игре — по описанию приёма
    for(const x of ex){if(x.m.hp<=0||x.arr>T||(typeof ATK_MAX==='function'&&!x.tok))continue;const d=D*(1-(STAND[x.m.id]||0));if(!(x.slowE>T)&&x.next>T)x.next=T+slowStretch((x.next-T)*1000,d*1000)/1000;x.slowE=T+d}};
   const sideOne=(k,pc)=>{const x=ex.find(x=>x.m.hp>0&&x.arr<=T&&(typeof ATK_MAX!=='function'||x.tok));if(!x)return null;const c=xn(x);if(c<0||!s.obj[c])return null;const hpB=Math.max(0,x.m.hp);techSide(c,k,'',0,pc?'mag':wk==='bow'?'arw':undefined);st.dSide=(st.dSide||0)+hpB-Math.max(0,x.m.hp);if(x.m.hp<=0)fin(xn(x),x.m);return x};
   const TVg=id=>typeof tv==='function'?tv(id):-1,pnow=()=>performance.now(),gr=()=>typeof notGrey==='function'&&notGrey(m),hl=p=>{if(typeof heal==='function')heal(p)};
   // отброс/оглушение подошедших (5в): каждый в очереди теряет dt секунд
   const exHold=dt=>{for(const x of ex)if(x.m.hp>0&&x.arr<=T&&(typeof ATK_MAX!=='function'||x.tok))x.next=Math.max(x.next,T+dt)};
   let helpE=0,exR=0,s2E=0,gdN=0,sNext=0,nearE=0;const MEL=['sword','axe','mace','dagger'].includes(wk);const XPf=k=>(','+(process_env_XP||'')+',').includes(','+k+','); // XP — пробы правок (шаг 7, только бот) // превращения «толпа»: задет ещё один враг
   // ---- шаг 7: правила игры для талантов. Подошедшие враги встают на настоящие клетки рядом с героем; состояния, урон по времени, отброс — считает игра
   const xn=x=>{const c=cellOf(x.m);if(c>=0)x.n=c;return x.n};
   const pathD=c=>{const D=new Int16Array(W*H).fill(-1),H0=s.py*W+s.px,Q=[c];D[c]=0;for(let qi=0;qi<Q.length;qi++){const a=Q[qi];for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const X=a%W+i,Y=((a/W)|0)+j,u=Y*W+X;if(X<0||Y<0||X>=W||Y>=H||s.t[u]||u===H0||D[u]>=0)continue;if(i&&j&&(s.t[a+i]||s.t[a+j*W]))continue;D[u]=D[a]+1;Q.push(u)}}return D};
   const near1=c=>Math.max(Math.abs(c%W-s.px),Math.abs(((c/W)|0)-s.py))<=1;
   const place=x=>{const c=xn(x);if(c<0||near1(c))return;let b=-1,bd=1e9;const PD=PHYS?pathD(c):null;let pmin=1e9;if(PD)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const q=(s.py+j)*W+s.px+i;if((i||j)&&PD[q]>=0)pmin=Math.min(pmin,PD[q])} /* BPHYS: к герою — только туда, куда можно дойти, не проходя сквозь него, и не в обход кольцом (путь не длиннее кратчайшего + 2) */for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!i&&!j)continue;const X=s.px+i,Y=s.py+j,q=Y*W+X;if(X<0||Y<0||X>=W||Y>=H||s.t[q]||s.obj[q]||(X===s.ex&&Y===s.ey)||(X===s.ox&&Y===s.oy))continue;if(PD&&(PD[q]<0||PD[q]>pmin+2))continue;const d=PD?PD[q]:Math.hypot(X-c%W,Y-((c/W)|0));if(d<bd){bd=d;b=q}}if(b<0)return;s.obj[b]=s.obj[c];s.obj[c]=null;x.n=b};
   /* BPHYS=1 (разбор толпы, 2026-12-20): враги толпы идут за героем по настоящему пути, бьют только с соседней клетки, «Отскок» прыгает по правилам игры (leapCell) */
   const PHYS=/1/.test(process_env_BPHYS||'');let surWas=false;
   const back=(dt0)=>{const D=bfs(s.t,s.py*W+s.px),vh=HSPD*(buff('spd')?1.5:1);for(const x of ex){if(x.m.hp<=0||x.arr>T)continue;const c=xn(x);if(c<0)continue;const vx=HSPD*Math.max(.3,spd(x.m))*.85*(x.slowE>T?.5:1),d=D[c]>0?D[c]:1,rem=Math.max(0,d-1-vx*dt0);
     const b=T+rem/vx;x.back=b;if(rem>0){x.tok=0;x.next=Math.max(x.next,b+Math.max(PACE().first,wuMs(x.m)+60)/1000)}else if(x.tok){place(x);if(!near1(xn(x)))x.tok=0}}};
   const surChk=()=>{const k=ex.filter(x=>x.m.hp>0&&x.arr<=T&&x.tok&&!((x.back||0)>T)).length,on=dist<=1&&k>=1;if(on&&!surWas)st.surN=(st.surN||0)+1;surWas=on};
   const escOk=()=>{if(surWas){st.esc=(st.esc||0)+1;surWas=false}};
   const fin=(c,mm)=>{if(c>=0&&s.obj[c]&&s.obj[c].k==='mon'&&s.obj[c].m===mm)mfWin(c)};
   const N=()=>{const c=cellOf(m);return c>=0?c:n};
   // клетка врага, от которого погиб герой (главный мог уже пасть — тогда кто-то из толпы)
   const KC=()=>{let c=cellOf(m);if(c>=0)return c;for(const x of ex){c=cellOf(x.m);if(c>=0&&x.m.hp>0)return c}c=s.py*W+s.px;s.obj[c]={k:'mon',m};return c};
   // оглушение из игры (Наковальня, владение булавой, «О стену», приёмы) → часы бота
   const pull=()=>{const e=m.stunT>pnow()?secOf(m.stunT):0;if(e>stunE){st.stunS=(st.stunS||0)+(e-Math.max(stunE,T));if(dist<=1)tm=Math.max(tm+(e-Math.max(stunE,T)),e-T+wuMs(m)/1000+.1);stunE=e}};
   const xPull=x=>{if(x.m.stunT>pnow())x.next=Math.max(x.next,secOf(x.m.stunT)+wuMs(x.m)/1000+.1)};
   // отброс по правилам игры (knockMon): сдвинулся — идёт обратно; упёрся в стену или во врага — замах заново (с Наковальней — ещё и оглушён)
   const knock=(soft=1,from)=>{const c=N();if(c<0||!s.obj[c])return false;const ok=knockMon(c,s.obj[c],1,soft,from);
     if(ok){tm=.4+1/(v0*(slowE>T?.5:1))+firstAt();if(MEL)nearE=T+.4+1/(v0*(slowE>T?.5:1))} /* отброшенный враг не рядом: пока не вернётся, ударить вплотную нельзя (как в игре) */else if(!(soft&&heavy)&&!(stunE>T))tm=monCd(m);pull();return ok};
   const kx=(x,soft=1,from)=>{const c=xn(x);if(c<0||!s.obj[c]||x.m.hp<=0)return false;const ok=knockMon(c,s.obj[c],1,soft,from);xn(x);const v=HSPD*Math.max(.3,spd(x.m))*.85;
     if(ok)x.next=T+.4+1/v+Math.max(PACE().first,wuMs(x.m)+60)/1000;else if(!(soft&&(STAND[x.m.id]||0)>=.5))x.next=T+monCd(x.m);xPull(x);return ok};
   // Призрак: враги (кроме Стража) теряют героя на 1 с
   const ghostGo=()=>{if(!ghostOn())return;const ge=secOf(tgGhostT);if(!boss)tm=Math.max(tm,ge-T+wuMs(m)/1000+.06);for(const x of ex)if(!x.m.boss)x.next=Math.max(x.next,ge+wuMs(x.m)/1000+.06)};
   // удар по герою, как в игре (mfEnemyHit): уворот → Шаг в сторону, Призрак; Стойка; Второе дыхание; Бастион. Ответ — урон
   const hurt=(mm,z)=>{tgMoveTick(pnow());if(z.dodge){st.nDodge=(st.nDodge||0)+1;if(!mm.dummy){tgCritSet();tgGhost();ghostGo()}return 0}tgHurt(z);h.hp-=z.d;if(typeof trRubTick==='function'){const u=S.rubU;trRubTick();if(!u&&S.rubU)st.nRub=(st.nRub||0)+1}if(z.otp)st.nOtp=(st.nOtp||0)+1;st.dIn=(st.dIn||0)+z.d;(st.hl||(st.hl=[])).push([T,z.d]);st.nIn=(st.nIn||0)+1;if(mm.boss)st.bIn=(st.bIn||0)+z.d;tgSave(h);tgBastHit();return z.d};
   // Бастион: волна от обычного удара (tgWave игры) — соседи получают ×0,6 и отлетают
   const wave=()=>{if(!tgBast)return;const c0=N(),was=ex.map(x=>xn(x));tgWave();ex.forEach((x,i)=>{if(x.m.hp<=0||x.arr>T)return;const c=xn(x);if(c!==was[i]){const v=HSPD*Math.max(.3,spd(x.m))*.85;x.next=T+.4+1/v+Math.max(PACE().first,wuMs(x.m)+60)/1000}else if(near1(c))x.next=T+monCd(x.m);xPull(x)});
     const c1=cellOf(m);if(c1>=0&&m.hp>0){if(c1!==c0)tm=.4+1/(v0*(slowE>T?.5:1))+firstAt();else if(!(stunE>T))tm=monCd(m)}pull()};
   // удары по соседям — techSide игры (печать, Мастер приёмов); cb — что ещё делает приём с задетым (поджог, отброс)
   const side=(k,how,cb,flt)=>{for(const x of ex){if(x.m.hp<=0||!flt&&(x.arr>T||(typeof ATK_MAX==='function'&&!x.tok)))continue;const c=xn(x);if(c<0||!s.obj[c])continue;if(flt&&!flt(c))continue;const hpB=Math.max(0,x.m.hp);const r=techSide(c,k,'',0,how);if(!r)continue;st.dSide=(st.dSide||0)+hpB-Math.max(0,x.m.hp);if(wk==='staff')st.dC=(st.dC||0)+hpB-Math.max(0,x.m.hp);if(cb&&!r.miss&&x.m.hp>0)cb(x);if(x.m.hp<=0)fin(xn(x),x.m)}};
   const rdy=id=>{const t=TECH.find(x=>x.id===id);return !!t&&(typeof techSlots==='function'?techSlots().includes(t):techOpen(t))&&!((cdT[id]||-1)>T)&&(!NB||NB.tech())};
   const use=id=>{const t=TECH.find(x=>x.id===id);cdT[id]=T+tkBegin(t,pnow())/1000;st.tu=st.tu||{};st.tu[id]=(st.tu[id]||0)+1}; // начало приёма — по правилам игры (печать Ордена, Первый в строю, Связка, Мастер приёмов)
   const refund=id=>{cdT[id]=Math.min(cdT[id],T+3)};
   const sk=()=>1-(STAND[m.id]||0);
   let dist=wk==='bow'?bowR():wk==='staff'?Math.min(STAFF_R,lightR()):1,tm=99; // посох — только в свете факела, как в игре
   const firstAt=()=>Math.max(PACE().first,wuMs(m)+60)/1000;if(dist<=1)tm=firstAt(); // как в игре: подошёл — короткая пауза перед первым ударом
   let trSh=0;
   const hit=(k,op={})=>{const P=pnow();if(stunE>T)m.stunT=Math.max(m.stunT||0,msT(stunE));if(slowE>T)m.slowT=Math.max(m.slowT||0,msT(slowE));if(pinE>T)m.pinT=Math.max(m.pinT||0,msT(pinE));if(sundE>T)m.sund=Math.max(m.sund||0,msT(sundE));
     let bm=1;if(op.shot)bm=wk==='bow'?(elOf(m)===0?BOW_ARM:1)*(typeof BOW_K==='number'?BOW_K:1):STAFF_K;else if(wk==='bow'||wk==='staff')bm=BOW_NEAR;else if(wk==='dagger'&&!op.side)bm=DAG_K*(op.amb?surpK():1);else if(wk==='dagger')bm=DAG_K;
     if(op.pierce||(op.shot&&wk==='staff'))m.crush=1;
     /* черты 4г-2: те же правила, что в игре. «Не заметил» — первый выстрел боя, который начал герой (не Страж) */const tr2=!op.side&&typeof trPre2==='function'?trPre2(m,N(),op.amb?'amb':op.shot&&!op.tk?(wk==='bow'?'bow':'stf'):'',op.shot?!trSh&&!pre&&!boss:undefined):null;if(op.shot)trSh++;
     if(op.shot&&wk==='bow'){S.arrows--}else if(op.shot&&wk==='staff'&&!op.free){h.chg-=1}
     /* блок «Броня»: ткань — урон приёмов (CL=A/B), баклер — ответный удар ×2 на одну автоатаку (BCT=1) */if(op.tk&&process_env_CL&&typeof __AMx==='function'){k*=1+({A:.3,B:.2}[process_env_CL]||0)*__AMx().c}else if(op.tk&&typeof clothK==='function')k*=clothK();if(!op.tk&&!op.side&&!op.shot&&ctrE>T){k*=2;ctrE=0;st.ctr=(st.ctr||0)+1}
     const trP=!op.tk&&!op.side&&!op.shot&&typeof trPre==='function'?trPre(m):null;if(trP)trP.wu=tm<=wuMs(m)/1000; /* черты (4г): те же правила, что в игре; замах врага — по часам бота */
     HC++;const hpB=Math.max(0,m.hp);const r=strike((op.tk?empK():linkK(P))*k*bm*(trP?trP.k:1),'',m);if(wk==='staff'){const dd=hpB-Math.max(0,m.hp);if(op.shot)st.dC=(st.dC||0)+dd;else st.dB=(st.dB||0)+dd}delete m.crush;
     {const dd=hpB-Math.max(0,m.hp),kk=op.side?'dSide':op.tk?'dT':op.shot?'dS':'dA';st[kk]=(st[kk]||0)+dd;if(boss)st.bDmg=(st.bDmg||0)+dd;if(!op.tk&&!op.side){st.nA=(st.nA||0)+1;if(pnow()<tgSlayT)st.nSlay=(st.nSlay||0)+1}} // разбор: урон по источникам; удары в Резне
     if(op.shot&&wk==='bow'&&!r.miss&&Math.random()<(typeof BOW_PICK!=='undefined'?BOW_PICK:.5))m.arw=(m.arw||0)+1;
     if(op.tk&&!r.miss)sealHit(o,0); // печать — от удара приёма (игра)
     if(sNext&&!op.tk&&!op.side&&!r.miss){sNext=0;const u=m.sealU;sealHit(o,0);if(m.sealU!==u)st.dgSeal=(st.dgSeal||0)+1} // проба dgs: удар после Теневого шага ставит печать
     if(tr2){const t=trPost2(N(),o,r,tr2);if(t){st.trN=st.trN||{};st.trN[t]=(st.trN[t]||0)+1;if(t==='zas')pinE=Math.max(pinE,T+TR_K.zasMs/1000);if(t==='isk'){if(slowE<=T)tm=slowStretch(tm*1000,TR_K.iskMs*sk())/1000;slowE=Math.max(slowE,T+TR_K.iskMs/1000*sk())}}}
     /* закалка оружия (4д): те же правила, что в игре; замедление бот ведёт своим временем */if(!op.tk&&!op.side&&typeof tmHit==='function'&&m.hp>0){const s0=m.slowT||0,b0=m.brn?m.brn.left:0,l0=m.bl?m.bl.left:0;tmHit(o,r);if((m.slowT||0)!==s0){const ms=TM_K.moonMs*sk();if(slowE<=T)tm=slowStretch(tm*1000,ms)/1000;slowE=Math.max(slowE,T+ms/1000);st.tmW=(st.tmW||0)+1}else if((m.brn?m.brn.left:0)>b0||(m.bl?m.bl.left:0)>l0)st.tmW=(st.tmW||0)+1}
     /* вставки (4е): те же правила, что в игре (первый удар, крит, врасплох) */if(!op.side&&typeof insHit==='function'&&m.hp>0){const b1=m.brn?m.brn.left:0,c1=m.cfT||0;insHit(o,r,op.tk,op.amb);if((m.brn?m.brn.left:0)>b1||(m.cfT||0)>c1)st.insN=(st.insN||0)+1}
     if(trP){const c0=N(),ty0=m.tyaT||0,h1=Math.max(0,m.hp);if(c0>=0)trPost(c0,o,r,trP,q=>{const x=ex.find(x=>x.m.hp>0&&xn(x)===q),mm=x?x.m:(s.obj[q]&&s.obj[q].k==='mon'?s.obj[q].m:null);if(!mm||mm.hp<=0)return; /* сосед может ещё не быть в бою — в игре удар достаёт и его */const hb=Math.max(0,mm.hp);strike(TR_K.mya,'',mm);st.dTr=(st.dTr||0)+hb-Math.max(0,mm.hp);st.nMya=(st.nMya||0)+1;if(mm.hp<=0)fin(q,mm)});
       if(r.tr){st.trN=st.trN||{};st.trN[r.tr]=(st.trN[r.tr]||0)+1}st.dTr=(st.dTr||0)+h1-Math.max(0,m.hp);
       if((m.tyaT||0)!==ty0&&!(stunE>T)){tm=monCd(m);st.nTya=(st.nTya||0)+1}
       const c1=cellOf(m);if(c0>=0&&c1>=0&&m.hp>0&&c1!==c0){tm=.4+1/(v0*(slowE>T?.5:1))+firstAt();if(MEL)nearE=T+.4+1/(v0*(slowE>T?.5:1));st.nKol=(st.nKol||0)+1}}
     if(!op.side){mxPassive(o,r);pull()} // владение топором (кровь) и булавой (оглушение) — игра
     if(!op.tk&&tgBast)wave();
     return r};
   const stun=att=>{const c=N();if(c>=0&&s.obj[c])stunHit(c,s.obj[c],att,1);pull()};
   const stunOld=att=>{const rep=drE>T?drN+1:0;if(rep>=2)return;let ms=stunMs(m,att);if(rep===1)ms*=.5;drN=rep;const d=ms/1000,e=Math.max(stunE,T+d);
     if(dist<=1)tm=Math.max(tm+(e-Math.max(stunE,T)),e-T+wuMs(m)/1000+.1);stunE=e;drE=stunE+6};
   // время идёт: кровотечение, заряды посоха
   const adv=dt=>{const T1=T+dt; // кровотечение и горение — dotTick игры, секунда за секундой
     if(dt>0){const hf=Math.max(0,H_().hp/maxHp());if(hf<.5)st.hpLo=(st.hpLo||0)+dt;if(hf<.25)st.hpLo2=(st.hpLo2||0)+dt;st.hpS=(st.hpS||0)+dt*hf;if(has('b_bers'))st.bbB=(st.bbB||0)+dt*.5*Math.max(0,1-2*hf)} // В3: время на низком здоровье и бонус Берсерка (как в игре: +50% × недостающая доля)
     if(dt>0){st.fT=(st.fT||0)+dt;if(dist>1)st.tR=(st.tR||0)+dt;else st.tM=(st.tM||0)+dt;const se=secOf(tgSlayT);if(se>T){const q=Math.min(T1,se)-T;st.slayT=(st.slayT||0)+q;const k='slay'+(typeof tgSlayN!=='undefined'?tgSlayN:0);st[k]=(st[k]||0)+q}
       if(m.hp>0&&m.bl&&m.bl.ax){const e=secOf(m.bl.next)+(m.bl.left-1);if(e>T)st.axT=(st.axT||0)+Math.min(T1,e)-T}if(m.hp>0&&m.wkT){const e=secOf(m.wkT);if(e>T)st.wkT=(st.wkT||0)+Math.min(T1,e)-T}} // доля боя под ослаблением топора; время в Резне по накоплениям
     if(dt>0){const ce=Math.max(stunE,pinE,secOf(m.stunT||0),secOf(m.pinT||0));if(ce>T)st.ctlT=(st.ctlT||0)+Math.min(T1,ce)-T} // контроль главного врага (все бои)
     if(boss&&dt>0){const ce=Math.max(stunE,pinE,secOf(m.stunT||0),secOf(m.pinT||0));st.bT=(st.bT||0)+dt;if(ce>T)st.bCtl=(st.bCtl||0)+Math.min(T1,ce)-T} // контроль Стража: доля боя, когда он оглушён или пригвождён
     for(let g=0;g<400;g++){let nx=Infinity;for(let q=0;q<W*H;q++){const z=s.obj[q];if(!z||z.k!=='mon')continue;const b=z.m.bl,f=z.m.brn;if(b&&b.next<nx)nx=b.next;if(f&&f.next<nx)nx=f.next}
       const tn=secOf(nx);if(!(tn<=T1))break;if(tn>T){if(wk==='staff')h.chg=Math.min(maxChg(),h.chg+(tn-T)*CHG_REG);T=tn}
       let hs=0;for(let q=0;q<W*H;q++){const z=s.obj[q];if(z&&z.k==='mon')hs+=Math.max(0,z.m.hp)}dotTick(pnow());let ha=0;for(let q=0;q<W*H;q++){const z=s.obj[q];if(z&&z.k==='mon')ha+=Math.max(0,z.m.hp)}st.dDot=(st.dDot||0)+Math.max(0,hs-ha)}
     if(wk==='staff')h.chg=Math.min(maxChg(),h.chg+(T1-T)*CHG_REG);T=T1;if(ex.length)exRun()};
   const canShot=()=>wk==='bow'?S.arrows>(boss?0:+(process_env_SAVEA||0)):wk==='staff'?h.chg>=1:false;
   // ход героя: что нажать сейчас
   const frostT=near=>{const v=TVg('frost'),D=v===2?6.4:4;use('frost');const r=hit(v===1?1.8:1,{shot:1,tk:1});if(r.miss)refund('frost');ring(D);if(!r.miss){slowE=T+D*sk();if(near)tm=slowStretch(tm*1000,D*1000*sk())/1000}
       if(v===0){const x=sideOne(.6,1);if(x&&x.m.hp>0){const d=D*(1-(STAND[x.m.id]||0));if(!(x.slowE>T)&&x.next>T)x.next=T+slowStretch((x.next-T)*1000,d*1000)/1000;x.slowE=T+d}}return r};
   const surgeT=()=>{const v=TVg('surge'),c=Math.floor(h.chg),per=v===1?1:.8;use('surge');let o2=0;if(v===0)for(const x of ex){if(o2>=c-1)break;if(x.m.hp>0&&x.arr<=T){const c2=xn(x);if(c2>=0&&s.obj[c2])techSide(c2,per,'',0,'mag');if(x.m.hp<=0)fin(xn(x),x.m);o2++}}
       const r=hit(per*(c-o2),{shot:1,tk:1});h.chg-=c-1-(v===2?1:0);if(v===2)tkSgT=pnow()+1000;if(r.miss)refund('surge');return r};
   const fireT=()=>{const v=TVg('fireball');use('fireball');const c0=N(),r=hit(v===1?1.8:1,{shot:1,tk:1});if(r.miss)refund('fireball');else if(m.hp>0)burnMon(o,2,1);h.chg-=1;const rr=(v===0?2:1)+(XPf('str')?1:0),cx=c0%W,cy=(c0/W)|0;st.fbN=(st.fbN||0)+1;st.fbC=(st.fbC||0)+ex.filter(x=>x.m.hp>0&&x.arr<=T&&(typeof ATK_MAX!=='function'||x.tok)).length;st.fbW=(st.fbW||0)+ex.filter(x=>x.m.hp>0).length;side(v===1?(XPf('stf')?1.8:.5):1,'mag',x=>{burnMon(s.obj[xn(x)],2,.6);if(v===2)kx(x,0,c0)},c=>{if(c===c0)return false;const dx=c%W-cx,dy=((c/W)|0)-cy;const ok=rr<2?Math.max(Math.abs(dx),Math.abs(dy))<=1:Math.hypot(dx,dy)<=rr+.3&&los(cx,cy,c%W,(c/W)|0);if(ok)st.fbS=(st.fbS||0)+1;return ok});return r}; // радиус — как в игре (r=1 вплотную к цели; «Широкий» r=2) // шар поджигает (игра)
   const RHY=/1/.test(process_env_RHY||''),G4=(process_env_G4||'')!==''?+process_env_G4:(TECH.some(t=>t.id==='heavy')?1:0),G4G=TECH.some(t=>t.id==='heavy'), /* Мощный удар есть в игре — бот жмёт его по правилам игры (G4=0 — выключить) */SHG0=typeof SH_ESC!=='undefined',SHB=process_env_SHB==='0'?false:(/1/.test(process_env_SHB||'')||SHG0),SHC=process_env_SHC==='0'?false:(/1/.test(process_env_SHC||'')||SHG0), /* SH_ESC в игре — Ускользнуть включено */SHG=/1/.test(process_env_SHG||'');
   const shStep=()=>{const v=TVg('shstep');use('shstep');if(v===2){if(T<s2E)s2E=0;else{s2E=T+4;cdT.shstep=T+.3}}amb=!boss;if(v===1)helpE=T+2;if(v===0)sideOne(.6*DAG_K);
     if(SHB&&dist<=1&&tm<=wuMs(m)/1000){tm+=monCd(m);st.sbS=(st.sbS||0)+1;if(boss)st.sbB=(st.sbB||0)+1;tgCritSet();if(SHG){tgGhost();ghostGo()}} /* проба Б: шаг во время замаха — начатый удар мимо */
     else if(!boss||XPf('dgw')){if(boss&&tm<wuMs(m)/1000+.5)st.bWu=(st.bWu||0)+1;tm=Math.max(tm,wuMs(m)/1000+.5)}if(XPf('dgs')||typeof tkStepSeal!=='undefined')sNext=1;st.stepN=(st.stepN||0)+1;return 'free'};
   const heroTurn=()=>{const tk=(id,k,op)=>{use(id);const r=hit(k,Object.assign({tk:1},op));if(r.miss)refund(id);return r};
     if(dist>1){ // враг подходит: стрельба
       const TVf=id=>typeof tv==='function'?tv(id):-1;
       if(wk==='bow'){if(rdy('pin')&&pinE<=T){const v=TVf('pin');m.pinX=v===1?1:0;const r=tk('pin',1,{shot:1});if(!r.miss&&!boss){pinE=T+(v===2?4.5:3);if(v===1)m.pinT=performance.now()+(pinE-T)*1000}if(!r.miss&&v===0){const x=ex.find(x=>x.m.hp>0&&x.arr>T);if(x)x.arr+=3}}
         else if(rdy('pierce')){const v=TVf('pierce'),r=tk('pierce',v===1?2:1.2,{shot:1});if(v===0)sideOne(1);if(v===2&&!r.miss)slowE=Math.max(slowE,T+2*sk())}else{const r=hit(1,{shot:1});if(!r.miss&&!boss&&T>=tripE){trip+=.5;tripE=T+(typeof BOW_TRIP_CD!=='undefined'?BOW_TRIP_CD:0)}}}
       else{const cw2=ex.filter(x=>x.m.hp>0&&x.arr<=T).length>=1; // враг + ещё один подошёл: сначала шар (умный игрок бьёт толпу)
         if(cw2&&rdy('fireball')&&h.chg>=2)fireT();else if(rdy('frost')&&slowE<=T&&h.chg>=1)frostT();
         else if(rdy('surge')&&h.chg>=Math.max(4,maxChg()-1))surgeT();
         else if(rdy('fireball')&&h.chg>=2)fireT();else hit(1,{shot:1})}
       return}
     if(G4&&['sword','axe','mace'].includes(wk)&&isTH(h.weapon)&&(G4===1&&G4G?rdy('heavy'):!((cdT.g4||-1)>T))&&tm>.3){if(G4===1&&G4G)use('heavy');else cdT.g4=T+10;st.g4=(st.g4||0)+1;const r=hit(1.5,{tk:1});if(r.miss)return r; /* проба Г: 4-й приём двуручного. 1 — Мощный удар (сбивает замах, отброс), 2 — Размах (×0,6 соседям, отброс всех вплотную) */
       if(G4===2)side(.6);if(m.hp<=0)return r;if(G4===1||!boss){let k=0;const c=N();if(c>=0&&s.obj[c]&&!(G4===1&&G4G&&!boss&&(STAND[m.id]||0)>=.5)&&knockMon(c,s.obj[c],false))k=1;if(k){tm=.4+k/v0+firstAt();nearE=T+.4+k/v0;st.g4kn=(st.g4kn||0)+1}else if(G4===1){tm=monCd(m);st.g4wu=(st.g4wu||0)+1}pull()}
       if(G4===2)for(const x of ex)if(x.m.hp>0&&x.arr<=T&&(typeof ATK_MAX!=='function'||x.tok)&&near1(xn(x))){if(kx(x,0))st.g4kn=(st.g4kn||0)+1}return r}
     if(['sword','axe','mace','dagger'].includes(wk)&&hasShield()&&rdy('bash')&&tm>.3){const v=TVg('bash');use('bash');let k=0;for(;;){const c=N();const ok=c>=0&&!!s.obj[c]&&knockMon(c,s.obj[c],k>0);if(!ok){if(knWall&&v===1&&!boss&&!(m.anvT>pnow()-50)){const c2=N();if(c2>=0)stunMon(c2,s.obj[c2],Math.round(1000*standK(m)),0)}break}k++;if(!(v===2&&k<3))break}
         tm=k?.4+k/v0+firstAt():monCd(m);if(k)nearE=T+.4+k/v0;pull();if(v===0)for(const x of ex)if(x.m.hp>0&&x.arr<=T&&(typeof ATK_MAX!=='function'||x.tok)&&near1(xn(x)))kx(x,0);return 'free'} // толчок щитом — с любым одноручным оружием (раньше бот толкал только с мечом)
     if(wk==='sword'){
       const TVf=id=>typeof tv==='function'?tv(id):-1;
       if(rdy('lunge')){const v=TVf('lunge'),r=tk('lunge',v===1?2.6:1.8);if(v===0)sideOne(.8);if(v===2&&typeof tkDodgeT!=='undefined')tkDodgeT=performance.now()+1500;if(!r.miss&&v!==1&&!boss&&m.hp>0)knock();return}
       if(rdy('whirl')){const v=TVf('whirl'),r=tk('whirl',v===1?2.4:1.2);if(v!==1)side(1.2,undefined,x=>kx(x,1));if(v===2&&typeof tkDrT!=='undefined')tkDrT=performance.now()+2000;if(!r.miss&&!boss&&m.hp>0)knock();return}return hit(1)}
     if(wk==='axe'){const ve=TVg('exec');if(rdy('exec')&&m.hp<m.max*(ve===1?.4:1/3)){const r=tk('exec',ve===1?3.5:3);if(!r.miss&&m.hp<=0&&gr()){if(ve===2)hl(.15);if(ve===0&&T>=exR){exR=T+5;cdT.exec=T}}return r}
       const SK=XPf('sk1')?1:XPf('sk2')?2:XPf('sk3')?3:0;if(rdy('sunder')&&(SK||sundE<=T)){const v=TVg('sunder'),r=tk('sunder',1);if(!r.miss&&SK&&m.hp>0){st.skN=(st.skN||0)+1;const w=wuMs(m)/1000+.5;if(tm<w){st.skWu=(st.skWu||0)+1;tm=w} /* проба Раскола: сбил замах; 2 — и отброс на 1; 3 — отброс 1, двуручным 2 */
           if(SK>1&&!boss&&!heavy){const n2=SK===3&&isTH(h.weapon)?2:1;let kk=0;for(let i=0;i<n2;i++){if(knock(1))kk++;else break}if(kk>1){const vv=v0*(slowE>T?.5:1);tm=.4+kk/vv+firstAt();nearE=T+.4+kk/vv}st.skKn=(st.skKn||0)+kk}}if(!r.miss){sundE=T+(v===1?9:6);m.sundK=v===1?.25:.5;if(v===2&&m.def>0){tkArmT=pnow()+6000;tkArmV=Math.round(m.def*4*.5)}
           if(v===0)for(const x of ex)if(x.m.hp>0&&x.arr<=T){x.m.sund=pnow()+6000;x.m.sundK=.5}}return}
       if(rdy('rend')){const v=TVg('rend'),bd=Math.max(2,Math.round(power()*.35*(v===1?1.6:1))),r=tk('rend',1);if(!r.miss&&m.hp>0){const TH2=isTH(h.weapon);m.bl={left:3,d:TH2&&process_env_TH_V?Math.round(bd*1.5):bd,next:msT(T+1),ax:XPf('axb')?1:0};m.wkT=msT(T+(XPf('rw3')?3:6));if(TH2&&process_env_TH_B)for(const x of ex)if(x.m.hp>0&&x.arr<=T&&near1(xn(x))){x.m.wkT=m.wkT;st.thB=(st.thB||0)+1}} /* проба: В — кровь ×1,5, Б — слабость всем вплотную (двуручным) */ /* Рана ослабляет врага на 6 с (игра, шаг 7); rw3 — проба 3 с */
         if(v===0){const x=sideOne(1);if(x&&x.m.hp>0){x.m.bl={left:3,d:bd,next:msT(T+1),ax:XPf('axb')?1:0};x.m.wkT=msT(T+6)}}return}return hit(1)}
     if(wk==='mace'){if(rdy('stun')&&stunE<=T){const v=TVg('stun'),r=tk('stun',1);if(!r.miss){const e0=stunE;stun(1.5);const got=stunE>e0;
           if(got&&v===1){const add=boss?.5:1;stunE+=add;m.stunT=msT(stunE);m.drT=m.stunT+6000;if(dist<=1)tm+=add}
           if(got&&v===2&&gr())hl(.02*Math.max(0,stunE-T));
           if(v===0)for(const x of ex)if(x.m.hp>0&&x.arr<=T)x.next=Math.max(x.next,T+stunMs(x.m,.75)/1000)}return}
       if(rdy('crush')){const v=TVg('crush'),r=tk('crush',v===1?2.6:2,{pierce:1});if(!r.miss){if(v===0)sideOne(.6,1);if(v===2&&m.hp>0)knock(0)}return r}
       if(rdy('quake')){const v=TVg('quake'),r=tk('quake',v===1?2:.6);if(v!==1)side(.6);if(m.hp>0)stun(1);
         if(v===2){slowE=Math.max(slowE,T+3*sk());for(const x of ex)if(x.m.hp>0&&x.arr<=T){const d=3*(1-(STAND[x.m.id]||0));if(!(x.slowE>T)&&x.next>T)x.next=T+slowStretch((x.next-T)*1000,d*1000)/1000;x.slowE=T+d}}return}return hit(1)}
     if(wk==='dagger'){if(!boss&&pnow()<tkAmbT)amb=true; // Призрак: «врасплох» (игра)
       if(rdy('hide')&&!boss&&!amb){const v=TVg('hide');use('hide');amb=true;tm=Math.max(tm,3);if(v===1)nxSet(2,3000);if(v===2)hl(.1);if(v===0)exHold(1.5*.85);return 'free'}
       if(rdy('shstep')&&!amb&&!(SHB&&SKILL&&boss&&!(dist<=1&&tm<=wuMs(m)/1000)))return shStep(); // SHB: умелый против Стража бережёт шаг до замаха
       if(rdy('gut')){const v=TVg('gut'),hp=amb||stunE>T||slowE>T||pinE>T||helpE>T,k=hp?1:.7,N=v===1&&hp?6:4;use('gut');const r=hit(k,{amb,tk:1});amb=false;if(r.miss)refund('gut');else if(v===2&&gr())hl(.02);
         for(let i=1;i<N&&m.hp>0;i++){if(v===0&&i>=N-2&&sideOne(k*DAG_K))continue;const q=hit(k,{side:1,tk:1});if(!q.miss&&v===2&&gr())hl(.02)}return}
       const r=hit(1,{amb});amb=false;return r}
     if(wk==='bow'){if(rdy('leap')&&S.arrows>0){const v=TVg('leap'),r=tk('leap',1,{shot:1});if(!r.miss&&!boss){stunE=Math.max(stunE,T+sk());}
       if(PHYS){const M=N(),q=M>=0?(v===2?leapCell3(M):leapCell(M)):-1;if(q<0){st.leapNo=(st.leapNo||0)+1;return}const L=Math.max(Math.abs(q%W-s.px),Math.abs(((q/W)|0)-s.py));s.px=q%W;s.py=(q/W)|0;if(typeof reveal==='function')reveal(s.px,s.py);dist=1+L;tm=99;if(v===1)nxSet(2,5000);
         back(0);const ringL=/вплотную/.test(TECH.find(t=>t.id==='leap').d);if(ringL)for(const x of ex)if(x.arr<=T&&x.m.hp>0&&!x.m.boss)x.next=Math.max(x.next,T+1-(STAND[x.m.id]||0));escOk();return}
       dist=v===2?4:3;tm=99;if(v===1)nxSet(2,5000);
       const ringL=/вплотную/.test(TECH.find(t=>t.id==='leap').d); // правило игры: подошедшие сбиты с ног (не Страж)
       for(const x of ex)if(x.arr<=T&&x.m.hp>0)x.next=Math.max(x.next,T+(ringL&&!x.m.boss?1-(STAND[x.m.id]||0):0)+2/(HSPD*Math.max(.3,spd(x.m))*.85)+Math.max(PACE().first,wuMs(x.m)+60)/1000); // отскочил на 2 клетки — подошедшим снова идти
       return}return hit(1)}
     if(wk==='staff'){if(rdy('fireball')&&h.chg>=2&&ex.some(x=>x.m.hp>0&&x.arr<=T)){fireT();return} // толпа: сначала шар
       const crowd=ex.some(x=>x.m.hp>0&&x.arr<=T&&!(x.slowE>T));if(rdy('frost')&&(slowE<=T||crowd)&&h.chg>=1){frostT(1);return} // окружили — «Стужа» ради кольца, даже если цель уже замедлена
       if(rdy('surge')&&h.chg>=Math.max(4,maxChg()-1)){surgeT();return}
       if(rdy('fireball')&&h.chg>=2){fireT();return}
       if(STKB&&!boss&&!heavy&&T>=(h._kbT||0)){const r=hit(1);if(!r.miss&&m.hp>0){h._kbT=T+STKB;if(knock(1)){st.kb=(st.kb||0)+1;dist=2;tm=99}}return r}return hit(1)}
     return hit(1)};
   let trip=0,th=0,taken=0,kites=0,kiteBan=0,kMove=null;
   const kArr=()=>{if(kMove==null)return;const M=N();if(M>=0&&s.obj[M]&&kMove!==M&&!s.obj[kMove]&&kMove!==s.py*W+s.px){s.obj[kMove]=s.obj[M];s.obj[M]=null}kMove=null};
   // STYLE=skill — «умелый» игрок: видит замах «!» врага и уходит на соседнюю клетку, пока удар не начался (как в игре: враг вне досягаемости — замах сорван).
   // Ограничения живого игрока: реакция SRD (0,25–0,45 с), в доле SKM (0,2) случаев не успел/не заметил; клетка — настоящая: свободная и вне досягаемости врага;
   // выбор клетки: не рядом с другими подошедшими, лучше так, чтобы враг, догнав, встал спиной к стене (для отбросов). Шаг стоит времени: враг догоняет, пауза перед ударом, герой бьёт, только когда враг рядом.
   // Удары толпы бот не обходит (только главного врага боя).
   const dodgeOf=()=>{const wu=wuMs(m)/1000,ws=T+tm-wu;if(Math.random()<SKM)return null;const rd=SRD[0]+Math.random()*(SRD[1]-SRD[0]);
     const M=N();if(M<0)return null;const mx=M%W+.5,my=((M/W)|0)+.5,hx=s.px+.5,hy=s.py+.5,vh=HSPD*(buff('spd')?1.5:1);let best=null;
     for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!i&&!j)continue;const X=s.px+i,Y=s.py+j,q=Y*W+X;if(X<0||Y<0||X>=W||Y>=H||s.t[q]||s.obj[q]||(X===s.ex&&Y===s.ey)||(X===s.ox&&Y===s.oy))continue;
       if(i&&j&&(s.t[s.py*W+X]||s.t[Y*W+s.px]))continue;if(boss&&s.arena&&typeof arIn==='function'&&!arIn(q))continue; // в зале Стража — не выходить из круга // по диагонали мимо угла стены не шагнуть
       if(Math.hypot(X+.5-mx,Y+.5-my)<=MF_REACH)continue;const L=Math.hypot(i,j);let f=0;for(;f<=1;f+=.02)if(Math.hypot(hx+i*f-mx,hy+j*f-my)>MF_REACH)break;
       if(rd+f*L/vh>=wu)continue; // не успел выйти из досягаемости до удара
       const crowdN=ex.filter(x=>x.m.hp>0&&x.arr<=T&&x.tok&&(()=>{const c=xn(x);return c>=0&&Math.max(Math.abs(c%W-X),Math.abs(((c/W)|0)-Y))<=1})()).length;
       const bx=2*s.px-X,by=2*s.py-Y,wall=bx<0||by<0||bx>=W||by>=H||!!s.t[by*W+bx];
       const sc=crowdN*10+(wall?0:1)+L*.01;if(!best||sc<best.sc)best={sc,d:q,at:ws+rd,out:f*L/vh,md:Math.hypot(s.px-M%W,s.py-((M/W)|0))}}
     return best};
   // умелый стрелок отходит по настоящей карте: клетка в G шагах (свободный путь), дальше от врага, не рядом с толпой; в зале Стража — в круге. Враг встаёт на путь рядом с героем
   const kiteCell=G=>{const H=s.py*W+s.px,M=N();if(M<0)return null;const prev=new Int32Array(W*H).fill(-2),dd=new Int16Array(W*H).fill(-1),Q=[H];dd[H]=0;prev[H]=-1;let best=null;
     for(let qi=0;qi<Q.length;qi++){const c=Q[qi];if(dd[c]>=G)continue;for(const[i,j]of [[1,0],[-1,0],[0,1],[0,-1]]){const X=c%W+i,Y=((c/W)|0)+j,q=Y*W+X;if(X<0||Y<0||X>=W||Y>=H||s.t[q]||s.obj[q]||dd[q]>=0)continue;
       if(boss&&s.arena&&typeof arIn==='function'&&!arIn(q))continue;dd[q]=dd[c]+1;prev[q]=c;Q.push(q)}}
     for(const q of Q){if(dd[q]!==G)continue;const X=q%W,Y=(q/W)|0,dm=Math.hypot(X-M%W,Y-((M/W)|0));if(dm<(PHYS?2.5:G))continue; /* BPHYS: отход в любую сторону, лишь бы расстояние выросло (живой игрок шагает вбок, а не только строго назад) */
       const cr=ex.filter(x=>x.m.hp>0&&x.arr<=T&&x.tok&&(()=>{const c=xn(x);return c>=0&&Math.max(Math.abs(c%W-X),Math.abs(((c/W)|0)-Y))<=1})()).length;const sc=cr*10-dm;if(!best||sc<best.sc)best={sc,d:q,dm,mc:prev[q]>=0?prev[q]:H}}
     return best};
   const SKILL=/skill/.test(process_env_STYLE||''),MID=/mid/.test(process_env_STYLE||''), /* STYLE=mid — «обычный» стрелок (разбор толпы 2026-12-21): держит дистанцию по карте, но без уходов из-под замаха и без длинных отходов */SKM=+(process_env_SKM||.2),SRD=(process_env_SRD||'.25,.45').split(',').map(Number),KITE=/1/.test(process_env_KITE),KBLK=+(process_env_KBLK||.35),KRD=+(process_env_KRD||.5),KMAX=(SKILL||MID)?1e9:+(process_env_KMAX||3),KMAXB=+(process_env_KMAXB||0);
   // удар врага по герою. 'dead' — герой погиб
   const swing=()=>{tm=slowE>T?slowStretch(monCd(m)*1000,(slowE-T)*1000)/1000:monCd(m);if(m.hp<=0)return;
     if(cfMiss(m))return;if(wallE>T){tgBastHit();return}if(wk==='sword'&&rdy('parry')){tgBastHit();const v=TVg('parry');use('parry');if(typeof heroTr==='function'&&heroTr('otv'))cdT.parry=Math.min(cdT.parry,T+TR_K.otvCd/1000);hit(v===1?3:v===0?1.2:2,{tk:1});if(v===0)side(1.2);if(v===2)hl(.08);return}
     const z=dmgHero(m,guardE>T);const dd=hurt(m,z);if(dd&&typeof tmArmHit==='function'&&m.hp>0){const b=!!m.brn;tmArmHit(o);if(!b&&m.brn)st.tmA=(st.tmA||0)+1}/* вставка «блок щитом» (4е) */if(dd&&z.bk&&typeof insBlk==='function'&&m.hp>0&&heroIns('tear','blk')){insBlk(o);const ms=INS_K.slowMs*sk();if(slowE<=T)tm=slowStretch(tm*1000,ms)/1000;slowE=Math.max(slowE,T+ms/1000);st.insN=(st.insN||0)+1}if(dd&&guardE>T&&String(process_env_SHT||'')==='b'&&hasShield()){if(/1/.test(process_env_BCT||'')){ctrE=T+3;st.ctrOn=(st.ctrOn||0)+1}if(/2/.test(process_env_BCT||'')&&(cdT.bash||-1)>T){cdT.bash=T;st.ctrOn=(st.ctrOn||0)+1}} if(dd&&guardE>T&&!bkU&&typeof shKind==='function'&&shKind()==='b'&&(cdT.bash||-1)>T){cdT.bash=T;bkU=1;st.ctrOn=(st.ctrOn||0)+1} /* игра: баклер готовит «Толчок» раз за «Оборону» */ /* BCT=2: отражённый удар перезаряжает «Толчок» */if(dd){dSw+=dd;taken++;hmin=Math.min(hmin,h.hp);gHit(m,z)}
     if(h.hp<=0){bossC(1,'удар');FL.push([s.floor,T-t0,1,1,m.id,HC,m.max,taken,spd(m),0,ex.filter(x=>x.hit).length,st.i]);if(boss)(st.bossLog=st.bossLog||[]).push([s.floor,arw0,S.arrows,1]);A.fight(KC());h.hp=0;die();A.F().done();return 'dead'}};
   if(pre){if(wk==='bow'||wk==='staff'){dist=Math.min(dist,1+Math.max(0,pre.wait)*v0);tm=dist<=1?Math.max(.05,pre.tm):99}else{if(pre.wait>0)adv(pre.wait);dist=1;tm=Math.max(.05,pre.next-T)}}
   const exDie=()=>{bossC(1,'толпа');FL.push([s.floor,T-t0,1,1,m.id,HC,m.max,taken,spd(m),0,ex.filter(x=>x.hit).length,st.i]);A.fight(KC());h.hp=0;die();A.F().done();return false};
   // рывок Стража (если он есть в игре): герой в 2+ клетках — замах chWind(), бросок; бот уворачивается с вероятностью CHDG (по умолчанию 0,6)
   const CHG=boss&&typeof CHG_K!=='undefined',CHDG=+(process_env_CHDG||.6),STKB=+(process_env_STKB||(typeof STAFF_KB==='number'?STAFF_KB/1000:0)),AURA=+(process_env_AURA||0);
   const chStart=()=>{if(CHG&&!chW&&T>=chNext&&dist>=2&&stunE<=T)chW=T+chWind()/1000*(slowE>T?1.5:1)};
   const chEnd=()=>{if(!chW||T<chW)return false;chW=0;chNext=T+CHG_CD/1000;st.chN=(st.chN||0)+1;
     if(Math.random()<CHDG){st.chMiss=(st.chMiss||0)+1;stunE=Math.max(stunE,T+CHG_MISS/1000);dist=1;tm=CHG_MISS/1000+firstAt();return false}
     if(SHC&&wk==='dagger'&&rdy('shstep')){shStep();st.sbC=(st.sbC||0)+1;st.chMiss=(st.chMiss||0)+1;stunE=Math.max(stunE,T+CHG_MISS/1000);dist=1;tm=CHG_MISS/1000+firstAt();return false} // проба Б: шаг уводит из-под рывка
     dist=1;if(cfMiss(m)){tm=monCd(m);return false}m._k=CHG_K;const z=dmgHero(m,guardE>T);delete m._k;const dd=hurt(m,z);if(dd){dCh+=dd;taken++;hmin=Math.min(hmin,h.hp)}tm=monCd(m);
     if(h.hp<=0){bossC(1,'рывок');FL.push([s.floor,T-t0,1,1,m.id,HC,m.max,taken,spd(m),0,ex.filter(x=>x.hit).length,st.i]);if(boss)(st.bossLog=st.bossLog||[]).push([s.floor,arw0,S.arrows,1]);A.fight(KC());h.hp=0;die();A.F().done();return 'dead'}return false};
   {const x0={m,n};place(x0);n=x0.n}tgMoveTick(pnow()); // главный враг — рядом с героем; Стойка: «пришёл и встал»
   for(let g=0;g<3000;g++){if(exDead)return exDie();if(PHYS)surChk();
     if((NB?NB.drink(h.hp/mh(),h.potions):h.hp<mh()*(+(process_env_DRINK||.35)))&&h.potions>0&&(T-lastPot>=PCD_S)){s.pcdT=0;drink(true);lastPot=T;st.pot++}
     if(AURA&&wk==='staff'&&dist<=1&&T>=(h._auT||0)&&ex.some(x=>x.m.hp>0&&x.arr<=T)){h._auT=T+AURA;st.au=(st.au||0)+1;
       for(const x of ex){if(x.m.hp<=0||x.arr>T||(typeof ATK_MAX==='function'&&!x.tok))continue;const d=4*(1-(STAND[x.m.id]||0));if(!(x.slowE>T)&&x.next>T)x.next=T+slowStretch((x.next-T)*1000,d*1000)/1000;x.slowE=T+d}
       if(!boss&&slowE<=T){tm=slowStretch(tm*1000,4000*sk())/1000;slowE=T+4*sk()}}
     // щит: оборона и стена — без затрат хода
     // «Вспышка» (как в игре): зажали — бьют двое и больше, здоровья меньше 60%, огня ≥20 → вспышка: все ослеплены 1,5 с, лёгкие отброшены. BRK=0 — бот не знает приёма
     const BV=process_env_BRKV||'',bGame=typeof BRK_COST==='undefined',bFree=bGame?BV!=='0'&&BV!=='A':/[BC]/.test(BV),bEsc=BV!=='0',bD=typeof BRK_MS!=='undefined'?BRK_MS/1000:BV==='C'?2.5:1.5,bCd=typeof BRK_CD!=='undefined'?BRK_CD:bFree?15:10; /* Вспышка как в игре (шаг 7: без огня, 15 с, 2,5 с, Стража не слепит); бот после неё уходит. BRKV=0 — по-старому стоит */
     if(process_env_BRK!=='0'&&dist<=1&&brkE<=T&&s.torch>=(bFree?0:20)&&h.hp<mh()*.6&&ex.some(x=>x.m.hp>0&&x.arr<=T&&x.tok)){if(!bFree)s.torch-=20;brkE=T+bCd;st.brk=(st.brk||0)+1;
       const rep=boss?2:m.drT>pnow()?(m.drN||0)+1:0;if(rep<2){const d=rep?bD/2:bD,e=Math.max(stunE,T+d);tm=Math.max(tm+(e-Math.max(stunE,T)),e-T+wuMs(m)/1000+.1);stunE=e;m.drN=rep;m.stunT=Math.max(m.stunT||0,msT(e));m.drT=m.stunT+6000}if(!boss)knock();
       for(const x of ex)if(x.m.hp>0&&x.arr<=T)x.next=Math.max(x.next,T+bD+wuMs(x.m)/1000+.1);
       if(bEsc){const g=HSPD*bD;st.brkEsc=(st.brkEsc||0)+1; /* уход: пока враги ослеплены, герой отходит на g клеток; потом они догоняют все вместе (без допущения о проходе) */
         for(const x of ex)if(x.m.hp>0&&x.arr<=T)x.next=Math.max(x.next,T+bD+g/(HSPD*Math.max(.3,spd(x.m))*.85)+wuMs(x.m)/1000+.1);
         if(canShot()&&rep<2){dist=1+g;if(PHYS)escOk();continue}else tm=Math.max(tm,(boss?0:bD)+g/Math.max(.1,v0)+wuMs(m)/1000+.1)}}
     if(dist<=1&&hasShield()){if(rdy('guard')&&h.hp<mh()*.75){use('guard');guardE=T+(TVg('guard')===2?4.5:3);gdN=0;bkU=0}if(rdy('wall')&&tm<.6&&h.hp<mh()*.5){const v=TVg('wall');use('wall');wallE=T+(v===2?3:2);if(v===1)nxSet(2,(wallE-T)*1000+5000)}}
     if(dist>1){ // подход: враг идёт, пока не пригвождён/не сбит
       if(!canShot()){dist=1;kArr();tm=firstAt();continue}
       if(th>0){adv(th);th=0}
       heroTurn();if(m.hp<=0){win=true;break}th=heroCd();chStart();
       if(chW&&T+th>=chW){adv(chW-T);th=Math.max(0,th-(chW-T));if(chEnd()==='dead')return false;if(dist<=1){kArr();continue}}
       let mv=chW?0:th-trip;trip=0;if(pinE>T)mv=Math.max(0,mv-(pinE-T));if(stunE>T)mv=Math.max(0,mv-(stunE-T));
       dist-=Math.max(0,mv)*v0*(slowE>T?.5:1);
       /* BPHYS: обычный и опытный стрелок отходят заранее — враг вот-вот подойдёт, а он уже шагает назад (обычный опаздывает в 30% случаев) */
       if(dist<=1&&PHYS&&KITE&&(SKILL||MID)&&(wk==='bow'||wk==='staff')&&canShot()&&T>=kiteBan&&!(MID&&Math.random()<.3)){const held=pinE>T||stunE>T,v=held?0:v0*(slowE>T?.5:1),vh=HSPD*(buff('spd')?1.5:1);
         if(vh>v*1.05){const G=SKILL&&v<vh*.6?(wk==='bow'?Math.max(3,bowR()-1):3):wk==='bow'?3:2,kc=kiteCell(G);
           if(kc){const tkT=G/vh;adv(tkT);if(exDead)return exDie();if(m.hp<=0){win=true;break}s.px=kc.d%W;s.py=(kc.d/W)|0;kMove=kc.mc;if(typeof reveal==='function')reveal(s.px,s.py);tgMoveTick(pnow());tgStand.mv=1;tgStand.rdy=0;tgStand.still=pnow();if(typeof trTvr!=='undefined')trTvr.n=0;
             dist=1+Math.max(.3,kc.dm-1-v*tkT);tm=99;th=0;kites++;st.kite=(st.kite||0)+1;st.kiteP=(st.kiteP||0)+1;torch(G);st.stp=(st.stp||0)+G;back(tkT);continue}else{kiteBan=T+2;st.kBlk=(st.kBlk||0)+1}}}
       if(dist<=1){dist=1;kArr();tm=th+firstAt()}continue}
     if(th<=tm){adv(th);tm-=th;if(m.hp<=0){win=true;break}
       // стрелок отходит: враг медленнее героя (или стоит), есть чем стрелять, есть куда и не исчерпан запас отходов
       if(KITE&&(wk==='bow'||wk==='staff')&&kites<(boss&&KMAXB?KMAXB:KMAX)&&T>=kiteBan&&canShot()&&!(wk==='bow'&&rdy('leap'))){
         const held=pinE>T||stunE>T,v=held?0:v0*(slowE>T?.5:1),vh=HSPD*(buff('spd')?1.5:1);
         const G=SKILL&&PHYS&&v<vh*.6?(wk==='bow'?Math.max(3,bowR()-1):3):wk==='bow'?3:2,kc=(SKILL||MID)?kiteCell(G):null; /* опытный от медленных отходит дальше — на дальность выстрела */
         if(vh>v*1.05){if((SKILL||MID)?!kc:Math.random()<KBLK){kiteBan=T+2;if(SKILL||MID)st.kBlk=(st.kBlk||0)+1;if(process_env_BDBG&&!st.kbD){let o='';const M0=N();for(let j=-4;j<=4;j++){for(let i=-4;i<=4;i++){const q=(s.py+j)*W+s.px+i;o+=(!i&&!j)?'@':q===M0?'M':s.t[q]?'#':s.obj[q]&&s.obj[q].k==='mon'?'e':'.'}o+='|'}st.kbD=o+' dist'+dist.toFixed(1)}}else{kites++;let rd=KRD;if(tm<rd){adv(tm);rd-=tm;if(swing()==='dead')return false;if(m.hp<=0){win=true;break}}adv(rd);
           const tkT=PHYS&&kc?G/vh:G/(vh-v);adv(tkT);dist=PHYS&&kc?1+Math.max(.3,kc.dm-1-v*tkT):1+G;tm=99;th=0;st.kite=(st.kite||0)+1;torch(G);st.stp=(st.stp||0)+G;
           if(kc){s.px=kc.d%W;s.py=(kc.d/W)|0;kMove=kc.mc;if(typeof reveal==='function')reveal(s.px,s.py);tgMoveTick(pnow())} /* враг встанет рядом, когда догонит (kArr) */
           tgStand.mv=1;tgStand.rdy=0;tgStand.still=pnow();if(typeof trTvr!=='undefined')trTvr.n=0; /* герой сдвинулся (для Стойки и Бастиона) */
           if(has('f_leg')&&!S.surf&&Math.max(0,Math.max(pinE,stunE)-T)+1/Math.max(.01,v0*(slowE>T?.5:1))<2){ashTouch(o,pnow());for(const x of ex)if(x.arr<=T&&x.m.hp>0)ashTouch(s.obj[xn(x)],pnow())} /* Пепельный след: враг идёт за отступившим по свежему пеплу */
           if(PHYS&&kc){back(tkT);escOk()}else for(const x of ex)if(x.arr<=T)x.next=Math.max(x.next,T+Math.max(PACE().first,wuMs(x.m)+60)/1000);continue}}}
       const r=heroTurn();if(m.hp<=0){win=true;break}th=Math.max(r==='free'?0:heroCd(),nearE-T);if(dist>1)continue}
     else{if(SHB&&SKILL&&wk==='dagger'&&dist<=1&&!(stunE>T)&&rdy('shstep')){const a=Math.max(0,tm-wuMs(m)/2000);adv(a);tm-=a;th=Math.max(0,th-a);if(exDead)return exDie();if(m.hp<=0){win=true;break}shStep();continue} // проба Б: умелый шагает в замах
       const dg=SKILL&&dist<=1&&!(stunE>T)?dodgeOf():null;
       if(dg){const tSw=T+tm,a=Math.max(0,dg.at-T);adv(a);th=Math.max(0,th-a);if(exDead)return exDie();if(m.hp<=0){win=true;break}
         const H=s.py*W+s.px,M=N();if(M>=0&&s.obj[M]&&!s.obj[H]){s.px=dg.d%W;s.py=(dg.d/W)|0;s.obj[H]=s.obj[M];if(M!==H)s.obj[M]=null}
         if(typeof reveal==='function')reveal(s.px,s.py);tgCritSet();st.dg=(st.dg||0)+1;tgMoveTick(pnow()); // ушёл из-под замаха: Шаг в сторону, Стойка, пепел — правила игры
         torch(1);st.stp=(st.stp||0)+1; // шаг в бою тратит факел, как в игре
         // Страж: герой в 2+ клетках — рывок по правилам игры (замах chWind, перезарядка CHG_CD), вместо того чтобы догонять шагом
         if(CHG&&T+1/HSPD>=chNext&&!(stunE>T)&&!(pinE>T)){st.dgCh=(st.dgCh||0)+1;const w=1/HSPD+chWind()/1000*(slowE>T?1.5:1);adv(w);th=Math.max(0,th-w);if(exDead)return exDie();if(m.hp<=0){win=true;break}chW=T;if(chEnd()==='dead')return false;continue}
         if(m.id==='mimic'&&typeof MM_CD!=='undefined'&&!process_env_MMOFF&&T>=(m._mmN||0)){const w=MM_WIND/1000;adv(w);th=Math.max(0,th-w);if(exDead)return exDie();if(m.hp<=0){win=true;break}m._mmN=T+MM_CD/1000;st.mmN=(st.mmN||0)+1; // выпад мимика по отступившему
           if(Math.random()<CHDG){torch(1);st.stp=(st.stp||0)+1;st.mmMiss=(st.mmMiss||0)+1;stunE=Math.max(stunE,T+MM_MISS/1000);th=Math.max(th,1/HSPD);tm=MM_MISS/1000+firstAt();continue}
           m._k=MM_K;const z=dmgHero(m,false);delete m._k;const dd=hurt(m,z);if(dd){taken++;hmin=Math.min(hmin,h.hp);st.mmD=(st.mmD||0)+dd}if(h.hp<=0){bossC(1,'выпад');A.fight(KC());h.hp=0;die();A.F().done();return false}th=Math.max(th,1/HSPD);tm=monCd(m);continue}
         const ar=dg.out+dg.md/(v0*(slowE>T?.5:1));th=Math.max(th,ar,1/HSPD);tm=RHY?Math.max(ar+.05,tSw+monCd(m)-T):ar+firstAt();continue} // RHY: ритм — замах доводится мимо, цикл не сбрасывается
       if(SKILL&&dist<=1)st.dgF=(st.dgF||0)+1;
       adv(tm);th-=tm;if(m.hp<=0){win=true;break}if(swing()==='dead')return false;if(m.hp<=0){win=true;break}}}
   if(exDead)return exDie();
   (st.kl=st.kl||[]).push([m.max,m.def||0,Math.round((T-t0)*10)/10,boss?1:0]); // разбор: здоровье, броня врага и время боя (кого топор бьёт быстрее)
   FL.push([s.floor,T-t0,Math.max(0,(hp0-h.hp)/mh()),0,m.id,HC,m.max,taken,spd(m),Math.max(0,hmin)/mh(),ex.filter(x=>x.hit).length,st.i]);if(boss)(st.bossLog=st.bossLog||[]).push([s.floor,arw0,S.arrows,0]);bossC(0,'');fin(N(),m);spend();
   const rest=ex.filter(x=>x.m.hp>0&&xn(x)>=0&&s.obj[x.n]&&s.obj[x.n].m===x.m).sort((a,b)=>a.next-b.next);if(!rest.length)return true;
   const nx=rest.shift();return fightW(nx.n,rest,{wait:nx.arr-T,next:nx.next,tm:nx.next-T})};
 const horror=()=>{const s=S,d=bfs(s.t,s.py*W+s.px);let c=-1;for(let i=0;i<W*H;i++)if(d[i]>=1&&!s.obj[i]){c=i;break}if(c<0)return true;
   const m=mkMon(A.MON().find(x=>x.id==='horror'),s.floor);s.obj[c]={k:'mon',m};st.hr++;return fightAt(c)};
 // счётчик талантов (шаг 7): сколько раз сработал каждый — обёртки над функциями игры, сама игра не меняется
 const TC=window.__tc=window.__tc||{};const tc=(k,v=1)=>{TC[k]=(TC[k]||0)+v};
 if(!window.__tcW){window.__tcW=1;
   const w=(nm,f)=>{const g=eval(nm);eval(nm+'=f(g)')};
   w('sealHit',g=>function(o,side){const id=H_().seal,u=o&&o.m&&o.m.sealU;g(o,side);if(id&&o&&o.m&&o.m.sealU!==u)tc(id)});
   w('strike',g=>function(mult,label,m,stk){if(m&&F==null){if(m.brn&&has('f_fan'))tc('f_fan');if(has('s_dag')&&helpless(m))tc('s_dag');if(tgCrit&&has('s_step'))tc('s_step');if(m.mk)tc(m.reap?'v_reap':'v_mark');if(has('b_bers')&&H_().hp<maxHp()*.75)tc('b_bers')}const r=g(mult,label,m,stk);return r});
   w('tgCup',g=>function(m,d){const h0=H_().hp;g(m,d);if(H_().hp>h0)tc('b_cup',H_().hp-h0)});
   w('tgCoalAdd',g=>function(v){const t0=S.torch;g(v);if(S.torch>t0)tc('f_coal')});
   w('tgKill',g=>function(o,n){const a=tgSlayT,J=o.m.reap&&has('v_reap');g(o,n);if(tgSlayT!==a)tc('b_slay');if(J)tc('v_reap')});
   w('tgSplash',g=>function(n,m){if(has('b_leg')&&!m.byBl)tc('b_leg');g(n,m)});
   w('tgHurt',g=>function(z){const r=tgStand.rdy;g(z);if(r&&!tgStand.rdy)tc('t_stand')});
   w('tgAnvil',g=>function(n,o){const a=o.m.stunT;const r=g(n,o);if(o.m.stunT!==a)tc('t_anvil');return r});
   w('tgWave',g=>function(){if(tgBast)tc('t_leg');g()});
   w('tgGhost',g=>function(){const a=tgGhostT;g();if(tgGhostT!==a)tc('s_leg')});
   w('tgSave',g=>function(h){const r=g(h);if(r)tc('v_leg');return r});
   w('tgMaster',g=>function(t,now){const a=tgEmp;g(t,now);if(tgEmp&&!a)tc('o_leg')});
   w('linkK',g=>function(now){const r=g(now);if(r>1)tc(has('o_link')?'o_link':'o_link_BAD');return r});
   w('tgFirstK',g=>function(now){const r=g(now);if(r<1)tc('o_first');return r});
   w('ashTouch',g=>function(o,now){const a=o&&o.m&&o.m.ashT;g(o,now);if(o&&o.m&&o.m.ashT!==a)tc('f_leg')});
   w('tkBegin',g=>function(t,now,nc){tc('tk:'+t.id);return g(t,now,nc)});
   w('cfMiss',g=>function(m){const r=g(m);if(r)tc('s_seal_miss');return r});
   w('knockMon',g=>function(n,o,q,sf,fr){const r=g(n,o,q,sf,fr);tc(r?'knock_moved':knWall?'knock_wall':'knock_none');return r})}
 if(!window.__riW){window.__riW=1;const _ri=rollItem;rollItem=function(...a){const it=_ri.apply(this,a);it._src=(new Error().stack||'').split('\n').slice(2,4).map(l=>(l.match(/at (\S+)/)||[])[1]).join('<');return it}} // замер дропа: откуда вещь
 const takeGear=it=>{const bg=S.bag;st.rr=st.rr||[0,0,0,0];st.rr[it.r||0]++;st.src=st.src||{};(st.src[it._src||'?']=st.src[it._src||'?']||[0,0,0,0])[it.r||0]++; /* счёт найденных вещей по цвету (замер дропа) */if(bg.items.length<bagCap()){bg.items.push(it);return}
   let lo=0;bg.items.forEach((x,i)=>{if(itemVal(x)<itemVal(bg.items[lo]))lo=i});if(itemVal(it)>itemVal(bg.items[lo])){bg.items[lo]=it;st.bagDrop++}else st.bagDrop++};
 // зачистка рубежа: ближайший объект за объектом. 'dead' | 'ok'
 const clear=()=>{const s=S,h=HR();
   for(let guard=0;guard<200;guard++){
     while(st.hz>0){st.hz--;if(!horror())return'dead'}
     const d=bfs(s.t,s.py*W+s.px);let best=-1,bd=1e9;
     for(let i=0;i<W*H;i++){const o=s.obj[i];if(!o||d[i]<0||d[i]>=bd)continue;const lite=o.k==='oil'&&s.torch<=75||o.k==='brazier'&&!o.used&&s.torch<=65;if(d[i]>RAD&&!lite)continue;if(o.k==='brazier'&&!lite)continue;
       if(o.k==='mon'){if(o.m.boss&&POL!=='boss')continue;const q=danger(o.m,true).q0;if(POL!=='bench'&&q<(/push/.test(POL)?.75:1.1))continue}
       else if(o.k!=='brazier'&&!['gold','food','potion','oil','chest','lchest','loot','trap'].includes(o.k))continue;
       if(o.k==='trap'&&(o.found||Math.random()>.012))continue;
       if((o.k==='potion'||o.k==='loot'&&o.L&&o.L.t==='potion')&&(h.potions||0)>=potMax())continue; // предел зелий: лишнее не берётся // на ловушку бот наступает случайно (~40% ловушек за рубеж)
       best=i;bd=d[i]}
     if(best<0)return'ok';
     if(s.torch<TL&&!(s.obj[best].k==='loot'&&bd<=2)&&!['oil','brazier'].includes(s.obj[best].k))return'ok';
     const o=s.obj[best];walk(best);
     if(o.k==='mon'){if(!fightAt(best))return'dead';continue}
     // ловушки в реальном времени (17g-traps): заметил — остановился и снял с механизма золото/материалы; не заметил — капкан и дротики бьют всегда
     // (дротики: второй залп — 30%), камнепад: первая волна попадает в половине случаев, следующие (3–4 всего) — в четверти
     if(o.k==='trap'){o.found=1;if(Math.random()<trapNotice()){st.trapAv++;trapReward(o.kind);continue}
       s.obj[best]=null;const T0=TRAPS[o.kind],dk=k=>Math.max(1,Math.round(A.maxHp()*k*(1-red(A.armorPts())*.5)));let dd=0;
       if(o.kind==='rocks'){const N=s.floor>5?4:3;for(let w=0;w<N;w++)if(Math.random()<(w?.25:.5))dd+=dk(T0.dmg)}else{dd=dk(T0.dmg);if(o.kind==='darts'&&Math.random()<.3)dd+=dk(.06)}
       st.trapD=(st.trapD||0)+dd/A.maxHp();h.hp=Math.max(1,h.hp-dd);if(dd)st.trapHit++;else st.trapDodge++;continue}
     if(o.k==='lchest'){if(s.picks>0&&Math.random()<.8){if(Math.random()<.4){s.picks--;st.pickUsed++}lockLoot(best,o.tier,false)}
       else{const r=forceRoll(o.tier);st.frc=(st.frc||0)+1;if(r.out!=='fail'){if(r.out==='open')st.frcOk=(st.frcOk||0)+1;lockLoot(best,o.tier,r.out==='broke')}else s.obj[best]=null}continue}
     if(o.k==='loot'){s.obj[best]=null;if(o.L.t==='gear')takeGear(o.L.it);else grantLoot(o.L);continue}
     if(o.k==='brazier'){brazAsh(best);s.torch=Math.min(100,s.torch+35);continue} // как в игре: прогоревшая жаровня — зола, проходима
     if(o.k==='food')st.foodF++;
     take(best,o)}
   return'ok'};
 const raids=[];
 // сверка с настоящей игрой: POL=val — 20 боёв на 3-м рубеже против скелета, герой с начальным оружием WPN
 if(POL==='val'){const o=O(),h=HR();o.stash.forEach(it=>{});const WV=['sword','axe','mace','bow','staff','dagger'].indexOf(WPN);const it=o.stash.find(x=>x.type==='w'&&x.v===WV)||makeItem('w',0,0,WV);o.stash.splice(o.stash.indexOf(it),1);wear(it,x=>o.stash.push(x));
   startRaid(1);S.dun='crypt';enterFloor(3);T=0;st={fights:0,pot:0};h.potions=0;
   for(let i=0;i<20;i++){for(let q=0;q<W*H;q++)if(S.obj[q]&&S.obj[q].k==='mon')S.obj[q]=null;const n=S.py*W+S.px+1;S.obj[n]={k:'mon',m:mkMon(A.MON().find(x=>x.id==='skel'),3)};Object.assign(h,{lvl:1,xp:0,pts:0,str:5,agi:5,vit:5,int:5,mx:{}});h.hp=A.maxHp();fightW(n)}
   return {FL,raids:[],blog:[],perks:[],stats:[],gear:[]}}
 // В2 (шаг 7): POL=bench — равные условия. Один и тот же герой (уровень, владение, вещи той же силы и редкости, улучшения, таланты новичка, полные расходники)
 // зачищает один и тот же рубеж (зерно: те же карты и враги) RAIDS раз; после каждой попытки герой и вещи восстанавливаются (без развития, без надлома).
 // BENCH='уровень,владение,сила вещей,редкость,улучшения', BFL='рубеж,рубеж,…'. BBOSS=1 — только Страж (рубежи, кратные 5). Меч, топор, булава — со щитом; кинжалы — парой; лук и посох — двуручные. BDSH=1 — кинжал со щитом (вместо второго кинжала).
 if(POL==='bench'){const[BL,BM,BP,BRr,BU]=String(process_env_BENCH||'10,10,4,0,0').split(',').map(Number),FLs=String(process_env_BFL||'10').split(',').map(Number),o=O(),h=HR();
   const WV=['sword','axe','mace','bow','staff','dagger'].indexOf(WPN),tt=Math.min(6,BP),up=it=>{if(BU){it.up=Math.min(BU,upCap(it));applyUp(it)}return it},put=()=>{};
   rs(0,1);const arm=['h','a','b'].map(t=>up(makeItem(t,tt,BRr,0,BP))),shd=up(makeItem('s',tt,BRr,0,BP));
   /* BMAT — материал шлема, доспеха, обуви (например ccc, lpl), BSK — вид щита (b/r/t): пересчёт брони по множителям игры */
   {const BM2=String(process_env_BMAT||''),BS2=String(process_env_BSK||''),re=(o,k,x)=>{if(o&&o[k])o[k]=Math.max(1,Math.round(o[k]*x))};
    arm.forEach((it,i)=>{const m=BM2[i];if(m&&ARMK[m]&&it.mt!==m){const x=ARMK[m]/ARMK[it.mt||'p'];re(it,'arm',x);re(it.b0,'arm',x);it.mt=m}});
    if(BS2&&SHK[BS2]&&shd.sk!==BS2){const x=SHK[BS2]/SHK[shd.sk||'r'];for(const o of [shd,shd.b0]){re(o,'arm',x);re(o,'blk',x)}shd.sk=BS2}}
   rs(0,2);const mkW=()=>WPN==='bow'?makeBow(tt,BRr,BP):WPN==='staff'?makeStaff(tt,BRr,BP):WPN==='dagger'?makeDagger(tt,BRr,BP):makeItem('w',tt,BRr,WV,BP);
   const BTH=/1/.test(process_env_BTH||''),w1=up(BTH?twoHand(mkW()):mkW()),BDSH=/1/.test(process_env_BDSH||''),w2=WPN==='dagger'&&!BDSH?up(mkW()):null;for(const k of ['weapon','shield','helmet','armor','boots'])h[k]=null;
   /* TRT=per|otv|mya|zar|tya|kol — черта на оружии стенда; без TRT — без черты (и у эпического) */[w1,w2,shd,...arm].forEach(it=>{if(it){delete it.tr;delete it.trI}});if(process_env_TRT&&typeof TRAITS!=='undefined'&&TRAITS[process_env_TRT]){const tk0=TRAITS[process_env_TRT][0],ti=tk0==='shield'?shd:tk0==='armor'?arm.find(Boolean):w1; /* щит и броня — черта на своей вещи (4г-3) */if(ti){ti.tr=process_env_TRT;ti.trI=1}o.trTip={};Object.keys(TRAITS).forEach(k=>o.trTip[k]=1)}
   /* TMW=ash|moon|blood|stone — закалка на оружии стенда; TMA=ash|blood — на первой вещи брони (4д) */if(typeof setTemper==='function'){[w1,w2,shd,...arm].forEach(it=>{if(it&&it.tm)setTemper(it,null)});if(process_env_TMW&&w1)setTemper(w1,process_env_TMW);if(process_env_TMA){const ai=arm.find(Boolean);if(ai)setTemper(ai,process_env_TMA)}o.tmTip={ash:1,moon:1,blood:1,stone:1,ashA:1,bloodA:1}}
   /* INSW=материал:когда (basalt:0, amber:0, amber:1…) — вставка на оружии стенда; INSS=tear:1 — на щите (4е) */if(typeof setInsert==='function'){[w1,w2,shd,...arm].forEach(it=>{if(it)setInsert(it,null)});const put=(it,v)=>{if(it&&v){const[a,c]=v.split(':');setInsert(it,a,+c||0)}};put(w1,process_env_INSW);put(shd,process_env_INSS);o.insTip={};Object.keys(INSERTS).forEach(k=>INSERTS[k].forEach(c=>o.insTip[k+c[0]]=1))}
   wear(w1,put);arm.forEach(it=>wear(it,put));if(w2)wear(w2,put,'shield');else if((['sword','axe','mace'].includes(WPN)||BDSH)&&!BTH&&!/1/.test(process_env_BNOSH||''))wear(shd,put); // BDSH=1 — кинжал со щитом вместо второго кинжала; BNOSH=1 — одноручное без щита
   for(let l=h.lvl;l<BL;l++){h.lvl++;stUp(h);if(PERK_LV.includes(h.lvl))h.perkPts=(h.perkPts||0)+1}h.xp=0;
   h.mx=h.mx||{};const K=wKind();h.mx[K]=mxTot(BM);if(hasShield())h.mx.shield=mxTot(BM);RI=1;spendPerks();
   if(process_env_TVS){h.tv=h.tv||{};for(const x of String(process_env_TVS).split(',')){const[id,v]=x.split(':');h.tv[id]=+v}} // превращения и в стенде
   const SNAP=JSON.stringify(h),HOME=JSON.stringify(o),out=[];let ri=1;
   for(const F of FLs)for(let r=0;r<RAIDS;r++){RI=++ri;
     const h=HR(),nh=JSON.parse(SNAP);for(const k of Object.keys(h))delete h[k];Object.assign(h,nh);const no=JSON.parse(HOME);for(const k of Object.keys(o))delete o[k];Object.assign(o,no);
     o.food=5;o.potions=9;o.arrows=QUIVER;o.picks=0;o.oil=0;
     st={boss:0,start:1,i:F,f:F,steps:0,dark:0,hz:0,hr:0,pot:0,fights:0,foodF:0,eat:0,trapAv:0,trapDodge:0,trapHit:0,bagDrop:0,pickUsed:0,buy:0,sold:0,ordG:0,salv:0,run:r};
     rs(r,F);startRaid(F);S.dun='crypt';T=0;HR()._cd={};lastPot=-99;st.potIn=h.potions;st.arw0=S.arrows;st.hero={lvl:HR().lvl,w:HR().weapon&&HR().weapon.atk,hp:maxHp(),hp0:HR().hp,arm:armorPts(),pw:power(),ml:mLvl(wKind()),perks:(HR().perks||[]).join()};rs(r,F+1);enterFloor(F);h.hp=maxHp();S.torch=100;
     const fl0=FL.length,BB=/1/.test(process_env_BBOSS||''),BC=+(process_env_BCROWD||0);st.hpMax=maxHp();
     // BCROWD=k — толпа: k врагов этого рубежа (кроме Стража) ставятся в 2–4 клетках от героя, на виду; бой с ближайшим — остальные сбегаются, как в игре
     if(BC){let P=S.py*W+S.px;const mons=[];for(let q=0;q<W*H;q++){const z=S.obj[q];if(z&&z.k==='mon'){if(!z.m.boss)mons.push(z);S.obj[q]=null}}
       /* BGRP — состав толпы: slow (големы и рыцари), fast (Тени), even (упыри), mix (смесь); BGEO — место боя: room1 (комната, враги с одной стороны), room4 (окружение), corr (коридор), dead (тупик). Разбор толпы 2026-12-20 */
       const GRP={golem:['golem'],knight:['dknight'],ghoul:['ghoul'],slow:['golem','dknight'],fast:['shade'],even:['ghoul'],mix:['ghoul','shade','dknight','golem','ghoul']}[process_env_BGRP||''];
       if(!st.armI){st.armI={pw:power(),pen:ARM_PEN};for(const id of ['golem','dknight','ghoul','shade']){const mm=mkMon(MON.find(x=>x.id===id),S.floor);st.armI[id]={hp:mm.max,def:mm.def,cut:+redM(mm.def*4).toFixed(3),hit:[mm.min,mm.mx],cd:+monCd(mm).toFixed(2),stand:STAND[id]||0}}}
       if(GRP){mons.length=0;for(let i=0;i<BC;i++){const mm=mkMon(MON.find(x=>x.id===GRP[i%GRP.length]),S.floor);mons.push({k:'mon',m:mm})}}
       const GEO=process_env_BGEO||'',fr=q=>{const x=q%W,y=(q/W)|0;return x>=1&&y>=1&&x<W-1&&y<H-1&&!S.t[q]&&!(x===S.ex&&y===S.ey)&&!(x===S.ox&&y===S.oy)};
       let th0=null,first=null;
       if(GEO){const ok=[];for(let q=0;q<W*H;q++){if(!fr(q))continue;const f=(i,j)=>fr(q+j*W+i);
           if(GEO==='room1'||GEO==='room4'){let n=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if((i||j)&&f(i,j))n++;if(n>=21&&f(1,0)&&f(-1,0)&&f(0,1)&&f(0,-1)&&f(1,1)&&f(-1,-1)&&f(1,-1)&&f(-1,1))ok.push(q)}
           else if(GEO==='corr'){const hz=f(1,0)&&f(-1,0)&&f(2,0)&&f(-2,0)&&!f(0,1)&&!f(0,-1)&&!f(1,1)&&!f(1,-1)&&!f(-1,1)&&!f(-1,-1),vt=f(0,1)&&f(0,-1)&&f(0,2)&&f(0,-2)&&!f(1,0)&&!f(-1,0)&&!f(1,1)&&!f(1,-1)&&!f(-1,1)&&!f(-1,-1);if(hz||vt)ok.push(q)}
           else if(GEO==='dead'){const nb=[[1,0],[-1,0],[0,1],[0,-1]].filter(([i,j])=>f(i,j));let n8=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if((i||j)&&f(i,j))n8++;if(nb.length===1&&n8<=3)ok.push(q)}
           else if(GEO==='corner'){const nb=[[1,0],[-1,0],[0,1],[0,-1]].filter(([i,j])=>f(i,j));let n8=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if((i||j)&&f(i,j))n8++;if(nb.length===2&&nb[0][0]!==-nb[1][0]&&n8===3&&f(nb[0][0]+nb[1][0],nb[0][1]+nb[1][1])&&f(2*(nb[0][0]+nb[1][0]),2*(nb[0][1]+nb[1][1])))ok.push(q)} /* угол комнаты: тупиков в подземелье нет (рубеж 30, 6 карт — 0) */}
         st.geoOk=ok.length?1:0;if(ok.length){P=ok[Math.floor(Math.random()*ok.length)];S.px=P%W;S.py=(P/W)|0;if(typeof reveal==='function')reveal(S.px,S.py)}}
       const cells=[];
       if(GEO&&st.geoOk){const D=new Int16Array(W*H).fill(-1),F0=new Int32Array(W*H).fill(-1),Q=[P];D[P]=0;for(let qi=0;qi<Q.length;qi++){const c=Q[qi];if(D[c]>=6)continue;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=c+j*W+i;if(!fr(u)||D[u]>=0)continue;D[u]=D[c]+1;F0[u]=c===P?u:F0[c];Q.push(u)}}
         const ang=q=>Math.atan2(((q/W)|0)-S.py,q%W-S.px),dA=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
         const cand=[];for(let q=0;q<W*H;q++)if(D[q]>=2&&D[q]<=(GEO==='room4'?4:6)&&!S.obj[q])cand.push(q);
         if(GEO==='room4'){const c2=cand.filter(q=>los(S.px,S.py,q%W,(q/W)|0)).sort((a,b)=>ang(a)-ang(b));for(let i=0;i<BC&&c2.length;i++)cells.push(c2[Math.floor(i*c2.length/BC)])}
         else{const ends=[...new Set(cand.map(q=>F0[q]))];const e0=ends[Math.floor(Math.random()*ends.length)];th0=ang(e0);let c2=cand.filter(q=>F0[q]===e0&&(GEO!=='room1'||dA(ang(q),th0)<=Math.PI*.42)||GEO==='corner');
           c2.sort((a,b)=>D[a]-D[b]);for(const q of c2)if(cells.length<BC)cells.push(q)}}
       else{for(let q=0;q<W*H;q++){const x=q%W,y=(q/W)|0,d=Math.max(Math.abs(x-S.px),Math.abs(y-S.py));if(d>=2&&d<=4&&!S.t[q]&&!S.obj[q]&&q!==P&&los(S.px,S.py,x,y))cells.push(q)}
       for(let i=cells.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]]}}
       let put=0;for(let i=0;i<mons.length&&put<BC&&put<cells.length;i++){const z=mons[i];z.m.coward=false;S.obj[cells[put++]]=z}st.crowdN=put;
       let near=-1,nd=1e9;for(let q=0;q<W*H;q++){const z=S.obj[q];if(z&&z.k==='mon'){const d=Math.hypot(q%W-S.px,((q/W)|0)-S.py);if(d<nd){nd=d;near=q}}}
       let dead=false;window.__bAll=1;const GW=q=>{if(!(GEO&&st.geoOk))walk(q)}; /* место боя задано (BGEO) — герой не идёт навстречу, враги подходят сами */if(near>=0){GW(near);if(!fightAt(near))dead=true}window.__bAll=0;
       for(let g=0;g<10&&!dead;g++){const q=S.obj.findIndex(z=>z&&z.k==='mon');if(q<0)break;GW(q);if(!fightAt(q))dead=true}
       if(st.hl){if(dead){const e=st.hl[st.hl.length-1][0];st.sud=st.hl.filter(x=>x[0]>=e-3).reduce((a,x)=>a+x[1],0)>=.5*st.hpMax?1:0}delete st.hl}
       st.torchU=100-S.torch;st.arwU=(st.arw0||0)-(S.arrows||0);st.arwE=S.arrows||0;st.chgE=HR().chg;st.dead=dead?1:0;st.T=T;st.potU=st.potIn-(HR().potions||0);st.hpEnd=dead?0:HR().hp/maxHp();st.fl=FL.length-fl0;out.push(st);continue}
     if(/1/.test(process_env_BMIM||'')){for(let q=0;q<W*H;q++){const z=S.obj[q];if(z&&z.k==='mon')S.obj[q]=null} /* BMIM=1 — бой с мимиком: он в 2 клетках, герой подходит */
       let mq=-1;for(let q=0;q<W*H&&mq<0;q++){const x=q%W,y=(q/W)|0;if(Math.max(Math.abs(x-S.px),Math.abs(y-S.py))===2&&!S.t[q]&&!S.obj[q]&&los(S.px,S.py,x,y))mq=q}
       let dead=false;if(mq>=0){const mm=mkMon(MON.find(x=>x.id==='mimic'),S.floor);mm.spotted=1;mm.coward=false;S.obj[mq]={k:'mon',m:mm};walk(mq);if(!fightAt(mq))dead=true}
       st.dead=dead?1:0;st.T=T;st.potU=st.potIn-(HR().potions||0);st.fl=FL.length-fl0;out.push(st);continue}
     if(process_env_BRES){/* BRES=s|m|e — спасательная вылазка на стенде (разбор гибели, вариант В, 2026-12-21): всё надетое с надломом, одной случайной вещи нет
        (оружие — простое того же вида от Ордена); вещь на 35–60% пути по рубежу: s — лежит, m — Мародёр (обычный враг рубежа), e — Мародёр-элита; по пути дерутся только враги рядом с дорогой; дошёл и взял — Орден вытягивает */
       const sc=String(process_env_BRES),H0=HR(),s=S;SLOTS.forEach(([k])=>{if(H0[k])H0[k].crk=1});const ks=SLOTS.filter(([k])=>H0[k]).map(([k])=>k),k1=ks[Math.floor(Math.random()*ks.length)];st.lostK=k1;
       if(H0[k1].type==='w'){const WV=['sword','axe','mace','bow','staff','dagger'].indexOf(WPN),w=WPN==='bow'?makeBow(0,0,0):WPN==='staff'?makeStaff(0,0,0):WPN==='dagger'?makeDagger(0,0,0):makeItem('w',0,0,WV<0?0:WV);if(WPN!=='dagger')w.atk=3;H0[k1]=w}else H0[k1]=null;
       H0.hp=maxHp();st.hpMax=maxHp();st.armR=armorPts();
       const D=bfs(s.t,s.py*W+s.px);let mx=0;for(let i=0;i<W*H;i++)if(D[i]>mx)mx=D[i];const C=[];for(let i=0;i<W*H;i++)if(D[i]>=mx*.35&&D[i]<=mx*.6&&!s.obj[i])C.push(i);
       let dead=false;if(C.length){const c=C[Math.floor(Math.random()*C.length)];
         if(sc!=='s'){const ids=[...new Set(s.obj.filter(z=>z&&z.k==='mon'&&!z.m.boss&&!z.m.legend&&!['mimic','horror'].includes(z.m.id)).map(z=>z.m.id))],L0=MON.filter(b=>ids.includes(b.id)),L=L0.length?L0:MON.filter(b=>!b.boss&&(b.from||1)<=s.floor&&!['mimic','horror'].includes(b.id)),mm=mkMon(L[Math.floor(Math.random()*L.length)],s.floor);if(sc==='e'){const a=AFX[Math.floor(Math.random()*AFX.length)];a[2](mm);mm.elite=a[0]}mm.coward=false;mm.spotted=1;s.obj[c]={k:'mon',m:mm};st.marId=mm.id}
         const path=[c];let q=c;while(D[q]>0){const x=q%W,y=(q/W)|0;let nx=-1;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const X=x+i,Y=y+j,u=Y*W+X;if(X<0||Y<0||X>=W||Y>=H)continue;if(D[u]===D[q]-1){nx=u;break}}if(nx<0)break;path.unshift(nx);q=nx}
         if(sc!=='s')path.pop();st.resLen=path.length;
         for(let i=1;i<path.length&&!dead;i++){const u=path[i];s.px=u%W;s.py=(u/W)|0;torch(1);regen(.6);T+=.6;reveal(s.px,s.py);
           for(let j=0;j<W*H&&!dead;j++){const z=s.obj[j];if(!z||z.k!=='mon'||z.m.boss||j===c)continue;if(Math.max(Math.abs(j%W-s.px),Math.abs(((j/W)|0)-s.py))<=1){st.amb=(st.amb||0)+1;if(!fightAt(j))dead=true}}}
         if(!dead&&sc!=='s'&&s.obj[c]&&s.obj[c].k==='mon'&&!fightAt(c))dead=true}
       st.dead=dead?1:0;st.T=T;st.potU=st.potIn-(HR().potions||0);st.hpEnd=dead?0:HR().hp/maxHp();out.push(st);continue}
     let dead=BB?false:clear()==='dead'; // BBOSS=1 — только бой со Стражем (герой с полным здоровьем идёт прямо к нему); иначе — зачистка рубежа без Стража
     if(BB&&S.sealed){const bi=S.obj.findIndex(x=>x&&x.k==='mon'&&x.m.boss);if(bi>=0){walk(bi);
       const BA=+(process_env_BADD||0); /* проба «Пещера»: BADD=k обычных врагов этого рубежа ставятся в 3–7 клетках (внутри арены) и подходят по ходу боя */
       if(BA){const ar=S.obj[bi].m.ar,inA=q=>!ar||(q%W>=ar.x&&q%W<ar.x+ar.w&&((q/W)|0)>=ar.y&&((q/W)|0)<ar.y+ar.h),mons=[];for(let q=0;q<W*H;q++){const z=S.obj[q];if(z&&z.k==='mon'&&!z.m.boss){mons.push(z);S.obj[q]=null}}
         const cells=[];for(let q=0;q<W*H;q++){const d=Math.max(Math.abs(q%W-S.px),Math.abs(((q/W)|0)-S.py));if(d>=3&&d<=7&&!S.t[q]&&!S.obj[q]&&inA(q))cells.push(q)}
         for(let i=cells.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]]}
         const BK=+(process_env_BADDK||1);let put=0;for(let i=0;i<mons.length&&put<BA&&put<cells.length;i++){const mm=mons[i].m;mm.coward=false;if(BK!==1){mm.hp=mm.max=Math.max(1,Math.round(mm.max*BK));mm.min=Math.max(1,Math.round(mm.min*BK));mm.mx=Math.max(1,Math.round(mm.mx*BK))}S.obj[cells[put++]]=mons[i]}st.addN=(st.addN||0)+put;window.__bAll=1}
       st.boss++;if(!fightAt(bi))dead=true;window.__bAll=0}}
     /* «внезапная» гибель: за 3 с до гибели потеряно не меньше половины здоровья (блок «Броня и щиты», 2026-12-20) */if(st.hl){if(dead){const e=st.hl[st.hl.length-1][0];st.sud=st.hl.filter(x=>x[0]>=e-3).reduce((a,x)=>a+x[1],0)>=.5*st.hpMax?1:0}delete st.hl}
     st.dead=dead?1:0;st.T=T;st.torchU=100-S.torch;st.arwU=(st.arw0||0)-(S.arrows||0);st.potU=st.potIn-(HR().potions||0);st.fl=FL.length-fl0;out.push(st)}
   return {FL,raids:out,blog:[],perks:[H_().perks||[]],stats:[],gear:SLOTS.map(([k])=>H_()[k]?H_()[k].t+':'+(H_()[k].r||0)+':'+(H_()[k].up||0):'-'),bench:{BL,BM,BP,BRr,BU,FLs},tc:Object.assign({},window.__tc||{})}}
 // ===================== «ЖИВОЙ НОВИЧОК» (NOV=careful|normal|curious, владелец 2026-12-20) =====================
 // Решения и профиль — в tools/bot/brain.js и profiles.js (грузятся в страницу отдельно, до состояния игры не дотягиваются).
 // Здесь — то, что нужно только стенду: зрение (часть 3), руки (часть 4) и счётчик (часть 5).
 // Отличия от прежнего бота: видит только разведанное, ходит по разведанному и открывает карту по пути; враг рядом с путём нападает сам;
 // ловушка на пути срабатывает, если не заметил; бесплатного оружия после потери нет; лагерь — по желаниям профиля, с ошибками.
 const novRun=()=>{const P=NB.profile,raids=[];let streak=0;
  // ---- зрение: только то, что видно игроку ----
  const lab=m=>{const z=danger(m);return z.q0>=TRIV?0:z.q>=3?1:z.q>=DQ_HARD?2:z.q>=DQ_DEAD?3:4};
  const eye=()=>{const s=S,h=HR(),mh=A.maxHp(),P0=s.py*W+s.px,g=new Array(W*H);
    for(let i=0;i<W*H;i++){const o=s.obj[i];g[i]=s.t[i]||!s.seen[i]||o&&o.k==='trap'&&o.found?1:0}g[P0]=0;
    const d=bfs(g,P0),things=[],frontier=[],K=['gold','food','potion','oil','chest','lchest','loot','brazier','mon'];
    for(let i=0;i<W*H;i++){if(d[i]<0)continue;const o=s.obj[i];
      if(o&&K.includes(o.k)&&!(o.k==='brazier'&&o.used)&&(o.k!=='mon'||s.seen[i]===2))things.push({n:i,d:d[i],k:o.k,label:o.k==='mon'?lab(o.m):0,boss:o.k==='mon'&&!!o.m.boss});
      const x=i%W,y=(i/W)|0;if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const X=x+a,Y=y+b;return X>=0&&Y>=0&&X<W&&Y<H&&!s.seen[Y*W+X]})){
        let unk=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<W&&Y<H&&!s.seen[Y*W+X])unk++}frontier.push({n:i,d:d[i],unk})}} // unk — сколько тьмы рядом: игрок идёт туда, где темно и много неизвестного
    // Страж за кругом: метку видно, если он на виду (дойти до него можно и через туман — руки разберутся)
    if(s.sealed){const bi=s.obj.findIndex(x=>x&&x.k==='mon'&&x.m.boss);if(bi>=0&&s.seen[bi]&&!things.some(t=>t.n===bi))things.push({n:bi,d:99,k:'mon',label:lab(s.obj[bi].m),boss:true})}
    const at=(X,Y)=>{const n=Y*W+X;return X>=0&&s.seen[n]&&d[n]>=0?{n,d:d[n]}:null};
    const exAt=()=>{if(s.ox<0)return null;const n=s.oy*W+s.ox,far=Math.hypot(s.ox-s.px,s.oy-s.py);if(s.seen[n]&&d[n]>=0)return {n,d:d[n],far};return NLo('glow')?{n,d:null,far}:null}; // отблеск: где выход — видно, дорогу — нет
    return {g,dist:d,v:{f:s.floor,best:O().best||0,hpF:h.hp/mh,potions:h.potions||0,potMax:potMax(),torch:s.torch,bagFree:bagFree(),sealed:!!s.sealed,
      stairs:at(s.ex,s.ey),exit:exAt(),nextNoExit:!s.sealed&&s.nxF===s.floor+1&&s.nxOut===0,risk:NLo('coach')&&typeof nxRiskW==='function'?(nxRiskW()||{}).c:null,things,frontier}}};
  // ---- руки: только действия игрока ----
  const trapStep=(n)=>{const s=S,o=s.obj[n];if(!o||o.k!=='trap'||o.found)return;o.found=1;
    if(Math.random()<trapNotice()){st.trapAv++;trapReward(o.kind);return}
    s.obj[n]=null;const T0=TRAPS[o.kind],dk=k=>Math.max(1,Math.round(A.maxHp()*k*(1-red(A.armorPts())*.5)));let dd=0;
    if(o.kind==='rocks'){const N=s.floor>5?4:3;for(let w=0;w<N;w++)if(Math.random()<(w?.25:.5))dd+=dk(T0.dmg)}else{dd=dk(T0.dmg);if(o.kind==='darts'&&Math.random()<.3)dd+=dk(.06)}
    st.trapD=(st.trapD||0)+dd/A.maxHp();HR().hp=Math.max(1,HR().hp-dd);if(dd)st.trapHit++;else st.trapDodge++};
  const fight=n=>{const o=S.obj[n];st._boss=!!(o&&o.m&&o.m.boss);st._tf=S.torch;st._pf=HR().potions||0;st._pot0=st.pot;const r=fightAt(n);if(r)st._boss=false;return r};
  // шагать по пути к цели (по разведанному), открывая карту; враг рядом с путём нападает; false — герой пал
  const go=(to,E,adj)=>{const s=S,d=E.dist;if(d[to]<0)return true;
    const path=[to];let c=to;while(d[c]>0){const x=c%W,y=(c/W)|0;let nx=-1;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const X=x+a,Y=y+b,q=Y*W+X;if(X<0||Y<0||X>=W||Y>=H)continue;if(d[q]===d[c]-1){nx=q;break}}if(nx<0)break;path.unshift(nx);c=nx}
    if(adj)path.pop();
    for(let i=1;i<path.length;i++){const q=path[i];s.px=q%W;s.py=(q/W)|0;st.steps++;if(s._visF!==s.floor){s._visF=s.floor;s._vis=new Set()}const vs=s._vis;const old=vs.has(q);if(old)st.stOld=(st.stOld||0)+1;else{vs.add(q);st.stNew=(st.stNew||0)+1}if(st._up)st.upSt=(st.upSt||0)+1;{const sk=typeof torchKnown==='function'?torchKnown(q):0;torch(1,sk)}regen(.6);T+=.6;reveal(s.px,s.py);trapStep(q);
      for(let j=0;j<W*H;j++){const o=s.obj[j];if(!o||o.k!=='mon'||o.m.boss||o.m.coward||j===to||s.seen[j]!==2)continue;
        if(Math.max(Math.abs(j%W-s.px),Math.abs(((j/W)|0)-s.py))<=1){st.amb=(st.amb||0)+1;if(!fight(j))return false}}
      while(st.hz>0){st.hz--;if(!horror())return false}}
    return true};
  // взять или сразиться — как прежний бот (та же игра)
  const use=n=>{const s=S,o=s.obj[n];if(!o)return true;
    if(o.k==='mon')return fight(n);
    if(o.k==='lchest'){if(s.picks>0&&Math.random()<.8){if(Math.random()<.4){s.picks--;st.pickUsed++}lockLoot(n,o.tier,false)}
      else{const r=forceRoll(o.tier);st.frc=(st.frc||0)+1;if(r.out!=='fail'){if(r.out==='open')st.frcOk=(st.frcOk||0)+1;lockLoot(n,o.tier,r.out==='broke')}else s.obj[n]=null}return true}
    if(o.k==='loot'){s.obj[n]=null;if(o.L.t==='gear')takeGear(o.L.it);else grantLoot(o.L);return true}
    if(o.k==='brazier'){brazAsh(n);s.torch=Math.min(100,s.torch+35);return true}
    if(o.k==='food')st.foodF++;
    take(n,o);return true};
  // дойти до лестницы или выхода; не видел — ищет в тумане; 'dead' | 'ok'
  const reach=key=>{for(let g=0;g<200;g++){const E=eye(),t=E.v[key];if(t&&t.d!=null){if(!go(t.n,E))return 'dead';return 'ok'}
      const tx=t?t.n%W:0,ty=t?(t.n/W)|0:0,sc=b=>b.d+(t?1.2*Math.hypot(b.n%W-tx,((b.n/W)|0)-ty):0); // виден отблеск — ищет дорогу в его сторону
      const f=E.v.frontier.reduce((a,b)=>!a||sc(b)<sc(a)?b:a,null);if(!f)break;if(!go(f.n,E))return 'dead'}
    const s=S,n=key==='stairs'?s.ey*W+s.ex:s.oy*W+s.ox;walk(n);return 'ok'}; // туман кончился, а цели нет (так не бывает) — прежний шаг
  const floor=()=>{NB.floorStart(S.floor);
    for(let g=0;g<400;g++){while(st.hz>0){st.hz--;if(!horror())return 'dead'}
      const E=eye(),a=NB.pick(E.v);if(a.up)return 'up';if(a.done)return 'done';
      const n=a.go!==undefined?a.go:a.explore,mon=S.obj[n]&&S.obj[n].k==='mon';
      if(!go(n,E,mon))return 'dead';if(a.go!==undefined&&!use(n))return 'dead'}
    return 'done'};
  const pr=k=>shopP(SHOP.find(x=>x[0]===k)[3],k),fullKit=()=>pr('food')+pr('potion')*potMax()+pr('oil');
  /* MRD — возврат вещей после гибели (Мародёр, 2026-12-21): r — 60% вещи лежат / 40% Мародёр (элита рубежа, вид вещей без их силы); s — всегда лежат (охрана Ордена); m — всегда Мародёр.
     Одна попытка — следующая вылазка; погиб по дороге или не дошёл — пропало. Вернулось — с трещиной. */
  const MRD=String(process_env_MRD||''),DV=String(process_env_DV||'');let REC=null,gSnap=[],bdR=null;
  /* ILT=1 — жизнь вещей (блок «Ценность вещей», 2026-12-21): откуда пришла (s), рубеж находки (f), редкость (r), когда принесена домой (a, вылазок прошло), надета (w0) и заменена (w1), продана/пропала (x).
     Источник — по тому, что в игре вызвало rollItem: сундук, запертый сундук, враг, элита, Страж, легенда, мимик, награда за прорыв. Игру не меняет. */
  const ILT=/1/.test(process_env_ILT||''),LT={};let SRC=null,cumT=0;
  if(ILT){const _ri=rollItem,_w=win,_ll=lockLoot,_tk=take,_br=brReward,tag=(k,f)=>function(){const s0=SRC;SRC=typeof k==='function'?k():k;try{return f.apply(this,arguments)}finally{SRC=s0}};
    rollItem=function(){const it=_ri.apply(this,arguments);if(it&&it.id&&!LT[it.id])LT[it.id]={s:inRaid()?SRC||'other':'camp',f:S.floor||0,r:it.r||0,t:it.type,wv:it.type==='w'?WK[it.v||0]+(it.th?'2':''):'',g:RI,pw:it.atk||it.arm||it.blk||0};return it};
    win=tag(()=>{const m=F&&F.m;return !m?'mon':m.boss?'boss':m.legend?'leg':m.id==='mimic'?'mimic':m.elite?'elite':'mon'},_w);lockLoot=tag('lock',_ll);take=tag('chest',_tk);brReward=tag('br',_br)}
  const ltScan=tm=>{if(!ILT)return;const h=HR(),o=O(),worn={};SLOTS.forEach(([k])=>{if(h[k])worn[h[k].id]=k});const own=new Set(o.stash.map(x=>x.id).concat(Object.keys(worn))),pend=new Set(REC?REC.items.map(x=>x.id):[]);
    for(const id in LT){const e=LT[id];if(e.a===undefined||e.x)continue;
      if(worn[id]&&e.w0===undefined){e.w0=tm;e.sl=worn[id];e.b0=o.best||0}
      else if(!worn[id]&&e.w0!==undefined&&e.w1===undefined&&own.has(id)){e.w1=tm;e.b1=o.best||0;const n=h[e.sl];if(n){const q=LT[n.id];e.by=q?q.r:'kit';e.byF=q?q.f:0}}
      if(!own.has(id)&&!pend.has(id)){e.x=e.w0!==undefined&&e.w1===undefined?'lost':'gone';e.xr=tm}}};
  /* DV — варианты гибели (разбор 2026-12-21, заплатка только в боте): A0 — как сейчас; A — всё надетое лежит на рубеже, спасательная вылазка; B — всё остаётся с надломом;
     V — одна случайная надетая вещь лежит на рубеже, остальное с надломом. В A/B/V рекорд при гибели не двигает Пелену и старт («закреплённый рубеж»).
     Спасательная вылазка — следующая, сразу на рубеже гибели, вещи недалеко, Мародёр — обычный враг рубежа; взял или нет — Орден вытягивает к костру; погиб в ней — как поражение. */
  const kitW=()=>{const WV=['sword','axe','mace','bow','staff','dagger'].indexOf(WPN),a=WPN==='bow'?makeBow(0,0,0):WPN==='staff'?makeStaff(0,0,0):WPN==='dagger'?makeDagger(0,0,0):makeItem('w',0,0,WV<0?0:WV);if(WPN!=='dagger')a.atk=3;a.nv=1;return a};
  const recover=()=>{const s=S,d=bfs(s.t,s.py*W+s.px);let mx=0;for(let i=0;i<W*H;i++)if(d[i]>mx)mx=d[i];const C=[],lo=DV?.35:.6,hi=DV?.6:1;for(let i=0;i<W*H;i++)if(d[i]>=mx*lo&&d[i]<=mx*hi&&!s.obj[i]&&!(i===s.ey*W+s.ex)&&!(i===s.oy*W+s.ox))C.push(i);if(!C.length)return 'ok';
    const c=C[Math.floor(Math.random()*C.length)],mar=REC.sc==='m';
    if(mar){const L=MON.filter(b=>!b.boss&&(b.from||1)<=s.floor&&!['mimic','horror'].includes(b.id)),mm=mkMon(L[Math.floor(Math.random()*L.length)],s.floor);if(!DV){const a=AFX[Math.floor(Math.random()*AFX.length)];a[2](mm);mm.elite=a[0]}mm.coward=false;mm.spotted=1;s.obj[c]={k:'mon',m:mm};st.recHp=mm.max}
    for(let g=0;g<200;g++){const E=eye();if(E.dist[c]>=0){if(!go(c,E,mar))return 'dead';if(mar&&s.obj[c]&&s.obj[c].k==='mon'&&!fight(c))return 'dead'; /* Мародёр мог пасть раньше — в общей схватке */if(mar&&s.obj[c]&&s.obj[c].k==='mon')return 'ok';REC.got=1;return 'ok'}
      const tx=c%W,ty=(c/W)|0,f=E.v.frontier.reduce((a,b)=>!a||b.d+1.2*Math.hypot(b.n%W-tx,((b.n/W)|0)-ty)<a.d+1.2*Math.hypot(a.n%W-tx,((a.n/W)|0)-ty)?b:a,null);if(!f)break;if(!go(f.n,E))return 'dead'}
    return 'ok'};
  /* RSC — возврат оставленной вещи настоящими правилами игры (шаг 3д, 2026-12-22): после гибели следующая вылазка — за вещью.
     self — сам; guard — охрана, если по карману (медаль или золото сверх полного набора), иначе сам; squad — отряд, если есть медаль и золото, иначе как guard.
     Без RSC вещь просто ждёт (игрок не ходит за ней). Ходьба — руками бота (go/eye/fight), «пусто» — rscTick, взять — rscTake (сам выводит к костру). */
  const RSC=String(process_env_RSC||'');
  const rscRaid=(rec)=>{const o=O(),h=HR(),gg=guardGold(rec.it),sq=squadGold(rec.it),kc=fullKit();
    st.rsc=1;st.rscF=rec.fl;st.rscCrk=SLOTS.map(([k])=>h[k]).filter(x=>x&&x.crk).length;st.rscLvl=h.lvl;st.rscOrdW=rec.ow?1:0;st.rscBd=((o.bd||{})[rec.dun])||0;st.rscBest=o.best||0;st.rscV=itemVal(rec.it);st.rscK=rec.it.type;st.rscR=rec.it.r||0;st.rscGold=o.gold;st.rscMed=o.med||0;st.rscGG=gg;st.rscSQ=sq;
    if(RSC==='squad'&&o.med>0&&o.gold>=sq){const g0=o.gold;if(rscSquad(rec)){st.rscM='squad';st.rscPay=g0-o.gold;st.rscRes='ok';return 'squad'}}
    if((RSC==='guard'||RSC==='squad')&&!rec.g){if(o.gold>=gg+kc&&rscGuard(rec,'gold'))st.rscPay=gg;else if(o.med>0&&rscGuard(rec,'med'))st.rscPayM=1}
    st.rscM=rec.g?'guard':'self';st.rscMar=rec.mar&&!rec.g?1:0;
    st.potIn=0;T=0;h._cd={};lastPot=-99;const f0=o.food;rscGo(rec.id,true);st.food0=f0;st.hungry=f0<1?1:0;st.potIn=h.potions||0;const s=S;st.f=s.floor;st.start=s.floor;
    const tgt=()=>{const R=s.rsc;if(!R)return -1;if(R.mar&&R.mf&&!R.mk){const i=s.obj.findIndex(x=>x&&x.k==='mon'&&x.m.mar);return i}return R.n};
    for(let g=0;g<300&&s.rsc;g++){const c=tgt();if(c<0)break;const E=eye();
      if(E.dist[c]>=0){const mon=s.obj[c]&&s.obj[c].k==='mon';if(!go(c,E,true))return 'died';rscTick();
        if(!s.rsc)break;if(mon&&s.obj[c]&&s.obj[c].k==='mon'){st.rscFight=1;if(!fight(c))return 'died';continue}
        const o2=s.obj[c];if(o2&&o2.rsc){const d=Math.max(Math.abs(c%W-s.px),Math.abs(((c/W)|0)-s.py));if(d<=1){rscTake(c);return 'ok'}}
        if(s.rsc.mar&&s.rsc.mf)continue;
        /* стоим рядом, но вещи нет и Мародёра ещё не видели — подойти вплотную */s.px=c%W;s.py=(c/W)|0;rscTick();continue}
      const tx=c%W,ty=(c/W)|0,fr=E.v.frontier.reduce((a,b)=>!a||b.d+1.2*Math.hypot(b.n%W-tx,((b.n/W)|0)-ty)<a.d+1.2*Math.hypot(a.n%W-tx,((a.n/W)|0)-ty)?b:a,null);if(!fr)break;if(!go(fr.n,E))return 'died'}
    if(!s.rsc)return 'ok';st.rscNoReach=1;if(reach('exit')==='dead')return 'died';extract();return 'left'};
  for(let r=0;r<RAIDS;r++){RI=r+1;rs(r,0);spendPerks();
   const o=O(),h=HR();st={boss:0,start:1,xp0:h.xp,steps:0,i:r+1,dark:0,hz:0,hr:0,pot:0,fights:0,foodF:0,eat:0,trapAv:0,trapDodge:0,trapHit:0,bagDrop:0,pickUsed:0,buy:0,sold:0,ordG:0,salv:0,prof:P.name};
   // ---- лагерь ----
   for(let i=(o.orders||[]).length-1;i>=0;i--)if(o.orders[i].done){const g0=o.gold;ordClaim(i);st.ordG+=o.gold-g0}
   st.g0=o.gold;st.canFull=o.gold+(o.potions||0)*pr('potion')>=fullKit()?1:0; // хватает ли на полный набор (зелья, паёк, масло)
   const plan=NB.camp({raid:r+1,gold:o.gold,potions:o.potions||0,potMax:potMax(),food:o.food||0,oil:o.oil||0,cracked:SLOTS.filter(([k])=>h[k]&&h[k].crk).map(([k])=>({slot:k}))});
   if(!h.weapon){const WV=WPN?['sword','axe','mace','bow','staff','dagger'].indexOf(WPN):-1,sc=it=>(it.v===WV&&!it.th?1e6:0)+(it.atk||0);let bi=-1;o.stash.forEach((it,i)=>{if(it.type==='w'&&(bi<0||sc(it)>sc(o.stash[bi])))bi=i});if(bi>=0){const it=o.stash.splice(bi,1)[0];wear(it,x=>o.stash.push(x))}else st.noW=1} // без оружия — берёт со склада оружие своего вида (WPN), иначе сильнейшее; нет — идёт с кулаками
   if(plan.wear){const kv=new Set(o.stash.filter(x=>x.kv));SLOTS.forEach(([k,t])=>{if(k==='weapon'&&!h.weapon)return;let bi=-1;o.stash.forEach((it,i)=>{if(it.type===t&&better(it,bi<0?h[k]:o.stash[bi]))bi=i});if(bi>=0){const it=o.stash.splice(bi,1)[0];wear(it,x=>o.stash.push(x))}}); /* «Надеть лучшее» убрано из игры (2026-12-20) — у бота своё */const got=SLOTS.filter(([k])=>h[k]&&kv.has(h[k])).length;if(got)st.newGear=got}
   /* MKEEP=1 — игрок держит запасной комплект: лучшая непродаваемая вещь на каждое место брони и щит */
   const keep=new Set();if(/1/.test(process_env_MKEEP||''))for(const t of ['h','a','b','s']){let bi=null;for(const it of o.stash)if(it.type===t&&(!bi||better(it,bi)))bi=it;if(bi)keep.add(bi)}
   if(plan.sell)for(let i=o.stash.length-1;i>=0;i--){const it=o.stash[i];if(!it.kv||keep.has(it))continue;o.stash.splice(i,1);o.gold+=itemVal(it);st.sold+=itemVal(it);if(ILT&&LT[it.id]&&!LT[it.id].x){LT[it.id].x='sold';LT[it.id].xr=r;LT[it.id].xg=itemVal(it)}}
   const buy=(k,n)=>{for(let j=0;j<n;j++){if(o.gold<pr(k))return;o.gold-=pr(k);st.buy+=pr(k);if(k==='potion')o.potions++;else o[k]=(o[k]||0)+1}};
   st.unfix=0;for(const[k,n]of plan.want){if(k==='fix'){const it=h[n];if(it&&it.crk&&canPay(fixCost(it))){const g=o.gold;fixItem('h:'+n);st.fix=(st.fix||0)+g-o.gold}continue}buy(k,n)}
   st.unfix=SLOTS.filter(([k])=>h[k]&&h[k].crk).length;
   if(plan.forge&&h.weapon){const it=h.weapon,c=upCost(it),m=mats();if(c&&(it.up||0)<Math.min(upCap(it),UPOPEN)&&MATK.every(q=>(m[q]||0)>=(c.m[q]||0))&&o.gold-c.g>=pr('potion')*2){MATK.forEach(q=>m[q]-=(c.m[q]||0));o.gold-=c.g;st.upN=1;if(Math.random()>=upF(c)){it.up=(it.up||0)+1;applyUp(it)}}}
   {let best=null;for(const[k]of BLD){const c=bldCost(k,bl(k));if(c&&(!best||c.g<best.c.g))best={k,c}}if(best&&canPay(best.c)&&o.gold-best.c.g>=fullKit()*2){const m=mats();MATK.forEach(q=>m[q]-=(best.c.m[q]||0));o.gold-=best.c.g;(o.bld=o.bld||{})[best.k]=bl(best.k)+1;(o.blog=o.blog||[]).push([best.k,bl(best.k),r+1])}}
   const gl=gatesOf('crypt').filter(g=>o.gold+(o.food||0)*pr('food')>=gateCost(g)*pr('food'));
   if(DV&&typeof lastOf==='function'){const lf=lastOf('crypt');if(lf&&!gl.includes(lf)&&o.gold+(o.food||0)*pr('food')>=gateCost(lf)*pr('food'))gl.push(lf)} /* честный старт «рекорд − 1», как в игре */
   const bd0=((o.bd||{}).crypt)||0;st.bd0=bd0;
   let sf=NB.gate(gl,o.best||0);if(REC&&DV){sf=REC.f;st.res=1;o.food=(o.food||0)+gateCost(sf);o.bd=o.bd||{};bdR=bd0;o.bd.crypt=Math.max(bd0,REC.f)}else if(REC){const g2=gl.filter(g=>g<=REC.f);sf=g2.length?Math.max(...g2):1;st.recGold=o.gold}if(sf>1&&o.food<gateCost(sf))buy('food',gateCost(sf)-o.food);
   if(o.food<1&&plan.loan&&typeof orderLoan==='function'){st.loanG=orderLoan();st.loan=1}
   st.gates=gatesOf('crypt').length;st.start=st.res?sf:sf>1&&o.food>=gateCost(sf)?sf:1;st.cracked0=SLOTS.some(([k])=>h[k]&&h[k].crk)?1:0;st.lvl0=h.lvl;st.best0=o.best||0;st.g0=[armorPts(),h.weapon?h.weapon.atk||0:0,SLOTS.filter(([k])=>h[k]).length,maxHp()];
   ltScan(r);
   if(RSC&&(O().res||[]).length&&!REC){const rid=O().res[0].it.id,rr=(()=>{ /* RSCWEAK=1 — худший случай (владелец 2026-12-23): всё надетое надломлено, оружие — простое от Ордена, зелий и золота нет; после вылазки состояние возвращается */
     if(!process_env_RSCWEAK)return rscRaid(O().res[0]);const o=O(),h=HR(),sv={p:o.potions,ps:o.ps,pm:o.pm,g:o.gold,w:null,c:SLOTS.map(([k])=>h[k]&&h[k].crk)};
     o.potions=0;o.ps=0;o.pm=0;o.gold=0;if(h.weapon&&!h.weapon.oW){sv.w=h.weapon;h.weapon=ordWeapon(sv.w);delete h.weapon.oW}SLOTS.forEach(([k])=>{if(h[k])h[k].crk=1});
     const x=rscRaid(o.res[0]);const h2=HR(),o2=O();if(sv.w)h2.weapon=sv.w;SLOTS.forEach(([k],i)=>{if(h2[k]){if(sv.c[i])h2[k].crk=1;else delete h2[k].crk}});o2.potions=sv.p;o2.ps=sv.ps;o2.pm=sv.pm;o2.gold+=sv.g;return x})();st.rscGot=itFind(rid)?1:0;
     if(rr!=='squad'){st.rscRes=rr==='died'?'died':rr==='left'?'left':(st.rscRes||'ok');st.dead=rr==='died';st.soft=st.dead;st.T=T;st.gold=O().gold;st.lvl=HR().lvl;st.best0=O().best||0;st.wk=wKind()||'-';st.bagG=0;st.items=0;st.potLeft=HR().potions||0;
       streak=st.dead?streak+1:0;st.streak=streak;cumT+=T;ltScan(r+1);raids.push(st);A.FX().length=0;continue}}
   // ---- вылазка ----
   window.__exr={};const def0=o.defeats||0;st.food0=o.food;startRaid(st.start);const s=S,bagR=S.bag;st.potIn=HR().potions;s.dun='crypt';T=0;HR()._cd={};lastPot=-99;let f=st.start,dead=false,up=false;
   while(true){rs(r,f+1);enterFloor(f,f===st.start&&f>1);s.maxF=Math.max(s.maxF||0,f);st.f=f;if(THINK)think(THINK);const hasEx=s.ox>=0;(st.ex=st.ex||[]).push(hasEx?1:0); /* как в игре: на рубеже входа через Врата выход есть всегда */
     gSnap=SLOTS.filter(([k])=>h[k]).map(([k])=>[k,JSON.parse(JSON.stringify(h[k]))]);
     if(REC&&!REC.done&&f===REC.f){REC.done=1;st.recTry=1;st.recSc=REC.sc;if(recover()==='dead'){dead=true;st.recDied=1;break}if(DV){up=true;break}}
     const res=REC&&REC.got?'up':floor(); /* вещи в сумке — сразу домой */if(res==='dead'){dead=true;st.failNoEx=hasEx?0:1;break}
     const mh=A.maxHp();if(h.hp<mh*.6&&s.bag.food>0&&!CH().length){s.bag.food--;st.eat++;h.hp=Math.min(mh,h.hp+Math.round(mh*REST_HP))}
     let dec=res==='up'?'up':NB.next(eye().v);if(REC&&!REC.done&&f<REC.f&&dec==='up'&&h.hp>=mh*.35){dec='down';st.recPush=(st.recPush||0)+1}if(REC&&REC.got)dec='up'; /* идёт за своими вещами */(st.tr=st.tr||[]).push([f,res,dec,st.steps,Math.round(s.torch),Math.round(h.hp/mh*100),h.potions||0,o.best||0]); /* след решений по рубежам (для разбора) */
     if(dec==='boss'){const bi=s.obj.findIndex(x=>x&&x.k==='mon'&&x.m.boss);if(bi>=0){walk(bi);st.boss++;if(!fight(bi)){dead=true;break}}}
     if(dec==='up'||s.sealed){if(s.ox>=0){st._up=1;st.upKnown=eye().v.exit?1:0;if(reach('exit')==='dead'){dead=true;st.upDead=1;break}up=true;break}
       const bi=s.obj.findIndex(x=>x&&x.k==='mon'&&x.m.boss);if(bi>=0){walk(bi);st.boss++;if(!fight(bi)){dead=true;break}}}
     if(reach('stairs')==='dead'){dead=true;break}f++}
   // ---- счётчик ----
   st.dead=dead;st.soft=dead&&(o.defeats||0)>def0;
   if(st.res&&bdR!==null){o.bd.crypt=bdR;bdR=null} /* спасательная вылазка не двигает рекорд */
   if(REC&&REC.att===r){st.recRes=REC.got&&!dead?'ok':dead?'died':REC.done?'lost':'noreach';st.recF=REC.f;st.recV0=REC.val;if(st.recRes==='ok'){for(const it of REC.items){it.crk=1;o.stash.push(it)}st.recV=REC.val}REC=null}
   if(dead&&!st.soft){const ids=new Set(SLOTS.map(([k])=>h[k]&&h[k].id).filter(Boolean).concat(o.stash.map(x=>x.id)));const lostK=gSnap.filter(([k,it])=>!ids.has(it.id)),lost=lostK.map(x=>x[1]);st.lostN=lost.length;st.lostV=lost.reduce((a,it)=>a+itemVal(it),0);st.goldD=o.gold;st.deathF=f;
     if(DV&&DV!=='A0'){o.bd=o.bd||{};o.bd.crypt=bd0; /* закреплённый рубеж: гибель не двигает Пелену и старт */
       const sc=()=>Math.random()<.6?'s':'m',back=([k,it])=>{it.crk=1;if(!h[k])h[k]=it;else o.stash.push(it)},kit=k=>{if(!h[k]){h[k]=kitW();st.kitW=1}};
       if(DV==='A'&&lost.length){REC={f,items:lost,sc:sc(),att:r+1,val:st.lostV};lostK.forEach(([k,it])=>{if(it.type==='w')kit(k)})}
       else if(DV==='B')lostK.forEach(back);
       else if(DV==='V'&&lostK.length){const i=Math.floor(Math.random()*lostK.length),[k1,it1]=lostK[i];REC={f,items:[it1],sc:sc(),att:r+1,val:itemVal(it1)};st.lostOne=it1.type;lostK.forEach((x,j)=>{if(j!==i)back(x)});if(it1.type==='w')kit(k1)}}
     else if(MRD&&lost.length)REC={f,items:lost,sc:MRD==='s'?'s':MRD==='m'?'m':(Math.random()<.6?'s':'m'),att:r+1,val:st.lostV}}st.lvl=h.lvl;st.wk=wKind()||'-';st.torchEnd=dead?null:S.torch;st.darkDead=dead&&st._tf<=0?1:0;
   const potAtFail=dead?Math.max(0,(st._pf||0)-(st.pot-(st._pot0||0))):h.potions;
   if(!dead){st.bagG=s.bag.gold;st.itemsN=s.bag.items.length;st.itemsR=s.bag.items.map(it=>it.r||0).join('');st.items=s.bag.items.reduce((a,it)=>a+itemVal(it),0);st.potLeft=h.potions;extract();ordTick()}else{st.bagG=0;st.items=0;st.potLeft=0}
   cumT+=T;if(ILT){const own=SLOTS.map(([k])=>h[k]).filter(Boolean).concat(O().stash);for(const it of own){const e=LT[it.id];if(e&&e.a===undefined){e.a=r+1;e.aT=cumT;e.ab=O().best||0}}ltScan(r+1)}
   streak=dead?streak+1:0;st.streak=streak;st.T=T;st.gold=O().gold;st.bld=Object.values(O().bld||{}).reduce((a,x)=>a+x,0);
   NB.learn({fail:dead,dead:dead&&!st.soft,f:Math.max(f,s.maxF||0),best:st.best0,dark:st.dark>0,potions:potAtFail,boss:!!st._boss,cracked:!!st.cracked0},r+1);
   if(NLo('coach')&&dead&&o.raids<=3){st.qm=(o.potions<1?1:0)+(o.food<1?2:0);if(o.potions<1)o.potions++;if(o.food<1)o.food++} /* первая вылазка, п.3: Интендант (как quartermaster в игре, без окна) */
   st.coached=NB.mem.coached||0;st.heeded=NB.mem.heeded||0;
   st.lessons=NB.mem.lessons.filter(x=>x[0]===r+1).map(x=>x[1]).join(',');raids.push(st);A.FX().length=0}
  return {FL,raids,tc:TC,blog:O().blog||[],perks:HR().perks,stats:['str','agi','vit'].map(k=>HR()[k]),gear:SLOTS.map(([k])=>HR()[k]?HR()[k].t+':'+(HR()[k].r||0):'-'),nov:P.name,lt:ILT?LT:null,cumT}};
 if(NB)return novRun();
 for(let r=0;r<RAIDS;r++){RI=r+1;rs(r,0);spendPerks();
   const FORGE=/1/.test(process_env_FORGE||''),FARM=+(process_env_FARM||0),farm=FARM>0&&r+1>=+(process_env_FARMAT||0),MBUY=+(process_env_MBUY||0),CAUT=+(process_env_CAUT||0),SAVEF=/1/.test(process_env_SAVEF||''),UPGK=+(process_env_UPGK||0);
   const o=O(),h=HR();st={boss:0,start:1,xp0:HR().xp,steps:0,i:r+1,dark:0,hz:0,hr:0,pot:0,fights:0,foodF:0,eat:0,trapAv:0,trapDodge:0,trapHit:0,bagDrop:0,pickUsed:0,buy:0,sold:0,ordG:0,salv:0};
   // ---- дома: надеть лучшее, разобрать/продать, заказы, постройки, припасы
   if(!WPN){for(let i=o.stash.length-1;i>=0;i--){const it=o.stash[i],k=slotOf(it.type);if(!(it.type==='w'&&it.v>=3)&&better(it,h[k])){o.stash.splice(i,1);wear(it,x=>o.stash.push(x))}}}
   else{const WV=['sword','axe','mace','bow','staff','dagger'].indexOf(WPN),put=x=>o.stash.push(x),own=it=>it.type==='w'&&it.v===WV&&!(WPN==='sword'&&it.th);
     // запас своего оружия: если не осталось ни одного (погиб и потерял) — простое начальное, как из набора новичка
     const need=WPN==='dagger'?2:1,have=o.stash.concat([h.weapon,h.shield]).filter(x=>x&&own(x)).length;
     for(let j=have;j<need;j++){const a=WPN==='bow'?makeBow(0,0,0):WPN==='staff'?makeStaff(0,0,0):WPN==='dagger'?makeDagger(0,0,0):makeItem('w',0,0,WV);if(WPN!=='dagger')a.atk=3;o.stash.push(a)}
     o.stash.sort((a,b)=>(b.atk||0)-(a.atk||0));
     for(let i=0;i<o.stash.length;i++){const it=o.stash[i];if(it.type!=='w'||!own(it))continue;
       if(WPN==='dagger'){const sl=!isDag(h.weapon)?'weapon':!isDag(h.shield)?'shield':(h.weapon.atk<=h.shield.atk?'weapon':'shield'),cur=h[sl];
         if(!isDag(cur)||it.atk>cur.atk){o.stash.splice(i,1);i=-1;wear(it,put,sl==='shield'?'shield':undefined)}continue}
       if(!h.weapon||!own(h.weapon)||better(it,h.weapon)){o.stash.splice(i,1);i=-1;wear(it,put)}}
     for(let i=o.stash.length-1;i>=0;i--){const it=o.stash[i],k=slotOf(it.type);if(it.type==='w')continue;if(it.type==='s'&&(isTH(h.weapon)||WPN==='dagger'))continue;if(better(it,h[k])){o.stash.splice(i,1);wear(it,put)}}}
   // запасное оружие своего вида не продаётся (лучшие 1–2 шт.)
   if(process_env_TVV!==undefined&&process_env_TVV!==''){const V=+process_env_TVV;H_().tv={};for(const id in TV)if(TV[id].v[V])H_().tv[id]=V}
   if(process_env_MX0&&WPN){const h=H_(),L=mxTot(+process_env_MX0);h.mx=h.mx||{};for(const k of [WPN,'shield'])if((h.mx[k]||0)<L)h.mx[k]=L} /* MX0=30 — герой сразу владеет оружием (и щитом) на этом уровне: замер поздних приёмов и их превращений */
   if(process_env_TVS){H_().tv=H_().tv||{};for(const x of String(process_env_TVS).split(',')){const[id,v]=x.split(':');H_().tv[id]=+v}} /* TVS='exec:1,stun:0' — отдельные превращения (замер по одному) */ /* TVV=0|1|2 — превращения меча и лука: толпа / сильный враг / выживание */
   const spare=[];if(WPN){const WV=['sword','axe','mace','bow','staff','dagger'].indexOf(WPN);const L=o.stash.filter(it=>it.type==='w'&&it.v===WV&&!(WPN==='sword'&&it.th)).sort((x,y)=>(y.atk||0)-(x.atk||0)).slice(0,WPN==='dagger'?2:1);
     for(const it of L){o.stash.splice(o.stash.indexOf(it),1);spare.push(it)}}
   const nextB=()=>{let best=null;for(const[k]of BLD){const c=bldCost(k,bl(k));if(c&&(!best||c.g<best.c.g))best={k,c}}return best};
   for(let i=o.stash.length-1;i>=0;i--){const it=o.stash[i],nb=nextB(),m=mats();
     const upNeed=FORGE?SLOTS.map(([k])=>h[k]).filter(x=>x&&(x.up||0)<Math.min(upCap(x),UPOPEN)).map(x=>upCost(x)).filter(Boolean).flatMap(c=>Object.keys(c.m).map(q=>[q,c.m[q]])):[],fixNeed=typeof fixCost==='function'?SLOTS.map(([k])=>h[k]).filter(x=>x&&x.crk).map(x=>Object.keys(fixCost(x).m)[0]):[],sp=salvagePreview(it); // нужен материал для починки — разобрать, а не продать
     if(upNeed.some(([q,n])=>sp[q]&&(m[q]||0)<upNeed.filter(x=>x[0]===q).reduce((a,x)=>a+x[1],0))||fixNeed.some(k=>sp[k]&&(m[k]||0)<fixNeed.filter(q=>q===k).length)||nb&&nb.c.m.scale&&(m.scale||0)<nb.c.m.scale&&(it.r||0)===0||nb&&nb.c.m.moon&&(m.moon||0)<nb.c.m.moon&&it.r===1){const g=salvage(it);MATK.forEach(k=>m[k]+=(g[k]||0));st.salv++;st.matS=(st.matS||0)+MATK.reduce((a,k)=>a+(g[k]||0)*({scale:1,moon:4,soul:15,heart:60}[k]||0),0)}
     else{o.gold+=itemVal(it);st.sold+=itemVal(it)}o.stash.splice(i,1)}
   o.stash.push(...spare);
   // надломленное (правило поражения) — починить у кузнеца, если хватает золота и материала (так сделал бы игрок)
   if(typeof fixItem==='function')for(const[k]of SLOTS){const it=h[k];if(!it||!it.crk)continue;const c=fixCost(it);if(canPay(c)){fixItem('h:'+k);st.fix=(st.fix||0)+c.g;st.fixN=(st.fixN||0)+1}else st.unfix=(st.unfix||0)+1}
   (o.orders||[]).forEach((q,i)=>{});for(let i=(o.orders||[]).length-1;i>=0;i--)if(o.orders[i].done){const g0=o.gold;ordClaim(i);st.ordG+=o.gold-g0}
   const pr=k=>shopP(SHOP.find(x=>x[0]===k)[3],k),buy=(k,n)=>{for(let j=0;j<n;j++){if(o.gold<pr(k))return;o.gold-=pr(k);st.buy+=pr(k);if(k==='food'){st.foodB=(st.foodB||0)+1;st.foodG=(st.foodG||0)+pr(k)}if(k==='potion')o.potions++;else o[k]=(o[k]||0)+1}};
   const RES=pr('food')+pr('potion')*potMax()+pr('oil')*2+pr('picks')*2;
   for(let g=0;g<4;g++){const nb=nextB();if(!nb||!canPay(nb.c)||o.gold-nb.c.g<RES)break;const m=mats();MATK.forEach(k=>m[k]-=(nb.c.m[k]||0));o.gold-=nb.c.g;st.bldG=(st.bldG||0)+nb.c.g;(o.bld=o.bld||{})[nb.k]=bl(nb.k)+1;(o.blog=o.blog||[]).push([nb.k,bl(nb.k),r+1])}
   // кузница (FORGE=1): улучшать надетое, пока хватает материалов и золота сверх запаса на припасы; оружие первым
   // MBUY — проба «торговец продаёт материалы»: цена за штуку = MBUY × (1/4/15/60 по редкости) × рост цен лавки; UPGK — проба «золото за улучшение от цены вещи»: не меньше UPGK × цена вещи
   const matP=q=>Math.round(MBUY*{scale:1,moon:4,soul:15,heart:60}[q]*shopP(1)),upGold=(it,c)=>Math.max(c.g,UPGK?Math.round(itemVal(it)*UPGK):0);
   // VET — проба «ветеран Ордена» (пункт 4): продаёт только окалину и лунную сталь; цена = VET × (1 / 4) × рост цен лавки × 1,15^ступень.
   // Покупка — ступень +1 (своя у каждого материала); вылазка — ступень −1; подвиг (новый рекорд или новый аванпост) — ступени в 0. Заказы не считаются: их сдают почти каждую вылазку.
   const VETG=typeof vetCool==='function'&&!process_env_VET,VET=VETG?(vetOn()?1:0):+(process_env_VET||0); /* по умолчанию — ветеран из игры (после 20-го рубежа); VET=0 — выключить, VET=N — проба со своей ценой */
   if(VET&&VETG)vetCool();else if(VET){o.vet=o.vet||{scale:0,moon:0};const nOut=((o.bg||{}).crypt||[]).length,deed=(o.best||0)>(o._vB||0)||nOut>(o._vO||0);
     for(const q of ['scale','moon'])o.vet[q]=deed?0:Math.max(0,o.vet[q]-1);if(deed)st.deed=1;o._vB=o.best||0;o._vO=nOut}
   const vetPs=q=>VETG?vetP(q,o.vet[q]):Math.round(VET*{scale:1,moon:4}[q]*shopP(1)*Math.pow(1.15,o.vet[q]));
   if(FORGE)for(const[k]of SLOTS){const it=h[k];if(!it)continue;for(let t=0;t<6;t++){const u=it.up||0,c=upCost(it);if(!c||u>=Math.min(upCap(it),UPOPEN))break;const g=upGold(it,c),m=mats();
     if(MBUY){let need=0;for(const q of MATK)need+=Math.max(0,(c.m[q]||0)-(m[q]||0))*matP(q);if(o.gold-g-need<RES)break;for(const q of MATK){const n=Math.max(0,(c.m[q]||0)-(m[q]||0));if(n){m[q]+=n;o.gold-=n*matP(q);st.matG=(st.matG||0)+n*matP(q)}}}
     if(VET&&!MBUY){for(const q of ['scale','moon']){let n=Math.max(0,(c.m[q]||0)-(m[q]||0));while(n>0&&o.gold-g-vetPs(q)>=RES){const vp=vetPs(q);o.gold-=vp;st.matG=(st.matG||0)+vp;st.vetN=(st.vetN||0)+1;o.vet[q]++;m[q]++;n--}}}
     if(!MATK.every(q=>(m[q]||0)>=(c.m[q]||0))||o.gold-g<RES)break;
     MATK.forEach(q=>m[q]-=(c.m[q]||0));o.gold-=g;st.upG=(st.upG||0)+g;st.upN=(st.upN||0)+1;if(Math.random()>=upF(c)){it.up=u+1;applyUp(it)}else st.upF=(st.upF||0)+1}}
   if(WPN==='bow'&&+process_env_ARW)o.arrows=+process_env_ARW;
   if(WPN==='bow')for(let j=0;j<16&&(o.arrows||0)<(typeof QUIVER==='number'?QUIVER:40);j++){if(o.gold<pr('arrows'))break;o.gold-=pr('arrows');st.buy+=pr('arrows');st.arwG=(st.arwG||0)+pr('arrows');o.arrows=(o.arrows||0)+10}
   const NB=String(process_env_NOBUY||'');if(o.food<1&&!/food/.test(NB))buy('food',1);if(o.food<1&&!/food/.test(NB)&&typeof orderLoan==='function'){st.loanG=orderLoan();st.loan=1} /* нет денег — паёк в долг у Ордена, как живой игрок */if(!/pot/.test(NB))buy('potion',Math.max(0,potMax()-o.potions));if(!/oil/.test(NB))buy('oil',Math.max(0,2-(o.oil||0)));buy('picks',Math.max(0,2-(o.picks||0)));
   const g0=o.gold;
   // сила героя перед вылазкой (разбор кривой трудности): уровень, главный навык, оружие, броня, здоровье, владение, рекорд
   st.pw={lvl:h.lvl,st:stA(pStat()),wA:wAtk(),pw:power(),hp:maxHp(),arm:armorPts(),gHp:gsum('hp'),ml:wKind()?mLvl(wKind()):0,rec:o.best||0,g0:o.gold,rar:SLOTS.map(([k])=>h[k]?(h[k].r||0):-1)};
   // ---- вылазка
   const RETR=+(process_env_RETR||0),lastR=raids.slice(-(+(process_env_RETRN||2))),retr=RETR>0&&lastR.some(x=>x.dead);st.retr=retr?1:0; /* RETR=3 — «живой игрок»: после провала RETRN (2) вылазки отступает — ворота на ступень выше и не глубже рекорда−RETR */
   const gl=((o.bg||{}).crypt||[]).filter(g=>GATES&&(!retr||g<=(o.best||0)-RETR));if(GATES&&!retr&&(process_env_LASTF||'1')!=='0'&&typeof lastOf==='function'){const lf=lastOf('crypt'),dz=lf?floorDanger(lf):null;if(dz&&dz.q>=1)gl.push(lf)} /* LASTF=0 — без «рекорд − 1»; иначе бот берёт его, когда враги там «По силам» и легче */let st0=1;for(const g of [...gl].sort((x,y)=>y-x)){const need=Math.max(0,gateCost(g)-o.food);if(o.gold>=need*pr('food')){st0=g;break}} /* как живой игрок: самые глубокие Врата, на которые хватает еды */if(st0>1&&o.food<gateCost(st0))buy('food',gateCost(st0)-o.food);const pfS=SAVEF&&!farm?((o.pf||{}).crypt||0):0,sf=!farm&&st0>1&&o.food>=gateCost(st0)?st0:pfS>=2?pfS:1; /* SAVEF=1 — начинать с пройденного рубежа 1–4 */st.start=sf;
   const def0=o.defeats||0;   st.food0=o.food;startRaid(sf);st.fSpent=st.food0-o.food;const bagR=S.bag;st.potIn=HR().potions;st.potMax=potMax();const s=S;s.dun='crypt';T=0;HR()._cd={};lastPot=-99;let f=sf,dead=false;
   while(true){rs(r,f+1);enterFloor(f);s.maxF=Math.max(s.maxF||0,f);st.f=f;if(THINK)think(THINK);if(clear()==='dead'){dead=true;break}
     const mh=A.maxHp();if(h.hp<mh*.6&&s.bag.food>0&&!CH().length){s.bag.food--;st.eat++;h.hp=Math.min(mh,h.hp+Math.round(mh*REST_HP))}
     const deep=farm?f<FARM:retr?f<(o.best||0)-RETR:CAUT?f<=(o.best||0)+CAUT-1:/push/.test(POL)||f<(o.best||0)+2,fine=h.hp>=mh*.55&&h.potions>=1&&s.torch>=TD;
     if(s.sealed&&deep&&fine){const bi=s.obj.findIndex(x=>x&&x.k==='mon'&&x.m.boss);if(bi>=0&&danger(s.obj[bi].m,true).q>=+(process_env_BQ||1)){ /* Страж: бой — когда честная метка не ниже BQ (по умолчанию «По силам»); иначе — выход наверх (он теперь есть всегда), фарм и снова на осаду */walk(bi);st.boss++;if(!fightAt(bi)){dead=true;break}}}
     const sealed=s.sealed;
     if(!sealed&&deep&&fine){walk(s.ey*W+s.ex);f++;continue}
     if(s.ox>=0){walk(s.oy*W+s.ox);break}
     if(sealed){ // Страж запер лестницу, выхода нет — придётся драться
       const bi=s.obj.findIndex(x=>x&&x.k==='mon'&&x.m.boss);walk(bi);if(!fightAt(bi)){dead=true;break}}
     walk(s.ey*W+s.ex);f++}
   st.med=O().med||0;st.medU=O().medU||0;st.zn=O().zn||0;st.fFound=st.eat+(bagR.food||0);st.fHome=dead?0:(bagR.food||0); // еда: найдено за вылазку (съедено на привалах + донесено), донесено домой
   st.dead=dead;st.soft=dead&&(O().defeats||0)>def0;st.lvl=h.lvl;st.ml=wKind()?mLvl(wKind()):0;st.mlb=Math.max(...['sword','axe','mace'].map(k=>mLvl(k)));st.wk=wKind()||'-';
   if(!dead){st.bagG=s.bag.gold;st.matB=MATK.reduce((a,k)=>a+((s.bag.mat||{})[k]||0)*({scale:1,moon:4,soul:15,heart:60}[k]||0),0);st.items=s.bag.items.reduce((a,it)=>a+itemVal(it),0);st.potLeft=h.potions;extract();ordTick()} /* подъём — к Воротам у Распорядителя: заказы видны в его окне (раньше — в лагере) */
   else{st.bagG=0;st.items=0;st.potLeft=0}
   st.T=T;st.gold=O().gold;st.bld=Object.values(O().bld||{}).reduce((a,x)=>a+x,0);raids.push(st);A.FX().length=0}
 return {FL,raids,tc:TC,blog:O().blog||[],perks:HR().perks,stats:['str','agi','vit'].map(k=>HR()[k]),gear:SLOTS.map(([k])=>HR()[k]?HR()[k].t+':'+(HR()[k].r||0):'-')}};
const res=await p.evaluate(([src,a,E])=>{window.process_env_KITE=E.KITE;window.process_env_XP=E.XP;window.process_env_BENCH=E.BENCH;window.process_env_BMAT=E.BMAT;window.process_env_BPHYS=E.BPHYS;window.process_env_BGRP=E.BGRP;window.process_env_BGEO=E.BGEO;window.process_env_BSK=E.BSK;window.process_env_MRD=E.MRD;window.process_env_RSC=E.RSC;window.process_env_RSCWEAK=E.RSCWEAK;window.process_env_DV=E.DV;window.process_env_BRES=E.BRES;window.process_env_MKEEP=E.MKEEP;window.process_env_ILT=E.ILT;window.process_env_BNOSH=E.BNOSH;window.process_env_BDSH=E.BDSH;window.process_env_BCROWD=E.BCROWD;window.process_env_BTH=E.BTH;window.process_env_BBOSS=E.BBOSS;window.process_env_BDBG=E.BDBG;window.process_env_BFL=E.BFL;window.process_env_STYLE=E.STYLE;window.process_env_SKM=E.SKM;window.process_env_SRD=E.SRD;window.process_env_BRK=E.BRK;window.process_env_TVS=E.TVS;window.process_env_TRT=E.TRT;window.process_env_TMW=E.TMW;window.process_env_TMA=E.TMA;window.process_env_INSW=E.INSW;window.process_env_INSS=E.INSS;window.process_env_BADD=E.BADD;window.process_env_BADDK=E.BADDK;window.process_env_SHB=E.SHB;window.process_env_G4=E.G4;window.process_env_BBV=E.BBV;window.process_env_TH_B=E.TH_B;window.process_env_TH_V=E.TH_V;window.process_env_BMIM=E.BMIM;window.process_env_MMOFF=E.MMOFF;window.process_env_RHY=E.RHY;window.process_env_SHC=E.SHC;window.process_env_SHG=E.SHG;window.process_env_BRKV=E.BRKV;window.process_env_PK0=E.PK0;window.process_env_BUILD=E.BUILD;window.process_env_TVV=E.TVV;window.process_env_NOBUY=E.NOBUY;window.process_env_KBLK=E.KBLK;window.process_env_KRD=E.KRD;window.process_env_KMAX=E.KMAX;window.process_env_KMAXB=E.KMAXB;window.process_env_SAVEA=E.SAVEA;window.process_env_ARW=E.ARW;window.process_env_CROWD=E.CROWD;window.process_env_AMB=E.AMB;window.process_env_CHDG=E.CHDG;window.process_env_STKB=E.STKB;window.process_env_AURA=E.AURA;window.process_env_FORGE=E.FORGE;window.process_env_FARM=E.FARM;window.process_env_DRINK=E.DRINK;window.process_env_CAUT=E.CAUT;window.process_env_RETR=E.RETR;window.process_env_RETRN=E.RETRN;window.process_env_SAVEF=E.SAVEF;window.process_env_FARMAT=E.FARMAT;window.process_env_MBUY=E.MBUY;window.process_env_UPGK=E.UPGK;window.process_env_SEED=E.SEED;window.process_env_TLV=E.TLV;window.process_env_FSTEP=E.FSTEP;window.process_env_IDLE=E.IDLE;window.process_env_THINK=E.THINK;window.process_env_REST=E.REST;window.process_env_RUN=E.RUN;window.process_env_BQ=E.BQ;window.process_env_LASTF=E.LASTF;window.process_env_VET=E.VET;window.process_env_MX0=E.MX0;window.process_env_NOV=E.NOV;window.process_env_NL=E.NL;window.process_env_AK=E.AK;window.process_env_AV=E.AV;window.process_env_SHT=E.SHT;window.process_env_AMAT=E.AMAT;window.process_env_CL=E.CL;window.process_env_BCT=E.BCT;window.process_env_AKP=E.AKP;return window.__ev('('+src+')')(a)},[BOT.toString(),[RAIDS,POL,WPN],{KITE:process.env.KITE||'',XP:process.env.XP||'',BENCH:process.env.BENCH||'',BNOSH:process.env.BNOSH||'',BCROWD:process.env.BCROWD||'',BTH:process.env.BTH||'',BBOSS:process.env.BBOSS||'',BDBG:process.env.BDBG||'',BFL:process.env.BFL||'',STYLE:process.env.STYLE||'',SKM:process.env.SKM||'',SRD:process.env.SRD||'',PK0:process.env.PK0||'',BUILD:process.env.BUILD||'',TVV:process.env.TVV||'',KBLK:process.env.KBLK||'',KRD:process.env.KRD||'',KMAX:process.env.KMAX||'',KMAXB:process.env.KMAXB||'',SAVEA:process.env.SAVEA||'',ARW:process.env.ARW||'',CROWD:process.env.CROWD||'',AMB:process.env.AMB||'',CHDG:process.env.CHDG||'',STKB:process.env.STKB||'',AURA:process.env.AURA||'',FORGE:process.env.FORGE||'',FARM:process.env.FARM||'',DRINK:process.env.DRINK||'',CAUT:process.env.CAUT||'',RETR:process.env.RETR||'',RETRN:process.env.RETRN||'',SAVEF:process.env.SAVEF||'',FARMAT:process.env.FARMAT||'',MBUY:process.env.MBUY||'',UPGK:process.env.UPGK||'',NOBUY:process.env.NOBUY||'',SEED:process.env.SEED||'',TLV:process.env.TLV||'',FSTEP:process.env.FSTEP||'',RUN:String(run),BQ:process.env.BQ||'',LASTF:process.env.LASTF||'',VET:process.env.VET||'',MX0:process.env.MX0||'',BRK:process.env.BRK||'',TVS:process.env.TVS||'',TRT:process.env.TRT||'',TMW:process.env.TMW||'',TMA:process.env.TMA||'',INSW:process.env.INSW||'',INSS:process.env.INSS||'',BRKV:process.env.BRKV||'',BADD:process.env.BADD||'',BADDK:process.env.BADDK||'',SHB:process.env.SHB||'',G4:process.env.G4||'',BBV:process.env.BBV||'',TH_B:process.env.TH_B||'',TH_V:process.env.TH_V||'',BMIM:process.env.BMIM||'',MMOFF:process.env.MMOFF||'',RHY:process.env.RHY||'',SHC:process.env.SHC||'',SHG:process.env.SHG||'',BDSH:process.env.BDSH||'',NOV:process.env.NOV||'',NL:process.env.NL||'',AMAT:process.env.AMAT||'',SHT:process.env.SHT||'',AV:process.env.AV||'',AK:process.env.AK||'',CL:process.env.CL||'',BCT:process.env.BCT||'',AKP:process.env.AKP||'',BMAT:process.env.BMAT||'',BPHYS:process.env.BPHYS||'',BGRP:process.env.BGRP||'',BGEO:process.env.BGEO||'',BSK:process.env.BSK||'',MRD:process.env.MRD||'',RSC:process.env.RSC||'',RSCWEAK:process.env.RSCWEAK||'',DV:process.env.DV||'',BRES:process.env.BRES||'',MKEEP:process.env.MKEEP||'',ILT:process.env.ILT||'',IDLE:process.env.IDLE||'',THINK:process.env.THINK||'',REST:process.env.REST||''}]);
if(errs.length)console.log('ERR',errs.slice(0,3));all.push(res);await p.close()}
require('fs').writeFileSync(process.env.OUT||require('path').join(require('os').tmpdir(),'ash_sim_'+POL+'_'+(process.env.PACE||'now')+(WPN?'_'+WPN:'')+'.json'),JSON.stringify(all)); // OUT — свой файл (для одновременных прогонов)
if(POL==="bench"){const R=all.flatMap(a=>a.raids);console.log("стенд:",R.length,"попыток, гибель",R.filter(r=>r.dead).length);await b.close();process.exit(0)}
// сводка по номеру вылазки (окна по 5)
const rows=[];for(let w=0;w<RAIDS;w+=5){const R=all.flatMap(a=>a.raids.slice(w,w+5)),n=R.length,av=k=>R.reduce((x,r)=>x+(+r[k]||0),0)/n;
  const inc=av('bagG')+av('items')+av('ordG');
  rows.push({raids:`${w+1}-${w+5}`,st:av('start').toFixed(1),f:av('f').toFixed(1),lvl:av('lvl').toFixed(1),death:Math.round(R.filter(r=>r.dead).length/n*100)+'%',bagG:Math.round(av('bagG')),items:Math.round(av('items')),ord:Math.round(av('ordG')),buy:Math.round(av('buy')),'buy%':Math.round(av('buy')/inc*100)+'%',pot:av('pot').toFixed(1),potLeft:av('potLeft').toFixed(1),eat:av('eat').toFixed(2),foodF:av('foodF').toFixed(1),dark:Math.round(av('dark')),steps:Math.round(av('steps')),fights:av('fights').toFixed(1),hr:av('hr').toFixed(1),trap:av('trapHit').toFixed(1),bld:av('bld').toFixed(1),gold:Math.round(av('gold'))})}
console.table(rows);
if(WPN){const FL=all.flatMap(a=>a.FL),B=[[1,5],[6,10],[11,20],[21,30],[31,45],[46,999]],out=[];
  for(const[a,b]of B){const L=FL.filter(x=>x[0]>=a&&x[0]<=b);if(!L.length)continue;const av=i=>L.reduce((s,x)=>s+x[i],0)/L.length;
    out.push({рубежи:a+'-'+(b>900?'…':b),боёв:L.length,'сек на бой':av(1).toFixed(1),'потеря hp %':Math.round(av(2)*100),'гибель в бою %':(av(3)*100).toFixed(1)})}
  console.log('бои по глубине ('+WPN+'):');console.table(out);
  const nh=sl=>{const L=FL.filter(x=>!x[3]&&x[8]!==undefined&&(sl?x[8]*.85<1:x[8]*.85>=1));return L.length?Math.round(L.filter(x=>!x[7]).length/L.length*100)+'% из '+L.length:'—'};
  console.log('убито без единого удара по герою: медленные враги',nh(1),'| быстрые',nh(0))}
const bl={};all.forEach(a=>a.blog.forEach(([k,l,r])=>{const key=l;(bl[key]=bl[key]||[]).push(r)}));
for(const l in bl){const a=bl[l].filter((x,i,arr)=>true);console.log('постройка ур.'+l+': первая к вылазке',Math.min(...a),'медиана всех',a.sort((x,y)=>x-y)[a.length>>1],'шт',a.length)}
const first=lv=>all.map(a=>{const x=a.blog.find(z=>z[1]===lv);return x?x[2]:'—'});
{const fr=L=>all.map(a=>{const i=a.raids.findIndex(r=>r.ml>=L);return i<0?'-':i+1}).join(' ');console.log('владение оружием: ур.5 (1-й приём) к вылазке:',fr(5),'| ур.10:',fr(10),'| ур.15:',fr(15));const fb=L=>all.map(a=>{const i=a.raids.findIndex(r=>r.mlb>=L);return i<0?'-':i+1}).join(' ');console.log('  лучшее из оружий: ур.5 к вылазке:',fb(5),'| ур.10:',fb(10));console.log('  оружие по вылазкам:',all.map(a=>a.raids.map(r=>r.wk[0]).join('')).join(' '));}
console.log('первая постройка ур.1 по прогонам:',first(1).join(' '));console.log('первая ур.2:',first(2).join(' '));console.log('первая ур.3:',first(3).join(' '));
{const S0={};for(const a of all)for(const k in a.tc||{})S0[k]=(S0[k]||0)+a.tc[k];console.log('таланты сработали (на игру):',Object.keys(S0).sort().map(k=>k+' '+(S0[k]/all.length).toFixed(k==='b_cup'?0:1)).join(' · '))}
console.log('конец: ',all.map(a=>a.stats.join('/')+' '+a.perks.join(',')+' '+a.gear.join(' ')).join('\n       '));
await b.close()})();
