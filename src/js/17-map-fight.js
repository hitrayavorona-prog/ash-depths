/* ---------- бой на карте (прототип) ---------- */
// Режим боя: 0 — старый бой на отдельном экране; 1 — бой на карте: каждое нажатие по врагу рядом = удар.
// Расчёт урона, награды и смерть берутся из старого боя (strike, dmgHero, win, die).
// Ощущение удара: замах героя, дуга оружия, враг отлетает и замирает, стоп-кадр, тряска, осколки.
// Ритма нет (владелец 2026-12-18: урона он не добавлял, только надпись «точно» — убрали; вернёмся, если приживётся удар тапом по врагу). Кольцо под героем — просто «оружие готово».
// бой всегда на карте (решение автора, 2026-12-13). Старый экран боя остался только для старых автотестов (#test) — убрать при ревью кода
const MF=()=>!(S&&S.home)?0:S.home.mf===0&&location.hash==='#test'?0:1;
const MFN=()=>[Lx('Бой: экран'),Lx('Бой: на карте')];
const MF_REACH=1.45;                   // досягаемость удара (в клетках); замах врага — wuMs (темп боя, 00-core.js)
const MF_EARLY=380,MF_PRE=140,MF_POST=230; // ранний тап запоминается за 380 мс; «точно» — за 140 мс до готовности и 230 мс после
const WSPD={sword:1,axe:1.2,mace:1.25/* было 1.4: булава проваливала 18–23% вылазок (замер 2026-12-15) */,bow:1.1,staff:1.2,dagger:.6};
// кинжал: быстрый слабый удар (×0,6), сила от ловкости. «Врасплох»: враг ещё не заметил героя (или заметил только что, когда герой
// подошёл вплотную, — не дольше SURP_MS) — первый удар кинжалом ×2,5, +0,5 за ступень владения. Стража врасплох не застать
const DAG_K=.6,SURP_K=2.5,SURP_MS=1000;
const isDagW=()=>wKind()==='dagger';
const surpK=()=>SURP_K+.5*mRank('dagger'); // сек между ударами героя по виду оружия
// лук: стреляет по видимому врагу в пределах дальности (4 клетки, +1 за ступень владения), если есть стрелы и прямая видимость.
// Вплотную — слабый удар луком (×0,4). Бронированные (белая примета) почти не чувствуют стрел (×0,5).
// «Сбит с шага»: стрела останавливает бегущего врага на BOW_TRIP с, но одного врага — не чаще раза в BOW_TRIP_CD с (иначе быстрый враг не добегает вовсе, подобрано ботом)
const BOW_R=4,BOW_K=1,BOW_NEAR=.7,/* вплотную лучник бьёт ножом, посох — древком: 70% (было 40%: бой со Стражем в круге шёл вдвое дольше, лук проваливал 44% вылазок; замер 2026-12-14) */STAFF_KB=6000,/* удар посохом вплотную отбрасывает врага на клетку, раз в 6 с, без зарядов (не Стража, не крепких): посох проваливал 19% вылазок, гибель в толпе; с отбрасыванием 14%, доля урона древком та же — замер 80 игр 2026-12-15 */BOW_ARM=.5,BOW_TRIP=.5,BOW_TRIP_CD=3,BOW_PICK=.75;
// «Зоркий глаз»: с луком враги в темноте видны на всю дальность выстрела (прямая видимость, без стен). Открывается только клетка врага.
function keenReveal(x,y){if(S.surf||wKind()!=='bow')return;const r=bowR(),L=lightR()+.3;let far=false;
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const X=x+i,Y=y+j;if(X<1||Y<1||X>=W-1||Y>=H-1)continue;const n=Y*W+X,o=S.obj[n],d=Math.hypot(i,j);
    if(!o||o.k!=='mon'||S.seen[n]===2||d>r||!los(x,y,X,Y))continue;S.seen[n]=2;if(d>L)far=true}
  if(far&&!S.home.keenTip){S.home.keenTip=1;hint(Lx('Зоркий глаз: с луком ты замечаешь врагов в темноте на всю дальность выстрела. Владение луком добавляет дальности.'),Lx('с луком видишь врагов и во тьме'))}}
const isBow=()=>wKind()==='bow';
const bowR=()=>BOW_R+mRank('bow');
function bowSee(n){if(S.seen[n]!==2)return false;mfHero();const[x,y]=monPos(n);return Math.hypot(x-S.hx,y-S.hy)<=bowR()&&los(S.px,S.py,n%W,(n/W)|0)}
// посох: заряд магии на 3 клетки (без зоркого глаза), тратит 1 заряд, бьёт сквозь броню, урон ×0,85; новый заряд копится сам за 2 с (при 4,5 с бой посохом шёл 17–19 с и маг гиб чаще всех — замер ботом, аудит ч.2)
const STAFF_R=3,STAFF_K=.85,CHG_REG=1/2;
const isStaff=()=>wKind()==='staff',isRng=()=>isBow()||isStaff();
function staffSee(n){if(S.seen[n]!==2)return false;mfHero();const[x,y]=monPos(n);return Math.hypot(x-S.hx,y-S.hy)<=Math.min(STAFF_R,lightR())+.05&&los(S.px,S.py,n%W,(n/W)|0)} // посох видит только в свете факела (S.seen 2 — «разведано», а не «видно сейчас»)
// враг на экране (с запасом 0,3 клетки): автоатака и ближайшая цель — только среди видимых, иначе герой стреляет за край экрана в невидимого
function onScr(n){if(!view||!view.clientWidth)return true;mfHero();const[x,y]=monPos(n),m=CS*.3,X=(x-S.hx)*CS+view.clientWidth/2,Y=(y-S.hy)*CS+view.clientHeight/2; /* по месту, где камера встанет (она всегда едет к герою), а не где она сейчас: после рывка или переноса камера догоняет не сразу */return X>=m&&X<=view.clientWidth-m&&Y>=m&&Y<=view.clientHeight-m}
// может ли выстрелить издалека прямо сейчас: лук — стрелы и дальность, посох — мана и дальность
const canShoot=n=>arShield(n)?false:isBow()?(S.arrows||0)>0&&bowSee(n):isStaff()?(H_().chg||0)>=1&&staffSee(n):false;
// достаёт ли герой врага: вплотную — всегда; луком или посохом — и издалека
const mfCan=n=>mfNear(n)||canShoot(n);
// заряды посоха копятся в вылазке каждый кадр; счётчик наверху обновляется, когда набран целый заряд
let chgT=0;function chgTick(){trTvrTick();const now=performance.now(),dt=Math.min(1,Math.max(0,(now-chgT)/1000));chgT=now;if(!inRaid())return;const h=H_(),mx=maxChg();if(h.chg===undefined)h.chg=mx;if(h.chg>=mx){h.chg=mx;return}
  const a=Math.floor(h.chg);h.chg=Math.min(mx,h.chg+dt*CHG_REG);if(Math.floor(h.chg)!==a&&wKind()==='staff')chgHud()}
function chgHud(){const e=$('#mn');if(!e)return;const h=H_(),v=Math.floor(h.chg||0);e.textContent=v+'/'+maxChg();e.style.color=v<1?'#ff5a4f':''}
// стрелы или заряды кончились: крупная надпись над героем и сообщение (заряды — только надпись: они копятся сами)
function ammoOut(bow){const now=performance.now();FX.push({k:'tban',t:bow?Lx('Стрелы кончились!'):Lx('Нет зарядов'),col:'#ff7a70',t0:now+250});
  if(bow){mfSayT=now+3000;say(Lx('Стрелы кончились! Вплотную бьёшь ножом. Стрелы можно подобрать после боя или купить у торговца.'),Lx('Стрелы кончились — в ход идёт нож.'))}}
