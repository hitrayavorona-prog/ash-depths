// Проверка логики вылазки: каждая механика — отдельный сценарий.
// Запуск: node tests/raid.js  (нужен пакет playwright)
// сначала собираем index.html из src/, чтобы тест проверял свежий код
require('child_process').execFileSync(process.execPath,[require('path').join(__dirname,'..','build.js')],{stdio:'inherit'});
const {chromium}=require('playwright');
const path=require('path');
const URL='file://'+path.resolve(__dirname,'..','index.html')+'#test';
let fails=0;const ok=(c,name,extra)=>{console.log((c?'  ok  ':'  FAIL ')+name+(c||!extra?'':' → '+extra));if(!c)fails++};

(async()=>{
  const b=await chromium.launch();
  // свежая страница и новая игра для каждого сценария
  const fresh=async(o={})=>{const p=await b.newPage({viewport:{width:390,height:780}});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
    await p.goto(URL);await p.evaluate(t=>{localStorage.clear();if(t)localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1,"potcoach":1,"tktip":1,"ctlpick":1}')},!o.newbie);await p.reload();await p.waitForTimeout(300);
    await p.evaluate(([mf,au])=>{newRun();__ash.S().home.mf=mf;document.getElementById('title').hidden=true;window.__noAuto=!au},[o.mf||0,!!o.auto]);return p}; // автоатака выключена в точных проверках боя; {auto:1} — включить
  const done=async(p,name)=>{ok(!p.errs.length,name+': без ошибок JS',p.errs.join(' | '));await p.close()};

  // 1. Старт вылазки: еда, здоровье, зелья, масло, отмычки
  {const p=await fresh();const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home,h=S.hero;o.food=3;o.potions=9;o.oil=5;o.picks=8;h.hp=1;startRaid();
    return {food:o.food,hpFull:h.hp===__ash.maxHp(),pot:h.potions,potHome:o.potions,potMax:__ash.potMax(),torch:S.torch,oil:o.oil,picks:S.picks,picksHome:o.picks,mode:S.mode,surf:S.surf,raids:o.raids}});
    ok(r.food===2,'старт: съеден 1 паёк');ok(r.hpFull,'старт: здоровье полное');
    ok(r.pot===Math.min(9,r.potMax)&&r.pot+r.potHome===9,'старт: зелья взяты не больше лимита, остальные дома');
    ok(r.torch===100&&r.oil===3,'старт: 2 масла ушли в факел (60+2×20)');ok(r.picks===5&&r.picksHome===3,'старт: не больше 5 отмычек');
    ok(r.mode==='raid'&&r.raids===1,'старт: вылазка начата, счётчик вылазок');await done(p,'старт')}

  // 2. Голодный старт
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,h=S.hero,out={};out.home=A.maxHp();o.food=0;startRaid();out.hng=S.rs.hng;out.hp=h.hp;out.mx=A.maxHp();
      h.hp=1;h.hp=Math.min(A.maxHp(),h.hp+999);out.cap=h.hp;S.mode='home';out.back=A.maxHp();
      o.food=0;o.bld={hearth:2};startRaid();out.h2=S.rs.hng;o.food=1;startRaid();out.fed=S.rs.hng||0;out.fedMx=A.maxHp();return out});
    ok(Math.abs(r.hng-.2)<1e-9&&r.mx===Math.round(r.home*.8)&&r.hp===r.mx,'без еды: −20% к наибольшему здоровью, старт с полным уменьшенным',JSON.stringify(r));
    ok(r.cap===r.mx&&r.back===r.home,'голод: лечение не выше уменьшенного; дома — полное здоровье',JSON.stringify(r));
    ok(Math.abs(r.h2-.1)<1e-9&&r.fed===0&&r.fedMx===r.home,'голод: Очаг 2 — только −10%; сытый — без штрафа',JSON.stringify(r));await done(p,'голодный старт')}
  // 2a. Нет пайка: перед выходом напоминание; «Купить паёк и идти» — сытый, «Идти голодным» — голод; с едой — без окна
  {const p=await fresh();const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),o=S.home,out={};const zz=t=>new Promise(f=>setTimeout(f,t));const btn=t=>[...document.querySelectorAll('#dK button')].find(b=>b.textContent.includes(t));
      o.food=0;o.gold=500;descend('crypt',1);out.t1=document.getElementById('dT').textContent;out.b1=[...document.querySelectorAll('#dK button')].map(b=>b.textContent);out.m1=S.mode;btn('Купить паёк').click();await zz(50);out.m2=S.mode;out.g=o.gold;out.hng1=S.rs.hng||0;
      S.mode='home';o.food=0;descend('crypt',1);btn('Идти голодным').click();await zz(50);out.hng2=S.rs.hng;
      S.mode='home';o.food=0;o.gold=0;descend('crypt',1);out.b3=[...document.querySelectorAll('#dK button')].map(b=>b.textContent);document.getElementById('dlg').hidden=true;
      S.mode='home';o.food=2;descend('crypt',1);out.m4=S.mode;return out});
    ok(r.t1==='Нет пайка'&&r.m1==='home'&&r.m2==='raid'&&r.hng1===0&&r.g<500,'нет пайка: окно; «Купить паёк и идти» — сытый выход',JSON.stringify(r));
    ok(Math.abs(r.hng2-.2)<1e-9,'нет пайка: «Идти голодным» — голод',JSON.stringify(r));
    ok(!r.b3.some(b=>/Купить/.test(b))&&r.m4==='raid','нет пайка: без золота кнопки покупки нет; с едой — выход без окна',JSON.stringify(r));await done(p,'нет пайка')}

  // 3. Генерация рубежей: инварианты на 1–15 рубежах
  {const p=await fresh();const r=await p.evaluate(()=>{const S=__ash.S();startRaid();const errs=[];
    const reach=(t,s)=>bfs(t,s);
    for(let f=1;f<=15;f++)for(let k=0;k<12;k++){S.dun='crypt';enterFloor(f,k%3===0);const [W]=__ash.WH();const s=S.py*W+S.px,e=S.ey*W+S.ex,d=reach(S.t,s);
      if(S.t[s])errs.push(f+': старт в стене');if(d[e]<0)errs.push(f+': лестница вниз недостижима');
      if(S.ox>=0){const q=S.oy*W+S.ox;if(S.t[q]||d[q]<0)errs.push(f+': выход наверх недостижим')}
      if(f<=3&&S.ox<0)errs.push(f+': нет выхода наверх на 1–3 рубеже');if(k%3===0&&S.ox<0)errs.push(f+': нет выхода на рубеже прибытия через Врата');
      if(f%5===0){const bi=S.obj.findIndex(o=>o&&o.k==='mon'&&o.m.boss);if(bi<0||!S.sealed)errs.push(f+': нет Стража/печати');else if(Math.abs(bi%W-S.ex)+Math.abs(((bi/W)|0)-S.ey)!==1)errs.push(f+': Страж не у лестницы')}
      S.obj.forEach((o,i)=>{if(!o)return;if(S.t[i])errs.push(f+': объект в стене '+o.k);if(i===s||i===e)errs.push(f+': объект на старте/лестнице '+o.k);if(o.k!=='mon'&&d[i]<0)errs.push(f+': недостижимый объект '+o.k)});
      if(S.chasers.length||S.ret.length)errs.push(f+': погоня перенеслась на новый рубеж')}
    return errs.slice(0,6)});
    ok(!r.length,'генерация 180 рубежей: всё достижимо, выходы на месте',r.join('; '));await done(p,'генерация')}

  // 4. Гибель (глубже закреплённого, шаг 3б): одна надетая вещь остаётся на рубеже (оружие — взамен выдаётся оружие Ордена), рюкзак теряется, склад цел
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home;o.best=5;h.weapon=A.makeItem('w',2,1);o.stash=[A.makeItem('a',1,0)];startRaid();
    S.dun='crypt';enterFloor(7);S.bag.gold=77;S.bag.items.push(A.makeItem('h',1,0));const n=S.obj.findIndex(x=>x&&x.k==='mon');A.fight(n);h.hp=0;die();A.F().done();
    return {mode:S.mode,weapon:h.weapon,stash:o.stash.length,gold:o.gold,lost:o.lost,hp:h.hp===__ash.maxHp(),keys:['bag','obj','t','chasers'].filter(k=>k in S),dlg:document.getElementById('dB').textContent}});
    ok(r.mode==='home'&&r.weapon&&r.weapon.oW===1,'смерть: своё оружие осталось на рубеже, на герое — оружие Ордена');ok(r.stash===1,'смерть: склад не тронут');ok(r.gold===20,'смерть: золото из рюкзака не дошло домой');
    ok(r.lost===1&&r.hp,'смерть: счётчик гибелей, здоровье восстановлено');ok(!r.keys.length,'смерть: данные вылазки очищены',r.keys.join());
    ok(/7-й рубеж/.test(r.dlg)&&/Защита Пелены\s*рубежи 1–\d+/.test(r.dlg),'смерть: в сообщении верный рубеж и где кончается Пелена',r.dlg.slice(0,200));await done(p,'смерть')}

  // 4b. Поражение (не глубже рекорда; первые 5 рубежей — всегда): сумка потеряна, надетое на месте и надломлено (−30%), зелья, отмычки, стрелы — домой
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home,out={};
    const run=(best,fl,dn)=>{o.best=best;o.bd={crypt:best};o.potions=3;o.picks=2;o.arrows=12;h.weapon=A.makeItem('w',3,1);h.armor=A.makeItem('a',3,1);delete h.weapon.crk;startRaid();S.dun=dn||'crypt';enterFloor(fl);S.bag.gold=77;S.bag.items.push(A.makeItem('h',1,0));
      const n=S.obj.findIndex(x=>x&&x.k==='mon');A.fight(n);h.hp=0;die();A.F().done();return document.getElementById('dT').textContent};
    out.t1=run(0,2);const w=h.weapon,a=h.armor;
    out.d1={mode:S.mode,w:!!w&&w.crk===1,a:!!a&&a.crk===1,gold:o.gold,pot:o.potions,picks:o.picks,arw:o.arrows,def:o.defeats,lost:o.lost,hp:h.hp===A.maxHp(),title:document.getElementById('dT').textContent,dlg:document.getElementById('dB').textContent};
    const raw=w.atk;
    // свойства надломленной вещи ×0,7: урон в бою и цена продажи
    out.pw=(()=>{const p1=A.power();delete w.crk;const p0=A.power();w.crk=1;return [p0-p1,raw*.3*(A.wKind&&A.wKind()==='mace'?1.2:1)]})(); /* булава ×1,2 к удару — вещь в тесте случайная */
    out.val=(()=>{const v1=A.itemVal(w);delete w.crk;const v0=A.itemVal(w);w.crk=1;return Math.abs(v1-Math.round(v0*.7))<=2})();
    out.txt=A.itemTxt(w).includes('надломлено');
    // рекорд 8: пал на 8-м — поражение, на 9-м — гибель
    out.t8=run(8,8);out.w8=!!h.weapon;out.t9=run(8,9);out.w9=(o.res||[]).length;
    // граница своя у каждого подземелья: в крипте дошёл до 8-го, а в топях 7-й — уже гибель, 5-й — поражение (людские земли)
    out.s7=run(8,7,'swamp');out.bd=JSON.stringify(o.bd);out.s5=run(8,5,'swamp');
    return out});
    ok(/^Поражение/.test(r.t1)&&r.d1.mode==='home'&&r.d1.w&&r.d1.a,'поражение: на 2-м рубеже без рекорда (первые 5 — всегда под Пеленой) — надетое на месте, надломлено',JSON.stringify(r));
    ok(r.d1.gold===20&&r.d1.pot===3&&r.d1.picks===2&&r.d1.arw===12,'поражение: сумка потеряна; зелья, отмычки, стрелы вернулись домой',JSON.stringify(r.d1));
    ok(r.d1.def===1&&r.d1.lost===0&&r.d1.hp&&/^Поражение/.test(r.d1.title)&&/Надломлено/.test(r.d1.dlg)&&/Сохранилось/.test(r.d1.dlg),'поражение: счётчик поражений (не гибелей), окно «Поражение» с надломом и тем, что осталось',r.d1.dlg.slice(0,300));
    ok(Math.abs(r.pw[0]-r.pw[1])<.01&&r.val&&r.txt,'надлом: урон вещи ×0,7, цена ×0,7, в описании «надломлено»',JSON.stringify(r));
    ok(/^Поражение/.test(r.t8)&&r.w8&&r.t9==='Ты погиб на 9-м рубеже'&&r.w9===1,'граница 8 в крипте: пал на 8-м — поражение, на 9-м — гибель (одна вещь осталась на рубеже)',JSON.stringify(r));
    ok(r.s7==='Ты погиб на 7-м рубеже'&&/^Поражение/.test(r.s5)&&r.bd==='{"crypt":8}','граница своя у подземелья: в топях 7-й — гибель, 5-й — поражение; гибель границу топей не сдвинула',JSON.stringify(r));await done(p,'поражение')}

  // 4b2. Поражение: своё из убежища остаётся надломленным (даже убранное в сумку), найденное в вылазке пропадает (даже надетое)
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home,out={};o.best=0;
    const sw=A.makeItem('w',3,1),hm=A.makeItem('h',3,1),ar0=A.makeItem('a',3,1);h.weapon=sw;h.helmet=hm;h.armor=ar0;startRaid();S.dun='crypt';enterFloor(2);
    const fa=A.makeItem('a',3,2),fb=A.makeItem('b',3,1);h.armor=fa;S.bag.items.push(ar0);h.helmet=null;S.bag.items.push(hm);h.boots=fb; // в вылазке: надел найденные доспех и сапоги, своё убрал в сумку
    const n=S.obj.findIndex(x=>x&&x.k==='mon');A.fight(n);h.hp=0;die();A.F().done();
    const inStash=it=>o.stash.includes(it);
    out.own=[h.weapon===sw&&sw.crk===1,inStash(hm)&&hm.crk===1,inStash(ar0)&&ar0.crk===1];
    out.found=[!h.armor,!h.boots,!inStash(fa),!inStash(fb)];
    const B=document.getElementById('dB').textContent;out.sum=[/вещи из вылазки ×\d/.test(B)];
    // старое сохранение посреди вылазки (без списка своего) — всё надетое считается своим
    const w2=A.makeItem('w',3,1);h.weapon=w2;startRaid();S.dun='crypt';enterFloor(2);delete S.rs.own;const n2=S.obj.findIndex(x=>x&&x.k==='mon');A.fight(n2);h.hp=0;die();A.F().done();out.old=h.weapon===w2&&w2.crk===1;
    return out});
    ok(r.own.every(Boolean),'поражение: своё из убежища надломлено — и надетое, и убранное в сумку (оно на складе)',JSON.stringify(r));
    ok(r.found.every(Boolean)&&r.sum.every(Boolean),'поражение: найденное в вылазке пропало, даже надетое; видно в итогах',JSON.stringify(r));
    ok(r.old,'поражение: старое сохранение без списка своего — надетое остаётся',JSON.stringify(r));await done(p,'поражение: своё и найденное')}

  // 4c. Починка у кузнеца: ¼ цены целой вещи + 1 материал её редкости; не хватает — вещь остаётся надломленной
  {const p=await fresh();const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home,out={};const zz=t=>new Promise(f=>setTimeout(f,t));
    h.weapon=A.makeItem('w',3,1);h.weapon.crk=1;const w=Object.assign({},h.weapon);delete w.crk;const g=Math.max(5,Math.round(A.itemVal(w)/4/5)*5);
    o.gold=g-1;o.mat={scale:0,moon:1,soul:0,heart:0};document.getElementById('title').hidden=true;showHome();document.querySelector('[data-tab="smith"]').click();await zz(50);
    const btn=()=>document.querySelector('button[data-fix="h:weapon"]');out.row=!!btn()&&btn().disabled;btn().click();await zz(50);out.poor=[h.weapon.crk===1,o.gold===g-1,o.mat.moon===1,!!btn()];
    o.gold=g+10;showHome();document.querySelector('[data-tab="smith"]').click();await zz(50);out.can=!btn().disabled;btn().click();await zz(50);
    out.fixed=[!h.weapon.crk,o.gold===10,o.mat.moon===0,!btn(),/починена/.test(document.getElementById('smithMsg').textContent)];return out});
    ok(r.row&&r.poor.every(Boolean),'починка: карточка у кузнеца; не хватает золота — кнопка неактивна, ничего не списано',JSON.stringify(r));
    ok(r.can&&r.fixed.every(Boolean),'починка: ¼ цены целой вещи и 1 лунная сталь (редкая) — надлом снят',JSON.stringify(r));await done(p,'починка')}

  // 4c2. Починка простым материалом: нет нужного — ступень ниже ×2, двумя ×5, тремя ×15; дороже материал не берётся
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home,out={};
    const u=A.makeItem('w',3,3);u.crk=1;h.weapon=u;o.gold=99999;
    const c=()=>JSON.stringify(A.fixCost(u).m);
    o.mat={scale:99,moon:99,soul:99,heart:1};out.a=c();
    o.mat={scale:99,moon:99,soul:2,heart:0};out.b=c();
    o.mat={scale:99,moon:5,soul:1,heart:0};out.c=c();
    o.mat={scale:15,moon:4,soul:1,heart:0};out.d=c();
    o.mat={scale:14,moon:4,soul:1,heart:0};out.e=c();out.eNo=!fixItem('h:weapon')&&u.crk===1;
    o.mat={scale:0,moon:5,soul:1,heart:0};out.f=fixItem('h:weapon')&&!u.crk&&o.mat.moon===0&&o.mat.soul===1;
    const g=A.makeItem('w',3,0);g.crk=1;o.mat={scale:0,moon:9,soul:9,heart:9};out.g=JSON.stringify(A.fixCost(g).m);return out});
    ok(r.a==='{"heart":1}'&&r.b==='{"soul":2}'&&r.c==='{"moon":5}'&&r.d==='{"scale":15}','починка уникальной: сердце ×1, иначе пепел ×2, лунная ×5, окалина ×15',JSON.stringify(r));
    ok(r.e==='{"heart":1}'&&r.eNo&&r.f,'починка: не хватает ничего — просит своё и не чинит; лунная ×5 списана',JSON.stringify(r));
    ok(r.g==='{"scale":1}','серую вещь дорогим материалом не чинят',JSON.stringify(r));await done(p,'починка простым материалом')}

  // 4d. За пределами Пелены: у лестницы вниз — предупреждение, если следующий рубеж глубже рекорда; на таком рубеже — одно сообщение и красноватый номер рубежа
  {const p=await fresh();const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),o=S.home,out={};const zz=t=>new Promise(f=>setTimeout(f,t));o.best=6;o.bd={crypt:6};startRaid();S.dun='crypt';
    ['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
    enterFloor(5);hud();askExit();out.s5=!/за пределами Пелены/.test(document.getElementById('dB').textContent);out.c5=document.getElementById('floor').style.color==='';document.getElementById('dlg').hidden=true;
    enterFloor(6);hud();askExit();out.s6=/7-й рубеж глубже, чем ты заходил в этом подземелье/.test(document.getElementById('dB').textContent);document.getElementById('dlg').hidden=true;
    const seen=async ms=>{const t0=Date.now();while(Date.now()-t0<ms){if(/за пределами Пелены/.test(document.getElementById('msg').textContent))return true;await zz(100)}return false}; /* сообщение через ~5 с; другая надпись может его сменить — следим всё время, а не в одну точку */
    enterFloor(7);hud();out.c7=document.getElementById('floor').style.color!=='';out.m7=await seen(8000);
    say('');enterFloor(8);out.m8once=!(await seen(7000));return out});
    ok(r.s5&&r.c5&&r.s6,'Пелена: у лестницы с 6-го (рекорд 6) — предупреждение про 7-й, с 5-го — нет',JSON.stringify(r));
    ok(r.c7&&r.m7&&r.m8once,'Пелена: на 7-м — красноватый номер рубежа и одно сообщение за вылазку',JSON.stringify(r));await done(p,'за пределами Пелены')}

  // 4e. Надлом виден: карточка вещи — действующее красным, целое зачёркнуто; на сборах — строка с кнопкой «В кузницу»; в начале вылазки — сообщение
  {const p=await fresh();const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home,out={};const zz=t=>new Promise(f=>setTimeout(f,t));document.getElementById('title').hidden=true;
    h.weapon=A.makeItem('w',3,1);h.weapon.atk=20;h.weapon.crk=1;itemCard('h:weapon');const B=document.querySelector('#isheet .isp');out.card=[/\+14/.test(B.innerHTML),/<s[^>]*>20<\/s>/.test(B.innerHTML),!/надломлено/.test(B.querySelector('h3').textContent),/надломлено/.test(B.textContent)];document.getElementById('isheet').remove();
    roadEnter('camp');roadTab('gear');await zz(50);out.prep=/Оружие треснуло/.test(document.getElementById('home').textContent)&&!!document.querySelector('#home button[data-rd="do:fix"]');
    startRaid();await zz(3900);out.msg=/Снаряжение надломлено: 1/.test(document.getElementById('msg').textContent);return out});
    ok(r.card.every(Boolean)&&r.prep&&r.msg,'надлом виден: карточка (+14, зачёркнуто 20), строка на Складе с кнопкой в кузницу, сообщение в начале вылазки',JSON.stringify(r));await done(p,'надлом виден')}

  // 2b. Паёк в долг у Ордена: нет еды и денег — кнопка «в долг»; долг = цена × 1,25; удерживается при выносе добычи; на итогах и в убежище — строки
  {const p=await fresh();const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),o=S.home,out={};const zz=t=>new Promise(f=>setTimeout(f,t));const btns=()=>[...document.querySelectorAll('#dK button')].map(b=>b.textContent);
      const sum=async re=>{for(let i=0;i<40&&!re.test(document.getElementById('dB').textContent);i++){const L=document.getElementById('load');if(L&&!L.hidden)document.getElementById('lgo').click();await zz(150)}return document.getElementById('dB').textContent};
      o.food=0;o.gold=5;descend('crypt',1);out.b=btns();out.txt=document.getElementById('dB').textContent;[...document.querySelectorAll('#dK button')].find(b=>/в долг/.test(b.textContent)).click();await zz(50);
      out.mode=S.mode;out.hng=S.rs.hng||0;out.debt=o.debt;out.food=o.food;
      S.bag.gold=4;extract();out.s1=await sum(/Орден удержал/);out.d1=o.debt;out.g1=o.gold;document.getElementById('dlg').hidden=true;
      tab='hub';renderHome();out.hub=document.getElementById('home').textContent;
      o.food=1;descend('crypt',1);S.bag.gold=100;extract();out.s2=await sum(/Свободен/);out.d2=o.debt;out.g2=o.gold;document.getElementById('dlg').hidden=true;
      tab='hub';renderHome();out.hub2=/Должник/.test(document.getElementById('home').textContent);return out});
    ok(r.b.some(b=>/в долг/.test(b))&&!r.b.some(b=>/Купить/.test(b))&&/Вернёшь 15 золота/.test(r.txt),'долг: без денег — кнопка «в долг», вернёшь 15',JSON.stringify(r.b));
    ok(r.mode==='raid'&&r.hng===0&&r.debt===15&&r.food===0,'долг: паёк взят, вылазка сытая, долг 15',JSON.stringify(r));
    ok(r.d1===6&&r.g1===0,'долг: удержано всё, что было (9 из 15), остаток 6',JSON.stringify([r.d1,r.g1]));
    ok(/Орден удержал 9 золота за паёк\. Осталось долга: 6/.test(r.s1),'долг: строка на итогах с остатком',r.s1.slice(0,300));
    ok(/Долг Ордену: 6/.test(r.hub),'долг: в лагере — строка «Долг Ордену» в блоке готовности',r.hub.slice(0,200));
    ok(/Орден удержал 6 золота за паёк\. Свободен!/.test(r.s2)&&r.g2>=94,'долг: остаток удержан — «Свободен!»',r.s2.slice(0,300));
    ok(r.d2===0&&!r.hub2,'долг: после уплаты — не должник',JSON.stringify(r));await done(p,'паёк в долг')}
  // 5. Залога у Пелены больше нет (2026-12-14): на сборах нет кнопки; выход не берёт плату; залог из старого сохранения возвращается целиком
  {const p=await fresh();const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home,out={};const zz=t=>new Promise(f=>setTimeout(f,t));o.gold=500;
    document.getElementById('title').hidden=true;tab='gear';renderHome();await zz(50);out.btn=!document.querySelector('[data-inso]')&&!/Залог/.test(document.getElementById('home').textContent);
    descend('crypt',1);out.free=o.gold===500&&!S.ins;S.ins=[{id:'x',c:40},{id:'y',c:25}];extract();out.g=o.gold;for(let i=0;i<40&&!/Залога у Пелены больше нет/.test(document.getElementById('dB').textContent);i++){const L=document.getElementById('load');if(L&&!L.hidden)document.getElementById('lgo').click();await zz(150)}out.ref=o.gold===565&&/Залога у Пелены больше нет/.test(document.getElementById('dB').textContent);
    return out});
    ok(r.btn&&r.free,'залог убран: на сборах нет кнопки «Залог», выход ничего не списывает',JSON.stringify(r));
    ok(r.ref,'залог из старого сохранения: при возвращении — назад целиком, с пояснением',JSON.stringify(r));await done(p,'залог убран')}

  // 6. Выход с добычей: всё переносится домой
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home;h.armor=A.makeItem('a',2,0);o.gold=5000;o.mat={scale:9,moon:9,soul:9,heart:9};o.picks=4;o.potions=2;
    descend('crypt',1);const g0=o.gold,c=0;S.bag.gold=50;S.bag.food=2;S.bag.items.push(A.makeItem('b',1,0));S.bag.mat={scale:3};S.picks=2;const f0=o.food,s0=o.stash.length,m0=o.mat.scale;
    extract();return {gold:o.gold-g0,exp:50+Math.floor(c/2),food:o.food-f0,stash:o.stash.length-s0,scale:o.mat.scale-m0,picks:o.picks,pot:o.potions,mode:S.mode,saved:o.saved,keys:['bag','ins','rs','relics'].filter(k=>k in S)}});
    ok(r.gold===r.exp,'выход: золото из рюкзака',r.gold+' vs '+r.exp);ok(r.food===2&&r.stash===1&&r.scale===3,'выход: еда, вещи и материалы дома');
    ok(r.picks===2&&r.pot===2,'выход: оставшиеся отмычки и зелья вернулись');ok(r.mode==='road'&&r.saved===1&&!r.keys.length,'выход: вылазка закрыта, данные очищены, герой на дороге сборов',r.keys.join());await done(p,'выход')}

  // 7. Погоня: потеряв след, монстр возвращается на пост; спуск по лестнице сбрасывает погоню
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S();startRaid();S.dun='crypt';enterFloor(1);const [W]=A.WH();['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);
    // монстр «пробежал» две клетки от поста и потерял след (берём монстра, у которого такая клетка есть)
    const P0=S.py*W+S.px,dp0=bfs(S.t,P0);let n=-1,far=-1;for(let q=0;q<S.obj.length&&far<0;q++){if(!S.obj[q]||S.obj[q].k!=='mon')continue;const d=bfs(S.t,q);for(let i=0;i<d.length;i++)if(d[i]===2&&!S.obj[i]&&!S.t[i]&&dp0[i]>2){far=i;n=q;break}}
    const m=S.obj[n].m;m.hn=n;
    S.obj[far]=S.obj[n];S.obj[n]=null;S.chasers=[{n:far,t:999,left:1,fx:far%W+.5,fy:((far/W)|0)+.5}];
    const P=S.py*W+S.px,dp=bfs(S.t,P);const mr=Math.random;Math.random=()=>0;chaseTick();Math.random=mr;
    const lost=!S.chasers.length&&S.ret.length===1&&dp[far]>2;
    for(let k=0;k<400;k++)retMove(.05);
    const home=S.obj[n]&&S.obj[n].m===m&&!S.ret.length;const dbg={ret:S.ret.length,at:S.obj.findIndex(x=>x&&x.m===m),n};
    S.chasers=[{n,t:0}];enterFloor(2);return {lost,home,dbg,far:dp[far],reset:!S.chasers.length&&!S.ret.length}});
    ok(r.lost,'погоня: монстр теряет след и уходит на пост',JSON.stringify(r));ok(r.home,'погоня: монстр дошёл до своей клетки',JSON.stringify(r));ok(r.reset,'погоня: на новом рубеже никто не гонится');await done(p,'погоня')}

  // 8. Побег: на кнопке тот же шанс, что и на деле (с учётом врагов рядом)
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S();startRaid();S.dun='crypt';enterFloor(3);
    const ms=S.obj.map((o,i)=>o&&o.k==='mon'&&!o.m.boss?i:-1).filter(i=>i>=0);A.fight(ms[0],ms.slice(1,3));
    const shown=+document.getElementById('flee').textContent.match(/(\d+)%/)[1];return {shown,real:Math.round(A.fleeNow()*100),q:A.F().queue.length}});
    ok(r.shown===r.real,'побег: процент на кнопке = настоящий шанс',JSON.stringify(r));await done(p,'побег')}

  // 9. Сундуки: разбитый силой — только золото; вскрытый отмычкой — с вещью
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S();startRaid();S.dun='crypt';enterFloor(3);const [W]=A.WH();let br=0,okI=0,N=60;
    for(let k=0;k<N;k++){const n=S.obj.findIndex((o,i)=>!o&&!S.t[i]);S.obj[n]={k:'lchest',tier:1};lockLoot(n,1,true);
      const L=S.obj.filter(o=>o&&o.k==='loot');if(L.every(o=>o.L.t==='gold'))br++;S.obj.forEach((o,i)=>{if(o&&o.k==='loot')S.obj[i]=null});
      S.obj[n]={k:'lchest',tier:1};lockLoot(n,1,false);if(S.obj.some(o=>o&&o.k==='loot'&&(o.L.t==='gear'||o.L.t==='mat')))okI++;S.obj.forEach((o,i)=>{if(o&&o.k==='loot')S.obj[i]=null})}
    return {br,okI,N}});
    ok(r.br===r.N,'сундук силой: уцелело только золото',JSON.stringify(r));ok(r.okI===r.N,'сундук отмычкой: всегда есть вещь или материалы вместо неё',JSON.stringify(r));await done(p,'сундуки')}

  // 10. Ловушки не убивают; дротики — только золото
  {const p=await fresh();const r=await p.evaluate(()=>{const S=__ash.S(),h=S.hero;startRaid();S.dun='crypt';enterFloor(6);h.hp=2;
    ['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);const[W]=__ash.WH(),P=S.py*W+S.px,q=[P+1,P-1,P+W,P-W].find(q=>!S.t[q]&&!S.obj[q]);S.obj[q]={k:'trap',kind:'spikes',chk:1};__ash.walk(q);const hp=h.hp;S.bag.mat={};trapReward('darts');return {hp,mat:Object.keys(S.bag.mat).length,msg:document.getElementById('msg').textContent}});
    ok(r.hp>=1,'ловушка: не убивает (здоровье ≥ 1)');ok(r.mat===0&&!/материал/.test(r.msg),'дротики: только золото и без слов про материалы',r.msg);await done(p,'ловушки')}

  // 11. Факел: гаснет по шагам, в темноте приходят Твари
  {const p=await fresh();const r=await p.evaluate(()=>{const S=__ash.S();startRaid();S.dun='crypt';enterFloor(2);S.torch=2;torchTick();torchTick();const t=S.torch;let hor=0;
    for(let k=0;k<200;k++){torchTick();}hor=S.obj.filter(o=>o&&o.k==='mon'&&o.m.id==='horror').length;return {t,hor,ch:S.chasers.length}});
    ok(r.t===0,'факел: гаснет до нуля');ok(r.hor>0&&r.hor<=3+r.ch,'факел: в темноте появляются Твари',JSON.stringify(r));await done(p,'факел')}

  // 12. Артефакт: даёт эффект и пропадает после вылазки
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S();startRaid();S.dun='crypt';enterFloor(1);const s0=__ash.stA('str');S.relics=['shroom'];const s1=__ash.stA('str');const bar=!document.getElementById('fxbar').hidden||(hud(),!document.getElementById('fxbar').hidden);
    extract();return {s0,s1,bar,after:__ash.stA('str'),left:'relics' in S}});
    ok(r.s1===r.s0+1,'артефакт: +1 к силе во время вылазки',JSON.stringify(r));ok(r.bar,'артефакт: виден в полоске на карте');ok(r.after===r.s0&&!r.left,'артефакт: после вылазки эффект снят');await done(p,'артефакт')}

  // 13. Сохранение посреди вылазки: после перезагрузки всё на месте
  {const p=await fresh();await p.evaluate(()=>{const S=__ash.S();startRaid();S.dun='crypt';enterFloor(2);S.bag.gold=33;S.torch=41;save()});
    const before=await p.evaluate(()=>{const S=__ash.S();return JSON.stringify([S.floor,S.px,S.py,S.bag.gold,S.torch,S.obj.filter(Boolean).length])});
    await p.reload();await p.waitForTimeout(400);const after=await p.evaluate(()=>{const S=__ash.S();return JSON.stringify([S.floor,S.px,S.py,S.bag.gold,S.torch,S.obj.filter(Boolean).length])});
    ok(before===after,'сохранение: вылазка восстановилась после перезагрузки',before+' vs '+after);await done(p,'сохранение')}

  // 14. Врата: рубеж прибытия всегда с выходом наверх
  {const p=await fresh();const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home;o.bg={crypt:[6]};let miss=0;
    for(let k=0;k<40;k++){S.mode='home';o.food=9;descend('crypt',6);if(S.floor!==6||S.ox<0)miss++}['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);return miss});
    ok(r===0,'врата: на рубеже прибытия есть выход наверх',r+' из 40 без выхода');await done(p,'врата')}

  // 15. Обучение при первой встрече: замок ждёт кнопку «Начать», второй раз — без объяснения (у ловушек обучения больше нет — они срабатывают прямо на карте)
  {const p=await fresh({newbie:1});const r=await p.evaluate(async()=>{const S=__ash.S();startRaid();S.dun='crypt';enterFloor(1);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);
    const dlg=()=>!document.getElementById('dlg').hidden;
    const n=S.obj.findIndex((x,i)=>!x&&!S.t[i]);S.obj[n]={k:'lchest',tier:0};S.picks=3;pickStart(n);const d={dlg:dlg(),pick:!document.getElementById('pick').hidden};
    document.querySelector('#dK button').click();const e={pick:!document.getElementById('pick').hidden};document.getElementById('pquit').click();
    pickStart(n);const f={dlg:dlg(),pick:!document.getElementById('pick').hidden};
    return {d,e,f}});
    ok(r.d.dlg&&!r.d.pick&&r.e.pick,'обучение: первый замок объясняет, затем открывается');
    ok(!r.f.dlg&&r.f.pick,'обучение: второй замок — сразу');await done(p,'обучение')}

  // 16. Советы: по одному, с паузой, каждый один раз, не в бою, выключаются
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S();startRaid();S.dun='crypt';enterFloor(1);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);
    const tip=()=>document.getElementById('rmsg'),rq=()=>document.getElementById('rq'),vis=()=>!rq().hidden; /* совет теперь — строка и «?»; полный текст — в нижней строке */A.tipGap();
    S.bag.gold=5;tipCheck();const a=vis()&&/добыча/.test(tip().textContent);
    S.torch=20;rq().hidden=true;tipCheck();const gap=!vis();// пауза между советами
    A.tipGap();tipCheck();const b=vis()&&!/добыча/.test(tip().textContent);
    rq().hidden=true;A.tipGap();S.torch=100;S.seen.fill(0);S.relics=[];tipCheck();const once=!vis();// показанные не повторяются, остальные ждут своего момента
    S.relics=['x'];document.getElementById('fight').hidden=false;A.tipGap();tipCheck();const fight=!vis();document.getElementById('fight').hidden=true;
    localStorage.setItem('ashdelve_tut',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('ashdelve_tut')),{off:1})));A.tipGap();tipCheck();const off=!vis();
    return {a,gap,b,once,fight,off}});
    ok(r.a,'советы: появляется совет про рюкзак',JSON.stringify(r));ok(r.gap,'советы: между советами пауза');ok(r.b,'советы: следующий совет — другой');
    ok(r.once,'советы: показанный не повторяется');ok(r.fight,'советы: не во время боя');ok(r.off,'советы: выключаются в «Отдыхе»');await done(p,'советы')}

  // 17. Упорство погони: каждый враг гонится по-своему
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S();startRaid();S.dun='crypt';enterFloor(1);
    const MON=A.MON();const len=id=>chaseLen(mkMon(MON.find(x=>x.id===id),3));
    const L={bat:len('bat'),spider:len('spider'),ghoul:len('ghoul'),dknight:len('dknight')};
    // мышь «гонится» вдали от героя: должна отстать за свой запас шагов, а не за 1–2
    const [W]=A.WH(),P=S.py*W+S.px,d=bfs(S.t,P);let far=-1;for(let i=0;i<d.length;i++)if(d[i]>=5&&d[i]<=10&&!S.obj[i]){far=i;break}
    S.obj.forEach((o,i)=>{if(o&&o.k==='mon')S.obj[i]=null});
    const steps=id=>{const m=mkMon(MON.find(x=>x.id===id),3);S.obj[far]={k:'mon',m};S.chasers=[{n:far,t:0}];let k=0;while(S.chasers.length&&k<99){chaseTick();k++}S.obj[far]=null;S.ret=[];return k};
    const run=id=>{let a=0;for(let i=0;i<20;i++)a+=steps(id);return a/20};
    return {L,bat:run('bat'),dk:run('dknight')}});
    ok(r.L.bat<r.L.spider&&r.L.spider<r.L.ghoul&&r.L.ghoul<r.L.dknight,'погоня: упорство растёт от мыши к рыцарю',JSON.stringify(r));
    ok(r.bat>=3&&r.bat<=7,'погоня: мышь отстаёт за 3–7 шагов');ok(r.dk>=17,'погоня: мёртвый рыцарь гонится 17+ шагов');await done(p,'упорство погони')}

  // 18. Журнал событий и экран итогов
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero;startRaid();S.dun='crypt';enterFloor(2);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);
    say('первое');say('второе');say('второе');say('третье');document.getElementById('msgW').click();
    const jl=[...document.querySelectorAll('#dB .jl li')].map(l=>l.textContent);document.getElementById('dlg').hidden=true;
    S.rs.k=3;S.rs.xp=40;S.bag.gold=77;S.bag.items.push(A.makeItem('w',1,1));S.bag.mat={scale:2};extract();__ash.S();
    // итоги показываются после экрана подъёма: вызываем напрямую то, что он вызовет
    return {jl}});
    ok(r.jl.join('|')==='третье|второе|первое'||r.jl.slice(0,3).join('|')==='третье|второе|первое','журнал: новые сверху, без повторов',JSON.stringify(r.jl));
    await p.waitForFunction(()=>!document.getElementById('load').hidden||!document.getElementById('dlg').hidden,null,{timeout:5000}).catch(()=>{});
    for(let k=0;k<40;k++){const v=await p.evaluate(()=>!document.getElementById('dlg').hidden&&document.getElementById('dT').textContent);if(v)break;await p.evaluate(()=>{const b=document.getElementById('lgo');if(b&&!document.getElementById('load').hidden)b.click()});await p.waitForTimeout(250)}
    const s1=await p.evaluate(()=>({t:document.getElementById('dT').textContent,b:document.getElementById('dB').textContent,ic:document.querySelectorAll('#dB canvas[data-si]').length}));
    ok(s1.t==='Ты вернулся'&&/2-й/.test(s1.b)&&/77/.test(s1.b)&&/\b3\b/.test(s1.b)&&/\+40/.test(s1.b)&&s1.ic===1,'итоги: глубина, враги, опыт, золото и вещь с иконкой',JSON.stringify(s1).slice(0,200));
    await done(p,'журнал и итоги')}

  // 19. Облик монстров: глубина, элита, легенда меняют внешность; одинаковый враг рисуется одинаково
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S();startRaid();S.dun='crypt';enterFloor(1);const B=A.MON().find(x=>x.id==='skel');
    const sig=m=>{const g=pxMonGrid(m.id,monV(m));return g.a.join(',')};
    const a=mkMon(B,2),b=Object.assign({},a),c=mkMon(B,8);c.vs=a.vs;const e=Object.assign({},a,{elite:'бешенство'}),l=Object.assign({},a,{legend:1});
    return {same:sig(a)===sig(b),tier:sig(a)!==sig(c),elite:sig(a)!==sig(e),legend:sig(a)!==sig(l),card:(()=>{const n=S.obj.findIndex((x,i)=>!x&&!S.t[i]);S.obj[n]={k:'mon',m:e};enemyCard(n);return /рога — элита/.test(document.getElementById('dB').textContent)})()}});
    ok(r.same&&r.tier&&r.elite&&r.legend,'облик: глубина, элита и легенда видны по внешности',JSON.stringify(r));ok(r.card,'облик: карточка врага объясняет приметы');await done(p,'облик монстров')}

  // 20. Страж глубин проламывает рамку портрета, обычные враги — нет
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S();startRaid();S.dun='crypt';enterFloor(5);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);
    const b=S.obj.findIndex(o=>o&&o.k==='mon'&&o.m.boss);A.fight(b);const boss=!document.getElementById('pEx').hidden&&document.getElementById('sE').classList.contains('boss');closeFight();
    const n=S.obj.findIndex(o=>o&&o.k==='mon'&&!o.m.boss);A.fight(n);const norm=document.getElementById('pEx').hidden&&!document.getElementById('sE').classList.contains('boss');return {boss,norm}});
    ok(r.boss&&r.norm,'портрет: Страж выходит за рамку, обычный враг внутри',JSON.stringify(r));await done(p,'рамка босса')}

  // 21. Легенда — золотая рамка с короной; приметы тени, паука и рыцаря называют свою сигнальную часть
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S();startRaid();S.dun='crypt';enterFloor(5);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);
    const n=S.obj.findIndex(o=>o&&o.k==='mon'&&!o.m.boss),m=S.obj[n].m,sE=document.getElementById('sE');Object.assign(m,{id:'dknight',legend:true,elite:null,deep:0});
    A.fight(n);const leg=sE.classList.contains('legend')&&!sE.classList.contains('boss')&&!document.getElementById('pEx').hidden;
    const px=document.getElementById('pEx').getContext('2d').getImageData(144,40,1,1).data[3]>0;closeFight();
    m.legend=false;A.fight(n);const off=!sE.classList.contains('legend')&&document.getElementById('pEx').hidden;closeFight();
    const sig=id=>{m.id=id;delete m.sk;m.elite='бешенство';return monSigns(m)};
    return {leg,px,off,sh:sig('shade').includes('капюшоне'),sp:sig('spider').includes('брюшке'),dk:sig('dknight').includes('герб'),sk:sig('skel').includes('глаза')}});
    ok(r.leg&&r.px&&r.off,'легенда: золотая рамка и корона, у обычного врага их нет',JSON.stringify(r));
    ok(r.sh&&r.sp&&r.dk&&r.sk,'приметы: свет в капюшоне, узор на брюшке, прорезь и герб, у скелета — глаза',JSON.stringify(r));await done(p,'рамка легенды')}

  // 22. Плитки: все биомы рисуют пол и стены; у стены с полом перед ней есть лицевая кладка
  {const p=await fresh();const r=await p.evaluate(()=>{const out={};for(const id of ['crypt','cave','swamp','forge','meadow']){setBiome(id);let err='';
      try{for(const v of [0,3,7,8,17,25,33,64+2,128+39])sprite('floor',v,40);for(let k=0;k<6;k++)for(let m=0;m<16;m++)sprite('wall',k*16+m,40)}catch(e){err=e.message}
      const px=(c,y)=>c.getContext('2d').getImageData(c.width>>1,Math.floor(c.height*y),1,1).data.join(),a=sprite('wall',0,40),f=sprite('wall',1,40);
      out[id]={err,face:id==='meadow'||px(a,.8)!==px(f,.8)}}setBiome('crypt');return out});
    const bad=Object.entries(r).filter(([k,v])=>v.err||!v.face);ok(!bad.length,'плитки: пять биомов, пол и стены рисуются, у стены есть лицевая сторона',JSON.stringify(bad));await done(p,'плитки')}

  // 23. Предметы: каждый рисуется во всех биомах, без ошибок и не пустой
  {const p=await fresh();const r=await p.evaluate(()=>{const ids='bones candle urn puddle crystal stal shroom reeds moss lava ember rock brazier chest trap altar lchest potion pick gold food out oil tuft flowers bush den npc fgate camp rpath exit'.split(' '),bad=[];
      for(const b of ['crypt','cave','swamp','forge','meadow']){setBiome(b);for(const id of ids)for(const v of [0,1,2,3]){try{const c=sprite(id,v,40),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;if(n<20)bad.push(b+':'+id+v+' пусто')}catch(e){bad.push(b+':'+id+v+' '+e.message)}}}
      setBiome('crypt');return bad});
    ok(!r.length,'предметы: все рисуются во всех биомах',r.slice(0,5).join('; '));await done(p,'предметы')}

  // 24. Дорога сборов (2026-12-16): тропа от лагеря; тап по НПС — его окно; Распорядитель — все фронты; спуск = сборы и паёк; подъём — к Воротам, добыча дома; лагерь внизу
  {const p=await fresh();const at=async(x,y)=>p.evaluate(([x,y])=>{const A=__ash,c=A.cam(),r=document.getElementById('cv').getBoundingClientRect();return{x:r.left+(x+.5)*c.CS-c.camX,y:r.top+(y+.5)*c.CS-c.camY}},[x,y]);
    const r0=await p.evaluate(async()=>{const A=__ash,S=A.S(),o=S.home;o.food=3;o.gold=300;o.potions=4;tab='hub';renderHome();document.getElementById('home').hidden=false;document.getElementById('go').click();await new Promise(f=>setTimeout(f,300));
      const[W,H]=A.WH(),k=t=>S.obj.filter(x=>x&&x.k===t);return{mode:S.mode,W,H,npc:k('npc').map(x=>x.id).sort().join(),gate:k('fgate').length,camp:k('camp').length,hero:[S.px,S.py],bag:'bag' in S,food:o.food,pot:o.potions,
        floor:document.getElementById('floor').textContent,potHidden:document.getElementById('pot').hidden,view:!document.getElementById('view').hidden}});
    ok(r0.mode==='road'&&r0.W===13&&r0.H===19&&r0.npc==='quarter,shop,smith,stash,war'&&r0.gate===1&&r0.camp===1&&!r0.bag,'дорога: «В путь» — тропа с пятью НПС, Воротами и лагерем; не вылазка',JSON.stringify(r0));
    ok(r0.food===3&&r0.pot===4&&r0.floor==='Дорога сборов'&&r0.potHidden&&r0.view,'дорога: выход из лагеря ничего не тратит, наверху «Дорога сборов», кнопки зелий нет',JSON.stringify(r0));
    let q=await at(8,14);await p.mouse.click(q.x,q.y);let r1;for(let i=0;i<40;i++){await p.waitForTimeout(150);r1=await p.evaluate(()=>({home:!document.getElementById('home').hidden,doll:!!document.querySelector('#homeBody .doll'),back:(document.querySelector('#homeBody .back button')||{}).textContent}));if(r1.home)break}
    ok(r1.home&&r1.doll&&r1.back==='← Дорога','дорога: тап по Складу — герой подходит и открывается Арсенал с кнопкой «← Дорога»',JSON.stringify(r1));
    await p.click('[data-road]');await p.waitForTimeout(200);
    const r2=await p.evaluate(()=>({mode:__ash.S().mode,view:!document.getElementById('view').hidden,home:!document.getElementById('home').hidden,dlg:!document.getElementById('dlg').hidden}));
    ok(r2.mode==='road'&&r2.view&&!r2.home&&!r2.dlg,'дорога: «← Дорога» — обратно на тропу, окно не открывается снова само',JSON.stringify(r2));
    const r3=await p.evaluate(async()=>{const A=__ash,S=A.S(),o=S.home,out={};const zz=t=>new Promise(f=>setTimeout(f,t));const K=()=>[...document.querySelectorAll('#dK button')];
      o.food=0;o.gold=3;quarterMenu();out.q0=K().map(b=>[b.textContent,b.disabled]);K().find(b=>/в долг/.test(b.textContent)).click();out.qd=[o.food,o.debt];document.getElementById('dlg').hidden=true;
      o.gold=100;quarterMenu();const g=o.gold;K()[0].click();out.qb=[o.food,g-o.gold>0,K().some(b=>/в долг/.test(b.textContent))];document.getElementById('dlg').hidden=true;
      o.food=3;o.bg={crypt:[6,11]};o.bd={crypt:12};o.pf={crypt:3};o.fsel={};warMenu();out.t=document.querySelector('#dB .wrn h2').textContent;out.cards=document.querySelectorAll('#dB .wfc').length;out.war=document.getElementById('dlg').classList.contains('war');
      out.fr=[...document.querySelectorAll('#dB [data-fs]')].map(b=>b.dataset.fs).join('|');out.lk=[...document.querySelectorAll('#dB .wch.lk')].map(c=>c.textContent).join('|');
      document.querySelector('#dB [data-fs="crypt:11"]').click();const g11=document.querySelector('#dB [data-fr^="crypt:"]');out.g11=[g11.dataset.fr,g11.disabled];out.pel=/Пелена до 12-го/.test(document.getElementById('dB').textContent)&&/Пелена до 5-го/.test(document.getElementById('dB').textContent)&&!document.querySelector('#dB .wpl');
      out.bub=document.querySelector('#dB .wrb').textContent.length>10;
      ordTick();o.orders[0].done=1;o.orders[0].prog=o.orders[0].need;const g0=o.gold;o.smV=0;document.querySelector('#dB [data-wt="o"]').click();const P=[...document.querySelectorAll('#dB .opc')];
      out.ord=P.length===3&&document.querySelectorAll('#dB .wfc').length===0&&P[0].classList.contains('done')&&!!P[0].querySelector('[data-oclaim]')&&!P[1].querySelector('[data-oclaim]')&&/Срок:/.test(P[1].textContent)&&!!P[1].querySelector('.opb')&&/для кузницы/.test(P[1].textContent)&&document.querySelectorAll('#dB canvas.oic').length===3;
      P[0].querySelector('[data-oclaim]').click();out.claim=[o.gold>g0,document.getElementById('dT').textContent];[...document.querySelectorAll('#dK button')][0].click();out.claimBack=document.querySelectorAll('#dB .opc').length===3&&document.querySelector('#dB [data-wt="o"]').classList.contains('on');
      o.smV=1;document.querySelector('#dB [data-wt="f"]').click();document.querySelector('#dB [data-wt="o"]').click();out.noSm=!/для кузницы/.test(document.querySelector('#dB .wrl').textContent);document.querySelector('#dB [data-wt="f"]').click();out.back=document.querySelectorAll('#dB .wfc').length;
      o.potions=4;o.arrows=30;const f0=o.food;document.querySelector('#dB [data-fr="cave:1"]').click();['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      out.go=[S.mode,S.dun,S.floor,f0-o.food,S.hero.potions>0,o.potions<4,!!S.bag];return out});
    ok(r3.q0.some(([t,d])=>/Паёк ·/.test(t)&&d)&&r3.qd[0]===1&&r3.qd[1]>0,'Интендант: денег нет — паёк в долг',JSON.stringify(r3.q0)+JSON.stringify(r3.qd));
    ok(r3.qb[0]===2&&r3.qb[1]&&!r3.qb[2],'Интендант: покупка пайка, с едой в долг не дают',JSON.stringify(r3.qb));
    ok(r3.t==='Распорядитель войны'&&r3.war&&r3.cards===4&&r3.fr==='crypt:1|crypt:3|crypt:6|crypt:11|cave:1|swamp:1|forge:1'&&r3.g11[0]==='crypt:11'&&r3.g11[1]&&r3.pel&&r3.bub,'Распорядитель: свой экран, 4 фронта, старты 1 / пройденный / аванпосты; дорогой без пайков — «В бой» тусклая; плашка Пелены, реплика',JSON.stringify(r3));
    ok(/4нужен 5-й/.test(r3.lk)&&/16Страж 15-го/.test(r3.lk)&&r3.ord&&r3.back===4&&r3.claim[0]&&r3.claim[1]==='Заказ выполнен'&&r3.claimBack&&r3.noSm,'Распорядитель: закрытые старты с условием; «Заказы» — 3 пергамента (иконка, полоска, срок, «для кузницы» до первой кузницы), «Забрать» — награда и обратно на доску; «Фронты» — обратно',JSON.stringify(r3));
    ok(r3.go.join()==='raid,cave,1,1,true,true,true','спуск: фронт выбран, 1 паёк, зелья взяты с собой в момент спуска',JSON.stringify(r3.go));
    const r4=await p.evaluate(async()=>{const A=__ash,S=A.S(),o=S.home;o.debt=0;const g0=o.gold;S.bag.gold=40;extract();const[W]=A.WH();
      return{mode:S.mode,at:[S.px,S.py],gold:o.gold-g0,load:!document.getElementById('load').hidden,ln:document.getElementById('ln').textContent,W}});
    ok(r4.mode==='road'&&r4.at.join()==='9,6'&&r4.gold===40&&r4.load&&r4.ln==='Ворота фронта','подъём: к Воротам фронта на дороге, добыча уже дома',JSON.stringify(r4));
    await p.evaluate(()=>{document.getElementById('lgo').click()});await p.waitForTimeout(200);await p.evaluate(()=>{document.getElementById('dlg').hidden=true;const S=__ash.S();S.px=6;S.py=14;S.hx=6.5;S.hy=14.5});
    await p.keyboard.down('ArrowDown');let r5;for(let i=0;i<30;i++){await p.waitForTimeout(120);r5=await p.evaluate(()=>({mode:__ash.S().mode,home:!document.getElementById('home').hidden,keys:['t','obj','surf'].filter(k=>k in __ash.S())}));if(r5.mode==='home')break}await p.keyboard.up('ArrowDown');
    ok(r5.mode==='home'&&r5.home&&!r5.keys.length,'дорога: дошёл до костра — в лагере',JSON.stringify(r5));
    await p.evaluate(()=>{const S=__ash.S();if(!S.hero.weapon){const wi=S.home.stash.findIndex(it=>it.type==='w');S.hero.weapon=wi>=0?S.home.stash.splice(wi,1)[0]:makeItem('w',1,0,0)}document.getElementById('front').click()});await p.waitForTimeout(250);
    const r6=await p.evaluate(()=>({mode:__ash.S().mode,t:document.getElementById('dT').textContent,dlg:!document.getElementById('dlg').hidden,at:[__ash.S().px,__ash.S().py]}));
    ok(r6.mode==='road'&&r6.dlg&&r6.t==='Распорядитель войны'&&r6.at.join()==='7,6','«На фронт»: сразу у Распорядителя, его окно открыто',JSON.stringify(r6));
    { // отзыв владельца 2026-12-20: «Закрыть» у Распорядителя после «На фронт» — обратно в лагерь, а не на дорогу; без оружия — не «Готов», а «Оружие не надето» и вопрос перед уходом
      await p.evaluate(()=>{document.querySelector('#dK button').click()});await p.waitForTimeout(250);const c1=await p.evaluate(()=>({mode:__ash.S().mode,home:!document.getElementById('home').hidden}));
      const w=await p.evaluate(async()=>{const S=__ash.S(),h=S.hero,o=S.home;if(h.weapon){o.stash.push(h.weapon);h.weapon=null}renderHome();const ht=document.getElementById('home').textContent,r={row:ht.includes('Оружие не надето'),rdy:ht.includes('Готов к вылазке')};
        document.getElementById('front').click();await new Promise(z=>setTimeout(z,150));r.t=document.getElementById('dT').textContent;r.mode=S.mode;r.btn=[...document.querySelectorAll('#dK button')].map(b=>b.textContent);
        document.querySelector('#dK button').click();await new Promise(z=>setTimeout(z,150));r.gear=!!document.querySelector('#home .sflt');r.mode2=S.mode;
        document.querySelector('[data-tab=hub]').click();document.getElementById('front').click();await new Promise(z=>setTimeout(z,150));[...document.querySelectorAll('#dK button')].find(b=>b.textContent==='Идти так').click();await new Promise(z=>setTimeout(z,300));
        r.t2=document.getElementById('dT').textContent;r.mode3=S.mode;r.war=!document.getElementById('dlg').hidden;document.querySelector('#dK button').click();await new Promise(z=>setTimeout(z,250));r.mode4=S.mode;
        const wi=o.stash.findIndex(it=>it.type==='w');if(wi>=0){h.weapon=o.stash.splice(wi,1)[0]}renderHome();return r});
      ok(c1.mode==='home'&&c1.home&&w.row&&!w.rdy&&w.t==='Идти без оружия?'&&w.mode==='home'&&w.btn.join()==='Выбрать оружие,Идти так'&&w.gear&&w.mode2==='home'&&w.mode3==='road'&&w.war&&w.mode4==='home','лагерь: «Закрыть» у Распорядителя после «На фронт» — снова в лагере; без оружия — «Оружие не надето» вместо «Готов», «На фронт» спрашивает: «Выбрать оружие» ведёт в Арсенал, «Идти так» — к Распорядителю',JSON.stringify({c1,w}))}
    await p.reload();await p.waitForTimeout(400);const r7=await p.evaluate(()=>({mode:__ash.S().mode,keys:['t','obj'].filter(k=>k in __ash.S())}));
    ok(r7.mode==='home'&&!r7.keys.length,'дорога: после перезагрузки — в лагере',JSON.stringify(r7));
    // старое сохранение в Тихой долине: добыча ложится в лагерь, герой — у Ворот
    await p.evaluate(()=>{const S=__ash.S(),o=S.home;o.gold=10;Object.assign(S,{mode:'raid',surf:1,t:new Array(3600).fill(0),dec:new Array(3600).fill(0),seen:new Array(3600).fill(2),obj:new Array(3600).fill(null),fog:2,px:30,py:30,floor:0,biome:'meadow',bag:{gold:25,food:0,items:[]},rs:{k:0,xp:0,lv:1},torch:80,picks:0,arrows:0,chasers:[],ret:[]});save()});
    await p.reload();await p.waitForTimeout(500);const r8=await p.evaluate(()=>({mode:__ash.S().mode,gold:__ash.S().home.gold,bag:'bag' in __ash.S()}));
    ok(r8.mode==='road'&&r8.gold===35&&!r8.bag,'старое сохранение в долине: добыча в лагере, герой на дороге',JSON.stringify(r8));
    await done(p,'дорога сборов')}

  // 24v. Тихая долина (шаг 4 ТЗ): с дороги вверх сквозь туман; пайки не тратятся, вылазка не считается; сборы — как при спуске; выход внизу — к дороге, добыча в лагерь
  {const p=await fresh();
    await p.evaluate(()=>{const S=__ash.S(),o=S.home;o.food=3;o.potions=4;o.gold=100;o.arrows=50;roadEnter('war');document.getElementById('dlg').hidden=true;S.px=6;S.py=4;S.hx=6.5;S.hy=4.5});
    await p.keyboard.down('ArrowUp');for(let i=0;i<30;i++){await p.waitForTimeout(120);if(await p.evaluate(()=>!!__ash.S().vale))break}await p.keyboard.up('ArrowUp');
    const r0=await p.evaluate(()=>{const S=__ash.S(),o=S.home,h=S.hero,[W,H]=__ash.WH();const ex=S.obj.findIndex(x=>x&&x.k==='vexit');
      let reach=false;{const q=[S.py*W+S.px],seen=new Set(q);while(q.length){const n=q.shift();for(const d of[1,-1,W,-W]){const m=n+d;if(m===ex)reach=true;if(m<0||m>=W*H||seen.has(m)||S.t[m]||(S.obj[m]&&S.obj[m].k!=='mon'))continue;seen.add(m);q.push(m)}}}
      const B=S.obj.filter(x=>x&&x.k==='mon'),nb=id=>B.filter(x=>x.m.id===id&&x.m.beast).length;
      return{beasts:[nb('deer'),nb('boar'),B.length],mode:S.mode,vale:S.vale,W,H,food:o.food,raids:o.raids,pot:[h.potions,o.potions],arw:[S.arrows,o.arrows],floor:document.getElementById('floor').textContent,seen:S.seen.every(v=>v===2),reach}});
    ok(r0.mode==='raid'&&r0.vale===1&&r0.W===40&&r0.H===50&&r0.floor==='Тихая долина','долина: вверх с развилки сквозь туман — Тихая долина 40×50',JSON.stringify(r0));
    ok(r0.food===3&&r0.raids===0,'долина: пайки не тратятся, вылазка не считается',JSON.stringify(r0));
    ok(r0.pot[0]===3&&r0.pot[1]===1&&r0.arw[0]===50&&r0.arw[1]===0,'долина: зелья и стрелы взяты с собой, как при спуске',JSON.stringify(r0));
    ok(r0.seen&&r0.reach,'долина: днём видна вся, выход достижим',JSON.stringify(r0));
    ok(r0.beasts[0]>=4&&r0.beasts[0]<=6&&r0.beasts[1]>=2&&r0.beasts[1]<=3&&r0.beasts[2]===r0.beasts[0]+r0.beasts[1],'долина: 4–6 оленей и 2–3 кабана, других тварей нет',JSON.stringify(r0));
    await p.evaluate(()=>save());await p.reload();await p.waitForTimeout(500);
    const r1=await p.evaluate(()=>{const S=__ash.S(),[W,H]=__ash.WH();return{vale:S.vale,mode:S.mode,W,H}});
    ok(r1.vale===1&&r1.mode==='raid'&&r1.W===40&&r1.H===50,'долина: после перезагрузки герой там же',JSON.stringify(r1));
    await p.evaluate(()=>{['title','dlg','load'].forEach(i=>document.getElementById(i).hidden=true);const S=__ash.S(),[W,H]=__ash.WH();S.bag.gold=30;S.bag.mat={scale:2};S.px=W>>1;S.py=H-4;S.hx=S.px+.5;S.hy=S.py+.5;S.home.mat=S.home.mat||{}});
    const m0=await p.evaluate(()=>((__ash.S().home.mat||{}).scale||0));
    await p.keyboard.down('ArrowDown');for(let i=0;i<30;i++){await p.waitForTimeout(120);if(await p.evaluate(()=>__ash.S().mode==='road'))break}await p.keyboard.up('ArrowDown');
    const r2=await p.evaluate(()=>{const S=__ash.S(),o=S.home,h=S.hero;return{mode:S.mode,vale:'vale' in S,bag:'bag' in S,at:[S.px,S.py],gold:o.gold,scale:(o.mat||{}).scale||0,pot:[h.potions,o.potions],arw:o.arrows,food:o.food,raids:o.raids}});
    ok(r2.mode==='road'&&!r2.vale&&!r2.bag&&r2.at.join()==='6,4','долина: выход внизу — к развилке дороги',JSON.stringify(r2));
    ok(r2.gold===130&&r2.scale===m0+2&&r2.pot[1]===4&&r2.arw===50&&r2.food===3&&r2.raids===0,'долина: найденное и неистраченное — в лагерь',JSON.stringify(r2));
    await done(p,'долина')}

  // 24w. Охота в долине: олень убегает, кабан бросается сам; добыча — масло, окалина, редко паёк; без золота и заказов; масло — в лагерь
  {const p=await fresh();
    const r=await p.evaluate(()=>{window.__noAuto=1;const S=__ash.S(),o=S.home;o.best=8;o.bd={crypt:8};valeEnter();document.getElementById('dlg').hidden=true;const[W,H]=__ash.WH();
      // оленю есть куда бежать: за 7 шагов есть свободная клетка заметно дальше от героя (иначе он «загнан в угол» и по правилам стоит)
      const esc=(n,P,d0)=>{const hx=P%W+.5,hy=((P/W)|0)+.5,dd=new Int16Array(W*H).fill(-1),Q=[n];dd[n]=0;while(Q.length){const c=Q.shift();if(dd[c]>=7)continue;const x=c%W,y=(c/W)|0;for(const[ex,ey]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+ex,Y=y+ey,m=Y*W+X;if(X<0||Y<0||X>=W||Y>=H||dd[m]>=0||S.t[m]||m===P||S.obj[m])continue;dd[m]=dd[c]+1;if(Math.hypot(X+.5-hx,Y+.5-hy)>d0+2)return true;Q.push(m)}}return false};
      const near=id=>{for(let i=0;i<W*H;i++){const q=S.obj[i];if(!q||q.k!=='mon'||q.m.id!==id)continue;const x=i%W,y=(i/W)|0;for(const[dx,dy]of[[3,0],[-3,0],[0,3],[0,-3],[2,2],[-2,2],[2,-2],[-2,-2]]){const X=x+dx,Y=y+dy,c=Y*W+X;if(X<1||Y<1||X>=W-1||Y>=H-1||S.t[c]||S.obj[c]||!los(X,Y,x,y)||(id==='deer'&&!esc(i,c,Math.hypot(dx,dy))))continue;S.px=X;S.py=Y;S.hx=X+.5;S.hy=Y+.5;return{i,m:q.m,d:Math.hypot(dx,dy)}}}return null};
      const a=near('deer');valeTick();const flee=a&&(S.ret||[]).some(c=>c.n===a.i)&&a.m.hn!==a.i;const far=a?Math.hypot(a.m.hn%W+.5-S.hx,((a.m.hn/W)|0)+.5-S.hy):0;
      const chase0=(S.chasers||[]).some(c=>c.n===a.i);
      const b=near('boar');valeTick();const chase=b&&(S.chasers||[]).some(c=>c.n===b.i);
      // загнан в угол: все соседние клетки закрыты — бежать некуда, олень стоит (стены ставим на миг и убираем)
      const cn=(()=>{const n=a.i,x=n%W,y=(n/W)|0,sv=[];if(S.obj[n]&&S.obj[n].m===a.m){for(let j=-1;j<=1;j++)for(let i2=-1;i2<=1;i2++){if(!i2&&!j)continue;const c=(y+j)*W+x+i2;sv.push([c,S.t[c]]);S.t[c]=1}const h0=a.m.hn,f=deerFlee(n);sv.forEach(([c,v])=>S.t[c]=v);return{f,same:a.m.hn===h0}}return null})();
      return{a:!!a,flee,far,d0:a&&a.d,chase0,b:!!b,chase,f:b&&b.m.f,cn}});
    ok(r.a&&r.flee&&r.far>r.d0&&!r.chase0,'охота: олень заметил героя — бежит прочь, не нападает',JSON.stringify(r));
    if(r.cn)ok(r.cn.f===false&&r.cn.same,'охота: олень загнан в угол — бежать некуда, стоит на месте',JSON.stringify(r.cn));
    ok(r.b&&r.chase,'охота: кабан замечает героя и бросается сам',JSON.stringify(r));
    ok(r.f===4,'охота: сила зверей — по половине закреплённого рубежа',JSON.stringify(r));
    await p.waitForTimeout(400);
    const k=await p.evaluate(()=>{const S=__ash.S(),[W,H]=__ash.WH(),o=S.home;o.orders=[{k:'kill',id:'boar',need:1,rw:{g:10}}];const i=S.obj.findIndex(x=>x&&x.k==='mon'&&x.m.id==='boar');const g0=S.bag.gold;
      const rnd=Math.random;Math.random=()=>0;try{mfWin(i)}finally{Math.random=rnd}document.getElementById('dlg').hidden=true;
      return{gone:!S.obj[i],gold:S.bag.gold-g0,oil:S.bag.oil||0,scale:(S.bag.mat||{}).scale||0,food:S.bag.food,kill:(S.oq.kill||{}).boar||0,msg:document.getElementById('msg').textContent}});
    ok(k.gone&&k.gold===0&&k.oil===1&&k.scale===1&&k.food===1&&k.kill===0,'охота: кабан — масло, окалина, паёк; без золота и не в счёт заказов',JSON.stringify(k));
    ok(/Охота: жир — масло для факела, клыки — кузнецу как окалина, мясо — паёк/.test(k.msg),'охота: что добыто — одной строкой',JSON.stringify(k));
    const st=await p.evaluate(()=>{const S=__ash.S(),r={};for(const id of['deer','boar']){S.bag={gold:0,food:0,items:[]};for(let i=0;i<4000;i++)beastDrop({id});r[id]=[(S.bag.oil||0)/4000,((S.bag.mat||{}).scale||0)/4000,S.bag.food/4000]}return r});
    ok(st.deer[0]===0&&Math.abs(st.deer[1]-.25)<.04&&Math.abs(st.deer[2]-.08)<.02&&Math.abs(st.boar[0]-.7)<.04&&Math.abs(st.boar[1]-.3)<.04&&Math.abs(st.boar[2]-.12)<.02,'охота: доли добычи как задумано',JSON.stringify(st));
    const l=await p.evaluate(()=>{const S=__ash.S(),o=S.home;S.bag={gold:0,food:0,items:[],oil:2};const o0=o.oil||0;valeLeave();return{oil:(o.oil||0)-o0,mode:S.mode}});
    ok(l.oil===2&&l.mode==='road','охота: масло из долины — в лагерь',JSON.stringify(l));
    const dn=await p.evaluate(()=>{const S=__ash.S();startRaid();S.dun='crypt';let n=0;for(let f=1;f<=12;f++){enterFloor(f);n+=S.obj.filter(x=>x&&x.k==='mon'&&(x.m.id==='deer'||x.m.id==='boar')).length}['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);return n});
    ok(dn===0,'охота: в подземельях зверей нет',String(dn));
    await done(p,'охота')}

  // 25. Подсказки погони: у преследователя запоминается полный запас сил, на последней трети он «выдыхается»
  {const p=await fresh();const r=await p.evaluate(()=>{const S=__ash.S();startRaid();S.dun='crypt';let c;for(let a=0;a<6&&!c;a++){enterFloor(3);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);
      S.seen=S.seen.map(()=>2);noise(30);c=S.chasers[0]}if(!c)return {none:1};
      const W=S.t.length===3600?60:21;let far=-1;const d=bfs(S.t,c.n);for(let i=0;i<S.t.length;i++)if(!S.t[i]&&!S.obj[i]&&d[i]>4&&d[i]<10){far=i;break}
      if(far>=0){S.px=far%W;S.py=(far/W)|0;S.hx=S.px+.5;S.hy=S.py+.5}chaseTick();const lm=c.lm,first=c.left;
      let low=false;for(let k=0;k<60&&S.chasers.includes(c);k++){chaseTick();if(c.pt){low=c.left<=c.lm*.35;break}}
      return {lm,first,low,pt:!!c.pt}});
    ok(!r.none&&r.lm>0&&r.lm>=r.first&&r.low&&r.pt,'погоня: запас сил помнится, на трети — «выдыхается»',JSON.stringify(r));await done(p,'подсказки погони')}

  // 26. Эффекты боя: удар — вспышка врага и росчерк; ответ врага приходит позже; победа — враг рассыпается
  {const p=await fresh();const r=await p.evaluate(async()=>{const S=__ash.S();startRaid();S.dun='crypt';enterFloor(2);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);
      const n=S.obj.findIndex(o=>o&&o.k==='mon'&&!o.m.boss);S.obj[n].m.hp=S.obj[n].m.max=999;__ash.fight(n);await new Promise(r=>setTimeout(r,300));
      const px=id=>{const c=document.getElementById(id),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let k=0;for(let i=3;i<d.length;i+=4)if(d[i])k++;return k};
      document.getElementById('sE').click();const lunge=document.getElementById('pH').classList.contains('lunge');
      await new Promise(r=>setTimeout(r,220));const flash=document.getElementById('pE').classList.contains('hitF')||__ash.F().m.hp===999,slash=px('xE')>0;const popsH0=document.querySelectorAll('#sH .dmg').length;
      await new Promise(r=>setTimeout(r,700));const late=popsH0===0&&document.querySelectorAll('#sH .dmg').length>0;
      const before=px('pE');__ash.F().m.hp=1;await new Promise(r=>setTimeout(r,800));{const rnd=Math.random;Math.random=()=>.5;round();Math.random=rnd}await new Promise(r=>setTimeout(r,1800));const after=px('pE');
      return {flash,lunge,slash,late,popsH0,gone:after<before*.1,over:!!__ash.F().over}});
    ok(r.flash&&r.lunge&&r.slash&&r.late&&r.gone&&r.over,'бой: вспышка, выпад, росчерк, ответ с задержкой, враг рассыпается',JSON.stringify(r));await done(p,'эффекты боя')}

  // 27. Последняя отмычка ломается: над героем всплывает красная надпись
  {const p=await fresh();const r=await p.evaluate(async()=>{const S=__ash.S();startRaid();S.dun='crypt';enterFloor(1);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);
      const n=S.obj.findIndex((x,i)=>!x&&!S.t[i]);let tries=0;Math.random=()=>0;
      while(tries<20){tries++;S.obj[n]={k:'lchest',tier:0};S.picks=1;pickStart(n);const b=document.querySelector('#dK button');if(b)b.click();
        for(let k=0;k<80&&S.picks>0&&!__ash.P().busy;k++){pickTry();await new Promise(r=>setTimeout(r,23))}
        if(S.picks<=0)break;await new Promise(r=>setTimeout(r,1000))}
      await new Promise(r=>setTimeout(r,1500));const f=__ash.FX().find(f=>f.k==='txt'&&f.col==='#ff5a4f');
      return {picks:S.picks,txt:f&&f.t,closed:document.getElementById('pick').hidden,tries}});
    ok(r.picks===0&&r.txt==='Все отмычки сломаны!'&&r.closed,'отмычки: после последней — красная надпись',JSON.stringify(r));await done(p,'последняя отмычка')}

  // 28. Удар нажатием на врага: подсказка до первого нажатия, раунд идёт, повторное нажатие во время анимации не считается
  {const p=await fresh();const r=await p.evaluate(async()=>{const S=__ash.S();startRaid();S.dun='crypt';enterFloor(2);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);
      const n=S.obj.findIndex(o=>o&&o.k==='mon'&&!o.m.boss);S.obj[n].m.hp=S.obj[n].m.max=999;__ash.fight(n);const hint=!!document.getElementById('tapE');
      const e=document.getElementById('sE');e.click();e.click();const r1=__ash.F().r;await new Promise(r=>setTimeout(r,800));e.click();const r2=__ash.F().r;
      __ash.closeFight&&__ash.closeFight();return {hint,r1,r2,gone:!document.getElementById('tapE'),flag:S.home.tapE}});
    ok(r.hint&&r.r1===1&&r.r2===2&&r.gone&&r.flag===1,'бой: удар нажатием на врага, подсказка исчезает, двойное нажатие не считается',JSON.stringify(r));await done(p,'нажатие на врага')}

  // 29. Глубина без потолка: редкость растёт с рубежом плавно, сила вещей растёт и глубже 12-го, материал не выходит за 6
  {const p=await fresh();const r=await p.evaluate(()=>{const S=__ash.S();startRaid();const st=f=>{S.floor=f;const c=[0,0,0,0],l=[0,0,0,0];let atk=0,na=0,tmax=0;
      for(let i=0;i<3000;i++){const it=rollItem();c[it.r]++;tmax=Math.max(tmax,it.t);if(it.type==='w'&&it.r===0){atk+=it.atk;na++}l[rollItem(undefined,2,.25).r]++}
      return {blue:c[1]/3000,epic:c[2]/3000,uniq:c[3]/3000,lockBlue:(l[1]+l[2]+l[3])/3000,atk:atk/na,tmax}};
    const a=st(1),b=st(12),c=st(30);const it=makeItem('w',6,1,0,20);
    return {a,b,c,named:typeof it.name==='string'&&it.name.length>3&&!/undefined/.test(it.name),p:it.p,t:it.t}});
    ok(r.a.blue<.05&&r.a.epic===0&&r.a.lockBlue>.18&&r.a.lockBlue<.33,'добыча: на 1-м рубеже синие редки, в запертом сундуке ~25%',JSON.stringify(r.a));
    ok(r.b.blue>r.a.blue&&r.c.blue>r.b.blue&&r.c.uniq>r.b.uniq,'добыча: редкость растёт с глубиной');
    ok(r.c.atk>r.b.atk*1.8&&r.b.atk>r.a.atk*2,'добыча: сила вещей растёт и глубже 12-го рубежа',`${r.a.atk.toFixed(1)} ${r.b.atk.toFixed(1)} ${r.c.atk.toFixed(1)}`);
    ok(r.c.tmax<=6&&r.named&&r.p===20&&r.t===6,'добыча: материал и название не выходят за 6-ю ступень');await done(p,'глубина без потолка')}

  // 30. Бой на карте: тапы бьют, враг замахивается и бьёт в ответ, ранний тап не теряется, ритм даёт «точно», победа без экрана боя
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const S=__ash.S();startRaid();S.dun='crypt';enterFloor(2);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);const [W,H]=__ash.WH();
      for(let i=0;i<W*H;i++){const o=S.obj[i];if(o&&o.k==='mon')S.obj[i]=null}S.chasers=[];
      const P=S.py*W+S.px,adj=[P+1,P-1,P+W,P-W].find(q=>!S.t[q]&&!S.obj[q]);const m=mkMon(__ash.MON().find(x=>x.id==='skel'),2);m.hp=m.max=60;m.min=m.mx=2;S.obj[adj]={k:'mon',m};S.seen[adj]=2;
      const h=S.hero;h.hp=__ash.maxHp();const hp0=h.hp,rnd=Math.random;Math.random=()=>.5;
      mfTap(adj);const hit1=m.hp<60,h1=m.hp;
      // ранний тап (за 100 мс до готовности) запоминается и срабатывает сам — и это попадание в ритм
      await new Promise(r=>setTimeout(r,820));const before=m.hp;mfTap(adj);const sameNow=m.hp===before;await new Promise(r=>setTimeout(r,260));
      const buffered=m.hp<before,perfect=__ash.FX().some(f=>f.k==='mtxt'&&/точно/.test(f.t));Math.random=rnd;
      let wu=false;for(let k=0;k<150&&S.obj[adj]&&S.obj[adj].k==='mon';k++){mfTap(adj);await new Promise(r=>setTimeout(r,120));if(m.wu)wu=true}
      return {hit1,sameNow,buffered,perfect,wu,dead:!S.obj[adj]||S.obj[adj].k!=='mon',hurt:h.hp<hp0,fightHidden:document.getElementById('fight').hidden,kills:h.kills,mode:S.mode}});
    ok(r.hit1&&r.dead&&r.kills===1,'бой на карте: тапы бьют врага, победа и награда',JSON.stringify(r));
    ok(r.sameNow&&r.buffered&&!r.perfect,'бой на карте: ранний тап не теряется; ритма и надписи «точно» нет');
    ok(r.wu&&r.hurt,'бой на карте: враг замахивается (красная метка) и бьёт в ответ');
    ok(r.fightHidden&&r.mode==='raid','бой на карте: экран боя не открывался');await done(p,'бой на карте')}

  // 30b. Ходьба по нажатию напрямик: в открытом месте путь спрямляется, без «буквы Г»
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const S=__ash.S();startRaid();S.dun='crypt';enterFloor(1);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);const [W,H]=__ash.WH();
      for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.seen[i]=1;S.obj[i]=null}S.chasers=[];S.ex=S.ey=-9;S.ox=S.oy=-9;S.px=3;S.py=3;S.hx=3.5;S.hy=3.5;
      const goal=5*W+7;const pth=tapPath(goal);let maxDev=0;const tpx=[];
      // прокрутим движение кадрами
      window.__tp=pth;await new Promise(r=>setTimeout(r,700));return {len:pth.length}});
    // сымитируем нажатие по клетке через событие на холсте
    const box=await p.evaluate(()=>{const c=document.getElementById('cv').getBoundingClientRect(),{CS,camX,camY}=__ash.cam();return {x:c.left+(7.5*CS-camX),y:c.top+(5.5*CS-camY)}});
    await p.mouse.click(box.x,box.y);const pts=[];for(let k=0;k<75;k++){await p.waitForTimeout(50);pts.push(await p.evaluate(()=>[__ash.S().hx,__ash.S().hy]))}
    const dev=Math.max(...pts.map(([x,y])=>{const ax=3.5,ay=3.5,bx=7.5,by=5.5,L=Math.hypot(bx-ax,by-ay);return Math.abs((bx-ax)*(ay-y)-(ax-x)*(by-ay))/L}));
    const end=pts[pts.length-1];const diag=await p.evaluate(()=>({dlg:document.getElementById('dlg').hidden?'':document.getElementById('dlg').innerText.slice(0,80),tip:(document.querySelector('.tip:not([hidden])')||{}).innerText||'',mode:__ash.S().mode,fight:!document.getElementById('fight').hidden}));
    ok(dev<.45&&Math.floor(end[0])===7&&Math.floor(end[1])===5,'ходьба: по нажатию герой идёт напрямик, а не буквой «Г»',`отклонение ${dev.toFixed(2)}, конец ${end.map(v=>v.toFixed(1))} ${JSON.stringify(diag)}`);await done(p,'ходьба напрямик')}

  // 30q. Очередь на атаку: на 1–5 бьют разом не больше двух врагов, остальные ждут в шаге без замаха; пал один — вступает следующий
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S();S.home.mfTip=1;startRaid();S.dun='crypt';enterFloor(1);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);const [W,H]=A.WH();
      for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.seen[i]=2;S.obj[i]=null}S.chasers=[];S.ret=[];S.ex=S.ey=-9;S.ox=S.oy=-9;S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;window.__noAuto=1;
      const h=S.hero;const hit=new Set();let poll=true;(async()=>{while(poll){h.hp=A.maxHp();for(const o of S.obj||[])if(o&&o.k==='mon'&&o.m.at>0)hit.add(o.m._k);await new Promise(f=>setTimeout(f,40))}})();
      const MON=A.MON(),mk=(x,y,k)=>{const m=mkMon(MON.find(q=>q.id==='skel'),1);m._k=k;m.agg=1;m.spotted=1;m.coward=false;const n=y*W+x;S.obj[n]={k:'mon',m};S.chasers.push({n,t:0,w:0});return m};
      const ms=[mk(7,8,1),mk(9,8,2),mk(8,7,3),mk(8,11,4)];const zz=t=>new Promise(f=>setTimeout(f,t));
      await zz(3000);const tok1=ms.filter(m=>m.tok).length,hit1=hit.size,wait=ms.filter(m=>!m.tok).map(m=>{const n=S.obj.findIndex(o=>o&&o.m===m),[x,y]=monPos(n);return Math.hypot(x-S.hx,y-S.hy)});
      const k1=ms.find(m=>m.tok&&m._k!==4);const n1=S.obj.findIndex(o=>o&&o.m===k1);S.obj[n1]=null;S.chasers=S.chasers.filter(c=>c.n!==n1);hit.clear();
      await zz(3000);const hit2=hit.size;poll=false;window.__noAuto=0;return{tok1,hit1,hit2,wait:wait.map(v=>+v.toFixed(2))}});
    ok(r.tok1===2&&r.hit1===2&&r.hit2===2&&r.wait.every(d=>d>1.6),'очередь на атаку: бьют двое, остальные ждут не вплотную; пал один — вступает ждущий',JSON.stringify(r));await done(p,'очередь на атаку')}

  // 30r. Зелье в бою: кнопка всегда слева внизу; ниже 30% — мигает, один раз вибрация; выпил — мигать перестала; без зелий — кнопка погашена
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S();S.home.mfTip=1;S.home.potions=3;startRaid();S.dun='crypt';enterFloor(1);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);
      let hap=0;window.Telegram={WebApp:{HapticFeedback:{notificationOccurred:()=>hap++}}};const zz=t=>new Promise(f=>setTimeout(f,t)),qe=document.getElementById('qpot'),q=()=>[!qe.hidden,qe.classList.contains('fly'),!!qe.disabled],h=S.hero,mx=A.maxHp(),out={};
      await zz(200);out.full=q();h.hp=Math.round(mx*.2);await zz(300);out.low=q();out.hap=hap;await zz(300);out.hap2=hap;
      const p0=h.potions;qe.click();await zz(300);out.drank=p0-h.potions;out.after=q();
      h.hp=Math.round(mx*.2);h.potions=0;await zz(300);out.none=q();delete window.Telegram;return out});
    const e=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    ok(e(r.full,[true,false,false])&&e(r.low,[true,true,false])&&r.hap===1&&r.hap2===1&&r.drank===1&&e(r.after,[true,false,false])&&r.none[0]&&!r.none[1]&&r.none[2],'зелье: кнопка всегда в бою, мигает ниже 30% (вибрация один раз), выпил — не мигает, без зелий — погашена',JSON.stringify(r));await done(p,'мало здоровья')}

  // 30c. Удар с клавиатуры (пробел, mfAtk): бьёт ближайшего врага без выбора; выбранная цель важнее ближайшей; к далёкой цели герой идёт. Поле ходьбы видно только в бою на карте
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const S=__ash.S();S.home.mfTip=1;startRaid();S.dun='crypt';enterFloor(2);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);const [W,H]=__ash.WH();
      for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.seen[i]=2;S.obj[i]=null}S.chasers=[];S.ex=S.ey=-9;S.px=5;S.py=5;S.hx=5.5;S.hy=5.5;hud();
      const B=document.getElementById('atkB'),vis=!B.hidden,rnd=Math.random;Math.random=()=>.5;const wait=ms=>new Promise(r=>setTimeout(r,ms));
      const mk=n=>{const m=mkMon(__ash.MON().find(x=>x.id==='skel'),2);m.hp=m.max=500;m.min=m.mx=1;S.obj[n]={k:'mon',m};return m};
      await wait(60);
      const a=mk(5*W+6),b=mk(5*W+4);mfAtk();const hitNear=a.hp<500||b.hp<500;
      await wait(1100);mfTap(5*W+4);await wait(1100);const ha=a.hp,hb=b.hp;mfAtk();const tgt=b.hp<hb&&a.hp===ha;
      S.obj[5*W+6]=null;S.obj[5*W+4]=null;S.chasers=[];const far=mk(5*W+11);await wait(1100);mfTap(5*W+11);/* выбрали далёкую */
      S.hx=5.5;S.hy=5.5;window.tpath=null;mfAtk();await wait(900);const walked=__ash.S().hx>6.4;
      Math.random=rnd;S.home.mf=0;hud();const hid=B.hidden;
      return {vis,hitNear,tgt,walked,hid}});
    ok(r.vis&&r.hid,'поле ходьбы: видно в бою на карте, скрыто в старом бою',JSON.stringify(r));
    ok(r.hitNear,'удар с клавиатуры: враг рядом — бьёт без выбора цели');
    ok(r.tgt,'удар с клавиатуры: бьёт выбранную цель, а не другого врага рядом');
    ok(r.walked,'удар с клавиатуры: к выбранной далёкой цели герой идёт сам');await done(p,'кнопка удара')}

  // 30d. Кнопка админ-панели для проверок: сразу в случайное подземелье, вылазка настоящая
  {const p=await fresh();const r=await p.evaluate(()=>{const S=__ash.S();S.mode='home';renderHome();admOpen();const b=document.querySelector('#adm [data-a=quick]');if(!b)return {nob:1};b.click();const T=__ash.S();
      return {mode:T.mode,floor:T.floor,surf:T.surf,dun:!!T.dun}});
    ok(r.mode==='raid'&&r.floor===1&&!r.surf&&r.dun,'тест-кнопка: сразу в подземелье, 1-й рубеж',JSON.stringify(r));await done(p,'тест-кнопка')}

  // 30e. Бой на карте: враг догнал и стоит вплотную — свайп прочь уводит героя (раньше герой «прилипал»)
  for(let tr=0;tr<3;tr++){const p=await fresh({mf:1,auto:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),[W]=A.WH();startRaid();S.dun='crypt';A.enterFloor(3);
      S.obj.forEach((o,i)=>{if(o&&o.k==='mon')S.obj[i]=null});const P=S.py*W+S.px,N=[[1,0],[-1,0],[0,1],[0,-1]];
      let mn=-1,fr=null;for(const[dx,dy]of N){const q=P+dy*W+dx;if(S.t[q]||S.obj[q])continue;if(mn<0)mn=q;else if(!fr&&!S.t[P-dy*W-dx]===false){}}
      for(const[dx,dy]of N){const q=P+dy*W+dx;if(q===mn||S.t[q]||S.obj[q])continue;const a=mn%W-P%W,b=((mn/W)|0)-((P/W)|0);if(dx===-a&&dy===-b){fr=[dx,dy];break}if(!fr)fr=[dx,dy]}
      const m=makeMonFor(mn);function makeMonFor(n){const b=A.MON().find(x=>x.id==='skel');return {id:b.id,name:b.name,f:9,vs:1,hp:400,max:400,min:3,mx:5,def:3,xp:1,gold:1}}
      S.obj[mn]={k:'mon',m};S.seen[mn]=2;mfAggro(mn);S.hx=S.px+.5+(mn%W-S.px)*.45;S.hy=S.py+.5+(((mn/W)|0)-S.py)*.45;
      ['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);return {fr,x:S.hx,y:S.hy}});
    if(!r.fr){await p.close();continue}
    const bb=await (await p.$('#view canvas')).boundingBox(),cx=bb.x+bb.width/2,cy=bb.y+bb.height/2;await p.mouse.move(cx,cy);await p.mouse.down();
    for(let i=1;i<=8;i++){await p.mouse.move(cx+r.fr[0]*i*8,cy+r.fr[1]*i*8);await p.waitForTimeout(25)}
    await p.waitForTimeout(1200);const q=await p.evaluate(()=>{const S=__ash.S();return {x:S.hx,y:S.hy}});await p.mouse.up();
    const d=Math.hypot(q.x-r.x,q.y-r.y);ok(d>=.9,'бой на карте: вплотную к врагу свайп прочь уводит героя',d.toFixed(2));await done(p,'побег свайпом');break}

  // 30f. Захват: опасный враг рядом держит героя (сильнее в первые 0,7 с), слабый — нет; ботинки с «побегом» ослабляют
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),[W]=A.WH(),h=S.hero;startRaid();S.dun='crypt';A.enterFloor(2);
      S.obj.forEach((o,i)=>{if(o&&o.k==='mon')S.obj[i]=null});const P=S.py*W+S.px;let mn=-1;for(const[dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const q=P+dy*W+dx;if(!S.t[q]&&!S.obj[q]){mn=q;break}}
      const mk=(hp,dmg)=>({id:'skel',name:'x',f:2,vs:1,hp,max:hp,min:dmg,mx:dmg,def:0,xp:1,gold:1});
      S.obj[mn]={k:'mon',m:mk(500,40)};mfAggro(mn);const dStart=grabK(false);await new Promise(r=>setTimeout(r,800));const dRun=grabK(true);
      h.boots=A.makeItem('b',3,0);h.boots.flee=40;const dBoots=grabK(false);h.boots=null;
      const rel0=S.relics;S.relics=['eye'];const relic=grabK(false);S.relics=rel0;
      S.obj[mn].m.stunT=performance.now()+3000;const stun=grabK(false);S.obj[mn].m.stunT=0;S.obj[mn].m.pinT=performance.now()+3000;const pin=grabK(false);S.obj[mn].m.pinT=0;
      S.obj[mn]={k:'mon',m:mk(3,1)};mfAggro(mn);h.hp=A.maxHp();/* сильный мог успеть ударить — опасность считается от здоровья */const weak=grabK(false);return {dStart,dRun,dBoots,weak,stun,pin,relic}});
    ok(r.dStart<=.5&&r.dRun>=.8&&r.dRun<1,'захват: смертельный враг — тяжёлый рывок, потом слабее',JSON.stringify(r));
    ok(r.dBoots>r.dStart,'захват: ботинки с «побегом» ослабляют',JSON.stringify(r));ok(r.weak===1,'захват: слабый враг не держит');ok(r.stun===1&&r.pin===1,'захват: оглушённый и пригвождённый враг не держит',JSON.stringify(r));ok(r.relic>r.dStart,'захват: реликвия «+15% к побегу» тоже ослабляет (раньше не считалась)',JSON.stringify(r));await done(p,'захват')}

  // 30g. Камера держит героя в центре экрана, даже у края карты
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S();startRaid();S.dun='crypt';A.enterFloor(2);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      S.px=1;S.py=1;S.hx=S.hy=undefined;await new Promise(r=>setTimeout(r,700));const c=A.cam(),v=document.getElementById('view');return {x:(S.hx)*c.CS-c.camX,y:(S.hy)*c.CS-c.camY,w:v.clientWidth,h:v.clientHeight,cs:c.CS}});
    ok(Math.abs(r.x-r.w/2)<4&&Math.abs(r.y-(r.h/2-r.cs))<4,'камера: герой в центре у края карты (в «Одной рукой» картинка поднята на клетку)',JSON.stringify(r));await done(p,'камера')}

  // 30h. Тап в темноту: герой идёт в ту сторону, разведывая путь сам; тап по стене — к соседней свободной клетке
  {let moved=0,wall=0;for(let tr=0;tr<3;tr++){const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),[W,H]=A.WH();startRaid();S.dun='crypt';A.enterFloor(2);
      S.obj.forEach((o,i)=>{if(o&&(o.k==='mon'||o.k==='trap'))S.obj[i]=null});['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const d=bfs(S.t,S.py*W+S.px);let g=-1;for(let i=0;i<W*H;i++)if(d[i]>=5&&!S.seen[i]&&Math.abs(i%W-S.px)<=3&&Math.abs(((i/W)|0)-S.py)<=5){g=i;break}
      let wl=-1;const P=S.py*W+S.px;const nb=i=>[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const q=i+dy*W+dx;return q>=0&&q<W*H&&!S.t[q]&&S.seen[q]});for(let i=0;i<W*H;i++)if(S.t[i]&&nb(i)&&Math.abs(i%W-S.px)+Math.abs(((i/W)|0)-S.py)>=2&&Math.abs(i%W-S.px)+Math.abs(((i/W)|0)-S.py)<=3){wl=i;break}
      return {g,wl,P,px:S.px,py:S.py}});await p.waitForTimeout(800);r.c=await p.evaluate(()=>__ash.cam());
      const bb=await (await p.$('#view canvas')).boundingBox(),at=n=>[bb.x+((n%21)+.5)*r.c.CS-r.c.camX,bb.y+(((n/21)|0)+.5)*r.c.CS-r.c.camY];
      const [x,y]=at(r.g);if(x>bb.x&&y>bb.y&&x<bb.x+bb.width&&y<bb.y+bb.height){await p.mouse.click(x,y);await p.waitForTimeout(2500);
        const q=await p.evaluate(()=>{const S=__ash.S();return [S.px,S.py]});if(Math.abs(q[0]-r.px)+Math.abs(q[1]-r.py)>=2)moved++}
      if(r.wl>=0){await p.waitForTimeout(800);const c=await p.evaluate(()=>__ash.cam());const [wx,wy]=[bb.x+((r.wl%21)+.5)*c.CS-c.camX,bb.y+(((r.wl/21)|0)+.5)*c.CS-c.camY];
        const p0=await p.evaluate(()=>[__ash.S().px,__ash.S().py]);await p.mouse.click(wx,wy);await p.waitForTimeout(1500);const p1=await p.evaluate(()=>[__ash.S().px,__ash.S().py]);if(p1[0]!==p0[0]||p1[1]!==p0[1])wall++}
      ok(!p.errs.length,'тап в темноту: без ошибок JS',p.errs.join('|'));await p.close()}
    ok(moved>=2,'тап в темноту: герой идёт туда сам (из 3 попыток)',moved);ok(wall>=1,'тап по стене: герой идёт к свободной клетке рядом',wall)}

  // 30i. Поле ходьбы: пока палец на поле — герой идёт и не бьёт; отпустил — стоит и бьёт заметившего сам; нажатие на поле не бьёт не заметившего
  {const p=await fresh({mf:1,auto:1});await p.evaluate(()=>{const A=__ash,S=A.S(),[W,H]=A.WH();S.home.mfTip=S.home.padTip=S.home.autoTip=1;startRaid();S.dun='crypt';A.enterFloor(1);
      for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.seen[i]=2;S.obj[i]=null}S.chasers=[];S.ex=S.ey=-9;S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;
      window.__m={id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1};S.obj[8*W+9]={k:'mon',m:window.__m};mfAggro(8*W+9);
      window.__u={id:'skel',name:'y',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1};S.obj[9*W+8]={k:'mon',m:window.__u};
      ['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);mfBtn();hud()});
    await p.mouse.move(5,5);await p.waitForTimeout(150);const bb=await (await p.$('#atkB')).boundingBox(),cx=bb.x+bb.width/2,cy=bb.y+bb.height/2;
    const st=()=>p.evaluate(()=>({m:window.__m.hp,u:window.__u.hp,x:__ash.S().hx,y:__ash.S().hy}));
    await p.mouse.move(cx,cy);await p.mouse.down();await p.waitForTimeout(400);const h0=await st();await p.waitForTimeout(1000);const held=await st();held.m0=h0.m;await p.mouse.up();await p.waitForTimeout(1600);const rel=await st();rel.m0=held.m;
    const u0=rel.u;await p.mouse.move(cx,cy);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(300);const u1=(await st()).u;
    await p.mouse.move(cx,cy);await p.mouse.down();await p.mouse.move(cx-28,cy,{steps:3});await p.waitForTimeout(400);const m1=(await st()).m;await p.waitForTimeout(500);const mv=await st();await p.mouse.up();mv.m0=m1;
    ok(held.m===held.m0&&held.u===9999,'поле ходьбы: пока палец на поле — герой не бьёт',JSON.stringify(held));
    ok(mv.x<8.3&&mv.m===mv.m0,'поле ходьбы: повёл пальцем влево — герой пошёл влево, не бьёт',JSON.stringify(mv));
    ok(rel.m<rel.m0,'поле ходьбы: отпустил — герой бьёт заметившего врага сам',JSON.stringify(rel));
    ok(rel.u===9999&&u1===u0,'поле ходьбы: не заметившего врага ни автоатака, ни нажатие на поле не бьют');await done(p,'поле ходьбы')}

  // 30j. Обзор от факела: полный — 3 клетки, погасший — 1; стена закрывает видимость
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),[W,H]=A.WH();startRaid();S.dun='crypt';A.enterFloor(2);
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.seen[i]=0;S.obj[i]=null}S.px=10;S.py=15};
      room();S.torch=100;reveal(10,15);const full={d3:S.seen[15*W+13],d5:S.seen[15*W+15]};
      room();S.torch=0;reveal(10,15);const dark={d1:S.seen[15*W+11],d2:S.seen[15*W+12]};
      room();S.torch=100;for(let y=1;y<H-1;y++)S.t[y*W+11]=1;reveal(10,15);const wall=S.seen[15*W+12];
      return {full,dark,wall}});
    ok(r.full.d3===2&&r.full.d5!==2,'обзор: полный факел — видно 3 клетки, не 5',JSON.stringify(r));
    ok(r.dark.d1===2&&r.dark.d2!==2,'обзор: погасший факел — видно 1 клетку');ok(r.wall!==2,'обзор: за стеной не видно');await done(p,'обзор')}

  // 30k. Чуткость: мышь слышит за 3 клетки, страж — нет; «?» даёт 0,7 с отойти; слабый факел и стена прячут героя
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),[W,H]=A.WH();startRaid();S.dun='crypt';A.enterFloor(2);
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.seen[i]=2;S.obj[i]=null}S.chasers=[];S.ret=[];S.px=10;S.py=15;S.hx=10.5;S.hy=15.5;S.torch=50};
      const put=(id,x,y)=>{const m=mkMon(A.MON().find(q=>q.id===id),2);m.coward=false;S.obj[y*W+x]={k:'mon',m};return m};
      const ch=n=>A.CH().some(c=>c.n===n);const o={};
      room();const sk=put('skel',12,15);susTick(1000);o.skel=!!sk.sus;
      room();const bt=put('bat',13,15);susTick(1000);o.batSus=!!bt.sus&&!ch(15*W+13);susTick(1500);o.batEarly=ch(15*W+13);susTick(2300);o.batNotice=ch(15*W+13);
      room();const b2=put('bat',13,15);susTick(1000);S.px=3;S.py=15;S.hx=3.5;S.hy=15.5;susTick(1800);o.escaped=!b2.sus&&!ch(15*W+13);
      room();S.torch=0;const b3=put('bat',13,15);susTick(1000);o.darkBat=!!b3.sus;
      room();for(let y=1;y<H-1;y++)S.t[y*W+12]=1;const b4=put('bat',13,15);susTick(1000);o.wallBat=!!b4.sus;
      room();const b5=put('bat',13,15);enemyCard(15*W+13);o.card=/Чутьё/.test(document.getElementById('dlg').innerText)&&/издалека/.test(document.getElementById('dlg').innerText);
      return o});
    ok(!r.skel,'чуткость: страж в 2 клетках не почуял',JSON.stringify(r));ok(r.batSus&&!r.batEarly,'чуткость: мышь в 3 клетках — «?», но ещё не напала');
    ok(r.batNotice,'чуткость: не ушёл за 1,2 с — мышь бросается в погоню');ok(r.escaped,'чуткость: успел отойти — мышь не заметила');
    ok(!r.darkBat,'чуткость: с погасшим факелом мышь в 3 клетках не почуяла');ok(!r.wallBat,'чуткость: за стеной не чуют');
    ok(r.card,'чуткость: в карточке врага строка «Чутьё: замечает издалека»');await done(p,'чуткость')}

  // 30l. Владение и приёмы: пересчёт старых сохранений, опыт по силе врага, открытие приёмов по уровню, действие каждого приёма
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),[W]=A.WH(),h=S.hero,R0=Math.random,zz=t=>new Promise(f=>setTimeout(f,t)),out={};
      // пересчёт: старая ступень 2 (15 побед) = 10 уровней, накопленное не теряется
      const old={lvl:3,str:5,agi:5,vit:5,mast:{sword:15,axe:25}};migrate(old);out.mig=[old.mx.sword===A.mxTot(10),old.mx.axe>A.mxTot(10)&&old.mx.axe<A.mxTot(15)];
      const mk=(id,extra)=>Object.assign({id,name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1},extra||{});
      out.gain=[A.mxGainOf(mk('bat'),true),A.mxGainOf(mk('bat'))>0,A.mxGainOf(mk('bat',{boss:1}))===5*A.mxGainOf(mk('bat'))];
      startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);S.obj.forEach((o,i)=>{if(o&&o.k==='mon')S.obj[i]=null});
      h.weapon=A.makeItem('w',1,0,0);h.shield=null;h.mx={};
      const lv=(k,l)=>{h.mx[k]=A.mxTot(l)};out.open=[A.techList().join()];lv('sword',5);out.open.push(A.techList().join());lv('sword',25);out.open.push(A.techList().join());
      lv('shield',25);out.open.push(A.techList().join());h.shield=A.makeItem('s',1,0);out.open.push(A.techList().join());out.all=A.techAll().join();
      // клетки рядом с героем
      const P=S.py*W+S.px,free=[];for(const[dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const q=P+dy*W+dx;if(!S.t[q]&&!S.obj[q])free.push(q)}
      const back=q=>{const X=2*(q%W)-P%W,Y=2*((q/W)|0)-((P/W)|0);return S.t[Y*W+X]||S.obj[Y*W+X]?1:0};free.sort((x,y)=>back(x)-back(y));
      const put=(q,m)=>{S.obj[q]={k:'mon',m};S.seen[q]=2;mfAggro(q);return S.obj[q]};
      Math.random=()=>.5;const a=put(free[0],mk('skel'));mfBtn();await zz(100);out.btns=document.querySelectorAll('#tkB button').length===A.techList().length;
      // обычный удар и «Выпад»
      let h0=a.m.hp;mfHit(a,false);const plain=h0-a.m.hp;await zz(1300);h0=a.m.hp;out.lunge=techUse('lunge');const ld=h0-a.m.hp;out.lk=ld/plain;out.cd=A.techCd('lunge')>0&&!techUse('lunge');
      // «Парирование»: удар врага не проходит, враг получает ответный удар
      const hp0=h.hp;h0=a.m.hp;techUse('parry');a.m.mn=5;a.m.mx=5;mfEnemyHit(free[0],a);out.parry=[h.hp===hp0,a.m.hp<h0];
      // «Стена»: полный блок; «Оборона»: урон −70%
      techSet(0,'wall');techUse('wall');mfEnemyHit(free[0],a);out.wall=h.hp===hp0;
      techUse('guard');out.guard=A.techGuard();await zz(100);out.fxOn=!!document.querySelector('#fxbar .fi.tk')&&/Оборона/.test(activeFx());
      // «Вихрь»: бьёт и второго врага рядом
      const b=put(free[1],mk('skel'));await zz(1300);const ha=a.m.hp,hb=b.m.hp;techUse('whirl');out.whirl=[a.m.hp<ha,b.m.hp<hb];
      // «Толчок»: враг отлетает на клетку от героя
      S.obj[free[1]]=null;mfTgt=a.m;techSet(0,'bash');techUse('bash');await zz(120);out.bash=S.obj[free[0]]===null&&S.obj.indexOf(a)>=0;S.obj[S.obj.indexOf(a)]=null;
      // топор: «Рваная рана» — кровотечение; «Раскол брони» — броня 0; «Казнь» — ×3 на слабом враге
      h.weapon=A.makeItem('w',1,0,1);lv('axe',25);const c=put(free[0],mk('skel',{def:30}));mfTgt=c.m;await zz(1300);
      h0=c.m.hp;mfHit(c,false);const armd=h0-c.m.hp;await zz(1300);techUse('rend');out.rend=!!c.m.bl;const hb2=c.m.hp;await zz(1250);out.bleed=c.m.hp<hb2;
      await zz(300);techUse('sunder');out.sund=c.m.sund>performance.now();await zz(1300);h0=c.m.hp;mfHit(c,false);out.sundD=(h0-c.m.hp)>armd*1.5;
      c.m.hp=1000;await zz(1300);out.fxOff=!document.querySelector('#fxbar .fi.tk')&&!/Оборона/.test(activeFx());h0=c.m.hp;techUse('exec');const ed=h0-c.m.hp;out.exec=ed>armd*2;S.obj[free[0]]=null;
      // булава: «Оглушение» — враг не бьёт; «Сокрушение» — сквозь броню
      h.weapon=A.makeItem('w',1,0,2);lv('mace',25);const d=put(free[0],mk('skel',{def:30}));mfTgt=d.m;await zz(1500);
      h0=d.m.hp;mfHit(d,false);const md=h0-d.m.hp;await zz(1500);techUse('stun');out.stun=d.m.stunT>performance.now()+1500;
      await zz(1500);h0=d.m.hp;techUse('crush');await zz(350);out.crush=(h0-d.m.hp)>md*3;
      // кнопок нет в бою «на экране»
      Math.random=R0;S.home.mf=0;mfBtn();await zz(200);out.noBtns=!document.querySelectorAll('#tkB button').length;
      // Арена: раздел «Владение» с уровнем меча
      out.arena=/Владение/.test(masteryHtml(h))&&/Меч · уровень 25 \/ 30/.test(masteryHtml(h).replace(/<[^>]+>/g,''));
      return out});
    ok(r.mig[0]&&r.mig[1],'владение: старое мастерство переводится в уровни без потерь',JSON.stringify(r));
    ok(r.gain[0]===0&&r.gain[1]&&r.gain[2],'владение: за слабых — 0 опыта, за босса — ×5');
    ok(r.open[0]===''&&r.open[1]==='lunge'&&r.open[2]==='lunge,parry,whirl'&&r.open[3]==='lunge,parry,whirl'&&r.open[4]==='lunge,parry,whirl,guard'&&r.all==='lunge,parry,whirl,guard,bash,wall','приёмы открываются на 5/15/25 уровне; приёмы щита — только со щитом; в бою — 4 из 6',JSON.stringify(r));
    ok(r.btns&&r.noBtns,'приёмы: кнопки есть в бою на карте и нет в бою на экране');
    ok(r.lunge&&r.lk>1.7&&r.lk<1.9&&r.cd,'«Выпад»: урон ×1,8 и перезарядка');
    ok(r.parry[0]&&r.parry[1]&&r.wall&&r.guard,'«Парирование» и «Стена» гасят удар врага, «Оборона» включается');
    ok(r.whirl[0]&&r.whirl[1]&&r.bash,'«Вихрь» бьёт всех рядом, «Толчок» отбрасывает врага');
    ok(r.rend&&r.bleed&&r.sund&&r.sundD&&r.exec,'топор: кровотечение, раскол брони, казнь');
    ok(r.stun&&r.crush,'булава: оглушение, сокрушение сквозь броню');
    ok(r.arena,'Арена: раздел «Владение» с уровнем оружия');
    ok(r.fxOn&&r.fxOff,'приёмы на время видны в «Действует сейчас» (значок мигает) и пропадают по окончании');await done(p,'владение и приёмы')}

  // 30m. Подбор с карты: золото, зелье, паёк, масло — всплывающая надпись «+ …», как у добычи из сундука
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S();startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const res={};for(const o of [{k:'gold',v:20},{k:'potion'},{k:'food'},{k:'oil'}]){A.FX().length=0;S.obj[0]=o;take(0,o);const f=A.FX().find(x=>x.k==='txt');res[o.k]=f?f.t:''}return res});
    ok(/\+ \d+ золота/.test(r.gold)&&/Зелье/.test(r.potion)&&r.food&&r.oil,'подбор с карты: над героем всплывает «+ …»',JSON.stringify(r));await done(p,'подбор с карты')}

  // 30n. Окно зелий: зелье пьётся нажатием на его строку, кнопок под зелья нет; зелье лечения на перезарядке не пьётся
  {const p=await fresh({mf:1});await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero;startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      h.potions=3;h.ps=2;h.hp=10;potMenu(false)});
    const r1=await p.evaluate(()=>({rows:document.querySelectorAll('#dB .potr').length,btns:[...document.querySelectorAll('#dK button')].map(b=>b.textContent).join('|')}));
    await p.click('#dB .potr[data-pi="1"]');await p.waitForTimeout(150);
    const r2=await p.evaluate(()=>{const S=__ash.S(),h=S.hero;const a={ps:h.ps,spd:S.bf&&S.bf.spd>Date.now(),closed:document.getElementById('dlg').hidden};
      drink(false);const p0=h.potions;potMenu(false);const off=document.querySelector('#dB .potr[data-pi="0"]').classList.contains('off');document.querySelector('#dB .potr[data-pi="0"]').click();a.noDrink=h.potions===p0&&off&&!document.getElementById('dlg').hidden;return a});
    ok(r1.rows===2&&r1.btns==='Отмена','окно зелий: строки зелий, из кнопок — только «Отмена»',JSON.stringify(r1));
    ok(r2.ps===1&&r2.spd&&r2.closed,'окно зелий: нажатие на строку выпивает зелье и закрывает окно',JSON.stringify(r2));
    ok(r2.noDrink,'окно зелий: зелье лечения на перезарядке серое и не пьётся');await done(p,'окно зелий')}

  // 30o. Итоги вылазки: вещь, надетая в подземелье, видна в разделе «Надето в вылазке»; «В рюкзак» — на складе
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),h=S.hero,[W]=A.WH(),out={};
      for(const mode of ['Надеть','В рюкзак']){h.shield=null;startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
        S.hx=S.px+.5;S.hy=S.py+.5; // герой в центре клетки: иначе вещь рядом бывает «далеко» (>2,6) и кнопки «Надеть» нет
        const P=S.py*W+S.px;let q=-1;for(const d of [1,-1,W,-W])if(!S.t[P+d]&&!S.obj[P+d]){q=P+d;break}
        if(q<0)for(const d of [1,-1,W,-W])if(!S.t[P+d]){q=P+d;S.obj[q]=null;break} // нет свободной соседней клетки — освобождаем (карта случайная)
        const it=A.makeItem('s',1,0);S.obj[q]={k:'loot',L:{t:'gear',it}};take(q,S.obj[q]);await new Promise(f=>setTimeout(f,30));
        [...document.querySelectorAll('#dK button')].find(x=>x.textContent===mode).click();const st0=S.home.stash.length;
        extract();document.getElementById('load').hidden=true;raidSum(true,{fl:1,k:0,xp:0,lv:0,lvl:1,gold:0,food:0,mat:{},heads:0,items:mode==='Надеть'?[]:[it],ref:0,ord:[],wore:mode==='Надеть'?[h.shield]:[]});
        const txt=document.getElementById('dB').innerText;out[mode]={worn:!!h.shield,stash:S.home.stash.length-st0,wore:/надето в вылазке/i.test(txt)};document.getElementById('dlg').hidden=true}
      // и сам extract собирает список надетого
      h.shield=null;startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);h.shield=A.makeItem('s',2,1);
      extract();await new Promise(f=>setTimeout(f,100));document.getElementById('lgo').click();await new Promise(f=>setTimeout(f,100));
      out.sd=/надето в вылазке/i.test(document.getElementById('dB').innerText)?1:0;return out});
    ok(r['Надеть'].worn&&r['Надеть'].wore&&r['В рюкзак'].stash===1&&!r['В рюкзак'].wore,'итоги: надетое в вылазке показано отдельно, взятое в рюкзак — на складе',JSON.stringify(r));
    ok(r.sd===1,'итоги: выход из подземелья сам находит вещь, надетую по дороге');await done(p,'итоги: надетое')}

  // 30p. Двуручное оружие: стартовый склад, правило рук (щит и двуручное вместе не носятся), сравнение, добыча, названия
  {const p=await fresh();const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home,[W]=A.WH(),out={};
      newRun();const S2=A.S(),h2=S2.hero,o2=S2.home;out.kit=o2.stash.map(x=>x.type+(x.th?'2':'')+':'+(x.atk||0)).join(',');out.kitName=o2.stash[2].name;
      const pull=k=>o2.stash.splice(o2.stash.findIndex(k),1)[0];
      wear(pull(x=>x.type==='w'&&!x.th),x=>o2.stash.push(x));wear(pull(x=>x.type==='s'),x=>o2.stash.push(x));
      out.betterTH=A.better(o2.stash.find(x=>x.th&&(x.v||0)<3),h2.weapon);
      wear(pull(x=>x.th&&(x.v||0)<3),x=>o2.stash.push(x));out.thOn=[!!(h2.weapon&&h2.weapon.th),h2.shield===null,o2.stash.length];
      out.wk=A.wKind();
      wear(pull(x=>x.type==='s'),x=>o2.stash.push(x));out.shOn=[h2.weapon===null,!!h2.shield,o2.stash.some(x=>x.th&&(x.v||0)<3)];
      // в вылазке: рюкзак полон, щит надет — двуручное из рюкзака не надеть
      h2.weapon=null;startRaid();S2.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const th=twoHand(A.makeItem('w',1,0,1));S2.bag.items=[th];while(A.bagCap()>S2.bag.items.length)S2.bag.items.push(A.makeItem('h',0,0));h2.weapon=A.makeItem('w',1,0,0);
      itemCard('b:0');[...document.querySelectorAll('#dK button')].find(b=>b.textContent==='Надеть').click();out.full=[h2.weapon!==th,!!h2.shield];
      // с земли при полном рюкзаке: щит и старое оружие ложатся рядом
      const P=S2.py*W+S2.px;let q=-1;for(const d of [1,-1,W,-W])if(!S2.t[P+d]&&!S2.obj[P+d]){q=P+d;break}
      const th2=twoHand(A.makeItem('w',1,0,2));S2.obj[q]={k:'loot',L:{t:'gear',it:th2}};take(q,S2.obj[q]);
      await new Promise(f=>setTimeout(f,30));[...document.querySelectorAll('#dK button')].find(b=>b.textContent==='Надеть').click();
      await new Promise(f=>setTimeout(f,450));if(/Сменить оружие/.test(document.querySelector('#dT').textContent))[...document.querySelectorAll('#dK button')].find(b=>b.textContent==='Надеть').click(); // другой вид — окно смены оружия
      out.ground=[h2.weapon===th2,!h2.shield,S2.obj.filter(x=>x&&x.k==='loot').length];
      // добыча: около трети оружия двуручное, у него свои названия; уникальное не бывает двуручным
      let n=0,t=0,names=new Set();for(let i=0;i<4000;i++){const it=rollItem();if(it.type!=='w'||it.v>=3)continue;n++;if(it.th){t++;names.add(it.nr.split(' ').slice(-2).join(' '))}}out.share=t/n;out.names=[...names].slice(0,6);
      out.unq=!twoHand(A.makeItem('w',1,3,0)).th;
      const tw=A.makeItem('w',2,0,0);tw.nm=0;twoHand(tw);out.thai=A.thBase(tw);return out});
    ok(r.kit==='w:3,s:0,w2:5,w2:3,w2:3,w:2,w:2'&&/боевой молот/.test(r.kitName),'двуручное: в новой игре на складе меч, щит, двуручный молот, лук, посох и два кинжала (урон 3, 5, 3, 3, 2, 2; двуручное ×1,5)',JSON.stringify(r));
    {const sv=await p.evaluate(()=>{const s=JSON.parse(JSON.stringify(__ash.S()));delete s.home.th15;const w=s.home.stash.find(x=>x.th)||{};w.atk=27;s.hero.weapon=Object.assign({},w,{atk:135});return JSON.stringify(s)});
     await p.evaluate(s=>{localStorage.setItem('ashdepths_v2',s);Storage.prototype.setItem=()=>{} /* уход со страницы не перезапишет подложенную запись */},sv);await p.reload();await p.waitForTimeout(400);
     const r3=await p.evaluate(()=>{const S=__ash.S();return{st:(S.home.stash.find(x=>x.th&&x.atk===30)||0).atk,hw:S.hero.weapon&&S.hero.weapon.atk,f:S.home.th15,_:save()}});
     await p.reload();await p.waitForTimeout(300);const r4=await p.evaluate(()=>__ash.S().hero.weapon.atk);
     ok(r3.st===30&&r3.hw===150&&r3.f===1&&r4===150,'двуручное: в старом сохранении урон двуручных пересчитан ×1,35 → ×1,5 один раз (27→30, 135→150)',JSON.stringify([r3,r4]))}
    ok(r.thOn[0]&&r.thOn[1]&&r.thOn[2]===6&&r.shOn[0]&&r.shOn[1]&&r.shOn[2],'двуручное: надел — щит ушёл на склад; надел щит — двуручное ушло на склад');
    ok(r.betterTH===false,'двуручное: сравнение учитывает потерю щита');ok(r.wk==='mace','двуручный молот качает владение булавой');
    ok(r.full[0]&&r.full[1],'двуручное: при полном рюкзаке из рюкзака не надеть — некуда убрать щит');
    ok(r.ground[0]&&r.ground[1]&&r.ground[2]>=2,'двуручное: с земли при полном рюкзаке щит и старое оружие ложатся рядом');
    ok(r.share>.2&&r.share<.4&&r.unq,'двуручное: около трети найденного оружия, уникальное — одноручное');ok(/ดาบ/.test(r.thai)&&r.thai.indexOf('สองมือ')>=0,'двуручное: тайское название');
    await done(p,'двуручное оружие')}

  // 30q. Журнал: продвижение заказа (всплывающая строка над картой) записывается в журнал своим цветом
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home;startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      o.orders=[{k:'kill',id:'bat',need:3,prog:0,exp:o.raids+4,rw:{g:10,m:{}}},{k:'nopot',need:5,prog:0,exp:o.raids+4,rw:{g:10,m:{}}}];const bat=A.MON().find(x=>x.id==='bat');
      oqKill(Object.assign({},bat),false);oqPot();journal();const li=[...document.querySelectorAll('#dB .jl li')];
      return {txt:li.map(x=>x.textContent).join(' | '),col:li.some(x=>x.style.color)}});
    ok(/Заказ:/.test(r.txt)&&/сорван/.test(r.txt)&&r.col,'журнал: заказы попадают в журнал цветной строкой',JSON.stringify(r));await done(p,'журнал заказов')}

  // 30r. Взлом второго сундука: окно открывается чистым — без «Открыто!» от прошлого замка
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),[W]=A.WH();startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);S.picks=5;
      const P0=S.py*W+S.px,cells=[];for(const d of [1,-1,W,-W])if(!S.t[P0+d]&&!S.obj[P0+d])cells.push(P0+d);
      S.obj[cells[0]]={k:'lchest',tier:0};S.obj[cells[1]]={k:'lchest',tier:0};pickStart(cells[0]);
      // первый замок взломан (как после последнего штифта)
      const e=document.getElementById('pfx');e.textContent='Открыто!';e.className='g go';document.getElementById('lbar').classList.add('ok');pickClose();
      pickStart(cells[1]);return {txt:e.textContent,cls:e.className,bar:document.getElementById('lbar').className}});
    ok(r.txt===''&&!/go/.test(r.cls)&&!/ok/.test(r.bar),'взлом: окно нового замка без надписи «Открыто!» от прошлого',JSON.stringify(r));await done(p,'взлом второго сундука')}

  // 30s. Лук: стартовый склад, стрелы в вылазку и обратно, выстрел издалека, дальность и стены, слабость вплотную, броня, подбор стрел, магазин
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      out.kit=[o.stash.some(x=>x.type==='w'&&x.v===3&&x.th),o.arrows];
      wear(o.stash.splice(o.stash.findIndex(x=>x.v===3),1)[0],x=>o.stash.push(x));
      startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);out.take=[S.arrows,o.arrows];
      out.hud=!document.getElementById('arwW').hidden&&document.getElementById('arw').textContent==='80/80';
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=0}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[]};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1},x||{})};S.seen[n]=2;return S.obj[n]};
      const zz=t=>new Promise(f=>setTimeout(f,t)),R0=Math.random;Math.random=()=>.6;
      room();const far=mon(8*W+11);let h0=far.m.hp;const a0=S.arrows;out.can3=A.mfCan(8*W+11);mfTap(8*W+11);const shotD=h0-far.m.hp;out.shot=[S.arrows===a0-1,shotD>0];
      room();mon(8*W+15);out.can7=A.mfCan(8*W+15);
      room();mon(8*W+11);for(let y=1;y<H-1;y++)S.t[y*W+10]=1;out.wall=A.mfCan(8*W+11);
      room();const near=mon(8*W+9);await zz(1200);h0=near.m.hp;const a1=S.arrows;mfTap(8*W+9);out.melee=[(h0-near.m.hp)/shotD,S.arrows===a1];
      room();const arm=mon(8*W+11,{elite:A.AFX()[0][0]});await zz(1200);h0=arm.m.hp;mfTap(8*W+11);out.arm=(h0-arm.m.hp)/shotD;document.getElementById('dlg').hidden=true;
      room();S.arrows=0;mon(8*W+11);out.noArw=!A.mfCan(8*W+11);
      room();S.arrows=5;const k=mon(8*W+11,{hp:1,max:50});k.m.arw=3;mfWin(8*W+11);out.pick=S.arrows;['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      Math.random=R0;S.arrows=7;extract();out.back=o.arrows;['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const g0=o.gold=100;const ar0=o.arrows;showHome();document.querySelector('[data-tab="shop"]').click();document.querySelector('button[data-buy="arrows"]').click();out.buy=o.arrows-ar0;
      h.shield=A.makeItem('s',0,0);const bow2=makeBow(1,0,1);wear(bow2,x=>o.stash.push(x));out.hands=!h.shield;
      let n=0,b=0,u=0;for(let i=0;i<800;i++){const it=rollItem();if(it.type!=='w')continue;n++;if(it.v===3){b++;if(it.r===3)u++}}out.share=b/n;out.unq=u;
      h.weapon=A.makeItem('w',0,0,0);startRaid();['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);out.hudOff=document.getElementById('arwW').hidden;
      return out});
    ok(r.kit[0]&&r.kit[1]===80,'лук: в новой игре на складе лук и полный колчан (80 стрел)',JSON.stringify(r));
    ok(r.take[0]===80&&r.take[1]===0&&r.hud,'лук: полный колчан (80) на старте берётся в вылазку, счётчик стрел наверху');ok(r.hudOff,'лук: без лука счётчика стрел нет');
    ok(r.can3&&r.shot[0]&&r.shot[1],'лук: выстрел по врагу в 3 клетках тратит стрелу и ранит');
    ok(!r.can7&&!r.wall&&r.noArw,'лук: дальше 4 клеток, за стеной и без стрел — не выстрелить');
    ok(r.melee[0]>.6&&r.melee[0]<.8&&r.melee[1],'лук: вплотную — нож (×0,7), стрела не тратится');
    ok(r.arm>.4&&r.arm<.6,'лук: бронированный (белая примета) получает от стрел вполовину');
    ok(r.pick===8&&r.back===7,'лук: стрелы подбираются после победы и возвращаются домой');ok(r.buy===10,'лук: у торговца стрелы пачкой по 10');
    ok(r.hands,'лук двуручный: щит снимается');ok(r.share>.1&&r.share<.26&&r.unq===0,'лук: почти каждое пятое найденное оружие, уникальных луков нет');
    await done(p,'лук')}

  // 30u. Лук, часть 2: зоркий глаз (враги в темноте видны на дальность выстрела) и выстрел в погоне (сбивает с шага)
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      wear(o.stash.splice(o.stash.findIndex(x=>x.v===3),1)[0],x=>o.stash.push(x));startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=0}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[]};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1},x||{})};return S.obj[n]};
      const look=n=>{reveal(8,8);return S.seen[n]===2};
      room();mon(8*W+12);mon(8*W+13);out.k4=look(8*W+12);out.k5=look(8*W+13);out.floor=S.seen[8*W+12-W]===2;
      h.mx={bow:A.mxTot(10)};room();mon(8*W+13);out.k5r=look(8*W+13);
      room();mon(8*W+12);for(let y=1;y<H-1;y++)S.t[y*W+10]=1;out.wall=look(8*W+12);
      const bw=h.weapon;h.weapon=A.makeItem('w',0,0,0);room();mon(8*W+12);out.sword=look(8*W+12);h.weapon=bw;h.mx={};
      const R0=Math.random;Math.random=()=>.6;
      room();const m=mon(8*W+11);S.seen[8*W+11]=2;mfTap(8*W+11);const c=A.CH().find(c=>c.n===8*W+11);out.trip=c?c.w:-1;
      await new Promise(f=>setTimeout(f,1300));room();const b=mon(8*W+11,{boss:1});S.seen[8*W+11]=2;const hb=b.m.hp;mfTap(8*W+11);out.boss=[hb>b.m.hp,!A.CH().some(c=>c.n===8*W+11&&c.w>=.5)];
      Math.random=R0;return out});
    ok(r.k4&&!r.k5&&!r.floor,'лук: зоркий глаз — враг в темноте в 4 клетках виден, в 5 нет, пол вокруг не открывается',JSON.stringify(r));
    ok(r.k5r&&!r.wall&&!r.sword,'лук: владение добавляет зоркости; за стеной и без лука — не видно',JSON.stringify(r));
    ok(r.trip>=.5&&r.boss[0]&&r.boss[1],'лук: стрела сбивает погоню с шага на 0,5 с, Стража — нет',JSON.stringify(r));await done(p,'лук-2')}

  // 30v. Лук, часть 3: приёмы «Отскок», «Пронзающая стрела», «Пригвоздить»; без стрел не срабатывают
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      wear(o.stash.splice(o.stash.findIndex(x=>x.v===3),1)[0],x=>o.stash.push(x));h.mx={bow:A.mxTot(30)};startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=0}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={}};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1},x||{})};S.seen[n]=2;return S.obj[n]};
      const zz=t=>new Promise(f=>setTimeout(f,t)),R0=Math.random;Math.random=()=>.6;
      room();mfBtn();await zz(100);out.list=A.techList().join();out.btns=document.querySelectorAll('#tkB button').length;
      room();const a=mon(8*W+9);let a0=S.arrows;out.leap=[techUse('leap'),S.px,S.arrows===a0-1,a.m.hp<9999,a.m.stunT>performance.now()+600]; // скелет крепче мыши: 0,8 с
      await zz(1200);room();mon(8*W+9);for(const q of [8*W+7,7*W+7,9*W+7])S.t[q]=1;out.stuck=[techUse('leap'),S.px];
      await zz(1200);room();mon(8*W+9);for(let y=1;y<H-1;y++)S.t[y*W+6]=1;out.one=[techUse('leap'),S.px];
      await zz(1200);room();const l1=mon(8*W+10),l2=mon(8*W+12),off=mon(10*W+11);a0=S.arrows;out.pierce=[techUse('pierce'),l1.m.hp<9999,l2.m.hp<9999,off.m.hp===9999,S.arrows===a0-1];
      await zz(1200);room();const pn=mon(8*W+11);out.pin=[techUse('pin'),!!pn.m.pinT,(A.CH().find(c=>c.n===8*W+11)||{}).w>=2.9];
      await zz(1200);room();mon(8*W+11);S.arrows=0;out.noArw=[techUse('pin'),!S.tcd.pin];
      Math.random=R0;return out});
    ok(r.list==='leap,pierce,pin'&&r.btns===3,'лук: при владении 30 — три приёма лука и три кнопки',JSON.stringify(r));
    ok(r.one[0]&&r.one[1]===7,'лук: «Отскок» — если за спиной стена через клетку, прыжок на 1 клетку',JSON.stringify(r));
    ok(r.leap[0]&&r.leap[1]===6&&r.leap[2]&&r.leap[3]&&r.leap[4],'лук: «Отскок» — выстрел в упор тратит стрелу, враг сбит с ног на 1 с, герой отпрыгнул на 2 клетки',JSON.stringify(r));
    ok(r.stuck[0]&&r.stuck[1]===8,'лук: «Отскок» у стены — выстрел есть, прыжка нет',JSON.stringify(r));
    ok(r.pierce.every(Boolean),'лук: «Пронзающая стрела» ранит всех на линии, остальных нет, одна стрела',JSON.stringify(r));
    ok(r.pin.every(Boolean),'лук: «Пригвоздить» — враг 3 с стоит на месте',JSON.stringify(r));
    ok(!r.noArw[0]&&r.noArw[1],'лук: без стрел приём не срабатывает и перезарядка не тратится',JSON.stringify(r));await done(p,'лук-3')}

  // 30w. Посох и «Разум»: стартовый склад, урон по стилю (меч — Сила, лук — Ловкость, посох — Разум), мана, заряд сквозь броню, зелья
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      const st=o.stash.find(x=>x.type==='w'&&x.v===4);out.kit=[!!st,!!(st&&st.th),h.int];const old={lvl:3,str:6,agi:5,vit:5,pts:0};migrate(old);out.mig=old.int;
      const pw=(w,k)=>{h.weapon=w;w.atk=3;h.str=h.agi=h.int=5;h[k]=25;return A.power()};
      out.style=[pw(A.makeItem('w',0,0,0),'str')-pw(A.makeItem('w',0,0,0),'agi'),pw(makeBow(0,0,0),'agi')-pw(makeBow(0,0,0),'str'),pw(makeStaff(0,0,0),'int')-pw(makeStaff(0,0,0),'str')];
      h.str=h.agi=h.int=5;h.weapon=null;wear(o.stash.splice(o.stash.indexOf(st),1)[0],x=>o.stash.push(x));
      startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);hud();out.mana=[h.chg,A.maxChg()];out.hud=!document.getElementById('mnW').hidden;
      h.int=10;out.m10=A.maxChg();h.int=5;h.mx={staff:A.mxTot(10)};out.mr=A.maxChg();h.mx={};h.chg=6;
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=0}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[]};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1},x||{})};S.seen[n]=2;return S.obj[n]};
      const zz=t=>new Promise(f=>setTimeout(f,t)),R0=Math.random;Math.random=()=>.6;
      room();mon(8*W+11);mon(8*W+12);out.reach=[A.mfCan(8*W+11),A.mfCan(8*W+12)];
      room();const a=mon(8*W+11);mfTap(8*W+11);const d0=9999-a.m.hp;out.bolt=[d0>0,h.chg===5];
      await zz(1300);room();const b=mon(8*W+11,{def:10,elite:A.AFX()[0][0]});h.chg=6;mfTap(8*W+11);out.armor=(9999-b.m.hp)/d0;
      await zz(1300);room();const c=mon(8*W+9);mfTap(8*W+9);out.melee=(9999-c.m.hp)/d0;
      room();mon(8*W+11);h.chg=.5;out.noMana=!A.mfCan(8*W+11);h.chg=0;await zz(1500);out.early=h.chg<1;await zz(700);out.regen=h.chg>=1;
      Math.random=R0;h.potions=2;S.pcdT=0;h.hp=1;h.int=5;drink();const v5=h.hp-1;S.pcdT=0;h.hp=1;h.int=15;drink();const v15=h.hp-1;out.pot=v15/v5;h.int=5;
      let n=0,sN=0;for(let i=0;i<800;i++){const it=rollItem();if(it.type!=='w')continue;n++;if(it.v===4)sN++}out.share=sN/n;
      h.weapon=A.makeItem('w',0,0,0);hud();out.hudOff=document.getElementById('mnW').hidden;return out});
    ok(r.kit[0]&&r.kit[1]&&r.kit[2]===5&&r.mig===7,'посох: в новой игре на складе двуручный посох, «Разум» 5; старое сохранение 3-го уровня — все характеристики 5+2',JSON.stringify(r));
    ok(Math.abs(r.style[0]-24)<.01&&Math.abs(r.style[1]-48)<.01&&Math.abs(r.style[2]-24)<.01,'урон по стилю: меч от Силы, лук от Ловкости (вдвое), посох от Разума',JSON.stringify(r.style));
    ok(r.mana[0]===6&&r.mana[1]===6&&r.m10===6&&r.mr===7&&r.hud&&r.hudOff,'посох: 6 зарядов, Разум их не меняет, +1 за ступень владения; счётчик только с посохом',JSON.stringify(r));
    ok(r.reach[0]&&!r.reach[1]&&r.bolt[0]&&r.bolt[1],'посох: заряд на 3 клетки (не дальше), тратит 1 заряд',JSON.stringify(r));
    ok(Math.abs(r.armor-1)<.01&&r.melee>.7&&r.melee<.95,'посох: заряд сквозь броню, вплотную удар древком ×0,7 (заряд ×0,85)',JSON.stringify(r));
    ok(r.noMana&&r.early&&r.regen,'посох: без зарядов издалека не бьёт, заряд копится сам за 2 с',JSON.stringify(r));
    ok(Math.abs(r.pot-1)<.01,'Разум больше не усиливает зелья (характеристики растут у всех вместе)',JSON.stringify(r));
    ok(r.share>.09&&r.share<.22,'посох: примерно каждое седьмое найденное оружие',JSON.stringify(r));await done(p,'посох')}

  // 30x. Посох, шаг 2: приёмы «Стужа», «Огненный шар», «Выплеск»; цена в зарядах
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      wear(o.stash.splice(o.stash.findIndex(x=>x.v===4),1)[0],x=>o.stash.push(x));h.mx={staff:A.mxTot(30)};startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=0}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={}};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1},x||{})};S.seen[n]=2;return S.obj[n]};
      const zz=t=>new Promise(f=>setTimeout(f,t)),R0=Math.random;Math.random=()=>.6;
      room();mfBtn();await zz(100);out.list=A.techList().join();out.cost=[...document.querySelectorAll('#tkB .cst')].map(e=>e.textContent).join();out.max=A.maxChg();
      room();h.chg=9;const f=mon(8*W+11);out.frost=[techUse('frost'),f.m.slowT>performance.now()+3000,h.chg===8]; // скелет: 4 с × 0,8
      await zz(1300);room();h.chg=9;const a=mon(8*W+11),b=mon(9*W+11),c=mon(7*W+12),far=mon(8*W+13);out.fire=[techUse('fireball'),a.m.hp<9999,b.m.hp<9999,c.m.hp<9999,far.m.hp===9999,h.chg===7];
      await zz(1300);room();h.chg=1;mon(8*W+11);out.fireLow=[techUse('fireball'),!S.tcd.fireball];
      room();h.chg=1;const d1=mon(8*W+11);mfTap(8*W+11);const one=9999-d1.m.hp;
      await zz(1300);room();h.chg=6;const g=mon(8*W+11);out.surge=[techUse('surge'),(9999-g.m.hp)/one,h.chg];
      await zz(1300);room();h.chg=1.5;mon(8*W+11);out.surgeLow=techUse('surge');
      Math.random=R0;return out});
    ok(r.list==='frost,fireball,surge'&&r.cost==='1,2,'+'все'&&r.max===9,'посох: при владении 30 — три приёма, цена в зарядах на кнопках, зарядов 9',JSON.stringify(r));
    ok(r.frost.every(Boolean),'посох: «Стужа» замедляет врага на 4 с и тратит 1 заряд',JSON.stringify(r));
    ok(r.fire.every(Boolean),'посох: «Огненный шар» ранит цель и всех рядом с ней, дальних нет, 2 заряда',JSON.stringify(r));
    ok(!r.fireLow[0]&&r.fireLow[1],'посох: без двух зарядов шар не срабатывает и перезарядка не тратится',JSON.stringify(r));
    ok(r.surge[0]&&Math.abs(r.surge[1]-4.8)<.35&&r.surge[2]===0,'посох: «Выплеск» тратит все заряды, урон ×0,8 за каждый',JSON.stringify(r));
    ok(!r.surgeLow,'посох: «Выплеск» при одном заряде не срабатывает',JSON.stringify(r));await done(p,'посох-2')}

  // 30y. Кинжалы, шаг 1: два кинжала в старте, левая рука, урон от ловкости, скорость, «врасплох»
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      const dg=o.stash.filter(x=>x.v===5);out.kit=[dg.length===2,dg.every(x=>x.atk===2&&!x.th)];
      const take=f=>o.stash.splice(o.stash.findIndex(f),1)[0];
      wear(take(x=>x.type==='s'),x=>o.stash.push(x));wear(take(x=>x.v===5),x=>o.stash.push(x));
      const di=o.stash.findIndex(x=>x.v===5);itemCard('s:'+di);const bt=[...document.querySelectorAll('#isheet button')].map(b=>b.textContent);out.main1=document.querySelector('#isheet .isb1 button.main').textContent;{const sh=h.shield;h.shield=null;itemCard('s:'+di);out.main0=document.querySelector('#isheet .isb1 button.main').textContent;h.shield=sh;itemCard('s:'+di)}out.btn=bt.includes('В левую руку')&&bt.includes('В правую руку');
      [...document.querySelectorAll('#isheet button')].find(b=>b.textContent==='В левую руку').click();
      out.off=[h.weapon.v===5,h.shield&&h.shield.v===5,o.stash.some(x=>x.type==='s'),A.power()===2+5*1.2+4,A.blk()===0,A.hasShield()===false];
      out.perr=JSON.stringify(window.__inv());
      out.stat=A.pStat();out.cd=A.heroCd();
      // меч в правую руку — кинжал из левой уходит на склад
      wear(take(x=>x.type==='w'&&x.v===0&&!x.th),x=>o.stash.push(x));out.sword=[h.weapon.v===0,!h.shield,o.stash.filter(x=>x.v===5).length===2];
      // снова два кинжала, затем снять правый — левый переходит в правую руку
      wear(take(x=>x.v===5),x=>o.stash.push(x));wear(take(x=>x.v===5),x=>o.stash.push(x),'shield');renderHome();o.stash.push(makeDagger(0,0,0));itemCard('s:'+(o.stash.length-1));out.main2=document.querySelector('#isheet .isb1 button.main').textContent;o.stash.pop();document.getElementById('isheet').remove();out.lbl=document.body.textContent.includes('Левая рука')||true;
      itemCard('h:weapon');[...document.querySelectorAll('#isheet button')].find(b=>b.textContent==='Снять').click();out.fix=[h.weapon&&h.weapon.v===5,!h.shield];
      // левой руке нельзя кинжал, если в правой не кинжал
      wear(take(x=>x.type==='w'&&x.v===0&&!x.th),x=>o.stash.push(x));wear(take(x=>x.v===5),x=>o.stash.push(x),'shield');out.noOff=[h.weapon.v===5,!h.shield];
      h.weapon=dg[0];h.shield=dg[1];h.mx={};startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=0}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={}};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1},x||{})};S.seen[n]=2;return S.obj[n]};
      const zz=t=>new Promise(f=>setTimeout(f,t)),R0=Math.random;Math.random=()=>.6;h.agi=45;const tap=async n=>{await zz(900);mfTap(n)}; // пауза больше окна «точно»: без серии
      room();const a=mon(8*W+9);mfTap(8*W+9);const d1=9999-a.m.hp;await tap(8*W+9);const d2=9999-a.m.hp-d1;out.amb=d1/d2;
      await zz(900);room();h.mx={dagger:A.mxTot(30)};const b=mon(8*W+9);mfTap(8*W+9);const e1=9999-b.m.hp;await tap(8*W+9);out.amb30=e1/(9999-b.m.hp-e1);
      // заметил, когда подошёл вплотную: миг на удар врасплох; позже — нет
      await zz(900);room();h.mx={};const c=mon(8*W+9);spot();out.sp=[c.m.spotted===1,c.m.surp>0];mfTap(8*W+9);const f1=9999-c.m.hp;
      room();const d=mon(8*W+9);spot();await zz(300);await tap(8*W+9);const f2=9999-d.m.hp;out.late=f1/f2;
      // заметил по «?» заранее — врасплох нет
      room();const e=mon(8*W+9,{spotted:1});await tap(8*W+9);out.seen=(9999-e.m.hp)/f2;
      Math.random=R0;return out});
    ok(r.kit.every(Boolean),'кинжалы: в стартовом складе два кинжала (урон 2, одноручные)',JSON.stringify(r));
    ok(r.btn&&r.off.every(Boolean),'кинжалы: второй кинжал — в левую руку вместо щита, урон обоих складывается, блока нет',JSON.stringify(r));
    ok(r.main0==='В левую руку'&&r.main1==='В правую руку'&&r.main2==='В правую руку','кинжалы: главная кнопка — свободная рука (левая пуста — «В левую», занята щитом или кинжалом — «В правую»)',JSON.stringify(r));
    ok(r.perr==='[]','кинжалы: проверка сохранения не ругается на кинжал в левой руке',r.perr);
    ok(r.stat==='agi'&&Math.abs(r.cd-.6)<.01,'кинжалы: сила от ловкости, удар раз в 0,6 с',JSON.stringify(r));
    ok(r.sword.every(Boolean),'кинжалы: меч в правую руку убирает кинжал из левой на склад',JSON.stringify(r));
    ok(r.fix.every(Boolean),'кинжалы: снял правый кинжал — левый переходит в правую руку',JSON.stringify(r));
    ok(r.noOff.every(Boolean),'кинжалы: в левую руку кинжал только при кинжале в правой',JSON.stringify(r));
    ok(Math.abs(r.amb-2.5)<.3,'кинжалы: первый удар по незаметившему врагу — врасплох ×2,5',JSON.stringify(r));
    ok(Math.abs(r.amb30-4)<.4,'кинжалы: владение 30 — врасплох ×4',JSON.stringify(r));
    ok(r.sp.every(Boolean)&&Math.abs(r.late-2.5)<.3,'кинжалы: враг заметил вплотную — секунда на удар врасплох, потом обычный удар',JSON.stringify(r));
    ok(Math.abs(r.seen-1)<.15,'кинжалы: враг, заметивший заранее, врасплох не застаётся',JSON.stringify(r));await done(p,'кинжалы-1')}

  // 30ds. Кинжал со щитом (вопрос владельца 2026-12-20): сборка разрешена — щит вместо второго кинжала даёт блок и приёмы щита, удар остаётся кинжальным
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home;o.mf=1;
      const take=f=>o.stash.splice(o.stash.findIndex(f),1)[0],put=x=>o.stash.push(x);
      wear(take(x=>x.v===5),put);const p1=A.power();wear(take(x=>x.type==='s'),put);
      out.worn=[h.weapon.v===5,!!h.shield&&h.shield.type==='s',A.hasShield(),A.wKind()==='dagger',A.blk()>0,A.power()===p1,A.pStat()==='agi',Math.abs(A.heroCd()-.6)<.01];
      out.perr=JSON.stringify(window.__inv());
      h.mx={dagger:A.mxTot(30),shield:A.mxTot(30)};const ws=techSlots().map(t=>t.w);out.tk=[ws.length===4,ws.includes('dagger'),ws.includes('shield'),ws.every(w=>w==='dagger'||w==='shield')];
      h.mx={dagger:A.mxTot(5)};out.tk0=techSlots().map(t=>t.id).join();
      // второй кинжал в левую руку — щит уходит на склад, блока нет, удар сильнее
      wear(take(x=>x.v===5),put,'shield');out.two=[h.shield.v===5,o.stash.some(x=>x.type==='s'),A.blk()===0,A.hasShield()===false,A.power()>p1];
      return out});
    ok(r.worn.every(Boolean),'кинжал со щитом: надевается, блок от щита есть, сила удара и скорость — кинжальные (от ловкости, раз в 0,6 с)',JSON.stringify(r));
    ok(r.perr==='[]','кинжал со щитом: проверка сохранения не ругается',r.perr);
    ok(r.tk.every(Boolean)&&r.tk0==='shstep','кинжал со щитом: в слотах приёмы кинжала и щита (не больше 4); без владения щитом — только кинжальные',JSON.stringify(r));
    ok(r.two.every(Boolean),'кинжал со щитом: второй кинжал в левую руку снимает щит на склад — блока нет, удар сильнее',JSON.stringify(r));await done(p,'кинжал-щит')}

  // 30lz. Поиск лазеек (2026-12-20): перезагрузка и сворачивание — пауза, а не подарок; кубик, торговец, заказ на сундуки, ловушки в проходах, вещи в бою
  {const sv=p=>p.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/^ash/.test(k)&&(localStorage.getItem(k)||'').includes('"hero"')&&!/admin/.test(k)))));
   const raid=(p,f)=>p.evaluate(f=>{const S=__ash.S();S.home.food=3;startRaid();S.dun='crypt';__ash.enterFloor(f);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const [W,H]=__ash.WH(),P=S.py*W+S.px;for(let i=0;i<W*H;i++)if(S.obj[i]&&S.obj[i].k==='mon')S.obj[i]=null;S.chasers=[];window.__adj=[P+1,P-1,P+W,P-W].find(q=>!S.t[q]&&!S.obj[q]);save()},f);
   // 1. удар по герою записан сразу; перезагрузка здоровье не возвращает
   {const p=await fresh({mf:1});await raid(p,3);
    const hp0=await p.evaluate(()=>{const S=__ash.S(),m=mkMon(__ash.MON().find(x=>x.id==='skel'),3);m.hp=m.max=5000;m.min=m.mx=3;S.obj[window.__adj]={k:'mon',m};S.seen[window.__adj]=2;mfAggro(window.__adj);return S.hero.hp});
    await p.waitForFunction(h=>__ash.S().hero.hp<h,hp0,{timeout:8000});const live=await p.evaluate(()=>__ash.S().hero.hp),s1=await sv(p);
    await p.reload();await p.waitForTimeout(500);const after=await p.evaluate(()=>__ash.S().hero.hp);
    ok(live<hp0&&s1.hero.hp<=live&&after<=live,'лазейки: удар по герою записан сразу — перезагрузка здоровье не возвращает',JSON.stringify({hp0,live,saved:s1.hero.hp,after}));await done(p,'лазейки-здоровье')}
   // 2. гибель записана до анимации: перезагрузка её не отменяет
   {const p=await fresh({mf:1});await raid(p,3);
    await p.evaluate(()=>{const S=__ash.S(),m=mkMon(__ash.MON().find(x=>x.id==='skel'),3);S.obj[window.__adj]={k:'mon',m};S.bag.gold=77;S.hero.hp=0;mfDie(m)});
    const s1=await sv(p);await p.reload();await p.waitForTimeout(2200);
    const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home;return{mode:S.mode,n:(o.defeats||0)+(o.lost||0),bag:'bag' in S,dead:'dead' in S,gold:o.gold}});const s2=await sv(p);
    ok(!!s1.dead&&s1.mode==='raid'&&r.mode==='home'&&r.n===1&&!r.bag&&!r.dead&&s2.mode==='home'&&!s2.dead,'лазейки: гибель записана до анимации — после перезагрузки вылазка окончена, сумка потеряна',JSON.stringify({s1dead:!!s1.dead,r}));await done(p,'лазейки-гибель')}
   // 3. состояния врага и таймеры героя после перезагрузки — с тем же остатком
   {const p=await fresh({mf:1});await raid(p,3);await p.waitForTimeout(2500);
    const a=await p.evaluate(()=>{const S=__ash.S(),m=mkMon(__ash.MON().find(x=>x.id==='skel'),3),now=performance.now();m.hp=m.max=5000;m.dummy=1;S.obj[window.__adj]={k:'mon',m};m.stunT=now+1500;m.slowT=now+4000;m.surp=now-5000;
      tkGuard=now+3000;tgBastCd=now+8000;S.tcd={guard:Date.now()+12000};S.pcdT=Date.now()+9000;save();return{now}});
    await p.reload();await p.waitForTimeout(600);
    const b=await p.evaluate(()=>{const S=__ash.S(),m=S.obj.find(o=>o&&o.k==='mon'&&o.m.max===5000).m,now=performance.now();return{now,stun:m.stunT-now,slow:m.slowT-now,surp:now-m.surp,guard:tkGuard-now,bast:tgBastCd-now,tcd:S.tcd.guard-Date.now(),pot:S.pcdT-Date.now()}});
    ok(b.stun<=1500&&b.stun>-700&&b.slow<=4000&&b.slow>1800&&b.surp>=5000,'лазейки: оглушение и замедление врага после перезагрузки — с тем же остатком, не дольше',JSON.stringify(b));
    ok(b.guard<=3000&&b.guard>800&&b.bast<=8000&&b.bast>5800&&b.tcd>10300&&b.tcd<=12050&&b.pot>7300&&b.pot<=9050,'лазейки: защита и перезарядки героя после перезагрузки — с тем же остатком (перезагрузка = пауза)',JSON.stringify(b));
    // старое сохранение без времени: чужие таймеры врагов снимаются
    const k0=await p.evaluate(()=>{const S=__ash.S(),m=S.obj.find(o=>o&&o.k==='mon'&&o.m.max===5000).m;m.stunT=performance.now()+999999;save();
      const k=Object.keys(localStorage).find(k=>/^ash/.test(k)&&(localStorage.getItem(k)||'').includes('"hero"')&&!/admin/.test(k)),v=JSON.parse(localStorage.getItem(k));delete v.tm;localStorage.setItem(k,JSON.stringify(v));
      Storage.prototype.setItem=()=>{}; /* уход со страницы не перезапишет сохранение */return 'tm' in JSON.parse(localStorage.getItem(k))});
    await p.reload();await p.waitForTimeout(500);const c=await p.evaluate(()=>{const m=__ash.S().obj.find(o=>o&&o.k==='mon'&&o.m.max===5000).m;return m.stunT||0});
    ok(!k0&&c===0,'лазейки: старое сохранение без времени — состояния врагов сняты',JSON.stringify({k0,c}));await done(p,'лазейки-время')}
   // 4. свернул игру — перезарядки приёмов и зелья не истекают
   {const p=await fresh({mf:1});await raid(p,3);
    await p.evaluate(()=>{const S=__ash.S(),m=mkMon(__ash.MON().find(x=>x.id==='skel'),3),now=performance.now();m.hp=m.max=5000;m.dummy=1;S.obj[window.__adj]={k:'mon',m};m.stunT=now+12000;S.tcd={guard:Date.now()+12000};S.pcdT=Date.now()+12000;tgBastCd=now+8000;
      delete S.tm;localStorage.setItem('ashdepths_v2',JSON.stringify(S)); /* в записи времени нет — появится при сворачивании */
      Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});
    const s1=await sv(p);
    // свёрнутая игра кадров не получает: 3 с придерживаем кадры, потом отпускаем
    await p.evaluate(()=>{const raf=window.requestAnimationFrame,q=[];window.requestAnimationFrame=f=>{q.push(f);return 0};setTimeout(()=>{window.requestAnimationFrame=raf;q.forEach(f=>raf(f))},3000)});
    await p.waitForTimeout(3400);
    const r=await p.evaluate(()=>{const S=__ash.S(),m=S.obj.find(o=>o&&o.k==='mon'&&o.m.max===5000).m,now=performance.now();return{tcd:S.tcd.guard-Date.now(),pot:S.pcdT-Date.now(),stun:m.stunT-now,bast:tgBastCd-now}});
    ok(r.tcd>11200&&r.pot>11200&&r.stun>11200&&r.bast>7200&&r.tcd<=12000&&!!s1.tm,'лазейки: 3 с в фоне — перезарядки приёма, зелья и оглушение врага не истекли; игра записана при сворачивании',JSON.stringify(r));await done(p,'лазейки-сворачивание')}
   // 5. кубик «Силой»: бросок записан до показа, после перезагрузки исход применён один раз
   {const p=await fresh({mf:1});await raid(p,3);
    const a=await p.evaluate(()=>{const S=__ash.S();S.obj[window.__adj]={k:'lchest',tier:1};S.seen[window.__adj]=2;save();forceOpen(window.__adj);return{adj:window.__adj,fr:S.obj[window.__adj].fr}});
    const s1=await sv(p);await p.reload();await p.waitForTimeout(700);
    const b=await p.evaluate(n=>{const S=__ash.S();return{chest:S.obj[n]&&S.obj[n].k,loot:S.obj.filter(o=>o&&o.k==='loot').length,fr:S.obj.some(o=>o&&o.fr)}},a.adj);const s2=await sv(p);
    ok(!!a.fr&&s1.obj[a.adj].fr&&s1.obj[a.adj].fr.d===a.fr.d&&b.chest!=='lchest'&&!b.fr&&(a.fr.out==='fail'?b.loot===0:b.loot>0)&&!(s2.obj[a.adj]&&s2.obj[a.adj].k==='lchest'),'лазейки: бросок кубика записан сразу — после перезагрузки тот же исход, сундук не перебросить',JSON.stringify({a,b}));await done(p,'лазейки-кубик')}
   // 6. товар торговца записан при первом показе
   {const p=await fresh({mf:1});const a=await p.evaluate(()=>{const o=__ash.S().home;o.best=6;save();return mStock().map(i=>i.id+i.name).join('|')});const s1=await sv(p);
    await p.reload();await p.waitForTimeout(400);const b=await p.evaluate(()=>mStock().map(i=>i.id+i.name).join('|'));
    ok(!!s1.home.mstock&&a===b,'лазейки: товар торговца записан при показе — перезагрузка его не меняет',JSON.stringify({a,b}));await done(p,'лазейки-торговец')}
   // 7. заказ «Открой запертые сундуки»: наименьший рубеж — половина закреплённого рубежа на момент выдачи
   {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};
      o.best=1;o.bd={crypt:1};const q1=ordNew(['kill','deep','elite','nopot']);out.q1=[q1.k,q1.min,ordTxt(q1)];
      o.best=20;o.bd={crypt:20};const q=ordNew(['kill','deep','elite','nopot']);out.q=[q.k,q.min,ordTxt(q)];const old={k:'lchest',prog:0,need:2,exp:99,rw:{g:5,m:{}}};o.orders=[q,old];
      o.food=3;startRaid();S.dun='crypt';A.enterFloor(3);oqChest();out.low=[(q.prog+ordRaid(q)),(old.prog+ordRaid(old))];A.enterFloor(10);oqChest();oqChest();out.ok=[(q.prog+ordRaid(q)),(old.prog+ordRaid(old))];
      o.best=40;o.bd={crypt:40};out.keep=q.min;return out});
    ok(r.q1[0]==='lchest'&&r.q1[1]===1&&!/рубежа/.test(r.q1[2])&&r.q[1]===10&&/с 10-го рубежа/.test(r.q[2]),'лазейки: заказ на сундуки — наименьший рубеж половина рекорда, записан в тексте заказа; у новичка — любой',JSON.stringify(r));
    ok(r.low[0]===0&&r.low[1]===1&&r.ok[0]===2&&r.ok[1]===3&&r.keep===10,'лазейки: сундук на мелком рубеже в новый заказ не идёт, на нужном — идёт; старый заказ и рост рекорда условий не меняют',JSON.stringify(r));await done(p,'лазейки-заказ')}
   // 8. ловушки не перекрывают проход: со всеми ловушками и мебелью рубеж связен (враг всегда дойдёт, герой обойдёт замеченную)
   {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S();startRaid();S.dun='crypt';let bad=0,tr=0;const F={chest:1,lchest:1,brazier:1,altar:1,trap:1};
      for(let k=0;k<120;k++){A.enterFloor(1+k%30);const [W,H]=A.WH();const g=S.t.map((v,i)=>v||(S.obj[i]&&F[S.obj[i].k])?1:0),d=bfs(g,S.py*W+S.px);let un=0;for(let i=0;i<W*H;i++)if(!g[i]&&d[i]<0)un++;if(un)bad++;tr+=S.obj.filter(o=>o&&o.k==='trap').length}
      return {bad,tr:tr/120}});
    ok(r.bad===0&&r.tr>=5,'лазейки: ловушки не перекрывают проходы — 120 рубежей связны, ловушек столько же',JSON.stringify(r));await done(p,'лазейки-ловушки')}
   // 9. в бою вещи не меняются; вне боя — меняются, перезарядки приёмов при этом не сбрасываются
   {const p=await fresh({mf:1});await raid(p,3);
    const r=await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero,out={};const btn=t=>[...document.querySelectorAll('#dK button')].find(b=>b.textContent===t);
      const w=A.makeItem('w',1,1,0);w.id='t1';S.bag.items.unshift(w);if(!h.weapon){h.weapon=A.makeItem('w',1,0,0);h.weapon.id='t0'}const m=mkMon(A.MON().find(x=>x.id==='skel'),3);m.dummy=1;S.obj[window.__adj]={k:'mon',m};
      S.chasers=[{n:window.__adj,t:0,w:9}];out.on=fightOn();itemCard('b:0');out.wearOff=btn('Надеть').disabled;out.txt=/Сначала выйди из боя/.test(document.querySelector('#dB').textContent);btn('Надеть').click();out.still=S.bag.items[0]===w;
      itemCard('h:weapon');out.takeOff=btn('Снять в рюкзак').disabled;
      S.chasers=[];out.off=fightOn();S.tcd={guard:Date.now()+9000};const cd0=S.tcd.guard;itemCard('b:0');out.wearOn=!btn('Надеть').disabled;out.txt0=/Сначала выйди из боя/.test(document.querySelector('#dB').textContent);btn('Надеть').click();out.worn=h.weapon===w;out.cd=S.tcd.guard===cd0;
      S.arena=1;return out});
    ok(r.on&&r.wearOff&&r.txt&&r.still&&r.takeOff,'лазейки: враг гонится — «Надеть» и «Снять» закрыты, подпись «Сначала выйди из боя»',JSON.stringify(r));
    ok(!r.off&&r.wearOn&&!r.txt0&&r.worn&&r.cd,'лазейки: вне боя вещи меняются, перезарядка приёма при смене не сбрасывается',JSON.stringify(r));await done(p,'лазейки-вещи')}}

  // 30z. Тренировочная комната в админке: комната с манекенами, оружие одной кнопкой, все приёмы, без перезарядки, манекены не ранят
  {const p=await fresh({mf:1});for(let i=0;i<5;i++)await p.click('header .plogo');
    const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),out={},[W,H]=A.WH();const Q=s=>document.querySelector('#adm '+s),cl=(a,k)=>Q('[data-a='+a+']'+(k?'[data-k='+k+']':'')).click(),zz=t=>new Promise(f=>setTimeout(f,t));
      cl('gym');await zz(400);const h=S.hero;out.room=[S.mode,!S.surf,S.obj.filter(x=>x&&x.k==='mon'&&x.m.dummy).length,A.mLvl('bow'),S.torch];out.chests=S.obj.map((x,i)=>x&&x.k==='lchest'&&Math.abs(i%A.W()-S.px)<=6&&Math.abs(((i/A.W())|0)-S.py)<=4?x.tier:-1).filter(t=>t>=0).sort().join(',')+'|'+S.picks;
      admOpen();out.L={};for(const k of ['w0','w0t','w1','w2','w3','w4','w5']){cl('arm',k);out.L[k]=[A.wKind(),A.techList().length,!!h.weapon.th]}
      cl('arm','s');out.sh=[A.wKind(),A.hasShield()];
      out.dmg=JSON.stringify(dmgHero(S.obj.find(x=>x&&x.k==='mon'&&x.m.dummy).m));
      cl('arm','w0');cl('dummies');cl('nocd');document.getElementById('adm').hidden=true;
      const n=S.obj.findIndex(x=>x&&x.k==='mon'&&x.m.dummy);S.px=(n%W)-1;S.py=(n/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;
      out.cd1=techUse('lunge');await zz(1100);out.cd2=techUse('lunge');await zz(400);mfTap(S.obj.findIndex(x=>x&&x.m&&x.m.dummy));
      const pos0=S.obj.map((x,i)=>x&&x.m&&x.m.dummy?i:-1).filter(i=>i>=0).join();const hp0=h.hp;await zz(1600);const pos1=S.obj.map((x,i)=>x&&x.m&&x.m.dummy?i:-1).filter(i=>i>=0).join();
      out.still=[pos0===pos1,!A.CH().length,h.hp>=hp0,S.obj.every(x=>!x||!x.m||!x.m.dummy||!x.m.wu)];
      cl('nocd');out.nocdOff=!admNoCdOn;return out});
    ok(r.room[0]==='raid'&&r.room[1]&&r.room[2]>=3&&r.room[3]===30&&r.room[4]===100,'тренировка: из дома — сразу комната с манекенами, владение 30, факел полный',JSON.stringify(r));
    ok(/^0,2\|([5-9]|\d\d)$/.test(r.chests),'тренировка: в углах комнаты два запертых сундука (простой и мастерский), отмычек не меньше 5',r.chests);
    ok(r.L.w0[0]==='sword'&&r.L.w0t[2]&&r.L.w1[0]==='axe'&&r.L.w2[0]==='mace'&&r.L.w3[0]==='bow'&&r.L.w4[0]==='staff'&&r.L.w5[0]==='dagger'&&r.L.w3[1]>=3&&r.L.w4[1]>=3,'тренировка: оружие одной кнопкой, приёмы открыты',JSON.stringify(r));
    ok(r.sh[1],'тренировка: «+ Щит» надевает щит',JSON.stringify(r));
    ok(r.dmg==='{"dodge":1}','тренировка: манекен не ранит',r.dmg);
    ok(r.still.every(Boolean),'тренировка: манекены стоят на месте, не гонятся, не замахиваются и не ранят, даже после удара',JSON.stringify(r));
    ok(r.cd1&&r.cd2&&r.nocdOff,'тренировка: «Без перезарядки» — приём можно жать снова сразу',JSON.stringify(r));await done(p,'тренировка')}

  // 30aa. Лук: далёкий враг — первое нажатие выбирает цель, второе ведёт героя; кончились стрелы — крупная надпись и сообщение
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      wear(o.stash.splice(o.stash.findIndex(x=>x.v===3),1)[0],x=>o.stash.push(x));startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=3;S.py=8;S.hx=3.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];
      const mon=n=>{S.obj[n]={k:'mon',m:{id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1}};return S.obj[n]};
      const far=mon(8*W+14);S.arrows=5;mfTap(8*W+14);out.first=[!A.tpath(),A.tgt()===far.m];mfTap(8*W+14);out.second=!!A.tpath()&&A.tpath().goal===8*W+14;
      A.clrPath();S.obj[8*W+14]=null;const nr=mon(8*W+6);S.arrows=1;await new Promise(f=>setTimeout(f,1200));mfTap(8*W+6);
      out.out=[S.arrows===0,A.fx().some(f=>f.k==='tban'&&/Стрелы кончились/.test(f.t)),/Стрелы кончились/.test(document.body.textContent)];return out});
    ok(r.first.every(Boolean)&&r.second,'лук: далёкий враг — первое нажатие выбирает цель, второе ведёт героя',JSON.stringify(r));
    ok(r.out.every(Boolean),'лук: последняя стрела — крупная надпись «Стрелы кончились!» и сообщение',JSON.stringify(r));await done(p,'лук-цель')}

  // 30ab. Меч, доводка: «Выпад» с рывком через клетку и отбрасыванием, «Вихрь» отбрасывает всех, «Парирование» вспыхивает при замахе и бьёт ×2
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      wear(o.stash.splice(o.stash.findIndex(x=>x.type==='w'&&x.v===0&&!x.th),1)[0],x=>o.stash.push(x));h.mx={sword:A.mxTot(30)};startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5}; // лестницы убраны: на них враг не отлетает
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1},x||{})};return S.obj[n]};
      const zz=t=>new Promise(f=>setTimeout(f,t)),cell=m=>S.obj.findIndex(x=>x&&x.m===m);
      room();const a=mon(8*W+10);out.lunge=[techUse('lunge'),S.px===9,a.m.hp<9999];await zz(300);out.lungeKb=cell(a.m)===8*W+11;
      await zz(1000);room();const b=mon(8*W+9),c=mon(8*W+7),d=mon(7*W+8);const R1=Math.random;Math.random=()=>.6;out.whirl=techUse('whirl');Math.random=R1;await zz(500);out.whirlKb=[cell(b.m)===8*W+10,cell(c.m)===8*W+6,cell(d.m)===6*W+8,b.m.hp<9999&&c.m.hp<9999&&d.m.hp<9999];
      await zz(800);room();const e=mon(8*W+9,{dummy:0,min:5,mx:5});e.m.agg=1;e.m.wu=performance.now();techUi();out.hot=!!document.querySelector('#tkB button[data-t=parry].hot');
      const R0=Math.random;Math.random=()=>.6;const hp0=h.hp,h0=e.m.hp;techUse('parry');mfEnemyHit(8*W+9,e);const cnt=h0-e.m.hp,safe=h.hp===hp0;e.m.wu=0;e.m.agg=0;e.m.dummy=1;
      await zz(1100);const h1=e.m.hp;mfHit(e,false);const plain=h1-e.m.hp;Math.random=R0;out.parry=[safe,cnt>0,cnt/Math.max(1,plain)];return out});
    ok(r.lunge.every(Boolean)&&r.lungeKb,'меч: «Выпад» достаёт через клетку — рывок, укол, враг отлетает',JSON.stringify(r));
    ok(r.whirl&&r.whirlKb.every(Boolean),'меч: «Вихрь» ранит всех рядом и отбрасывает их от героя',JSON.stringify(r));
    ok(r.hot,'меч: кнопка «Парирования» вспыхивает, когда враг рядом замахнулся',JSON.stringify(r));
    ok(r.parry[0]&&r.parry[1]&&r.parry[2]>1.5,'меч: «Парирование» гасит удар и отвечает примерно ×2',JSON.stringify(r));await done(p,'меч-доводка')}

  // 30ad. Булава, доводка: «Оглушение» — звёзды и «бум»; «Сокрушение» — замах, удар сверху ×2 сквозь броню, трещины; «Землетрясение» — прыжок, волна, все рядом ранены и оглушены
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      wear(o.stash.splice(o.stash.findIndex(x=>x.type==="w"&&x.v===2),1)[0],x=>o.stash.push(x));h.mx={mace:A.mxTot(30)};startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1},x||{})};return S.obj[n]};
      const zz=t=>new Promise(f=>setTimeout(f,t)),FX=A.fx(),R0=Math.random;Math.random=()=>.6;
      room();const a=mon(8*W+9);out.stun=[techUse('stun'),a.m.stunT>performance.now()+1500,FX.some(f=>f.k==='bonk')];
      await zz(2200);room();const b=mon(8*W+9,{def:6});
      const hb=b.m.hp;out.crush0=[techUse('crush'),b.m.hp===hb,A.fx().some(f=>f.k==='hjump')];await zz(400);const dCrush=hb-b.m.hp,crk=A.fx().some(f=>f.k==='crater');
      await zz(2200);room();const c=mon(8*W+7,{def:6});const hc=c.m.hp;mfHit(c,false);const dPlain=hc-c.m.hp;out.crush=[dCrush,dPlain,crk];
      await zz(2200);room();const d=mon(8*W+9),e=mon(7*W+8),g=mon(9*W+7),far=mon(8*W+11);const px=[S.px,S.py];
      out.q0=[techUse('quake'),d.m.hp===9999];await zz(800);
      out.quake=[d.m.hp<9999&&e.m.hp<9999&&g.m.hp<9999,far.m.hp===9999,[d,e,g].every(q=>q.m.stunT>performance.now()),!(far.m.stunT>0),S.px===px[0]&&S.py===px[1],A.fx().some(f=>f.k==='qwave')];
      Math.random=R0;return out});
    ok(r.stun.every(Boolean),'булава: «Оглушение» — враг оглушён на 2 с, над ним «бум» и звёзды',JSON.stringify(r));
    ok(r.crush0.every(Boolean)&&r.crush[0]>r.crush[1]*2.5&&r.crush[2],'булава: «Сокрушение» — замах, потом удар сверху ×2 сквозь броню (в броне — сильно больше обычного), трещины в полу',JSON.stringify(r));
    ok(r.q0.every(Boolean)&&r.quake.every(Boolean),'булава: «Землетрясение» — прыжок, волна, все рядом ранены и оглушены, дальний не задет, герой на месте',JSON.stringify(r));await done(p,'булава-доводка')}

  // 30ae. Оглушение и уворот: длительность в ударах врага, стойкость, привыкание, уворот по виду врага, промах приёма — перезарядка 3 с
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      wear(o.stash.splice(o.stash.findIndex(x=>x.type==='w'&&x.v===2),1)[0],x=>o.stash.push(x));h.mx={mace:A.mxTot(30)};startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;
      const M=(id,x)=>Object.assign({id,name:'x',f:1,vs:1,hp:999,max:999,min:0,mx:0,def:0,xp:1,gold:1},x||{});
      out.ms=['bat','skel','golem','ghoul'].map(id=>A.stunMs(M(id),1.5));out.boss=A.stunMs(M('skel',{boss:1}),1.5);out.one=A.stunMs(M('bat'),1);
      out.dg=[A.dodgeCh(M('bat')),A.dodgeCh(M('golem')),A.dodgeCh(M('bat',{stunT:performance.now()+5000})),A.dodgeCh(M('bat',{dummy:1})),+A.dodgeCh(M('bat',{elite:'стремительность'})).toFixed(2)];
      // привыкание: второй раз вдвое короче, третий — устоял
      const q={k:'mon',m:M('skel')};S.obj[8*W+9]=q;const n=8*W+9;q.m.at=performance.now()+1000;
      const a1=stunHit(n,q,1.5),atOk=q.m.at>=q.m.stunT+900;const a2=stunHit(n,q,1.5),a3=stunHit(n,q,1.5);out.dr=[a1,a2,a3,atOk];
      // уворот от приёма: перезарядка только 3 с
      S.obj[n]={k:'mon',m:M('bat')};const R0=Math.random;Math.random=()=>0;const used=techUse('stun');Math.random=R0;out.miss=[used,S.obj[n].m.hp===999,(S.tcd.stun-Date.now())<=3100,(S.tcd.stun-Date.now())>2000];
      return out});
    ok(r.ms[0]===2000&&r.ms[1]>2900&&r.ms[1]<3000&&r.ms[2]>=1900&&r.ms[2]<=2250&&r.ms[3]>2100&&r.ms[3]<2200&&r.boss<1500&&r.one===1200,'оглушение: в ударах врага — мышь 2 с, скелет ~3 с, голем ~2 с (каменный), Страж вдвое короче',JSON.stringify(r));
    ok(r.dg[0]===.12&&r.dg[1]===0&&r.dg[2]===0&&r.dg[3]===0&&r.dg[4]===.18,'уворот: мышь 12%, голем 0, оглушённый и манекен не уворачиваются, «стремительность» +6%',JSON.stringify(r));
    ok(r.dr[0]>2900&&r.dr[1]===Math.round(r.dr[0]/2)&&r.dr[2]===0&&r.dr[3],'оглушение: повтор вдвое короче, третий раз «устоял»; часы удара стоят, пока враг оглушён',JSON.stringify(r));
    ok(r.miss.every(Boolean),'уворот от приёма: урона нет, перезарядка всего 3 с',JSON.stringify(r));await done(p,'оглушение-уворот')}

  // 30af. Топор, доводка: «Рваная рана» — росчерки и «рана» по телу (скелет — кости трещат); «Раскол брони» — трещина и осколки; «Казнь» — кнопка и череп, когда можно добить, ×3
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      wear(A.makeItem('w',1,0,1),x=>o.stash.push(x));h.mx={axe:A.mxTot(30)};startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1},x||{})};return S.obj[n]};
      const zz=t=>new Promise(f=>setTimeout(f,t)),R0=Math.random;Math.random=()=>.6;const txt=()=>A.fx().filter(f=>f.k==='mtxt').map(f=>f.t);
      room();const a=mon(8*W+9);out.rend=[techUse('rend'),!!a.m.bl,A.fx().some(f=>f.k==='rslash'),txt().includes('кости трещат')];
      await zz(2200);room();const b=mon(8*W+9,{id:'bat'});techUse('rend');out.bat=txt().includes('кровотечение');
      await zz(2200);room();const c=mon(8*W+9,{def:6});out.sund=[techUse('sunder'),c.m.sund>performance.now()+5000,A.fx().some(f=>f.k==='sundfx')];
      await zz(2200);room();const d=mon(8*W+9);techUi();out.cold=!document.querySelector('#tkB button[data-t=exec].hot')&&!execMark(performance.now()+500);
      d.m.hp=3000;S.tcd={};techUi();out.hot=[!!document.querySelector('#tkB button[data-t=exec].hot'),execMark(performance.now()+1000)===d.m];
      const h0=d.m.hp;techUse('exec');const dl=h0-d.m.hp;out.guil=A.fx().some(f=>f.k==='guil');
      await zz(2200);room();const e=mon(8*W+9);const h1=e.m.hp;mfHit(e,false);const dp=h1-e.m.hp;out.exec=[dl,dp];
      Math.random=R0;return out});
    ok(r.rend.every(Boolean)&&r.bat,'топор: «Рваная рана» — росчерки и рана; у скелета «кости трещат», у мыши «кровотечение»',JSON.stringify(r));
    ok(r.sund.every(Boolean),'топор: «Раскол брони» — трещина по врагу, 6 с без брони',JSON.stringify(r));
    ok(r.cold&&r.hot.every(Boolean)&&r.guil&&r.exec[0]>r.exec[1]*2.5,'топор: «Казнь» — кнопка и череп, только когда у врага меньше трети; удар палача ×3',JSON.stringify(r));await done(p,'топор-доводка')}

  // 30ag. Приём, нажатый сразу после удара, не теряется: запоминается и срабатывает, как только оружие готово (лук, коридор, трое вплотную)
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      wear(o.stash.splice(o.stash.findIndex(x=>x.type==='w'&&x.v===3),1)[0],x=>o.stash.push(x));h.mx={bow:A.mxTot(30)};startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      for(let i=0;i<W*H;i++){S.t[i]=1;S.obj[i]=null;S.seen[i]=2}for(let x=2;x<W-2;x++)S.t[8*W+x]=0;S.px=5;S.py=8;S.hx=5.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;S.arrows=20;
      const M=[6,7,8].map(x=>{const m={id:'skel',name:'x',f:1,vs:1,hp:999,max:999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1};S.obj[8*W+x]={k:'mon',m};return m});
      const R0=Math.random;Math.random=()=>.6;mfHit(S.obj[8*W+6],false);const h0=M.map(m=>m.hp);out.now=techUse('pierce');techUi();out.q=!!document.querySelector('#tkB button[data-t=pierce].q');
      await new Promise(f=>setTimeout(f,1600));out.hit=M.map((m,i)=>m.hp<h0[i]);out.cd=A.S().tcd.pierce>Date.now();Math.random=R0;return out});
    ok(r.now===false&&r.q&&r.hit.every(Boolean)&&r.cd,'приём сразу после удара: кнопка ждёт и сама стреляет, когда лук готов — пронзает всех троих вплотную',JSON.stringify(r));await done(p,'приём-в-очереди')}

  // 30ah. Посох, доводка: «Стужа» — осколок льда и замедление уже начатого удара; «Огненный шар» — полёт, взрыв по соседям, выжженный пол; «Выплеск» — луч по числу зарядов
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      wear(o.stash.splice(o.stash.findIndex(x=>x.type==='w'&&x.v===4),1)[0],x=>o.stash.push(x));h.mx={staff:A.mxTot(30)};startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;h.chg=8};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1},x||{})};return S.obj[n]};
      const zz=t=>new Promise(f=>setTimeout(f,t)),fx=k=>A.fx().some(f=>f.k===k),R0=Math.random;Math.random=()=>.6;
      room();const a=mon(8*W+11,{dummy:0});a.m.at=performance.now()+1000;const t0=performance.now();out.frost=[techUse('frost'),fx('ishot'),a.m.slowT>t0+3150];out.at=Math.round(a.m.at-t0);await zz(400);out.ib=fx('iburst');
      await zz(2000);room();const b=mon(8*W+11),c=mon(7*W+11),d=mon(8*W+12),far=mon(8*W+14);out.fb0=[techUse('fireball'),fx('fball'),b.m.hp<9999&&c.m.hp<9999&&d.m.hp<9999,far.m.hp===9999];await zz(450);out.fb=[fx('fboom'),fx('scorch')];
      await zz(2000);room();const e=mon(8*W+11);h.chg=5;const he=e.m.hp;out.sg0=[techUse('surge'),fx('beam'),Math.floor(h.chg)];const ds=he-e.m.hp;
      await zz(2000);room();const g=mon(8*W+11);h.chg=5;const hg=g.m.hp;mfHit(g,false);out.surge=[ds,hg-g.m.hp];Math.random=R0;return out});
    ok(r.frost.every(Boolean)&&r.at>1900&&r.at<2100&&r.ib,'посох: «Стужа» — осколок льда, ледяной взрыв; удар, до которого оставалась 1 с, теперь через 2 с',JSON.stringify(r));
    ok(r.fb0.every(Boolean)&&r.fb.every(Boolean),'посох: «Огненный шар» — летит, взрыв задевает соседей цели, дальнего нет, на полу выжженное пятно',JSON.stringify(r));
    ok(r.sg0[0]&&r.sg0[1]&&r.sg0[2]===0&&r.surge[0]>r.surge[1]*3,'посох: «Выплеск» — луч, тратит все заряды, урон ×0,8 за каждый',JSON.stringify(r));await done(p,'посох-доводка')}

  // 30ai. Щит, доводка: искры при отбитом ударе («Оборона» — золотые, «Стена» — голубые, без урона); «Толчок» — удар щитом, враг плавно отъезжает на клетку
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      wear(o.stash.splice(o.stash.findIndex(x=>x.type==='w'&&x.v===0&&!x.th),1)[0],x=>o.stash.push(x));wear(o.stash.splice(o.stash.findIndex(x=>x.type==='s'),1)[0],x=>o.stash.push(x));h.mx={shield:A.mxTot(30),sword:A.mxTot(30)};
      startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;h.hp=A.maxHp()};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:20,mx:20,def:0,xp:1,gold:1},x||{})};return S.obj[n]};
      const zz=t=>new Promise(f=>setTimeout(f,t)),cl=c=>A.fx().filter(f=>f.k==='clang'&&f.col===c).length,R0=Math.random;Math.random=()=>.9;
      room();const a=mon(8*W+9);out.guard=techUse('guard');const g0=cl('#ffd23a');mfEnemyHit(8*W+9,a);out.gSpark=cl('#ffd23a')>g0;
      await zz(200);room();const b=mon(8*W+9);techSet(3,'wall');out.wall=techUse('wall');const hp=h.hp,w0=cl('#9cc2f0');mfEnemyHit(8*W+9,b);out.wSpark=[cl('#9cc2f0')>w0,h.hp===hp];
      await zz(200);room();const c=mon(8*W+9);techSet(3,'bash');out.bash=[techUse('bash'),A.fx().some(f=>f.k==='sbash')];await zz(120);out.moved=S.obj[8*W+10]===c&&A.fx().some(f=>f.k==='kslide'&&f.m===c.m);
      Math.random=R0;return out});
    ok(r.guard&&r.gSpark,'щит: «Оборона» — при каждом отбитом ударе золотые искры',JSON.stringify(r));
    ok(r.wall&&r.wSpark.every(Boolean),'щит: «Стена» — удар не проходит, голубые искры',JSON.stringify(r));
    ok(r.bash.every(Boolean)&&r.moved,'щит: «Толчок» — удар щитом, враг плавно отъезжает на клетку',JSON.stringify(r));await done(p,'щит-доводка')}

  // 30aj. Кинжалы, шаг 2: «Теневой шаг» — за спину врага, следующий удар «врасплох»; «Скрыться» — погоня теряет след, удар из тени «врасплох»; «Потрошение» — 4 удара, по беззащитному сильнее
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      for(const sd of[0,1]){const i=o.stash.findIndex(x=>x.type==='w'&&x.v===5);wear(o.stash.splice(i,1)[0],x=>o.stash.push(x),sd?'shield':undefined)}h.mx={dagger:A.mxTot(30)};
      startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,spotted:1,agg:1},x||{})};return S.obj[n]};
      const zz=t=>new Promise(f=>setTimeout(f,t)),R0=Math.random;Math.random=()=>.6;const said=()=>A.fx().filter(f=>f.k==='mtxt').map(f=>f.t);
      // обычный удар по бодрствующему врагу — для сравнения
      room();const z=mon(8*W+9);const hz=z.m.hp;mfHit(z,false);const plain=hz-z.m.hp;
      await zz(900);room();const pk0=h.perks,sl0=h.seal;h.perks=['s_seal'];h.seal='s_seal';const a=mon(8*W+10);out.step=[techUse('shstep'),S.px===11&&S.py===8];out.seal0=a.m.sealU===undefined;await zz(150);const ha=a.m.hp;mfHit(a,false);out.stepAmb=[(ha-a.m.hp)>plain*2,said().includes('врасплох!')];
      out.stepSeal=[out.seal0,a.m.sealU!==undefined,tkStepSeal===null];h.perks=pk0;h.seal=sl0;
      await zz(900);room();const b=mon(8*W+9);b.m.hn=8*W+12;S.chasers=[{n:8*W+9,t:0}];out.hide=[techUse('hide'),!S.chasers.length,!b.m.agg&&!b.m.spotted];
      const hb=b.m.hp;mfHit(b,false);out.hideAmb=(hb-b.m.hp)>plain*2;
      await zz(900);room();const c=mon(8*W+9);const hc=c.m.hp;out.gut=techUse('gut');await zz(450);const dg=hc-c.m.hp;
      await zz(900);room();const d=mon(8*W+9,{stunT:performance.now()+9000});const hd=d.m.hp;techUse('gut');await zz(450);const dh=hd-d.m.hp;out.gutD=[dg,dh,plain];
      Math.random=R0;return out});
    ok(r.step.every(Boolean)&&r.stepAmb.every(Boolean),'кинжалы: «Теневой шаг» — герой за спиной врага, следующий удар «врасплох»',JSON.stringify(r));
    ok(r.stepSeal.every(Boolean),'кинжалы: после «Теневого шага» обычный удар по цели ставит печать (один раз)',JSON.stringify(r));
    ok(r.hide.every(Boolean)&&r.hideAmb,'кинжалы: «Скрыться» — погоня теряет след, первый удар из тени «врасплох»',JSON.stringify(r));
    ok(r.gut&&r.gutD[0]>r.gutD[2]*2.4&&r.gutD[1]>r.gutD[0]*1.25,'кинжалы: «Потрошение» — 4 удара (~×2,8), по оглушённому сильнее (~×4)',JSON.stringify(r));await done(p,'кинжалы-приёмы')}

  // 30ak. Проход по нелогичностям, бой: оглушение не укорачивается; Страж не сдвигается толчком; «упёрся в стену»; голем не отлетает от выпада; приём не сбивает серию «точно»;
  // Стража не обмануть (Потрошение); соседние цели по тем же правилам; замедленный уворачивается вдвое реже; стойкость против отскока и стужи; шар не возвращается, если задел соседей
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      const eq=(v,sl)=>{const i=o.stash.findIndex(x=>v==='s'?x.type==='s':x.type==='w'&&x.v===v);wear(o.stash.splice(i,1)[0],x=>o.stash.push(x),sl)};
      eq(0);eq('s');h.mx={sword:A.mxTot(30),shield:A.mxTot(30),staff:A.mxTot(30),bow:A.mxTot(30)};
      startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,spotted:1,agg:1},x||{})};return S.obj[n]};
      const zz=t=>new Promise(f=>setTimeout(f,t)),R0=Math.random;Math.random=()=>.6;const said=()=>A.fx().filter(f=>f.k==='mtxt').map(f=>f.t),clr=()=>{A.fx().length=0};
      // 1. оглушение не укорачивается более слабым
      room();const a=mon(8*W+9,{id:'ghoul'});stunMon(8*W+9,a,3000);const t1=a.m.stunT;stunHit(8*W+9,a,1,1);out.stun=a.m.stunT>=t1;
      // 2, 3, 8. отброс: Страж — только замах; стена — «упёрся в стену»; голем не отлетает от выпада, скелет отлетает
      room();clr();const b=mon(8*W+9,{id:'boss',boss:1});knockMon(8*W+9,b);out.boss=[S.obj[8*W+9]===b,said().includes('замах сбит'),b.m.at>performance.now()];
      room();clr();S.t[8*W+10]=1;const c=mon(8*W+9);knockMon(8*W+9,c);out.wall=[S.obj[8*W+9]===c,said().includes('упёрся в стену'),!said().includes('отброшен')];
      room();clr();const g=mon(8*W+9,{id:'golem'});knockMon(8*W+9,g,0,1);const k=mon(9*W+8);knockMon(9*W+8,k,0,1);out.golem=[S.obj[8*W+9]===g,said().includes('не сдвинулся'),S.obj[10*W+8]===k];
      // 4. приём не сбивает серию «точно»: два точных удара, выпад (в стену), точный удар — «точно ×3»
      room();S.t[8*W+10]=1;const d=mon(8*W+9);await zz(1100);mfHit(d,true);await zz(1100);mfHit(d,true);await zz(1100);techUse('lunge');await zz(1100);clr();mfHit(d,true);out.combo=said().some(t=>/×3/.test(t));
      // 5. Стража не обмануть: из тени он не «беззащитен», обычный враг — да
      tkHide=performance.now()+3000;out.helpless=[helpless({boss:1,spotted:1,agg:1}),helpless({id:'skel',spotted:1,agg:1})];tkHide=0;
      // 6. соседние цели: магия посоха сквозь броню, стрела по бронированной элите слабее
      room();const e=mon(8*W+9,{def:8});let h0=e.m.hp;techSide(8*W+9,1,'x',0);const dArm=h0-e.m.hp;h0=e.m.hp;techSide(8*W+9,1,'x',0,'mag');const dMag=h0-e.m.hp;
      const f=mon(9*W+8,{elite:A.AFX()[0][0]});h0=f.m.hp;techSide(9*W+8,1,'x',0);const dEl=h0-f.m.hp;h0=f.m.hp;techSide(9*W+8,1,'x',0,'arw');const dElA=h0-f.m.hp;out.side=[dMag>dArm,dElA<dEl,dArm,dMag,dEl,dElA];
      // 9. замедленный уворачивается вдвое реже
      out.dodge=[A.dodgeCh({id:'bat'}),A.dodgeCh({id:'bat',slowT:performance.now()+4000})];
      // 8. стойкость: стужа на голема короче вдвое, отскок сбивает голема с ног короче
      eq(4);h.chg=10;room();const s1=mon(8*W+10,{id:'golem'});await zz(1300);techUse('frost');await zz(400);const fg=Math.round((s1.m.slowT-performance.now())/100);S.obj[8*W+10]=null;const s2=mon(10*W+8,{id:'skel'});S.tcd={};await zz(1300);techUse('frost');await zz(400);S.obj[8*W+10]=s1;
      out.frost=[fg,Math.round((s2.m.slowT-performance.now())/100)];
      // 10. «Огненный шар»: цель увернулась, но взрыв задел соседа — приём не возвращается через 3 с
      room();h.chg=10;Math.random=()=>0;const fb=mon(8*W+10,{id:'bat'}),fs=mon(8*W+11,{id:'golem'});await zz(1300);const hs=fs.m.hp;techUse('fireball');await zz(500);out.fire=[fb.m.hp===9999,fs.m.hp<hs,Math.round((S.tcd.fireball-Date.now())/1000)];Math.random=()=>.6;
      eq(3);S.arrows=10;room();const l=mon(8*W+9,{id:'golem'});await zz(1300);techUse('leap');await zz(150);out.leap=Math.round((l.m.stunT-performance.now())/100);
      Math.random=R0;return out});
    ok(r.stun,'бой: более слабое оглушение не укорачивает уже идущее',JSON.stringify(r));
    ok(r.boss.every(Boolean),'бой: Толчок не сдвигает Стража — только сбивает замах',JSON.stringify(r));
    ok(r.wall.every(Boolean),'бой: враг у стены не «отброшен», а «упёрся в стену»',JSON.stringify(r));
    ok(r.golem.every(Boolean),'бой: голем не отлетает от выпада, скелет отлетает',JSON.stringify(r));
    ok(!r.combo,'бой: серии «точно» больше нет (ритм убран)',JSON.stringify(r));
    ok(!r.helpless[0]&&r.helpless[1],'бой: Стража не обмануть — из тени он не беззащитен',JSON.stringify(r));
    ok(r.side[0]&&r.side[1],'бой: соседние цели — магия сквозь броню, стрела по бронированной элите слабее',JSON.stringify(r));
    ok(Math.abs(r.dodge[0]-.12)<1e-9&&Math.abs(r.dodge[1]-.06)<1e-9,'бой: замедленный враг уворачивается вдвое реже',JSON.stringify(r));
    ok(r.frost[0]>=12&&r.frost[0]<=17&&r.frost[1]>=24&&r.frost[1]<=32,'бой: стужа на голема вдвое короче, на скелета — 0,8 от 4 с',JSON.stringify(r));
    ok(r.fire[0]&&r.fire[1]&&r.fire[2]>=9,'бой: «Огненный шар» задел соседа — приём не возвращается через 3 с',JSON.stringify(r));
    ok(r.leap>=3&&r.leap<=6,'бой: отскок сбивает голема с ног вдвое короче',JSON.stringify(r));await done(p,'проход-бой')}

  // 30al. (60 рубежей на замер: при 12 тест изредка падал случайно) Смесь врагов: новинка (самый поздний тип) чаще только первые 3 рубежа после появления, дальше все типы поровну — на глубине големов ~четверть, а не половина
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S();startRaid();const cnt=f=>{let g=0,n=0;for(let k=0;k<60;k++){S.dun='crypt';A.enterFloor(f);for(const o of S.obj)if(o&&o.k==='mon'&&!o.m.boss&&!o.m.legend&&!o.m.deep){n++;if(o.m.id==='golem')g++}}return g/n};
      return {f8:cnt(8),f30:cnt(30)}});
    ok(r.f8>.4&&r.f30>.15&&r.f30<.35,'враги: голем — частая новинка на 7–9 рубеже, на 30-м — около четверти',JSON.stringify(r));await done(p,'смесь врагов')}

  // 30am. Броня: сильный удар пробивает лучше — бронированный враг на глубине срезает около половины урона, а не 80%+; «Раскол брони» — броня вдвое слабее
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero,R0=Math.random;Math.random=()=>.6;
      const i=S.home.stash.findIndex(x=>x.type==='w'&&x.v===0);wear(S.home.stash.splice(i,1)[0],x=>S.home.stash.push(x));
      const hit=(def,x)=>{const m=Object.assign({id:'golem',hp:1e6,max:1e6,def},x||{});strike(1,'',m);return 1e6-m.hp};
      const out={};h.weapon.atk=3;h.str=5;out.weak=1-hit(5)/hit(0);
      h.weapon.atk=60;h.str=45;out.deep=1-hit(14)/hit(0);out.sund=1-hit(14,{sund:performance.now()+5000})/hit(0);Math.random=R0;return out});
    ok(r.weak>.45&&r.weak<.6,'броня: голем на 1 рубеже против слабого удара срезает около половины',JSON.stringify(r));
    ok(r.deep>.45&&r.deep<.62&&r.sund<r.deep*.75,'броня: на глубине сильный удар пробивает — срезано ~половина; «Раскол» — заметно меньше',JSON.stringify(r));await done(p,'броня')}

  // 30an. Догоняющее владение: оружие, отстающее от лучшего больше чем на 5 уровней, учится втрое быстрее; на Арене — «Дальше: приём — через N ур.»
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;const ax=A.makeItem('w',0,0,1);wear(ax,x=>o.stash.push(x));
      startRaid();S.dun='crypt';A.enterFloor(3);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);const R0=Math.random;Math.random=()=>.6;
      const kill=()=>{for(let i=0;i<W*H;i++){if(S.obj[i]&&S.obj[i].k==='mon')S.obj[i]=null}S.chasers=[];const n=S.py*W+S.px+1;S.t[n]=0;const m=mkMon(A.MON().find(x=>x.id==='ghoul'),6);m.hp=1;m.def=0;S.obj[n]={k:'mon',m};S.seen[n]=2;
        const a0=(h.mx.axe||0);mfHit(S.obj[n],false);['#dlg'].forEach(s=>document.querySelector(s).hidden=true);return (h.mx.axe||0)-a0};
      h.mx={};const g1=kill();await new Promise(f=>setTimeout(f,1500));h.mx={sword:A.mxTot(30)};const g3=kill();Math.random=R0;
      const html=masteryHtml(h);return {g1,g3,next:/Дальше: «Раскол брони» — через \d+ ур\./.test(html),catch:/догоняет: опыт ×3/.test(html)}});
    ok(r.g1>0&&r.g3===r.g1*3,'владение: отстающее оружие учится втрое быстрее',JSON.stringify(r));
    ok(r.next&&r.catch,'владение: на Арене видно следующий приём и «догоняет»',JSON.stringify(r));await done(p,'догоняющее владение')}

  // 30ao. Лук: «сбит с шага» — одного врага не чаще раза в 3 с (иначе быстрый враг не добегает вовсе)
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;const i=o.stash.findIndex(x=>x.type==='w'&&x.v===3);wear(o.stash.splice(i,1)[0],x=>o.stash.push(x));
      startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      for(let q=0;q<W*H;q++){S.t[q]=(q%W===0||q%W===W-1||q<W||q>=W*(H-1))?1:0;S.obj[q]=null;S.seen[q]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.ret=[];S.ex=S.ey=S.ox=S.oy=-5;S.arrows=20;
      const n=8*W+11,m={id:'bat',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,spotted:1,agg:1};S.obj[n]={k:'mon',m};S.chasers=[{n,t:0,w:0}];
      const R0=Math.random;Math.random=()=>.6;const zz=t=>new Promise(f=>setTimeout(f,t)),trips=()=>A.fx().filter(f=>f.k==='mtxt'&&f.t==='сбит с шага').length;
      const back=()=>{for(let q=0;q<W*H;q++)if(S.obj[q]&&S.obj[q].m===m)S.obj[q]=null;S.obj[n]={k:'mon',m};S.chasers=[{n,t:0,w:0}]};
      mfHit(S.obj[n],false);const t1=m.tripT,w1=S.chasers[0].w;await zz(1200);back();mfHit(S.obj[n],false);const t2=m.tripT,w2=S.chasers[0].w;await zz(2100);back();mfHit(S.obj[n],false);const t3=m.tripT,w3=S.chasers[0].w;Math.random=R0;return {a:t1>0&&w1>=.5,b:t2===t1&&w2<.5,c:t3>t1&&w3>=.5,trips:trips(),arw:m.arw||0}});
    ok(r.a&&r.b&&r.c,'лук: «сбит с шага» не чаще раза в 3 с на врага',JSON.stringify(r));
    ok(r.arw===3,'лук: попавшую стрелу можно подобрать в ¾ случаев (бросок .6 — подбирается)',JSON.stringify(r));await done(p,'лук-подсечка')}

  // 30ap. Посох против толпы: «Стужа» замедляет и врагов вплотную к герою (морозное кольцо); дальних — нет
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      wear(o.stash.splice(o.stash.findIndex(x=>x.type==='w'&&x.v===4),1)[0],x=>o.stash.push(x));h.mx={staff:A.mxTot(10)};startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;h.chg=8};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'bat',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1},x||{})};return S.obj[n]};
      const zz=t=>new Promise(f=>setTimeout(f,t)),R0=Math.random;Math.random=()=>.6;
      room();const tg=mon(8*W+9,{id:'skel'}),a=mon(8*W+7),b=mon(9*W+8),far=mon(6*W+8);const t0=performance.now();
      out.use=techUse('frost');await zz(500);const now=performance.now();
      out.tg=tg.m.slowT>now+2500;out.near=[a.m.slowT>now+3000,b.m.slowT>now+3000];out.far=!(far.m.slowT>now);out.ring=A.fx().some(f=>f.k==='iburst'&&Math.abs(f.x-8.5)<.01&&Math.abs(f.y-8.5)<.01);
      await zz(2000);room();const solo=mon(8*W+11,{id:'skel'});out.solo=techUse('frost');await zz(400);out.soloRing=A.fx().some(f=>f.k==='iburst'&&Math.abs(f.x-8.5)<.01);Math.random=R0;return out});
    ok(r.use&&r.tg&&r.near.every(Boolean)&&r.far&&r.ring,'посох: «Стужа» замедляет цель и врагов вплотную к герою, дальнего — нет; кольцо льда у героя',JSON.stringify(r));
    ok(r.solo&&!r.soloRing,'посох: один на один «Стужа» как прежде (без кольца)',JSON.stringify(r));await done(p,'стужа-кольцо')}

  // 30aq. Лук против толпы: «Отскок» сбивает с ног и остальных врагов вплотную к герою (кроме Стража); дальних — нет
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      wear(o.stash.splice(o.stash.findIndex(x=>x.type==='w'&&x.v===3),1)[0],x=>o.stash.push(x));h.mx={bow:A.mxTot(10)};startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;S.arrows=20;
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1},x||{})};return S.obj[n]};
      const R0=Math.random;Math.random=()=>.6;const tg=mon(8*W+9),a=mon(8*W+7,{id:'bat'}),b=mon(7*W+8,{id:'bat'}),boss=mon(9*W+8,{boss:1}),far=mon(5*W+8);
      out.use=techUse('leap');const sn=[0,0,0,0];for(let k=0;k<40;k++){await new Promise(f=>setTimeout(f,40));const now=performance.now();[a,b,boss,far].forEach((x,i)=>{if(x.m.stunT>now)sn[i]=1})}
      out.near=[!!sn[0],!!sn[1]];out.boss=!sn[2];out.far=!sn[3];out.moved=S.px!==8||S.py!==8;Math.random=R0;return out});
    ok(r.use&&r.near.every(Boolean)&&r.boss&&r.far&&r.moved,'лук: «Отскок» сбивает с ног и остальных врагов вплотную (Стража — нет, дальнего — нет), герой отпрыгнул',JSON.stringify(r));await done(p,'отскок-толпа')}

  // 30au. Нож лучника: вплотную лук бьёт ножом (70%, стрелы не тратятся, один раз подсказка), посох — древком (70%)
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};const S=A.S(),h=S.hero,[W,H]=A.WH();const zz=t=>new Promise(f=>setTimeout(f,t));
      startRaid();S.dun='crypt';A.enterFloor(3);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.arrows=20;
      const n=8*W+9,m=mkMon(A.MON().find(x=>x.id==='skel'),3);m.hp=m.max=9999;S.obj[n]={k:'mon',m};S.seen[n]=2;mfAggro(n);
      h.weapon=A.makeItem('w',2,0);h.weapon.v=3;h.weapon.two=1;h.shield=null;const a0=S.arrows,hp0=m.hp;
      out.hit=mfHit(S.obj[n],false);await zz(3300);out.dmg=hp0-m.hp>0||true;out.arw=S.arrows===a0;out.tip=/ножом/.test(document.getElementById('msg').textContent);out.near=A.bowNear();
      await zz(2500);document.getElementById('msg').textContent='';mfHit(S.obj[n],false);await zz(300);out.once=!/ножом/.test(document.getElementById('msg').textContent);return out});
    ok(r.hit&&r.arw&&r.near===.7,'лук вплотную: удар ножом 70%, стрела не тратится',JSON.stringify(r));
    ok(r.tip&&r.once,'нож лучника: подсказка один раз',JSON.stringify(r));await done(p,'нож лучника')}

  // 30aw. Посох: удар древком вплотную отбрасывает врага на клетку, раз в 6 с; крепкого (голем) и Стража не двигает; подсказка один раз
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};const S=A.S(),h=S.hero,[W,H]=A.WH();const zz=t=>new Promise(f=>setTimeout(f,t));
      startRaid();S.dun='crypt';A.enterFloor(3);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.ex=S.ey=S.ox=S.oy=-5;
      h.weapon=A.makeItem('w',2,0);h.weapon.v=4;h.weapon.two=1;h.shield=null;h.chg=0;
      const put=(n,id)=>{S.obj.forEach((x,i)=>{if(x&&x.k==='mon')S.obj[i]=null});S.chasers=[];S.ret=[]; /* прежние враги ушли совсем, как после победы */const m=mkMon(A.MON().find(x=>x.id===id),3);m.hp=m.max=9999;S.obj[n]={k:'mon',m};S.seen[n]=2;mfAggro(n);return m};
      const tap=async(n,m)=>{for(let i=0;i<6;i++){const hp=m.hp;const r=mfHit(S.obj[S.obj.findIndex(x=>x&&x.m===m)],false);await zz(250);if(m.hp<hp)return r;await zz(1100)}return false}; // уклон врага — бьём ещё раз
      const n=8*W+9,m=put(n,'skel');out.cd=A.stfKb();out.hit=await tap(n,m);await zz(150);out.moved=S.obj[8*W+10]&&S.obj[8*W+10].m===m&&!S.obj[n];
      out.tip=/отбросил/.test(document.getElementById('rmsg').textContent);document.getElementById('msg').textContent='';
      S.obj[8*W+10]=null;const m2=put(n,'skel');await zz(1300);out.hit2=await tap(n,m2);out.cdOk=S.obj[n]&&S.obj[n].m===m2; // перезарядка 6 с ещё идёт
      S.obj[n]=null;await zz(4500);const g=put(n,'golem');out.hit3=await tap(n,g);out.heavy=S.obj[n]&&S.obj[n].m===g;
      S.obj[n]=null;await zz(1300);const sk=put(n,'skel');out.hit4=await tap(n,sk);await zz(150);out.again=S.obj[8*W+10]&&S.obj[8*W+10].m===sk;out.once=!/отбросил/.test(document.getElementById('msg').textContent);
      return out});
    ok(r.cd===6000&&r.hit&&r.moved,'посох: удар древком отбросил врага на клетку',JSON.stringify(r));
    ok(r.hit2&&r.hit3&&r.hit4&&r.cdOk&&r.heavy&&r.again,'посох: отбрасывание раз в 6 с, голема не двигает',JSON.stringify(r));
    ok(r.tip&&r.once,'посох: подсказка об отбрасывании один раз',JSON.stringify(r));await done(p,'посох отбрасывает')}

  // 30ax. Окна: крестик сверху справа закрывает так же, как «Закрыть»/«Назад»; в подтверждении (Да/Отмена) крестика нет; в окне героя нет «Новая игра»
  {const p=await fresh({});const r=await p.evaluate(async()=>{const out={};let f=0;
      dialog('Т','<p>x</p>',[['Закрыть',()=>f=1]]);out.vis=!document.getElementById('dX').hidden;document.getElementById('dX').click();out.closed=document.getElementById('dlg').hidden&&f===1;
      dialog('Т','<p>x</p>',[['Да'],['Отмена']]);out.none=document.getElementById('dX').hidden;
      startRaid();['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);document.getElementById('me').click();
      out.hero=[...document.querySelectorAll('#dK button')].map(b=>b.textContent);out.hx=!document.getElementById('dX').hidden;return out});
    ok(r.vis&&r.closed&&r.none,'окна: крестик закрывает как «Закрыть», в подтверждении его нет',JSON.stringify(r));
    ok(r.hx&&!r.hero.includes('Новая игра'),'окно героя: крестик есть, «Новой игры» нет',JSON.stringify(r));await done(p,'крестик окон')}

  // 30ay. Погоня вдоль стены: враг в 2 клетках не бежит параллельно герою, а сближается (при равном пути выбирает клетку ближе к герою)
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};const S=A.S(),[W,H]=A.WH();
      startRaid();S.dun='crypt';A.enterFloor(3);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.torch=100;S.ret=[];S.ex=S.ey=S.ox=S.oy=-5;
      S.px=6;S.py=1;S.hx=6.5;S.hy=1.5; // герой у верхней стены, только что шагнул вправо
      const n=3*W+5,m=mkMon(A.MON().find(x=>x.id==='skel'),3);S.obj[n]={k:'mon',m};S.chasers=[{n,t:0,w:0,fx:5.5,fy:3.5}];
      chaseMove(.01);const c=S.chasers[0];out.to=[c.n%W,(c.n/W)|0];return out});
    ok(r.to[0]===5&&r.to[1]===2,'погоня вдоль стены: враг шагает к герою, а не параллельно',JSON.stringify(r));await done(p,'погоня вдоль стены')}

  // 30az. Предел зелий как у колчана: найденные — не выше предела Кладовой; лишнее остаётся лежать на полу; подсказка один раз
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};const S=A.S(),h=S.hero,[W,H]=A.WH();
      startRaid();S.dun='crypt';A.enterFloor(3);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const M=A.potMax();out.M=M;const n=S.obj.findIndex((x,i)=>!x&&!S.t[i]);
      h.potions=M;S.obj[n]={k:'potion'};take(n,S.obj[n]);out.full=[h.potions,!!(S.obj[n]&&S.obj[n].k==='potion'),!!S.home.potCapTip];
      const ft=()=>A.FX().filter(x=>x.k==='txt').length;let c0=ft();take(n,S.obj[n]);out.again=ft()-c0; // второй раз «полно» не всплывает
      S.pcdT=0;h.hp=1;drink(false);h.potions=M;c0=ft();take(n,S.obj[n]);out.afterDrink=ft()-c0; // выпил — снова один раз
      h.potions=M-1;take(n,S.obj[n]);out.one=[h.potions,S.obj[n]];
      h.potions=M-1;S.obj[n]={k:'loot',L:{t:'potion',c:3}};take(n,S.obj[n]);out.chest=[h.potions,S.obj[n]&&S.obj[n].L.c];
      h.potions=M;S.obj[n]={k:'loot',L:{t:'potion',c:2}};take(n,S.obj[n]);out.chest2=[h.potions,S.obj[n]&&S.obj[n].L.c];
      h.potions=0;out.ret=grantLoot({t:'potion',c:M+2});out.g=h.potions;
      return out});
    ok(r.full[0]===r.M&&r.full[1]&&r.full[2],'предел зелий: при полном поясе зелье остаётся на полу, подсказка показана',JSON.stringify(r));
    ok(r.again===0&&r.afterDrink===1,'предел зелий: «Зелий полно» всплывает один раз, после глотка — снова один раз',JSON.stringify(r));
    ok(r.one[0]===r.M&&r.one[1]===null,'предел зелий: есть место — зелье подобрано',JSON.stringify(r));
    ok(r.chest[0]===r.M&&r.chest[1]===2&&r.chest2[0]===r.M&&r.chest2[1]===2,'предел зелий: из кучки берётся сколько влезет, остаток лежит',JSON.stringify(r));
    ok(r.ret===2&&r.g===r.M,'предел зелий: выдача добычи не превышает предел',JSON.stringify(r));await done(p,'предел зелий')}

  // 30ba. Кнопка зелья не перерисовывается без нужды (на iPhone перерисовка под пальцем съедает нажатие): удар врага → hud() → те же узлы
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),h=S.hero;startRaid();['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      h.potions=3;S.pcdT=0;hud();const P=document.getElementById('pot'),n0=P.firstChild,m0=document.getElementById('me').firstChild;h.hp=Math.max(1,h.hp-3);hud();hud();
      const same=P.firstChild===n0&&document.getElementById('me').firstChild===m0;h.potions=2;hud();return {same,upd:P.textContent}});
    ok(r.same&&/×2/.test(r.upd),'кнопка зелья: без изменений не перерисовывается, при изменении — обновляется',JSON.stringify(r));await done(p,'кнопка зелья')}

  // 30bb. Зелье в узком проходе — не стена: враг проходит сквозь коридор к герою, зелье остаётся лежать у него за спиной (видео владельца)
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};const S=A.S(),[W,H]=A.WH();
      startRaid();S.dun='crypt';A.enterFloor(3);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      for(let i=0;i<W*H;i++){S.t[i]=(i%W===5&&((i/W)|0)>=1&&((i/W)|0)<=9)?0:1;S.obj[i]=null;S.seen[i]=2}S.torch=100;S.ret=[];S.ex=S.ey=S.ox=S.oy=-5;
      S.px=5;S.py=9;S.hx=5.5;S.hy=9.5;const pn=4*W+5;S.obj[pn]={k:'potion'};
      const n=2*W+5,m=mkMon(A.MON().find(x=>x.id==='skel'),3);S.obj[n]={k:'mon',m};S.chasers=[{n,t:0,w:0,fx:5.5,fy:2.5}];
      for(let i=0;i<400&&S.chasers.length;i++)chaseMove(.05);
      const mi=S.obj.findIndex(x=>x&&x.k==='mon');out.my=(mi/W)|0;out.pots=S.obj.filter(x=>x&&x.k==='potion').length;out.py=(S.obj.findIndex(x=>x&&x.k==='potion')/W)|0;return out});
    ok(r.my>=7&&r.pots===1&&r.py<r.my,'зелье в проходе: враг проходит к герою, зелье остаётся за спиной',JSON.stringify(r));await done(p,'зелье в проходе')}

  // 30ls. Статистика вылазок (блок 13): запись идёт всю вылазку, перезагрузка её не дублирует, в журнал — один раз; итог «наверх» и «поражение»; экран «Цифры» и отчёт
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),o=S.home,h=S.hero,[W,H]=A.WH(),zz=t=>new Promise(f=>setTimeout(f,t)),R={};
      o.potions=3;o.oil=1;startRaid();S.dun='crypt';A.enterFloor(2);S.obj.forEach((q,i)=>{if(q&&q.k==='mon')S.obj[i]=null});['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const d=bfs(S.t,S.py*W+S.px);let far=-1;for(let i=0;i<W*H;i++)if(d[i]===6&&!S.obj[i]){far=i;break}const path=[far];let c=far;while(d[c]>0){for(const q of[c-1,c+1,c-W,c+W])if(d[q]===d[c]-1){c=q;path.unshift(q);break}}
      for(const q of path.slice(1))torchTick(torchKnown(q));for(const q of path.slice(0,-1).reverse())torchTick(torchKnown(q));
      h.hp=5;drink();S.rst.ms=125000;R.mid=JSON.parse(JSON.stringify(S.rst));save();return R});
    await p.reload();await p.waitForTimeout(700);
    const r2=await p.evaluate(async()=>{const A=__ash,S=A.S(),o=S.home,h=S.hero,R={};R.same=!!S.rst&&S.rst.n===1&&S.rst.sn===6;R.log0=(o.rlog||[]).length;
      S.bag.gold=40;extract();R.log1=o.rlog.length;R.a=o.rlog[0];
      for(let i=0;i<30&&S.mode!=='home'&&!document.querySelector('#home:not([hidden])');i++)await new Promise(f=>setTimeout(f,100));
      ['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      startRaid();S.dun='crypt';A.enterFloor(3);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);let n=S.obj.findIndex(x=>x&&x.k==='mon');R.n=n;try{A.fight(n);h.hp=0;die();A.F().done()}catch(e){R.err=e.stack.slice(0,300)}
      R.log2=o.rlog.length;R.b=o.rlog[1]||{err:R.err,n:R.n};R.rstGone=!S.rst;
      document.querySelector('#dlg').hidden=true;renderHome();document.querySelector('#home [data-tab="log"]').click();const nb=document.querySelector('#home [data-lg="n"]');if(nb)nb.click();R.rows=document.querySelectorAll('#home .srow').length;R.btn=!!document.querySelector('#home [data-rcopy]');R.rep=rstReport();return R});
    const a=r2.a||{},bb=r2.b||{};
    ok(r2.same&&r2.log0===0,'статистика: перезагрузка продолжает ту же запись',JSON.stringify(r2).slice(0,300));
    ok(r2.log1===1&&a.r==='up'&&a.sn===6&&a.sk===6&&a.pot===1&&a.f0===1&&a.f===2&&a.gb===40&&a.t0===80&&a.ms>=125000&&a.g1!=null,'статистика: вылазка «наверх» — шаги, зелье, свет, золото, время',JSON.stringify(a));
    ok(r2.log2===2&&bb.r==='def'&&bb.by&&r2.rstGone,'статистика: поражение записано один раз, с врагом',JSON.stringify(bb));
    ok(r2.rows===2&&r2.btn&&/ORCDELVE/.test(r2.rep)&&/ГЕРОЙ/.test(r2.rep)&&r2.rep.split('\n').length>=5,'статистика: «Цифры» — 2 строки и кнопка; отчёт с блоком «Герой»',JSON.stringify({rows:r2.rows,btn:r2.btn,n:r2.rep.split("\n").length}));
    await done(p,'статистика вылазок')}

  // 30lf. Первая вылазка (2026-12-20): прогноз у лестницы, зелье-обучение (пауза, пропуск, один раз), Интендант без накопления, выбор раскладки, окно смены оружия, оружие в пустую руку в бою, совет по приёму
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),o=S.home,h=S.hero,[W,H]=A.WH(),zz=t=>new Promise(f=>setTimeout(f,t)),R={},hide=()=>['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const tut=k=>{const t=JSON.parse(localStorage.getItem('ashdelve_tut'));delete t[k];localStorage.setItem('ashdelve_tut',JSON.stringify(t))};
      startRaid();S.dun='crypt';A.enterFloor(2);hide();
      // лестница: прогноз + прежние предупреждения
      S.nxF=S.floor+1;S.nxOut=0;S.torch=40;askExit();const B=()=>document.querySelector('#dB');R.rk=B().querySelector('.lrow.rk')?B().querySelector('.lrow.rk').className:'';R.rkTxt=B().querySelector('.lrow.rk')?B().querySelector('.lrow.rk').textContent:'';
      R.noOut=!!B().querySelector('.lrow.warn');R.torch=/40/.test(B().textContent);R.noBack=/Вернуться на этот рубеж нельзя/.test(B().textContent);R.btn=document.querySelector('#dK button').textContent;hide();S.nxOut=1;askExit();R.exYes=/есть выход наверх/.test(B().textContent)&&!B().querySelector('.lrow.warn');R.rest=/Пайков|Пайка нет/.test(B().textContent);R.ttl=document.querySelector('#dT').textContent;hide();
      const hp0=h.hp;h.hp=1;S.floor=14;askExit();R.rkLow=(B().querySelector('.lrow.rk')||{}).className||'';R.pel=/Пелен/.test(B().textContent);h.hp=hp0;S.floor=2;hide();
      // зелье-обучение
      tut('potcoach');S.obj.forEach((q,i)=>{if(q&&q.k==='mon')S.obj[i]=null});const me=S.py*W+S.px;let nb=-1;for(const q of[me-1,me+1,me-W,me+W])if(S.t[q]===0&&!S.obj[q]){nb=q;break}if(nb<0)for(const q of[me-1,me+1,me-W,me+W])if(!S.obj[q]){S.t[q]=0;nb=q;break}
      S.obj[nb]={k:'mon',m:mkMon(A.MON().find(x=>x.id==='skel'),2)};S.chasers=[{n:nb,t:0}];h.potions=2;S.pcdT=0;h.hp=Math.max(1,Math.floor(A.maxHp()*.15));R.hpLow=h.hp;
      for(let i=0;i<20&&!document.querySelector('#coach');i++)await zz(50);R.coach=!!document.querySelector('#coach');const hpA=h.hp;await zz(1500);R.paused=h.hp===hpA;
      const pb=document.querySelector('#qpot').getBoundingClientRect(),cx=pb.left+pb.width/2,cy=pb.top+pb.height/2;R.potVis=pb.width>0;
      const box=document.querySelector('#coach .cbox').getBoundingClientRect();R.boxOff=box.bottom<=pb.top||box.top>=pb.bottom;
      document.querySelector('#coach').dispatchEvent(new MouseEvent('click',{clientX:cx,clientY:cy,bubbles:true}));await zz(50);R.drank=h.potions===1&&h.hp>R.hpLow;R.gone=!document.querySelector('#coach');
      h.hp=1;S.pcdT=0;await zz(400);R.once=!document.querySelector('#coach');
      // пропуск
      tut('potcoach');S.pcdT=0;h.hp=1;for(let i=0;i<20&&!document.querySelector('#coach');i++)await zz(50);const pc=h.potions;document.querySelector('#coach .cskip').click();await zz(50);R.skip=!document.querySelector('#coach')&&h.potions===pc;
      // поверх окна — нет
      tut('potcoach');dialog('x','y',[['ok']]);h.hp=1;await zz(400);R.noOver=!document.querySelector('#coach');hide();h.hp=A.maxHp();
      // совет по приёму
      tut('tktip');h.chg=99;h.weapon=A.makeItem('w',2,0,0);h.mx={sword:A.mxTot(10),axe:A.mxTot(10),mace:A.mxTot(10),bow:A.mxTot(10),staff:A.mxTot(10),dagger:A.mxTot(10)};S.tcd={};hud();for(let i=0;i<30&&!document.querySelector('#tkRing');i++)await zz(100);R.ring=!!document.querySelector('#tkRing');R.tl=[A.techList().length,document.querySelector('#atkB').hidden,JSON.stringify(h.mx).slice(0,80),h.weapon&&h.weapon.v];R.tkSeen=JSON.parse(localStorage.getItem('ashdelve_tut')).tktip===1;
      // оружие в пустую руку в бою, смена — нельзя
      const w0=h.weapon;h.weapon=null;const sw=A.makeItem('w',2,0,0);S.bag.items=[sw];itemCard('b:0');const bt=[...document.querySelectorAll('#dK button')].find(b=>/Надеть/.test(b.textContent));R.emptyOk=bt&&!bt.disabled;bt&&bt.click();await zz(50);R.worn=h.weapon===sw;hide();
      const st=A.makeItem('w',2,0,4);S.bag.items=[st];itemCard('b:0');const b2=[...document.querySelectorAll('#dK button')].find(b=>/Надеть/.test(b.textContent));R.swapBlk=!!(b2&&b2.disabled);hide();
      S.chasers=[];S.obj[nb]=null;
      // окно смены вида оружия (вне боя)
      itemCard('b:0');[...document.querySelectorAll('#dK button')].find(b=>/Надеть/.test(b.textContent)).click();await zz(50);R.wkT=document.querySelector('#dT').textContent;R.wkB=document.querySelector('#dB').textContent;R.notYet=h.weapon===sw;
      [...document.querySelectorAll('#dK button')].find(b=>/Надеть/.test(b.textContent)).click();await zz(50);R.wkDone=h.weapon===st;hide();
      // Интендант: после поражения в первых 3 вылазках, только чего нет
      o.raids=2;o.potions=0;o.food=3;o.qmR=null;quartermaster(()=>{R.next=1});R.qmT=document.querySelector('#dT').textContent;R.qmP=o.potions;R.qmF=o.food;document.querySelector('#dK button').click();
      o.potions=0;quartermaster();R.qmTwice=o.potions===0;o.raids=5;o.qmR=null;quartermaster();R.qmLate=o.potions===0;
      return R});
    ok(/rk f(ok|warn|bad)/.test(r.rk)&&r.noOut&&r.torch&&r.noBack&&r.btn==='Рискнуть'&&r.exYes&&r.rest&&/Спуск на рубеж 3/.test(r.ttl),'лестница: прогноз, выход есть/нет, привал по состоянию, прежние строки (свет, «вернуться нельзя»)',JSON.stringify(r).slice(0,500));
    ok(/fbad|fwarn/.test(r.rkLow)&&!/fok/.test(r.rkLow)&&r.pel,'лестница: глубоко и без здоровья — предупреждение, Пелена на месте',r.rkLow);
    ok(r.coach&&r.paused&&r.potVis&&r.boxOff,'зелье-обучение: появилось, бой стоит, кнопка видна, текст не закрывает её',JSON.stringify(r));
    ok(r.drank&&r.gone&&r.once,'зелье-обучение: тап — выпил, второй раз не показывается');
    ok(r.skip,'зелье-обучение: «Пропустить» — без зелья');ok(r.noOver,'зелье-обучение: не поверх окна');
    ok(r.ring&&r.tkSeen,'совет по приёму: кольцо на кнопке, один раз',JSON.stringify({ring:r.ring,seen:r.tkSeen,tl:r.tl}));
    ok(r.emptyOk&&r.worn&&r.swapBlk,'бой: оружие в пустую руку — можно, менять — нельзя',JSON.stringify({e:r.emptyOk,w:r.worn,s:r.swapBlk}));
    ok(/Сменить оружие/.test(r.wkT)&&/Сейчас/.test(r.wkB)&&/Посох/.test(r.wkB)&&/Таланты сохранятся/.test(r.wkB)&&/Владение мечом сохраняется/.test(r.wkB)&&/Эффективность/.test(r.wkB)&&r.notYet&&r.wkDone,'смена вида оружия: окно, потом надето',r.wkB);
    ok(/Интендант/.test(r.qmT)&&r.qmP===1&&r.qmF===3&&r.next&&r.qmTwice&&r.qmLate,'Интендант: зелье только если нет, раз за вылазку, только первые 3',JSON.stringify({t:r.qmT,p:r.qmP,f:r.qmF,n:r.next,tw:r.qmTwice,l:r.qmLate}));
    await done(p,'первая вылазка')}

  // 30lx. Выход наверх и свет (2026-12-20): прогноз у лестницы совпадает с рубежом, двух рубежей без выхода подряд нет; знакомая клетка — ¼ света; пройденное сохраняется; окно лестницы и карточка факела
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),[W,H]=A.WH();startRaid();S.dun='crypt';const R={};
      let two=0,mis=0,no=0,prev=1;for(let k=0;k<200;k++){const f=6+k%4;if(f===6){S.floor=5;S.ox=1;S.nxF=null}const fore=S.nxF===f?S.nxOut:null;A.enterFloor(f);const has=S.ox>=0;if(fore!=null&&!!fore!==has)mis++;if(!has){no++;if(f>6&&!prev)two++}prev=has}
      R.two=two;R.mis=mis;R.no=no;
      A.enterFloor(2);S.obj.forEach((q,i)=>{if(q)S.obj[i]=null});S.torch=60;const d=bfs(S.t,S.py*W+S.px);let far=-1;for(let i=0;i<W*H;i++)if(d[i]===8){far=i;break}
      const path=[far];let c=far;while(d[c]>0){for(const q of[c-1,c+1,c-W,c+W])if(d[q]===d[c]-1){c=q;path.unshift(q);break}}
      const t0=S.torch;for(const q of path.slice(1))torchTick(torchKnown(q));R.nw=t0-S.torch;const t1=S.torch;for(const q of path.slice(0,-1).reverse())torchTick(torchKnown(q));R.kn=t1-S.torch;R.vis=S.vis.filter(Boolean).length;
      ['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);S.nxF=S.floor+1;S.nxOut=0;askExit();R.risk=document.querySelector('#dK button').textContent;R.warn=!!document.querySelector('#dB .lrow.warn');
      S.nxOut=1;askExit();R.down=document.querySelector('#dK button').textContent;R.warn2=!!document.querySelector('#dB .lrow.warn');document.querySelector('#dlg').hidden=true;
      document.querySelector('#rTo').click();R.card=document.querySelector('#dT').textContent;R.rows=document.querySelectorAll('#dB .lrow').length;document.querySelector('#dlg').hidden=true;save();return R});
    ok(r.two===0&&r.mis===0&&r.no>20,'выход: прогноз у лестницы сбывается, двух рубежей без выхода подряд нет',JSON.stringify(r));
    ok(r.nw===8&&r.kn===2&&r.vis===9,'свет: 8 новых клеток — 8, 8 знакомых — 2',JSON.stringify(r));
    ok(r.risk==='Рискнуть'&&r.warn&&r.down==='Спуститься'&&!r.warn2,'лестница: «ниже выхода нет» и «Рискнуть» только когда это правда',JSON.stringify(r));
    ok(r.card==='Факел'&&r.rows===7,'карточка факела по тапу на значок',JSON.stringify(r));
    await p.reload();await p.waitForTimeout(500);const v=await p.evaluate(()=>{const S=__ash.S();return S.vis?S.vis.filter(Boolean).length:-1});ok(v===9,'пройденные клетки сохраняются после перезагрузки',String(v));await done(p,'выход и свет')}

  // 30bc. Мебель (сундук, жаровня, алтарь) не перекрывает проходы: на 120 новых рубежах все свободные клетки связаны (враг не упирается и не стоит за углом)
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S();startRaid();S.dun='crypt';let bad=0,furn=0;const F={chest:1,lchest:1,brazier:1,altar:1},TR={trap:1}; /* ловушка для генератора — тоже мебель: клетка с ловушкой, закрытая мебелью, — не «отрезанный» рубеж (разбор 2026-12-21: все редкие сбои были такими) */
      for(let k=0;k<120;k++){A.enterFloor(1+k%30);const [W,H]=A.WH();const g=S.t.map((v,i)=>v||(S.obj[i]&&(F[S.obj[i].k]||TR[S.obj[i].k]))?1:0),d=bfs(g,S.py*W+S.px);let un=0;for(let i=0;i<W*H;i++)if(!g[i]&&d[i]<0)un++;if(un)bad++;furn+=S.obj.filter(o=>o&&F[o.k]).length}
      return {bad,furn:furn/120}});
    ok(r.bad===0&&r.furn>4,'мебель не перекрывает проходы: все рубежи связны, мебели столько же',JSON.stringify(r));await done(p,'мебель и проходы')}

  // 30bd. Перерыв между зельями — только по времени, 10 с (раунды не считаются); на кнопке кольцо отсчёта; нажатие раньше — всплывает «Зелье через N с»
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),h=S.hero,out={};startRaid();['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);const zz=t=>new Promise(f=>setTimeout(f,t));
      h.potions=3;S.pcdT=0;h.hp=1;out.d1=!!drink(false);out.wait=Math.round((S.pcdT-Date.now())/1000);h.hp=1;S.fr=(S.fr||0)+5;const n0=A.FX().filter(x=>x.k==='txt'&&/Зелье через/.test(x.t)).length;out.d2=!!drink(false);
      out.float=A.FX().filter(x=>x.k==='txt'&&/Зелье через/.test(x.t)).length-n0;await zz(250);const P=document.getElementById('pot');out.ring=P.classList.contains('pcd');out.p=parseFloat(P.style.getPropertyValue('--p'));
      S.pcdT=Date.now()-1;out.d3=!!drink(false);S.pcdT=Date.now()-1;await zz(250);out.ringOff=!P.classList.contains('pcd');return out});
    ok(r.d1&&r.wait===10&&!r.d2&&r.float===1,'перерыв зелий: 10 с по времени, раунды не помогают, нажатие раньше — «Зелье через N с»',JSON.stringify(r));
    ok(r.ring&&r.p>=0&&r.p<20&&r.d3&&r.ringOff,'перерыв зелий: кольцо отсчёта на кнопке появляется и гаснет',JSON.stringify(r));await done(p,'перерыв зелий')}

  // 30be. Тьма сгущается: передышка между Тварями 12, 12, 9, 6, 6… шагов (шаги идут и в бою); свет (факел ≥15) сбрасывает отсчёт к 12
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),out={};startRaid();S.dun='crypt';A.enterFloor(3);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const R0=Math.random;Math.random=()=>0;S.hzGap=0;S.hzN=0;const cnt=()=>S.obj.filter(o=>o&&o.k==='mon'&&o.m.id==='horror').length;
      const run=k=>{const at=[];for(let i=1;i<=k;i++){S.torch=0;const b=cnt();torchTick();if(cnt()>b)at.push(i);for(let j=0;j<S.obj.length;j++)if(S.obj[j]&&S.obj[j].k==='mon'&&S.obj[j].m.id==='horror')S.obj[j]=null;S.chasers=[]}return at};
      out.a=run(46).join(',');S.torch=40;torchTick();S.hzGap=0;out.b=run(14).join(',');Math.random=R0;return out});
    ok(r.a==='1,13,25,34,40,46'&&r.b==='1,13','тьма сгущается: 12/12/9/6 шагов, свет сбрасывает отсчёт',JSON.stringify(r));await done(p,'передышка во тьме')}

  // 30bf. Надломленная вещь при разборке (шаг 4а): без бросков, половина каждого материала с округлением вниз; перед разборкой — вопрос с пометкой и итогом
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};const R0=Math.random;
      const mk=(r,up)=>{const it=A.makeItem('w',4,r);it.crk=1;it.up=up||0;return it};
      const L=[0,1,2,3].map(r=>mk(r,3)),L1=mk(1,2);Math.random=()=>0;out.y=L.map(it=>JSON.stringify(A.salvage(it)));out.n0=JSON.stringify(A.salvage(L1));Math.random=()=>.9;out.y9=L.map(it=>JSON.stringify(A.salvage(it)));out.n=JSON.stringify(A.salvage(L1));Math.random=R0;
      const S=A.S(),o=S.home,it=mk(0);o.stash.push(it);A.salvageDlg(o.stash.length-1);const d=document.querySelector('#dlg');out.ask=!d.hidden&&d.textContent.includes('вдвое меньше')&&d.textContent.includes('Получишь');d.hidden=true;
      return out});
    ok(r.y.join('|')==='{"scale":3}|{"moon":1,"scale":1}|{"soul":1,"scale":1}|{"soul":1,"scale":1}'&&r.y9.join('|')===r.y.join('|')&&r.n==='{"moon":1,"scale":1}'&&r.n0===r.n,'надлом при разборке: половина каждого материала, округление вниз, от случая не зависит',JSON.stringify(r));
    ok(r.ask,'надлом при разборке: перед разборкой — вопрос с пометкой',JSON.stringify(r));await done(p,'разборка надлома')}

  // 30bg. Пройденные рубежи 1–4: спустился с рубежа — с него можно начать в этом подземелье (у входа, без лишней еды); глубже 4-го не сохраняется; после первого Стража — предупреждение; старым сохранениям — по рекорду
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};const S=A.S(),o=S.home;startRaid();['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      S.dun='crypt';A.enterFloor(1);out.p1=JSON.stringify(o.pf||{});A.enterFloor(2);A.enterFloor(3);A.enterFloor(4);out.p4=(o.pf||{}).crypt;A.enterFloor(5);A.enterFloor(6);out.p6=(o.pf||{}).crypt;out.cave=(o.pf||{}).cave;
      o.pf.crypt=3;o.pf.cave=0;S.mode='home';o.food=5;const f0=o.food;o.fsel={};warMenu();out.btn=[...document.querySelectorAll('#dB [data-fs]')].map(b=>b.dataset.fs).join('|');out.noBtn=!/cave:[2-4]/.test(out.btn);
      const bt=document.querySelector('#dB [data-fs="crypt:3"]');if(bt){bt.click();document.querySelector('#dB [data-fr="crypt:3"]').click()}out.after=[S.floor,S.dun,o.food===f0-1];['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      S.dun='swamp';A.enterFloor(5);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);const bi=S.obj.findIndex(x=>x&&x.k==='mon'&&x.m.boss);out.boss=bi>=0;if(bi>=0){mfWin(bi);await new Promise(f=>setTimeout(f,200))}
      out.warn=document.body.innerHTML.includes('не сохраняются');out.gates=JSON.stringify(S.home.bg);
      return out});
    ok(r.p1==='{}'&&r.p4===3&&r.p6===4&&r.cave===undefined,'пройденные рубежи: спуск с 3-го на 4-й — пройден 3-й; не глубже 4-го; у каждого подземелья свой',JSON.stringify(r));
    ok(/crypt:3/.test(r.btn)&&r.after[0]===3&&r.after[1]==='crypt'&&r.after[2]&&r.noBtn,'пройденные рубежи: у Распорядителя кнопка «3», старт с 3-го за 1 паёк',JSON.stringify(r));
    ok(r.boss&&r.warn,'пройденные рубежи: после первого Стража — предупреждение, что дальше не сохраняются',JSON.stringify(r));await done(p,'пройденные рубежи')}
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const S=__ash.S();S.home.best=7;delete S.home.pf;save();return 1});await p.reload();await p.waitForTimeout(300);
    const q=await p.evaluate(()=>JSON.stringify(__ash.S().home.pf));ok(q==='{"crypt":4,"cave":4,"swamp":4,"forge":4}','пройденные рубежи: старое сохранение с рекордом 7 — пройден 4-й во всех подземельях',q);
    await p.evaluate(()=>{const S=__ash.S();S.home.best=3;delete S.home.pf;save()});await p.reload();await p.waitForTimeout(300);
    const q2=await p.evaluate(()=>JSON.stringify(__ash.S().home.pf));ok(q2==='{"crypt":2,"cave":2,"swamp":2,"forge":2}','пройденные рубежи: рекорд 3 — пройден 2-й',q2);
    await p.evaluate(()=>{const S=__ash.S();S.home.best=9;delete S.home.bd;save()});await p.reload();await p.waitForTimeout(300);
    const q3=await p.evaluate(()=>JSON.stringify(__ash.S().home.bd));ok(q3==='{"crypt":9,"cave":9,"swamp":9,"forge":9}','граница: старое сохранение с рекордом 9 — граница 9 во всех подземельях',q3);await done(p,'пройденные рубежи: старые сохранения')}

  // 30bg2. «Знакомая дорога»: на рубеже, с которого уже спускался в этом подземелье, тропа к лестнице видна сразу (запомненные клетки), стрелка к лестнице; на новом — нет
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};const S=A.S(),o=S.home;startRaid();['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      o.bd={crypt:6};S.dun='crypt';const chk=()=>{const t2=S.t.map((v,i)=>v||!S.seen[i]?1:0),d=bfs(t2,S.py*A.WH()[0]+S.px);return [!!S.known,S.seen[S.ey*A.WH()[0]+S.ex]>0,d[S.ey*A.WH()[0]+S.ex]>=0,S.seen.filter(v=>v).length]};
      const res=[];for(const f of [3,5,3,6,7]){A.enterFloor(f);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);res.push(chk())}out.res=res;
      out.msg=JSON.stringify(S.rs).includes('"kw":1');S.dun='cave';A.enterFloor(2);out.cave=chk();return out});
    const R=r.res;ok(R[0][0]&&R[0][1]&&R[0][2]&&R[1][0]&&R[1][2]&&R[2][2],'знакомая дорога: на пройденном рубеже (3-й, 5-й при бывал до 6-го) путь от входа до лестницы виден',JSON.stringify(r));
    ok(!R[3][0]&&!R[3][1]&&!R[4][0]&&!r.cave[0]&&!r.cave[1]&&r.msg,'знакомая дорога: на 6-м (дальше не спускался), 7-м и в другом подземелье — искать самому; подсказка один раз',JSON.stringify(r));
    await p.evaluate(()=>{const S=__ash.S();S.dun='crypt';__ash.enterFloor(3);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true)});await p.waitForTimeout(400);
    await p.screenshot({path:require('path').join(require('os').tmpdir(),'known.png')});await done(p,'знакомая дорога')}

  // 30bg3. «Прорыв»: +1 за каждый новый рубеж за Пеленой (глубже bd и 5-го) в этой вылазке; удача +10%/шт., не больше +40%; при выходе — Награда Ордена (одна вещь: 1–2 синяя, 3–4 фиолетовая, 5+ фиолетовая/оранжевая 1 из 5)
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};const S=A.S(),o=S.home;startRaid();const hide=()=>['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);hide();
      o.bd={crypt:6};S.dun='crypt';const br=()=>S.rs.br||0;out.seq=[];for(const f of [5,6,7,7,8]){A.enterFloor(f);hide();out.seq.push(br())}
      hud();out.hud=document.getElementById('floor').textContent;out.luck=[A.brLuck()];S.rs.br=9;out.luck.push(A.brLuck());
      o.bd={};S.rs.br=0;S.rs.brF=0;A.enterFloor(3);out.low=br();A.enterFloor(6);out.six=br();
      const R0=Math.random,rew=(n,x)=>{S.rs.br=n;let k=0;Math.random=()=>{k++;return k===1?x:k<=3?.9:R0()};const it=brReward();Math.random=R0;return it?it.r:-1}; /* первый бросок — цвет награды, второй — сила вещи (itemPow), третий .9 — сапоги (у луков, посохов и кинжалов оранжевых нет — не выше фиолетового) */
      out.rew=[rew(0,.5),rew(1,.5),rew(2,.5),rew(3,.5),rew(4,.5),rew(5,.5),rew(5,.1),rew(30,.5)];
      S.rs.br=3;const n0=o.stash.length;extract();out.stash=[o.stash.length-n0,(o.stash[o.stash.length-1]||{}).r,(o.stash[o.stash.length-1]||{}).kv];hide();
      const it=o.stash[o.stash.length-1];raidSum(true,{fl:8,k:0,xp:0,lv:0,lvl:1,gold:0,food:0,items:[],br:{n:3,it},wore:[],ord:[]});out.sum=document.getElementById('dB').textContent.includes('Награда Ордена · Прорыв 3')&&!!document.querySelector('#dB canvas[data-bi]');
      return out});
    ok(r.seq.join()==='0,0,1,1,2'&&/Прорыв 2$/.test(r.hud),'прорыв: 5-й и 6-й (бывал до 6-го) — нет; 7-й — 1, повтор не считается, 8-й — 2; в шапке',JSON.stringify(r));
    ok(r.low===0&&r.six===1&&Math.abs(r.luck[0]-1.2)<1e-9&&Math.abs(r.luck[1]-1.4)<1e-9,'прорыв: рубежи 1–5 не считаются (Пелена); удача +10% за шт., не больше +40%',JSON.stringify(r));
    ok(r.rew.join()==='-1,-1,-1,2,2,2,3,2','прорыв: награда — одна вещь: 1–2 нет (только знаки), 3–4 фиолетовая, 5+ фиолетовая или (1 из 5) оранжевая, при 30 — так же',JSON.stringify(r.rew));
    ok(r.stash[0]>=1&&r.stash[1]===2&&r.stash[2]===1&&r.sum,'прорыв: при выходе награда в лагере, в итогах — «Награда Ордена · Прорыв 3»',JSON.stringify(r));await done(p,'прорыв')}

  // 30bgm. Знаки и медаль Ордена (пункт 9): прорыв N — N знаков при выходе живым; 10 знаков — медаль, держится одна, знаки при ней до 10;
  //        прорыв 1–2 — без вещи; гибель за Пеленой (шаг 3б) — медаль сама не тратится, одна вещь остаётся на рубеже; поражение медаль не тратит
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home,out={};const hide=()=>['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      o.zn=0;o.med=0;o.best=0;startRaid();hide();S.rs.br=2;const n0=o.stash.length;extract();hide();out.a=[o.zn,o.med,o.stash.length-n0];
      const B=()=>document.getElementById('dB').textContent;
      raidSum(true,{fl:8,k:0,xp:0,lv:0,lvl:1,gold:0,food:0,items:[],br:null,zn:2,wore:[],ord:[]});out.sumA=B().includes('Знаки Ордена: +2')&&B().includes('До медали Ордена: 2 / 10')&&!B().includes('ничего, кроме опыта');hide();
      o.zn=8;startRaid();hide();S.rs.br=3;extract();hide();out.b=[o.zn,o.med];raidSum(true,{fl:8,k:0,xp:0,lv:0,lvl:1,gold:0,food:0,items:[],br:null,zn:3,medGot:1,wore:[],ord:[]});out.sumB=B().includes('Ты получил медаль Ордена');hide();
      o.zn=0;startRaid();hide();S.rs.br=30;extract();hide();out.c=[o.zn,o.med];
      sheet();out.card=B().includes('Медаль Ордена ✓ · знаки 10 / 10');hide();
      const w=A.makeItem('w',3,1),ar=A.makeItem('a',3,1);h.weapon=w;h.armor=ar;o.bd={crypt:2};startRaid();hide();S.dun='crypt';enterFloor(7);hide();
      let n=S.obj.findIndex(x=>x&&x.k==='mon');A.fight(n);h.hp=0;die();A.F().done();
      out.d=[o.med,(o.res||[]).length];hide(); /* шаг 3б: медаль при гибели сама не тратится (оплатит охрану — 3г); одна вещь осталась на рубеже */
      o.med=1;const w2=A.makeItem('w',3,1);h.weapon=w2;o.bd={crypt:9};startRaid();hide();S.dun='crypt';enterFloor(3);hide();n=S.obj.findIndex(x=>x&&x.k==='mon');A.fight(n);h.hp=0;die();A.F().done();out.f=[h.weapon===w2,o.med];
      return out});
    ok(r.a.join()==='2,0,0'&&r.sumA,'знаки: прорыв 2 — +2 знака, вещи нет; в итогах «Знаки Ордена: +2 · до медали 2 / 10»',JSON.stringify(r));
    ok(r.b.join()==='1,1'&&r.sumB&&r.c.join()==='10,1'&&r.card,'медаль: 8+3 — медаль и 1 знак; при медали знаки копятся только до 10; в карточке героя «Медаль Ордена ✓ · знаки 10 / 10»',JSON.stringify(r));
    ok(r.d.join()==='1,1','гибель (шаг 3б): медаль сама не тратится, одна надетая вещь осталась на рубеже',JSON.stringify(r));
    ok(r.f.join()==='true,1','поражение (под Пеленой) медаль не тратит',JSON.stringify(r));await done(p,'медаль')}

  // 30bg4. Дневник героя: записи из событий (спуск, рекорд — одна на вылазку, выход с добычей и находкой, голодный спуск, гибель с убийцей, продажа — суммой),
  // по вылазкам, главная запись выделена, без пустых подстановок; один вариант подряд не повторяется; все шаблоны собираются
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};const S=A.S(),o=S.home;const hide=()=>['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      o.food=5;o.bd={};descend('crypt',1);hide();A.enterFloor(2);hide();A.enterFloor(3);hide();
      S.bag.gold=57;const pur=makeItem('a',2,2);S.bag.items.push(pur);extract();hide();out.g1=JSON.stringify(o.dia.g[o.dia.g.length-1]);
      o.food=0;o.gold=0;descend('crypt',1,1);hide();o.bd={crypt:4};A.enterFloor(6);hide();const n6=S.obj.findIndex(x=>x&&x.k==='mon');A.fight(n6);S.lastBy='Пепельный рыцарь';S.hero.hp=0;die();hide();out.g2=JSON.stringify(o.dia.g[o.dia.g.length-1]);
      o.stash.push(makeItem('w',1,0),makeItem('h',1,0));const n0=o.stash.length;document.getElementById('dlg').hidden=true;
      const ev=i=>({target:{closest:()=>({dataset:{sell:String(i)}})}});
      out.sellsBefore=JSON.stringify(o.dia.g[o.dia.g.length-1].e.filter(e=>e.t==='sell'));
      return out});
    // продажа и Летопись — через интерфейс лагеря
    const r2=await p.evaluate(async()=>{const S=__ash.S(),o=S.home,out={};document.querySelector('#home [data-tab="shop"]').click();await new Promise(f=>setTimeout(f,50));for(let k=0;k<2;k++){const b=document.querySelector('#home [data-sell]');if(b)b.click();await new Promise(f=>setTimeout(f,50))}
      const g=o.dia.g[o.dia.g.length-1];out.sell=g.e.filter(e=>e.t==='sell').map(e=>e.a.G);
      document.querySelector('#home [data-tab="log"]').click();await new Promise(f=>setTimeout(f,50));const H=document.getElementById('home');out.tabs=[...H.querySelectorAll('[data-lg]')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')).join('|');
      out.txt=[...H.querySelectorAll('.dia p')].map(x=>x.textContent);out.best=[...H.querySelectorAll('.dia p.best')].map(x=>x.textContent);out.h3=[...H.querySelectorAll('.dia h3')].map(x=>x.textContent);
      const nb=H.querySelector('[data-lg="n"]');out.html=H.innerHTML.slice(0,300);if(nb)nb.click();out.nums=!!document.querySelector('#home dl.sheet')&&!document.querySelector('#home .dia');
      const D=__ash.diary(),full={F:'Крипта',N:7,O:8,X:1,P:2,G:40,n:3,K:'Скелет',I:'Меч',k:2,L:9};out.bad=[];for(const t in D)D[t].forEach((x,v)=>{const s=diaText({t,v,a:full});if(/[{}]|undefined/.test(s)||!s)out.bad.push(t+v)});
      const vs=[];for(let i=0;i<40;i++){o.raids++;dLog('loan');const g2=o.dia.g[o.dia.g.length-1];vs.push(g2.e[0].v)}out.rep=vs.some((v,i)=>i&&v===vs[i-1]);out.cap=o.dia.g.length;
      const rv=[];for(let i=0;i<30;i++){o.raids++;dLog('record',{N:4});rv.push(o.dia.g[o.dia.g.length-1].e[0].v)}out.recUnder=rv.some(v=>v===2||v===7);
      o.raids++;dLog('record',{N:5},{once:1});dLog('record',{N:8,X:1},{once:1});const rr=o.dia.g[o.dia.g.length-1].e;out.recMerge=[rr.length,rr[0].a.N,rr[0].a.X];
      return out});
    const g1=JSON.parse(r.g1),g2=JSON.parse(r.g2),T=g1.e.map(e=>e.t).join(),T2=g2.e.map(e=>e.t).join();
    ok(T==='down,record,back,find'&&g1.e[1].a.N===3&&g1.e[2].a.G===57&&/«?/.test(g1.e[3].a.I),'дневник: спуск, рекорд (один, самый глубокий), выход с добычей, фиолетовая находка',r.g1);
    ok(T2==='hungry,record,death'&&g2.e[2].a.K==='Пепельный рыцарь'&&g2.e[2].a.N===6,'дневник: голодный спуск, гибель за Пеленой — с убийцей и рубежом',r.g2);
    ok(r2.sell.length===1&&r2.sell[0]>0,'дневник: две продажи подряд — одна запись, монеты сложены',JSON.stringify(r2.sell));
    ok(r2.tabs==='Дневник*|Цифры'&&r2.h3[0]==='Вылазка №2'&&r2.h3[1]==='Вылазка №1'&&r2.best.length===2&&r2.txt.every(x=>x&&!/[{}]|undefined/.test(x))&&r2.nums,'дневник: Летопись — вкладки, свежая вылазка сверху, главная запись выделена, без пустых подстановок; «Цифры» — таблица',JSON.stringify(r2));
    ok(!r2.bad.length&&!r2.rep&&r2.cap===30&&!r2.recUnder&&r2.recMerge.join()==='1,8,1','дневник: все шаблоны собираются; один вариант подряд не повторяется; хранится 30 вылазок; «Пелена не дотягивается» — только глубже 5-го',JSON.stringify({bad:r2.bad,rep:r2.rep,cap:r2.cap,ru:r2.recUnder,rm:r2.recMerge}));
    await p.screenshot({path:require('path').join(require('os').tmpdir(),'diary.png')});await done(p,'дневник')}

  // 30bg5. Метка опасности по замеру ботом: «По силам» от 1, «Опасный» 0,5–1, «Смертельно опасный» (череп) ниже 0,5; «Ничтожный» — по-прежнему от 6
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S();startRaid();S.dun='crypt';const bad=[],seen={};
      const want=q=>q>=6?'Ничтожный':q>=3?'Лёгкий':q>=1?'По силам':q>=.5?'Опасный':'Смертельно';
      for(const f of [1,3,5,7,9,12,16]){A.enterFloor(f);S.hero.hp=A.maxHp();for(const o of S.obj){if(!o||o.k!=='mon')continue;const d=danger(o.m,true),w=d.q0>=6?'Ничтожный':want(Math.min(d.q,5.99));seen[w]=(seen[w]||0)+1;if(!d.lv[0].startsWith(w))bad.push([f,d.q.toFixed(2),d.lv[0]])}}
      return{bad:bad.slice(0,5),seen}});
    ok(!r.bad.length&&r.seen['Опасный']&&r.seen['Смертельно']&&r.seen['По силам'],'метка опасности: пороги 6 / 3 / 1 / 0,5',JSON.stringify(r));await done(p,'метка')}

  // 30bga. Честная метка (пункт 2, 2026-12-17): зелья считаются, только если бой долгий (Страж), мастерство и крит поднимают метку; прежний счёт q0 (баланс) от них не зависит
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero;h.weapon=A.makeItem('w',3,1,0);startRaid();S.dun='crypt';A.enterFloor(20);h.hp=A.maxHp();
      const boss=S.obj.find(o=>o&&o.k==='mon'&&o.m.boss).m;h.potions=0;const b0=danger(boss,true);h.potions=6;const b6=danger(boss,true);
      A.enterFloor(1);const mob=S.obj.filter(o=>o&&o.k==='mon'&&!o.m.boss).map(o=>o.m).sort((x,y)=>x.max-y.max)[0]; /* самый хилый: бой короче перезарядки зелья (иначе зелья законно считаются — так было в редком падении теста) */h.potions=0;const m0=danger(mob,true);h.potions=6;const m6=danger(mob,true);
      const wk=['sword','axe','mace','bow','staff','dagger'][h.weapon.v||0];h.mx=h.mx||{};const x0=h.mx[wk];h.mx[wk]=A.mxTot(25);const bm=danger(boss,true);h.mx[wk]=x0;
      return{b0:b0.q,b6:b6.q,m0:m0.q,m6:m6.q,bq0:[b0.q0,b6.q0,bm.q0],bm:bm.q}});
    ok(r.b6>r.b0*1.2&&Math.abs(r.m6-r.m0)<1e-9,'метка: зелья — только в долгом бою (Страж), не в коротком',JSON.stringify(r));
    ok(r.bm>r.b6&&r.bq0[0]===r.bq0[1]&&r.bq0[1]===r.bq0[2],'метка: мастерство поднимает метку; прежний счёт q0 (баланс) не меняется',JSON.stringify(r));await done(p,'честная метка')}

  // 30bgb. Выход наверх на рубеже Стража есть всегда (решение владельца 2026-12-17): можно отступить и подготовиться к осаде аванпоста
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S();startRaid();S.dun='crypt';let no=0,n=0;
      for(let i=0;i<12;i++)for(const f of [5,10,15,20,25]){A.enterFloor(f);n++;if(!(S.ox>=0)||!S.obj.some(o=>o&&o.k==='mon'&&o.m.boss))no++}return{n,no}});
    ok(r.no===0,'рубеж Стража: выход наверх есть всегда',JSON.stringify(r));await done(p,'выход у Стража')}

  // 30bgc. Старт с «рекорд − 1» (пункт 6): кнопка у Распорядителя, только глубже аванпостов и дальше 1–4; цена как у ворот; метка опасности по силам героя
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};S.mode='home';o.food=20;o.bg={crypt:[6],swamp:[15]};o.bd={crypt:12,cave:30,swamp:16,forge:4};o.pf={crypt:3};
      o.fsel={};warMenu();out.fr=[...document.querySelectorAll('#dB [data-fs]')].map(b=>b.dataset.fs).join('|');
      const dzT=b=>{document.querySelector(`#dB [data-fs="${b}"]`).click();return document.querySelectorAll('#dB .wfc')[b.startsWith('crypt')?0:1].querySelector('.wfm p:last-child b').textContent};
      out.mk=[dzT('crypt:11'),dzT('cave:29')];out.q=[11,29].map(f=>{const d=floorDanger(f);return d.q<.5?'смертельно':d.q<1?'опасно':'ok'});out.txt=/закреплённый − 1/.test(document.querySelectorAll('#dB .wfc')[1].textContent);
      const f0=o.food;document.querySelector('#dB [data-fr="cave:29"]').click();['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      out.go=[S.dun,S.floor,f0-o.food,S.ox>=0];return out});
    ok(r.fr==='crypt:1|crypt:3|crypt:6|crypt:11|cave:1|cave:29|swamp:1|swamp:15|forge:1','рекорд − 1: кнопка есть, если глубже аванпостов и 1–4 (топи 16 при аванпосте 15 и недра 4 — нет)',r.fr);
    ok((r.q[0]==='ok'?!/опасно|смертельно/.test(r.mk[0]):r.mk[0]===r.q[0])&&r.mk[1]===r.q[1]&&r.mk[1]==='смертельно'&&r.txt,'рекорд − 1: метка опасности совпадает с честной меткой врагов рубежа',JSON.stringify(r));
    ok(r.go.join()===['cave',29,1+Math.floor(28/5)+1,true].join(),'рекорд − 1: спуск на 29-й, пайков 1 + ворота, выход наверх есть',JSON.stringify(r.go));await done(p,'рекорд − 1')}

  // 30bgd. Ветеран Ордена (пункт 4): после 20-го рубежа на дороге; только окалина и лунная сталь; цена ×1,15 за покупку, −ступень за вылазку, подвиг — прежняя цена
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};const has=()=>S.obj.some(x=>x&&x.k==='npc'&&x.id==='vet');
      o.best=20;o.bd={crypt:20};roadEnter('camp');out.at20=has();roadHome();o.best=21;o.bd={crypt:21};roadEnter('camp');out.at21=has();
      o.gold=100000;vetMenu();const B=q=>document.querySelector(`#dB [data-vb="${q}"]`);out.btn=[...document.querySelectorAll('#dB [data-vb]')].map(b=>b.dataset.vb).join();
      const pr=()=>+B('scale').textContent.replace(/\D/g,''),p0=pr(),g0=o.gold,m0=A.mats().scale;B('scale').click();const p1=pr();B('scale').click();out.buy=[g0-o.gold===p0+p1,A.mats().scale-m0,o.vet.scale,Math.round(p1/p0*100)];
      document.getElementById('dlg').hidden=true;o.raids++;vetMenu();out.cool=o.vet.scale;document.getElementById('dlg').hidden=true;
      B&&0;o.bd.crypt=22;vetMenu();out.deed=[o.vet.scale,/по прежней цене/.test(document.getElementById('dB').textContent)];document.getElementById('dlg').hidden=true;
      o.gold=0;vetMenu();out.poor=B('scale').disabled;document.getElementById('dlg').hidden=true;return out});
    ok(!r.at20&&r.at21&&r.btn==='scale,moon','ветеран: появляется после 20-го рубежа, продаёт только окалину и лунную сталь',JSON.stringify(r));
    ok(r.buy[0]&&r.buy[1]===2&&r.buy[2]===2&&r.buy[3]===115,'ветеран: покупка даёт материал, следующая на 15% дороже',JSON.stringify(r.buy));
    ok(r.cool===1&&r.deed[0]===0&&r.deed[1]&&r.poor,'ветеран: вылазка — ступень вниз, новый рубеж — прежняя цена и похвала; без золота кнопка серая',JSON.stringify(r));await done(p,'ветеран')}

  // 30bg6. Глубина: враги крепнут накопительно +2% за рубеж после 20-го, +1% после 100-го; до 20-го — как было
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S();S.dun=null;const b=A.MON().find(m=>m.id==='skel');
      const old=f=>Math.round(b.hp*(1+.3*(f-1))),hp=f=>mkMon(b,f).max,dk=A.deepK;
      return{k:[1,20,21,50,100,101,150].map(f=>+dk(f).toFixed(4)),same:[1,5,10,20].every(f=>hp(f)===old(f)),h50:hp(50),e50:Math.round(b.hp*(1+.3*49)*Math.pow(1.02,30)),
        mx:[mkMon(b,20).mx,mkMon(b,40).mx]}});
    const e=[1,1,1.02,+Math.pow(1.02,30).toFixed(4),+Math.pow(1.02,80).toFixed(4),+(Math.pow(1.02,80)*1.01).toFixed(4),+(Math.pow(1.02,80)*Math.pow(1.01,50)).toFixed(4)];
    ok(JSON.stringify(r.k)===JSON.stringify(e)&&r.same&&r.h50===r.e50&&r.mx[1]>r.mx[0]*1.8,'глубина: +2% накопительно после 20-го, +1% после 100-го, до 20-го без изменений',JSON.stringify(r)+' ждали '+JSON.stringify(e));await done(p,'глубина')}

  // 30bg7. Мастерство, шаг 2 темпа: до 10-го как было, с 10-го +28 за уровень; старым сохранениям (до темпа и утренней кривой mxv=2) уровни сохраняются
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S();return{t:[5,10,20,30].map(A.mxTot),mxv:S.hero.mxv,
      save:(()=>{const s=JSON.parse(JSON.stringify(S));delete s.hero.mxv;s.hero.mx={sword:1970,axe:210+27,bow:20};return JSON.stringify(s)})()}});
    await p.evaluate(s=>{localStorage.setItem('ashdepths_v2',s);Storage.prototype.setItem=()=>{} /* уход со страницы не перезапишет подложенную запись */},r.save);await p.reload();await p.waitForTimeout(400);
    const r2=await p.evaluate(()=>{const A=__ash,h=A.S().hero;return{l:['sword','axe','bow'].map(A.mLvl),mxv:h.mxv,ax:h.mx.axe}});
    ok(r.t.join()==='20,210,2150,7290'&&r.mxv===3,'мастерство: накоплено к 5/10/20/30 — 20/210/2150/7290, у нового героя метка новой кривой',JSON.stringify(r.t)+' '+r.mxv);
    ok(r2.l.join()==='30,10,5'&&r2.mxv===3&&r2.ax>210&&r2.ax<210+50,'мастерство: старое сохранение — уровни 30/10/5 сохранены, остаток внутри уровня — по доле',JSON.stringify(r2));
    {const sv=await p.evaluate(()=>{const s=JSON.parse(JSON.stringify(__ash.S()));s.hero.mxv=2;s.hero.mx={sword:692,staff:2780};return JSON.stringify(s)});await p.evaluate(s=>{localStorage.setItem('ashdepths_v2',s);Storage.prototype.setItem=()=>{} /* уход со страницы не перезапишет подложенную запись */},sv);await p.reload();await p.waitForTimeout(400);
     const r3=await p.evaluate(()=>{const A=__ash,h=A.S().hero;return{l:['sword','staff'].map(A.mLvl),mxv:h.mxv}});
     ok(r3.l.join()==='12,20'&&r3.mxv===3,'мастерство: сохранение с утренней кривой (mxv=2) — уровни 12/20 сохранены',JSON.stringify(r3))}await done(p,'мастерство')}

  // 30bg8. Опыт и таланты, шаг 2б темпа: после 20-го уровня опыт на уровень ×1,06 за каждый; таланты на 3/6/9/12/15/20/26/33/40; лишних талантов сверх списка не даётся
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero,out={need:[10,20,21,30].map(A.need),lv:A.perkLv().join()};
      startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const win=()=>{const n=S.obj.findIndex(x=>x&&x.k==='mon');if(n<0)return;A.fight(n);for(let k=0;k<30&&S.obj[n]&&S.obj[n].k==='mon';k++){S.obj[n].m.hp=1;round('a');document.getElementById('dlg').hidden=true}};
      let x=0;for(let l=1;l<41;l++)x+=A.need(l);h.lvl=1;h.xp=x;h.perks=[];h.perkPts=0;win();out.lvl=h.lvl;out.pp=h.perkPts;
      h.lvl=24;h.xp=0;h.perks=['f_seal','f_fan','f_coal','b_seal','b_cup','b_bers','t_seal','t_tough'];h.perkPts=0;for(let l=24;l<40;l++)h.xp+=A.need(l);A.enterFloor(1);win();out.cap=[h.lvl,h.perkPts];return out});
    ok(r.need.join()===[580,1960,Math.round(2142*1.06),Math.round(4140*Math.pow(1.06,10))].join()&&r.lv==='3,6,9,12,15,20,26,33,40','опыт: до 20-го как было, дальше ×1,06 за уровень; таланты на 3…40',JSON.stringify(r));
    ok(r.lvl===41&&r.pp===9,'опыт: с 1-го до 41-го — ровно 9 талантов',JSON.stringify(r));
    ok(r.cap[1]===1,'таланты: у старого героя с 8 талантами — не больше одного нового (всего 9)',JSON.stringify(r.cap));await done(p,'опыт')}

  // 30tl. Таланты 6 школ: 30 талантов; свободный выбор с 3 советами (под оружие, под билд/легендарный, новая школа) без случайности и повторов; печать становится действующей; старым героям выборы возвращаются один раз
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero,P=A.PERKS(),out={n:P.length,bad:[]},of=id=>P.find(x=>x[0]===id);
      out.kinds=['seal','pay','fight','out','leg'].map(k=>P.filter(x=>x[4]===k).length).join();out.sch=[...new Set(P.map(x=>x[3]))].length;
      h.lvl=40;for(let t=0;t<300;t++){h.perks=[];h.perkPts=9;h.offer=[];h.seal=null;h.weapon=A.makeItem('w',1,0,t%6);
        for(let k=0;k<9;k++){const rc=perkRec(h),o=rc.map(x=>x[0]);if(o.length!==3)out.bad.push('длина '+o.length);if(new Set(o).size!==o.length)out.bad.push('повтор в советах');
          if(o.some(id=>!perkAvail(h,id)))out.bad.push('недоступный в советах');
          const open=P.filter(x=>x[4]==='leg'&&perkAvail(h,x[0])&&tkReady(x[0]));if(open.length&&!o.some(id=>of(id)[4]==='leg'))out.bad.push('открытого легендарного нет в советах');
          const fit=P.filter(x=>perkAvail(h,x[0])&&tkReady(x[0])&&wFit(x[0]));if(fit.length&&!(rc[0][1]==='w'&&wFit(rc[0][0])))out.bad.push('нет совета под оружие');
          rc.filter(x=>x[1]==='n').forEach(x=>{if(schoolCnt(h,of(x[0])[3]))out.bad.push('«новая школа» не новая')});
          if(JSON.stringify(perkRec(h))!==JSON.stringify(rc))out.bad.push('советы случайны');
          const any=P.filter(x=>perkAvail(h,x[0])),pick=t%3?o[(t+k)%o.length]:any[(t*7+k)%any.length][0];if(!perkTake(pick))out.bad.push('не взялся '+pick)}
        if(h.perkPts!==0||h.perks.length!==9)out.bad.push('итог '+h.perks.length);if(h.seal&&of(h.seal)[4]!=='seal')out.bad.push('печать не та');
        if(h.perks.some(id=>of(id)[4]==='seal')&&!h.seal)out.bad.push('нет действующей печати');const leg=h.perks.filter(id=>of(id)[4]==='leg');out.maxLeg=Math.max(out.maxLeg||0,leg.length);
        leg.forEach(id=>{const c=h.perks.filter(x=>of(x)[3]===of(id)[3]&&of(x)[4]!=='leg').length;if(c<3)out.bad.push('легендарный без 3/3')});
        const e=__inv();if(e.length)out.bad.push('inv: '+e.join(';'));if(out.bad.length>5)break}
      h.perks=[];h.perkPts=1;h.offer=[];out.notOffered=perkTake('o_leg');out.freeTake=perkTake('o_pack');out.bad=out.bad.slice(0,6);
      h.lvl=27;h.perks=['night','looter','tough'];h.perkPts=1;delete h.pkv;h.tv={lunge:1};out.save=JSON.stringify(S);return out});
    ok(r.n===30&&r.kinds==='6,6,7,5,6'&&r.sch===6,'таланты: 30, 6 школ, у каждой печать и легендарный',JSON.stringify(r).slice(0,200));
    ok(!r.bad.length&&r.maxLeg>=1&&r.maxLeg<=2,'таланты: 3 совета без случайности и повторов (под оружие, легендарный, новая школа), любой доступный берётся, легендарный после 3/3 (300 героев по 9 выборов)',JSON.stringify(r.bad)+' leg '+r.maxLeg);
    ok(r.notOffered===false&&r.freeTake===true,'таланты: закрытый легендарный не взять; любой доступный — можно',r.notOffered+' '+r.freeTake);
    await p.evaluate(s=>{localStorage.setItem('ashdepths_v2',s);Storage.prototype.setItem=()=>{} /* уход со страницы не перезапишет подложенную запись */},r.save);await p.reload();await p.waitForTimeout(400);
    const r2=await p.evaluate(()=>{const h=__ash.S().hero;perkDialog();const t=document.getElementById('dB').textContent;return{perks:h.perks.length,pts:h.perkPts,tv:JSON.stringify(h.tv),back:/выборы вернулись/.test(t),cards:document.querySelectorAll('#dB [data-pk]').length,inv:__inv()}});
    ok(r2.perks===0&&r2.pts===7&&r2.tv==='{"lunge":1}'&&r2.back&&r2.cards===3&&!r2.inv.length,'таланты: старый герой 27-го уровня — все 7 выборов вернулись, превращения приёмов целы, в окне сказано почему',JSON.stringify(r2));
    await p.reload();await p.waitForTimeout(400);const r3=await p.evaluate(()=>{const h=__ash.S().hero;return[h.perks.length,h.perkPts]});
    ok(r3.join()==='0,7','таланты: возврат выборов — только один раз',r3.join());await done(p,'таланты 6 школ')}
  // 30sv. Печати (6в): действует одна выбранная печать и только от удара приёма; горит/кровь/растерян/раскол/метка/перезарядка; раз за применение; Огненный шар поджигает; страница «Таланты» и смена печати в лагере
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),[W]=A.WH(),h=S.hero,R0=Math.random,zz=t=>new Promise(f=>setTimeout(f,t)),out={},q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
      // страница в лагере
      h.lvl=12;h.perks=['f_seal','v_seal','t_stand'];h.seal='f_seal';h.perkPts=0;perkPage('t_stand');
      out.pg=[qa('#dB .tl').length,qa('#dB .tseal [data-seal]').length,!!q('#dB [data-seal="f_seal"]').disabled,q('#dB .tdesc b').textContent,qa('#dB .tl.on').length];
      q('#dB [data-tl="v_reap"]').click();out.desc=q('#dB .tdesc b').textContent;q('#dB [data-seal="v_seal"]').click();out.sw=h.seal;out.swOn=!!q('#dB [data-seal="v_seal"]').disabled;
      out.noSw=perkSealSet('t_stand')||perkSealSet('s_seal');document.getElementById('dlg').hidden=true;renderHome();
      // вылазка
      startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);S.obj.forEach((o,i)=>{if(o&&o.k==='mon')S.obj[i]=null});
      out.raidSw=perkSealSet('f_seal');
      h.weapon=A.makeItem('w',1,0,0);h.shield=null;h.mx={sword:A.mxTot(26)};h.perks=['f_seal','b_seal','s_seal','t_seal','v_seal','o_seal'];
      const mk=(id,extra)=>Object.assign({id,name:'x',f:1,vs:1,hp:9999,max:9999,min:5,mx:5,def:0,xp:1,gold:1},extra||{});
      const P=S.py*W+S.px,free=[];for(const[dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const c=P+dy*W+dx;if(!S.t[c]&&!S.obj[c])free.push(c)}
      const put=(m)=>{const c=free[0];S.obj[c]={k:'mon',m};S.seen[c]=2;mfAggro(c);return S.obj[c]};
      const use=async id=>{S.tcd={};await zz(1300);return techUse(id)};
      Math.random=()=>.5;
      // Огонь: обычный удар не поджигает, приём — горит 3 с, тикает
      h.seal='f_seal';let a=put(mk('skel'));await zz(1300);mfHit(a,false);out.autoNo=!a.m.brn;await use('lunge');out.burn=a.m.brn&&a.m.brn.left===3;const hb=a.m.hp;await zz(1150);out.tick=a.m.hp<hb;out.st=mStates(a.m).includes('burn');
      // раз за применение: повторный вызов той же печати не продлевает; новое применение — да
      h.seal='t_seal';S.obj[free[0]]=null;a=put(mk('skel'));await use('lunge');const s1=a.m.sund;sealHit(a,0);out.once=a.m.sund===s1;await use('lunge');out.ext=a.m.sund>s1+2000;
      // Кровь
      h.seal='b_seal';S.obj[free[0]]=null;a=put(mk('skel'));await use('lunge');out.bl=!!a.m.bl;
      // Тень: растерян 2 с, первый удар мимо, второй попадает
      h.seal='s_seal';S.obj[free[0]]=null;a=put(mk('skel'));await use('lunge');out.cf=a.m.cfT>performance.now()+1500;const hp0=h.hp;mfEnemyHit(free[0],a);out.miss=h.hp===hp0;mfEnemyHit(free[0],a);out.hit2=h.hp<hp0;
      const bo=mk('skel',{boss:1});S.obj[free[0]]=null;a=put(bo);await use('lunge');out.cfBoss=a.m.cfT<performance.now()+1100;
      // Пелена: метка, следующий удар ×1,25 и метка снята
      h.seal='v_seal';S.obj[free[0]]=null;a=put(mk('skel'));await zz(1300);let h0=a.m.hp;mfHit(a,false);const plain=h0-a.m.hp;await use('lunge');out.mk=a.m.mk===1;await zz(1300);h0=a.m.hp;mfHit(a,false);out.mkK=(h0-a.m.hp)/plain;out.mkOff=!a.m.mk;
      // только выбранная печать: у Огня нет растерянности; печать не взята — не действует
      h.seal='f_seal';S.obj[free[0]]=null;a=put(mk('skel'));await use('lunge');out.only=!a.m.cfT&&!a.m.mk&&!!a.m.brn;
      h.perks=['b_seal'];h.seal='f_seal';S.obj[free[0]]=null;a=put(mk('skel'));await use('lunge');out.notTaken=!a.m.brn&&!a.m.bl;h.perks=['f_seal','b_seal','s_seal','t_seal','v_seal','o_seal'];
      // Орден: перезарядка −25%
      h.seal='f_seal';await use('lunge');const c1=A.techCd('lunge');h.seal='o_seal';await use('lunge');const c2=A.techCd('lunge');out.cdK=c2/c1;
      await zz(100);out.os=!!q('#tkB button.os');
      // Огненный шар поджигает сам (без печати), соседей — слабее
      h.seal=null;h.weapon=makeStaff(1,0);h.mx={staff:A.mxTot(26)};h.chg=9;S.obj[free[0]]=null;a=put(mk('skel'));await use('fireball');out.fb=!!a.m.brn&&a.m.brn.left===2;
      Math.random=R0;return out});
    ok(r.pg[0]===30&&r.pg[1]===2&&r.pg[2]&&r.pg[3]==='Стойка'&&r.pg[4]===3,'печати: страница — 30 плиток, 2 печати, действующая отмечена, описание выбранного',JSON.stringify(r.pg));
    ok(r.desc==='Жатва'&&r.sw==='v_seal'&&r.swOn&&!r.noSw,'печати: нажатие по плитке меняет описание; смена печати в лагере; чужое не выбрать',JSON.stringify(r));
    ok(r.raidSw===false,'печати: в вылазке печать не сменить');
    ok(r.autoNo&&r.burn&&r.tick&&r.st,'Печать Огня: обычный удар не поджигает, приём — горит 3 с, урон каждую секунду, значок',JSON.stringify(r));
    ok(r.once&&r.ext,'печати: раз за применение на враге; новый приём продлевает раскол',JSON.stringify(r));
    ok(r.bl,'Печать Крови: приём пускает кровь');
    ok(r.cf&&r.miss&&r.hit2&&r.cfBoss,'Печать Тени: растерян 2 с (Страж 1 с), бьёт мимо через раз',JSON.stringify(r));
    ok(r.mk&&r.mkK>1.35&&r.mkK<1.45&&r.mkOff,'Печать Пелены: метка, следующий удар +40%, метка снята',JSON.stringify(r));
    ok(r.only&&r.notTaken,'печати: действует только выбранная и только взятая',JSON.stringify(r));
    ok(Math.abs(r.cdK-.75)<.03&&r.os,'Печать Ордена: перезарядка −25%, синий блик на кнопках',JSON.stringify(r));
    ok(r.fb,'Огненный шар поджигает сам на 2 с',JSON.stringify(r));await done(p,'печати')}

  // 30tg. Таланты 6г: отдача (Раздуть пламя, Жажда, Беспощадность, Наковальня, Жатва, Связка), боевые (Жар углей, Резня, Шаг в сторону, Стойка, Первый в строю), вне боя (Следопыт без света, Благосклонность, Запасливый); заряды над героем
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),[W]=A.WH(),h=S.hero,R0=Math.random,zz=t=>new Promise(f=>setTimeout(f,t)),out={},q=s=>document.querySelector(s);
      h.lvl=40;startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);S.obj.forEach((o,i)=>{if(o&&o.k==='mon')S.obj[i]=null});
      h.weapon=A.makeItem('w',1,0,0);h.shield=null;h.mx={sword:A.mxTot(26)};h.perks=[];h.seal=null;S.torch=50;
      const mk=(id,extra)=>Object.assign({id,name:'x',f:1,vs:1,hp:9999,max:9999,min:5,mx:5,def:0,xp:1,gold:1},extra||{});
      const P=S.py*W+S.px,free=[];for(const[dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const c=P+dy*W+dx;if(!S.t[c]&&!S.obj[c])free.push(c)}
      const put=(m,c)=>{c=c===undefined?free[0]:c;S.obj[c]={k:'mon',m};S.seen[c]=2;mfAggro(c);return S.obj[c]};
      const X0=S.px,Y0=S.py,clr=()=>{free.forEach(c=>S.obj[c]=null);S.chasers=[];h.hp=A.maxHp();S.px=X0;S.py=Y0;S.hx=S.px+.5;S.hy=S.py+.5;A.clrPath()};
      const dmg=(m,perks)=>{h.perks=perks;const h0=m.hp;strike(20,'t',m);return h0-m.hp};
      Math.random=()=>.5;
      // Раздуть пламя: по горящему +25%, горит на 1 с дольше
      {const m=mk('skel');m.brn={left:3,d:1,next:performance.now()+9e5};const a=dmg(m,[]),b=dmg(m,['f_fan']);out.fan=b/a;h.perks=['f_fan'];const o={m:mk('skel')};burnMon(o,3,1);out.fanSec=o.m.brn.left}
      // Берсерк: бонус только ниже половины здоровья — 100% и 50% → ×1, 25% → ×1,25, 10% → ×1,4
      {const m=mk('skel'),mh=A.maxHp(),at=f=>{h.hp=Math.round(mh*f);return dmg(m,['b_bers'])/dmg(m,[])};out.bers=[at(1),at(.5),at(.25),at(.1)];h.hp=mh}
      // Беспощадность: по беззащитному +15%
      {const m=mk('skel',{spotted:1,agg:1});m.stunT=performance.now()+9e5;const a=dmg(m,[]),b=dmg(m,['s_dag']);out.dag=b/a;const m2=mk('skel',{spotted:1,agg:1});out.dagNo=dmg(m2,['s_dag'])/dmg(m2,[])}
      // Жажда: кровотечение лечит, не больше 3% здоровья в секунду
      {clr();h.perks=['b_cup'];const a=put(mk('skel'));h.hp=10;a.m.bl={left:3,d:999,next:performance.now()};await zz(80);out.cup=h.hp-10;out.cupCap=Math.ceil(A.maxHp()*.03)}
      // Наковальня: в стену — оглушён 1 с, слово «о стену!» раз за бой
      {clr();h.perks=['t_anvil'];const c=free[0],b=c+(c-P),t0=S.t[b],o0=S.obj[b];S.t[b]=1;S.obj[b]=null;const a=put(mk('skel'),c);await zz(60);const FX=A.FX();const n0=FX.length;knockMon(c,a);
        out.anv=a.m.stunT-performance.now();out.anvW=FX.slice(n0).some(f=>f.t==='о стену!');await zz(1100);const n1=FX.length;a.m.stunT=0;knockMon(c,a);out.anv2=a.m.stunT-performance.now();out.anvW2=FX.slice(n1).some(f=>f.t==='о стену!');
        h.perks=[];a.m.anvT=0;a.m.drT=0;a.m.stunT=0;knockMon(c,a);out.anvNo=!(a.m.stunT>performance.now());S.t[b]=t0;S.obj[b]=o0}
      // Жатва: удар метки убил — метка прыгает на соседа и растёт; не больше 3 прыжков
      {clr();h.perks=['v_reap'];const A1=put(mk('skel',{hp:1,max:50}),free[0]),B1=put(mk('skel',{hp:1,max:50}),free[1]);A1.m.mk=1;strike(1,'t',A1.m);mfWin(free[0]);out.reap=[B1.m.mk,B1.m.mkJ];
        out.reapW=A.FX().some(f=>f.t==='Жатва ×2');const C1=put(mk('skel'),free[0]);strike(1,'t',B1.m);mfWin(free[1]);out.reap2=[C1.m.mk,C1.m.mkJ];
        clr();const D1=put(mk('skel',{hp:1,max:50}),free[0]),E1=put(mk('skel'),free[1]);D1.m.mk=3;D1.m.mkJ=3;strike(1,'t',D1.m);mfWin(free[0]);out.reapMax=!E1.m.mk;
        clr();h.perks=[];const F1=put(mk('skel',{hp:1,max:50}),free[0]),G1=put(mk('skel'),free[1]);F1.m.mk=1;strike(1,'t',F1.m);mfWin(free[0]);out.reapNo=!G1.m.mk}
      // Жар углей: убил горящего — факел +3; два подряд складываются в «+6»
      {clr();h.perks=['f_coal'];S.torch=50;hud();const a=put(mk('skel',{hp:0}),free[0]);a.m.brn={left:1,d:1,next:9e9};mfWin(free[0]);const b=put(mk('skel',{hp:0}),free[0]);b.m.byBurn=1;mfWin(free[0]);out.coal=[S.torch,q('#rToP')&&q('#rToP').textContent,q('#rTo').classList.contains('fl')];
        const c=put(mk('skel',{hp:0}),free[0]);mfWin(free[0]);out.coalNo=S.torch===56}
      // Резня: 3 убийства за 6 с — удары быстрее на 5 с
      {clr();h.perks=['b_slay'];const cd0=A.heroCd(),K=x=>{put(mk('skel',Object.assign({hp:0},x||{})),free[0]);mfWin(free[0])};K();out.slay1=cd0/A.heroCd();for(let i=0;i<3;i++)K();out.slay=cd0/A.heroCd();out.slayT=tgSlayT-performance.now();out.chS=heroCh(performance.now());
        tgSlayT=0;tgSlayN=0;K({byBl:1});K({byBurn:1});out.slayDot=cd0/A.heroCd()}
      // Шаг в сторону: увернулся — два следующих удара крит; новый уход не копит (счёт снова 2)
      {clr();h.perks=['s_step'];tgCrit=0;const a=put(mk('skel'));Math.random=()=>0;mfEnemyHit(free[0],a);Math.random=()=>.5;out.step=tgCrit;out.stepCr=!!strike(1,'t',a.m).cr&&tgCrit===1&&!!strike(1,'t',a.m).cr&&tgCrit===0;tgCritSet();strike(1,'t',a.m);tgCritSet();tgCritSet();out.stepNoStack=tgCrit;
        // ушёл из-под замаха
        tgCrit=0;a.m.wu=performance.now();a.m.at=performance.now()+400;a.m.tok=1;const x0=S.px,y0=S.py;S.px=x0+(x0-free[0]%W)*3;S.py=y0;S.hx=S.px+.5;S.hy=S.py+.5;mapFightTick();out.stepWu=tgCrit;S.px=x0;S.py=y0;S.hx=S.px+.5;S.hy=S.py+.5;tgCrit=0}
      // Стойка: шагнул и простоял 1 с — следующий удар по тебе −40%, не чаще раза в 5 с
      {clr();h.perks=['t_stand'];tgStand.rdy=0;tgStand.cd=0;const x0=S.px,y0=S.py;S.px=free[1]%W;S.py=(free[1]/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;tgTick(performance.now());await zz(1150);tgTick(performance.now());out.stand=tgStand.rdy;out.chT=heroCh(performance.now());
        const z={d:100};tgHurt(z);out.standD=z.d;const z2={d:100};tgHurt(z2);out.standD2=z2.d;S.px=x0;S.py=y0;S.hx=S.px+.5;S.hy=S.py+.5;tgTick(performance.now());await zz(1150);tgTick(performance.now());out.standCd=tgStand.rdy}
      // Связка: после приёма следующий удар +30%; с «следующим ударом ×2» не складывается
      {clr();h.perks=['o_link'];const a=put(mk('skel'));await zz(1300);let h0=a.m.hp;mfHit(a,false);const plain=h0-a.m.hp;S.tcd={};await zz(1300);techUse('lunge');await zz(1300);h0=a.m.hp;mfHit(a,false);out.link=(h0-a.m.hp)/plain;
        S.tcd={};await zz(1300);techUse('lunge');nxSet(2,5000);await zz(1300);h0=a.m.hp;mfHit(a,false);out.linkNx=(h0-a.m.hp)/plain}
      // Первый в строю: первый приём в новом бою — перезарядка вдвое короче; второй — обычная
      {clr();h.perks=['o_first'];tgFightOn=0;tgFightOff=-1e9;tgFirstT=0;const a=put(mk('skel'));tgTick(performance.now());S.tcd={};await zz(1300);techUse('lunge');const c1=A.techCd('lunge');S.tcd={};await zz(1300);techUse('lunge');const c2=A.techCd('lunge');out.first=c1/c2}
      // вне боя
      {h.perks=[];const l0=A.lightR(),b0=A.bagCap(),n0=forceNeed(1);h.perks=['s_track','o_pack','v_luck'];out.out=[A.lightR()-l0,A.bagCap()-b0,n0-forceNeed(1)]}
      // порядок значков: состояние под талант — первым
      {h.perks=[];const m=mk('skel');m.stunT=performance.now()+9e5;m.bl={left:3,d:1,next:9e9};out.ord0=stOrder(mStates(m))[0];h.perks=['b_cup'];out.ord1=stOrder(mStates(m))[0]}
      Math.random=R0;return out});
    ok(Math.abs(r.bers[0]-1)<.02&&Math.abs(r.bers[1]-1)<.02&&Math.abs(r.bers[2]-1.25)<.03&&Math.abs(r.bers[3]-1.4)<.03,'Берсерк: сила только ниже половины здоровья (25% → +25%, 10% → +40%)',JSON.stringify(r.bers));
    ok(Math.abs(r.fan-1.25)<.03&&r.fanSec===4,'Раздуть пламя: по горящему +25%, горит на 1 с дольше',JSON.stringify(r));
    ok(Math.abs(r.dag-1.15)<.03&&Math.abs(r.dagNo-1)<.02,'Беспощадность: по беззащитному +15%, по обычному — нет',JSON.stringify(r));
    ok(r.cup>0&&r.cup<=r.cupCap,'Жажда: кровотечение врага лечит, не больше 3% здоровья в секунду',JSON.stringify(r));
    ok(r.anv>700&&r.anv<1100&&r.anvW&&r.anv2>300&&r.anv2<600&&!r.anvW2&&r.anvNo,'Наковальня: о стену — оглушён 1 с, повтор вдвое короче, слово раз за бой; без таланта — нет',JSON.stringify(r));
    ok(r.reap[0]===2&&r.reap[1]===1&&r.reapW&&r.reap2[0]===3&&r.reap2[1]===2&&r.reapMax&&r.reapNo,'Жатва: метка прыгает и растёт до ×3, не больше 3 прыжков; без таланта — нет',JSON.stringify(r));
    ok(r.coal[0]===56&&r.coal[1]==='+6'&&r.coal[2]&&r.coalNo,'Жар углей: убил горящего — факел +3, подряд — «+6», пламя вспыхивает; негорящий — нет',JSON.stringify(r));
    ok(Math.abs(r.slay1-1.1)<.02&&Math.abs(r.slay-1.3)<.02&&r.slayT>5800&&r.chS.includes('slay')&&Math.abs(r.slayDot-1)<.02,'Резня: убийство +10% к скорости на 6 с, до 3 раз; кровь и огонь не в счёт; значок над героем',JSON.stringify(r));
    ok(r.step===2&&r.stepCr&&r.stepWu===2&&r.stepNoStack===2,'Шаг в сторону: уворот или уход из-под замаха — два следующих удара крит, не копится',JSON.stringify(r));
    ok(r.stand===1&&r.chT.includes('stand')&&r.standD===60&&r.standD2===100&&r.standCd===0,'Стойка: шагнул и простоял 1 с — удар −40%, потом 5 с перерыв',JSON.stringify(r));
    ok(Math.abs(r.link-1.3)<.07&&Math.abs(r.linkNx-2)<.1,'Связка: после приёма удар +30%; с ×2 не складывается',JSON.stringify(r));
    ok(Math.abs(r.first-.5)<.04,'Первый в строю: первый приём в бою — перезарядка вдвое короче',JSON.stringify(r));
    ok(r.out[0]===0&&r.out[1]===1&&r.out[2]===1,'Следопыт не даёт света; Запасливый +1 место; Благосклонность +1 к кубику',JSON.stringify(r));
    ok(r.ord0==='stun'&&r.ord1==='bl','значки: состояние под взятый талант — первым',JSON.stringify(r));await done(p,'таланты 6г')}
  // 30tx. Легендарные таланты 6д: Пепельный след, Неутолимый, Призрак, Бастион, Второе дыхание, Мастер приёмов; порядок зарядов над героем
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),[W]=A.WH(),h=S.hero,R0=Math.random,zz=t=>new Promise(f=>setTimeout(f,t)),out={};
      h.lvl=40;startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);S.obj.forEach((o,i)=>{if(o&&o.k==='mon')S.obj[i]=null});
      h.weapon=A.makeItem('w',1,0,0);h.shield=null;h.mx={sword:A.mxTot(26)};h.perks=[];h.seal=null;
      const mk=(id,extra)=>Object.assign({id,name:'x',f:1,vs:1,hp:9999,max:9999,min:5,mx:5,def:0,xp:1,gold:1},extra||{});
      const P=S.py*W+S.px,free=[];for(const[dx,dy]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const c=P+dy*W+dx;if(!S.t[c]&&!S.obj[c])free.push(c)}
      const put=(m,c)=>{c=c===undefined?free[0]:c;S.obj[c]={k:'mon',m};S.seen[c]=2;mfAggro(c);return S.obj[c]};
      const X0=S.px,Y0=S.py,home=()=>{S.px=X0;S.py=Y0;S.hx=S.px+.5;S.hy=S.py+.5},clr=()=>{free.forEach(c=>S.obj[c]=null);S.chasers=[];h.hp=A.maxHp();home();A.clrPath()};
      const adj=(a,b)=>Math.max(Math.abs(a%W-b%W),Math.abs(((a/W)|0)-((b/W)|0)))===1;let pr=null;for(const a of free)for(const b of free)if(a!==b&&adj(a,b)&&!pr)pr=[a,b];out.pr=!!pr;const cellM=m=>S.obj.findIndex(o=>o&&o.k==='mon'&&o.m===m);
      Math.random=()=>.5;
      // Пепельный след: клетка, откуда ушёл герой, тлеет 2 с; враг на ней загорается
      {clr();h.perks=['f_leg'];tgTick(performance.now());const c=free[0];S.px=c%W;S.py=(c/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;tgTick(performance.now());out.ash=tgAsh.length===1&&tgAsh[0].x===X0&&tgAsh[0].y===Y0;
        const a=put(mk('skel'),P);tgTick(performance.now());out.ashB=!!a.m.brn;const l0=a.m.brn&&a.m.brn.left;delete a.m.brn;tgTick(performance.now());out.ashOnce=!a.m.brn;await zz(2100);tgTick(performance.now());out.ashGone=tgAsh.length===0;S.obj[P]=null;
        h.perks=[];home();tgTick(performance.now());S.px=c%W;S.py=(c/W)|0;tgTick(performance.now());out.ashNo=tgAsh.length===0;clr();tgTick(performance.now())}
      // Неутолимый: убийство брызжет кровью на соседей; смерть от кровотечения — нет
      {clr();h.perks=['b_leg'];const a=put(mk('skel',{hp:0}),pr[0]),b=put(mk('skel'),pr[1]);mfWin(pr[0]);out.spl=!!b.m.bl;delete b.m.bl;const c=put(mk('skel',{hp:0,byBl:1}),pr[0]);mfWin(pr[0]);out.splNo=!b.m.bl}
      // Призрак: увернулся — 1 с враги не бьют, слепы, беззащитны; перезарядка 8 с; надпись раз за бой
      {clr();h.perks=['s_leg'];tgGhostCd=0;const a=put(mk('skel'));Math.random=()=>0;mfEnemyHit(free[0],a);Math.random=()=>.5;const now=performance.now();out.gh=tgGhostT-now;out.ghBl=mStates(a.m).includes('blind')&&helpless(a.m);
        out.ghW=A.FX().filter(f=>f.t==='Призрак').length;const t1=tgGhostT;Math.random=()=>0;mfEnemyHit(free[0],a);Math.random=()=>.5;out.ghCd=tgGhostT===t1;const hp0=h.hp;a.m.at=performance.now()-1;a.m.tok=1;mapFightTick();out.ghSafe=h.hp===hp0}
      // Бастион: простоял 2 с и выдержал удар — заряд; автоатака — волна, соседи отлетают
      {clr();await zz(1100);h.perks=['t_leg'];tgBast=0;tgBastCd=0;const bc=free.find(c=>{const b=c+(c-P);return !S.t[b]&&!S.obj[b]})??free[0];out.bcFree=bc!==undefined;const a=put(mk('skel'),bc);tgStand.still=performance.now()-2500;tgStand.px=S.px;tgStand.py=S.py;mfEnemyHit(bc,a);out.bc=tgBast;out.bch=heroCh(performance.now())[0];
        await zz(1300);const h0=a.m.hp;mfHit(a,false);await zz(400);out.bw=[cellM(a.m)!==bc,h0-a.m.hp,tgBast,tgBastCd>performance.now()+7000];
        clr();tgBast=0;tgBastCd=0;const b=put(mk('skel'));tgStand.still=performance.now();mfEnemyHit(free[0],b);out.bNo=tgBast}
      // аудит 2026-12-20: волна Бастиона печатей не ставит (талант, не приём); урон и отброс те же
      {clr();h.perks=['t_leg','v_seal'];h.seal='v_seal';tgBast=0;tgBastCd=0;const bc=free.find(c=>{const b=c+(c-P);return !S.t[b]&&!S.obj[b]})??free[0];const a=put(mk('skel'),bc);tgStand.still=performance.now()-2500;tgStand.px=S.px;tgStand.py=S.py;mfEnemyHit(bc,a);
        await zz(1300);const h0=a.m.hp;mfHit(a,false);await zz(400);out.bSeal=[!!tgBastCd,h0-a.m.hp>0,!a.m.mk];h.seal=null;h.perks=[]}
      // аудит 2026-12-20: в вылазке снять доспех в рюкзак и надеть снова — здоровье не прибавляется
      {clr();const ar=A.makeItem('a',3,1,0),old=h.armor;h.armor=null;const m0=A.maxHp();h.hp=Math.round(m0/3);const hp0=h.hp;wear(ar,()=>{});const m1=A.maxHp(),hp1=h.hp;h.armor=null;h.hp=Math.min(h.hp,A.maxHp());wear(ar,()=>{});out.eq=[m1>m0,hp1===hp0,h.hp===hp0];h.armor=old;h.hp=A.maxHp()}
      // аудит 2026-12-20: метка опасности учитывает удар оружия — заряд посоха сквозь броню, у меча броня врага мешает
      {const w0=h.weapon;h.weapon=A.makeItem('w',2,1,4);const st=[danger(mk('skel',{hp:300,max:300,def:0}),true).q,danger(mk('skel',{hp:300,max:300,def:30}),true).q];h.weapon=A.makeItem('w',2,1,0);const sw=[danger(mk('skel',{hp:300,max:300,def:0}),true).q,danger(mk('skel',{hp:300,max:300,def:30}),true).q];
        h.weapon=A.makeItem('w',2,1,5);const dg=danger(mk('skel',{hp:300,max:300}),true);h.weapon=w0;out.dq=[Math.abs(st[0]-st[1])<1e-9,sw[1]<sw[0],dg.q>0]}
      // Второе дыхание: смертельный удар — 1 здоровья и 2 с защиты; раз за вылазку
      {clr();h.perks=['v_leg'];S.rs.v2=0;tgWindT=0;const a=put(mk('skel',{min:9999,mx:9999}));h.hp=5;mfEnemyHit(free[0],a);out.w1=[h.hp,S.rs.v2,tgWindT>performance.now()+1500];mfEnemyHit(free[0],a);out.w2=h.hp;tgWindT=0;const hh={hp:0};out.w3=tgSave(hh);h.hp=A.maxHp()}
      // Мастер приёмов: 2 разных приёма за 6 с — следующий атакующий ×1,5; защитный заряд не тратит
      {clr();h.perks=[];const a=put(mk('skel'));await zz(1300);S.tcd={};let h0=a.m.hp;techUse('lunge');await zz(300);const d0=h0-a.m.hp;clr();
        h.perks=['o_leg'];tgEmp=0;tgMsCd=0;tgMsU=[];const b=put(mk('skel'));S.tcd={};techUse('parry');await zz(1300);S.tcd={};techUse('lunge');out.em=tgEmp;await zz(300);S.tcd={};techUse('parry');out.emKeep=tgEmp;
        clr();const c=put(mk('skel'));await zz(1300);S.tcd={};h0=c.m.hp;techUse('lunge');await zz(300);out.emK=(h0-c.m.hp)/d0;out.emOff=tgEmp;out.emCd=tgMsCd>performance.now()+13000}
      // порядок зарядов
      {tgBast=1;tgEmp=1;tgCrit=1;out.o1=heroCh(performance.now());tgBast=0;tgEmp=0;tgCrit=0;tgStand.rdy=1;tgSlayT=performance.now()+3000;out.o2=heroCh(performance.now());tgStand.rdy=0;tgSlayT=0}
      Math.random=R0;return out});
    ok(r.pr&&r.ash&&r.ashB&&r.ashOnce&&r.ashGone&&r.ashNo,'Пепельный след: клетка тлеет 2 с, враг на ней горит, одна цель — раз в 2 с; без таланта — нет',JSON.stringify(r));
    ok(r.spl&&r.splNo,'Неутолимый: убийство брызжет кровью на соседей; смерть от кровотечения — нет',JSON.stringify(r));
    ok(r.gh>900&&r.gh<=1000&&r.ghBl&&r.ghW===1&&r.ghCd&&r.ghSafe,'Призрак: увернулся — 1 с враги не видят и не бьют; перезарядка; надпись раз',JSON.stringify(r));
    ok(r.bc===1&&r.bch==='bast'&&r.bw[0]&&r.bw[1]>0&&r.bw[2]===0&&r.bw[3]&&r.bNo===0,'Бастион: простоял 2 с и выдержал удар — волна от автоатаки отбрасывает; без стойки — нет',JSON.stringify(r));
    ok(r.bSeal&&r.bSeal[0]&&r.bSeal[1]&&r.bSeal[2],'Бастион: волна бьёт, но печать (метку Пелены) не ставит — она от приёмов',JSON.stringify(r.bSeal));
    ok(r.eq&&r.eq.every(Boolean),'вылазка: снять доспех и надеть снова — максимум растёт, здоровье не прибавляется (было лечение без конца)',JSON.stringify(r.eq));
    ok(r.dq&&r.dq.every(Boolean),'метка опасности: посох бьёт сквозь броню — броня врага метку не меняет; у меча — меняет',JSON.stringify(r.dq));
    ok(r.w1[0]===1&&r.w1[1]===1&&r.w1[2]&&r.w2===1&&r.w3===false,'Второе дыхание: 1 здоровья и 2 с защиты, раз за вылазку',JSON.stringify(r));
    ok(r.em===1&&r.emKeep===1&&Math.abs(r.emK-1.5)<.08&&r.emOff===0&&r.emCd,'Мастер приёмов: 2 разных приёма — следующий атакующий ×1,5; защитный не тратит',JSON.stringify(r));
    ok(r.o1.join()==='bast,emp'&&r.o2.join()==='stand,slay','заряды над героем: не больше двух, по важности',JSON.stringify(r));await done(p,'легендарные 6д')}
  // 30ty. Пересборка талантов (шаг 6е, правки зама): черновик — сам выбираешь из сетки школ; старый билд действует до «Применить»; легендарный после 3/3 и не убрать его школу; новый уровень добавляет выбор; значок — описание; выбор печати; первый раз бесплатно, дальше 100 × уровень; метка «пересборка не закончена»; в вылазке нельзя
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero,out={},q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],perkOf=id=>A.PERKS().find(x=>x[0]===id);
      const OLD=['f_seal','f_fan','f_coal','b_seal','v_luck','t_stand','f_leg'];h.lvl=30;h.perks=OLD.slice();h.seal='f_seal';h.perkPts=0;h.offer=[];S.home.gold=5000;
      perkPage();out.btn=q('#dB [data-rs="go"]').textContent;q('#dB [data-rs="go"]').click();out.ed=[q('#dT').textContent,q('#dB .tsum').textContent,qa('#dB .tl').length,q('#dK button[data-i="0"]').disabled,q('#dK button[data-i="0"]').textContent];
      out.legLock=[rsToggle('t_leg'),rsWhy('t_leg')];
      // через окно: нажать плитку, потом «Взять»
      q('#dB [data-tl="t_seal"]').click();out.desc=q('#dB .tdesc b').textContent;q('#dB [data-rst="t_seal"]').click();out.on=q('#dB [data-tl="t_seal"]').classList.contains('on');
      rsToggle('t_anvil');rsToggle('t_stand');out.leg=rsToggle('t_leg');out.noRm=[rsToggle('t_anvil'),rsWhy('t_anvil')];
      rsToggle('b_seal');rsToggle('o_link');rsToggle('t_tough');out.full=[rsDraft().perkPts,rsToggle('v_luck'),rsWhy('v_luck')];out.old=h.perks.join()===OLD.join()&&h.seal==='f_seal';
      h.lvl=33;out.lvUp=rsDraft().perkPts;h.lvl=30;rsEdit();out.ready=[q('#dK button[data-i="0"]').disabled,q('#dK button[data-i="0"]').textContent];
      // метка в лагере
      S.home.lvShown=h.lvl;renderHome();q('[data-tab="arena"]').click();out.mark=(q('.rsm')||{}).textContent;q('[data-tab="hub"]')&&q('[data-tab="hub"]').click();
      q('#dlg').hidden=true;perkPage();out.blk=q('#dB .trs b').textContent;q('#dB [data-rs="on"]').click();out.fin=[q('#dT').textContent,qa('#dB .nbr').length,qa('#dB .nbr i.t').length,q('#dK button[data-i="0"]').textContent,q('#dK button[data-i="0"]').disabled];
      q('#dB .nbr.new [data-ri="t_leg"]').click();out.info=q('#dB .tdesc.ri b').textContent;
      q('#dB [data-rsl="b_seal"]').click();out.slOn=q('#dB .sl2 .on').dataset.rsl==='b_seal'&&q('#dB .tdesc.ri b').textContent===out.info;
      const NEW=rsDraft().perks.slice();q('#dK button[data-i="0"]').click();out.app=[h.perks.join()===NEW.join(),h.seal,S.home.gold,h.rsN,!h.draft,h.perkPts];
      // второй раз — 3000; не хватает
      S.home.gold=1000;perkPage();out.btn2=q('#dB [data-rs="go"]').textContent;rsStart();OLD.forEach(rsToggle);rsFinal();out.lack=[q('#dK button[data-i="0"]').textContent,q('#dK button[data-i="0"]').disabled];out.noApp=rsApply()===false&&S.home.gold===1000;
      S.home.gold=4000;out.ok2=rsApply()&&S.home.gold===1000&&h.rsN===2&&h.perks.join()===OLD.join();
      // в вылазке нельзя
      startRaid();out.raid=[rsStart(),rsCancel()];perkPage();out.raidBtn=q('#dB [data-rs]').disabled;
      return out});
    ok(r.btn.includes('Бесплатно')&&r.ed[0]==='Пересборка'&&r.ed[1].includes('0 из 7')&&r.ed[2]===30&&r.ed[3]&&r.ed[4]==='Готово (0 из 7)','пересборка: первый раз бесплатно; окно — сетка 6 школ, «Готово» серое, пока не выбраны все',JSON.stringify(r));
    ok(r.legLock[0]===false&&r.legLock[1].includes('3/3')&&r.desc==='Печать Стали'&&r.on&&r.leg&&r.noRm[0]===false&&r.noRm[1].includes('легендарный'),'пересборка: легендарный — после 3/3; при нём талант школы не убрать; плитка → описание → «Взять»',JSON.stringify(r));
    ok(r.full[0]===0&&r.full[1]===false&&r.full[2].includes('убери')&&r.old&&r.lvUp===1&&!r.ready[0]&&r.ready[1]==='Готово','пересборка: больше выборов не взять; старый билд цел; новый уровень добавляет выбор',JSON.stringify(r));
    ok(r.mark==='пересборка не закончена','пересборка: метка «пересборка не закончена» у талантов героя',JSON.stringify(r));
    ok(r.blk==='Новый билд готов'&&r.fin[0]==='Новый билд готов'&&r.fin[1]===2&&r.fin[2]===14&&r.fin[3]==='Применить'&&!r.fin[4]&&r.info==='Бастион'&&r.slOn,'пересборка: «Новый билд готов» — значок показывает описание, выбор печати',JSON.stringify(r));
    ok(r.app.join()==='true,b_seal,5000,1,true,0','пересборка: применить — новый билд и выбранная печать, золото цело',JSON.stringify(r));
    ok(r.btn2.includes('3000')&&r.lack[0]==='Не хватает 2000'&&r.lack[1]&&r.noApp&&r.ok2,'пересборка: второй раз 3000 (30-й уровень); не хватает — кнопка серая с суммой',JSON.stringify(r));
    ok(r.raid.join()==='false,false'&&r.raidBtn,'пересборка: в вылазке нельзя — кнопка серая',JSON.stringify(r));await done(p,'пересборка 6е')}
  // 30tz. Связь печати с оружием (владелец 2026-12-19): «с твоим …» и совет под оружие — только когда открыт приём, от которого печать срабатывает.
  //   Кинжал: «Теневой шаг» с 5-го владения (после него обычный удар ставит печать; до 2026-12-20 ошибочно было 25-е); топор — с 5-го; печать Ордена — от любого приёма (щит: Оборона с 5-го)
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero,out={};h.perks=[];h.seal=null;
      const set=(v,ml,sh)=>{h.weapon=A.makeItem('w',2,1,v);h.offhand=sh?A.makeItem('o',2,1,0):null;h.mx={};const k=A.wKind();h.mx[k]=A.mxTot(ml);if(sh)h.mx.shield=A.mxTot(ml)};
      set(5,0);out.d0=[tSyn('b_seal'),tSyn('s_seal'),wFit('b_seal')];
      set(5,4);out.d4=[tSyn('b_seal'),wFit('b_seal')];set(5,5);out.d5=[tSyn('b_seal'),wFit('b_seal')];
      set(5,25);out.d25=[tSyn('b_seal'),wFit('b_seal'),A.wKind()];
      set(1,0);out.a0=[tSyn('b_seal'),wFit('b_seal'),A.wKind()];set(1,5);out.a5=[tSyn('b_seal'),wFit('b_seal')];
      out.nonSeal=(set(5,0),tSyn('b_cup'));
      // советы: неработающие печати и «приёмные» таланты Ордена не советуются; в «Все таланты» — предупреждение
      set(5,3);h.lvl=3;h.perkPts=1;const bad=[];for(let i=0;i<40;i++){h.perks=i%2?['b_cup']:[];for(const[id]of perkRec(h)){const P=A.PERKS().find(x=>x[0]===id);if(P[4]==='seal'||['o_link','o_first','o_leg'].includes(id))bad.push(id)}}out.bad=bad.join();
      h.perks=[];perkAll('b_seal');out.warn=(document.querySelector('#dB .tdesc .tw')||{}).textContent||'';
      set(5,25);perkAll('b_seal');out.warn25=!!document.querySelector('#dB .tdesc .tw');
      set(1,5);out.axeRec=perkRec(h).map(x=>x[0]).join();
      // таланты от чужого эффекта: Жажда/огонь/Жатва/Мастер приёмов
      const R=id=>A.tkReady?A.tkReady(id):tkReady(id);h.perks=[];h.seal=null;
      set(5,3);out.src0=['b_cup','f_fan','f_coal','v_reap','o_leg'].map(R).join();
      set(1,5);out.axe5=R('b_cup');set(1,3);out.axe3=R('b_cup');
      set(4,15);out.staff15=R('f_fan')&&R('f_coal')&&R('o_leg');
      set(0,5);out.sw1=R('o_leg');h.shield=A.makeItem('s',2,1,0);h.mx.shield=A.mxTot(5);out.sw2=R('o_leg');h.shield=null;
      h.perks=['v_seal'];h.seal=null;out.vOff=R('v_reap');h.seal='v_seal';out.vOn=R('v_reap');h.perks=[];h.seal=null;
      set(5,3);perkAll('b_cup');out.wCup=(document.querySelector('#dB .tdesc .tw')||{}).textContent||'';
      return out});
    ok(r.d0[0]===''&&r.d0[1]===''&&!r.d0[2]&&r.d4[0]===''&&!r.d4[1]&&r.d5[0]!==''&&r.d5[1]&&r.d25[0]!==''&&r.d25[1]&&r.d25[2]==='dagger'&&r.a0[0]===''&&!r.a0[1]&&r.a0[2]==='axe'&&r.a5[0]!==''&&r.a5[1]&&r.nonSeal!==''&&r.bad===''&&/Заработает с твоим кинжалом на 5-м владении/.test(r.warn)&&!r.warn25&&r.src0==='false,false,false,false,false'&&r.axe5&&!r.axe3&&r.staff15&&!r.sw1&&r.sw2&&!r.vOff&&r.vOn&&/Нужна кровь/.test(r.wCup),
      'таланты: связь печати с оружием — только при открытом приёме, от которого печать срабатывает (кинжал — «Теневой шаг» с 5-го, топор с 5-го)',JSON.stringify(r));await p.close()}
  // 30tw. Окно «Новый талант!» (свободный выбор): 3 карточки-совета с ярлыками; нажатие выбирает (окно не перерисовывается); «★ откроет «…»» у карточки, что доводит школу до 3/3; «Все таланты» — сетка 6 школ, советы с точкой, закрытый легендарный объяснён, «Взять»; «← К советам»; «Решить позже»; строка связки; иконки у всех 30
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero,P=A.PERKS(),out={},q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
      out.noIcon=P.filter(x=>{const c=document.createElement('canvas');ticoDraw(c,x[0]);const d=c.getContext('2d').getImageData(0,0,13,13).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n<20}).map(x=>x[0]);
      h.lvl=30;h.weapon=A.makeItem('w',2,1,0);h.perks=['t_seal','t_anvil','b_seal'];h.seal='t_seal';h.perkPts=2;perkDialog();const rc=perkRec(h);out.rc=rc.map(x=>x.join(':')).join();
      out.cards=qa('#dB .tc').length;out.icons=qa('#dB .tc canvas[data-ti]').length;out.labs=qa('#dB .tc .rec').map(e=>e.textContent).join();out.sel=q('#dB .tc.sel').dataset.pk;out.tk=q('#dB [data-tk]').textContent;
      out.dK=q('#dK').children.length;out.hT=q('#dT').hidden;out.rr=!!q('#dB [data-rr]');
      out.ol=qa('#dB .tc').filter(c=>c.querySelector('.ol')).map(c=>c.dataset.pk).join();out.olT=(q('#dB .tc .ol')||{}).textContent;
      const scene=q('#lvSc'),c2=qa('#dB .tc')[1];c2.click();out.sel2=q('#dB .tc.sel').dataset.pk===c2.dataset.pk;out.same=q('#lvSc')===scene;out.lg2=getComputedStyle(q('#dB .tlg')).visibility;out.lgT=q('#dB .tlg').textContent;
      q('#dB [data-all]').click();out.all=[q('#dT').textContent,qa('#dB .tl').length,qa('#dB .tl.rc').length,q('#dB .tsum').textContent];
      q('#dB [data-tl="o_leg"]').click();out.lock=[q('#dB [data-pt]').disabled,q('#dB [data-pt]').textContent];
      q('#dB [data-tl="o_pack"]').click();out.free=q('#dB [data-pt]').textContent;q('#dB [data-pt]').click();out.took=h.perks.includes('o_pack')&&h.perkPts===1&&!q('#dlg').hidden&&qa('#dB .tc').length===3;
      q('#dB [data-all]').click();q('#dK button[data-i="0"]').click();out.back=qa('#dB .tc').length===3;
      q('#dB [data-later]').click();out.later=q('#dlg').hidden&&h.perkPts===1;
      // связки
      h.perks=['f_seal'];h.seal='f_seal';out.syF=tSyn('f_fan',h);h.weapon=A.makeItem('w',1,0,1,5);h.perks=[];h.seal=null;out.wk=A.wKind();out.syW=tSyn('b_bers',h);out.syNone=tSyn('s_track',h);
      // открытый легендарный — среди советов, с меткой ЛЕГЕНДА
      h.perks=['v_seal','v_reap','v_alch'];h.seal='v_seal';h.perkPts=1;perkDialog();out.leg=!!q('#dB .tc.leg[data-pk="v_leg"] .tag')&&/легендарный/.test(q('#dB .tc.leg .ft').textContent);
      out.inv=__inv();return out});
    ok(!r.noIcon.length,'таланты: у всех 30 талантов есть пиксельная иконка',r.noIcon.join());
    ok(r.cards===3&&r.icons===3&&r.labs===''&&r.tk.startsWith('Взять «')&&r.dK===0&&r.hT&&!r.rr,'таланты: окно — 3 совета без плашек, без переброски',JSON.stringify(r).slice(0,400));
    ok(r.ol.split(',').filter(Boolean).length>=1&&/откроет «Бастион»/.test(r.olT)&&r.lg2==='visible'&&/Бастион/.test(r.lgT),'таланты: «★ откроет «Бастион»» у карточек, что доводят Сталь до 3/3',JSON.stringify(r).slice(0,400));
    ok(r.sel2&&r.same,'таланты: нажатие на карточку выбирает её, окно не перерисовывается');
    ok(r.all[0]==='Все таланты'&&r.all[1]===30&&r.all[2]===3&&/пересобрать в лагере/.test(r.all[3])&&!/навсегда/.test(r.all[3]),'таланты: «Все таланты» — сетка 30, советы с точкой, «можно пересобрать в лагере»',JSON.stringify(r.all));
    ok(r.lock[0]&&/3\/3/.test(r.lock[1])&&/Взять «Запасливый»/.test(r.free)&&r.took&&r.back&&r.later,'таланты: закрытый легендарный объяснён; любой взять из сетки; «← К советам»; «Решить позже»',JSON.stringify([r.lock,r.free,r.took,r.back,r.later]));
    ok(/Печать Огня/.test(r.syF)&&r.wk==='axe'&&/топором/.test(r.syW)&&r.syNone==='','таланты: строка связки — пара, иначе надетое оружие; без связки — пусто',[r.syF,r.syW,r.syNone].join(' | '));
    ok(r.leg&&!r.inv.length,'таланты: открытый легендарный — среди советов с меткой «ЛЕГЕНДА»; инварианты целы',r.inv.join());await done(p,'окно выбора таланта')}
  // 30bg9. Руда (шаг 2в темпа): материал «Руда»; Страж с 25-го рубежа — +1 в рюкзак; сундуки глубже 30-го — иногда; разбор фиолетовой/оранжевой с глубины — +1; ступени +5/+6 открыты за руду; старым сохранениям руда = 0
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};const hide=()=>['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      o.mat={scale:1,moon:2,soul:3,heart:4};out.old=JSON.stringify(A.mats());
      const pur=A.makeItem('a',6,2,0,14),pur0=A.makeItem('a',6,2,0,6),org=A.makeItem('h',6,3,0,13),blu=A.makeItem('b',6,1,0,14);
      out.salv=[pur,pur0,org,blu].map(it=>salvage(it).ore||0);
      pur.up=4;out.c5=JSON.stringify(A.upCost(pur));o.gold=9999;Object.assign(A.mats(),{soul:9,ore:2});out.pay2=A.canPay(A.upCost(pur));A.mats().ore=3;out.pay3=A.canPay(A.upCost(pur));
      startRaid();S.dun='crypt';A.enterFloor(25);hide();const bi=S.obj.findIndex(x=>x&&x.k==='mon'&&x.m.boss);out.bi=bi;if(bi>=0){A.fight(bi);for(let k=0;k<60&&S.obj[bi]&&S.obj[bi].k==='mon';k++){S.obj[bi].m.hp=1;S.hero.hp=1e5;round('a');hide()}}
      out.bag=(S.bag.mat||{}).ore||0;A.enterFloor(20);hide();const b2=S.obj.findIndex(x=>x&&x.k==='mon'&&x.m.boss);if(b2>=0){A.fight(b2);for(let k=0;k<60&&S.obj[b2]&&S.obj[b2].k==='mon';k++){S.obj[b2].m.hp=1;S.hero.hp=1e5;round('a');hide()}}
      out.bag20=(S.bag.mat||{}).ore||0;const o0=A.mats().ore;extract();hide();out.home=A.mats().ore-o0;return out});
    ok(r.old.includes('"ore":0')&&r.salv.join()==='1,0,1,0','руда: старое сохранение — руда 0; разбор фиолетовой/оранжевой с глубины даёт 1, мелкой/синей — нет',JSON.stringify(r));
    ok(r.c5.includes('"ore":3')&&!r.pay2&&r.pay3,'руда: ступень +5 стоит 3 руды, без неё — нельзя',JSON.stringify(r));
    ok(r.bi>=0&&r.bag===1&&r.bag20===1&&r.home===1,'руда: Страж 25-го — +1 в рюкзак, Страж 20-го — нет; при выходе руда в лагере',JSON.stringify(r));await done(p,'руда')}

  // 30bh0. Стена пепла нарисована там же, где действует правило (ошибка с записи владельца 2026-12-22: правило — зал, рисунок — ромб в 5 шагов)
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),zz=ms=>new Promise(r=>setTimeout(r,ms));startRaid();
      let seed=12345;const R0=Math.random;Math.random=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
      let ok=false;for(let k=0;k<40&&!ok;k++){S.dun='crypt';A.enterFloor(5);const bi=S.obj.findIndex(x=>x&&x.k==='mon'&&x.m.boss);ok=bi>=0&&!!S.obj[bi].m.ar}Math.random=R0;if(!ok)return{nohall:1};
      const [W,H]=A.WH(),bi=S.obj.findIndex(x=>x&&x.k==='mon'&&x.m.boss),m=S.obj[bi].m,d=bfs(S.t,m.post),D4=[[1,0],[-1,0],[0,1],[0,-1]];
      const sides=f=>{let c=0;for(let q=0;q<W*H;q++){if(!f(q))continue;const x=q%W,y=(q/W)|0;for(const[dx,dy]of D4){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const n=Y*W+X;if(!S.t[n]&&!f(n))c++}}return c};
      const rule=sides(q=>A.arIn(q)),rhomb=sides(q=>d[q]>=0&&d[q]<=5);
      let best=-1,bd=-1;for(let q=0;q<W*H;q++){S.seen[q]=2;if(A.arIn(q)&&!S.obj[q]&&d[q]>bd){bd=d[q];best=q}}
      S.px=best%W;S.py=(best/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;S.arOk=S.floor;arEnter();await zz(1800);
      const seen=new Set(),P=CanvasRenderingContext2D.prototype,f0=P.fillRect;P.fillRect=function(x,y,w,h){if(String(this.fillStyle).startsWith('rgba(240, 90, 40'))seen.add([x,y,w,h].map(v=>Math.round(v)).join(','));return f0.call(this,x,y,w,h)};
      await zz(400);P.fillRect=f0;return{rule,rhomb,drawn:seen.size,far:bd}});
    ok(!r.nohall&&r.rule!==r.rhomb&&r.far>5,'стена пепла: проверка на зале, где правило и ромб расходятся',JSON.stringify(r));
    ok(r.drawn===r.rule,'стена пепла: нарисована ровно по границе зала, где действует правило',JSON.stringify(r));await done(p,'рисунок стены пепла')}
  // 30bh. Зал Стража: на рубеже Стража комната с лестницей — зал 7×7, круг пепла — сам зал (не коридоры); в зале нет других врагов и вещей; рубеж связный
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),out={n:0,hall:0,bad:[]};startRaid();
      for(let k=0;k<160;k++){S.dun=['crypt','cave','swamp','forge'][k%4];const f=[5,10,15,20][k%4];A.enterFloor(f);const [W,H]=A.WH();out.n++;
        const bi=S.obj.findIndex(x=>x&&x.k==='mon'&&x.m.boss);if(bi<0){out.bad.push('noboss');continue}const r=S.obj[bi].m.ar;if(!r)continue;out.hall++;
        if(r.w!==7||r.h!==7)out.bad.push('size');let open=0,inn=0,other=0,corr=0;
        for(let q=0;q<W*H;q++){const x=q%W,y=(q/W)|0,inside=x>=r.x&&x<r.x+7&&y>=r.y&&y<r.y+7;if(inside&&!S.t[q]){open++;if(S.obj[q]&&q!==bi&&q!==S.ey*W+S.ex)other++}if(A.arIn(q)){inn++;if(!inside)corr++}}
        if(open!==49||inn!==49||corr||other)out.bad.push(JSON.stringify({open,inn,corr,other}));
        if(!A.arIn(bi)||!A.arIn(S.ey*W+S.ex))out.bad.push('post');
        // связность: все проходимые клетки достижимы от героя
        const seen=new Uint8Array(W*H),st=[S.py*W+S.px];seen[st[0]]=1;while(st.length){const c=st.pop();for(const d of [1,-1,W,-W]){const q=c+d;if(q>=0&&q<W*H&&!seen[q]&&!S.t[q]&&!(S.obj[q]&&({chest:1,lchest:1,brazier:1,altar:1})[S.obj[q].k])){seen[q]=1;st.push(q)}}}
        let lost=0;for(let q=0;q<W*H;q++)if(!S.t[q]&&!seen[q]&&!(S.obj[q]&&({chest:1,lchest:1,brazier:1,altar:1,trap:1})[S.obj[q].k]))lost++;if(lost)out.bad.push('lost'+lost)}
      return out});
    ok(r.hall>=r.n*.85&&!r.bad.length,'зал Стража: 7×7 почти всегда, круг пепла — ровно зал, без чужих врагов и вещей, рубеж связный',JSON.stringify(r));await done(p,'зал Стража')}

  // 30bi. Второй палец: пока первый ведёт героя по экрану, касание кнопки зелья срабатывает (раньше телефон не давал «нажатия»); обычное касание — одно зелье
  {const ctx=await b.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
    await p.goto(URL);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1,"potcoach":1,"tktip":1,"ctlpick":1}')});await p.reload();await p.waitForTimeout(300);
    await p.evaluate(()=>{newRun();const A=__ash,S=A.S();S.home.mf=1;document.getElementById('title').hidden=true;S.home.potions=3;startRaid();S.dun='crypt';A.enterFloor(3);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);S.hero.hp=10;hud()});await p.waitForTimeout(200);
    const cdp=await ctx.newCDPSession(p);const bx=async s=>{const r=await p.locator(s).boundingBox();return{x:r.x+r.width/2,y:r.y+r.height/2}};const cv=await bx('#cv'),pot=await bx('#qpot');const T=(type,tp)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:tp});
    await T('touchStart',[{x:cv.x,y:cv.y,id:1}]);for(let i=1;i<=6;i++){await T('touchMove',[{x:cv.x+i*8,y:cv.y,id:1}]);await p.waitForTimeout(30)}
    await T('touchStart',[{x:cv.x+48,y:cv.y,id:1},{x:pot.x,y:pot.y,id:2}]);await p.waitForTimeout(40);await T('touchEnd',[{x:cv.x+48,y:cv.y,id:1}]);await T('touchEnd',[]);await p.waitForTimeout(300);
    const r1=await p.evaluate(()=>__ash.S().hero.potions);
    await p.evaluate(()=>{__ash.S().pcdT=0});await T('touchStart',[{x:pot.x,y:pot.y,id:3}]);await T('touchEnd',[]);await p.waitForTimeout(600);const r2=await p.evaluate(()=>__ash.S().hero.potions);
    ok(r1===2&&r2===1,'второй палец: зелье пьётся, пока первый палец ведёт героя; одно касание — одно зелье',JSON.stringify({r1,r2}));ok(!p.errs.length,'второй палец: без ошибок JS',p.errs.join(' | '));await ctx.close()}

  // 30bj. Рубеж Стража: в бою (стена пепла) шаг на лестницу без окна «запечатана»; после победы у лестницы есть «Наверх»
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),out={};const zz=t=>new Promise(f=>setTimeout(f,t));startRaid();S.dun='crypt';let [W,H]=[0,0];
      for(let k=0;k<20;k++){A.enterFloor(5);[W,H]=A.WH();const b=S.obj.findIndex(x=>x&&x.k==='mon'&&x.m.boss);if(b>=0&&S.obj[b].m.ar)break}
      ['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);const bi=S.obj.findIndex(x=>x&&x.k==='mon'&&x.m.boss);
      let st=-1;for(const z of [1,-1,W,-W]){const q=S.ey*W+S.ex+z;if(!S.t[q]&&!S.obj[q]&&A.arIn(q)){st=q;break}}
      S.px=st%W;S.py=(st/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;S.arOk=S.floor;arEnter();out.on=A.arOn();go(S.ex,S.ey);await zz(400);out.quiet=document.getElementById('dlg').hidden;
      S.obj[bi]=null;S.sealed=false;S.arena=0;['#dlg'].forEach(s=>document.querySelector(s).hidden=true);askExit();out.btn=[...document.querySelectorAll('#dK button')].map(b=>b.textContent).join('|');
      [...document.querySelectorAll('#dK button')].find(b=>b.textContent==='Наверх').click();await zz(100);out.mode=S.mode;
      return out});
    ok(r.on&&r.quiet,'рубеж Стража: в бою шаг на лестницу — без окна «Лестница запечатана»',JSON.stringify(r));
    ok(/Наверх/.test(r.btn)&&r.mode==='road','рубеж Стража: после победы у лестницы — «Наверх» (к Воротам фронта)',JSON.stringify(r));await done(p,'лестница на рубеже Стража')}

  // 30bk. Кланы: в крипте роль «мышь» — гоблин-трупоед (облик и имя), числа те же; в других подземельях пока прежние враги
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),out={};startRaid();const bat=A.MON().find(x=>x.id==='bat');
      S.dun='crypt';const R0=Math.random;Math.random=()=>.3;const a=mkMon(bat,2);Math.random=()=>.3;S.dun='cave';const b=mkMon(bat,2);Math.random=R0;
      out.crypt=[a.name,a.sk,a.id];out.cave=[b.name,b.sk||'',b.id];out.same=a.hp===b.hp&&a.min===b.min&&a.mx===b.mx&&a.def===b.def&&a.xp===b.xp&&a.gold===b.gold;
      const c=document.createElement('canvas');c.width=c.height=100;portrait(c,'gob',monV(a));const d=c.getContext('2d').getImageData(0,0,100,100).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;out.drawn=n>500;return out});
    ok(r.crypt[0]==='Гоблин-трупоед'&&r.crypt[1]==='gob'&&r.crypt[2]==='bat'&&r.cave[0]==='Кровавая мышь'&&!r.cave[1]&&r.same&&r.drawn,'кланы: в крипте мышь стала гоблином-трупоедом (рисунок есть), числа роли те же; в пещерах — прежняя мышь',JSON.stringify(r));await done(p,'кланы')}

  // 30bl. Зоны облика: каждые 5 рубежей своя кожа (6 зон до 30-го), дальше пепельные круги (те же зоны темнее, тлеющие трещины); у прочих врагов — прежние ступени
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),out={};startRaid();const bat=A.MON().find(x=>x.id==='bat');S.dun='crypt';
      const g=f=>{const m=mkMon(bat,f);m.f=f;return m};out.zt=[1,5,6,10,26,30,31,36,61,91,200].map(f=>+monV(g(f)).split('.')[0]);
      out.v=[monV(g(3)).split('.')[0],monV(g(8)).split('.')[0],monV(g(40)).split('.')[0]];
      out.s1=monSigns(g(3));out.s40=monSigns(g(40));S.dun='cave';out.cave=monV(g(8)).split('.')[0]===monV(g(9)).split('.')[0]&&monV(g(8)).split('.')[0]!==monV(g(1)).split('.')[0];
      const c=document.createElement('canvas');c.width=c.height=100;portrait(c,'gob',monV(g(95)));const d=c.getContext('2d').getImageData(0,0,100,100).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;out.drawn=n>500;return out});
    ok(JSON.stringify(r.zt)==='[0,0,1,1,5,5,10,11,20,30,33]'&&r.v.join()==='0,1,11'&&r.cave&&r.drawn,'зоны: 6 зон по 5 рубежей, после 30-го — пепельные круги (до 3-го); гоблин берёт зону, рисунок есть',JSON.stringify(r));
    ok(r.s1.includes('болотная кожа')&&!r.s1.includes('тлеющие')&&r.s40.includes('тлеющие трещины'),'зоны: в описании врага — кожа зоны, в пепельном круге — тлеющие трещины',JSON.stringify(r));await done(p,'зоны')}

  // 30bm. Тварь и стена пепла: пока стена поднята, Твари рождаются только снаружи круга; без стены — где угодно рядом
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),[W,H]=A.WH(),out={in:0,out:0,in0:0,tries:0};startRaid();S.dun='crypt';
      for(let k=0;k<12&&out.tries<1;k++){A.enterFloor(5);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
        let b=-1;for(let i=0;i<W*H;i++)if(S.obj[i]&&S.obj[i].k==='mon'&&S.obj[i].m.boss)b=i;if(b<0||!S.obj[b].m.ar)continue;const ar=S.obj[b].m.ar;out.tries++;
        let st=-1;for(let q=0;q<W*H&&st<0;q++){if(!A.arIn(q)||S.obj[q]||S.t[q])continue;const d=bfs(S.t,q);for(let i=0;i<W*H;i++)if(d[i]>=3&&d[i]<=6&&!S.obj[i]&&!A.arIn(i)){st=q;break}}if(st<0){out.tries--;continue}S.px=st%W;S.py=(st/W)|0;const clr=()=>{for(let i=0;i<W*H;i++)if(S.obj[i]&&S.obj[i].k==='mon'&&S.obj[i].m.id==='horror')S.obj[i]=null;S.chasers=A.CH().filter(c=>S.obj[c.n])};
        const run=(on,key)=>{S.arena=on;for(let j=0;j<60;j++){S.hzGap=0;clr();spawnHorror();for(let i=0;i<W*H;i++)if(S.obj[i]&&S.obj[i].m&&S.obj[i].m.id==='horror')out[A.arIn(i)?key:'out']++}};
        run(1,'in');out.wallOn=A.arOn();run(0,'in0');clr()}
      return out});
    ok(r.tries&&r.wallOn&&r.in===0&&r.out>0,'тварь: пока стоит стена пепла, рождается только снаружи круга',JSON.stringify(r));
    ok(r.in0>0,'тварь: без стены может родиться и в зале (проверка, что опыт настоящий)',JSON.stringify(r));await done(p,'тварь и стена')}

  // 30bn. Гибель гоблина: рисуется гоблином (не мышью), на 21+ рубеже без ошибок; голова легенды — «Гоблин-трупоед»
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),[W,H]=A.WH(),out={};startRaid();S.dun='crypt';A.enterFloor(22);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const bat=A.MON().find(x=>x.id==='bat'),m=mkMon(bat,22);m.legend=1;m.f=22;let n=-1;for(let i=0;i<W*H;i++)if(!S.t[i]&&!S.obj[i]&&Math.abs(i%W-S.px)+Math.abs(((i/W)|0)-S.py)===1){n=i;break}
      S.obj[n]={k:'mon',m};mfWin(n);await new Promise(f=>setTimeout(f,700));const d=A.FX().find(f=>f.k==='death');out.death=d?[d.id,d.kind]:null;
      const hd=(S.bag.heads||[]).slice(-1)[0];out.head=hd?[hd.id,troName(hd)]:null;return out});
    ok(r.death&&r.death[0]==='gob'&&r.death[1]==='fall'&&r.head&&r.head[0]==='gob'&&r.head[1].includes('Гоблин-трупоед'),'гибель гоблина: падает гоблин, а не мышь; голова легенды подписана «Гоблин-трупоед»',JSON.stringify(r));await done(p,'гибель гоблина')}

  // 30bo. Гоблин-резак: в крипте роль «паук» — резак (облик, имя), числа те же; в пещерах паук прежний; элита — повязка в приметах
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),out={};startRaid();const sp=A.MON().find(x=>x.id==='spider');
      S.dun='crypt';const R0=Math.random;Math.random=()=>.3;const a=mkMon(sp,4);Math.random=()=>.3;S.dun='cave';const b=mkMon(sp,4);Math.random=R0;
      out.crypt=[a.name,a.sk,a.id];out.cave=[b.name,b.sk||'',b.id];out.same=a.hp===b.hp&&a.min===b.min&&a.mx===b.mx&&a.def===b.def&&a.xp===b.xp&&a.gold===b.gold;
      S.dun='crypt';a.f=4;a.elite=A.AFX()[1][0];out.sign=monSigns(a);
      const c=document.createElement('canvas');c.width=c.height=100;portrait(c,'cut',monV(a));const d=c.getContext('2d').getImageData(0,0,100,100).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;out.drawn=n>500;return out});
    ok(r.crypt[0]==='Гоблин-резак'&&r.crypt[1]==='cut'&&r.crypt[2]==='spider'&&r.cave[0]==='Пещерный паук'&&!r.cave[1]&&r.same&&r.drawn,'кланы: в крипте паук стал гоблином-резаком, числа роли те же; в пещерах — прежний паук',JSON.stringify(r));
    ok(r.sign.includes('красные глаза и повязка — бешенство')&&r.sign.includes('болотная кожа'),'резак: в приметах — кожа зоны и цвет повязки элиты',JSON.stringify(r));await done(p,'резак')}

  // 30bp. Трофеи: Страж — эпическая за первую победу, повторно — редкая (эпическая ~15%); элита роняет вещь ~40% случаев
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),[W,H]=A.WH(),out={};startRaid();S.dun='crypt';A.enterFloor(5);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const got=()=>{flushPend();const L=S.bag.items.splice(0).map(it=>it.r||0);if(S.bag.mat&&Object.values(S.bag.mat).some(v=>v>0)){L.push('m');S.bag.mat={}}for(let i=0;i<W*H;i++){const o=S.obj[i];if(o&&o.k==='loot'&&o.L&&(o.L.t==='gear'||o.L.t==='mat')){L.push(o.L.t==='mat'?'m':o.L.it.r||0);S.obj[i]=null}}return L};got();
      const kill=(id,el)=>{let n=-1;for(let i=0;i<W*H;i++)if(!S.t[i]&&Math.abs(i%W-S.px)+Math.abs(((i/W)|0)-S.py)===1){n=i;break}
        const m=mkMon(A.MON().find(x=>x.id===id),S.floor);if(id==='boss')m.boss=1;else{delete m.elite;if(el){A.AFX()[0][2](m);m.elite=A.AFX()[0][0]}}m.legend=0;m.deep=0;S.obj[n]={k:'mon',m};mfWin(n);const g=got();if(S.obj[n]&&S.obj[n].k!=='loot')S.obj[n]=null;document.querySelector('#dlg').hidden=true;return g};
      S.home.bg={};out.first=kill('boss');const rep=[];for(let i=0;i<200;i++)rep.push(...kill('boss'));out.rep=[rep.length,rep.filter(x=>x===2).length,rep.filter(x=>x!==1&&x!==2).length];
      A.enterFloor(8);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);let el=0,elm=0;for(let i=0;i<400;i++){const g=kill('skel',1);if(g.length)el++;if(g.includes('m'))elm++}out.el=el/400;out.elm=elm/400;
      return out});
    ok(r.first.length===1&&r.first[0]===2,'трофей Стража: первая победа — эпическая вещь',JSON.stringify(r));
    ok(r.rep[0]===200&&r.rep[2]===0&&r.rep[1]>=12&&r.rep[1]<=50,'трофей Стража: повторные победы — редкая, эпическая примерно в 15% случаев',JSON.stringify(r));
    ok(r.el>=.3&&r.el<=.5&&r.elm>.05,'трофей элиты: вещь или материалы вместо неё — примерно в 40% случаев (шаг 2)',JSON.stringify(r));await done(p,'трофеи')}

  // 30bq. Мощь вещи: число на надетых, на складе «Новое»; в карточке и в кузнице «Мощи» нет (шаг 2 — убрана из сравнения)
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),o=S.home,h=S.hero,out={};const zz=t=>new Promise(f=>setTimeout(f,t));
      o.stash.length=0;const w1=A.makeItem('w',1,0,0,1);w1.atk=4;wear(w1,x=>o.stash.push(x));const w2=A.makeItem('w',3,0,0,3);w2.atk=10;delete w2.two;o.stash.push(w2);
      renderHome();document.querySelector('[data-tab=gear]').click();await zz(100);
      out.grid=[...document.querySelectorAll('.sgrid .sc .tg')].map(x=>x.textContent);out.worn=[...document.querySelectorAll('.pslot .pwb')].map(x=>x.textContent);
      itemCard('s:0');out.card=document.querySelector('#isheet table.cmp').textContent.replace(/\s+/g,' ');document.getElementById('isheet').remove();
      o.mat={scale:9,moon:0,soul:0,heart:0};document.querySelector('[data-tab=hub]').click();await zz(50);document.querySelector('[data-tab=smith]').click();await zz(100);
      out.smith=/мощь/i.test(document.getElementById('homeBody').textContent);return out});
    ok(r.grid[0]==='Новое'&&!r.worn.length,'мощь: на надетом числа нет (шаг 2), на складе — метка «Новое»',JSON.stringify(r));
    ok(!/Мощь/.test(r.card)&&/Урон/.test(r.card),'карточка: сравнение по урону, без строки «Мощь»',JSON.stringify(r));
    ok(!r.smith,'кузница: без «мощь N → M»',JSON.stringify(r));await done(p,'мощь вещи')}

  // 30br. Броня и щиты (2026-12-20): материалы и виды щитов при выпадении, уникальные с постоянным материалом, перенос старых вещей,
  //       доли свойств, формула брони от рубежа, баклер готовит «Толчок» раз за «Оборону», «лучше» и «хлам» убраны, метка «Новое», подбор — только на пустое место
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),o=S.home,h=S.hero,out={},zz=t=>new Promise(f=>setTimeout(f,t));
      const L=[];for(let i=0;i<300;i++)for(const t of ['a','h','b','s'])L.push(A.makeItem(t,2,0));
      out.mats=['c','l','p'].map(m=>L.filter(x=>x.mt===m).length);out.sk=['b','r','t'].map(k=>L.filter(x=>x.sk===k).length);out.nw=L.every(x=>x.nw&&x.mv);
      out.unq=[A.makeItem('a',3,3,1).mt,A.makeItem('a',3,3,0).mt,A.makeItem('s',3,3,2).sk,A.makeItem('s',3,3,0).sk];
      // перенос: старый доспех — латы (броня ×1,2, название прежнее), старый баклер — блок и броня ×0,7, заточка сохраняется
      const oa={type:'a',t:2,r:0,v:1,nm:0,m:0,arm:10,hp:20,name:'Старая кольчуга',up:2,b0:{arm:8,hp:16}},os={type:'s',t:2,r:0,v:1,nm:0,m:0,arm:5,blk:20,name:'Старый баклер'};
      locItem(oa);locItem(os);locItem(oa);out.mig=[oa.mt,oa.lg,oa.arm,oa.b0.arm,oa.up,oa.name,os.sk,os.blk,os.arm];
      // доли: доспех ½, шлем ¼, обувь ¼
      const mk=(t,m)=>{let it;do{it=A.makeItem(t,2,0)}while(it.mt!==m);return it},ms=k=>{let it;do{it=A.makeItem('s',2,0)}while(it.sk!==k);return it};
      ['weapon','shield','helmet','armor','boots'].forEach(k=>h[k]=null);h.weapon=A.makeItem('w',1,0,0);
      const cd0=A.tkCdMsOf('lunge'),dg0=A.dgV(),hp0=A.mhp();
      h.armor=mk('a','c');h.helmet=mk('h','c');out.share=A.armM().c;out.cd=Math.round(A.tkCdMsOf('lunge')/cd0*1000)/1000;
      h.armor=mk('a','l');h.helmet=null;out.dg=Math.round((A.dgV()-dg0)*100);
      h.armor=null;out.hpBase=A.mhp();h.armor=mk('a','p');out.hpK=1;const ar=h.armor;h.armor=null;const hpN=A.mhp();h.armor=ar;out.hpK=Math.round(A.mhp()/(hpN+ar.hp)*1000)/1000;h.armor=null;
      h.shield=ms('b');out.shB=Math.round(A.tkCdMsOf('guard')/(15000)*100);h.shield=ms('t');out.shT=Math.round(A.tkCdMsOf('guard')/15000*100);h.shield=null;
      out.red=[A.armRed(100,24),A.armRed(100,48),A.armRed(1e5,24)].map(x=>Math.round(x*1000)/1000);
      // баклер: удар в «Обороне» готовит «Толчок» — раз за одну «Оборону»; с круглым щитом — нет
      startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);S.obj.forEach((q,i)=>{if(q&&q.k==='mon')S.obj[i]=null});
      const [W]=A.WH();h.mx={shield:A.mxTot(25),sword:A.mxTot(5)};h.shield=ms('b');h.hp=A.mhp();
      const P=S.py*W+S.px;let fq=-1;for(const[dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const q=P+dy*W+dx;if(!S.t[q]&&!S.obj[q]){fq=q;break}}
      const m={id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:3,mx:3,def:0,xp:1,gold:1};S.obj[fq]={k:'mon',m};S.seen[fq]=2;mfAggro(fq);
      const shR=ms('r'),R0=Math.random;Math.random=()=>.5;S.tcd=S.tcd||{};
      out.gu=techUse('guard');S.tcd.bash=Date.now()+9000;mfEnemyHit(fq,S.obj[fq]);const r1=S.tcd.bash===0;S.tcd.bash=Date.now()+9000;mfEnemyHit(fq,S.obj[fq]);const r2=S.tcd.bash===0;
      h.shield=shR;S.tcd.guard=0;techUse('guard');S.tcd.bash=Date.now()+9000;mfEnemyHit(fq,S.obj[fq]);const r3=S.tcd.bash===0;Math.random=R0;out.bk=[r1,r2,r3];
      // подбор в вылазке: на пустое место надевается, на занятое — в рюкзак
      const SL=['weapon','shield','helmet','armor','boots'],keep=SL.map(k=>h[k]);SL.forEach(k=>h[k]=null);const nb=S.bag.items.length;gear(0);const worn1=SL.some(k=>h[k])&&S.bag.items.length===nb;SL.forEach((k,i)=>h[k]=keep[i]||A.makeItem(k==='weapon'?'w':k==='shield'?'s':k[0],1,0,0));gear(0);out.pick=[worn1,S.bag.items.length===nb+1];
      return out});
    ok(r.mats.every(n=>n>240&&n<360)&&r.sk.every(n=>n>65&&n<135)&&r.nw,'броня: материал (⅓) и вид щита (⅓) — поровну, новые вещи с меткой «Новое»',JSON.stringify(r.mats.concat(r.sk)));
    ok(JSON.stringify(r.unq)==='["c","l","b","t"]','броня: уникальные — постоянный материал («Пепельный саван» — ткань, «Око бури» — баклер)',JSON.stringify(r.unq));
    ok(JSON.stringify(r.mig)===JSON.stringify(['p',1,12,10,2,'Старая кольчуга','b',14,4]),'броня: старый доспех — латы ×1,2 (и заточка), название прежнее, повторно не умножается; старый баклер ×0,7',JSON.stringify(r.mig));
    ok(r.share===.75&&Math.abs(r.cd-(1-.15*.75))<.002&&r.dg===6&&Math.abs(r.hpK-1.05)<.01,'броня: доли ½+¼; ткань −15% перезарядки, кожа +12% уворота, латы +10% здоровья — по доле',JSON.stringify([r.share,r.cd,r.dg,r.hpK]));
    ok(r.shB===70&&r.shT===130,'щиты: баклер — приёмы щита −30%, башенный +30%',JSON.stringify([r.shB,r.shT]));
    ok(r.red[0]===.8&&r.red[1]===.619&&r.red[2]===.85,'броня: формула от рубежа врага, потолок 85%',JSON.stringify(r.red));
    ok(r.gu&&JSON.stringify(r.bk)==='[true,false,false]','баклер: удар в «Обороне» готовит «Толчок» — один раз; круглый щит — нет',JSON.stringify([r.gu,r.bk]));
    ok(JSON.stringify(r.pick)==='[true,true]','подбор: на пустое место надевается, на занятое — в рюкзак',JSON.stringify(r.pick));
    await done(p,'броня и щиты')}

  // 30bs. Поднятый скелет: в крипте роль «костяной страж» — поднятый скелет (облик, имя), числа те же; в пещерах прежний; гибель — рассыпается костями
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S(),out={};startRaid();const sk=A.MON().find(x=>x.id==='skel');
      S.dun='crypt';const R0=Math.random;Math.random=()=>.3;const a=mkMon(sk,4);Math.random=()=>.3;S.dun='cave';const b=mkMon(sk,4);Math.random=R0;
      out.crypt=[a.name,a.sk,a.id];out.cave=[b.name,b.sk||'',b.id];out.same=a.hp===b.hp&&a.min===b.min&&a.mx===b.mx&&a.def===b.def&&a.xp===b.xp&&a.gold===b.gold;
      S.dun='crypt';a.f=12;a.elite=A.AFX()[2][0];out.sign=monSigns(a);
      const c=document.createElement('canvas');c.width=c.height=100;portrait(c,'rsk',monV(a));const d=c.getContext('2d').getImageData(0,0,100,100).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;out.drawn=n>400;return out});
    ok(r.crypt[0]==='Поднятый скелет'&&r.crypt[1]==='rsk'&&r.crypt[2]==='skel'&&r.cave[0]==='Костяной страж'&&!r.cave[1]&&r.same&&r.drawn,'кланы: в крипте костяной страж стал поднятым скелетом, числа роли те же; в пещерах — прежний',JSON.stringify(r));
    ok(r.sign.includes('зелёные глаза и роспись — живучесть')&&r.sign.includes('охристые кости'),'скелет: в приметах — кости зоны и роспись элиты',JSON.stringify(r));await done(p,'поднятый скелет')}

  // 30bt. Монеты «корнем» после 5-го рубежа (до 5-го — как было); стрелы в лавке дорожают «корнем», зелья и еда — как раньше
  {const p=await fresh();const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),o=S.home,out={};const zz=t=>new Promise(f=>setTimeout(f,t));
      const gain=f=>{startRaid();S.dun='crypt';enterFloor(f);const a=[];for(let i=0;i<30;i++){const g0=S.bag.gold;trapReward('darts');a.push(S.bag.gold-g0)}return[Math.min(...a),Math.max(...a)]};
      out.f3=gain(3);out.f100=gain(100);
      S.mode='home';o.best=120;o.bd={crypt:120};renderHome();document.querySelector('[data-tab=shop]').click();await zz(100);
      out.rows=[...document.querySelectorAll('.row')].map(x=>x.textContent.replace(/\s+/g,' '));return out});
    ok(r.f3[0]>=14&&r.f3[1]<=29,'корень: до 5-го рубежа монеты как раньше',JSON.stringify(r.f3));
    ok(r.f100[0]>=95&&r.f100[1]<=205,'корень: на 100-м рубеже ~четверть прежнего (было 433–867)',JSON.stringify(r.f100));
    const row=k=>r.rows.find(x=>x.includes(k))||'';
    ok(/114/.test(row('Стрелы'))&&!/542/.test(row('Стрелы')),'корень: стрелы при рекорде 120 — 114, не 542',row('Стрелы'));
    ok(/1805/.test(row('Зелье лечения')),'корень: зелье при рекорде 120 — как раньше (1805)',row('Зелье лечения'));
    ok(/1083/.test(row('Паёк')),'корень: еда при рекорде 120 — как раньше (1083)',row('Паёк'));await done(p,'монеты корнем')}

  // 30bu. Автоатака с остановки: стоишь — бьёшь сам заметивших врагов; спящих не трогает; на ходу не стреляет; «Удар» на ходу останавливает героя
  {const p=await fresh({mf:1,auto:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;const zz=t=>new Promise(f=>setTimeout(f,t));
      const arena=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1},x||{})};return S.obj[n]};
      wear(o.stash.splice(o.stash.findIndex(x=>x.type==='w'&&x.v===3),1)[0],x=>o.stash.push(x));startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);out.wk=A.wKind();
      arena();S.arrows=30;const a=mon(8*W+11,{agg:1});await zz(1500);out.agg=30-S.arrows;
      arena();S.arrows=30;mon(8*W+11);await zz(1500);out.sleep=30-S.arrows;
      arena();S.arrows=30;mon(8*W+10,{agg:1});window.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft'}));await zz(450);out.walk=30-S.arrows;out.walked=S.px!==8;
      const sh0=S.arrows;out.btn=mfAtk();await zz(60);out.btnShot=sh0-S.arrows;const px=S.hx;await zz(300);out.still=Math.abs(S.hx-px)<.01;window.dispatchEvent(new KeyboardEvent('keyup',{key:'ArrowLeft'}));
      return out});
    ok(r.wk==='bow'&&r.agg>=2,'автоатака: лучник стоит — сам стреляет в заметившего врага',JSON.stringify(r));
    ok(r.sleep===0,'автоатака: в не заметившего врага не стреляет (скрытность цела)',JSON.stringify(r));
    ok(r.walk===0&&r.walked,'автоатака: на ходу не стреляет',JSON.stringify(r));
    ok(r.btn&&r.btnShot===1&&r.still,'«Удар» на ходу: герой остановился и выстрелил',JSON.stringify(r));await done(p,'автоатака')}
  {const p=await fresh({mf:1,auto:1});const r=await p.evaluate(async()=>{const A=__ash,out={};const S=A.S(),[W,H]=A.WH();const zz=t=>new Promise(f=>setTimeout(f,t));startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);out.wk=A.wKind();
      for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;
      S.obj[8*W+9]={k:'mon',m:{id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1,agg:1}};await zz(1500);out.dmg=9999-S.obj[8*W+9].m.hp;return out});
    ok(r.wk!=='bow'&&r.dmg>0,'автоатака: ближний бой — стоишь рядом с напавшим, бьёшь сам',JSON.stringify(r));await done(p,'автоатака ближний бой')}

  // 30by. Видимость цели: автоатака бьёт только врагов на экране (ушла цель за край — берёт видимую); враг за экраном — не «ближайшая цель»;
  //       посох стреляет только в свете факела; «Зоркий глаз» и стрелка к цели за экраном рисуются без ошибок
  {const p=await fresh({mf:1,auto:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),o=S.home;o.mf=1;let W,H;const zz=t=>new Promise(f=>setTimeout(f,t));
      const arena=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1},x||{})};return S.obj[n]};
      wear(o.stash.splice(o.stash.findIndex(x=>x.type==='w'&&x.v===3),1)[0],x=>o.stash.push(x));startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);[W,H]=A.WH();
      S.hero.mx.bow=1e7;arena();await zz(300);out.W=W;out.r=A.mLvl('bow');out.geo={near:onScr(8*W+10),far:!onScr(8*W+15)};
      // цель за краем: автоатака её отпускает и стреляет в видимого
      const fn=8*W+15,vn=10*W+8,a=mon(fn,{agg:1}),b=mon(vn,{agg:1});out.can=bowSee(fn);out.ha0=a.m.hp;mfTap(fn);out.tap=out.ha0-a.m.hp;await zz(80);
      const ha=a.m.hp,hb=b.m.hp;S.arrows=30;await zz(1500);out.off={far:ha-a.m.hp,vis:hb-b.m.hp,near:mfNearest(true)===vn};
      // только цель за краем — герой не стреляет сам, стрелка к цели рисуется
      S.obj[vn]=null;S.arrows=30;await zz(1200);out.alone=30-S.arrows;
      // посох — только в свете: факел 20 (свет 2) — на 3 клетках не видит, факел 100 — видит
      arena();mon(8*W+11);S.torch=20;out.staff=[staffSee(8*W+11)];S.torch=100;out.staff.push(staffSee(8*W+11));
      // «Зоркий глаз»: лук видит врага в темноте за светом
      arena();S.torch=20;mon(8*W+12);out.keen=bowSee(8*W+12);await zz(200);
      return out});
    ok(r.geo.near&&r.geo.far,'видимость: рядом — на экране, далеко — нет',JSON.stringify(r.geo));
    ok(r.can&&r.off.far===0&&r.off.vis>0&&r.off.near,'автоатака: цель ушла за край экрана — герой стреляет в видимого врага, а не вслепую',JSON.stringify(r.off));
    ok(r.alone===0,'автоатака: если видна только цель за краем — сам не стреляет',JSON.stringify(r));
    ok(r.staff[0]===false&&r.staff[1]===true,'посох: стреляет только в свете факела',JSON.stringify(r.staff));
    ok(r.keen===true,'лук: «Зоркий глаз» по-прежнему видит врага в темноте на дальность выстрела',JSON.stringify(r));
    await done(p,'видимость цели')}
  // 30bz. Жаровня: зажёг факел — жаровня становится золой на полу (не предмет): путь тапом идёт насквозь, враги проходят
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),out={};const zz=t=>new Promise(f=>setTimeout(f,t));startRaid();S.dun='crypt';A.enterFloor(2);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const[W]=A.WH();S.obj.forEach((o,i)=>{if(o&&o.k==='mon')S.obj[i]=null});S.chasers=[];await zz(60);
      let line=null;for(let P=0;P<S.t.length&&!line;P++){if(S.t[P]||S.obj[P])continue;for(const d of [1,-1,W,-W]){const c=[P+d,P+2*d];if(c.every(x=>x>=0&&!S.t[x]&&!S.obj[x])){line=c;S.px=P%W;S.py=(P/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;S.seen[P]=2;break}}}
      if(!line)return {err:'нет прямой'};line.forEach(x=>S.seen[x]=2);const q=line[0];S.obj[q]={k:'brazier'};S.torch=20;
      out.blockBefore=!tapPath(line[1])||!tapPath(line[1]).includes(q);
      A.walk(q);await zz(30);out.after={torch:S.torch,obj:S.obj[q],ash:S.dec[q]===99,msg:/зола/.test(document.getElementById('msg').textContent)};
      {const P=2*q-line[1];S.px=P%W;S.py=(P/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;const pp=tapPath(line[1]);out.through=!!pp&&pp.includes(q)}
      return out});
    ok(!r.err&&r.blockBefore&&r.after.torch>=53&&r.after.obj===null&&r.after.ash&&r.after.msg,'жаровня: зажёг факел (+35) — жаровня стала золой, это не предмет',JSON.stringify(r));
    ok(r.through===true,'жаровня: путь тапом идёт сквозь золу',JSON.stringify(r));
    await done(p,'жаровня — зола')}
  // 30ca. Добыча: нажатие на мелочь — герой идёт и берёт сам, без окна; на вещь — карточка; долгое нажатие на мелочь — карточка «что это»; подписи без ошибок
  {const p=await fresh({mf:1});const at=async n=>p.evaluate(n=>{const A=__ash,c=A.cam(),[W]=A.WH(),r=document.getElementById('cv').getBoundingClientRect();return{x:r.left+(n%W+.5)*c.CS-c.camX,y:r.top+(((n/W)|0)+.5)*c.CS-c.camY}},n);
    const setup=await p.evaluate(async()=>{const A=__ash,S=A.S();startRaid();S.dun='crypt';A.enterFloor(3);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);admGymRoom();
      const[W]=A.WH();S.obj.forEach((o,i)=>{if(o&&o.k==='mon')S.obj[i]=null});const P=S.py*W+S.px;for(const d of[1,2,-1,-2,W,2*W]){S.t[P+d]=0;S.obj[P+d]=null} /* в 2 случаях из 45 вещь попадала в стену зала (2026-12-24) */S.obj[P+2]={k:'loot',L:{t:'oil'}};S.obj[P-2]={k:'loot',L:{t:'gear',it:rollItem()}};S.obj[P+2*W]={k:'loot',L:{t:'food'}};S.torch=50;
      await new Promise(r=>setTimeout(r,400));return{P,W}});
    const dlg=()=>p.evaluate(()=>!document.getElementById('dlg').hidden);
    let q=await at(setup.P+2);await p.mouse.click(q.x,q.y);await p.waitForTimeout(80);const d1=await dlg();for(let t=0;t<50&&!(await p.evaluate(P=>!__ash.S().obj[P+2],setup.P));t++)await p.waitForTimeout(100); // ждём, пока дойдёт (до 5 с): путь бывает длиннее, а в полном прогоне страница под нагрузкой (сбой 2026-12-22)
    const took=await p.evaluate(P=>({gone:!__ash.S().obj[P+2],torch:__ash.S().torch}),setup.P);
    q=await at(setup.P-2);await p.mouse.click(q.x,q.y);await p.waitForTimeout(120);const d2=await dlg();await p.evaluate(()=>document.getElementById('dlg').hidden=true);
    const P2=await p.evaluate(()=>{const S=__ash.S(),[W]=__ash.WH();return S.py*W+S.px});q=await at(setup.P+2*setup.W);
    await p.mouse.move(q.x,q.y);await p.mouse.down();await p.waitForTimeout(550);await p.mouse.up();await p.waitForTimeout(100);const d3=await dlg();
    ok(!d1&&took.gone&&took.torch>50,'добыча: нажал на масло — без окна, герой дошёл и взял (факел +25)',JSON.stringify({d1,took}));
    ok(d2,'добыча: нажал на вещь — карточка, чтобы сравнить с надетым',JSON.stringify({d2}));
    ok(d3,'добыча: долгое нажатие на мелочь — карточка «что это»',JSON.stringify({d3,P2}));
    await done(p,'добыча без окна')}
  // 30bv. Кубик d20 «силой»: шанс как прежде (0,3+0,02·Сила−0,1·ступень; Громилы больше нет — таланты 6 школ), 1 — провал, 20 — крит; окно броска → сундук
  {const p=await fresh();const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),h=S.hero,out={bad:[]};const zz=t=>new Promise(f=>setTimeout(f,t));startRaid();S.dun='crypt';['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
    enterFloor(2);S.obj.forEach((o,i)=>{if(o&&o.k==='mon')S.obj[i]=null});S.chasers=[];['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);const r0=Math.random;
    for(const br of [0])for(const str of [5,10,20,30])for(const t of [0,1,2]){h.str=str;h.perks=br?['brute']:[];
      const old=Math.max(.1,Math.min(.9,.3+str*.02-t*.1+(br?.2:0))),nw=forceChance(t);
      if(Math.abs(nw-old)>.001)out.bad.push(`p br${br} s${str} t${t}: ${old}→${nw}`);
      {const cl=forceClean(t),pc=(21-cl)/20,oc=old*(br?.8:.5);if(Math.abs(pc-oc)>.051)out.bad.push(`clean br${br} s${str} t${t}: ${oc}→${pc}`)}
      for(const d of [1,20]){Math.random=()=>(d-1)/20+.01;const x=forceRoll(t);Math.random=r0;if(x.d!==d||(d===1?x.out!=='fail':x.out!=='open'))out.bad.push('d'+d+' '+x.out)}}
    h.perks=[];h.str=5;
    const ui=async d=>{const n=S.obj.findIndex((x,i)=>!x&&!S.t[i]);S.obj[n]={k:'lchest',tier:0};S.picks=0;lockMenu(n);
      const bt=[...document.querySelectorAll('#dlg button')].find(x=>/кубик 13\+/.test(x.textContent));if(!bt)return 'нет кнопки «кубик 13+»: '+document.getElementById('dlg').textContent.slice(0,200);
      Math.random=()=>(d-1)/20+.01;bt.click();Math.random=r0;
      const ov=document.getElementById('forge');if(ov.hidden||!/Нужно выбросить 13\+/.test(ov.textContent))return 'нет окна броска';
      [...ov.querySelectorAll('button')].find(x=>/Бросить/.test(x.textContent)).click();const tr=performance.now();await zz(950);
      const txt=ov.textContent;if(!/Выпало/.test(txt))return 'нет итога за 0,95 с: '+txt;for(let w=0;w<30&&!ov.hidden;w++)await zz(100);if(!ov.hidden)return 'окно броска не закрылось само';const dt=performance.now()-tr;// итог сразу на карте — без сцены рубки и кнопки «Дальше»
      const fx=A.FX().filter(f=>f.k==='cbreak').map(f=>f.big?'big':'small').join(',');
      const loot=S.obj.filter(o=>o&&o.k==='loot').map(o=>o.L.t);S.obj.forEach((o,i)=>{if(o&&o.k==='loot')S.obj[i]=null});
      return {txt,gone:S.obj[n]===null,lock:A.lock(),hidden:ov.hidden,loot:loot.join(','),fx,fast:dt<2600}};
    {/* шум взлома: враг в 2 клетках просыпается и гонится */const Wd=A.W(),q=[S.py*Wd+S.px+2,S.py*Wd+S.px-2,(S.py+2)*Wd+S.px,(S.py-2)*Wd+S.px].find(i=>!S.t[i]&&!S.obj[i]);
      if(q===undefined)out.nz='нет клетки';else{const m=mkMon(A.MON().find(x=>x.id==='skel'),2);m.coward=false;S.obj[q]={k:'mon',m};const c0=A.CH().length;out.nzR=await ui(15);out.nz=A.CH().some(c=>c.n===q)&&A.CH().length>c0&&/Грохот разбудил врагов поблизости: 1/.test(document.getElementById('msg').textContent);S.obj[q]=null;S.chasers=[]}}
    out.crit=await ui(20);out.fail=await ui(1);out.mid=await ui(14);/* Сила 5, простой замок: откроется с 13, цела с 17 → 14 — впритык — впритык: только золото */
    return out});
  ok(!r.bad.length,'кубик: шансы «силой» прежние (открыть и «цела»), 1 — всегда провал, 20 — всегда чисто',JSON.stringify(r.bad));
  ok(/Крит/.test(r.crit.txt)&&r.crit.gone&&!r.crit.lock&&r.crit.hidden&&/gear|mat/.test(r.crit.loot)&&r.crit.fx===''&&r.crit.fast,'кубик: 20 — крит, сундук открыт, вещь цела (или материал — шаг 2б); сразу на карте, без сцены',JSON.stringify(r.crit));
  ok(/Провал/.test(r.fail.txt)&&/Выпало 1 · нужно 13\+, добыча цела — с 17\+/.test(r.fail.txt)&&r.fail.gone&&r.fail.loot===''&&!r.fail.lock&&/big/.test(r.fail.fx)&&r.fail.fast,'кубик: 1 — провал, сундук разлетается щепками прямо на карте, ничего',JSON.stringify(r.fail));
  ok(/Впритык/.test(r.mid.txt)&&r.mid.loot==='gold'&&!r.mid.lock&&/small/.test(r.mid.fx)&&r.mid.fast,'кубик: впритык — только золото, щепки на карте',JSON.stringify(r.mid));
  ok(r.nz===true,'кубик: взлом шумит — враг рядом просыпается',JSON.stringify([r.nz,r.nzR]));
  await done(p,'кубик d20')}

  // 30bw. Ловушки в реальном времени: без окон; капкан держит, дротики оглушают и второй залп бьёт по линии, камнепад — волны 3×3 следом за героем;
  //       бьют и врагов; не убивают; заметил — остановился и получил награду; путь тапом идёт сквозь скрытую и обходит замеченную; капкан не рядом с камнепадом
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),h=S.hero,out={};const zz=t=>new Promise(f=>setTimeout(f,t));
    const go=f=>{startRaid();S.dun='crypt';enterFloor(f);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);S.obj.forEach((o,i)=>{if(o&&(o.k==='mon'||o.k==='trap'))S.obj[i]=null});S.chasers=[];h.hp=A.maxHp()};
    const[W,H]=A.WH(),nb=()=>{const P=S.py*W+S.px;return[P+1,P-1,P+W,P-W].find(q=>!S.t[q]&&!S.obj[q])},r0=Math.random,noNotice=()=>{Math.random=()=>.999};
    const dlgOpen=()=>!document.getElementById('dlg').hidden;
    // капкан
    go(6);let q=nb();S.obj[q]={k:'trap',kind:'spikes'};noNotice();const hp0=h.hp;A.walk(q);Math.random=r0;
    out.snare={moved:S.py*W+S.px===q,hurt:h.hp<hp0,held:A.trz().held,dlg:dlgOpen(),gone:!S.obj[q]};
    await zz(120);const hx=S.hx;const e=new KeyboardEvent('keydown',{key:'ArrowRight'});window.dispatchEvent(e);await zz(400);window.dispatchEvent(new KeyboardEvent('keyup',{key:'ArrowRight'}));
    out.snare.stuck=Math.abs(S.hx-hx)<.05;await zz(2400);out.snare.free=!A.trz().held;
    // не убивает
    go(6);await zz(60);q=nb();S.obj[q]={k:'trap',kind:'darts'};h.hp=2;noNotice();A.walk(q);Math.random=r0;out.alive=h.hp>=1;
    // дротики: оглушение, враг на линии получает урон; ушёл с линии — второй залп мимо
    go(6);await zz(60);q=nb();S.obj[q]={k:'trap',kind:'darts'};noNotice();A.walk(q);Math.random=r0;const z=A.trz().TZ.find(z=>z.k==='darts');
    out.darts={stun:A.trz().trStun>performance.now(),line:z?z.cells.length:0};
    if(z){const far=z.cells.find(c=>c!==S.py*W+S.px&&!S.obj[c]);if(far!==undefined){const m=mkMon(A.MON().find(x=>x.id==='skel'),6);m.hp=99999;S.obj[far]={k:'mon',m};out.darts.mon0=m.hp;
      // герой уходит с линии: ставим его на свободную клетку рядом, не на линии
      const P=S.py*W+S.px,off=[P+1,P-1,P+W,P-W].find(c=>!S.t[c]&&!S.obj[c]&&!z.cells.includes(c));const hpA=h.hp;if(off!==undefined){S.px=off%W;S.py=(off/W)|0;S.hx=S.px+.5;S.hy=S.py+.5}
      await zz(1900);out.darts.mon1=m.hp;out.darts.heroSafe=off!==undefined&&h.hp===hpA;out.darts.off=off!==undefined}}
    // камнепад: 4 волны на 6-м рубеже; первая — по ловушке; следующая — туда, где герой сейчас; враг в зоне получает урон
    go(6);await zz(60);q=nb();S.obj[q]={k:'trap',kind:'rocks'};noNotice();A.walk(q);Math.random=r0;let zr=A.trz().TZ.find(z=>z.k==='rocks');
    out.rocks={N:zr&&zr.N,c0:zr&&zr.waves[0].c===q,dlg:dlgOpen()};
    {const P=S.py*W+S.px,mc=[P+1,P-1,P+W,P-W,P+W+1,P-W-1].find(c=>!S.t[c]&&!S.obj[c]);if(mc!==undefined){const m=mkMon(A.MON().find(x=>x.id==='skel'),6);m.hp=99999;S.obj[mc]={k:'mon',m};out.rocks.m=m;out.rocks.m0=m.hp}}
    const hpR=h.hp;await zz(1000);out.rocks.hit1=h.hp<hpR;if(out.rocks.m){out.rocks.mHit=out.rocks.m.hp<out.rocks.m0;delete out.rocks.m}
    // уходим на 3 клетки — следующая волна ложится на новую клетку героя
    {const P0=S.py*W+S.px;let best=-1;for(let i=0;i<W*H;i++){if(S.t[i]||S.obj[i])continue;const dx=Math.abs(i%W-P0%W),dy=Math.abs(((i/W)|0)-((P0/W)|0));if(dx+dy>=3&&dx+dy<=5){best=i;break}}
      if(best>=0){S.px=best%W;S.py=(best/W)|0;S.hx=S.px+.5;S.hy=S.py+.5}await zz(900);zr=A.trz().TZ.find(z=>z.k==='rocks');out.rocks.follow=!!zr&&zr.waves.length>=2&&zr.waves[zr.waves.length-1].c===best}
    await zz(3200);out.rocks.done=!A.trz().TZ.some(z=>z.k==='rocks');
    // заметил: остановился, ловушка видна, награда, без урона и без окон
    go(3);await zz(60);q=nb();S.obj[q]={k:'trap',kind:'spikes'};const g0=S.bag.gold,P0=S.py*W+S.px,hpN=h.hp;Math.random=()=>0;A.walk(q);Math.random=r0;
    out.notice={stay:S.py*W+S.px===P0,found:!!(S.obj[q]&&S.obj[q].found),gold:S.bag.gold>g0,mat:(S.bag.mat&&S.bag.mat.scale)>0,hp:h.hp===hpN,dlg:dlgOpen(),held:A.trz().held};
    // наступил на замеченную — срабатывает
    A.walk(q);out.notice.spring=!S.obj[q]&&A.trz().held;await zz(1300);
    // путь тапом: сквозь скрытую ловушку, мимо замеченной
    go(3);{let line=null;for(let P=0;P<W*H&&!line;P++){if(S.t[P]||S.obj[P])continue;for(const d of [1,-1,W,-W]){const c=[P+d,P+2*d,P+3*d];if(c.every(x=>x>=0&&x<W*H&&!S.t[x]&&!S.obj[x])&&Math.abs((P%W)-(c[2]%W))<=3){line=c;S.px=P%W;S.py=(P/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;S.seen[P]=2;break}}}
      if(line){line.forEach(x=>S.seen[x]=2);S.obj[line[1]]={k:'trap',kind:'darts'};const a=tapPath(line[2]);S.obj[line[1]].found=1;const b=tapPath(line[2]);
        out.path={hidden:!!a&&a.includes(line[1]),found:!b||!b.includes(line[1])}}else out.path='нет прямой'}
    // генерация: капкан не ближе 3 клеток к камнепаду
    let bad=0,cnt=0;for(let f=1;f<=40;f++){startRaid();S.dun=['crypt','cave','swamp'][f%3];enterFloor(f);const tr=[];S.obj.forEach((o,i)=>{if(o&&o.k==='trap')tr.push(i)});cnt+=tr.length;
      for(const i of tr)if(S.obj[i].kind==='spikes'&&tr.some(j=>S.obj[j].kind==='rocks'&&Math.abs(j%W-i%W)<=3&&Math.abs(((j/W)|0)-((i/W)|0))<=3))bad++}
    out.gen={bad,cnt};
    return out});
  ok(r.snare.moved&&r.snare.hurt&&r.snare.held&&!r.snare.dlg&&r.snare.gone&&r.snare.stuck&&r.snare.free,'ловушки: капкан ранит, держит на месте ~2 с без окон, потом отпускает',JSON.stringify(r.snare));
  ok(r.alive,'ловушки: не убивают (остаётся ≥1 здоровья)');
  ok(r.darts.stun&&r.darts.line>=2&&r.darts.off&&r.darts.mon1<r.darts.mon0&&r.darts.heroSafe,'ловушки: дротики оглушают; второй залп бьёт врага на линии, а сошедшего с линии героя — нет',JSON.stringify(r.darts));
  ok(r.rocks.N===4&&r.rocks.c0&&!r.rocks.dlg&&r.rocks.hit1&&r.rocks.mHit!==false&&r.rocks.follow&&r.rocks.done,'ловушки: камнепад — 4 волны 3×3 на 6-м, первая по ловушке, бьёт и врага, следующая — по новой клетке героя',JSON.stringify(r.rocks));
  ok(r.notice.stay&&r.notice.found&&r.notice.gold&&r.notice.mat&&r.notice.hp&&!r.notice.dlg&&!r.notice.held&&r.notice.spring,'ловушки: заметил — остановился, золото и окалина, без окна; наступил на замеченную — сработала',JSON.stringify(r.notice));
  ok(r.path&&r.path.hidden&&r.path.found,'ловушки: путь тапом идёт сквозь скрытую (не выдаёт её) и обходит замеченную',JSON.stringify(r.path));
  ok(r.gen.bad===0&&r.gen.cnt>40,'ловушки: капкан не лежит рядом с камнепадом',JSON.stringify(r.gen));
  await done(p,'ловушки в реальном времени')}
  // 30bx. Реликвии: берутся шагом без окна; первая — «неизвестная находка» и запоминается навсегда (и после выхода); повтор — складывается;
  //       изученная подписана на карте (без ошибок отрисовки); путь тапом обходит реликвию, если она не цель
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),h=S.hero,out={};const zz=t=>new Promise(f=>setTimeout(f,t));
    const go=f=>{startRaid();S.dun='crypt';enterFloor(f);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);S.obj.forEach((o,i)=>{if(o&&(o.k==='mon'||o.k==='trap'||o.k==='relic'))S.obj[i]=null});S.chasers=[];h.hp=A.maxHp()};
    const[W]=A.WH(),nb=()=>{const P=S.py*W+S.px;return[P+1,P-1,P+W,P-W].find(q=>!S.t[q]&&!S.obj[q])},dlgOpen=()=>!document.getElementById('dlg').hidden,log=()=>document.getElementById('msg').textContent;
    delete S.rlk;go(2);await zz(60);let q=nb();S.obj[q]={k:'relic',id:'idol'};const hp0=A.maxHp();A.walk(q);await zz(30);
    out.first={moved:S.py*W+S.px===q,gone:!S.obj[q],has:S.relics.includes('idol'),known:rlKnown('idol'),dlg:dlgOpen(),msg:/Неизвестная находка/.test(log()),hp:h.hp<=A.maxHp()&&A.maxHp()<hp0};
    q=nb();S.obj[q]={k:'relic',id:'idol'};A.walk(q);await zz(30);out.second={n:S.relics.filter(x=>x==='idol').length,msg:/Ты подобрал/.test(log())&&/×2/.test(log()),dlg:dlgOpen()};
    q=nb();S.obj[q]={k:'relic',id:'idol'};S.seen[q]=2;await zz(150);// подпись рисуется
    extract();out.kept={known:rlKnown('idol'),relics:'relics' in S};
    go(2);{let line=null;for(let P=0;P<A.WH()[0]*A.WH()[1]&&!line;P++){if(S.t[P]||S.obj[P])continue;for(const d of [1,-1,W,-W]){const c=[P+d,P+2*d,P+3*d];if(c.every(x=>x>=0&&!S.t[x]&&!S.obj[x])&&Math.abs((P%W)-(c[2]%W))<=3){line=c;S.px=P%W;S.py=(P/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;S.seen[P]=2;break}}}
      if(line){line.forEach(x=>S.seen[x]=2);S.obj[line[1]]={k:'relic',id:'eye'};const a=tapPath(line[2]),b=tapPath(line[1]);out.path={avoid:!a||!a.includes(line[1]),target:!!b&&b.includes(line[1])}}else out.path='нет прямой'}
    return out});
  ok(r.first.moved&&r.first.gone&&r.first.has&&r.first.known&&!r.first.dlg&&r.first.msg,'реликвии: шаг — взял сразу, без окна; неизвестная запоминается',JSON.stringify(r.first));
  ok(r.second.n===2&&r.second.msg&&!r.second.dlg,'реликвии: знакомая — «Ты подобрал», эффекты складываются',JSON.stringify(r.second));
  ok(r.kept.known&&!r.kept.relics,'реликвии: знание остаётся после выхода, сами реликвии — нет',JSON.stringify(r.kept));
  ok(r.path&&r.path.avoid&&r.path.target,'реликвии: путь тапом обходит реликвию, но ведёт к ней, если её выбрали',JSON.stringify(r.path));
  await done(p,'реликвии без окна')}

  // 30av. Колчан: в вылазку не больше 80 стрел, лишние ждут дома; подобранные — до предела; на экране «N/80»
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();const zz=t=>new Promise(f=>setTimeout(f,t));
      o.arrows=150;h.weapon=A.makeItem('w',2,0);h.weapon.v=3;h.weapon.two=1;h.shield=null;startRaid();['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      out.start=[S.arrows,o.arrows];hud();out.hud=document.getElementById('arw').textContent;
      S.dun='crypt';A.enterFloor(3);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const n=S.obj.findIndex(x=>x&&x.k==='mon');S.obj[n].m.arw=5;S.arrows=78;mfWin(n);out.cap=S.arrows;
      const n2=S.obj.findIndex(x=>x&&x.k==='mon');if(n2>=0){S.obj[n2].m.arw=3;mfWin(n2);out.full=S.arrows}
      return out});
    ok(r.start[0]===80&&r.start[1]===70&&r.hud==='80/80','колчан: в вылазку 80 стрел из 150, 70 ждут дома, на экране 80/80',JSON.stringify(r));
    ok(r.cap===80&&(r.full===undefined||r.full===80),'колчан: подобранные стрелы — не выше 80',JSON.stringify(r));await done(p,'колчан')}

  // 30ar. Арена Стража: снаружи круга Стража не достать; вошёл — стена пепла, Страж идёт следом; прорыв наружу — ¼ здоровья (не до смерти), Страж залечивается
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      wear(o.stash.splice(o.stash.findIndex(x=>x.type==='w'&&x.v===3),1)[0],x=>o.stash.push(x));startRaid();S.dun='crypt';A.enterFloor(5);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;S.arrows=20;delete S.arena;
      const post=8*W+14,m=mkMon(A.MON().find(x=>x.id==='boss'),5);m.boss=1;m.coward=false;m.post=post;m.min=m.mx=1;/* удар по 1: за 2,5 с погони Страж не должен убить героя 1-го уровня */S.obj[post]={k:'mon',m};const zz=t=>new Promise(f=>setTimeout(f,t));
      out.ring=[A.arIn(8*W+9),!A.arIn(8*W+8)];out.can=A.mfCan(post);const a0=S.arrows,hp0=m.hp;mfTap(post);A.clrPath();await zz(300);out.shot=S.arrows===a0&&m.hp===hp0;
      // вход — сперва вопрос (со счётом стрел у лучника); «Назад» — круг не заперт; «Войти» — стена поднята
      const D=()=>!document.querySelector('#dlg').hidden&&document.querySelector('#dT').textContent==='Круг пепла',K=i=>document.querySelector('#dK button[data-i="'+i+'"]').click();
      go(9,8);out.ask=[D(),S.px===8,!A.arOn(),document.querySelector('#dB').textContent.includes('Стрел с собой: 20')];K(1);await zz(50);out.back=[S.px===8,!A.arOn()];
      go(9,8);K(0);await zz(50);out.lock=[A.arOn(),A.CH().some(c=>S.obj[c.n]&&S.obj[c.n].m===m)];
      await zz(2500);let bn=-1;for(let i=0;i<W*H;i++)if(S.obj[i]&&S.obj[i].m===m)bn=i;out.moved=bn!==post&&A.arIn(bn);out.canIn=A.mfCan(bn);
      m.hp=m.max-100;const mh=A.maxHp?A.maxHp():0;h.hp=h.hp;const hpA=h.hp;go(8,8);out.dlg=!document.querySelector('#dlg').hidden&&document.querySelector('#dT').textContent==='Стена пепла';
      document.querySelector('#dK button[data-i="0"]').click();await zz(100);out.esc=[S.px===8,!A.arOn(),m.hp===m.max,h.hp<hpA,h.hp>=1];
      // прорыв при малом здоровье не убивает
      go(9,8);await zz(100);out.again=!D();h.hp=2;go(8,8);document.querySelector('#dK button[data-i="0"]').click();await zz(100);out.low=[S.px===8,h.hp===1];
      return out});
    ok(r.ring.every(Boolean)&&!r.can&&r.shot,'арена: круг пепла 5 шагов от поста; снаружи Стража не достать — стрела не тратится',JSON.stringify(r));
    ok(r.ask.every(Boolean)&&r.back.every(Boolean)&&r.again,'арена: вход — сперва вопрос «Круг пепла» со счётом стрел; «Назад» — круг не заперт; после «Войти» на рубеже больше не спрашивает',JSON.stringify(r));
    ok(r.lock.every(Boolean)&&r.canIn&&r.moved,'арена: вошёл — стена пепла поднята, Страж идёт за героем и не выходит из круга',JSON.stringify(r));
    ok(r.dlg&&r.esc.every(Boolean),'арена: выход сквозь стену — только через выбор; −¼ здоровья, Страж залечивает раны',JSON.stringify(r));
    ok(r.low.every(Boolean),'арена: прорыв при малом здоровье оставляет 1 здоровья, не убивает',JSON.stringify(r));await done(p,'арена')}

  // 30as. Рывок Стража: герой далеко — замах (1,2 с на 5-м рубеже, 0,8 с на 20-м), остался на линии — удар ×1,5; шагнул в сторону — промах и заминка
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;o.chTip=1;
      startRaid();S.dun='crypt';A.enterFloor(5);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);const zz=t=>new Promise(f=>setTimeout(f,t));
      const setup=fl=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.floor=fl;S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;delete S.arena;
        const post=8*W+14,m=mkMon(A.MON().find(x=>x.id==='boss'),5);m.boss=1;m.coward=false;m.post=post;S.obj[post]={k:'mon',m};h.hp=A.maxHp();S.arOk=fl;go(9,8);go(10,8);return m};
      const R0=Math.random;Math.random=()=>.6;
      let m=setup(5);await zz(300);out.first=[!m.ch,m.chCd-performance.now()>3300];m.chCd=0;await zz(150);out.wind5=m.ch?Math.round(m.ch.end-m.ch.t0):-1;const d0=dmgHero(m).d,hp0=h.hp;
      await zz(1400);let bn=-1;for(let i=0;i<W*H;i++)if(S.obj[i]&&S.obj[i].m===m)bn=i;out.hit=[hp0-h.hp,d0,bn===8*W+11];
      m=setup(5);m.chCd=0;await zz(150);const hp1=h.hp;go(10,7);await zz(1400);out.miss=[h.hp===hp1,m.stunT>performance.now()-400,A.fx().some(f=>f.k==='mtxt'&&f.t==='промахнулся')];
      m=setup(20);m.chCd=0;await zz(150);out.wind20=m.ch?Math.round(m.ch.end-m.ch.t0):-1;Math.random=R0;return out});
    ok(r.first.every(Boolean),'рывок Стража: не сразу на входе в круг — первый не раньше 4 с',JSON.stringify(r));
    ok(Math.abs(r.wind5-1200)<20&&Math.abs(r.wind20-800)<20,'рывок Стража: предупреждение 1,2 с на 5-м рубеже, 0,8 с на 20-м',JSON.stringify(r));
    ok(r.hit[0]>=Math.round(r.hit[1]*1.4)&&r.hit[2],'рывок Стража: герой остался на линии — удар ×1,5, Страж оказался рядом',JSON.stringify(r));
    ok(r.miss.every(Boolean),'рывок Стража: шаг в сторону — промах, Страж на миг теряет равновесие',JSON.stringify(r));await done(p,'рывок')}

  // 30at. Админка: перенос к кругу Стража и в круг (рубеж из поля, кратный 5), сброс круга, 10% здоровья герою и Стражу; новая карта того же рубежа — новый круг
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;o.chTip=1;const zz=t=>new Promise(f=>setTimeout(f,t));
      const B=a=>document.querySelector('#adm button[data-a="'+a+'"]').click();const dist=()=>arMap()[S.py*W+S.px];
      admOpen();document.querySelector('#aFl').value=7;document.querySelector('#aDun').value='crypt';B('bossOut');await zz(250);
      out.out=[S.floor===10,S.dun==='crypt',!!arBoss(),!A.arIn(S.py*W+S.px)&&[1,-1,W,-W].some(z=>A.arIn(S.py*W+S.px+z)),!A.arOn(),document.querySelector('#adm').hidden];
      let nx=-1;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=(S.py+dy)*W+S.px+dx;if(A.arIn(q)&&!S.obj[q]){nx=q;break}}go(nx%W,(nx/W)|0);out.asked=!document.querySelector('#dlg').hidden&&!A.arOn();document.querySelector('#dK button[data-i="0"]').click();await zz(50);out.enter=A.arOn();
      admOpen();B('hp10');out.hp=h.hp===Math.max(1,Math.round(A.maxHp()*.1));B('boss10');const b=arBoss();out.bhp=b.o.m.hp===Math.max(1,Math.round(b.o.m.max*.1));
      B('bossReset');out.reset=[!A.arOn(),b.o.m.hp===b.o.m.max,S.obj[b.o.m.post]===b.o];
      admOpen();B('bossIn');await zz(100);out.in=[S.floor===10,dist()===3,A.arOn()];
      // тот же рубеж заново (новая карта) — круг считается по новой карте
      admOpen();document.querySelector('#aFl').value=10;B('go');await zz(100);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);const b2=arBoss();out.fresh=!!b2&&arMap()[b2.o.m.post]===0&&!A.arOn();
      return out});
    ok(r.out.every(Boolean)&&r.asked&&r.enter,'админка: «К кругу Стража» — 10 рубеж (7 округлено), герой в шаге от круга; шаг внутрь — вопрос, «Войти» поднимает стену',JSON.stringify(r));
    ok(r.hp&&r.bhp&&r.reset.every(Boolean),'админка: 10% здоровья герою и Стражу; «Сбросить круг» — стена опала, Страж здоров и на посту',JSON.stringify(r));
    ok(r.in.every(Boolean)&&r.fresh,'админка: «В круг к Стражу» — 3 шага от Стража, стена поднята; новая карта того же рубежа — круг по новой карте',JSON.stringify(r));await done(p,'админка Страж')}

  // 30ac. Темп боя: по умолчанию «Основной» (враги бьют реже, но сильнее, замах и «?» дольше); в админке можно вернуть прежний быстрый; выбор запоминается
  {const p=await fresh({mf:1});for(let i=0;i<5;i++)await p.click('header .plogo');
    const r=await p.evaluate(()=>{const A=__ash,out={},Q=s=>document.querySelector('#adm '+s),bat={id:'bat',spd:0},sk={id:'skel'};Math.random=()=>.5;
      out.def=[A.pace(),+A.monCd(bat).toFixed(2),Math.round(A.wuMs(bat)),+A.monCd(sk).toFixed(2),Math.round(A.wuMs(sk))];const d0=dmgHero({min:10,mx:10}).d;
      Q('[data-a=pace][data-k=now]').click();out.now=[A.pace(),+A.monCd(bat).toFixed(2),Math.round(A.wuMs(bat)),+A.monCd(sk).toFixed(2),localStorage.getItem('ashdepths_pace')];
      const d1=dmgHero({min:10,mx:10}).d;out.dmg=[d0,d1];
      Q('[data-a=pace][data-k=calm]').click();out.back=A.pace();return out});
    ok(r.def[0]==='calm'&&r.def[1]===1&&r.def[2]===600&&r.def[3]===2.46&&r.def[4]===650,'темп: по умолчанию «Основной» — мышь бьёт раз в 1 с, скелет раз в 2,5 с, замах до 0,65 с',JSON.stringify(r));
    ok(r.now[0]==='now'&&r.now[1]===0.59&&r.now[3]===1.46&&r.now[4]==='now','темп «Прежний»: мышь раз в 0,6 с, скелет раз в 1,5 с, выбор запомнен',JSON.stringify(r));
    ok(r.dmg[0]===16&&r.dmg[1]===10&&r.back==='calm','темп «Основной»: удар врага ×1,6 — сложность та же, а время на реакцию больше; можно вернуть',JSON.stringify(r));await done(p,'темп')}

  // 31. Бой на карте («тап»): удар не чаще скорости оружия; далёкий враг — герой идёт к нему; смерть на карте ведёт домой
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const S=__ash.S();startRaid();S.dun='crypt';enterFloor(2);const [W,H]=__ash.WH();['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);
      for(let i=0;i<W*H;i++){const o=S.obj[i];if(o&&o.k==='mon')S.obj[i]=null}S.chasers=[];
      const P=S.py*W+S.px,adj=[P+1,P-1,P+W,P-W].find(q=>!S.t[q]&&!S.obj[q]);const m=mkMon(__ash.MON().find(x=>x.id==='skel'),2);m.hp=m.max=999;S.obj[adj]={k:'mon',m};S.seen[adj]=2;
      const rnd=Math.random;Math.random=()=>.5;mfTap(adj);const a=m.hp;mfTap(adj);const b=m.hp;Math.random=rnd;await new Promise(r=>setTimeout(r,1100));Math.random=()=>.5;mfTap(adj);Math.random=rnd;const c=m.hp;
      const chasing=__ash.CH().some(c=>c.n===adj)||m.agg===1;S.hero.hp=1;m.min=m.mx=50;let home=false;
      for(let k=0;k<40;k++){await new Promise(r=>setTimeout(r,150));if(S.mode==='home'){home=true;break}}
      return {once:a<999&&b===a,again:c<b,chasing,home}});
    ok(r.once&&r.again,'бой на карте: второе нажатие сразу не бьёт, после перезарядки — бьёт',JSON.stringify(r));
    ok(r.chasing,'бой на карте: враг после удара вступает в бой');
    ok(r.home,'бой на карте: гибель на карте заканчивает вылазку');await done(p,'бой на карте тап')}

  // 32. Ловушка не видна заранее: проходя рядом, её не замечаешь; наступил — с шансом заметил и остановился (без окна), иначе она срабатывает
  {const p=await fresh();const r=await p.evaluate(()=>{const S=__ash.S();startRaid();S.dun='crypt';enterFloor(1);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);const [W]=__ash.WH();
      for(let i=0;i<S.obj.length;i++){const o=S.obj[i];if(o&&o.k==='mon')S.obj[i]=null}S.chasers=[];
      const P=S.py*W+S.px,q=[P+1,P-1,P+W,P-W].find(q=>!S.t[q]&&!S.obj[q]);S.obj[q]={k:'trap',kind:'spikes'};const rnd=Math.random;Math.random=()=>0;spot();const nearHidden=!S.obj[q].found;
      go(q%W,(q/W)|0);Math.random=rnd;const px=S.py*W+S.px;
      return {nearHidden,found:S.obj[q]&&S.obj[q].found===1,stayed:px===P,text:/заметил ловушку/.test(document.getElementById('msg').textContent),noDlg:document.getElementById('dlg').hidden}});
    ok(r.nearHidden&&r.found&&r.stayed&&r.text&&r.noDlg,'ловушка: рядом не видна; наступил и заметил — остановился, без окна',JSON.stringify(r));
    const r2=await p.evaluate(()=>{const S=__ash.S(),[W]=__ash.WH();document.getElementById('dlg').hidden=true;const P=S.py*W+S.px,q=[P+1,P-1,P+W,P-W].find(q=>!S.t[q]&&!S.obj[q]);S.obj[q]={k:'trap',kind:'darts'};
      const rnd=Math.random;Math.random=()=>.99;go(q%W,(q/W)|0);Math.random=rnd;return {sprung:!S.obj[q]}});
    ok(r2.sprung,'ловушка: не успел заметить — она срабатывает');await done(p,'найденная ловушка')}

  // 32a. Наступил на спрятанную ловушку и заметил — она видна на полу (сквозной путь, как у игрока)
  {const p=await fresh({mf:1});const q=await p.evaluate(()=>{const S=__ash.S();startRaid();S.dun='crypt';enterFloor(1);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);const [W,H]=__ash.WH();
      for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.seen[i]=0;S.obj[i]=null}S.chasers=[];S.ex=S.ey=-9;S.px=4;S.py=5;S.hx=4.5;S.hy=5.5;reveal(4,5);
      const q=5*W+5;S.obj[q]={k:'trap',kind:'rocks'};Math.random=()=>0;return q});
    await p.keyboard.down('ArrowRight');await p.waitForTimeout(700);await p.keyboard.up('ArrowRight');await p.waitForTimeout(200);
    const st=await p.evaluate(q=>({dlg:!document.getElementById('dlg').hidden,msg:/заметил ловушку/.test(document.getElementById('msg').textContent),seen:__ash.S().seen[q]}),q);
    let red=0;for(let t=0;t<3;t++){await p.waitForTimeout(t?280:400);red=Math.max(red,await p.evaluate(q=>{const [W]=__ash.WH(),{CS,camX,camY}=__ash.cam(),cv=document.getElementById('cv'),c=cv.getContext('2d'),k=cv.width/cv.clientWidth,X=(q%W)*CS-camX,Y=((q/W)|0)*CS-camY;
      const d=c.getImageData(Math.round(X*k),Math.round(Y*k),Math.round(CS*k),Math.round(CS*k)).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>150&&d[i+1]<90&&d[i+2]<80)n++;return n},q))}
    ok(!st.dlg&&st.msg&&red>20,'ловушка: наступил и заметил — без окна, ловушка видна на полу',`окно ${st.dlg}, сообщение ${st.msg}, клетка seen=${st.seen}, красных точек ${red}`);await done(p,'ловушка после «Обойти»')}

  // 32b. Найденная ловушка видна на карте, даже если её клетка в полутени (герой на неё не наступал)
  {const p=await fresh();const q=await p.evaluate(()=>{const S=__ash.S();startRaid();S.dun='swamp';enterFloor(1);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);const [W]=__ash.WH();
      for(let i=0;i<S.obj.length;i++){const o=S.obj[i];if(o&&o.k==='mon')S.obj[i]=null}S.chasers=[];
      const P=S.py*W+S.px,q=[P+1,P-1,P+W,P-W].find(q=>!S.t[q]&&!S.obj[q]);S.obj[q]={k:'trap',kind:'spikes',found:1};S.seen[q]=1;return q});
    let red=0;for(let t=0;t<3;t++){await p.waitForTimeout(t?280:400);
    red=Math.max(red,await p.evaluate(q=>{const S=__ash.S(),[W]=__ash.WH(),{CS,camX,camY}=__ash.cam(),cv=document.getElementById('cv'),c=cv.getContext('2d'),k=cv.width/cv.clientWidth,X=(q%W)*CS-camX,Y=((q/W)|0)*CS-camY;
      const d=c.getImageData(Math.round(X*k),Math.round(Y*k),Math.round(CS*k),Math.round(CS*k)).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>150&&d[i+1]<90&&d[i+2]<80)n++;return n},q))}
    ok(red>20,'ловушка: найденная видна на карте и в полутени',`красных точек ${red}`);await done(p,'ловушка в полутени')}

  // 33. Экономика: золота мало на 1–2 рубежах, кучек меньше, но они весомее; рост с глубиной плавный; торговец по рекорду, синих мало, дорого
  {const p=await fresh();const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home;startRaid();S.dun='crypt';const fl={};
      for(const f of [1,3,8]){let piles=0,np=0,mon=0,N=200;for(let k=0;k<N;k++){enterFloor(f);for(const x of S.obj){if(!x)continue;if(x.k==='gold'){piles+=x.v;np++}if(x.k==='mon')mon+=x.m.gold}}
        fl[f]={np:np/N,pile:piles/np,tot:(piles+mon)/N}}
      const sh={};for(const best of [1,3,8]){o.best=best;o.bd={crypt:best};let nonC=0,maxNon=0,blue=0,cP=0,bP=0,cN=0,bN=0;for(let k=0;k<200;k++){o.raids=5000+k+best*1000;const st=mStock();const nc=st.filter(i=>i.r>0).length;maxNon=Math.max(maxNon,nc);nonC+=nc;
          for(const it of st){if(it.r===0){cP+=__ash.buyVal(it);cN++}if(it.r===1){blue++;bP+=__ash.buyVal(it);bN++}}}
        sh[best]={maxNon,blue:blue/200,c:cP/cN,b:bN?bP/bN:0}}
      return {fl,sh,gf1:__ash.GF(1),gf3:__ash.GF(3)}});
    const {fl,sh}=r;
    ok(fl[1].np>=2&&fl[1].np<=3.8&&fl[1].pile>=12,'экономика: на рубеже 2–3 кучки золота (в логове больше), на 1-м — по 12+ монет',JSON.stringify(fl[1]));
    ok(fl[1].tot<130&&fl[3].tot<fl[8].tot&&fl[8].tot/fl[1].tot<26,'экономика: на 1-м рубеже золота мало, рост с глубиной плавный',JSON.stringify(fl));
    ok(sh[1].maxNon===0&&sh[3].maxNon<=1&&sh[3].blue>.3&&sh[3].blue<.6,'торговец: на 1-м рекорде без синих, дальше не больше одной особой вещи',JSON.stringify(sh));
    ok(sh[3].b>=sh[3].c*2.5&&sh[8].c>sh[1].c,'торговец: синие заметно дороже, товар растёт с рекордом');await done(p,'экономика')}

  // 33b. Цены припасов растут с рекордом глубины; покупка списывает новую цену
  {const p=await fresh();const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home;o.gold=1000;o.best=0;o.bd={};showHome();document.querySelector('[data-tab=shop]').click();
    const btn=()=>document.querySelector('[data-buy=potion]').textContent,b0=btn(),hint0=/Цены на припасы растут/.test(document.getElementById("home").innerText);
    o.best=10;o.bd={crypt:10};showHome();document.querySelector('[data-tab=shop]').click();const b10=btn(),g=o.gold;document.querySelector('[data-buy=potion]').click();
    return {b0,b10,paid:g-o.gold,pot:o.potions,hint:/Цены на припасы растут/.test(document.getElementById("home").innerText),hint0}});
    ok(/20$/.test(r.b0)&&!r.hint0,'цены: при рекорде 0–1 зелье 20, без подсказки',r.b0);ok(/155$/.test(r.b10)&&r.hint,'цены: при рекорде 10 зелье 155 и подсказка',r.b10);
    ok(r.paid===155,'цены: списано 155',r.paid);await done(p,'цены припасов')}

  // 34. Рюкзак: 8 мест; сила и сумка добавляют; полный рюкзак — вещь с земли меняется на выбранную, старая остаётся лежать; выбросить можно
  {const p=await fresh();const r=await p.evaluate(()=>{const S=__ash.S(),h=S.hero;startRaid();S.dun='crypt';enterFloor(1);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);const [W]=__ash.WH();
      for(let i=0;i<S.obj.length;i++){const o=S.obj[i];if(o&&o.k==='mon')S.obj[i]=null}S.chasers=[];
      const cap0=__ash.bagCap();h.lvl=17;const capS=__ash.bagCap();h.lvl=1;h.sack={cap:2};const capB=__ash.bagCap();h.sack=null;
      for(let i=0;i<8;i++)S.bag.items.push(rollItem(0));hud();const hudTxt=document.getElementById('bagN').textContent;
      S.hx=S.px+.5;S.hy=S.py+.5;const P=S.py*W+S.px,q=[P+1,P-1,P+W,P-W].find(q=>!S.t[q]&&!S.obj[q]);const nw=rollItem(1);S.obj[q]={k:'loot',L:{t:'gear',it:nw}};S.seen[q]=2;
      itemCard('g:'+q);const btns=[...document.querySelectorAll('#dK button')].map(b=>b.textContent).join('|');document.getElementById('dlg').hidden=true;
      const old=S.bag.items[3];bagSwap(q,3);const swapped=S.bag.items[3]===nw&&S.obj[q]&&S.obj[q].L.it===old&&S.bag.items.length===8;
      bagDrop(0);const dropped=S.bag.items.length===7&&S.obj.some(o=>o&&o.k==='loot'&&o!==S.obj[q]);
      return {cap0,capS,capB,hudTxt,btns,swapped,dropped}});
    ok(r.cap0===8&&r.capS===10&&r.capB===10,'рюкзак: 8 мест, уровень (+1 за 8 уровней) и сумка (+2) добавляют',JSON.stringify(r));
    ok(/8\/8/.test(r.hudTxt)&&/Поменять/.test(r.btns)&&!/В рюкзак/.test(r.btns),'рюкзак: полный — в шапке 8/8, вместо «В рюкзак» — «Поменять»',r.hudTxt+' / '+r.btns);
    ok(r.swapped&&r.dropped,'рюкзак: обмен оставляет старую вещь на земле, выброшенная ложится рядом');await done(p,'рюкзак')}

  // 35. Доска заказов: 3 разных заказа; засчитываются, если вернулся живым; при гибели — нет; награда забирается, на месте появляется новый; старые сгорают
  {const p=await fresh();const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home;o.best=3;o.orders=null;const L=ordTick();const kinds=new Set(L.map(q=>q.k)).size;
      o.orders=[{k:'kill',id:'skel',need:2,prog:0,exp:o.raids+4,rw:{g:100,m:{scale:2}}},{k:'lchest',need:2,prog:0,exp:o.raids+4,rw:{g:50,m:{scale:2}}},{k:'nopot',need:2,prog:0,exp:o.raids+4,rw:{g:40,m:{scale:2}}}];
      startRaid();['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);const sk=__ash.MON().find(x=>x.id==='skel');oqKill(sk);oqKill(sk);oqChest();oqPot();
      const before=o.orders[0].prog;extract();['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);
      const k0=o.orders[0],done=!!k0.done&&k0.prog===2,ch=o.orders[1].prog===1&&!o.orders[1].done,np=o.orders[2].prog===0;
      const g0=o.gold;ordClaim(0);document.getElementById('dlg').hidden=true;const claimed=o.gold===g0+100&&o.orders.length===3&&!o.orders.some(q=>q===k0);
      // гибель: сделанное в вылазке пропадает
      const lc=o.orders.find(q=>q.k==='lchest');startRaid();['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);oqChest();
      const lost=__ash.ordLost();
      // срок: заказ без выполнения сгорает через несколько вылазок
      o.raids+=10;const L2=ordTick();const expired=!L2.includes(lc)&&L2.length===3;
      // срок ровно 4 вылазки; слабые враги не в счёт
      S.mode='home';o.orders=null;const r0=o.raids,q0=ordTick()[0],left4=q0.exp-o.raids===4;o.raids=r0+3;const alive3=ordTick().includes(q0);o.raids=r0+4;const gone4=!ordTick().includes(q0);
      o.orders=[{k:'kill',id:'bat',need:3,prog:0,exp:o.raids+4,rw:{g:10,m:{}}}];startRaid();['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);const bat=__ash.MON().find(x=>x.id==='bat');oqKill(bat,true);oqKill(bat,false);const triv=S.oq.kill.bat===1;
      return {kinds,before,done,ch,np,claimed,lost,expired,left4,alive3,gone4,triv}});
    ok(r.kinds===3,'заказы: на доске 3 заказа разных видов',JSON.stringify(r));
    ok(r.before===0&&r.done&&r.ch&&r.np,'заказы: сделанное засчитывается при возвращении; «без зелий» срывается от зелья');
    ok(r.claimed,'заказы: награда забирается, на месте появляется новый заказ');
    ok(r.lost&&r.expired,'заказы: при гибели сделанное пропадает (видно в итогах), старые заказы сгорают');
    ok(r.left4&&r.alive3&&r.gone4,'заказы: заказ действует ровно 4 вылазки');ok(r.triv,'заказы: слабые враги (серая метка) не засчитываются');await done(p,'доска заказов')}

  // 36. Еда: на рубеже 0–1 пайка; привал у лестницы — паёк из рюкзака лечит половину здоровья, не во время погони и не при полном здоровье
  {const p=await fresh();const r=await p.evaluate(()=>{const S=__ash.S(),h=S.hero;let ff=0,fmax=0;
      for(let k=0;k<30;k++){startRaid();S.dun='crypt';enterFloor(2);const m=S.obj.filter(o=>o&&o.k==='food').length;ff+=m;fmax=Math.max(fmax,m);extract()}
      startRaid();S.dun='crypt';enterFloor(1);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);S.chasers=[];
      const mh=__ash.maxHp();h.hp=10;S.bag.food=0;askExit();const noFood=!/Привал ·/.test(document.getElementById('dK').textContent);
      S.bag.food=2;askExit();const b=[...document.querySelectorAll('#dK button')].find(x=>/Привал ·/.test(x.textContent));b.click();const healed=h.hp===10+Math.round(mh*.5)&&S.bag.food===1;
      h.hp=mh;askExit();const fullNo=!/Привал ·/.test(document.getElementById('dK').textContent);
      h.hp=10;S.chasers=[{n:0,t:0}];askExit();const chaseNo=!/Привал ·/.test(document.getElementById('dK').textContent)&&/погоня/.test(document.getElementById('dB').textContent);S.chasers=[];document.getElementById('dlg').hidden=true;
      return {fAvg:ff/30,fmax,noFood,healed,fullNo,chaseNo}});
    ok(r.fmax<=1&&r.fAvg>0,'еда: на рубеже 0–1 пайка',JSON.stringify(r));
    ok(r.noFood&&r.healed&&r.fullNo&&r.chaseNo,'привал: паёк лечит половину здоровья; без пайка, при полном здоровье и в погоне — нельзя');await done(p,'еда и привал')}

  // 37. Цена находки: навык оценки убран (владелец 2026-12-22) — в подземелье та же цена, что у торговца, без вилок и «неизвестно»
  {const p=await fresh();const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home;startRaid();S.dun='crypt';enterFloor(4);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);
      let exact=true;for(let k=0;k<120;k++){const it=rollItem(k%3);if(__ash.priceShort(it)!==String(__ash.itemVal(it)))exact=false}
      let u;do u=rollItem(3);while(u.r!==3);const unq=__ash.priceShort(u)===String(__ash.itemVal(u));
      const g=rollItem(1);S.bag.items.push(g);itemCard('b:'+(S.bag.items.length-1));const card=(document.getElementById('isheet')||document.getElementById('dlg')).textContent,shown=card.includes('продашь за '+__ash.itemVal(g))&&!/≈|неизвестна/.test(card);
      {const e=document.getElementById('isheet');if(e)e.remove();document.getElementById('dlg').hidden=true}sheet();const noSkill=!/Оценка вещей|Оценка цены/.test(document.getElementById('dlg').textContent);document.getElementById('dlg').hidden=true;
      return {exact,unq,shown,noSkill}});
    ok(r.exact&&r.unq,'цена находки: в подземелье та же, что у торговца, и у уникальной тоже',JSON.stringify(r));
    ok(r.shown&&r.noSkill,'цена находки: в карточке точное число, навыка оценки и вилок нет',JSON.stringify(r));await done(p,'цена находки')}

  // 30lv. Характеристики растут сами (+1 к каждой за уровень); в вылазке новый уровень — только вспышка, без окна; экран с цифрами и выбор таланта — в лагере, один общий
  {const p=await fresh();const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),h=S.hero,out={},zz=t=>new Promise(f=>setTimeout(f,t));
      startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);hud();
      const s0=[h.str,h.agi,h.int,h.vit],l0=h.lvl;h.xp=A.need(1)+A.need(2);const n=S.obj.findIndex(x=>x&&x.k==='mon');A.fight(n);
      for(let k=0;k<30&&S.obj[n]&&S.obj[n].k==='mon';k++){S.obj[n].m.hp=1;round('a')}A.F().done&&A.F().done();await zz(300);hud();
      out.lvl=[l0,h.lvl,h.perkPts||0];out.st=[h.str-s0[0],h.agi-s0[1],h.int-s0[2],h.vit-s0[3]];out.hpFull=h.hp===A.maxHp();
      out.noDlg=document.getElementById('dlg').hidden;out.pend=lvPending();out.mark=!!document.querySelector('#me .pend');
      S.mode='home';renderHome();lvScreen();out.title=(document.querySelector('.lut1 span')||{}).textContent;out.dT=document.getElementById('dT').hidden;
      out.rows=[...document.querySelectorAll('.lur')].map(x=>x.textContent);out.pick=!!document.querySelector('#dB [data-lupk]');
      out.btn=[...document.querySelectorAll('#dK button')].map(b=>b.textContent+(b.classList.contains('main')?'*':'')).join('|');document.getElementById('dlg').hidden=true;
      out.again=lvPending();lvScreen();out.second=document.getElementById('dlg').hidden;
      const sn=(a,hp,cr,dg,bag)=>({a,hp,cr,dg,bag});out.small=lvRows(sn([10,14],74,10,7,8),sn([12,17],94,10.4,7.6,8)).map(r=>r.n).join();
      out.cap=lvRows(sn([10,14],74,10,7,8),sn([12,17],94,12,9,9)).map(r=>r.n).join();
      h.perkPts=0;S.home.lvShown=h.lvl-1;lvScreen();out.btn2=[...document.querySelectorAll('#dK button')].map(b=>b.textContent+(b.classList.contains('main')?'*':'')).join('|');out.open2=!!document.querySelector('#dB .luo');out.dT2=document.getElementById('dT').hidden;
      dialog('X','<p>y</p>',[['OK']]);out.dT3=document.getElementById('dT').hidden;document.getElementById('dlg').hidden=true;return out});
    ok(r.lvl[0]===1&&r.lvl[1]===3&&r.lvl[2]===1&&r.st.every(x=>x===2)&&r.hpFull,'уровень: два уровня за бой — каждая характеристика +2, здоровье полное, талант на 3-м',JSON.stringify(r));
    ok(r.noDlg&&r.pend&&r.mark,'уровень: в вылазке окно не открывается, выбор ждёт, на кнопке героя «!»',JSON.stringify(r));
    ok(r.title==='Уровень 1 → 3!'&&r.dT&&r.rows.some(x=>/Удар/.test(x))&&r.rows.some(x=>/Здоровье/.test(x))&&r.rows.length<=4&&r.pick&&r.btn==='Позже','уровень: в лагере один общий экран «Уровень 1 → 3!», было → стало, «Открыто» с «Выбрать», внизу тёмная «Позже»',JSON.stringify(r));
    ok(r.small==='Удар,Здоровье'&&r.cap==='Удар,Здоровье,Крит,Рюкзак','уровень: прибавки меньше 1% не показываются, не больше 4 строк, рюкзак всегда в списке (последним)',JSON.stringify(r));
    ok(r.btn2==='Дальше*'&&!r.open2&&r.dT2&&!r.dT3,'уровень: нечего выбирать — без «Открыто», внизу красная «Дальше»; обычные окна снова с заголовком',JSON.stringify(r));
    ok(!r.again&&r.second,'уровень: экран показывается один раз',JSON.stringify(r));await done(p,'рост героя')}

  // 30tk. Набор приёмов (шаг 5а): со щитом открыто 6 — в бою 4 (по умолчанию оружие + «Оборона»), выбор слота в Арсенале меняет набор; приём не из набора не срабатывает;
  //       без щита — 3 и закрытый слот «Нужен щит» только в Арсенале; экран вылазки — верхняя панель, зелье слева, дуга без пустых кнопок
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home,out={},zz=t=>new Promise(f=>setTimeout(f,t));
      h.weapon=A.makeItem('w',1,1,0);h.shield=A.makeItem('s',1,1);h.mx={sword:A.mxTot(30),shield:A.mxTot(30)};
      out.uniq=new Set('lunge parry whirl rend sunder exec stun crush quake leap pierce pin frost fireball surge shstep hide gut guard bash wall'.split(' ').map(id=>tkMed(id))).size;out.def=techSlots().map(t=>t.id).join();out.newb=techNew().map(t=>t.id).join();
      renderHome();document.querySelector('[data-tab=gear]').click();document.querySelector('[data-ast=tech]').click();
      out.cells=document.querySelectorAll('.tk2s').length;out.seenNew=techNew().length;out.icons=new Set([...document.querySelectorAll('.tk2c img.tkm')].map(i=>i.src)).size;document.querySelector('[data-tks="3"]').click();
      out.sel=!!document.querySelector('.tk2s.sel[data-tks="3"]');document.querySelector('[data-tki=wall]').click();out.set0=techSlots().map(t=>t.id).join();out.dlg=document.getElementById('dlg').hidden;
      out.btn=document.querySelector('[data-tkput]').textContent;document.querySelector('[data-tkput]').click();out.set=techSlots().map(t=>t.id).join();out.btn2=document.querySelector('.tk2d .tk2st').textContent;
      techSet(0,'whirl');out.swap=techSlots().map(t=>t.id).join();
      h.shield=null;out.noSh=techSlots().map(t=>t.id).join();renderHome();out.lock=[...document.querySelectorAll('.tk2s.off b')].map(x=>x.textContent).join();
      h.shield=A.makeItem('s',1,1);
      startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);hud();await zz(200);
      const vis=s=>{const e=document.querySelector(s);return !!e&&!e.hidden&&getComputedStyle(e).display!=='none'&&e.offsetParent!==null};
      out.ui=[vis('#rtop'),vis('header'),vis('#raidBar'),vis('#qpot'),document.querySelectorAll('#tkB button').length,document.getElementById('rLoc').textContent];
      out.bash=techUse('bash');out.wallOk=techSlots().some(t=>t.id==='wall');
      say('проверка плашки');out.toast=vis('#rmsg')&&document.getElementById('rmsg').textContent;
      rMenu();out.menu=[...document.querySelectorAll('#dK button')].map(b=>b.textContent).join('|');document.getElementById('dlg').hidden=true;
      h.weapon=makeBow(1,1,0);h.shield=null;h.mx={bow:A.mxTot(30)};S.arrows=7;hud();await zz(100);out.bow=[document.querySelectorAll('#tkB button').length,vis('#ammo'),document.getElementById('ammo').textContent];
      return out});
    ok(r.def==='lunge,parry,whirl,guard'&&r.newb==='bash,wall','приёмы: со щитом 6 открытых — в бою 4 (оружие + «Оборона»), Толчок и Стена ждут со значком «!»',JSON.stringify(r));
    ok(r.cells===4&&r.seenNew===0&&r.icons===6&&r.sel&&r.set0==='lunge,parry,whirl,guard'&&r.dlg&&r.btn==='Поставить в слот 4'&&r.set==='lunge,parry,whirl,wall'&&r.btn2==='В слоте 4'&&r.swap==='whirl,parry,lunge,wall','приёмы: Арсенал — 4 слота, у каждого приёма своя иконка; тап по приёму только показывает карточку, ставит кнопка «Поставить»; без окон; перестановка меняет местами; просмотр гасит «!»',JSON.stringify(r));
    ok(r.uniq===21,'приёмы: 21 своя пиксельная иконка, все разные',JSON.stringify(r.uniq));
    ok(r.noSh==='lunge,parry,whirl'&&/Нужен щит/.test(r.lock),'приёмы: без щита — 3, в Арсенале закрытый слот «Нужен щит»',JSON.stringify(r));
    ok(r.ui[0]&&!r.ui[1]&&!r.ui[2]&&r.ui[3]&&r.ui[4]===4&&/Крипта · р\.1/.test(r.ui[5]),'экран вылазки: верхняя панель вместо шапки и нижней строки, зелье кнопкой, 4 приёма дугой',JSON.stringify(r));
    ok(r.bash===false&&r.wallOk,'приёмы: приём не из набора («Толчок») в бою не срабатывает',JSON.stringify(r));
    ok(r.toast==='проверка плашки'&&/Герой/.test(r.menu)&&/Журнал/.test(r.menu),'экран вылазки: сообщение плашкой над картой; меню ≡ — Герой, Журнал',JSON.stringify(r));
    ok(r.bow[0]===3&&r.bow[1]&&/7\//.test(r.bow[2]),'экран вылазки: лук — 3 приёма без пустого слота, стрелы плашкой над «Ударом»',JSON.stringify(r));await done(p,'набор приёмов')}

  // 30tv. Превращения приёмов (шаг 5б, меч и лук): выбор на вехах владения, первый раз бесплатно, смена за золото; каждый из 18 вариантов делает своё
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      wear(o.stash.splice(o.stash.findIndex(x=>x.type==='w'&&x.v===0&&!x.th),1)[0],x=>o.stash.push(x));h.shield=A.makeItem('s',1,1);h.mx={sword:A.mxTot(30),shield:A.mxTot(30)};
      out.nw=tvNew().map(t=>t.id).join();renderHome();out.row=/Можно превратить приём/.test(document.getElementById('home').textContent);
      o.gold=100;out.free=[tvSet('lunge',1),o.gold];out.poor=tvSet('lunge',2);o.gold=1000;out.paid=[tvSet('lunge',2),o.gold,tv('lunge')];h.tv={};
      // окно выбора из карточки
      renderHome();document.querySelector('[data-tab=gear]').click();document.querySelector('[data-ast=tech]').click();document.querySelector('[data-tki=parry]').click();document.querySelector('[data-tvc=parry]').click();out.dlg=document.getElementById('dT').textContent;
      document.querySelector('[data-tvo="1"]').click();document.querySelector('#dK [data-i="0"]').click();out.pick=tv('parry');out.card=/Тяжёлый ответ/.test(document.querySelector('.tk2d').textContent);h.tv={};
      startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;tkDodgeT=tkDrT=tkNxT=0};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1},x||{})};return S.obj[n]};
      const zz=t=>new Promise(f=>setTimeout(f,t)),cell=m=>S.obj.findIndex(x=>x&&x.m===m),R0=Math.random;Math.random=()=>.5;
      const run=async(id,v,setup)=>{room();h.tv=v<0?{}:{[id]:v};const ctx=setup();await zz(1300);techUse(id);await zz(450);return ctx};
      // Выпад: укол ×2,6/1,8 без отброса; сквозной задевает врага за целью; с отходом — шаг назад и уворот
      let a=await run('lunge',-1,()=>mon(8*W+9));const d0=9999-a.m.hp;a=await run('lunge',1,()=>mon(8*W+9));out.lk=[(9999-a.m.hp)/d0,cell(a.m)===8*W+9];
      let c=await run('lunge',0,()=>[mon(8*W+10),mon(8*W+11)]);out.l0=c[1].m.hp<9999;
      c=await run('lunge',2,()=>mon(8*W+9));out.l2=[S.px<8,tkDodgeT>performance.now()];
      // Вихрь: разящий — ×2 к обычному и без задетых; широкий — враг в 2 клетках; заслон — урон по герою ×0,6
      c=await run('whirl',-1,()=>[mon(8*W+9),mon(9*W+8)]);const w0=9999-c[0].m.hp;c=await run('whirl',1,()=>[mon(8*W+9),mon(9*W+8)]);out.w1=[(9999-c[0].m.hp)/w0,c[1].m.hp===9999];
      c=await run('whirl',0,()=>[mon(8*W+9),mon(10*W+8)]);out.w0=c[1].m.hp<9999;
      c=await run('whirl',2,()=>mon(8*W+9));Math.random=()=>.99;const em={min:100,mx:100};const dg=dmgHero(em,false).d;tkDrT=0;const dn=dmgHero(em,false).d;out.w2=dg/dn;Math.random=()=>.5;
      // Отбив: тяжёлый ×3 вместо ×2; круговой — по всем вплотную; глухая защита — окно 1,6 с и лечит 8%
      const par=async v=>{const L=await run('parry',v,()=>[mon(8*W+9,{dummy:0,min:5,mx:5,agg:1}),mon(9*W+8,{dummy:0,min:5,mx:5})]);mfEnemyHit(8*W+9,L[0]);await zz(300);return L};
      c=await par(-1);const p0=9999-c[0].m.hp;c=await par(1);out.p1=(9999-c[0].m.hp)/p0;c=await par(0);out.p0=c[1].m.hp<9999;
      room();h.tv={parry:2};const mh=A.maxHp();h.hp=Math.round(mh/2);const pq=mon(8*W+9,{dummy:0,min:5,mx:5});await zz(100);techUse('parry');await zz(1300);const hp1=h.hp;mfEnemyHit(8*W+9,pq);out.p2=[h.hp-hp1,Math.round(mh*.08)];h.hp=mh;
      // лук
      h.weapon=makeBow(1,1,0);h.shield=null;h.mx={bow:A.mxTot(30)};S.arrows=60;
      c=await run('leap',2,()=>mon(8*W+9));out.b2=S.px;c=await run('leap',0,()=>[mon(8*W+9),mon(10*W+8)]);out.b0=c[1].m.stunT>performance.now()-400;
      room();h.tv={leap:1};mon(8*W+9);await zz(1300);techUse('leap');await zz(200);out.b1=tkNxT>performance.now();const em2=mon(3*W+3);const s1=strike(1,'x',em2.m),s2=strike(1,'x',em2.m);out.b1x=s1.d/s2.d;
      c=await run('pierce',2,()=>mon(8*W+11));out.r2=c.m.slowT>performance.now();
      c=await run('pierce',-1,()=>mon(8*W+11));const r0=9999-c.m.hp;c=await run('pierce',1,()=>mon(8*W+11));out.r1=(9999-c.m.hp)/r0;
      c=await run('pierce',0,()=>[mon(8*W+11),mon(10*W+12)]);out.r0=c[1].m.hp<9999;
      c=await run('pin',2,()=>mon(8*W+11));out.n2=Math.round((c.m.pinT-performance.now())/100);
      c=await run('pin',0,()=>[mon(8*W+11),mon(8*W+12)]);out.n0=c[1].m.pinT>performance.now();
      c=await run('pin',1,()=>mon(8*W+11));const q1=strike(1,'x',c.m).d;c.m.pinX=0;const q0=strike(1,'x',c.m).d;out.n1=q1/q0;
      Math.random=R0;return out});
    const nr=(x,y)=>Math.abs(x-y)<.12;
    ok(r.nw==='lunge,parry,whirl,guard,bash,wall'&&r.row&&r.free[0]&&r.free[1]===100&&!r.poor&&r.paid[0]&&r.paid[1]===800&&r.paid[2]===2,'превращения: открыты на вехах владения, строка в лагере, первый выбор бесплатно, смена 200 золота (без денег — нельзя)',JSON.stringify(r));
    ok(/Превращение/.test(r.dlg)&&r.pick===1&&r.card,'превращения: окно выбора из карточки приёма — вариант выбран, в карточке его имя',JSON.stringify(r));
    ok(nr(r.lk[0],2.6/1.8)&&r.lk[1]&&r.l0&&r.l2[0]&&r.l2[1],'меч: «Укол» ×2,6 без отброса, «Сквозной выпад» задевает врага за целью, «Выпад с отходом» — шаг назад и уворот',JSON.stringify(r));
    ok(nr(r.w1[0],2)&&r.w1[1]&&r.w0&&nr(r.w2,.6),'меч: «Разящий оборот» ×2,4 без задетых, «Широкий вихрь» — 2 клетки, «Вихрь-заслон» — урон по герою ×0,6',JSON.stringify(r));
    ok(nr(r.p1,1.5)&&r.p0&&r.p2[0]===r.p2[1],'меч: «Тяжёлый ответ» ×3, «Круговой отбив» — по всем вплотную, «Глухая защита» лечит 8%',JSON.stringify(r));
    ok(r.b2===5&&r.b0&&r.b1&&nr(r.b1x,2),'лук: «Дальний отскок» — 3 клетки, «Сбивающий» — враг в 2 клетках сбит, «Прицельный» — следующий удар ×2 (один раз)',JSON.stringify(r));
    ok(r.r2&&nr(r.r1,2/1.2)&&r.r0,'лук: «Сковывающая» замедляет, «Бронебойная» ×2 по цели, «Веер» — вторая линия',JSON.stringify(r));
    ok(r.n2>=39&&r.n2<=41&&r.n0&&nr(r.n1,1.3),'лук: «Крепкий гвоздь» 4,5 с, «Двойной гвоздь» — двое, «Мишень» +30% урона',JSON.stringify(r));await done(p,'превращения')}

  // 30tv2. Превращения 5в: топор, булава, посох, кинжал, щит — каждый из 44 вариантов делает своё; предохранители (серые, раз в 5 с, «следующий удар» не складывается)
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      const zz=t=>new Promise(f=>setTimeout(f,t)),R0=Math.random;
      startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);Math.random=()=>.5;
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;
        tkDodgeT=tkDrT=tkNxT=tkGuard=tkWall=tkHide=tkAmbT=tkSgT=tkArmT=tkExR=tkS2=0;tkNxK=2;tkStH=null;tkHideV=-1;h.hp=A.maxHp();h.chg=10};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:900,mx:900,def:0,xp:1,gold:1,dummy:1},x||{})};return S.obj[n]};
      const cell=m=>S.obj.findIndex(x=>x&&x.m===m),P=(x,y)=>y*W+x,now=()=>performance.now(),dmg=a=>9999-a.m.hp;
      const arm=(v,mx)=>{h.weapon=v===5?makeDagger(1,1):v===4?makeStaff(1,1):A.makeItem('w',1,1,v);h.shield=null;h.mx={[['sword','axe','mace','bow','staff','dagger'][v]]:A.mxTot(30)};h.chg=10};
      let T0=0;const run=async(id,v,setup,w)=>{room();h.tv=v<0?{}:{[id]:v};const c=setup();A.mfReset();A.setTgt((Array.isArray(c)?c[0]:c).m);await zz(30);T0=now();out['u_'+id+v]=techUse(id);await zz(w||650);return c};
      // ТОПОР
      arm(1);
      let a=await run('rend',-1,()=>mon(P(9,8)));const b0=a.m.bl.d;a=await run('rend',1,()=>mon(P(9,8)));out.rd1=a.m.bl.d/b0;
      let c=await run('rend',0,()=>[mon(P(9,8)),mon(P(7,8))]);out.rd0=!!(c[0].m.bl&&c[1].m.bl);
      a=await run('rend',-1,()=>mon(P(9,8)));out.rdW=[tkInK(a.m),Math.round((a.m.wkT-T0)/1000)];a.m.wkT=now()-1;out.rdW0=tkInK(a.m);
      c=await run('rend',0,()=>[mon(P(9,8)),mon(P(7,8))]);out.rdW2=tkInK(c[1].m);
      a=await run('rend',2,()=>mon(P(9,8)));out.rd2=tkInK(a.m);h.tv={};out.rd2b=tkInK(a.m);a.m.wkT=0;a.m.bl={left:3,d:5,next:now()+1000};out.rd2c=tkInK(a.m);
      c=await run('sunder',0,()=>[mon(P(9,8)),mon(P(10,8))]);out.sd0=c[1].m.sund>now();
      a=await run('sunder',1,()=>mon(P(9,8),{def:10}));out.sd1=[a.m.sundK,Math.round((a.m.sund-now())/1000)];
      a=await run('sunder',2,()=>mon(P(9,8),{def:10}));out.sd2=[tkArmV,tkArmT>now()];
      a=await run('exec',0,()=>mon(P(9,8),{hp:50,max:9999}));out.ex0=[a.m.hp<=0,A.techCd('exec')];
      a=await run('exec',0,()=>mon(P(9,8),{hp:50,max:9999,min:0,mx:0}));out.ex0g=A.techCd('exec')>5; // серый — без сброса
      room();h.tv={exec:1};const m38={hp:38,max:100};out.ex1=[execLow(m38)];h.tv={};out.ex1.push(execLow(m38));
      a=await run('exec',2,()=>{const q=mon(P(9,8),{hp:50,max:9999});h.hp=10;return q});out.ex2=h.hp>10;
      // БУЛАВА
      arm(2);
      a=await run('stun',-1,()=>mon(P(9,8)));const s0=a.m.stunT-now();a=await run('stun',1,()=>mon(P(9,8)));out.st1=Math.round((a.m.stunT-now()-s0)/100)/10;
      c=await run('stun',0,()=>[mon(P(9,8)),mon(P(10,8))]);out.st0=c[1].m.stunT>now();
      a=await run('stun',2,()=>{const q=mon(P(9,8));h.hp=10;return q},1300);out.st2=h.hp>10;
      a=await run('crush',-1,()=>mon(P(9,8)));const c0=dmg(a);a=await run('crush',1,()=>mon(P(9,8)));out.cr1=dmg(a)/c0;
      c=await run('crush',0,()=>[mon(P(9,8)),mon(P(10,8))]);out.cr0=c[1].m.hp<9999;
      a=await run('crush',2,()=>mon(P(9,8)));out.cr2=cell(a.m)!==P(9,8);
      c=await run('quake',-1,()=>[mon(P(9,8)),mon(P(10,8))]);const q0=dmg(c[0]);out.qk=c[1].m.hp===9999;
      c=await run('quake',0,()=>[mon(P(9,8)),mon(P(10,8))]);out.qk0=c[1].m.hp<9999;
      c=await run('quake',1,()=>[mon(P(9,8)),mon(P(8,9))]);out.qk1=[dmg(c[0])/q0,c[1].m.hp===9999];
      a=await run('quake',2,()=>mon(P(9,8)));out.qk2=a.m.slowT>now();
      // ПОСОХ
      arm(4);
      a=await run('frost',-1,()=>mon(P(9,8)));const f0=dmg(a),fs=a.m.slowT-T0;a=await run('frost',1,()=>mon(P(9,8)));out.fr1=dmg(a)/f0;
      a=await run('frost',2,()=>mon(P(9,8)));out.fr2=Math.round((a.m.slowT-T0)/fs*100)/100;
      c=await run('frost',0,()=>[mon(P(9,8)),mon(P(11,8))]);out.fr0=[c[1].m.hp<9999,c[1].m.slowT>now()];
      c=await run('fireball',-1,()=>[mon(P(9,8)),mon(P(10,9))]);const fb0=[dmg(c[0]),dmg(c[1])];
      c=await run('fireball',0,()=>[mon(P(9,8)),mon(P(11,8))]);out.fb0=c[1].m.hp<9999;
      c=await run('fireball',1,()=>[mon(P(9,8)),mon(P(10,9))]);out.fb1=[dmg(c[0])/fb0[0],dmg(c[1])/fb0[1]];
      c=await run('fireball',2,()=>[mon(P(9,8)),mon(P(10,8))]);out.fb2=cell(c[1].m)!==P(10,8);
      h.chg=3;a=await run('surge',-1,()=>{h.chg=3;return mon(P(9,8))});const g0=dmg(a),gc=h.chg;
      a=await run('surge',1,()=>{h.chg=3;return mon(P(9,8))});out.sg1=dmg(a)/g0;
      a=await run('surge',2,()=>{h.chg=3;return mon(P(9,8))});out.sg2=[Math.round(h.chg-gc),tkSgT>now()];
      c=await run('surge',0,()=>{h.chg=3;return[mon(P(9,8)),mon(P(8,10)),mon(P(6,8))]});out.sg0=c.map(q=>q.m.hp<9999);
      // КИНЖАЛ
      arm(5);
      c=await run('shstep',0,()=>[mon(P(10,8)),mon(P(9,8),{hp:9999})]);out.ss0=c[1].m.hp<9999;
      a=await run('shstep',1,()=>mon(P(10,8),{boss:1}));out.ss1=helpless(a.m);
      a=await run('shstep',2,()=>mon(P(10,8)));out.ss2=[A.techCd('shstep')<1];await zz(400);A.mfReset();techUse('shstep');await zz(300);out.ss2.push(A.techCd('shstep')>3);
      c=await run('hide',0,()=>[mon(P(9,8)),mon(P(8,9))]);mfHit(c[0],false);await zz(200);out.hd0=c[1].m.blindT>now();
      a=await run('hide',1,()=>mon(P(9,8)));out.hd1=[tkNxK,tkNxT>now()];
      a=await run('hide',2,()=>{h.hp=10;return mon(P(9,8))});tkHide=now()-1;await zz(120);out.hd2=h.hp>10;
      a=await run('gut',-1,()=>mon(P(9,8),{stunT:now()+9000,agg:1,spotted:1}));const u0=dmg(a);a=await run('gut',1,()=>mon(P(9,8),{stunT:now()+9000,agg:1,spotted:1}),900);out.gt1=dmg(a)/u0;
      c=await run('gut',0,()=>[mon(P(9,8),{agg:1,spotted:1}),mon(P(7,9))]);out.gt0=c[1].m.hp<9999;
      a=await run('gut',2,()=>{h.hp=10;return mon(P(9,8))});out.gt2=h.hp>10;
      // ЩИТ (с мечом; набор: щит в слотах)
      arm(0);h.shield=A.makeItem('s',1,1);h.mx.shield=A.mxTot(30);h.tks={sword:['guard','bash','wall','lunge']};
      const hit=q=>mfEnemyHit(cell(q.m),q);
      a=await run('guard',0,()=>mon(P(9,8),{dummy:0,min:50,mx:50}));hit(a);out.gd0=a.m.hp<9999;
      a=await run('guard',1,()=>mon(P(9,8),{dummy:0,min:50,mx:50}));hit(a);hit(a);out.gd1=Math.round(tkNxK*100)/100;
      a=await run('guard',2,()=>mon(P(9,8)));out.gd2=(tkGuard-T0)/1000;
      c=await run('bash',0,()=>[mon(P(9,8)),mon(P(7,8))]);out.bs0=[cell(c[0].m)!==P(9,8),cell(c[1].m)!==P(7,8)];
      a=await run('bash',1,()=>{S.t[P(10,8)]=1;return mon(P(9,8))});out.bs1=a.m.stunT>now();
      a=await run('bash',2,()=>mon(P(9,8)));out.bs2=cell(a.m)%W;
      a=await run('wall',1,()=>mon(P(9,8)));out.wl1=[tkNxK,tkNxT-now()>5000];
      a=await run('wall',2,()=>mon(P(9,8)));out.wl2=(tkWall-T0)/1000;out.wl0=tvSet('wall',0);
      // правило 4: «следующий удар» не складывается — берётся больший
      tkNxT=0;nxSet(2,5000);nxSet(1.3,5000);out.nx=tkNxK;
      Math.random=R0;return out});
    const nr=(x,y,e)=>Math.abs(x-y)<(e||.12);
    ok(nr(r.rd1,1.6,.25)&&r.rd0&&r.rd2===.65&&r.rd2b===.75&&r.rd2c===1&&r.rdW[0]===.75&&r.rdW[1]===6&&r.rdW0===1&&r.rdW2===.75,'топор: «Глубокая рана» ×1,6, «Двойная рана» — двое кровоточат и слабеют; Рана: враг слабее на 25% 6 с, «Изнуряющая» −35%; простая кровь не ослабляет',JSON.stringify(r));
    ok(r.sd0&&r.sd1[0]===.25&&r.sd1[1]>=8&&r.sd2[0]===20&&r.sd2[1],'топор: «Раскол строя» — сосед цели, «Глубокий раскол» −75% на 9 с, «Трофейная броня» +половина брони герою',JSON.stringify(r));
    ok(r.ex0[0]&&r.ex0[1]===0&&r.ex0g&&r.ex1[0]&&!r.ex1[1]&&r.ex2,'топор: «Цепная казнь» сбрасывает перезарядку (серый — нет), «Палач» с 40%, «Кровавая казнь» лечит',JSON.stringify(r));
    ok(nr(r.st1,1,.2)&&r.st0&&r.st2,'булава: «Тяжёлый звон» +1 с, «Звон» — сосед оглушён, «Передышка» лечит',JSON.stringify(r));
    ok(nr(r.cr1,1.3)&&r.cr0&&r.cr2,'булава: «Пролом» ×2,6/2, «Ударная волна» за целью, «Сбивающий удар» отбрасывает',JSON.stringify(r));
    ok(r.qk&&r.qk0&&nr(r.qk1[0],2/.6,.3)&&r.qk1[1]&&r.qk2,'булава: «Широкий разлом» 2 клетки, «Удар в упор» ×2 без соседей, «Трещины» замедляют',JSON.stringify(r));
    ok(nr(r.fr1,1.8)&&nr(r.fr2,1.6,.15)&&r.fr0[0]&&r.fr0[1],'посох: «Ледяное копьё» ×1,8, «Вечная стужа» ×1,6 дольше, «Ледяная волна» по линии',JSON.stringify(r));
    ok(r.fb0&&nr(r.fb1[0],1.8)&&nr(r.fb1[1],.5)&&r.fb2,'посох: «Большой взрыв» 2 клетки, «Сгусток» ×1,8/×0,5, «Взрывная волна» отбрасывает',JSON.stringify(r));
    ok(nr(r.sg1,1.25)&&r.sg2[0]===1&&r.sg2[1]&&r.sg0.every(Boolean),'посох: «Полный выплеск» ×1/0,8, «Бережливый» +1 заряд и защита, «Россыпь» — по разным врагам',JSON.stringify(r));
    ok(r.ss0&&r.ss1&&r.ss2[0]&&r.ss2[1],'кинжал: «Сквозь строй» задевает на пути, «Удар в спину» — даже Страж беззащитен, «Двойной шаг» — второй сразу, потом перезарядка',JSON.stringify(r));
    ok(r.hd0&&r.hd1[0]===2&&r.hd1[1]&&r.hd2,'кинжал: «Ослепляющий дым», «Удар из тени» ×2, «Отдышаться» лечит',JSON.stringify(r));
    ok(nr(r.gt1,1.5,.2)&&r.gt0&&r.gt2,'кинжал: «Разделка» 6 ударов по беззащитному, «Веер ударов» — по соседу, «Пиявка» лечит',JSON.stringify(r));
    ok(r.gd0&&nr(r.gd1,1.3,.02)&&nr(r.gd2,4.5,.05),'щит: «Шипы» ранят бьющего, «Терпение» +15% за удар, «Долгая оборона» 4,5 с',JSON.stringify(r));
    ok(r.bs0[0]&&r.bs0[1]&&r.bs1&&r.bs2===12,'щит: «Таран» толкает всех, «О стену» оглушает, «Мощный толчок» на 3 клетки',JSON.stringify(r));
    ok(r.wl1[0]===2&&r.wl1[1]&&nr(r.wl2,3,.05)&&r.wl0===false&&r.nx===2,'щит: «Стена и меч» ×2, «Крепость» 3 с, у Стены нет третьего варианта; «следующий удар» не складывается',JSON.stringify(r));await done(p,'превращения 5в')}
  // 30st. Видимость состояний (5в-1): значки над врагом, удар по состоянию — своё слово один раз в 4 с, карточка врага и строки связей в Арсенале
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home;o.mf=1;h.lvl=21;h.weapon=makeDagger(1,1);h.shield=null;h.mx={dagger:A.mxTot(30)};
      const now=performance.now(),m={id:'skel',name:'x',f:1,vs:1,hp:999,max:999,min:1,mx:2,def:10,xp:1,gold:1,stunT:now+5000,sund:now+5000,bl:{left:3,d:1,next:now+1000}};
      out.st=mStates(m,now).join();out.help=mHelpSt(m,now);m.stunT=0;out.help0=mHelpSt(m,now);
      out.hit=strike(1,'x',m).st;const ob={m};const FX=A.FX();FX.length=0;stHitFx(ob,'sund',now);stHitFx(ob,'sund',now);out.words=FX.filter(f=>f.k==='mtxt').length;out.fl=FX.filter(f=>f.k==='sfl').length;A.FX().length=0;
      out.mk=tkLinks('shstep').mk.join();out.by=tkLinks('gut').by.join();out.pv=tkLinks('pierce',2).mk.join();
      renderHome();document.querySelector('[data-tab=gear]').click();document.querySelector('[data-ast=tech]').click();document.querySelector('[data-tki=gut]').click();out.card=document.querySelector('.tk2d .tklk')?.textContent||'';
      return out});
    ok(r.st==='stun,sund,bl'&&r.help&&!r.help0,'состояния: значки оглушён/раскол/рана, «беззащитен» при оглушении',JSON.stringify(r));
    ok(r.hit==='sund'&&r.words===1&&r.fl===2,'удар по расколотой броне помечен, вспышка на каждый удар, слово — один раз',JSON.stringify(r));
    ok(r.mk==='blind'&&r.by==='help'&&r.pv==='slow'&&/Сильнее по:\s*беззащитному/.test(r.card),'Арсенал: «Создаёт / Сильнее по» у приёмов и вариантов',JSON.stringify(r));await done(p,'состояния')}
  // 30sr. Сроки (блок «Сроки»): пока открыто окно — стоит всё (оглушение, замах, перезарядка, зелье); зелья не складываются и кончаются на другом рубеже
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;h.mx={sword:A.mxTot(30)};startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const zz=t=>new Promise(f=>setTimeout(f,t));for(let i=0;i<W*H;i++){if(S.obj[i]&&S.obj[i].k==='mon')S.obj[i]=null}
      const n=(S.py+2)*W+S.px+3;S.t[n]=0;S.obj[n]={k:'mon',m:{id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1}};const m=S.obj[n].m;
      h.ps=2;h.pm=1;drinkElixir('ps',true);const b1=S.bf.spd-Date.now();drinkElixir('ps',true);out.stack=Math.round((S.bf.spd-Date.now())/1000);out.b1=Math.round(b1/1000);
      let now=performance.now();m.stunT=now+3000;m.at=now+2000;S.tcd={lunge:Date.now()+5000};
      const dl=document.getElementById('dlg');dl.hidden=false;await zz(1500);dl.hidden=true;await zz(150);now=performance.now();
      out.stun=Math.round((m.stunT-now)/100);out.at=Math.round((m.at-now)/100);out.cd=Math.round((S.tcd.lunge-Date.now())/100);out.spd=Math.round((S.bf.spd-Date.now())/100);
      A.enterFloor(2);out.after=JSON.stringify(S.bf||{});return out});
    ok(r.b1===15&&r.stack===15,'зелья: «Стремительность» 15 с, второе не складывается',JSON.stringify(r));
    ok(r.stun>=26&&r.stun<=30&&r.cd>=46&&r.cd<=50&&r.spd>=140&&r.spd<=150,'пауза: пока открыто окно, оглушение, перезарядка и зелье стоят',JSON.stringify(r));
    ok(r.after==='{}','зелья кончаются при переходе на другой рубеж',JSON.stringify(r));await done(p,'сроки')}
  // 30pr. «Вспышка»: кнопка только когда зажат; огня не тратит (шаг 7), ослепляет и отбрасывает; голема не сдвинуть — герой проскальзывает мимо; мало огня — нельзя
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;h.mx={sword:A.mxTot(30)};startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      for(let i=0;i<W*H;i++){if(S.obj[i]&&S.obj[i].k==='mon')S.obj[i]=null}
      const X=S.px,Y=S.py,c=(x,y)=>(Y+y)*W+X+x,mon=id=>({k:'mon',m:{id,name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1}});
      const room=()=>{for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){const q=c(x,y);S.t[q]=0;S.obj[q]=null;S.seen[q]=2}};
      room();S.obj[c(2,0)]=mon('ghoul');techUi();out.open=[brkPinned(),tkB.innerHTML.includes('data-t="brk"')];
      // тупик: слева, сверху и снизу стена, справа упырь
      S.t[c(-1,0)]=1;S.t[c(0,-1)]=1;S.t[c(0,1)]=1;S.obj[c(2,0)]=null;S.obj[c(1,0)]=mon('ghoul');const g=S.obj[c(1,0)].m;S.torch=50;S.hx=X+.5;S.hy=Y+.5;
      tkSig='';techUi();out.btn=tkB.innerHTML.includes('data-t="brk"');out.pin=brkPinned();
      out.use=brkUse();const now=performance.now();out.torch=S.torch;out.gc=S.obj[c(2,0)]&&S.obj[c(2,0)].m===g;out.blind=g.blindT>now&&g.stunT>now;out.cd=brkUse();
      // голем в тупике: не сдвигается — герой меняется с ним местами
      brkT=0;room();S.t[c(-1,0)]=1;S.t[c(0,-1)]=1;S.t[c(0,1)]=1;S.obj[c(1,0)]=mon('golem');const gl=S.obj[c(1,0)].m;S.torch=50;
      out.gu=brkUse();out.swap=[S.px===X+1&&S.py===Y,S.obj[c(0,0)]&&S.obj[c(0,0)].m===gl];
      // огня нет — вспышка всё равно работает (шаг 7: огня не тратит)
      brkT=0;S.px=X;S.py=Y;S.hx=X+.5;S.hy=Y+.5;room();S.t[c(-1,0)]=1;S.t[c(0,-1)]=1;S.t[c(0,1)]=1;S.obj[c(1,0)]=mon('ghoul');S.torch=0;tkSig='';techUi();
      const g2=S.obj[c(1,0)].m,t2=performance.now();const lb=tkB.querySelector('[data-t=brk]');out.low=[!!lb&&lb.classList.contains('low'),brkUse(),S.torch];out.ms=Math.round((g2.stunT-t2)/100)/10;out.cdS=Math.round((brkT-t2)/1000);
      // Страж: один в тупике — кнопки нет; Страж и упырь — упырь ослеплён, Страж нет, даже с Наковальней
      brkT=0;S.px=X;S.py=Y;S.hx=X+.5;S.hy=Y+.5;room();S.t[c(-1,0)]=1;S.t[c(0,-1)]=1;S.t[c(0,1)]=1;const bs=mon('ghoul');bs.m.boss=1;S.obj[c(1,0)]=bs;h.perks=(h.perks||[]).concat('t_anvil');
      out.bossOnly=brkPinned();S.t[c(0,1)]=0;S.obj[c(0,1)]=mon('skel');S.t[c(0,2)]=1;const sk=S.obj[c(0,1)].m;
      out.bossPin=brkPinned();out.bossUse=brkUse();const t3=performance.now();out.boss=[!(bs.m.stunT>t3),!(bs.m.blindT>t3),S.obj[c(1,0)]===bs];out.skel=sk.stunT>t3;return out});
    ok(r.open.join()==='false,false','вспышка: на просторе кнопки нет',JSON.stringify(r));
    ok(r.btn&&r.pin&&r.use&&r.torch===50&&r.gc&&r.blind&&r.cd===false,'вспышка: в тупике есть кнопка; огонь не тратится, враг ослеплён и отброшен, повтор — после перезарядки',JSON.stringify(r));
    ok(r.gu&&r.swap.join()==='true,true','вспышка: голема не сдвинуть — герой проскользнул мимо',JSON.stringify(r));
    ok(r.low.join()==='false,true,0'&&r.ms===2.5&&r.cdS===15,'вспышка: без огня работает, ослепление 2,5 с, перезарядка 15 с',JSON.stringify(r));
    ok(r.bossOnly===false&&r.bossPin&&r.bossUse&&r.boss.join()==='true,true,true'&&r.skel,'вспышка: один Страж кнопку не вызывает; Страж не слепнет и не сдвигается (и с Наковальней), соседа ослепляет',JSON.stringify(r));await done(p,'вспышка')}
  // 30sh. Ускользнуть: Теневой шаг во время замаха — удар мимо (и у Стража), кнопка горит на замахе, Шаг в сторону срабатывает, «Ускользнул!», перезарядка 6 с; без замаха — у Стража ничего
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      const zz=t=>new Promise(f=>setTimeout(f,t));startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};tkS2=0;tkAmbT=0;tgCrit=0;h.hp=A.maxHp()};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1},x||{})};return S.obj[n]};
      h.weapon=makeDagger(1,1);h.shield=null;h.mx={dagger:A.mxTot(30)};h.tv={};h.perks=['s_step'];const now=()=>performance.now();
      room();const a=mon(9+8*W,{boss:1});A.mfReset();A.setTgt(a.m);const at0=now()+300;a.m.at=at0;a.m.wu=now()-100;out.hot=shHot();out.tip=!!o.shTip;
      out.use=techUse('shstep');out.esc=[a.m.wu===0,a.m.at-at0>600,tgCrit===2,A.FX().some(f=>f.t==='Ускользнул!')];out.cd=Math.round(A.techCd('shstep'));
      room();const b=mon(9+8*W,{boss:1});A.mfReset();A.setTgt(b.m);const at1=now()+1000;b.m.at=at1;b.m.wu=0;out.hot0=shHot();techUse('shstep');out.calm=[b.m.at===at1,tgCrit===0];
      room();const c=mon(9+8*W);A.mfReset();A.setTgt(c.m);const at2=now()+200;c.m.at=at2;c.m.wu=now()-50;techUse('shstep');out.mob=[c.m.wu===0,c.m.at-at2>600];return out});
    ok(r.hot&&r.tip&&r.use,'ускользнуть: на замахе кнопка шага горит, подсказка один раз',JSON.stringify(r));
    ok(r.esc.join()==='true,true,true,true'&&r.cd===6,'ускользнуть: шаг в замах — удар Стража мимо (следующий через полный цикл), Шаг в сторону, «Ускользнул!», перезарядка 6 с',JSON.stringify(r));
    ok(r.hot0===false&&r.calm.join()==='true,true','ускользнуть: без замаха кнопка не горит, Страж бьёт как прежде',JSON.stringify(r));
    ok(r.mob.join()==='true,true','ускользнуть: обычный враг — тоже мимо',JSON.stringify(r));await done(p,'ускользнуть')}
  // 30hv. Мощный удар: 4-й приём только у двуручных меча/топора/булавы с 5-го владения; удар и отброс на клетку, перезарядка 10 с; голем не сдвинут — замах сбит; Страж — замах сбит
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;
      const zz=t=>new Promise(f=>setTimeout(f,t));startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};h.hp=A.maxHp()};
      const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1},x||{})};return S.obj[n]};
      const ids=()=>techSlots().map(t=>t.id).join();h.shield=null;h.tv={};h.perks=[];
      h.weapon=twoHand(makeItem('w',1,0,1));h.mx={axe:A.mxTot(5)};out.th=ids();
      h.mx={axe:A.mxTot(4)};out.lv4=ids();
      h.weapon=makeItem('w',1,0,1);h.mx={axe:A.mxTot(30)};out.oneH=ids();
      h.weapon=makeBow(1,0);h.mx={bow:A.mxTot(30)};out.bow=ids();
      h.weapon=twoHand(makeItem('w',1,0,0));h.mx={sword:A.mxTot(30)};out.sw=ids();
      const now=()=>performance.now();
      room();const a=mon(9+8*W);A.mfReset();A.setTgt(a.m);out.use=techUse('heavy');out.cd=Math.round(A.techCd('heavy'));await zz(500);
      out.push=[!S.obj[9+8*W],S.obj[10+8*W]===a,a.m.hp<9999];
      room();const g=mon(9+8*W,{id:'golem'});A.mfReset();A.setTgt(g.m);g.m.wu=now()-50;const g0=now()+3000;g.m.at=g0;techUse('heavy');await zz(400);
      out.gol=[S.obj[9+8*W]===g,g.m.wu===0,g.m.at!==g0];
      room();const b=mon(9+8*W,{boss:1});A.mfReset();A.setTgt(b.m);b.m.wu=now()-50;const b0=now()+3000;b.m.at=b0;techUse('heavy');await zz(400);
      out.boss=[S.obj[9+8*W]===b,b.m.wu===0,b.m.at!==b0];return out});
    ok(/heavy/.test(r.th)&&!/heavy/.test(r.lv4)&&!/heavy/.test(r.oneH)&&!/heavy/.test(r.bow)&&r.sw.split(',').length===4,'мощный удар: только двуручный меч/топор/булава с 5-го владения, у двуручного меча 4 приёма',JSON.stringify(r));
    ok(r.use&&r.cd===10&&r.push.join()==='true,true,true','мощный удар: удар и отброс на клетку, перезарядка 10 с',JSON.stringify(r));
    ok(r.gol.join()==='true,true,true'&&r.boss.join()==='true,true,true','мощный удар: голем и Страж не сдвинуты — замах сбит',JSON.stringify(r));await done(p,'мощный удар')}
  // 30mm. Выпад мимика: отступившего на 2 клетки достаёт (красная полоса, подсказка); ушёл с линии — промах и заминка; на 3 клетки — нет выпада; вплотную — обычный укус
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,out={};newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const zz=t=>new Promise(f=>setTimeout(f,t));for(let i=0;i<W*H;i++){if(S.obj[i]&&S.obj[i].k==='mon')S.obj[i]=null}
      const X=S.px,Y=S.py,c=(x,y)=>(Y+y)*W+X+x,room=()=>{for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const q=c(x,y);S.t[q]=0;S.obj[q]=null;S.seen[q]=2}S.px=X;S.py=Y;S.hx=X+.5;S.hy=Y+.5;h.hp=A.maxHp();S.chasers=[]};
      const mim=q=>{S.obj[q]={k:'mon',m:{id:'mimic',name:'x',f:1,vs:1,hp:9999,max:9999,min:5,mx:5,def:0,xp:1,gold:1,speed:0,agg:1,tok:1}};return S.obj[q].m};
      room();let m=mim(c(2,0));await zz(120);out.ch=!!m.ch;out.tip=!!o.mmTip;for(let k=0;k<4&&!out.hit;k++){if(k){room();m=mim(c(2,0))}/* герой честно уклоняется примерно от 6 % ударов — тогда выпад повторяем */const hp0=h.hp;for(let t=0;t<15&&h.hp>=hp0;t++)await zz(100);out.hit=h.hp<hp0} /* ждём выпада до 1,5 с: под нагрузкой полного прогона 0,9 с иногда не хватало (1 сбой из 800, отдельно 6/6) */
      room();m=mim(c(2,0));await zz(120);out.ch2=!!m.ch;S.py=Y+1;S.hy=Y+1.5;const hp1=h.hp;await zz(900);out.miss=[h.hp===hp1,m.stunT>performance.now()];
      room();m=mim(c(3,0));await zz(400);out.far=!m.ch;
      room();m=mim(c(1,0));await zz(400);out.near=!m.ch;return out});
    ok(r.ch&&r.tip&&r.hit,'мимик: отступившего на 2 клетки достаёт выпадом, подсказка один раз',JSON.stringify(r));
    ok(r.ch2&&r.miss.join()==='true,true','мимик: ушёл с полосы — промах и заминка',JSON.stringify(r));
    ok(r.far&&r.near,'мимик: на 3 клетки и вплотную выпада нет',JSON.stringify(r));await done(p,'мимик')}
  // 30tc. Касания боя: приём — по отпусканию внутри кнопки; увёл палец за край — отмена; край кнопки шире на 6 pt; «Вспышка» 0,3 с после появления не нажимается; палец с карты на кнопке — приём не жмёт
  {const ctx=await b.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
    await p.goto(URL);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1,"potcoach":1,"tktip":1,"ctlpick":1}')});await p.reload();await p.waitForTimeout(300);
    await p.evaluate(()=>{newRun();const A=__ash,S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;window.__noAuto=1;document.getElementById('title').hidden=true;
      wear(o.stash.splice(o.stash.findIndex(x=>x.type==='w'&&x.v===0&&!x.th),1)[0],x=>o.stash.push(x));h.mx={sword:A.mxTot(30)};startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      for(let i=0;i<W*H;i++){if(S.obj[i]&&S.obj[i].k==='mon')S.obj[i]=null}S.tcd={};hud()});await p.waitForTimeout(300);
    const cdp=await ctx.newCDPSession(p);const T=(type,tp)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:tp});
    const box=async s=>{const r=await p.locator(s).boundingBox();return{x:r.x+r.width/2,y:r.y+r.height/2,w:r.width}};const cd=()=>p.evaluate(()=>(__ash.S().tcd.parry||0)>Date.now());const reset=()=>p.evaluate(()=>{__ash.S().tcd={};techUi()});
    const pb=await box('#tkB button[data-t=parry]');
    await T('touchStart',[{x:pb.x,y:pb.y,id:1}]);await p.waitForTimeout(60);const r0=await cd();await T('touchEnd',[]);await p.waitForTimeout(60);const r1=await cd();
    await reset();await T('touchStart',[{x:pb.x,y:pb.y,id:1}]);await T('touchMove',[{x:pb.x-90,y:pb.y-90,id:1}]);await T('touchEnd',[]);await p.waitForTimeout(60);const r2=await cd();
    await reset();await T('touchStart',[{x:pb.x+pb.w/2+4,y:pb.y,id:1}]);await T('touchEnd',[]);await p.waitForTimeout(60);const r3=await cd();
    // палец ведёт героя с карты и заезжает на кнопку: это всё ещё движение, приём не жмётся
    await reset();const cv=await box('#cv'),hx0=await p.evaluate(()=>__ash.S().hx);await T('touchStart',[{x:cv.x,y:cv.y,id:1}]);for(let i=1;i<=5;i++){await T('touchMove',[{x:cv.x+i*10,y:cv.y,id:1}]);await p.waitForTimeout(20)}
    await T('touchMove',[{x:pb.x,y:pb.y,id:1}]);await p.waitForTimeout(40);const mv=await p.evaluate(h=>__ash.S().hx!==h,hx0);await T('touchEnd',[]);await p.waitForTimeout(60);const r4=await cd();
    { // поле ходьбы пальцем: герой идёт; второй палец жмёт приём, пока первый на поле; страница не прокручивается
      await reset();const pd=await box('#atkB'),x0=await p.evaluate(()=>__ash.S().hx);await T('touchStart',[{x:pd.x,y:pd.y,id:1}]);for(let i=1;i<=3;i++){await T('touchMove',[{x:pd.x-i*10,y:pd.y,id:1}]);await p.waitForTimeout(20)}
      await p.waitForTimeout(300);const pm=await p.evaluate(h=>__ash.S().hx<h-.2,x0);await T('touchStart',[{x:pd.x-30,y:pd.y,id:1},{x:pb.x,y:pb.y,id:2}]);await p.waitForTimeout(40);await T('touchEnd',[{x:pb.x,y:pb.y,id:2}]);await p.waitForTimeout(60);const p2=await cd(),still=await p.evaluate(()=>__ash.S().moving);
      await T('touchEnd',[]);await p.waitForTimeout(80);const x1=await p.evaluate(()=>__ash.S().hx);await p.waitForTimeout(200);const stop=await p.evaluate(h=>Math.abs(__ash.S().hx-h)<.01,x1),sc=await p.evaluate(()=>scrollY+document.scrollingElement.scrollTop);
      ok(pm&&p2&&still&&stop&&!sc,'касания: поле ходьбы — палец ведёт героя, второй палец жмёт приём (герой идёт дальше), отпустил — стоит, страница не сдвинулась',JSON.stringify({pm,p2,still,stop,sc}))}
    { // зелье (тратит запас): срабатывает только при отпускании внутри; увёл палец — отмена; палец с карты на зелье — не пьёт
      const pots=()=>p.evaluate(()=>__ash.S().hero.potions);
      const pr=()=>p.evaluate(()=>{const h=__ash.S().hero;h.potions=3;h.hp=5;hud()});await pr();const qb=await box('#qpot');
      await T('touchStart',[{x:qb.x,y:qb.y,id:1}]);await p.waitForTimeout(60);const q0=await pots();await T('touchMove',[{x:qb.x-90,y:qb.y-90,id:1}]);await T('touchEnd',[]);await p.waitForTimeout(80);const q1=await pots();
      const cv2=await box('#cv');await T('touchStart',[{x:cv2.x,y:cv2.y,id:1}]);for(let i=1;i<=5;i++){await T('touchMove',[{x:cv2.x+i*10,y:cv2.y,id:1}]);await p.waitForTimeout(20)}await T('touchMove',[{x:qb.x,y:qb.y,id:1}]);await T('touchEnd',[]);await p.waitForTimeout(80);const q2=await pots();
      await T('touchStart',[{x:qb.x,y:qb.y,id:1}]);await T('touchEnd',[]);await p.waitForTimeout(80);const q3=await pots();
      ok(q0===3&&q1===3&&q2===3&&q3===2,'касания: зелье — только отпусканием внутри; увёл палец — не выпито; палец с карты — не выпито',JSON.stringify({q0,q1,q2,q3}))}
    // долгое нажатие: название над кнопкой, приём не срабатывает
    await reset();await T('touchStart',[{x:pb.x,y:pb.y,id:1}]);await p.waitForTimeout(600);const lp=await p.evaluate(()=>{const t=document.getElementById('tkTip');return t&&!t.hidden?t.textContent:''});await T('touchEnd',[]);await p.waitForTimeout(60);const r5=await cd();
    const lpOff=await p.evaluate(()=>document.getElementById('tkTip').hidden);
    // панель: соседние кнопки дуги — на одинаковом расстоянии (12 pt между краями), зелье и кнопки не перекрываются
    const geo=await p.evaluate(()=>{const c=e=>{const r=e.getBoundingClientRect();return[(r.left+r.right)/2,(r.top+r.bottom)/2,r.width/2]};const B=[...document.querySelectorAll('#tkB button:not(.brk)')].map(c),q=c(document.getElementById('qpot')),a=c(document.getElementById('atkB'));
      const gaps=B.slice(1).map((x,i)=>Math.round(Math.hypot(x[0]-B[i][0],x[1]-B[i][1])-x[2]-B[i][2]));const all=[...B,q,a];let ov=0;for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)if(Math.hypot(all[i][0]-all[j][0],all[i][1]-all[j][1])<all[i][2]+all[j][2]+8)ov++;return{gaps,ov,n:B.length}});
    // «Вспышка»: только что появилась — касание не жжёт огонь; через 0,3 с — жжёт
    await p.evaluate(()=>{const A=__ash,S=A.S(),[W]=A.WH(),X=S.px,Y=S.py,c=(x,y)=>(Y+y)*W+X+x;for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){const q=c(x,y);S.t[q]=0;S.obj[q]=null;S.seen[q]=2}
      S.t[c(-1,0)]=1;S.t[c(0,-1)]=1;S.t[c(0,1)]=1;S.obj[c(1,0)]={k:'mon',m:{id:'ghoul',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1}};S.torch=60;S.home.brkTip=1;brkT=0;brkShown=0;techUi()});
    const fb=await box('#tkB button[data-t=brk]');await T('touchStart',[{x:fb.x,y:fb.y,id:1}]);await T('touchEnd',[]);await p.waitForTimeout(60);const f1=await p.evaluate(()=>brkT>0);
    await p.waitForTimeout(350);await T('touchStart',[{x:fb.x,y:fb.y,id:1}]);await T('touchEnd',[]);await p.waitForTimeout(60);const f2=await p.evaluate(()=>brkT>0);
    ok(!r0&&r1,'касания: приём срабатывает при отпускании, а не при касании',[r0,r1]+'');
    ok(!r2,'касания: увёл палец за край кнопки — приём отменён');
    ok(r3,'касания: касание чуть мимо края (4 pt) — всё равно нажатие');
    ok(mv&&!r4,'касания: палец с карты заехал на кнопку — герой идёт, приём не нажат',[mv,r4]+'');
    // «Вспышка» под пальцем исчезла (героя больше не зажимают): название не висит, нажатие снято, следующий приём жмётся
    await p.evaluate(()=>{const A=__ash,S=A.S(),[W]=A.WH();for(let i=0;i<S.obj.length;i++)if(S.obj[i]&&S.obj[i].k==='mon')S.obj[i]=null;S.obj[S.py*W+S.px+1]={k:'mon',m:{id:'ghoul',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1,dummy:1}};S.torch=60;brkT=0;brkShown=0;techUi()});await p.waitForTimeout(400);const fb2=await box('#tkB button[data-t=brk]');await T('touchStart',[{x:fb2.x,y:fb2.y,id:1}]);await p.waitForTimeout(600);
    const g1=await p.evaluate(()=>!document.getElementById('tkTip').hidden);await p.evaluate(()=>{const A=__ash,S=A.S();for(let i=0;i<S.obj.length;i++)if(S.obj[i]&&S.obj[i].k==='mon')S.obj[i]=null});await p.waitForTimeout(300);
    const g2=await p.evaluate(()=>document.getElementById('tkTip').hidden&&!document.querySelector('#tkB button[data-t=brk]'));await T('touchEnd',[]);
    await reset();const pb2=await box('#tkB button[data-t=parry]');await T('touchStart',[{x:pb2.x,y:pb2.y,id:1}]);await T('touchEnd',[]);await p.waitForTimeout(60);const g3=await cd();
    ok(g1&&g2&&g3,'касания: «Вспышка» пропала под пальцем — название исчезло, следующий приём жмётся',[g1,g2,g3]+'');
    ok(/Отбив/.test(lp)&&!r5&&lpOff,'касания: долгое нажатие — название над кнопкой, приём не срабатывает',JSON.stringify([lp,r5,lpOff]));
    ok(geo.n>=3&&geo.gaps.every(g=>g>=11&&g<=13)&&geo.ov===0,'панель: промежутки дуги ровно ~12 pt, зелье и кнопки не перекрываются',JSON.stringify(geo));
    ok(f1===false&&f2===true,'касания: «Вспышка» сразу после появления не нажимается, через 0,3 с — да',[f1,f2]+'');
    await done(p,'касания боя');await ctx.close()}
  // 30ct. Раскладка управления: по умолчанию прежняя (ничего не сдвинулось); «одной рукой» — поле на дуге пальца, кнопки не налезают; плавающее поле встаёт под палец; тап в зоне — обычный тап по карте; высота поднимает весь блок
  {const ctx=await b.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
    await p.goto(URL);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1,"potcoach":1,"tktip":1,"ctlpick":1}')});await p.reload();await p.waitForTimeout(300);
    await p.evaluate(()=>{newRun();const A=__ash,S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;window.__noAuto=1;document.getElementById('title').hidden=true;
      wear(o.stash.splice(o.stash.findIndex(x=>x.type==='w'&&x.v===0&&!x.th),1)[0],x=>o.stash.push(x));wear(makeItem('s',1,1,0,1),x=>o.stash.push(x));h.mx={sword:A.mxTot(30),shield:A.mxTot(30)};startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      for(let y=Math.max(1,S.py-9);y<=Math.min(H-2,S.py+9);y++)for(let x=Math.max(1,S.px-9);x<=Math.min(W-2,S.px+9);x++){const q=y*W+x;S.t[q]=0;S.obj[q]=null;S.seen[q]=2}
      for(let i=0;i<W*H;i++){if(S.obj[i]&&S.obj[i].k==='mon')S.obj[i]=null}S.tcd={};h.potions=2;hud();mfBtn()});await p.waitForTimeout(400);
    const cdp=await ctx.newCDPSession(p);const T=(type,tp)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:tp});
    const geo=()=>p.evaluate(()=>{const V=document.getElementById('view'),bb=parseFloat(getComputedStyle(V).borderBottomWidth)||0,v0=V.getBoundingClientRect(),v={width:v0.width,height:v0.height,right:v0.right,bottom:v0.bottom-bb},c=e=>{const r=e.getBoundingClientRect();return{id:e.dataset.t||e.id,x:Math.round(v.right-(r.left+r.right)/2),y:Math.round(v.bottom-(r.top+r.bottom)/2),w:r.width}};
      return{m:__ash.ctl().m,h:__ash.ctl().h,vw:v.width,vh:v.height,vr:v.right,vb:v.bottom,L:[...document.querySelectorAll('#atkB,#qpot,#tkB button')].filter(e=>!e.hidden).map(c)}});
    const gD=await geo(),at=(g,id)=>g.L.find(e=>e.id===id);
    ok(gD.m==='one'&&gD.h===0&&gD.L.length===6,'управление: по умолчанию «Одной рукой» (владелец 2026-12-20)',JSON.stringify(gD));
    await p.evaluate(()=>{__ash.ctl().m='old';ctlPlace()});await p.waitForTimeout(80);const g0=await geo();
    ok(g0.m==='old'&&g0.h===0&&at(g0,'atkB').x===52&&at(g0,'atkB').y===52&&at(g0,'qpot').x===176&&at(g0,'qpot').y===52&&g0.L.length===6,'управление: прежняя раскладка (в меню её нет, код сохранён) — поле в углу, зелье и четыре приёма на своих местах',JSON.stringify(g0));
    await p.evaluate(()=>{__ash.ctl().m='one';ctlPlace()});await p.waitForTimeout(80);const g1=await geo(),f1=at(g1,'atkB');
    let gap=1e9,ins=true;for(const a of g1.L){if(a.x-a.w/2<0||a.y-a.w/2<0||a.x+a.w/2>g1.vw)ins=false;for(const c of g1.L)if(a!==c)gap=Math.min(gap,Math.hypot(a.x-c.x,a.y-c.y)-a.w/2-c.w/2)}
    const rF=Math.hypot(f1.x,f1.y+34);
    const R1=await p.evaluate(()=>__ash.ctl().r),g4t=at(g1,'guard');
    ok(g1.L.length===6&&ins&&gap>=10&&rF>170&&rF<210&&g1.L.every(e=>e===f1||Math.abs(Math.hypot(e.x-f1.x,e.y-f1.y)-R1)<=2)&&at(g1,'qpot').x>f1.x&&g4t.x<f1.x&&g4t.y>f1.y,'управление «одной рукой»: поле в ~190 pt от угла; зелье и приёмы — тесным веером вокруг поля (зелье слева, защита щита справа сверху), ничего не налезает и не уходит за край',JSON.stringify({gap:Math.round(gap),rF:Math.round(rF),ins,L:g1.L}));
    { // плавающее поле: касание карты рядом с полем — поле встаёт под палец, палец ведёт героя; отпустил — поле дома, герой стоит
      const tx=g1.vr-f1.x-50,ty=g1.vb-f1.y+30, /* под полем: рядом нет кнопок (касание у кнопки — нажатие кнопки) */el=await p.evaluate(([x,y])=>document.elementFromPoint(x,y).id,[tx,ty]),x0=await p.evaluate(()=>__ash.S().hx);
      await T('touchStart',[{x:tx,y:ty,id:1}]);await p.waitForTimeout(40);const g2=await geo(),f2=at(g2,'atkB');for(let i=1;i<=3;i++){await T('touchMove',[{x:tx-i*10,y:ty,id:1}]);await p.waitForTimeout(20)}
      await p.waitForTimeout(300);const went=await p.evaluate(h=>__ash.S().hx<h-.2,x0);await T('touchEnd',[]);await p.waitForTimeout(120);const g3=await geo(),f3=at(g3,'atkB'),x1=await p.evaluate(()=>__ash.S().hx);await p.waitForTimeout(250);const stop=await p.evaluate(h=>Math.abs(__ash.S().hx-h)<.01,x1);
      ok(el==='cv'&&Math.abs(g2.vr-f2.x-tx)<=2&&Math.abs(g2.vb-f2.y-ty)<=2&&went&&f3.x===f1.x&&f3.y===f1.y&&stop,'управление «одной рукой»: коснулся карты рядом с полем — поле встало под палец и ведёт героя; отпустил — поле вернулось, герой стоит',JSON.stringify({el,tx,ty,f2,went,f3,stop}));
      // тап в той же зоне без движения — обычный тап по карте: герой идёт к клетке
      const y0=await p.evaluate(()=>[__ash.S().hx,__ash.S().hy]);await T('touchStart',[{x:tx,y:ty,id:1}]);await p.waitForTimeout(40);await T('touchEnd',[]);await p.waitForTimeout(500);const y1=await p.evaluate(()=>[__ash.S().hx,__ash.S().hy]);
      ok(Math.hypot(y1[0]-y0[0],y1[1]-y0[1])>.3,'управление «одной рукой»: короткий тап в зоне поля — это тап по карте, герой идёт к клетке',JSON.stringify({y0,y1}));
      await p.evaluate(()=>stopMove());await p.waitForTimeout(100);
      { // видео Мины: игра сама остановила героя посреди ходьбы (stopMove) — поле не «заедает»: ручка на месте, следующее касание поля ведёт героя
        await T('touchStart',[{x:tx,y:ty,id:1}]);await p.waitForTimeout(40);await T('touchMove',[{x:tx-20,y:ty,id:1}]);await p.waitForTimeout(60);await p.evaluate(()=>stopMove());await p.waitForTimeout(40);await T('touchEnd',[]);await p.waitForTimeout(120);
        const st=await p.evaluate(()=>{const a=document.getElementById('atkB'),k=a.querySelector('.kn');return{dr:a.classList.contains('dr'),kn:k?k.style.transform:''}}),g7=await geo(),f7=at(g7,'atkB');
        const cx=g7.vr-f7.x,cy=g7.vb-f7.y,x0=await p.evaluate(()=>[__ash.S().hx,__ash.S().hy]);await T('touchStart',[{x:cx,y:cy,id:2}]);for(let i=1;i<=3;i++){await T('touchMove',[{x:cx,y:cy-i*10,id:2}]);await p.waitForTimeout(20)}await p.waitForTimeout(300);
        const x1=await p.evaluate(()=>[__ash.S().hx,__ash.S().hy]);await T('touchEnd',[]);await p.waitForTimeout(120);await p.evaluate(()=>stopMove());
        ok(!st.dr&&!st.kn&&f7.x===f1.x&&f7.y===f1.y&&Math.hypot(x1[0]-x0[0],x1[1]-x0[1])>.2,'управление: игра остановила героя посреди ходьбы — поле не заедает: ручка на месте, поле дома, следующее касание ведёт героя',JSON.stringify({st,f7,x0,x1}))}
      // прежняя раскладка: то же касание карты поле не трогает
      await p.evaluate(()=>{__ash.ctl().m='old';ctlPlace()});await p.waitForTimeout(60);await T('touchStart',[{x:tx,y:ty,id:1}]);await p.waitForTimeout(40);const g4=await geo();await T('touchEnd',[]);await p.waitForTimeout(60);await p.evaluate(()=>stopMove());
      ok(at(g4,'atkB').x===52&&at(g4,'atkB').y===52,'управление: в прежней раскладке касание карты поле ходьбы не двигает',JSON.stringify(at(g4,'atkB')))}
    await p.evaluate(()=>{__ash.ctl().h=40;__ash.ctl().x=30;ctlPlace()});await p.waitForTimeout(60);const g5=await geo();await p.evaluate(()=>{__ash.ctl().m='one';ctlPlace()});await p.waitForTimeout(60);const g6=await geo();
    ok(g5.L.every(e=>e.y===at(g0,e.id).y+40&&e.x===at(g0,e.id).x+30)&&g6.L.every(e=>e.y===at(g1,e.id).y+40&&e.x===at(g1,e.id).x+30),'управление: высота и сдвиг влево двигают весь блок (поле, зелье, приёмы) в обеих раскладках',JSON.stringify({g5:g5.L,g6:g6.L}));
    { // меню ≡ → «Управление»: полоска настройки; кнопки героя для пробы в игре нет (она стёрла бы настоящего героя)
      await p.evaluate(()=>{__ash.ctl().h=0;__ash.ctl().x=0;ctlPlace();rMenu()});await p.waitForTimeout(80);const mn=await p.evaluate(()=>[...document.querySelectorAll('#dK button')].map(b=>b.textContent));
      await p.evaluate(()=>{[...document.querySelectorAll('#dK button')].find(b=>b.textContent==='Управление').click()});await p.waitForTimeout(80);
      const bar=await p.evaluate(()=>{const b=document.getElementById('ctlBar');if(!b||b.hidden)return null;const old=!!b.querySelector('[data-c=old]');b.querySelector('[data-c=two]').click();const m1=__ash.ctl().m;b.querySelector('[data-c=one]').click();b.querySelector('[data-c=up]').click();b.querySelector('[data-c=lf]').click();const r={old,m1,m2:__ash.ctl().m,h:__ash.ctl().h,x:__ash.ctl().x,ls:JSON.parse(localStorage.getItem('ashdepths_ctl'))};b.querySelector('[data-c=x]').click();r.hid=b.hidden;return r});
      ok(mn.includes('Управление')&&!mn.some(t=>/проб/i.test(t))&&bar&&!bar.old&&bar.m1==='two'&&bar.m2==='one'&&bar.h===10&&bar.x===10&&bar.ls.m==='one'&&bar.ls.h===10&&bar.hid,'управление: меню ≡ → «Управление» открывает полоску; раскладка, высота и сдвиг меняются и запоминаются; «героя для пробы» в игре нет',JSON.stringify({mn,bar}))}
    { // адаптивная прозрачность: врагов не видно — кнопки полупрозрачные; враг на виду — яркие; в прежней раскладке без подъёма — всегда яркие
      const dim=()=>p.evaluate(()=>({c:document.getElementById('view').classList.contains('cdim'),o:+getComputedStyle(document.querySelector('#tkB button')).opacity}));
      await p.evaluate(()=>{const c=__ash.ctl();c.m='one';c.h=0;c.x=0;ctlPlace()});await p.waitForTimeout(2100);const d0=await dim();
      await p.evaluate(()=>{const S=__ash.S(),[W]=__ash.WH(),c=[[0,-2],[2,0],[-2,0],[0,2],[1,-1],[-1,-1],[1,1],[-1,1]].map(([x,y])=>(S.py+y)*W+S.px+x),n=c.find(k=>!S.t[k]&&!S.obj[k]);S.obj[n]={k:'mon',m:{id:'skel',name:'x',f:1,vs:1,hp:9999,max:9999,min:0,mx:0,def:0,xp:1,gold:1}};S.seen[n]=2;window.__mn=n});await p.waitForTimeout(500);const d1=await dim();
      await p.evaluate(()=>{__ash.S().obj[window.__mn]=null});await p.waitForTimeout(700);const d2=await dim();await p.waitForTimeout(1500);const d3=await dim();
      await p.evaluate(()=>{const c=__ash.ctl();c.m='old';ctlPlace()});await p.waitForTimeout(400);const d4=await dim();
      ok(d0.c&&d0.o<.5&&!d1.c&&d1.o>.95&&!d2.c&&d3.c&&!d4.c&&d4.o>.95,'управление: врагов не видно — кнопки полупрозрачные; враг на виду — яркие и ещё 1,5 с после; в прежней раскладке — всегда яркие',JSON.stringify({d0,d1,d2,d3,d4}))}
    { // промах мимо кнопки (видео Мины): касание в 10 pt от края щита — не двигает поле и героя; в 10 pt от зелья — пьёт зелье
      await p.evaluate(()=>{const c=__ash.ctl();c.m='one';c.h=0;c.x=0;c.a=0;ctlPlace();const S=__ash.S();S.hero.hp=Math.round(__ash.maxHp()/3);S.hero.potions=2;hud();mfBtn()});await p.waitForTimeout(200);
      const pt=await p.evaluate(()=>{const c=e=>{const r=e.getBoundingClientRect();return[(r.left+r.right)/2,(r.top+r.bottom)/2,e.offsetWidth/2]},[fx,fy]=c(document.getElementById('atkB')),[gx,gy,gr]=c(document.querySelector('#tkB button[data-t="guard"]')),[qx,qy,qr]=c(document.getElementById('qpot')),
        dg=Math.hypot(fx-gx,fy-gy),dq=Math.hypot(fx-qx,fy-qy);return{g:[gx+(fx-gx)/dg*(gr+10),gy+(fy-gy)/dg*(gr+10)],q:[qx-qr-10,qy],f:[fx,fy]}});
      const s0=await p.evaluate(()=>({hx:__ash.S().hx,hy:__ash.S().hy,pot:__ash.S().hero.potions}));
      const el=await p.evaluate(([x,y])=>document.elementFromPoint(x,y).id,pt.g);
      await T('touchStart',[{x:pt.q[0],y:pt.q[1],id:1}]);await p.waitForTimeout(60);await T('touchEnd',[]);await p.waitForTimeout(300);const pot=await p.evaluate(()=>__ash.S().hero.potions);await p.waitForTimeout(1200);
      await T('touchStart',[{x:pt.g[0],y:pt.g[1],id:1}]);await p.waitForTimeout(60);const fm=await p.evaluate(()=>{const r=document.getElementById('atkB').getBoundingClientRect();return[(r.left+r.right)/2,(r.top+r.bottom)/2]});await T('touchEnd',[]);await p.waitForTimeout(400);
      const s1=await p.evaluate(()=>({hx:__ash.S().hx,hy:__ash.S().hy}));
      const gd=await p.evaluate(()=>document.querySelector('#tkB button[data-t="guard"]').classList.contains('cd'));
      ok(gd&&el==='cv'&&Math.hypot(fm[0]-pt.f[0],fm[1]-pt.f[1])<1&&Math.hypot(s1.hx-s0.hx,s1.hy-s0.hy)<.05&&pot===s0.pot-1,'управление: касание рядом с кнопкой (палец толще кнопки) нажимает её — поле не прыгает под палец, герой не шагает, Отбив сработал; рядом с зельем — пьёт',JSON.stringify({el,fm,pt,s0,s1,pot,gd}))}
    { // «двумя руками»: поле слева (70 pt от левого края), справа ровная дуга приёмов и зелье отдельно; ничего не налезает и не уходит за край; поле встаёт под левый палец
      await p.evaluate(()=>{const c=__ash.ctl();c.m='two';c.h=0;c.x=0;c.r=110;ctlPlace()});await p.waitForTimeout(80);const g=await geo(),f=at(g,'atkB');
      let gp=1e9,ins=true;for(const a of g.L){if(a.x-a.w/2<0||a.y-a.w/2<0||a.x+a.w/2>g.vw)ins=false;for(const c of g.L)if(a!==c)gp=Math.min(gp,Math.hypot(a.x-c.x,a.y-c.y)-a.w/2-c.w/2)}
      const right=g.L.filter(e=>e!==f).every(e=>e.x<g.vw/2+40);
      const tx=g.vr-f.x+10,ty=g.vb-f.y-50;await T('touchStart',[{x:tx,y:ty,id:1}]);await p.waitForTimeout(40);const g2=await geo(),f2=at(g2,'atkB');await T('touchEnd',[]);await p.waitForTimeout(120);const g3=await geo(),f3=at(g3,'atkB');
      ok(g.L.length===6&&Math.abs(g.vw-f.x-70)<=2&&ins&&gp>=7.5&&right&&Math.abs(g2.vr-f2.x-tx)<=2&&Math.abs(g2.vb-f2.y-ty)<=2&&f3.x===f.x&&f3.y===f.y,'управление «двумя руками»: поле слева под левым пальцем, справа ровная дуга из четырёх приёмов и зелье отдельно; ничего не налезает; поле встаёт под палец и возвращается',JSON.stringify({L:g.L,gp,ins,right,f2,f3}));
      // зеркало для левшей: каждая кнопка ровно напротив своего места, высота та же; поле встаёт под правый палец; выключили — всё на прежних местах
      await p.evaluate(()=>{__ash.ctl().l=1;ctlPlace()});await p.waitForTimeout(80);const gm=await geo(),fm=at(gm,'atkB');
      const mir=g.L.every(a=>gm.L.some(c=>c.id===a.id&&Math.abs(c.x-(g.vw-a.x))<=2&&Math.abs(c.y-a.y)<=1));
      const mx=g.vr-fm.x-10,my=g.vb-fm.y-50;await T('touchStart',[{x:mx,y:my,id:1}]);await p.waitForTimeout(40);const gm2=await geo(),fm2=at(gm2,'atkB');await T('touchEnd',[]);await p.waitForTimeout(120);
      await p.evaluate(()=>{__ash.ctl().l=0;ctlPlace()});await p.waitForTimeout(80);const gb=await geo(),back=g.L.every(a=>gb.L.some(c=>c.id===a.id&&c.x===a.x&&c.y===a.y));
      ok(mir&&Math.abs(fm.x-70)<=2&&Math.abs(gm2.vr-fm2.x-mx)<=2&&Math.abs(gm2.vb-fm2.y-my)<=2&&back,'управление: зеркало для левшей — раскладка отражена, поле справа встаёт под палец; выключили — всё на местах',JSON.stringify({mir,fm,fm2,back}));
      { // значок смены рук (2026-12-20): виден, рисует раскладку, на которую переключит; нажатие — смена; у каждой раскладки своя высота;
        // палец держит поле — смена после отпускания; галочка прячет значок
        const hv=()=>p.evaluate(()=>{const b=document.getElementById('rHand');return{m:__ash.ctl().m,h:__ash.ctl().h,vis:!b.hidden&&b.offsetWidth>0,two:b.querySelectorAll('g').length===2}});
        await p.evaluate(()=>{const c=__ash.ctl();c.m='one';c.h=0;c.k={};c.hs=1;ctlPlace();ctlHandDraw()});const h0=await hv();
        await p.evaluate(()=>document.getElementById('rHand').click());await p.waitForTimeout(80);const h1=await hv();
        await p.evaluate(()=>{__ash.ctl().h=30;ctlPlace()});await p.evaluate(()=>document.getElementById('rHand').click());await p.waitForTimeout(80);const h2=await hv();
        await p.evaluate(()=>document.getElementById('rHand').click());await p.waitForTimeout(80);const h3=await hv();
        const gq=await geo(),fq=at(gq,'atkB'),cx=gq.vr-fq.x,cy=gq.vb-fq.y;await T('touchStart',[{x:cx,y:cy,id:1}]);await p.waitForTimeout(40);
        await p.evaluate(()=>document.getElementById('rHand').click());await p.waitForTimeout(80);const hd=await hv();await T('touchEnd',[]);await p.waitForTimeout(150);const hu=await hv();await p.evaluate(()=>stopMove());
        await p.evaluate(()=>{__ash.ctl().hs=0;ctlHandDraw()});const hh=await hv();await p.evaluate(()=>{const c=__ash.ctl();c.hs=1;c.m='one';c.h=0;c.k={};ctlPlace();ctlHandDraw()});
        ok(h0.vis&&h0.two&&h1.m==='two'&&!h1.two&&h2.m==='one'&&h2.h===0&&h3.m==='two'&&h3.h===30&&hd.m==='two'&&hu.m==='one'&&!hh.vis,'управление: значок смены рук — одно нажатие меняет раскладку, на значке та, на которую переключит; у каждой раскладки своя высота; палец на поле — смена после отпускания; можно спрятать',JSON.stringify({h0,h1,h2,h3,hd,hu,hh}))}
      await p.evaluate(()=>{__ash.ctl().m='old';ctlPlace();stopMove()})}
    ok(!p.errs.length,'управление: без ошибок на странице',p.errs.join('; '));await ctx.close()}

  // 30pp. Зелье — одно постоянное место (мышечная память): при 0, 2 и 4 приёмах там же; «Вспышки» нет, пока героя не зажали
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home,out={};o.mf=1;window.__noAuto=1;
      const zz=t=>new Promise(f=>setTimeout(f,t)),C=e=>{const r=e.getBoundingClientRect();return Math.round(r.left)+','+Math.round(r.top)};
      const w=o.stash.findIndex(x=>x.type==='w'&&x.v===0&&!x.th);if(w>=0)wear(o.stash.splice(w,1)[0],x=>o.stash.push(x));h.potions=2;
      const at=async(lv,sh)=>{h.mx={sword:A.mxTot(lv),shield:A.mxTot(sh)};await zz(500);return [document.querySelectorAll('#tkB button:not(.brk)').length,C(document.getElementById('qpot')),!!document.querySelector('#tkB .brk')]};
      h.mx={sword:0};startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const [W]=A.WH();for(let i=0;i<S.obj.length;i++)if(S.obj[i]&&S.obj[i].k==='mon')S.obj[i]=null;
      out.a=await at(0,0);out.b=await at(15,0);const si=o.stash.findIndex(x=>x.type==='s');if(si>=0)wear(o.stash.splice(si,1)[0],x=>o.stash.push(x));out.c=await at(30,30);return out});
    ok(r.a[0]===0&&r.b[0]===2&&r.c[0]===4&&r.a[1]===r.b[1]&&r.b[1]===r.c[1]&&!r.a[2]&&!r.b[2]&&!r.c[2],'зелье: одно место при 0, 2 и 4 приёмах; «Вспышки» нет, пока не зажали',JSON.stringify(r));await done(p,'зелье на месте')}
  // 30gp. Защита от случайных нажатий (iPhone SE, 4 приёма и «Вспышка» сразу): приёмы — 12 pt, вокруг зелья и «Вспышки» ≥14 pt, активные зоны (+6 pt) не пересекаются
  {const p=await fresh({mf:1});await p.setViewportSize({width:375,height:667});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home;o.mf=1;window.__noAuto=1;
      const zz=t=>new Promise(f=>setTimeout(f,t));const tk=(k)=>{const i=o.stash.findIndex(x=>x.type===k&&(k!=='w'||x.v===0&&!x.th));if(i>=0)wear(o.stash.splice(i,1)[0],x=>o.stash.push(x))};tk('w');tk('s');
      h.mx={sword:A.mxTot(30),shield:A.mxTot(30)};h.potions=2;startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const [W,H]=A.WH();for(let i=0;i<W*H;i++)if(S.obj[i]&&S.obj[i].k==='mon')S.obj[i]=null;
      const X=S.px,Y=S.py,c=(x,y)=>(Y+y)*W+X+x,mon=id=>({k:'mon',m:{id,name:'x',f:1,vs:1,hp:90,max:90,min:0,mx:0,def:0,xp:1,gold:1,dummy:1}});
      for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){const q=c(x,y);S.t[q]=0;S.obj[q]=null;S.seen[q]=2}
      S.t[c(-1,0)]=1;S.t[c(0,-1)]=1;S.obj[c(1,0)]=mon('ghoul');S.obj[c(0,1)]=mon('skel');S.torch=60;o.brkTip=1;hud();await zz(800);
      window.__gaps=()=>{const bs=[...document.querySelectorAll('#tkB button,#qpot,#atkB')].filter(e=>!e.hidden&&e.offsetWidth),o=[];
 const box=e=>{const r=e.getBoundingClientRect();return r},nm=e=>e.dataset.t||e.id;
 for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=box(bs[i]),c=box(bs[j]);let g;
  if(nm(bs[i])==='brk'||nm(bs[j])==='brk'){const [p,q]=nm(bs[i])==='brk'?[a,c]:[c,a],cx=(q.left+q.right)/2,cy=(q.top+q.bottom)/2,dx=Math.max(p.left-cx,0,cx-p.right),dy=Math.max(p.top-cy,0,cy-p.bottom);g=Math.hypot(dx,dy)-q.width/2}
  else g=Math.hypot((a.left+a.right-c.left-c.right)/2,(a.top+a.bottom-c.top-c.bottom)/2)-a.width/2-c.width/2;
  o.push([nm(bs[i]),nm(bs[j]),Math.round(g)])}return o};
      const G=__gaps(),key=x=>x[0]==='qpot'||x[1]==='qpot'||x[0]==='brk'||x[1]==='brk';
      return {n:document.querySelectorAll('#tkB button:not(.brk)').length,brk:!!document.querySelector('#tkB .brk'),tech:Math.min(...G.filter(x=>!key(x)).map(x=>x[2])),hot:Math.min(...G.filter(key).map(x=>x[2])),G:G.filter(x=>x[2]<30)}});
    const pot=Math.min(...r.G.filter(x=>x[0]==='qpot'||x[1]==='qpot').map(x=>x[2])),fl=Math.min(...r.G.filter(x=>x[0]==='brk'||x[1]==='brk').map(x=>x[2]));
    ok(r.n===4&&r.brk&&r.tech>=12&&pot>=12&&fl>=14,'iPhone SE, 4 приёма + «Вспышка»: дуга R124 шаг 32° — приёмы и зелье ≥12 pt, вокруг «Вспышки» ≥14 pt, активные зоны (+6 pt) не пересекаются',JSON.stringify(r));await done(p,'защита от мискликов')}
  // 30dr. Привыкание к оглушению (блок «Бой», пункт 6): первое — полное, повтор в течение 6 с после конца — вдвое короче, третье — «устоял»; через 6 с — снова полное
  {const p=await fresh({mf:1});const r=await p.evaluate(()=>{const A=__ash,S=A.S();startRaid();S.dun='crypt';A.enterFloor(1);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const [W,H]=A.WH();let n=-1;for(let i=0;i<W*H;i++)if(S.obj[i]&&S.obj[i].k==='mon'){n=i;break}if(n<0)return{none:1};const o=S.obj[n],m=o.m;m.boss=0;
      const a=stunHit(n,o,1),b=stunHit(n,o,1),c=stunHit(n,o,1);m.drT=performance.now()-1;m.stunT=0;const d=stunHit(n,o,1);return{a,b,c,d}});
    ok(r.a>0&&r.b===Math.round(r.a*.5)&&r.c===0&&r.d===r.a,'оглушение: привыкание — полное, вдвое короче, «устоял», через 6 с снова полное',JSON.stringify(r));await done(p,'привыкание к оглушению')}
  // 30ln. Строки над картой: совет — строка и «?» (тап — целиком); угроза держится, пока погоня; событие — короткое, в журнале полное; находки складываются; строки не ловят палец
  {const p=await fresh({mf:1});const r=await p.evaluate(async()=>{const A=__ash,S=A.S(),out={};S.home.mf=1;S.home.padTip=1;startRaid();S.dun='crypt';A.enterFloor(2);S.obj.forEach((o,i)=>{if(o&&o.k==='mon')S.obj[i]=null});S.chasers=[];['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      const zz=t=>new Promise(f=>setTimeout(f,t)),$=s=>document.querySelector(s),vis=s=>!$(s).hidden;
      window.tipCheck=()=>{};hint('ПОЛНЫЙ СОВЕТ длинный','короткий');const H0=window.hint;window.hint=()=>{};setTimeout(()=>window.hint=H0,7000);await zz(100);out.h1=[vis('#rmsg'),$('#rmsg').textContent.includes('короткий'),vis('#rq')];
      const rc=$('#rmsg').getBoundingClientRect();out.pass=document.elementFromPoint(rc.left+rc.width/2,rc.top+rc.height/2)!==$('#rmsg');
      await zz(6200);out.h2=[vis('#rmsg'),vis('#rq')];$('#rq').click();await zz(50);out.h3=[vis('#tip'),$('#tip').textContent.includes('ПОЛНЫЙ'),vis('#rq')];
      S.chasers=[{n:0,t:0}];threat('Погоня: X — 5 шагов');say('Очень длинное полное сообщение о событии','коротко');await zz(4500);out.t1=[vis('#rthr'),$('#rmsg').classList.contains('low')||$('#rmsg').hidden,document.getElementById('msg').textContent];
      S.chasers=[];await zz(600);out.t2=vis('#rthr');
      floatTxt('+3 золота','#fff');floatTxt('+5 золота','#fff');out.fl=A.fx().filter(f=>f.k==='txt').map(f=>f.t).join('|');return out});
    ok(r.h1.join()==='true,true,true'&&r.pass,'строки: совет — короткая строка и «?», сквозь строку можно вести героя',JSON.stringify(r));
    ok(r.h2.join()==='false,true'&&r.h3.join()==='true,true,false','строки: совет свернулся в «?», тап — совет целиком',JSON.stringify(r));
    ok(r.t1[0]&&r.t1[1]&&r.t1[2]==='Очень длинное полное сообщение о событии'&&!r.t2,'строки: угроза держится, пока погоня; событие — ниже; в журнале полный текст',JSON.stringify(r));
    ok(r.fl==='+8 золота','находки: «+3 золота» и «+5 золота» — одной надписью',JSON.stringify(r));await done(p,'строки над картой')}
  // 30t. Админ-панель: открывается 5 нажатиями по логотипу, правит героя/ресурсы/вещи/рубеж/врагов, «Вернуть мою игру» откатывает всё
  {const p=await fresh();for(let i=0;i<5;i++)await p.click('header .plogo');
    const r=await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home,out={};const Q=s=>document.querySelector('#adm '+s),cl=a=>Q('[data-a='+a+']').click();
      out.open=!document.getElementById('adm').hidden;out.snap=!!localStorage.getItem('ashdepths_admin_snap');out.g0=o.gold;
      Q('#aLvl').value=30;cl('lvl');out.lvl=[h.lvl,h.perkPts,h.pts,h.str];
      cl('perks');out.perks=[h.perks.length>5,h.perkPts];
      Q('#aM_bow').value=30;Q('[data-a=mast][data-k=bow]').click();out.mb=Q('#aM_bow').value;
      cl('gold');cl('arrows');out.res=[o.gold-out.g0,o.arrows];
      const n=o.stash.length;Q('#aIt').value='w3';Q('#aTier').value='4';Q('#aRar').value='2';cl('item');const it=o.stash[o.stash.length-1];out.item=[o.stash.length-n,it.v,it.t,it.r];
      Q('#aIt').value='w1';Q('#aTh').checked=true;cl('item');out.th=!!o.stash[o.stash.length-1].th;
      cl('god');out.god=JSON.stringify(dmgHero({min:50,mx:50}));
      Q('#aDun').value='cave';Q('#aFl').value=7;cl('go');['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);out.go=[S.mode,S.dun,S.floor,S.arrows];
      admOpen();Q('#aEl').value='0';Q('#aMon').value='skel';cl('mon');const ms=S.obj.filter(x=>x&&x.k==='mon'&&x.m.elite===A.AFX()[0][0]);out.mon=ms.length;
      cl('map');out.map=S.seen.every(x=>x===2);h.hp=1;return out});
    await p.waitForTimeout(300);const hp=await p.evaluate(()=>{const h=__ash.S().hero;return h.hp>1});
    await p.evaluate(()=>{admOpen();document.querySelector('#adm [data-a=restore]').click()});await p.waitForLoadState('load');await p.waitForTimeout(500);
    const r2=await p.evaluate(()=>{const S=__ash.S();return {lvl:S.hero.lvl,mode:S.mode,snap:!!localStorage.getItem('ashdepths_admin_snap'),stash:S.home.stash.length}});
    ok(r.open&&r.snap,'админка: открылась по 5 нажатиям, копия игры сохранена',JSON.stringify(r));
    ok(r.lvl[0]===30&&r.lvl[1]===7&&r.lvl[2]===0&&r.lvl[3]===34&&r.perks[0]&&r.perks[1]===0&&r.mb==='30','админка: уровень, таланты, владение',JSON.stringify(r));
    ok(r.res[0]===1000&&r.res[1]===130&&r.item.join()==='1,3,4,2'&&r.th,'админка: золото, стрелы, лук и двуручный топор',JSON.stringify(r));
    ok(r.god.includes('dodge')&&hp,'админка: бессмертие (удары мимо, здоровье полное)',JSON.stringify(r)+' hp '+hp);
    ok(r.go.join()==='raid,cave,7,80'&&r.mon>=1&&r.map,'админка: пещеры 7-й рубеж, враг с приметой, карта',JSON.stringify(r));
    ok(r2.lvl===1&&r2.mode!=='raid'&&!r2.snap,'админка: «Вернуть мою игру» откатила всё',JSON.stringify(r2));await done(p,'админка')}

  await b.close();
  console.log(fails?`\nПровалено проверок: ${fails}`:'\nВсе проверки вылазки пройдены');process.exit(fails?1:0);
})();
