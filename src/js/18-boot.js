/* ---------- boot ---------- */
const TITLE={id:'title',sky:['#07050a','#3a160c'],glow:'255,110,40',lay:['#2c1510','#1b0d0a','#0b0605']};
function rulesDlg(){dialog(Lx('Как играть'),Lt`<ul class="rules"><li><b>Дорога сборов.</b> «В путь» выводит из лагеря на тропу: Склад, Торговец, Кузница, Интендант (пайки) и Распорядитель войны. Подойди к любому — откроется его окно. «На фронт» — сразу к Распорядителю.</li><li><b>Фронты.</b> Все входы в подземелья — у Распорядителя: склеп, пещеры, топи, недра. Спуск стоит 1 паёк (у Врат — дороже); без еды спустишься голодным — с −20% к наибольшему здоровью до конца вылазки. Зелья, стрелы, масло и отмычки герой берёт с собой в момент спуска.</li><li><b>Движение.</b> Коснись места на карте — герой сам дойдёт туда по разведанным тропам. Или положи палец и веди в любую сторону — герой идёт, пока палец на экране (на компьютере — стрелки или WASD). Туман рассеивается по мере пути.</li><li><b>Факел.</b> Каждый шаг сжигает масло. Когда свет гаснет, из тьмы выходят твари.</li><li><b>Монстры.</b> Заметив тебя, трусливые держатся в стороне, а агрессивные бросаются в погоню. Тапни по врагу, чтобы оценить его. Иногда на этаж забредает <b>пришелец из глубин</b> (фиолетовый круг): он намного сильнее остальных — беги или рискни ради хорошей вещи.</li><li><b>Сундуки.</b> Запертые открываются отмычкой или силой — внутри редкие вещи. Сундуки видно даже в полутени тумана.</li><li><b>Лестница вниз</b> ведёт на следующий, более опасный этаж. Она в самой дальней части этажа, а её голубой свет пробивается сквозь туман.</li><li><b>Ловушки</b> спрятаны в полу. Ловкий герой замечает ловушку и останавливается — она остаётся видна, а с механизма он снимает золото и материалы. Не заметил — она срабатывает прямо на карте: от дротиков и обвала можно увернуться, капкан держит на месте. Ловушка не убивает, но ранит.</li><li><b>Мимики</b> притворяются сундуками. Присмотрись: у них видны зубы.</li><li><b>Алтари</b> дают благословение за кровь или наудачу за молитву.</li><li><b>Находки</b> — грибы, перья, клыки, монеты и другие диковины. Каждая даёт бонус до конца вылазки, бонусы складываются. Всё, что действует на героя сейчас, видно в окне «Герой».</li><li><b>Жаровни.</b> Их свет виден издалека. Шагни к жаровне, чтобы подлить огня в факел (+35), — каждая горит один раз.</li><li><b>Арсенал.</b> Оружие, щит, шлем, доспех и обувь видны прямо на герое. Редкость: обычное, редкое, эпическое и уникальное.</li><li><b>Кузница.</b> Ненужные вещи со склада можно разобрать на материалы: серые дают окалину, синие — лунную сталь, фиолетовые — пепел душ, оранжевые — тлеющее сердце. Из материалов кузнец улучшает вещи до +4 (позже, с рудой, до +6). Чем выше ступень, тем больше шанс неудачи — тогда сгорают материалы, но не вещь.</li><li><b>Сеты.</b> Редкие вещи «забытого легиона», «из глубин» и «павшего рыцаря» (их имена зелёные) собираются в комплекты. Чем больше вещей одного сета надето — от 2 до 5, — тем сильнее бонус. Сами по себе они слабее обычных редких вещей.</li><li><b>Выход.</b> Добыча твоя, только если донесёшь её до выхода наверх: подъём выводит к Воротам фронта, и всё несённое сразу ложится в лагерь.</li><li><b>Поражение и гибель.</b> Здоровье кончилось не глубже, чем ты заходил в этом подземелье (а на первых 5 этажах — всегда) — это поражение: Пелена вытащит тебя к костру. Рюкзак потерян, вещи, взятые из убежища, надломлены — слабее на 30%, пока кузнец не починит; найденное в этой вылазке пропадает, даже надетое; зелья, отмычки и стрелы остаются. Глубже — за пределами Пелены: там гибель отнимает и всё надетое. У каждого подземелья граница своя. Уровень остаётся всегда.</li><li><b>Рост героя.</b> За уровень — 3 очка характеристик. Каждые 3 уровня — талант на выбор. Победы оружием одного вида растят мастерство и открывают его особое свойство. Всё это смотри на Арене.</li><li><b>Глубина.</b> Чем ниже этаж, тем сильнее враги и богаче добыча. Каждый 5-й этаж охраняет Страж глубин. Вокруг него круг пепла: войдёшь — стена пепла запрёт вас обоих до конца боя, а прорваться наружу можно только ценой здоровья (Страж тогда залечит раны). Снаружи круга Стража не достать. Если держишься на расстоянии, он бросается рывком: уйди с красной полосы — и он промахнётся. Победа над ним открывает Врата глубин этого подземелья: у Распорядителя войны можно сразу спуститься ниже.</li><li><b>Метка на враге</b> показывает его силу относительно тебя: серая — ничтожный (награды почти нет), зелёная — лёгкий, жёлтая — по силам, оранжевая — опасный, красная с черепом — смертельно опасный.</li></ul>`,[[Lx('Понятно')]]);}
const PLG={O:['.###.','#...#','#...#','#...#','#...#','#...#','.###.'],R:['####.','#...#','#...#','####.','#.#..','#..#.','#...#'],C:['.####','#....','#....','#....','#....','#....','.####'],A:['.###.','#...#','#...#','#####','#...#','#...#','#...#'],S:['.####','#....','#....','.###.','....#','....#','####.'],H:['#...#','#...#','#...#','#####','#...#','#...#','#...#'],D:['####.','#...#','#...#','#...#','#...#','#...#','####.'],E:['#####','#....','#....','####.','#....','#....','#####'],L:['#....','#....','#....','#....','#....','#....','#####'],V:['#...#','#...#','#...#','#...#','#...#','.#.#.','..#..']};
function paintLogo(cv){const c=cv.getContext('2d'),W=51,Hh=11,on=new Set();c.clearRect(0,0,W,Hh);
  [...'ORCDELVE'].forEach((ch,i)=>PLG[ch].forEach((r,y)=>[...r].forEach((p,x)=>{if(p==='#')on.add((2+i*6+x)+','+(2+y))})));
  const ROW=['#f2ffc4','#d4f674','#aee44c','#8ad23a','#6cb82e','#56a024','#43861c']; // орочья зелень (было пепельное золото)
  for(const k of on){const[x,y]=k.split(',').map(Number);c.fillStyle='#030a05';c.fillRect(x-1,y-1,3,3)}
  for(const k of on){const[x,y]=k.split(',').map(Number);c.fillStyle='#10280e';c.fillRect(x+1,y+1,1,1)}
  for(const k of on){const[x,y]=k.split(',').map(Number);c.fillStyle=ROW[y-2];c.fillRect(x,y,1,1);if(!on.has(x+','+(y-1))&&y<5){c.fillStyle='#f8ffe0';c.fillRect(x,y,1,1)}}}