let mfNext=0,mfBuf=null,mfCombo=0,mfStop=0,mfEng=false; // готовность удара, запомненный тап, серия, стоп-кадр, враг рядом
let mfTgt=null,mfSayT=0;                // выбранная цель (сам монстр, а не клетка: враг двигается)
const heroCd=()=>(WSPD[wKind()]||.9)*(heroTr('tya')?TR_K.tya:1)*trTvrK()*tmCdK()/(buff('spd')?1.25:1)/(typeof tgSlayT!=='undefined'&&performance.now()<tgSlayT?1+.1*tgSlayN:1); // Резня — +10% за накопление
const monCd=m=>PACE().cdB/Math.pow(Math.max(.6,spd(m)),PACE().cdP);
// замах врага (мс): по темпу, но не дольше 60% паузы между его ударами
const wuMs=m=>Math.min(PACE().wu,monCd(m)*600);
const mfCell=o=>o?S.obj.indexOf(o):-1;
const mfHero=()=>{if(S.hx===undefined||Math.floor(S.hx)!==S.px||Math.floor(S.hy)!==S.py){S.hx=S.px+.5;S.hy=S.py+.5}};
function monPos(n){{const o=S.obj[n];if(o&&o.m&&o.m.duel&&fpDu)return[fpDu.x,fpDu.y]} /* дуэль пробы: противник ходит свободно, не по клеткам */const c=CH().find(c=>c.n===n);if(c&&c.fx!==undefined)return[c.fx,c.fy];const r=retAt(n);if(r&&r.fx!==undefined)return[r.fx,r.fy];return[n%W+.5,((n/W)|0)+.5]}
const mfCellM=m=>{if(!m||!S.obj)return -1;for(let i=0;i<S.obj.length;i++){const o=S.obj[i];if(o&&o.k==='mon'&&o.m===m)return i}return -1};
const mfNear=n=>{mfHero();const[x,y]=monPos(n);return Math.hypot(x-S.hx,y-S.hy)<=(fpOn?fpReach():MF_REACH)}; /* проба боя: дальность выбирается там; автоатака и попадание меряют одной меркой */
// враг из точки нажатия: с запасом, чтобы попасть пальцем по мелкой цели было легко
function mfPick(wx,wy){let best=-1,bd=.85;for(let n=0;n<W*H;n++){const o=S.obj[n];if(!o||o.k!=='mon'||S.seen[n]!==2)continue;const[x,y]=monPos(n),d=Math.hypot(x-wx,y-wy);if(d<bd){bd=d;best=n}}return best}
// ближайший видимый враг на расстоянии удара
function mfNearest(far){mfHero();let best=-1,bd=1e9;for(let n=0;n<W*H;n++){const o=S.obj[n];if(!o||o.k!=='mon'||S.seen[n]!==2)continue;const[x,y]=monPos(n),d=Math.hypot(x-S.hx,y-S.hy);if((d<=MF_REACH||far&&mfCan(n)&&onScr(n))&&d<bd){bd=d;best=n}}return best}
function mfAggro(n){const o=S.obj[n];if(!o||o.k!=='mon')return;o.m.agg=1;insTouch();if(S.seen[n]<2)S.seen[n]=2;if(o.m.id==='deer'){o.m.spotted=1;deerFlee(n);return} /* раненый олень не нападает — убегает; загнан в угол — отбивается */if(!o.m.boss&&!o.m.dummy&&!o.m.duel&&!isChasing(n))CH().push({n,t:0,w:.15})}
// сам удар: perfect — тап попал в ритм
let stfKbT=0; // когда древко посоха снова отбросит врага
function mfHit(o,perfect,tk){if(performance.now()<trStun)return false;insTouch(); // оглушён дротиками

  const n=mfCell(o),now=performance.now();if(n<0||busy()||(now<mfNext&&!fpHitNow))return false; /* fpHitNow — опыт пробы: удар, начатый раньше, доходит до цели сейчас */
  const bow=isBow(),stf=isStaff(),rng=bow||stf,shot=rng&&(!mfNear(n)||!!(tk&&tk.shot));if(shot&&!canShoot(n))return false;
  const amb=!shot&&isDagW()&&!o.m.boss&&((!o.m.agg&&((!o.m.spotted&&!isChasing(n))||(o.m.surp&&now-o.m.surp<SURP_MS)))||now<tkAmbT||now<tkHide);o.m.surp=0;if(!shot&&isDagW()){tkAmbT=0}if(now<tkHide){tkHide=0;FX.push({k:'smoke',x:S.hx,y:S.hy,t0:now,P:fxPuff(8)});if(tkHideV>=0)setTimeout(()=>{if(inRaid())hideExit(performance.now())},60)}
  const tr2=trPre2(o.m,n,amb?'amb':shot&&!tk?(bow?'bow':'stf'):''); // черты 4г-2: до того, как враг узнал о герое, а заряд потрачен
  if(shot&&heroMoving())stopMove(); // выстрел на ходу останавливает героя: стрельбы на бегу нет (решение владельца 2026-12-16); ближний удар не останавливает — иначе не уйти от врага вплотную
  if(!fpHitNow)mfNext=now+heroCd()*1000;mfAggro(n);mfHero();const[x,y]=monPos(n),dx=x-S.hx,dy=y-S.hy,dl=Math.hypot(dx,dy)||1;S.face=dx<0?-1:1;
  const fpN=fpHitNow,fpv=fpN?0:fpStrike(dx,dy,shot,tk),fpS=!!(fpN||fpv); /* «Проба боя»: рисованный удар — через сколько мс клинок дойдёт до цели; 0 — прежний удар. Обычно урон считается здесь же, сразу, сдвигается только то, что видно */
  if(fpv&&fpBegin(o,perfect,dx/dl,dy/dl,now,fpv))return true; /* опыт «урон в миг контакта» (переключатель пробы): сейчас только замах, попадание решится, когда клинок дойдёт */
  mfCombo=0; // серии «точно» больше нет
  // попадание видно, когда снаряд долетел: обычная стрела и заряд — 0,14 с, пронзающая — по своей скорости (tk.dl)
  const tf=now+(tk&&tk.dl!==undefined?tk.dl:shot?140:fpv);
  if(shot){if(bow){S.arrows--;if(!(tk&&tk.noArw))FX.push({k:'arw',x0:S.hx,y0:S.hy,x1:x,y1:y,t0:now});if(S.arrows<=0)ammoOut(true)}else{H_().chg-=1;if(H_().chg<1)ammoOut(false);if(!(tk&&tk.noArw))FX.push({k:'bolt',x0:S.hx,y0:S.hy,x1:x,y1:y,t0:now})}hud()}
  const bm=shot?(bow?(elOf(o.m)===0?BOW_ARM:1)*BOW_K:STAFF_K):rng?BOW_NEAR:isDagW()?DAG_K*(amb?surpK():1):1,lb=tk?tk.l:shot?(bow?Lx('Выстрел'):Lx('Заряд')):bow?Lx('Нож'):stf?Lx('Удар посохом'):Lx('Ты бьёшь');
  const trP=!tk&&!shot?trPre(o.m):null; // черты (4г): обычный удар оружием
  if((tk&&tk.pierce)||(shot&&stf))o.m.crush=1;/* магия посоха бьёт сквозь броню */if(bow&&!shot&&!tk&&!S.home.knifeTip){S.home.knifeTip=1;setTimeout(()=>{if(inRaid())say(Lx('Враг вплотную — лучник бьёт ножом.'))},3000)} /* позже обучающих подсказок первого боя, чтобы не затёрлась */const lk=tk?1:linkK(now); /* 6г: Связка — с «следующим ударом ×N» не складывается */const s=strike((tk?1:1+.08*mfCombo)*(tk?tk.k*empK()*clothK():1)*bm*lk*(trP?trP.k:1),lb,o.m,tk&&tk.st);if(!tk&&tgBast)setTimeout(tgWave,40); /* 6д: Мастер приёмов ×1,5; Бастион — волна от автоатаки */
  if(shot&&bow&&!s.miss&&Math.random()<BOW_PICK)o.m.arw=(o.m.arw||0)+1; // ¾ попавших стрел можно подобрать после победы
  // выстрел в погоне: стрела сбивает бегущего к тебе врага с шага (Стража не сбить)
  if(shot&&bow&&!s.miss&&o.m.hp>0&&!o.m.boss&&!(o.m.tripT>now)){const c=CH().find(c=>c.n===n);if(c){o.m.tripT=now+BOW_TRIP_CD*1000;c.w=Math.max(c.w||0,BOW_TRIP);FX.push({k:'mtxt',o,t:Lx('сбит с шага'),col:'#9fd0ff',t0:now+80,up:.45});
    if(!S.home.tripTip){S.home.tripTip=1;hint(Lx('Стрела сбила погоню с шага: враг на полсекунды замер. Стреляй, пока он бежит, — успеешь выстрелить лишний раз.'),Lx('стрела сбивает погоню с шага'))}}}
  if(shot&&elOf(o.m)===0&&!S.home.arwTip){S.home.arwTip=1;hint(Lx('Белая примета — броня: стрелы почти не берут этого врага. Лучше обойти или встретить вплотную другим оружием.'),Lx('белая примета — броня, стрелы вязнут'))}delete o.m.crush;if(tk&&s.miss){const t=TECH.find(x=>x.n===tk.l);if(t&&S.tcd&&!admNoCdOn){S.tcd[t.id]=Math.min(S.tcd[t.id]||0,Date.now()+3000);if(!S.home.tkMissTip){S.home.tkMissTip=1;hint(Lx('Враг увернулся от приёма — приём снова будет готов через 3 с. Ловкие враги (мыши, тени) уворачиваются чаще, оглушённые — никогда.'),Lx('увернулся — приём вернётся через 3 с'))}}}
  if(s.miss){const c=CH().find(c=>c.n===n);if(c&&!RM){if(c.fx===undefined){c.fx=n%W+.5;c.fy=((n/W)|0)+.5}const sd=Math.random()<.5?1:-1;c.fx+=-dy/dl*.3*sd;c.fy+=dx/dl*.3*sd;c.w=Math.max(c.w||0,.15)}}
  if(tk&&!s.miss)sealHit(o,0); // 6в: печать — от удара приёма
  if(!tk&&!s.miss&&tkStepSeal===o.m){tkStepSeal=null;sealHit(o,0)} // после Теневого шага: обычный удар по цели ставит печать
  if(trP)trPost(n,o,s,trP);
  if(!tk)tmHit(o,s); // закалка оружия (4д): только обычная атака
  insHit(o,s,tk,amb); // вставки (4е)
  if(tr2)trPost2(n,o,s,tr2);
  if(tk&&tk.after)tk.after(o,s);mxPassive(o,s);
  if(stf&&!shot&&!tk&&!s.miss&&o.m.hp>0&&!o.m.boss&&(STAND[o.m.id]||0)<.5&&now>=stfKbT){stfKbT=now+STAFF_KB;setTimeout(()=>{const c=mfCellM(o.m);if(c>=0&&inRaid()&&knockMon(c,o,0,1)&&!S.home.stfKbTip){S.home.stfKbTip=1;hint(Lx('Удар посохом отбросил врага — отойди и колдуй. Отбрасывает раз в 6 с; крепких и Стража не сдвинуть.'),Lx('посох отбросил врага — отойди и колдуй'))}},60)}
  if(amb){FX.push({k:'mtxt',o,t:Lx('врасплох!'),col:'#c79dff',t0:now+40,up:.7,big:true});if(!S.home.surpTip){S.home.surpTip=1;hint(Lx('Врасплох! Враг тебя не заметил — первый удар кинжалом в 2,5 раза сильнее. Подкрадись и ударь первым: нажатием на врага или приёмом.'),Lx('врасплох — первый удар ×2,5'))}}
  // враг отлетает чуть назад и на миг замирает (позиция погони сама вернёт его на клетку)
  if(o.m.duel&&!s.miss)fpDuHurt(dx/dl,dy/dl); /* дуэль пробы: отклик противника на попадание — по его паспорту */
  const c=CH().find(c=>c.n===n);if(c&&!s.miss){if(c.fx===undefined){c.fx=n%W+.5;c.fy=((n/W)|0)+.5}const cx=n%W+.5,cy=((n/W)|0)+.5,k=s.cr?.32:.22;
    c.fx=Math.max(cx-.38,Math.min(cx+.38,c.fx+dx/dl*k));c.fy=Math.max(cy-.38,Math.min(cy+.38,c.fy+dy/dl*k));c.w=Math.max(c.w||0,s.cr?.22:.12)}
  if(!s.miss&&!RM){if(fpS)FX.push({k:'fpc',t0:tf,a:fpN?fpN.t0:now,d:s.cr?90:55},{k:'kslide',m:o.m,dx:dx/dl*(s.cr?.17:.13),dy:dy/dl*(s.cr?.17:.13),t0:tf,dur:300,w:1});else mfStop=now+(s.cr?90:55)} /* проба: стоп-кадр, стук и толчок манекена — в миг контакта */
  if(!shot&&!(tk&&tk.noArc)&&!fpN){FX.push({k:'hsw',dx:dx/dl,dy:dy/dl,t0:now,st:fpv?fpPic(fpDir(dx,dy),dx)+1:0});if(!fpv)FX.push({k:'arc',dx:dx/dl,dy:dy/dl,t0:now,cr:!!s.cr})} /* у рисованного удара свой след клинка — второй дуги нет */
  FX.push({k:'mhit',o,t0:tf,miss:!!s.miss,cr:!!s.cr,sp:fpS?[x-dx/dl*.3,y-.05]:null},
    {k:'mtxt',o,t:s.miss?(dgTip(0),Lx('уклон')):s.pop[0]+(s.cr?'!':''),col:s.miss?'#c8d8f0':s.tr?TR_COL:s.st?STV[s.st].c:s.cr?'#ffd36a':'#fff0e0',big:!!s.cr||!!s.st||!!s.tr||mfCombo>=3,t0:tf});if(s.st&&!s.miss)stHitFx(o,s.st,tf);
  if(!s.miss){FX.push({k:'shk',a:s.cr?.7:.35,t0:tf});const P=[];for(let i=0;i<(s.cr?10:6);i++)P.push({vx:dx/dl*(.6+Math.random())+(Math.random()-.5)*1.4,vy:dy/dl*(.6+Math.random())-Math.random()*1.2,c:(o.m.dummy?['#ead9b0','#b58d54','#7c5b35','#d9c79c']:['#fff4e0','#d8463a','#8a1a1a','#e8dcc4'])[i%4]});FX.push({k:'deb',x,y,P,t0:tf})}
  try{navigator.vibrate&&navigator.vibrate(s.cr?45:15)}catch(e){}
  if(o.m.hp<=0){if(o.m.duel)fpDuKill();else mfWin(n);return true}
  return true}
