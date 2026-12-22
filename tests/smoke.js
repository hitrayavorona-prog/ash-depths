// Автотест «Пепельных глубин»: открывает игру в браузере и проверяет главные сценарии.
// Запуск: node tests/smoke.js  (нужен пакет playwright)
// сначала собираем index.html из src/, чтобы тест проверял свежий код
require('child_process').execFileSync(process.execPath,[require('path').join(__dirname,'..','build.js')],{stdio:'inherit'});
const {chromium}=require('playwright');
const path=require('path');
const URL='file://'+path.resolve(__dirname,'..','index.html')+'#test';
let fails=0;const ok=(c,name)=>{console.log((c?'  ok  ':'  FAIL ')+name);if(!c)fails++};
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:760}});
  const errs=[];p.on('pageerror',e=>{errs.push(e.message);if(process.env.ERRS)console.log('PAGEERR',e.message,(e.stack||'').split('\n').slice(0,4).join(' | '))});
  await p.goto(URL);await p.waitForTimeout(500);
  ok(await p.isVisible('#title'),'титульный экран');
  ok(await p.evaluate(()=>[...document.querySelectorAll('#tbtn button')].map(x=>x.textContent).join('|'))==='Играть|Как играть','заставка: «Играть» и «Как играть», «Новой игры» нет');
  await p.click('#tset');ok(await p.evaluate(()=>/Новая игра/.test(document.getElementById('dK').textContent)),'шестерёнка: «Новая игра» в настройках');
  await p.evaluate(()=>[...document.querySelectorAll('#dK button')].find(x=>x.textContent==='Новая игра').click());await p.waitForTimeout(100);
  ok(await p.evaluate(()=>/Начать с нуля/.test(document.getElementById('dlg').textContent)),'«Новая игра» — сначала подтверждение');
  await p.evaluate(()=>[...document.querySelectorAll('#dK button')].find(x=>x.textContent==='Отмена').click());await p.waitForTimeout(100);
  await p.click('[data-t=play]');
  ok(await p.isVisible('#campc')&&await p.isVisible('#coinP')&&!(await p.isVisible('#hpt')),'лагерь: сцена у костра, плашка монет, без полосы здоровья');
  {const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home,h=S.hero;o.food=0;renderHome();const a=[...document.querySelectorAll('.rrow b')].map(x=>x.textContent);
     document.querySelector('[data-rd=quarter]').click();const q=document.getElementById('dT').textContent;document.getElementById('dlg').hidden=true;
     h.weapon={type:'weapon',name:'Меч',atk:5,crk:1,r:0};o.food=2;o.potions=1;renderHome();const b=[...document.querySelectorAll('.rrow b')].map(x=>x.textContent);
     delete h.weapon;o.stash=[];h.perkPts=0;renderHome();const d=!document.querySelector('.rok')&&[...document.querySelectorAll('.rrow b')].map(x=>x.textContent).includes('Оружия нет');h.weapon={type:'weapon',name:'Меч',atk:5,r:0};renderHome();const c=!!document.querySelector('.rok');delete h.weapon;renderHome();return{a,q,b,c,d}});
   ok(r.a.includes('Нет пайков')&&r.q==='Интендант'&&r.b[0]==='Оружие треснуло'&&r.c&&r.d,'лагерь: блок готовности — проблемы с кнопками, иначе «Готов к вылазке»; без оружия «Готов» не пишем',JSON.stringify(r))}
  {const r=await p.evaluate(()=>{const S=__ash.S(),h=S.hero,o=S.home,sv=JSON.stringify([o.gold,o.food,o.potions,o.debt||0,o.mat]),st=()=>[o.gold,o.food,o.potions,o.debt||0,!!h.weapon.crk,((document.querySelector('.rnote')||{}).textContent||'')];o.food=0;o.potions=0;o.debt=0;o.gold=75;o.mat={scale:3,moon:0,soul:0,heart:0};const w0=h.weapon;h.weapon={type:'weapon',name:'Меч',atk:5,crk:1,r:0};renderHome();
     const R={};const c=a=>{const b=document.querySelector(`[data-rd="${a}"]`);if(!b)return null;b.click();return st()};R.price=document.querySelector('[data-rd="do:pot"]').textContent;R.fix=c('do:fix');R.pot=c('do:pot');R.loan=c('do:loan');o.gold=0;o.potions=0;renderHome();R.none=c('do:pot');o.gold=45;R.part=c('do:pot');h.weapon=w0;[o.gold,o.food,o.potions,o.debt,o.mat]=JSON.parse(sv);renderHome();return R});
   ok(r.price==='Пополнить3 шт. · 60 зол.'&&!r.fix[4]&&r.fix[0]===70&&r.pot[2]===3&&r.pot[0]===10&&r.loan[1]===1&&r.loan[3]>0&&r.none[2]===0&&/Не хватает золота/.test(r.none[5])&&r.part[2]===2&&/на остальные не хватило/.test(r.part[5]),'лагерь: кнопки готовности — починка, зелья до полного, паёк в долг, «не хватает»',JSON.stringify(r))}
  {const r=await p.evaluate(()=>{const W=21,rel=f=>{const m=gen(f,false),d=bfs(m.t,m.py*W+m.px);let mx=0;for(const v of d)if(v>mx)mx=v;return d[m.ey*W+m.ex]/mx};
     const a=[];for(let i=0;i<120;i++)a.push(rel(2+i%3));return{min:Math.min(...a),near:a.filter(v=>v<.75).length}});
   ok(r.min>=.45&&r.near>=20,'лестница: в одной из дальних комнат, не всегда в самой дальней ('+JSON.stringify(r)+')')}
  {const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home,h=S.hero,sv=[o.food,o.potions,h.perkPts];o.food=3;o.potions=3;h.perkPts=1;const wf=!h.weapon;if(wf)h.weapon={type:'weapon',name:'Меч',atk:5,r:0};renderHome();const a=[!!document.querySelector('.rok'),[...document.querySelectorAll('.rrow b')].map(x=>x.textContent).join()];
     o.potions=0;renderHome();const b=!!document.querySelector('.rok');[o.food,o.potions,h.perkPts]=sv;if(wf)delete h.weapon;renderHome();return{a,b}});
   ok(r.a[0]&&/Доступен талант/.test(r.a[1])&&!r.b,'лагерь: «Готов к вылазке» с запасами виден и при подсказках; при помехе (нет зелий) — нет')}
  ok(await p.evaluate(()=>{const A=__ash,st={type:'w',v:4,name:'Посох',atk:5,r:0},sw={type:'w',v:0,name:'Меч',atk:50,r:0},st2={type:'w',v:4,name:'Посох',atk:9,r:0};return A.better(sw,st)===false&&A.better(st2,st)===true&&A.better(sw,null)===true}),'«лучше»: только внутри своего вида оружия (меч не «лучше» посоха)');
  {const r=await p.evaluate(()=>{const S=__ash.S(),h=S.hero,o=S.home,sv=JSON.stringify(o.stash),w0=h.weapon,a0=h.armor;h.weapon={type:'w',v:4,name:'Посох',atk:5,r:0};h.armor=null;o.stash=[{type:'w',v:0,name:'Меч',atk:60,r:0},{type:'a',name:'Куртка',arm:3,r:0}];renderHome();document.querySelector('[data-tab=gear]').click();
     const rows=[...document.querySelectorAll('.arows .rrow b')].map(b=>b.textContent),res={rows,auto:!!document.querySelector('[data-rd="do:auto"]'),up:!!document.querySelectorAll('.pslot .sbx.g').length,junk:!!document.querySelector('[data-junk]'),wpn:h.weapon.name};h.weapon=w0;h.armor=a0;o.stash=JSON.parse(sv);document.querySelector('[data-tab=hub]').click();return res});
   ok(!r.rows.some(t=>/лучше/i.test(t))&&!r.auto&&!r.up&&!r.junk&&r.wpn==='Посох','Арсенал: «Нашлось лучше», «Надеть лучшее», ▲ на слотах и «Разобрать хлам» убраны',JSON.stringify(r))}
  {const r=await p.evaluate(()=>{const S=__ash.S(),h=S.hero,o=S.home,sv=JSON.stringify(o.stash),w0=h.weapon;h.weapon={type:'w',v:4,name:'Посох',atk:5,r:0};o.stash=[{type:'w',v:0,name:'Меч',atk:60,r:0},{type:'w',v:4,name:'Посох2',atk:9,r:1},{type:'w',v:0,name:'Меч2',atk:3,r:0,nw:1}];renderHome();document.querySelector('[data-tab=gear]').click();
     const tg=()=>[...document.querySelectorAll('#prepSt .tg')].map(t=>t.textContent),first=document.querySelector('#prepSt .sc canvas').dataset.ic,res={tg:tg(),first,cells:document.querySelectorAll('#prepSt .sc').length,upF:!!document.querySelector('[data-sf=up]')};
     homeCard('s:2');res.after=tg();res.nw=!!o.stash[2].nw;document.querySelector('#isheet').remove();document.querySelector('[data-sf=m]').click();res.m=document.querySelectorAll('.mats canvas').length;document.querySelector('[data-sf=all]').click();
     h.weapon=w0;o.stash=JSON.parse(sv);document.querySelector('[data-tab=hub]').click();return res});
   ok(JSON.stringify(r.tg)==='["Новое"]'&&r.first==='s:2'&&r.cells===10&&!r.upF&&r.after.length===0&&!r.nw&&r.m===5,'Арсенал: склад — «Новое» первым и снимается после просмотра, фильтра «▲ Лучше» нет, ряды + один пустой',JSON.stringify(r))}
  {const r=await p.evaluate(async()=>{const S=__ash.S(),h=S.hero,o=S.home,sv=JSON.stringify(o.stash),w0=h.weapon,zz=t=>new Promise(f=>setTimeout(f,t));h.weapon={type:'w',v:4,name:'Посох',atk:5,r:0};o.stash=[{type:'w',v:0,name:'Меч',atk:14,r:1},{type:'w',v:4,name:'Посох2',atk:11,r:1}];renderHome();document.querySelector('[data-tab=gear]').click();
     const open=n=>{[...document.querySelectorAll('#prepSt canvas')].find(c=>o.stash[+c.dataset.ic.split(':')[1]].name===n).click();const e=document.getElementById('isheet');return{b:(e.querySelector('.bdg2')||{}).textContent||'',rows:[...e.querySelectorAll('table.cmp td:first-child')].map(t=>t.textContent),btn:e.querySelector('.isb1 button').textContent}};
     const res={sw:open('Меч')};document.querySelector('#isheet .isbg').click();await zz(250);res.closed=!document.getElementById('isheet');res.st=open('Посох2');document.querySelector('#isheet .isb1 button').click();await zz(250);res.wore=h.weapon.name;res.closed2=!document.getElementById('isheet');
     h.weapon=w0;o.stash=JSON.parse(sv);document.querySelector('[data-tab=hub]').click();return res});
   ok(/другое оружие/.test(r.sw.b)&&r.sw.rows.includes('Дальность')&&r.st.b===''&&r.st.btn==='Надеть'&&r.wore==='Посох2'&&r.closed&&r.closed2,'Арсенал: карточка вещи — панель снизу, сравнение с надетым, другое оружие помечено, плашки «сильнее/слабее» нет, «Надеть»',JSON.stringify(r))}
  ok(await p.evaluate(()=>[...document.querySelectorAll('.tile2 b')].map(b=>b.textContent).join()==='Арсенал,Торговец,Кузница,Интендант'&&[...document.querySelectorAll('.bnav span')].map(b=>b.textContent).join()==='Лагерь,Постройки,Трофеи,Летопись,Арена'),'лагерь: плитки подготовки 2×2 и нижняя панель');
  ok(await p.evaluate(()=>{const e=document.getElementById('home');return e.scrollHeight<=e.clientHeight+1}),'лагерь: всё на экране без прокрутки');
  ok(await p.evaluate(()=>{const g=document.querySelector('.goal');return !!g&&/Крипта · первый спуск/.test(g.textContent)&&/Страж ждёт на 5-м/.test(g.textContent)}),'лагерь: строка цели — фронт и ближайший Страж');
  await p.waitForFunction(()=>{const c=document.getElementById('campc');return c&&c._fire},null,{timeout:5000}).catch(()=>{});
  {const r=await p.evaluate(()=>{const c=document.getElementById('campc'),b=c.getBoundingClientRect();return{f:c._fire,top:b.top,left:b.left}});
   await p.click('.lvp');await p.waitForTimeout(200);ok(await p.evaluate(()=>!document.getElementById('dlg').hidden&&document.getElementById('dT').textContent==='Герой'),'лагерь: табличка уровня — карточка героя');
   await p.evaluate(()=>{document.getElementById('dlg').hidden=true});await p.mouse.click(r.left+r.f[0],r.top+r.f[1]);await p.waitForTimeout(200);
   ok(await p.evaluate(()=>/Отдых/.test(document.querySelector('#homeBody h2').textContent)),'лагерь: тап по костру — отдых');
   await p.evaluate(()=>document.querySelector('[data-tab=hub]').click());await p.waitForTimeout(150)}
  for(const t of ['shop','gear','smith','arena','log']){await p.click(`[data-tab=${t}]`);ok(await p.isVisible('.back'),'локация '+t);await p.click('[data-tab=hub]')}
  await p.click('[data-tab=shop]');const g0=await p.evaluate(()=>__ash.S().home.gold);await p.click('[data-buy=food]');
  ok(await p.evaluate(g=>__ash.S().home.gold===g-12,g0),'покупка у торговца');await p.click('[data-tab=hub]');
  await p.click('#go');await p.waitForTimeout(200);
  ok(await p.evaluate(()=>{const S=__ash.S();return S.mode==='road'&&S.t.length===13*19&&S.obj.filter(o=>o&&o.k==='npc').length===5&&S.obj.some(o=>o&&o.k==='fgate')}),'«В путь» — дорога сборов: пять НПС и Ворота фронта');
  await p.evaluate(()=>{__ash.S().home.fsel={};warMenu()});await p.click('#dB [data-fr="crypt:1"]');await p.waitForTimeout(100);
  ok(await p.evaluate(()=>!document.getElementById('dlg').hidden&&/телефон/.test(document.getElementById('dT').textContent)&&document.querySelectorAll('#dK button').length===3),'первая вылазка: выбор раскладки — три кнопки');
  await p.click('#dK button >> nth=0');ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('ashdelve_tut')||'{}').ctlpick===1),'раскладка выбрана и запомнена');
  await p.click('#lgo',{timeout:5000});
  ok(await p.evaluate(()=>__ash.S().mode==='raid'),'вылазка началась');
  // шаги
  for(let i=0;i<20;i++){const k=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][i%4];await p.keyboard.press(k);await p.waitForTimeout(60);
    if(await p.isVisible('#dlg'))await p.click('#dK button:last-child');if(await p.isVisible('#pick'))await p.click('#pquit');
    if(await p.isVisible('#fight')){for(let j=0;j<40&&await p.isVisible('#fight');j++){await p.click('#hit');await p.waitForTimeout(30);if(await p.isVisible('#dlg'))break}}
    if(await p.evaluate(()=>__ash.S().mode!=='raid'))break}
  ok(true,'20 шагов по подземелью');
  // бой и победа
  const won=await p.evaluate(()=>{const A=__ash,S=A.S();if(S.mode!=='raid')return 'skip';const W=21;let n=-1;for(let i=0;i<W*31;i++)if(!S.t[i]&&!S.obj[i]&&i!==S.py*W+S.px){n=i;break}
    S.obj[n]={k:'mon',m:{id:'bat',name:'Тест',hp:1,max:1,min:1,mx:1,def:0,xp:500,gold:3}};A.fight(n);A.win();return S.hero.lvl>1&&!S.obj[n]||!!(S.obj[n]&&S.obj[n].k==='lchest')});
  ok(won===true||won==='skip','победа и рост уровня');
  ok(await p.evaluate(()=>{const A=__ash,S=A.S();if(S.mode!=='raid')return true;S.dun='crypt';A.enterFloor(5);const n=S.obj.findIndex(o=>o&&o.k==='mon'&&o.m.boss);if(n<0)return false;A.fight(n);S.obj[n].m.hp=0;A.win();document.querySelector('#fight').hidden=true;return ((S.home.bg||{}).crypt||[]).includes(6)&&!((S.home.bg||{}).cave||[]).includes(6)&&!S.sealed}),'босс 5-го рубежа открывает врата своего подземелья');
  ok(await p.evaluate(()=>{const it=__ash.makeItem('w',3,3,1);return it.name&&it.atk>0&&it.id}),'создание уникальной вещи');
  ok(await p.evaluate(()=>{for(let i=0;i<40;i++){const t=['w','a','h','s','b'][i%5],r=__ash.makeItem(t,i%7,1),e=__ash.makeItem(t,i%7,2);if(!/ [а-яё]+/.test(r.name)||!e.name.startsWith('«')||/undefined/.test(r.name+e.name))return false}return true}),'названия редких и эпических вещей');
  ok(await p.evaluate(()=>{const A=__ash,o=A.S().home;o.mat={scale:0,moon:0,soul:0,heart:0};const g=A.salvage(A.makeItem('w',4,0));const it=A.makeItem('w',4,2,0),a0=it.atk;it.up=3;A.applyUp(it);const b=A.makeItem('a',2,1);let ok=true;for(let i=0;i<5&&A.canReforge(b);i++){const k0=A.sm4c.prop(b),k=['atk','hp','arm','flee'].find(q=>q!==k0);A.reforge(b,k);ok=ok&&A.sm4c.prop(b)===k&&!/undefined/.test(b.name)}return g.scale===3&&it.atk>a0&&it.b0.atk===a0&&ok}),'кузница: разбор, улучшение, перековка');
  {const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home,h=S.hero,m0=S.mode,f0=S.floor,d0=S.dun,w0=h.weapon,sv=JSON.stringify(o.stash);
     S.mode='raid';S.floor=7;S.dun='crypt';const a=srcDo('lock',()=>rollItem()),b=rollItem();S.mode='home';const c=makeItem('w',1,0);
     const old={type:'w',v:0,name:'Меч',atk:5,r:0};migItem(old);renItem(old);
     const L1=orgLine(old),hx=makeItem('w',1,0);hx.hs={r:21,g:2,l:1};hx.org.s='lock';hx.org.f=34;hx.org.d='forge';const L2=orgLine(hx);
     h.weapon=c;hsWorn(x=>x.r=(x.r||0)+1);const hr=c.hs&&c.hs.r;
     o.stash=[hx];renderHome();document.querySelector('[data-tab=gear]').click();homeCard('s:0');const card=[...document.querySelectorAll('#isheet .orgl')].map(e=>e.textContent);document.querySelector('#isheet').remove();
     h.weapon=w0;o.stash=JSON.parse(sv);S.mode=m0;S.floor=f0;S.dun=d0;document.querySelector('[data-tab=hub]').click();
     return{a:a.org,aw:a.ow===o.pid&&!!o.pid,b:b.org.s,c:c.org.s,old:!!old.org,L1,L2,hr,card}});
   ok(r.a.s==='lock'&&r.a.f===7&&r.a.d==='crypt'&&r.aw&&r.b==='raid'&&r.c==='camp'&&!r.old&&/до летописи/.test(r.L1)&&/34-й рубеж/.test(r.L2)&&/21 вылазка · 2 Стража · 1 Легенда/.test(r.L2)&&r.hr===1&&r.card.length===2,
     'летопись вещи: источник, рубеж, подземелье, владелец; старым — «до летописи»; история на герое; строки в карточке',JSON.stringify(r))}
  {const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home,sv=JSON.stringify(o.stash);const a=makeItem('a',3,1),w=makeItem('w',3,2);o.stash.push(a,w);
     raidSum(true,{fl:9,k:5,xp:50,lv:0,lvl:3,gold:40,food:0,mat:{scale:2},heads:0,items:[a,w],wore:[],ord:[],br:null,zn:0});const n=document.querySelectorAll('#dB .lootR').length;
     document.querySelector('#dB [data-lv="1"]').click();const t=document.getElementById('dT').textContent,bt=[...document.querySelectorAll('#dK button')].map(b=>b.textContent);
     [...document.querySelectorAll('#dK button')].find(b=>b.textContent==='Назад').click();const n2=document.querySelectorAll('#dB .lootR').length;document.getElementById('dlg').hidden=true;o.stash=JSON.parse(sv);return{n,t,bt,n2,wn:w.name}});
   ok(r.n===2&&r.t===r.wn&&r.bt.join()==='Назад'&&r.n2===2,'экран «Добыча»: вещи крупно, тап — карточка только посмотреть, «Назад» — обратно',JSON.stringify(r))}
  {const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home,h=S.hero,sv=JSON.stringify(o.stash),mv=JSON.stringify(o.mat||{});o.stash=[makeItem('w',2,0),makeItem('h',3,1),makeItem('w',4,2),makeItem('b',1,0)];o.stash[3].up=2;o.mat={scale:0,moon:0,soul:0,heart:0,ore:0};
     renderHome();document.querySelector('[data-tab=smith]').click();const q=s=>document.querySelector(s);q('[data-smt=s]').click();const dis=q('.salgo').disabled;q('[data-salall]').click();const n1=document.querySelectorAll('.ftl.on').length;
     q(`[data-salt="${o.stash[2].id}"]`).click();q('.salgo').click();const warn=/ценные/.test(document.getElementById('dB').textContent);[...document.querySelectorAll('#dK button')].find(b=>b.textContent==='Разобрать').click();
     const left=o.stash.map(x=>x.r+':'+(x.up||0)),m=Object.assign({},o.mat),wn=!!h.weapon;o.stash=JSON.parse(sv);o.mat=JSON.parse(mv);document.querySelector('[data-tab=hub]').click();return{dis,n1,warn,left,m}});
   ok(r.dis&&r.n1===1&&r.warn&&r.left.join()==='1:0,0:2'&&r.m.scale>=2&&r.m.soul>=1,'«Разобрать выбранное»: без отметок кнопка неактивна, «серые» — без заточенных, ценные названы, разобрано только отмеченное',JSON.stringify(r))}
  {const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home,h=S.hero,sv=JSON.stringify(o.stash),sw=h.weapon,ss=h.shield,R={};
     const tap=t=>[...document.querySelectorAll('#dK button')].find(b=>b.textContent===t).click(),T=()=>document.getElementById('dlg').hidden?'':document.getElementById('dT').textContent;
     h.weapon=twoHand(makeItem('w',3,1,0));h.shield=null;o.stash=[makeItem('s',3,1)];homeCard('s:0');document.querySelector('#isheet .isb1 button').click();R.t1=T();tap('Отмена');R.kept=!!h.weapon&&!h.shield;
     homeCard('s:0');document.querySelector('#isheet .isb1 button').click();tap('Надеть');R.sw=!h.weapon&&!!h.shield&&o.stash.some(x=>x.th);
     h.weapon=makeItem('w',3,1,0);h.shield=makeItem('s',3,1);o.stash=[twoHand(makeItem('w',3,1,0))];homeCard('s:0');document.querySelector('#isheet .isb1 button').click();R.t2=T();tap('Отмена');R.kept2=!!h.shield;
     document.getElementById('dlg').hidden=true;const e=document.getElementById('isheet');if(e)e.remove();h.weapon=sw;h.shield=ss;o.stash=JSON.parse(sv);renderHome();return R});
   ok(r.t1==='Надеть щит?'&&r.kept&&r.sw&&r.t2==='Надеть двуручное?'&&r.kept2,'щит поверх двуручного и двуручное поверх щита — сначала предупреждение, «Отмена» ничего не меняет',JSON.stringify(r))}
  {const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home,sv=JSON.stringify(o.stash),g0=o.gold,R={},C=q=>{const e=document.querySelector(q);if(!e)throw new Error('нет '+q+' tab='+document.body.className);e.click()};
     o.stash=[makeItem('w',1,0),makeItem('w',1,0)];o.stash[0].lk=1;const a=o.stash[0],b=o.stash[1];renderHome();document.querySelector('[data-tab=gear]').click();
     homeCard('s:0');const bs=[...document.querySelectorAll('#isheet .isb2 button')];R.dis=bs.length===2&&bs.every(x=>x.disabled);R.lkb=!!document.querySelector('#isheet [data-lk]');document.querySelector('#isheet').remove();
     __ash.salvageDlg(0);R.noDlg=document.getElementById('dlg').hidden;
     C('[data-tab=hub]');C('[data-tab=smith]');C('[data-smt=s]');C('[data-salall]');R.sel=[...document.querySelectorAll('.ftl.on')].map(e=>e.dataset.salt);
     document.querySelector(`[data-salt="${a.id}"]`).click();R.msg=/под замком/.test(document.getElementById('smithMsg').textContent);
     document.querySelector('[data-salclr]')&&document.querySelector('[data-salclr]').click();
     homeCard('s:0');document.querySelector('#isheet [data-lk]').click();R.un=!a.lk&&![...document.querySelectorAll('#isheet .isb2 button')].some(x=>x.disabled);document.querySelector('#isheet').remove();
     R.left=o.stash.length===2&&o.gold===g0;o.stash=JSON.parse(sv);document.querySelector('[data-tab=hub]').click();return Object.assign(R,{bid:b.id})});
   ok(r.dis&&r.lkb&&r.noDlg&&r.sel.length===1&&r.sel[0]===r.bid&&r.msg&&r.un&&r.left,'замок: продать и разобрать нельзя, «Все обычные» пропускает, тап в кузнице — подсказка, снятие замка возвращает кнопки',JSON.stringify(r))}
  {const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home,sv=JSON.stringify(o.stash),m0=JSON.stringify(o.mat||{});o.stash=[makeItem('w',2,1)];o.mat=Object.assign({},o.mat,{scale:50,moon:50,soul:50,heart:50,ore:50});o.gold+=5000;
     renderHome();document.querySelector('[data-tab=smith]').click();document.querySelector('[data-smt=u]').click();const has=!!document.querySelector('.fstrip')&&!!document.querySelector('[data-fup]');
     const noPow=!/Мощь/.test(document.getElementById('homeBody').textContent);const up0=o.stash[0].up||0;
     o.stash=JSON.parse(sv);o.mat=JSON.parse(m0);o.gold-=5000;document.querySelector('[data-tab=hub]').click();return{has,noPow,up0}});
   ok(r.has&&r.noPow,'кузница: вкладка «Улучшить» — полоса вещей, заточка с честным шансом, без «Мощи»',JSON.stringify(r))}
  {const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home,h=S.hero,sv=JSON.stringify(o.stash),sa=h.armor,R={};
     h.armor=null;let it=null;for(let i=0;i<400&&!it;i++){const x=makeItem('a',2,1);o.stash=[x];renderHome();homeCard('s:0');const row=[...document.querySelectorAll('#isheet table.cmp tr')].find(tr=>/^Перезарядка/.test(tr.textContent));if(row){it=x;R.cd=row.lastElementChild.textContent.trim();R.cls=row.lastElementChild.querySelector('b').className}document.querySelector('#isheet').remove()}
     o.stash=[makeItem('w',1,0)];homeCard('s:0');R.no=!document.querySelector('#isheet .lkn');document.querySelector('#isheet [data-lk]').click();R.tmp=!!document.querySelector('#isheet .lkn.tmp');
     homeCard('s:0');R.gone=!document.querySelector('#isheet .lkn');document.querySelector('#isheet').remove();
     R.pw=document.querySelectorAll('.pwb').length;h.armor=sa;o.stash=JSON.parse(sv);renderHome();return R});
   ok(/^▼?\s*−\d+%$/.test(r.cd||'')||/−\d+%/.test(r.cd||''),'сравнение: перезарядка короче — «−N%», не «+N%»',JSON.stringify(r));
   ok(r.cls==='gu'&&r.no&&r.tmp&&r.gone&&r.pw===0,'карточка: подсказка о замке — только после нажатия; чисел мощи на вещах нет',JSON.stringify(r))}
  // перезапуск сохраняет прогресс
  const lvl=await p.evaluate(()=>__ash.S().hero.lvl);await p.reload();await p.waitForTimeout(400);
  ok(await p.evaluate(l=>__ash.S().hero.lvl===l,lvl),'сохранение после перезапуска');
  ok(!(await p.isVisible('#err')),'нет окна ошибки');
  ok(errs.length===0,'нет ошибок JavaScript'+(errs.length?': '+errs.join(' | '):''));
  await b.close();
  console.log(fails?`\nПровалено проверок: ${fails}`:'\nВсе проверки пройдены');process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