document.querySelectorAll('canvas.plogo').forEach(paintLogo);
function title(){
  const T=$('#title'),h=S.hero,o=S.home,prog=h.lvl>1||o.raids>0;
  const b=[[inRaid()?Lx('Продолжить вылазку'):Lx('Играть'),'play','main']];
  b.push([Lx('Как играть'),'rules','']);if(prog)b.push([Lx('Новая игра'),'new','']);
  $('#tbtn').innerHTML=b.map(([t,k,c])=>`<button data-t="${k}" class="${c}">${t}</button>`).join('');
  $('#tlang').hidden=inRaid();$('#tlang').innerHTML=[['ru',Lx('Русский')],['th','ภาษาไทย']].map(([k,n])=>`<button data-lang="${k}" class="${LANG===k?'on':''}">${n}</button>`).join('');
  $('#tmeta').textContent=prog?Lt`Герой ${h.lvl}-го уровня · вылазок ${o.saved}/${o.raids}${o.best?Lt` · рекорд: ${o.best}-й этаж`:''}`:'';
  T.hidden=false;$('#tbtn button').focus();
  const tick=ts=>{if(T.hidden)return;drawTitle(ts);requestAnimationFrame(tick)};requestAnimationFrame(tick);
}
function drawTitle(ts){
  const c=$('#tc');drawLoad(ts,c,TITLE);
  const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const g=c.getContext('2d');
  const tt=$('#title .tt'),top=tt?tt.getBoundingClientRect().top-c.getBoundingClientRect().top:h*.7,R0=Math.max(28,Math.min(Math.min(w,h)*.17,(top-16)/2/1.2)),px=w/2,py=Math.min(h*.34,top/2),pl=1+Math.sin(ts/600)*.04;
  let q=g.createRadialGradient(px,py,0,px,py,R0*2.4*pl);q.addColorStop(0,'rgba(255,170,80,.55)');q.addColorStop(.4,'rgba(200,60,20,.25)');q.addColorStop(1,'rgba(200,60,20,0)');g.fillStyle=q;g.fillRect(0,0,w,h);
  g.save();g.translate(px,py);g.beginPath();g.ellipse(0,0,R0*.62,R0*.9,0,0,7);g.fillStyle='#050304';g.fill();
  for(let k=0;k<3;k++){g.rotate(ts/(2600+k*900));g.strokeStyle=`rgba(255,${130+k*30},60,${.55-k*.14})`;g.lineWidth=2.5-k*.6;g.beginPath();g.ellipse(0,0,R0*(.66+k*.1),R0*(.94+k*.1),0,k,k+4.2);g.stroke()}
  g.restore();
  const hs=R0*.95;g.globalAlpha=.95;g.drawImage(sprite('hero',0,128),px-hs/2,py+R0*.9-hs*.92,hs,hs);g.globalAlpha=1;
  q=g.createLinearGradient(0,h*.45,0,h);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.5,'rgba(0,0,0,.6)');q.addColorStop(1,'rgba(0,0,0,.85)');g.fillStyle=q;g.fillRect(0,h*.45,w,h*.55);
}
$('#tlang').onclick=e=>{const b=e.target.closest('[data-lang]');if(!b||b.dataset.lang===LANG)return;try{save();localStorage.setItem('ashdepths_lang',b.dataset.lang)}catch(x){}location.reload()};
$('#tbtn').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;const k=b.dataset.t;
  if(k==='play'){$('#title').hidden=true;if(!onMap())drawCamp();else snap=true}
  else if(k==='rules')rulesDlg();
  else if(k==='new')dialog(Lx('Начать с нуля?'),Lx('<p>Герой, убежище и склад будут стёрты.</p>'),[[Lx('Да, с нуля'),()=>{newRun();$('#title').hidden=true}],[Lx('Отмена')]]);
};
const TH_STATIC={'Стрелы':'ลูกธนู','Заряды':'ประจุ','Пепельные глубины':'ห้วงลึกเถ้าถ่าน','Этаж 1':'ชั้น 1','Ур.':'เลเวล','Золото':'ทอง','Факел':'คบเพลิง','Ты':'เจ้า','против':'ปะทะ','Удар':'โจมตี','Зелье':'ยา','Бежать':'หนี','Веди пальцем по экрану — герой пойдёт в ту сторону. Тап по врагу — оценить его.':'ลากนิ้วบนหน้าจอ ฮีโร่จะเดินไปทางนั้น แตะที่ศัตรูเพื่อประเมินมัน','Зелье ×0':'ยา ×0','Герой':'ฮีโร่','Вылазка начинается':'การออกสำรวจเริ่มต้นขึ้น','В путь':'ออกเดินทาง','Замок':'กุญแจ','Поддеть штифт':'งัดสลัก','Отступить':'ถอย','Ловушка!':'กับดัก!','Увернуться!':'หลบ!','ВЫЛАЗКИ ВО ТЬМУ':'ดิ่งสู่ความมืด','Пепельные':'ห้วงลึก','глубины':'เถ้าถ่าน','Спускайся во тьму, пока горит факел. Выноси добычу к костру — или потеряешь всё.':'ดิ่งลงสู่ความมืดตราบที่คบเพลิงยังลุกโชน นำของที่ได้กลับมาที่กองไฟ ไม่อย่างนั้นจะสูญเสียทุกอย่าง','Карта подземелья':'แผนที่คุกใต้ดิน','Убежище у костра':'ที่หลบภัยข้างกองไฟ'};
if(LANG==='th'){document.documentElement.lang='th';document.title='ห้วงลึกเถ้าถ่าน';
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const ns=[];while(w.nextNode())ns.push(w.currentNode);
  ns.forEach(n=>{const t=n.nodeValue.trim();if(t&&TH_STATIC[t]!=null)n.nodeValue=n.nodeValue.replace(t,TH_STATIC[t])});
  document.querySelectorAll('[aria-label],[title]').forEach(e=>['aria-label','title'].forEach(a=>{const v=e.getAttribute(a);if(v&&TH_STATIC[v]!=null)e.setAttribute(a,TH_STATIC[v])}))}