// тап по врагу рядом: никогда не теряется — ранний тап сработает сам, как только оружие готово
function mfTryTap(o){const now=performance.now(),left=mfNext-now;
  if(left<=0){const perfect=mfEng&&-left<=MF_POST&&mfNext>0;return mfHit(o,perfect)}
  if(left<=MF_EARLY){mfBuf={o,perfect:left<=MF_PRE};return true}
  mfCombo=0;FX.push({k:'mcd',t0:now});return false}
function mfWin(n){const o=S.obj[n];if(mfBuf&&mfBuf.o===o)mfBuf=null;if(o&&o.k==='mon'){tgKill(o,n);if(!o.m.dummy&&!o.m.beast)tmKill();insKill(n,o)}
  if(o&&o.m.arw){const g=Math.max(0,Math.min(o.m.arw,QUIVER-(S.arrows||0)));S.arrows=(S.arrows||0)+g;floatTxt(g?Lx('Стрелы подобраны: ')+g:Lx('Колчан полон'),'#e3d3a8');delete o.m.arw}
  S.chasers=CH().filter(c=>c.n!==n);S.ret=RT().filter(r=>r.n!==n);
  F={n,m:o.m,log:[],r:1,over:false,cd:S.cd||(S.cd={}),guard:false,bleed:null,queue:[]};
  win();const d=F&&F.done;if(d)d();hud();save()}
function mfDie(m){if(F)return;mfBuf=null;mfCombo=0;stopMove();
  F={n:-1,m,log:[],r:0,over:false,cd:S.cd||(S.cd={}),guard:false,bleed:null,queue:[]};
  die();const d=F.done;lock=1;FX.push({k:'flash',t0:performance.now()});setTimeout(()=>{lock=0;d()},1300)}
