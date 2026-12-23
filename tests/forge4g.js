// проверка части 4г-1: черты эпических вещей — правила, карточка, Книга, установка/замена, действие шести черт в бою + снимки
const {chromium}=require('playwright');const OUT=(process.env.OUT||require('os').tmpdir())+'/forge4g';require('fs').mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,n,x)=>{console.log((c?'ok  ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 const open=async(W,lang)=>{const p=await(await b.newContext({viewport:{width:W,height:800},deviceScaleFactor:2})).newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.addInitScript(l=>{try{localStorage.setItem('ashdepths_lang',l)}catch(e){}},lang);await p.goto('file://'+process.cwd()+'/index.html#test');await p.waitForTimeout(500);return p};
 const setup=`const zz=ms=>new Promise(r=>setTimeout(r,ms));newRun();document.getElementById('title').hidden=true;const A=__ash,G=A.sm4g,C=A.sm4c,S=A.S(),h=S.hero,o=S.home;let seed=11;const R0=Math.random,lcg=()=>{Math.random=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296}},rnd=()=>{Math.random=R0};
   const mk=(ty,r,v,tr)=>{lcg();const it=A.makeItem(ty,6,r,v||0,13);rnd();delete it.nw;it.org={s:'raid',f:13,d:'crypt',t:Date.now(),n:3};if(tr!==undefined){if(tr)G.set(it,tr,1);else{delete it.tr;delete it.trI}}return it};
   const hide=()=>{document.getElementById('dlg').hidden=true;const f=document.getElementById('forge');if(f)f.hidden=true};const T=s=>(document.querySelector(s)||{}).textContent||'';
   const acc=id=>{if(!document.querySelector('.kacc.open [data-facc="'+id+'"]')){const e=document.querySelector('[data-facc="'+id+'"]');e&&e.click()}};`;
 // ---------- А. лагерь: правила, карточка, Книга, кузница ----------
 for(const[W,lang]of[[402,'ru'],[320,'th']]){const p=await open(W,lang),tag=lang+W,ru=lang==='ru';
  const r=await p.evaluate(new Function('return (async()=>{'+setup+`const out={};
    // 1. находка: эпическая вещь живого вида рождается с чертой своего вида; редкая, легендарная и лук (его черты ещё не в игре) — без
    const L=[];for(let i=0;i<40;i++)L.push(mk('w',2,i%3));out.born=L.every(it=>it.tr&&it.trI&&G.kind(it)===['sword','axe','mace'][it.v]&&({sword:['otv','per'],axe:['mya','zar'],mace:['tya','kol']})[G.kind(it)].includes(it.tr));
    out.both=new Set(L.map(it=>it.tr)).size;out.none=[mk('w',1,0).tr,mk('w',3,0).tr,mk('a',1,0).tr,mk('w',0,0).tr].every(x=>x===undefined)&&['zas','tvr'].includes(mk('w',2,3).tr)&&['put','rub','shg'].includes(mk('a',2,0).tr);
    // 2. старая эпическая вещь без черты: получает её один раз и навсегда
    const old=mk('w',2,0,null);locItem(old);const t1=old.tr;delete old.tr;delete old.trI;locItem(old);out.old=[!!t1,t1===old.tr,old.trI,G.told()];
    // 3. склад и Книга
    const swA=mk('w',2,0,'per'),swB=mk('w',0,0),swC=mk('w',2,0,'otv'),axe=mk('w',2,1,'mya'),leg=mk('w',3,0);h.weapon=swA;h.shield=null;o.stash=[swB,swC,axe,leg];o.gold=5000;o.mat={scale:60,moon:20,soul:9,heart:0,ore:0};o.bd={crypt:13};delete o.book;
    A.sm4a.enter();await zz(60);hide();out.tellOnce=G.told();
    out.st0=[G.st('per'),G.st('otv'),G.st('mya'),G.st('zar'),G.st('kol')];
    itemCard('s:1');out.card=T('#isheet')||T('#dlg');{const q=document.getElementById('isheet');if(q)q.hidden=true}hide();renderHome();
    // 4. «Черта» без освоенных: кнопки установки нет, есть «Книга»
    A.sm4b.sel(swB.id);acc('tr');out.noBody=T('.kacc.open .kb');out.noBtn=!document.querySelector('[data-ftr]');G.go('s:0','otv');out.noSet=swB.tr;
    await new Promise(r=>requestAnimationFrame(r));
    // 5. разбор: «Освоишь», разбор учит черту
    document.querySelector('[data-smt="s"]').click();document.querySelector('[data-salt="'+swC.id+'"]').click();out.learnBar=T('.flearn');document.querySelector('[data-salt="'+swC.id+'"]').click();
    C.sal(swC);o.stash=[swB,axe,leg];out.st1=G.st('otv');
    // 6. установка на обычный меч: выбор, места, цена, кнопка «Установить»
    document.querySelector('[data-smt="u"]').click();A.sm4b.sel(swB.id);acc('tr');out.chips=[...document.querySelectorAll('.kacc.open .ktr2')].map(e=>[e.textContent,e.tagName!=='BUTTON']);
    out.body=T('.kacc.open .kb');out.btn=T('[data-ftr]');out.cap=[G.cap(swB),G.used(swB),G.fits(swB)];const c=G.cost();out.cost=[c.g,c.m.soul];
    const g0=o.gold,s0=o.mat.soul;document.querySelector('[data-ftr]').click();await zz(80);hide();out.set=[swB.tr,swB.trI,g0-o.gold,s0-o.mat.soul,G.used(swB)];
    // 7. замена врождённой неосвоенной: предупреждение, «Заменить»
    A.sm4b.sel(swA.id);acc('tr');out.repBody=T('.kacc.open .kb');out.repBtn=T('[data-ftr]');out.repChips=1;
    // 7а. подсказки: нажатие на название открывает описание и ничего не выбирает и не покупает; нажатие на строку выбирает и подсказку не открывает
    {C.book().tr.per=2;const swD=mk('w',0,0);o.stash.push(swD);A.sm4b.sel(swD.id);acc('tr');const tip=()=>document.getElementById('matTip'),hb=document.getElementById('homeBody'),sel=()=>(document.querySelector('.ktr2.on')||{dataset:{}}).dataset.ftopt,g0=o.gold,tr0=swD.tr,h0=hb.scrollHeight;
     const rows=[...document.querySelectorAll('.kacc.open button.ktr2')].map(e=>e.dataset.ftopt),other=rows.find(x=>x!==sel()),s0=sel();
     document.querySelector('.ktr2[data-ftopt="'+other+'"] .tlk').click();out.tipA=[!tip().hidden,tip().textContent,sel()===s0,o.gold===g0,swD.tr===tr0,hb.scrollHeight===h0,getComputedStyle(tip()).position];
     document.querySelector('.kacc.open .kpl').click();out.tipOff=tip().hidden;
     document.querySelector('.ktr2.on .tlk').click();const on1=!tip().hidden;tip().querySelector('.tipx').click();out.tipX=[on1,tip().hidden,sel()===s0];
     document.querySelector('.ktr2[data-ftopt="'+other+'"] .rd').click();out.pick=[sel()===other,tip().hidden,o.gold===g0,swD.tr===tr0];
     const r1=document.querySelector('.ktr2.on .tlk').getBoundingClientRect(),r2=document.querySelector('.ktr2.on').getBoundingClientRect();out.zones=[r1.height>=30,r2.width-r1.width>=60,r2.height>=44,r2.right<=innerWidth];
     o.stash.pop();A.sm4b.sel(swA.id);acc('tr');document.querySelector('.ktc .tlk').click();out.tipCur=[!tip().hidden,tip().textContent];tip().querySelector('.tipx').click();
     document.querySelector('.tlk.w').click();out.tipW=[!tip().hidden,tip().classList.contains('w'),tip().textContent];tip().querySelector('.tipx').click();
     document.querySelector('.fmats [data-mt="soul"]').click();out.tipM=[!tip().hidden,tip().textContent];document.querySelector('.kacc.open .kpl').click();C.book().tr.per=1;A.sm4b.sel(swA.id);acc('tr');out.repBody=T('.kacc.open .kb')}
    // 8. нет золота — кнопка выключена, причина видна
    o.gold=0;renderHome();out.poor=[document.querySelector('[data-ftr]').disabled,[...document.querySelectorAll('.kacc.open .kb .warn')].map(e=>e.textContent).join('|')];o.gold=5000;renderHome();
    // 9. нельзя: легендарная, чужой вид, неосвоенная, та же самая
    out.cant=[G.can(leg),G.opts(axe).length];G.go('s:1','otv');out.wrong=axe.tr;G.go('s:0','per');out.unm=swB.tr;
    // 10. дубль на другой надетой вещи
    const d2=mk('w',2,0,'otv');h.shield=d2;out.dup=[G.dup(swA,'otv'),G.dup(swA,'per'),G.hero('otv'),G.hero('zar')];h.shield=null;
    // 11. «Как у надетой»: черта надетой — если освоена и на вещи черты нет
    const worn=mk('w',2,0,'otv');h.weapon=worn;const fr=mk('w',0,0);o.stash=[fr,swA];const P=C.plan(fr);out.plan=P?[P.steps.tr,P.after.tr,P.after.trI,P.cost.g>=c.g]:null;const P2=C.plan(swA);out.planKeep=P2?P2.steps.tr:undefined;
    // 12. Книга
    document.querySelector('[data-smt="b"]').click();out.bk0=[...document.querySelectorAll('.kbs .kh')].map(e=>e.textContent);document.querySelector('[data-bkop="tr"]').click();out.bk=T('.kbs.open .kb');out.bkIc=document.querySelectorAll('.kbg canvas').length;
    return out})()`));
  if(ru){
   ok(r.born&&r.both===6&&r.none,'находка: эпическая вещь рождается с чертой своего вида; не эпическая — без',r);
   ok(r.old[0]&&r.old[1]&&r.old[2]===1&&r.old[3]===1,'старая эпическая вещь получает черту один раз, и она не меняется',r.old);
   ok(r.tellOnce===0,'кузнец говорит о чертах один раз',r.tellOnce);
   ok(r.st0.join()==='1,1,1,0,0','Книга: вещь побывала у героя — черта «встречена», не освоена',r.st0);
   ok(/Черта «Ответный клинок»/.test(r.card)&&/изучишь при разборе/.test(r.card)&&/Отбив снова готов/.test(r.card),'карточка: имя черты, «освоишь при разборе» и её действие',r.card);
   ok(/Нет изученных черт для меча/.test(r.noBody)&&r.noBtn&&r.noSet===undefined,'нет освоенных черт: установить нельзя, есть путь в Книгу',r);
   ok(/черта «Ответный клинок»/.test(r.learnBar)&&r.st1===2,'разбор: «Освоишь: черта…», после разбора черта освоена',r);
   ok(r.chips.length===2&&r.chips.find(c=>/Ответный клинок/.test(c[0]))[1]===false&&r.chips.find(c=>/Первый удар/.test(c[0]))[1]===true,'выбор: освоенная доступна, встреченная неосвоенная видна и не выбирается',r.chips);
   ok(/Места для доработок0\/4 → 3\/4/.test(r.body)&&/Текущая чертанет/.test(r.body)&&r.btn==='Установить'&&r.cap.join()==='4,0,true'&&r.cost.join()==='150,3','места в основе, цена и кнопка «Установить»',r);
   ok(r.set[0]==='otv'&&r.set[1]==null&&r.set[2]===150&&r.set[3]===3&&r.set[4]===3,'установка: черта на вещи, списаны 150 золота и 3 пепла душ, заняты 3 места',r.set);
   ok(/Родная · 0 мест/.test(r.repBody)&&/Замена черты/.test(r.repBody)&&/«Первый удар» исчезнет с этой вещи. Кузнец её ещё не изучил/.test(r.repBody)&&/0\/9 → 3\/9/.test(r.repBody)&&!/Отбив снова готов/.test(r.repBody)&&r.repBtn==='Заменить','замена врождённой неосвоенной: предупреждение и кнопка «Заменить»',r.repBody);
   ok(r.tipA[0]&&/Первый удар|Ответный клинок/.test(r.tipA[1])&&r.tipA.slice(2,6).every(Boolean)&&r.tipA[6]==='fixed','подсказка: нажатие на название открывает описание поверх экрана, ничего не выбирает, не покупает и не сдвигает',r.tipA);
   ok(r.tipOff&&r.tipX[0]&&r.tipX[1]&&r.tipX[2],'подсказка закрывается нажатием мимо и крестиком',[r.tipOff,r.tipX]);
   ok(r.pick.every(Boolean),'нажатие на строку выбирает черту и подсказку не открывает',r.pick);
   ok(r.tipCur[0]&&/Первый удар|Ответный клинок/.test(r.tipCur[1])&&r.tipW[0]&&r.tipW[1]&&/только одна черта/.test(r.tipW[2])&&r.tipM[0]&&/Где взять/.test(r.tipM[1]),'подсказки у текущей черты, у предупреждения и у материала — один компонент',[r.tipCur,r.tipW,r.tipM]);
   ok(r.zones.every(Boolean),'зоны нажатия: название и остальная строка различимы пальцем',r.zones);
   ok(r.poor[0]&&/золот/.test(r.poor[1]),'нет золота: кнопка выключена, причина названа',r.poor);
   ok(r.cant[0]===false&&r.cant[1]===0&&r.wrong==='mya'&&r.unm==='otv','нельзя: легендарная, чужой вид, неосвоенная',[r.cant,r.wrong,r.unm]);
   ok(r.dup[0]==='shield'&&r.dup[1]===null&&r.dup[2]&&!r.dup[3],'одинаковая черта на другой надетой вещи находится',r.dup);
   ok(r.plan&&r.plan[0]==='otv'&&r.plan[1]==='otv'&&!r.plan[2]&&r.plan[3]&&r.planKeep===undefined,'«Как у надетой» ставит освоенную черту на вещь без черты и не трогает чужую',r);
   ok(r.bk0.length===2&&/Изучено 1 из 17/.test(r.bk0[1])&&/Отбив снова готов/.test(r.bk)&&/Не встречал/.test(r.bk)&&/Разбери топор с этой чертой/.test(r.bk)&&r.bkIc===8,'Книга: два раздела, черты по видам со значками, счёт освоенных',r)}
  else{ok(r.zones.every(Boolean)&&r.tipA[0]&&r.pick.every(Boolean),'тайский, узкий экран: подсказка и выбор не мешают друг другу',[r.zones,r.tipA,r.pick]);ok(!/[а-яё]/i.test(r.tipA[1]+r.tipW[2]+r.tipM[1]),'тайский: в подсказках нет русских слов',[r.tipA[1],r.tipW[2],r.tipM[1]]);ok(!/[а-яё]/i.test(r.body+r.repBody+r.bk+r.noBody+r.learnBar),'тайский: в блоке «Черта» и в Книге нет русских слов',[r.body,r.repBody,r.bk,r.noBody,r.learnBar].join('|').match(/[а-яё][^|]{0,30}/i))}
  await p.screenshot({path:OUT+'/'+tag+'-5-book.png'});
  await p.evaluate(()=>{document.querySelector('[data-smt="u"]').click()});await p.evaluate(()=>{const e=document.querySelector('.kacc.open .kb');e&&e.scrollIntoView({block:'center'})});await p.screenshot({path:OUT+'/'+tag+'-3-trait.png'});
  await p.evaluate(()=>{const e=document.querySelector('.ktc .tlk');e&&e.click()});await p.waitForTimeout(80);await p.screenshot({path:OUT+'/'+tag+'-4-tip.png'});await p.evaluate(()=>{const e=document.querySelector('#matTip .tipx');e&&e.click()});
  await p.evaluate(()=>{itemCard('h:weapon')});await p.waitForTimeout(150);await p.screenshot({path:OUT+'/'+tag+'-1-card.png'});
  ok(p.errs.length===0,tag+': без ошибок JS',p.errs);await p.close()}
 // ---------- Б. бой: шесть черт ----------
 {const p=await open(402,'ru');
  const r=await p.evaluate(async()=>{const A=__ash,G=A.sm4g,out={},zz=t=>new Promise(f=>setTimeout(f,t));newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;o.trTip={otv:1,per:1,mya:1,zar:1,tya:1,kol:1};window.__noAuto=1;
   const arm=(v,tr)=>{const it=A.makeItem('w',3,2,v,3);delete it.tr;delete it.trI;if(tr)G.set(it,tr,1);h.weapon=it;h.shield=null;h.mx={}};
   arm(0);h.lvl=30;startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg','#title'].forEach(s=>document.querySelector(s).hidden=true);
   const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;h.hp=A.maxHp()};
   const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:99999,max:99999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1},x||{})};return S.obj[n]};
   let seed=5;const R0=Math.random,lcg=()=>{Math.random=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296}};
   const cell=m=>S.obj.findIndex(x=>x&&x.m===m),hit=async e=>{const h0=e.m.hp,Rs=Math.random;Math.random=R0;while(performance.now()<A.mfn()+5)await zz(20);Math.random=Rs;let n=0;while(!mfHit(e,false)&&n++<60)await zz(50);return h0-e.m.hp};
   // «Первый удар»: первый удар по каждому врагу — крит (×1,5), второй — как обычно; учебное чучело не считается
   arm(0,'per');room();{const F1=[],F2=[];for(let i=0;i<10;i++){const e=mon(8*W+9,{dummy:0,agg:1});seed=100+i;lcg();const a=await hit(e);Math.random=R0;seed=100+i;lcg();const b2=await hit(e);Math.random=R0;F1.push(a);F2.push(b2);S.obj[8*W+9]=null}out.per=[F1,F2]}
   // «Зарубка»: каждый четвёртый подряд удар по одной цели идёт сквозь броню; смена цели обнуляет счёт
   arm(1,'zar');room();{const e=mon(8*W+9,{def:6}),e2=mon(8*W+7,{def:6}),D=[];for(let i=0;i<8;i++){seed=7;lcg();D.push(await hit(e));Math.random=R0}
     const D2=[];for(let i=0;i<3;i++){seed=7;lcg();D2.push(await hit(e));Math.random=R0}seed=7;lcg();const sw=await hit(e2);Math.random=R0;seed=7;lcg();D2.push(await hit(e));Math.random=R0;out.zar=[D,D2,sw]}
   // «Мясник»: удар по кровоточащему задевает соседей врага; без крови — нет
   arm(1,'mya');room();{const e=mon(8*W+9),nb=mon(8*W+10),far=mon(8*W+12);await hit(e);const n0=99999-nb.m.hp;e.m.bl={left:9,d:1,next:performance.now()+99999};const d=await hit(e);out.mya=[n0,99999-nb.m.hp,d,99999-far.m.hp]}
   // «Тяжёлая рука»: удар сильнее на треть и реже на треть; удар в замах сбивает его, не чаще раза в 5 с
   {room();arm(2);const it=h.weapon,e=mon(8*W+9),run=async()=>{await zz(2200);const D=[],T=[];for(let i=0;i<9;i++){seed=30+i;lcg();D.push(await hit(e));Math.random=R0;T.push(performance.now())}return[D,(T[8]-T[0])/8]};
    const[A1,dt1]=await run();G.set(it,'tya',1);const[B1,dt2]=await run();
    await zz(2200);let now=performance.now();e.m.wu=now;e.m.at=now+400;mfHit(e,false);const br=[e.m.wu,e.m.at-performance.now()>600];await zz(2200);now=performance.now();e.m.wu=now;e.m.at=now+400;mfHit(e,false);out.tya=[A1,B1,dt1,dt2,br,e.m.wu===now]}
   // «Колокол»: удар по оглушённому отбрасывает на клетку; у стены — урон ещё раз; не чаще раза в 6 с; Стража не сдвинуть
   arm(2,'kol');room();{const e=mon(8*W+9);const d0=await hit(e);const c0=cell(e.m);e.m.stunT=performance.now()+9000;await hit(e);const c1=cell(e.m);S.px=9;S.hx=9.5;await hit(e);const c2=cell(e.m);
     room();S.px=W-3;S.hx=W-2.5;const w=mon(8*W+W-2);await zz(2200);w.m.stunT=performance.now()+9000;seed=9;lcg();let q0=w.m.hp;mfHit(w,false);const dw=q0-w.m.hp,cw=cell(w.m);Math.random=R0;await zz(2200);w.m.stunT=0;seed=9;lcg();q0=w.m.hp;mfHit(w,false);const dn=q0-w.m.hp;Math.random=R0;
     room();const bs=mon(8*W+9,{boss:1});bs.m.stunT=performance.now()+9000;await hit(bs);out.kol=[c0===8*W+9,c1===8*W+10,c2===c1,dw,dn,cw===8*W+W-2,cell(bs.m)===8*W+9]}
   // «Ответный клинок»: после удачного Отбива он готов через 3 с, а не через 10
   {const cdOf=async tr=>{arm(0,tr);h.mx={sword:A.mxTot?A.mxTot(30):0};room();const e=mon(8*W+9,{dummy:0,agg:1,min:1,mx:1});await zz(1100);techUse('parry');const c0=(S.tcd.parry-Date.now())/1000;mfEnemyHit(8*W+9,e);return[c0,(S.tcd.parry-Date.now())/1000]};out.otv=[await cdOf(null),await cdOf('otv')]}
   return out});
  const av=a=>a.reduce((x,y)=>x+y,0)/a.length;
  {const K=r.per[1].map((d,i)=>d>0&&r.per[0][i]>0?i:-1).filter(i=>i>=0);r.per=[K.map(i=>r.per[0][i]),K.map(i=>r.per[1][i])]} // уклон врага (0 урона) в сравнение не идёт
  ok(av(r.per[0])/av(r.per[1])>1.25&&av(r.per[0])/av(r.per[1])<1.6,'«Первый удар»: первый удар по врагу — крит, один раз на врага',r.per);
  ok(r.per[0].filter((d,i)=>d>r.per[1][i]).length>=r.per[0].length-3,'«Первый удар»: второй удар по тому же врагу — обычный',r.per);
  {const D=r.zar[0],lo=Math.max(D[0],D[1],D[2],D[4],D[5],D[6]);ok((D[3]+D[7])/2>av([D[0],D[1],D[2],D[4],D[5],D[6]])*1.5,'«Зарубка»: каждый четвёртый удар подряд проходит сквозь броню',r.zar);
   ok(r.zar[1][3]<D[3]*.85&&r.zar[1][3]<D[7]*.85,'«Зарубка»: сменил цель — счёт начался заново',r.zar)}
  ok(r.mya[0]===0&&r.mya[1]>0&&r.mya[1]<r.mya[2]&&r.mya[3]===0,'«Мясник»: удар по кровоточащему задевает соседа врага (вполсилы), без крови и дальше клетки — нет',r.mya);
  ok(Math.abs(av(r.tya[1])/av(r.tya[0])-4/3)<.2&&Math.abs(r.tya[3]/r.tya[2]-4/3)<.2,'«Тяжёлая рука»: удары на треть сильнее и на треть реже',r.tya);
  ok(r.tya[4][0]===0&&r.tya[4][1]&&r.tya[5],'«Тяжёлая рука»: удар в замах сбивает его; по тому же врагу — не чаще раза в 5 с',r.tya);
  ok(r.kol[0]&&r.kol[1]&&r.kol[2],'«Колокол»: оглушённый отлетает на клетку; повтор по нему — не раньше чем через 6 с',r.kol);
  ok(r.kol[3]>r.kol[4]*1.4&&r.kol[5]&&r.kol[6],'«Колокол»: у стены урон проходит ещё раз; Стража не сдвинуть',r.kol);
  ok(r.otv[0][1]>8&&r.otv[1][0]>8&&r.otv[1][1]<=3.05,'«Ответный клинок»: после удачного Отбива он готов через 3 с, без черты — через 10',r.otv);
  ok(p.errs.length===0,'бой: без ошибок JS',p.errs);await p.close()}
 await b.close();console.log(bad?'ПРОВАЛОВ: '+bad:'часть 4г: всё ok');process.exit(bad?1:0)})();