function start(data){
  let s=data&&data.hero&&data.home?data:null,ls=null;
  try{ls=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  if(ls&&ls.hero&&ls.home&&(!s||(ls.ts||0)>=(s.ts||0)))s=ls;
  if(!s){try{const v=JSON.parse(localStorage.getItem(OLD));if(v&&v.hero){const h=migrate(v.hero);const home=newHome();home.gold+=h.gold||0;home.potions+=h.potions||0;h.potions=0;delete h.gold;s={mode:'home',hero:h,home}}}catch(e){}}
  if(s&&s.hero&&s.home){S=s;migrate(S.hero);
    if(S.home.picks===undefined)S.home.picks=3;
    if(S.home.gates){if(!S.home.bg){S.home.bg={};ORDER.forEach(b=>S.home.bg[b]=S.home.gates.slice())}delete S.home.gates}
    if(!S.home.bd){S.home.bd={};if(S.home.best)ORDER.forEach(k=>S.home.bd[k]=S.home.best)} /* граница Пелены у каждого подземелья своя: старым сохранениям — по общему рекорду, ничего не отнимаем */
    if(!S.home.pf){S.home.pf={};const p=Math.min(PF_MAX,(S.home.best||0)-1);if(p>=2)ORDER.forEach(b=>S.home.pf[b]=p)} /* пройденные этажи: старым сохранениям засчитываем по рекорду, не глубже 4-го */
    {const h=S.hero,li=o=>{if(o&&o.k==='loot'&&o.L&&o.L.it)locItem(o.L.it)};SLOTS.forEach(([k])=>locItem(h[k]));S.home.stash.forEach(locItem);(S.home.mstock||[]).forEach(locItem);if(S.bag)S.bag.items.forEach(locItem);if(S.obj)S.obj.forEach(li);if(S.sv&&S.sv.obj)S.sv.obj.forEach(li)}
    if(S.mode==='road'){MAPK.forEach(k=>delete S[k]);S.mode='home'} /* дорога сборов не сохраняется: после перезапуска — в лагере */
    if(inRaid()&&S.t&&S.surf)setDims(VW,VH);else setDims(DW,DH);
    {const h=S.hero;['weapon','armor'].forEach(k=>migItem(h[k]));SLOTS.forEach(([k])=>renItem(h[k]));S.home.stash.forEach(renItem);if(S.bag)S.bag.items.forEach(renItem);SLOTS.forEach(([k])=>{if(h[k]===undefined)h[k]=null});if(!h.perks){h.perks=[];h.perkPts=Math.floor(h.lvl/3)}if(!h.mast)h.mast={};S.home.stash.forEach(migItem);if(S.bag)S.bag.items.forEach(migItem)}
    if(inRaid()&&S.t){if(S.fog!==2){S.seen=S.seen.map(v=>v?2:0);S.fog=2}if(S.chase){S.chasers=[S.chase];delete S.chase}if(S.torch===undefined)S.torch=100;if(S.b0===undefined)S.b0=Math.max(0,ORDER.indexOf(S.biome||'crypt'));setBiome(S.surf?'meadow':S.biome||'crypt');S.hero.hp=Math.min(S.hero.hp,maxHp());ax=S.px;ay=S.py;snap=true;showRaid();hud();
      if(S.surf){delete S.sv;extract()} /* старое сохранение в Тихой долине (до дороги сборов): добыча — в лагерь, герой — у Ворот */
      else say(Lt`С возвращением. ${B.name+Lx(", этаж ")+S.floor}, в рюкзаке: ${bagTxt()}.`)}
    else{S.mode='home';showHome()}}
  else newRun();
  if(inRaid()&&S.t)snap=true;else title();
  if(S&&S.sv&&!S.surf)delete S.sv; /* старый снимок долины больше не нужен */
  requestAnimationFrame(frame);
}
if(location.hash==="#test")window.__inv=function(){const E=[],h=S.hero,o=S.home,fin=(v,n)=>{if(typeof v!=='number'||!isFinite(v))E.push(n+Lx(' не число: ')+v)},nn=(v,n)=>{fin(v,n);if(v<0)E.push(n+' < 0: '+v)};
  ['hp','xp','lvl','str','agi','vit','pts','kills'].forEach(k=>fin(h[k],'hero.'+k));['gold','food','potions'].forEach(k=>nn(o[k],'home.'+k));['ps','pm','picks','oil'].forEach(k=>o[k]!==undefined&&nn(o[k],'home.'+k));
  if(o.mat)MATK.forEach(k=>nn(o.mat[k]||0,'mat.'+k));nn(h.potions||0,'hero.potions');nn(h.ps||0,'hero.ps');nn(h.pm||0,'hero.pm');
  const mh=maxHp();fin(mh,'maxHp');if(h.hp>mh)E.push(`hp ${h.hp} > max ${mh}`);if(h.hp<=0&&!(F&&F.over))E.push(Lx('hp<=0 вне смерти: ')+h.hp);
  const ids=new Set(),chk=(it,w)=>{if(!it)return;if(!['w','a','h','s','b'].includes(it.type))E.push(w+Lx(' тип ')+it.type);if(!(it.r>=0&&it.r<=3))E.push(w+Lx(' редкость ')+it.r);
    UPK.forEach(k=>{if(it[k]!==undefined)nn(it[k],w+'.'+k)});if(!it.name||/undefined|NaN/.test(it.name))E.push(w+Lx(' имя ')+it.name);if((it.up||0)>upCap(it))E.push(w+' up>cap');
    if(it.id){if(ids.has(it.id))E.push(Lx('дубль вещи ')+it.id+' '+it.name);ids.add(it.id)}};
  SLOTS.forEach(([k,t])=>{const it=h[k];chk(it,Lx('надето.')+k);if(it&&it.type!==t&&!(k==='shield'&&isDag(it)&&isDag(h.weapon)))E.push(Lx('не тот слот ')+k+' '+it.type)});o.stash.forEach((it,i)=>chk(it,Lx('склад')+i));
  if(inRaid()){if(!S.t||S.t.length!==W*H)E.push(Lx('карта'));if(S.t[S.py*W+S.px])E.push(Lx('герой в стене'));fin(S.hx===undefined?0:S.hx,'hx');nn(S.torch,'torch');if(S.torch>100)E.push('torch>100');
    S.bag.items.forEach((it,i)=>chk(it,Lx('рюкзак')+i));nn(S.bag.gold,'bag.gold');nn(S.bag.food,'bag.food');nn(S.picks||0,'picks');
    CH().forEach(c=>{const m=S.obj[c.n];if(!m||m.k!=='mon')E.push(Lx('погоня за пустой клеткой ')+c.n)});
    S.obj.forEach((x,n)=>{if(x&&S.t[n])E.push(Lx('объект в стене ')+n+' '+x.k);if(x&&x.k==='mon'){fin(x.m.hp,'mon.hp');if(x.m.hp<=0)E.push(Lx('мёртвый монстр на карте ')+x.m.name)}if(x&&x.k==='loot'&&!x.L)E.push(Lx('пустой лут'))})}
  else MAPK.forEach(k=>{if(S[k]!==undefined&&k!=='bl')E.push(Lx('ключ вылазки дома: ')+k)});
  for(const sel of ['.hud','#msg','#homeBody','#dB','#flog']){const el=$(sel);if(el&&!el.closest('[hidden]')&&/undefined|NaN|\[object/.test(el.textContent))E.push(Lx('текст ')+sel+': '+el.textContent.match(/.{0,40}(undefined|NaN|\[object).{0,20}/)[0])}
  try{JSON.parse(JSON.stringify(S))}catch(e){E.push('save '+e.message)}
  return E};
if(location.hash==="#test")window.__ash={AFX:()=>AFX,itemVal:it=>itemVal(it),itemTxt:it=>itemTxt(it),fixCost:it=>fixCost(it),bowNear:()=>BOW_NEAR,stfKb:()=>STAFF_KB,power:()=>power(),stunMs:(m,a)=>stunMs(m,a),dodgeCh:m=>dodgeCh(m),monCd:m=>monCd(m),wuMs:m=>wuMs(m),pace:()=>paceK,fx:()=>FX,tpath:()=>tpath,tgt:()=>mfTgt,clrPath:()=>{tpath=null;stopMove()},blk:()=>blk(),hasShield:()=>hasShield(),pStat:()=>pStat(),heroCd:()=>heroCd(),maxChg:()=>maxChg(),mfCan:n=>mfCan(n),arIn:q=>arIn(q),arOn:()=>arOn(),better:(a,b)=>better(a,b),wKind:()=>wKind(),thBase:it=>thBase(it),mxTot:l=>mxTot(l),mLvl:k=>mLvl(k),mRank:k=>mRank(k),mxGainOf:(m,t)=>mxGainOf(m,t),techList:()=>techList().map(t=>t.id),techCd:id=>techCd(id),techGuard:()=>techGuard(),MON:()=>MON,FX:()=>FX,buyVal:it=>buyVal(it),GF:f=>GF(f),lock:()=>lock,W:()=>W,walk:q=>{walking=[q];step()},busy:()=>busy(),trz:()=>({TZ,trRoot,trStun,held:trHeld(performance.now()),same:tzObj===S.obj}),TRAPS:()=>TRAPS,bagCap:()=>bagCap(),ordLost:()=>ordLost(),apprRange:it=>apprRange(it),apprLvl:()=>apprLvl(),priceShort:it=>priceShort(it),itemVal:it=>itemVal(it),tipGap:()=>{tipLast=-1e9},WH:()=>[W,H],potMax,stA,CH:()=>CH(),RT:()=>RT(),fleeNow,cam:()=>({CS,camX,camY}),tp:()=>tpath,portrait,S:()=>S,salvage,applyUp,upDialog,salvageDlg,reforge,canReforge,maxHp,armorPts,blk,SP,baseName,SUF,makeItem,fight,win,ambush,showHome,gear,enterFloor,go,perkDialog,P:()=>P,F:()=>F};
window.claude?.hot?.snapshot?.(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