// цифры над героем не наезжают друг на друга: каждая следующая — со сдвигом по времени и вбок
let htxtN=0;const htxtAt=()=>{const now=performance.now();return now+Math.min(2,FX.filter(f=>f.k==='htxt'&&f.t0>now-300).length)*300};const htxtDx=()=>(htxtN++%2?-.32:.3);
// 6г: Связка — множитель обычного удара; с «следующим ударом ×N» не складывается (общее для игры и бота)
function linkK(now){if(!(now<tgLinkT))return 1;tgLinkT=0;if(now<tkNxT){if(tkNxK<1.3)tkNxK=1.3;return 1}return 1.3}
// 6в, Печать Тени: растерянный бьёт мимо через раз (первый удар — мимо). Это не уворот героя
function cfMiss(m){if(!(m.cfT>performance.now()))return false;m.cfN=(m.cfN||0)+1;return m.cfN%2===1}
function mfEnemyHit(n,o){const m=o.m;insTouch();
  {if(cfMiss(m)){mfHero();const[x,y]=monPos(n);FX.push({k:'mlg',o,dx:S.hx-x,dy:S.hy-y,t0:performance.now()},{k:'htxt',dx:htxtDx(),t:Lx('мимо'),col:'#c8a0ff',t0:htxtAt()});return}}
  if(techDef(n,o)){tgBastHit();return}if(!m.beast)S.lastBy=m.name;const z=dmgHero(m,techGuard()),now=htxtAt();mfHero();const[x,y]=monPos(n);
  FX.push({k:'mlg',o,dx:S.hx-x,dy:S.hy-y,t0:performance.now()});
  if(z.dodge){FX.push({k:'htxt',dx:htxtDx(),t:Lx('уклон'),col:'#c8d8f0',t0:now});dgTip(1);if(!m.dummy){tgCritSet();tgGhost()}return}tgHurt(z);if(!m.dummy){tmArmHit(o);if(z.bk)insBlk(o)} // «Пепельная закалка» брони: ударивший вплотную загорается
 
  if(z.otp)fxBlock(n,TR_COL,0);else if(techGuard())fxBlock(n,'#ffd23a',0);else if(z.bk)fxBlock(n,'#9cc2f0',0); /* «Ответ»: блок цветом черты — следующий удар будет критом */
  /* баклер: удар, принятый в «Обороне», сразу готовит «Толчок» — не чаще раза за одну «Оборону» (бесконечного оглушения нет) */
  if(techGuard()&&!tkBkU&&shKind()==='b'&&S.tcd&&S.tcd.bash>Date.now()){tkBkU=1;S.tcd.bash=0;FX.push({k:'htxt',dx:htxtDx(),t:Lx('Толчок готов'),col:'#ffe29a',t0:now+300})}
  if(techGuard()){const v=tv('guard');if(v===1){tkGdN++;nxSet(1+.15*Math.min(4,tkGdN),5000);FX.push({k:'htxt',dx:htxtDx(),t:'+'+Math.min(60,15*tkGdN)+'%',col:'#ffe29a',t0:now+150})}
    // «Шипы»: 20% удара (до Обороны) — обратно
    if(v===0){const r=Math.max(1,Math.round(z.d/.3*.2));o.m.hp-=r;FX.push({k:'mtxt',o,t:'−'+r,col:'#ffe29a',t0:now+120});if(o.m.hp<=0){const h=H_();h.hp-=z.d;tgSave(h);hud();if(h.hp<=0){mfDie(m);return}mfWin(n);return}}} // враг пал от шипов: свой удар он всё же нанёс
  const h=H_();h.hp-=z.d;tgSave(h);tgBastHit();FX.push({k:'htxt',dx:htxtDx(),t:'−'+z.d+(z.cr?'!':''),col:z.cr?'#ffd36a':'#ff5a4f',t0:now},{k:'edge',t0:now},{k:'hhit',t0:performance.now()},{k:'shk',a:z.cr?.6:.25,t0:performance.now()});
  if(z.bk)FX.push({k:'htxt',dx:htxtDx(),t:Lx('блок'),col:'#9cc2f0',t0:now+120});
  try{navigator.vibrate&&navigator.vibrate(z.cr?70:30)}catch(e){}
  hud();if(h.hp<=0)mfDie(m);else save()} /* каждый удар по герою записан: перезагрузка здоровье не возвращает */
// нажатие по врагу на карте: рядом — удар, далеко — герой идёт к нему
// лук и посох: враг вне выстрела — первое нажатие только выбирает цель, второе по ней же — герой идёт (решение автора)
let rngSel=null;
function mfTap(n){const o=S.obj[n];if(!o||o.k!=='mon'||fpMan())return;mfTgt=o.m; /* проба, ручной удар: нажатие на врага не бьёт и не ведёт к нему */
  if(mfCan(n)){rngSel=null;mfTryTap(o);return}
  if(isRng()&&!mfNear(n)&&rngSel!==o.m){rngSel=o.m;const now=performance.now();FX.push({k:'mtxt',o,t:Lx('цель'),col:'#ffe29a',t0:now,up:.2});
    const no=isBow()?!(S.arrows>0):(H_().chg||0)<1;if(no){if(now>mfSayT){mfSayT=now+3000;say(isBow()?Lx('Стрелы кончились — бей ножом вплотную. Нажми на врага ещё раз, чтобы подойти.'):Lx('Заряды кончились — новый набирается сам за несколько секунд. Нажми на врага ещё раз, чтобы подойти.'),isBow()?Lx('Стрел нет — только нож, вплотную.'):Lx('Зарядов нет — подожди пару секунд.'))}}
    else if((S.home.selTip||0)<3&&now>mfSayT){S.home.selTip=(S.home.selTip||0)+1;mfSayT=now+3000;say(Lx('Цель выбрана, но она далеко или за преградой. Нажми на врага ещё раз — герой подойдёт и выстрелит, как только сможет.'),Lx('Цель далеко — нажми ещё раз, подойду.'))}return}
  rngSel=null;
  {mfAggro(n);const pth=tapPath(n);if(pth){tpath=pth;tpath.t=0;tpath.goal=n}}}
// кнопка «Удар»: бьёт выбранную цель; если её нет рядом — ближайшего врага; если рядом никого — идёт к выбранной цели
function mfAtk(){if(!inRaid()||!MF()||busy()||F)return false;if(fpMan())return fpPress();
  let n=mfCellM(mfTgt);
  if(n<0||!mfCan(n)){const k=mfNearest(true);if(k>=0){n=k;mfTgt=S.obj[k].m}}
  if(n<0){const now=performance.now();FX.push({k:'mcd',t0:now});if(now>mfSayT){mfSayT=now+2500;const b=arBoss(),bx=b?b.n%W:0,by=b?(b.n/W)|0:0;{const ar=b&&arShield(b.n)&&Math.abs(bx-S.px)+Math.abs(by-S.py)<=2;say(ar?Lx('Стража не достать снаружи круга пепла. Шагни в круг, чтобы сражаться.'):Lx('Рядом нет врага. Нажми на врага на карте, чтобы выбрать цель, — герой подойдёт сам.'),ar?Lx('Стража бьют только в круге пепла.'):Lx('Рядом пусто — нажми на врага.'))}}return false}
  if(!mfCan(n)){mfTap(n);return true}
  return mfTryTap(S.obj[n])}
// упёрся во врага на ходу — первый удар
function mfBump(n){const o=S.obj[n];if(!o||o.k!=='mon')return;
  if(S.seen[n]!==2)say(Lt`Из тумана выходит враг «${o.m.name}»!`);
  mfAggro(n);if(performance.now()>=mfNext&&!fpMan())mfHit(o,false)}
// каждый кадр: враги рядом замахиваются и бьют; запомненный тап срабатывает, когда оружие готово
/* очередь на атаку (решение владельца 2026-12-16: «когда врагов больше трёх — не успеваешь»): бьют героя одновременно не больше ATK_MAX,
   остальные ждут в шаге от него без замаха. Место держит тот, кто уже вплотную; остальные — по близости к герою. Страж бьёт всегда и места не занимает */
const ATK_MAX=f=>f<=5?2:3;
let atkFull=false;
function atkTok(){const L=[];mfHero();
  for(let n=0;n<W*H;n++){const o=S.obj[n];if(!o||o.k!=='mon')continue;const m=o.m;if(m.boss||m.dummy||!(m.agg||isChasing(n))){m.tok=0;continue}
    const[x,y]=monPos(n),d=Math.hypot(x-S.hx,y-S.hy);L.push([m,d<=MF_REACH&&m.tok?0:1,d])}
  L.sort((a,b)=>a[1]-b[1]||a[2]-b[2]);const k=ATK_MAX(S.floor||1);L.forEach(([m],i)=>m.tok=i<k?1:0);atkFull=L.length>k}
// настоящая пауза (блок «Сроки», владелец 2026-12-18): пока открыто окно, меню или сумка — стоит всё: замахи, состояния врагов, стойки, перезарядки, зелья
let wpP=0,wpD=0;
const worldPaused=()=>inRaid()&&MF()&&!F&&(coachOn||!$('#dlg').hidden||!$('#pick').hidden||!$('#load').hidden||!$('#title').hidden);
function worldPause(){if(worldPaused()){if(!wpP){wpP=performance.now();wpD=Date.now()}return}if(!wpP)return;const dt=performance.now()-wpP,dd=Date.now()-wpD;wpP=0;if(dt>=30)shiftTimes(dt,dd)}
const TM_MK=['at','wu','stunT','slowT','pinT','sund','blindT','helpT','tripT','chCd','drT','sus','cfT','wkT','surp','ashT','anvT','_stT'];
function shiftTimes(dt,dd){const MK=TM_MK;
  for(const o of S.obj||[]){if(!o||o.k!=='mon')continue;const m=o.m;for(const k of MK)if(m[k])m[k]+=dt;if(m.bl&&m.bl.next)m.bl.next+=dt;if(m.brn&&m.brn.next)m.brn.next+=dt;if(m.ch){m.ch.t0+=dt;m.ch.end+=dt}}
  const sh=x=>x?x+dt:x;tkDodgeT=sh(tkDodgeT);tkDrT=sh(tkDrT);tkNxT=sh(tkNxT);tkSgT=sh(tkSgT);tkArmT=sh(tkArmT);tkExR=sh(tkExR);tkGuard=sh(tkGuard);tkParry=sh(tkParry);tkWall=sh(tkWall);tkAmbT=sh(tkAmbT);trQuietT=sh(trQuietT);trOtpCd=sh(trOtpCd);trRubT=sh(trRubT);tkHide=sh(tkHide);tkS2=sh(tkS2);mfNext=sh(mfNext);chgT=sh(chgT);tgSlayT=sh(tgSlayT);tgGhostT=sh(tgGhostT);tgGhostCd=sh(tgGhostCd);tgBastCd=sh(tgBastCd);tgWindT=sh(tgWindT);tgMsCd=sh(tgMsCd);tgAsh.forEach(a=>a.t+=dt);tgMsU.forEach(u=>u.t+=dt);tgLinkT=sh(tgLinkT);tgFirstT=sh(tgFirstT);tgFightOff=sh(tgFightOff);tgStand.still=sh(tgStand.still);tgStand.cd=sh(tgStand.cd);stfKbT=sh(stfKbT);brkT=sh(brkT);
  for(const B of [S.bf,S.tcd])if(B)for(const k in B)if(B[k]>0)B[k]+=dd;if(S.pcdT)S.pcdT+=dd}
/* Время и сохранение (поиск лазеек, 2026-12-20): перезагрузка и сворачивание игры — пауза, а не подарок.
   В сохранение пишутся «сейчас» по часам страницы и таймеры героя; при загрузке всё сдвигается на разницу часов:
   остаток оглушения, перезарядок, защиты и ловушек — тот же, что был. Старое сохранение без времени — состояния врагов снимаются. */
function tmKeep(){if(!S||!inRaid()||!S.t)return;try{S.tm={pn:performance.now(),
  a:[tkDodgeT,tkDrT,tkNxT,tkSgT,tkArmT,tkExR,tkGuard,tkParry,tkWall,tkAmbT,tkHide,tkS2,mfNext,tgSlayT,tgGhostT,tgGhostCd,tgBastCd,tgWindT,tgMsCd,tgLinkT,tgFirstT,tgFightOff,stfKbT,brkT,trRoot,trStun],
  n:[tgSlayN,tgCrit,tgBast,tgEmp,tgEmpU,tkUseN,tkNxK,tkGdN,tkHideV,tkArmV,tgFightN,tgFightOn,tgFirstN],st:tgStand,ms:tgMsU,tz:tzObj===S.obj&&TZ.length?TZ:undefined}}catch(e){}}
function tmBack(){const o=S.tm,now=performance.now();
  if(!o||!o.a){for(const q of S.obj||[])if(q&&q.k==='mon'){const m=q.m;for(const k of TM_MK)if(m[k])m[k]=0;delete m.ch;if(m.bl)m.bl.next=now+1000;if(m.brn)m.brn.next=now+1000}return}
  try{[tkDodgeT,tkDrT,tkNxT,tkSgT,tkArmT,tkExR,tkGuard,tkParry,tkWall,tkAmbT,tkHide,tkS2,mfNext,tgSlayT,tgGhostT,tgGhostCd,tgBastCd,tgWindT,tgMsCd,tgLinkT,tgFirstT,tgFightOff,stfKbT,brkT,trRoot,trStun]=o.a;
    [tgSlayN,tgCrit,tgBast,tgEmp,tgEmpU,tkUseN,tkNxK,tkGdN,tkHideV,tkArmV,tgFightN,tgFightOn,tgFirstN]=o.n;if(o.st)tgStand=o.st;tgMsU=o.ms||[];TZ=o.tz||[];tzObj=S.obj}catch(e){}
  shiftTimes(now-o.pn,Math.max(0,Date.now()-(S.ts||Date.now())));trShift(now-o.pn)}
// свернул игру — время боя стоит: перезарядки приёмов и зелий не истекают в фоне (на телефоне часы страницы могут стоять, а обычные — идти: сдвигаем каждые на своё)
// сворачивание = пауза (поиск лазеек, 2026-12-20). Игра живёт от кадров: свернули, заснул телефон, вкладка заморожена — кадров нет.
// Первый же кадр после перерыва дольше секунды сдвигает все сроки на длину перерыва. Один механизм на все случаи, от событий браузера не зависит.
let gapP=0,gapD=0;
function gapTick(){const p=performance.now(),d=Date.now(),dp=p-gapP,dd=d-gapD,was=gapP;gapP=p;gapD=d;
  if(!was||(dp<1000&&dd<1000)||!S||!inRaid()||!S.t||window.__sync)return; /* __sync — бот со своими часами */if(!wpP)shiftTimes(Math.max(0,dp),Math.max(0,dd));trShift(Math.max(0,dp))}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S&&inRaid()&&S.t)save()});
window.addEventListener('pagehide',()=>{if(S&&inRaid()&&S.t)save()});
function mapFightTick(){
  worldPause();if(!inRaid()||!MF()||busy()||F)return;const now=performance.now();let eng=false;techTick(now);if(F||busy())return;atkTok();
  for(let n=0;n<W*H;n++){const o=S.obj[n];if(!o||o.k!=='mon'||o.m.duel)continue;const m=o.m;if(m.at&&Math.abs(m.at-now)>5000)m.at=m.wu=0;
    if(m.stunT&&m.stunT>now){m.wu=0;if(m.ch)delete m.ch;/* оглушение срывает и рывок */if(m.at)m.at=Math.max(m.at,m.stunT+wuMs(m)+100);if((m.agg||isChasing(n))&&mfNear(n))eng=true;continue}
    if(m.boss&&arCharge(n,o,now)){eng=true;if(F||busy())return;continue} // рывок Стража: замах или бросок
    if(m.id==='mimic'&&mmLunge(n,o,now)){eng=true;if(F||busy())return;continue} // выпад мимика
    if(!(m.agg||isChasing(n))||!mfNear(n)){if(m.wu&&!m.dummy)tgCritSet(); /* 6г: ушёл из-под начатого замаха */m.at=0;m.wu=0;continue}
    eng=true;if(m.dummy||(!m.boss&&!m.tok)){m.at=0;m.wu=0;continue}if(!m.boss&&now<tgGhostT){m.wu=0;continue} // 6д: Призрак — враги потеряли героя // манекен не бьёт; без места в очереди — ждёт
    if(!m.at){m.at=now+Math.max(PACE().first,wuMs(m)+60);                       // подошёл — короткая пауза перед первым ударом
      if(!S.home.mfTip){S.home.mfTip=1;hint(Lx('Враг рядом! Отпусти поле ходьбы — герой встанет и будет бить сам. Нажми на врага — ударит его. Красный «!» над врагом — сейчас ударит, можно отойти.'),Lx('враг рядом — отпусти поле или нажми на врага'))}}
    if(!m.wu&&now>=m.at-wuMs(m))m.wu=now;            // замах: видно красную метку
    if(now>=m.at){m.wu=0;m.at=now+(m.slowT>now?slowStretch(monCd(m)*1000,m.slowT-now):monCd(m)*1000);mfEnemyHit(n,o);if(F||busy())return}}
  mfEng=eng;if(!eng&&now>mfNext+1500)mfCombo=0;mfAuto(now);
  if(mfBuf&&now>=mfNext){const b=mfBuf;mfBuf=null;const n=mfCell(b.o);if(n>=0&&mfCan(n))mfHit(b.o,b.perfect&&eng)}
  // с луком герой идёт к цели только до выстрела: враг в дальности и на виду — стоп и выстрел
  if(isRng()&&tpath&&tpath.goal>=0){const g=tpath.goal,o=S.obj[g];if(o&&o.k==='mon'&&!mfNear(g)&&mfCan(g)){tpath=null;stopMove();mfTryTap(o)}}}
// смещение героя при замахе (используется при рисовании героя)
function mfHeroOff(){{const j=FX.find(f=>f.k==='hjump');if(j){const q=(performance.now()-j.t0)/j.dur;if(q>=0&&q<1){const[dx,dy,lf]=RM?[0,0,0]:jumpOff(j,q);return[dx*CS,(dy-lf)*CS]}}}const f=FX.find(f=>f.k==='hsw');if(!f||RM||f.st)return[0,0];const q=(performance.now()-f.t0)/150;if(q<0||q>1)return[0,0];const e=Math.sin(q*Math.PI)*.26;return[f.dx*e*CS,f.dy*e*CS]}
const keenWM=new WeakMap();function keenSil(sp){let c=keenWM.get(sp);if(!c){c=document.createElement('canvas');c.width=sp.width;c.height=sp.height;const g=c.getContext('2d');g.drawImage(sp,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#ffcf7a';g.fillRect(0,0,c.width,c.height);keenWM.set(sp,c)}return c}
// рисование поверх карты: полоски здоровья, замах врага, вспышки, дуга, осколки, цифры, кольцо ритма
function mfDraw(ox,oy,ts){
  if(!MF())return;const now=performance.now(),u=Math.max(2,Math.round(CS/22)),HX=ox+(ax+.5)*CS,HY=oy+(ay+.5)*CS;
  // кольцо под героем: заполняется, пока оружие перезаряжается; полное — оружие готово
  if(mfEng||now<mfNext){const left=mfNext-now,cd=heroCd()*1000,rx=CS*.42,ry=CS*.15,cy=HY+CS*.36;ctx.save();ctx.lineWidth=Math.max(2,u*.8);
    if(left>0){ctx.strokeStyle='rgba(255,226,154,.28)';ctx.beginPath();ctx.ellipse(HX,cy,rx,ry,0,0,7);ctx.stroke();ctx.strokeStyle='rgba(255,226,154,.75)';ctx.beginPath();ctx.ellipse(HX,cy,rx,ry,0,-Math.PI/2,-Math.PI/2+(1-left/cd)*Math.PI*2);ctx.stroke()}
    else if(mfEng){ctx.strokeStyle='rgba(255,226,154,.45)';ctx.beginPath();ctx.ellipse(HX,cy,rx,ry,0,0,7);ctx.stroke()}
    ctx.restore()}
  mfAtkUi(now);techUi();fxAura(HX,HY,now);
  for(let n=0;n<W*H;n++){const o=S.obj[n];if(!o||o.k!=='mon'||S.seen[n]!==2)continue;const m=o.m,kb=kbOff(m),[fx0,fy0]=monPos(n),fx=fx0+kb[0],fy=fy0+kb[1],X=ox+(fx-.5)*CS,Y=oy+(fy-.5)*CS;
    if(isBow()&&!S.surf&&Math.hypot(fx0-S.hx,fy0-S.hy)>lightR()+.3&&bowSee(n)){const sp=sprite(skOf(m),monV(m)),sl=keenSil(sp),o2=Math.max(1,Math.round(CS/40));ctx.save();ctx.globalAlpha=.55+.2*Math.sin(now/260);
      const[gx,gy,gs]=figBox(skOf(m),monV(m),X,Y,figK(m));for(const[dx,dy]of D4)ctx.drawImage(sl,gx+dx*o2,gy+dy*o2,gs,gs);ctx.globalAlpha=.85;ctx.drawImage(sp,gx,gy,gs,gs);ctx.restore()} // «Зоркий глаз»: враг в темноте обведён — лучник его различает
    if(m===mfTgt){const L=CS*.22,a=CS*.04,b=CS*.96,pulse=.75+.25*Math.sin(now/180);ctx.save();ctx.strokeStyle=`rgba(255,214,80,${pulse})`;ctx.lineWidth=Math.max(2,u);ctx.beginPath();
      for(const[x0,y0,sx,sy]of[[a,a,1,1],[b,a,-1,1],[a,b,1,-1],[b,b,-1,-1]]){ctx.moveTo(X+x0,Y+y0+sy*L);ctx.lineTo(X+x0,Y+y0);ctx.lineTo(X+x0+sx*L,Y+y0)}ctx.stroke();ctx.restore()}
    if(m.wu){const q=Math.min(1,(now-m.wu)/wuMs(m));ctx.fillStyle=`rgba(230,40,30,${.3+.3*q})`;ctx.beginPath();ctx.ellipse(X+CS/2,Y+CS*.86,CS*(.3+.18*q),CS*(.11+.06*q),0,0,7);ctx.fill();
      if(!RM){ctx.save();ctx.globalAlpha=.55*q;ctx.filter='sepia(1) saturate(6) hue-rotate(-40deg) brightness(1.2)';monFig(m,X,Y);ctx.restore()}
      } // «!» замаха — первым в ряду значков над полоской (fxStates)
    fxMarks(m,X,Y,now);
    // метки врага (рисунок владельца 2026-12-18): [череп опасности][полоска здоровья — всегда, и у ещё не напавших], над полоской — мини-символы состояний; череп только у опасных (оранжевый) и смертельных (красный, мигает)
    // бой, шаг 4 (2026-12-18): метки крупнее — полоска ~4 pt (была 2), череп — значок ~18 pt: белый череп в цветном круге (оранжевый «опасный», красный мигающий «смертельный»), слева от полоски по центру
    {const bh=mkBarH(),[bx,by,bw]=mkBar(m,X,Y),k=Math.max(0,m.hp/m.max),[hbx,hby,hbs]=figBox('hero',0,HX-CS/2,HY-CS/2,FIG_KH),onHero=bx<hbx+hbs*.7&&bx+bw>hbx+hbs*.3&&by<hby+hbs*.95&&by+bh>hby;ctx.save();if(onHero)ctx.globalAlpha=.45; // враг под героем: полоска не закрывает героя

      {const z=danger(m,true);if(!fpOn&&z.q0<TRIV&&z.q<DQ_HARD&&m!==execMark(now)){const dd=z.q<DQ_DEAD,us=Math.max(2,Math.round(CS/20)),on=!dd||(now/300|0)%2,
        P={k:'#120a0c',c:dd?(on?'#ff3a2a':'#8a1410'):'#ff9a3a',w:'#f4ecdc',d:'#1a0707'};
        pxStamp(ctx,STA_SKULL,P,Math.round(bx-us*9-2),Math.round(by+bh/2-us*4.5),us)}}
      ctx.fillStyle='#120a0c';ctx.fillRect(bx-1,by-1,bw+2,bh+2);ctx.fillStyle='#3a1414';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle='#e0483a';ctx.fillRect(bx,by,Math.round(bw*k),bh);
      ctx.fillStyle='rgba(255,220,200,.35)';ctx.fillRect(bx,by,Math.round(bw*k),1); // блик сверху — пиксельный объём
      // топор с «Казнью»: метка трети на полоске; над тем, кого можно добить, — череп
      if(execOpen()){ctx.fillStyle='#fff4e0';ctx.fillRect(bx+Math.round(bw/3),by-1,Math.max(1,u>>1),bh+2)}ctx.restore()}
    fxStates(m,X,Y,now);
    if(m===execMark(now)){const pl=(now/160|0)%2,[bx,by]=mkBar(m,X,Y);{const us=Math.max(2,Math.round(u*1.4));pxStamp(ctx,SKULL,{k:'#2a0606',w:pl?'#ff5a4f':'#fff0e0'},Math.round(bx-us*5-2),Math.round(by+mkBarH()/2-us*2.5),us)}}}
  fxHeroCh(HX,HY,now);
  const txt=(t,X,Y,p,sz,col)=>{ctx.save();ctx.globalAlpha=p>.65?Math.max(0,(1-p)/.35):1;ctx.font=`800 ${Math.round(CS*sz)}px "Alegreya Sans",sans-serif`;ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.fillStyle=col;ctx.strokeText(t,X,Y);ctx.fillText(t,X,Y);ctx.restore()};
  // 6в (владелец 2026-12-18): на экране одно слово за раз — самое свежее; цифры урона и лечения не считаются
  const isW=f=>(f.k==='mtxt'||f.k==='htxt')&&!/^[−+\-]?\d/.test(f.t);let wTop=null;for(const f of FX)if(isW(f)&&now>=f.t0&&now-f.t0<1000&&(!wTop||f.t0>=wTop.t0))wTop=f;
  for(const f of FX){const p=(now-f.t0)/1000;if(p<0)continue;
    if(f.k==='sfl'&&p<.34){const n=mfCell(f.o);if(n>=0){const[fx,fy]=monPos(n),cx=ox+fx*CS-CS*.5+CS/2,cy=oy+fy*CS-CS*.5+CS/2,r=CS*(.32+p*1.3),a=1-p/.34,uu=PXU();ctx.save();ctx.globalAlpha=a;for(let i=0;i<20;i++){const an=i/20*Math.PI*2;pxDotQ(ctx,cx+Math.cos(an)*r,cy+Math.sin(an)*r*.8,i%2?f.c:'#fff6e0',uu,i%2?2:1)}ctx.restore()}}
    if(f.k==='mhit'&&p<.35){const n=mfCell(f.o);if(n<0)continue;const[fx,fy]=monPos(n),X=ox+(fx-.5)*CS,Y=oy+(fy-.5)*CS;
      const fl=f.sp?.07:.16,kb=f.sp?kbOff(f.o.m):[0,0]; /* рисованный удар: вспышка короче, чтобы клинок был виден в кадре контакта, и идёт вместе с толчком манекена */
      if(!f.miss&&p<fl){ctx.save();ctx.globalAlpha=.9*(1-p/fl);ctx.filter='brightness(3) saturate(0)';monFig(f.o.m,X+kb[0]*CS,Y+kb[1]*CS);ctx.restore()}
      if(f.sp){if(!f.miss&&p<.14){const uu=PXU(),big=p<.04,r=Math.max(uu,Math.round(CS*(big?.27:.2*(1-(p-.04)/.1))/uu)*uu),w=big?2*uu:uu,d=Math.round(r*.55/uu)*uu,cx=Math.round(ox+f.sp[0]*CS),cy=Math.round(oy+f.sp[1]*CS);ctx.fillStyle='#fff6e0';ctx.fillRect(cx-r,cy-w,2*r,2*w);ctx.fillRect(cx-w,cy-r,2*w,2*r);if(big){ctx.fillStyle='#ffd98a';for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])ctx.fillRect(cx+a*d-uu,cy+b*d-uu,2*uu,2*uu)}}} /* искра контакта: два кадра крупная, потом гаснет */
      else if(!RM){const q=Math.min(1,p/.14),a=1-p/.35;ctx.save();ctx.strokeStyle=f.miss?`rgba(200,216,240,${a*.7})`:`rgba(255,244,220,${a})`;ctx.lineWidth=f.cr?6:4;ctx.lineCap='round';ctx.beginPath();
        const sx=X+CS*.12,sy=Y+CS*.16,ex=X+CS*.88,ey=Y+CS*.84;ctx.moveTo(sx,sy);ctx.lineTo(sx+(ex-sx)*q,sy+(ey-sy)*q);ctx.stroke();
        if(f.cr){ctx.beginPath();ctx.moveTo(ex,sy);ctx.lineTo(ex+(sx-ex)*q,sy+(ey-sy)*q);ctx.stroke()}ctx.restore()}}
    // дуга оружия от героя в сторону врага
    if(f.k==='arc'&&p<.18&&!RM){const a0=Math.atan2(f.dy,f.dx),q=p/.18,cx=HX+f.dx*CS*.2,cy=HY+f.dy*CS*.2;ctx.save();ctx.strokeStyle=`rgba(255,250,235,${.9*(1-q)})`;ctx.lineWidth=f.cr?7:5;ctx.lineCap='round';ctx.beginPath();ctx.arc(cx,cy,CS*.55,a0-1.1+q*.6,a0-1.1+q*.6+1.3);ctx.stroke();ctx.restore()}
    // летящая стрела от героя к врагу
    if(f.k==='boom'&&p>=0&&p<.35){const q=p/.35,X=ox+f.x*CS,Y=oy+(f.y-.1)*CS,r=CS*(.4+q*1.1);ctx.save();ctx.globalAlpha=1-q;const g=ctx.createRadialGradient(X,Y,1,X,Y,r);g.addColorStop(0,'rgba(255,240,200,1)');g.addColorStop(.4,'rgba(255,140,40,.9)');g.addColorStop(1,'rgba(200,40,10,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(X,Y,r,0,7);ctx.fill();ctx.restore()}
    if(f.k==='bolt'&&p<.2){const q=p/.2,x=f.x0+(f.x1-f.x0)*q,y=f.y0+(f.y1-f.y0)*q,X=ox+x*CS,Y=oy+(y-.15)*CS,r=CS*.16;
      ctx.save();const g=ctx.createRadialGradient(X,Y,1,X,Y,r*2);g.addColorStop(0,'rgba(235,225,255,1)');g.addColorStop(.35,'rgba(170,130,255,.9)');g.addColorStop(1,'rgba(120,80,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(X,Y,r*2,0,7);ctx.fill();ctx.restore()}
    // пиксельные осколки
    if(f.k==='deb'&&p<.5){const g=CS*.1;ctx.save();ctx.globalAlpha=1-p/.5;for(const d of f.P){ctx.fillStyle=d.c;ctx.fillRect(Math.round(ox+(f.x+d.vx*p)*CS),Math.round(oy+(f.y-.1+d.vy*p+2.4*p*p)*CS),Math.max(2,g*.5*(d.s||1)|0),Math.max(2,g*.5*(d.s||1)|0))}ctx.restore()}
    // враг рвётся вперёд, когда бьёт
    if(f.k==='mlg'&&p<.2&&!RM){const n=mfCell(f.o);if(n<0)continue;const[fx,fy]=monPos(n),l=Math.hypot(f.dx,f.dy)||1,e=Math.sin(p/.2*Math.PI)*.28,X=ox+(fx-.5+f.dx/l*e)*CS,Y=oy+(fy-.5+f.dy/l*e)*CS;ctx.save();ctx.globalAlpha=.85;monFig(f.o.m,X,Y);ctx.restore()}
    // герой краснеет от удара
    if(f.k==='hhit'&&p<.2){ctx.save();ctx.globalAlpha=.6*(1-p/.2);ctx.filter='sepia(1) saturate(8) hue-rotate(-40deg)';drawFig('hero',0,HX-CS/2,HY-CS/2,FIG_KH);ctx.restore()}
    if(f.k==='sburst')fxSealBurst(f,p,ox,oy);if(f.k==='rjump')fxReapJump(f,p,ox,oy);fxLeg(f,p,ox,oy,HX,HY,now);
    if(isW(f)&&f!==wTop)continue;
    if(f.k==='mtxt'&&p<1){const n=mfCell(f.o),pos=n>=0?monPos(n):f.pos;if(!pos)continue;f.pos=pos;txt(f.t,ox+pos[0]*CS,oy+(pos[1]-.55-(f.up||0))*CS-p*CS*.75,p,f.big?.46:.36,f.col)}
    if(f.k==='htxt'&&p<1)txt(f.t,ox+(ax+.5+(f.dx||.3))*CS,oy+(ay-.05)*CS-p*CS*.7,p,f.sz||.34,f.col);
    // новый уровень: золотой пиксельный столб и искры над героем (бой не останавливается)
    if(f.k==='lvl'&&p<1.2){const a=p<.15?p/.15:Math.max(0,1-(p-.15)/1.05),g=Math.max(2,Math.round(CS/12));ctx.save();ctx.globalAlpha=a*.55;ctx.fillStyle='#ffd65a';
      ctx.fillRect(Math.round(HX-CS*.28),Math.round(HY-CS*2.6),Math.round(CS*.56),Math.round(CS*2.9));ctx.globalAlpha=a*.9;ctx.fillStyle='#fff3c4';ctx.fillRect(Math.round(HX-CS*.08),Math.round(HY-CS*2.6),Math.round(CS*.16),Math.round(CS*2.9));
      for(let i=0;i<10;i++){const sx=HX+((i*37)%11-5)*CS*.09,sy=HY+CS*.3-((p*1.6+i*.13)%1.2)*CS*2.2;ctx.globalAlpha=a;ctx.fillStyle=i%3?'#ffd65a':'#fff3c4';ctx.fillRect(Math.round(sx),Math.round(sy),g,g)}
      ctx.globalAlpha=a*.8;ctx.strokeStyle='#ffd65a';ctx.lineWidth=g;ctx.beginPath();ctx.ellipse(HX,HY+CS*.36,CS*(.4+p*.5),CS*(.14+p*.18),0,0,7);ctx.stroke();ctx.restore()}
    if(f.k==='mcd'&&p<.3){ctx.save();ctx.strokeStyle=`rgba(200,200,200,${.6*(1-p/.3)})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(HX,HY+CS*.36,CS*(.42+p*.4),CS*(.15+p*.14),0,0,7);ctx.stroke();ctx.restore()}}
  fxDrawKit(ox,oy,now,HX,HY)}
// поле ходьбы (блок «Поле ходьбы», идея Мины, владелец 2026-12-18) — на месте «Удара», тот же центр.
// Правило навсегда: ведёшь пальцем по полю — герой идёт и не бьёт; отпустил — стоит и бьёт сам (автоатака).
// Само поле не бьёт: не заметившего врага бьёшь сам — нажатием на него или приёмом. Кольцо по краю — готовность оружия.
const atkB=$('#atkB');const PAD_R=30,PAD_DZ=7;let padP=null;
function mfAtkUi(now){if(atkB.hidden)return;{const wk=wKind()||'sword';if(atkB._bw!==wk){atkB._bw=wk;atkB._st='';
    atkB.innerHTML='<i class="pd"><svg viewBox="0 0 92 92" shape-rendering="crispEdges"><path d="M42 12h8v4h-8zM38 16h4v4h-4zM50 16h4v4h-4zM38 72h4v4h-4zM50 72h4v4h-4zM42 76h8v4h-8zM12 42h4v8h-4zM16 38h4v4h-4zM16 50h4v4h-4zM72 38h4v4h-4zM72 50h4v4h-4zM76 42h4v8h-4z"/></svg></i><span class="kn">'+tkImg({id:'atk_'+wk})+'</span>'}}
  const left=mfNext-now,cd=heroCd()*1000,p=left>0?1-left/cd:1,st=''+Math.round(p*50);if(atkB._st===st)return;atkB._st=st;atkB.style.setProperty('--p',(p*100).toFixed(1)+'%')}
function padSet(e){const r=atkB.getBoundingClientRect(),dx=e.clientX-(r.left+r.right)/2,dy=e.clientY-(r.top+r.bottom)/2,l=Math.hypot(dx,dy),kn=atkB.querySelector('.kn');
  if(l<PAD_DZ){mv.x=mv.y=0}else{const k=Math.min(1,.35+(l-PAD_DZ)/(PAD_R-PAD_DZ)*.65)/l;mv.x=dx*k;mv.y=dy*k}fpPadSeen();
  const c=Math.min(1,22/(l||1));if(kn)kn.style.transform=`translate(${Math.round(dx*c)}px,${Math.round(dy*c)}px)`}
function padEnd(e){if(e&&e.pointerId!==padP)return;const tp=fpPadUp(e);padP=null;ctlPendGo();mv.x=mv.y=0;mvT=performance.now();atkB.classList.remove('dr');const kn=atkB.querySelector('.kn');if(kn)kn.style.transform='';if(padFl){padFl=false;padHome()}if(tp)fpPress()} /* проба, режим «касание»: короткое касание поля ходьбы — удар */
atkB.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false}); /* страница не прокручивается и не обновляется */
atkB.addEventListener('pointerdown',e=>{e.preventDefault();if(padP!==null||busy())return;padP=e.pointerId;tpath=null;farGoal=null;atkB.classList.add('dr');try{atkB.setPointerCapture(e.pointerId)}catch(_){}if(CTL.m!=='old')padMove(e);padSet(e)});
atkB.addEventListener('pointermove',e=>{if(e.pointerId===padP)padSet(e)});
['pointerup','pointercancel','lostpointercapture'].forEach(t=>atkB.addEventListener(t,padEnd));
['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,e=>{if(padP!==null&&e.pointerId===padP)padEnd(e)},true)); // страховка: отпустил палец где угодно — поле свободно
// автоатака с остановки (решение владельца 2026-12-16): герой стоит ≥0,2 с — бьёт сам, как только оружие готово, без бонуса ритма.
// Только выбранную цель или врагов, которые о тебе знают (гонятся, напали): спящих не будит, засада кинжалом — за игроком.
const AUTO_SETTLE=200;let mvT=0;
const heroMoving=()=>!!(tpath||drag||padP!==null||mv.x||mv.y||Object.keys(keys).length);
function mfAuto(now){if(window.__noAuto||fpMan()||fpDuOver())return; /* выключатель только для точных проверок боя в тестах */if(heroMoving()){mvT=now;return}if(now<tgGhostT)return; /* Призрак: автоатака по потерявшим не бьёт */if(now-mvT<(fpOn?fpSettle():AUTO_SETTLE)||mfBuf||tkQ||now<mfNext)return;
  let n=mfCellM(mfTgt);if(n<0||!mfCan(n)||!onScr(n)){n=-1;mfHero();let bd=1e9;for(let i=0;i<W*H;i++){const o=S.obj[i];if(!o||o.k!=='mon'||S.seen[i]!==2||!(o.m.agg||isChasing(i))||!mfCan(i)||!onScr(i))continue;const[x,y]=monPos(i),d=Math.hypot(x-S.hx,y-S.hy);if(d<bd){bd=d;n=i}}}
  if(n<0)return;if(mfHit(S.obj[n],false)&&!S.home.autoTip){S.home.autoTip=1;hint(Lx('Стоишь — герой бьёт сам. Нажми на другого врага — герой переключится на него.'),Lx('стоишь — герой бьёт сам'))}}
function mfBtn(){const b=$('#mfB');if(b){b.hidden=true;b.textContent=MFN()[MF()]}atkB.hidden=!inRaid()||!MF();if(typeof techUi==='function'&&S.obj){techUi();if(!atkB.hidden)ctlTip()}} /* до спуска (карты ещё нет) — приёмов не считать */
$('#mfB').onclick=()=>{S.home.mf=MF()?0:1;mfBuf=null;mfCombo=0;save();mfBtn();
  say([Lx('Старый бой: при встрече открывается отдельный экран боя.'),Lx('Бой на карте: веди пальцем по полю внизу справа — герой идёт; отпустил — стоит и бьёт сам. Нажми на врага — ударит его или подойдёт. Долгое нажатие на врага — оценить его.')][MF()])};

/* «уклон» над героем и над врагом — одно слово для двух событий; Мина (2026-12-21): «пишет หลบ, а какой уклон — непонятно».
   Первый раз каждое объясняется строкой внизу: уклон сам по себе, делать ничего не нужно */
function dgTip(me){const o=S.home,k=me?'dgTipH':'dgTipE';if(!o||o[k])return;o[k]=1;
  say(me?Lt`Уклон: удар врага прошёл мимо сам — шанс ${Math.round(dodge()*100)}% от Ловкости. Делать ничего не нужно.`:Lx('Уклон врага: твой удар прошёл мимо — враг увернулся сам. Чем ловчее враг, тем чаще.'),me?Lt`Уклон — сам: шанс ${Math.round(dodge()*100)}%.`:Lx('Враг увернулся сам.'))}
