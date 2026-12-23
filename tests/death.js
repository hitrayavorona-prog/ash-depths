// Гибель — вариант В (шаг 3б, docs/design/step3-death.md): одна своя надетая вещь остаётся на рубеже, остальное своё — надломлено,
// найденное и рюкзак пропали, расходники пропали; закреплённый рубеж не двигается, рекорд — да; оружие Ордена взамен оружия.
// Запуск: node tests/death.js
require('child_process').execFileSync(process.execPath,[require('path').join(__dirname,'..','build.js')],{stdio:'inherit'});
const {chromium}=require('playwright');const path=require('path');
const URL='file://'+path.resolve(__dirname,'..','index.html')+'#test';
let fails=0;const ok=(c,name,extra)=>{console.log((c?'  ok  ':'  FAIL ')+name+(c||!extra?'':' → '+extra));if(!c)fails++};
(async()=>{const b=await chromium.launch();
  const fresh=async()=>{const p=await b.newPage({viewport:{width:390,height:780}});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
    await p.goto(URL);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1,"potcoach":1,"tktip":1,"ctlpick":1}')});await p.reload();await p.waitForTimeout(300);
    await p.evaluate(()=>{newRun();__ash.S().home.mf=1;document.getElementById('title').hidden=true;window.__noAuto=1;
      window.hide=()=>['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
      // вылазка в склеп до рубежа f, закреплён bd; надето — что передали; смерть в бою с обычным врагом
      window.raidTo=(f,bd,wear,extra)=>{const A=__ash,S=A.S(),h=S.hero,o=S.home;['weapon','shield','helmet','armor','boots'].forEach(k=>h[k]=null);Object.assign(h,wear);o.bd={crypt:bd};
        startRaid();hide();S.dun='crypt';A.enterFloor(f);hide();if(extra)extra(S,h,o);const n=S.obj.findIndex(x=>x&&x.k==='mon');A.fight(n);h.hp=0;die()};
      window.deathW=()=>{const A=__ash,S=A.S(),o=S.home;o.best=6;o.food=3;o.potions=2;
        const w=A.makeItem('w',3,2,1),ar=A.makeItem('a',3,1);window.__w=w;window.__ar=ar;S.dlr={id:w.id,mar:0};raidTo(9,6,{weapon:w,armor:ar});A.F().done();hide();return S.home.res[0]}});return p};
  const done=async(p,name)=>{ok(!p.errs.length,name+': без ошибок JS',p.errs.join(' | '));await p.close()};

  // 1. Гибель за Пеленой: одна своя вещь осталась, остальное своё надломлено, найденное и рюкзак пропали, расходники пропали, bd не сдвинулся, рекорд — да
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};
      const ar=A.makeItem('a',3,1),hm=A.makeItem('h',3,1),bt=A.makeItem('b',3,1);o.best=6;o.potions=0;o.picks=1;o.arrows=5;
      raidTo(9,6,{armor:ar,helmet:hm},(S,h,o)=>{h.boots=bt;/* найдено в вылазке */S.bag.gold=40;S.bag.items.push(A.makeItem('s',2,0));h.potions=2;S.picks=3;S.arrows=20});
      out.dlr=S.dlr&&S.dlr.id;A.F().done();const h=S.hero,res=o.res||[];
      out.mode=S.mode;out.res=res.length;const r0=res[0]||{};out.leftOwn=[ar.id,hm.id].includes(r0.it&&r0.it.id);out.same=r0.it&&r0.it.id===out.dlr;out.fl=r0.fl;out.dun=r0.dun;
      const other=r0.it&&r0.it.id===ar.id?hm:ar,slot=r0.it&&r0.it.id===ar.id?'armor':'helmet';out.slotEmpty=!h[slot];out.otherCrk=other.crk===1;out.otherOn=h.armor===other||h.helmet===other;
      out.boots=!h.boots;out.pot=[h.potions,o.potions];out.picks=o.picks;out.arw=o.arrows;out.bd=o.bd.crypt;out.best=o.best;out.lost=o.lost;out.mar=[0,1].includes(r0.mar);
      const B=document.getElementById('dB').textContent;out.title=document.getElementById('dT').textContent;
      out.sum=['Можно вернуть','Пепельная крипта · 9-й рубеж','Одна попытка забрать вещь самому','Потеряно навсегда','40 золота','вещи из вылазки ×2','зелья ×2','стрелы ×20','отмычки ×3','Надломлено · 1 вещь','Характеристики вещей снижены на 30% до починки','было → стало','Сохранилось','Закреплённый рубеж — 6-й','Рекорд глубины — 9-й','Доступный старт','5-й рубеж','Защита Пелены','рубежи 1–6','Что даёт защита Пелены?','Вернуть вещь можно позже у Распорядителя'].filter(t=>!B.includes(t));
      out.icon=!!document.querySelector('#dB canvas[data-lf]');out.noOrd=!B.includes('Орден выдал');out.btn=document.getElementById('dK').textContent;return out});
    ok(r.mode==='home'&&r.title==='Ты погиб на 9-м рубеже'&&r.btn.includes('Выбрать способ возврата'),'гибель за Пеленой: герой в лагере, «Ты погиб на 9-м рубеже», кнопка «Выбрать способ возврата»',JSON.stringify(r));
    ok(r.res===1&&r.leftOwn&&r.same&&r.fl===9&&r.dun==='crypt'&&r.mar,'одна своя надетая вещь осталась на 9-м рубеже склепа (та, что выбрана до сохранения)',JSON.stringify(r));
    ok(r.slotEmpty&&r.otherCrk&&r.otherOn,'оставленная снята с героя; другая своя — на герое, надломлена',JSON.stringify(r));
    ok(r.boots,'найденное в вылазке и надетое — пропало',JSON.stringify(r));
    ok(r.pot.join()==='0,0'&&r.picks===0&&r.arw===0,'зелья, отмычки и стрелы (их берут с собой целиком при спуске) пропали',JSON.stringify(r));
    ok(r.bd===6&&r.best===9&&r.lost===1,'закреплённый рубеж не сдвинулся (6), рекорд — 9, гибелей 1',JSON.stringify(r));
    ok(!r.sum.length&&r.icon&&r.noOrd,'экран 1 v3: можно вернуть (фронт, рубеж), потеряно безвозвратно с числами, надломлено с примером, сохранилось, старт, Пелена',JSON.stringify(r.sum));
    await done(p,'гибель')}

  // 2. Осталось оружие → оружие Ордена того же вида; не продаётся, не разбирается, не точится, замок не снять
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};o.best=6;
      const w=A.makeItem('w',3,2,1);raidTo(9,6,{weapon:w});A.F().done();hide();const h=S.hero,ow=h.weapon,r0=(o.res||[])[0]||{};
      out.left=r0.it===w;out.ord=!!ow&&ow.oW===1&&ow.lk===1&&ow.v===w.v&&(ow.r||0)===0&&r0.ow===ow.id;out.orgn=ow&&ow.org&&ow.org.s;out.orgf=ow&&ow.org&&ow.org.f;
      out.sumOrd=document.getElementById('dB').textContent.includes('Взамен Орден выдал оружие того же вида');
      homeCard('h:weapon');const sh=document.getElementById('isheet');out.lkb=!!(sh&&sh.querySelector('.lkb'));out.line=!!sh&&sh.textContent.includes('Оружие Ордена: не продаётся');sh&&sh.remove();
      lkTog(ow);out.stillLk=ow.lk===1;out.ref=A.canRef(ow);
      const m=__ash.S().home;o.gold=99999;o.mat={scale:99,moon:99,soul:99,heart:99,ore:99};const u0=ow.up||0;doUp('h:weapon');hide();out.up=(ow.up||0)===u0;
      // в складе: продажа и разбор недоступны
      o.stash.push(ow);h.weapon=null;const i=o.stash.length-1;homeCard('s:'+i);const bs=[...document.querySelectorAll('#isheet button')].filter(b=>/Продать|Разобрать/.test(b.textContent));out.btnOff=bs.length===2&&bs.every(b=>b.disabled);
      document.getElementById('isheet')&&document.getElementById('isheet').remove();
      // кузница: нет заточки, есть пояснение
      h.weapon=o.stash.pop();const html=smithUp();out.smith=html.includes('Оружие Ордена')&&!html.includes('data-fup="h:weapon"');
      // вид оружия: лук → лук, двуручное → двуручное
      const bw=ordWeapon({v:3}),th=ordWeapon({v:0,th:1});out.kinds=[bw.v,!!th.th];return out});
    ok(r.left&&r.ord,'оставлено оружие → выдано оружие Ордена того же вида, обычное, под замком, связано с записью',JSON.stringify(r));
    ok(r.orgn==='order'&&r.orgf===6&&r.sumOrd,'летопись: «выдано Орденом», рубеж вещи — закреплённый (6), не рубеж гибели; в итогах — «Взамен Орден выдал оружие»',JSON.stringify(r));
    ok(!r.lkb&&r.stillLk&&r.line,'замок не снять (кнопки нет, lkTog не действует), в карточке строка правил',JSON.stringify(r));
    ok(r.ref===false&&r.up&&r.smith,'не перековывается, не точится; в кузнице — пояснение вместо заточки',JSON.stringify(r));
    ok(r.btnOff,'на складе «Продать» и «Разобрать» неактивны',JSON.stringify(r));
    ok(r.kinds[0]===3&&r.kinds[1],'вид сохраняется: лук → лук, двуручное → двуручное',JSON.stringify(r));
    await done(p,'оружие Ордена')}

  // 3. Оружие Ордена не может остаться на рубеже: вторая гибель — остаётся своя вещь, не орденская
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};o.best=6;
      const w=A.makeItem('w',3,1),ar=A.makeItem('a',3,1);raidTo(9,6,{weapon:w});A.F().done();hide();const ow=S.hero.weapon;
      o.res=[]; /* ждущую вещь убираем: иначе новая гибель (правило «одна вещь») сделает это оружие обычным */let all=true;for(let i=0;i<8;i++){delete S.dlr;raidTo(9,6,{weapon:ow,armor:ar});all=all&&S.dlr.id===ar.id;A.F().done();hide();S.hero.armor=ar;delete (o.res.pop()||{}).x}
      out.all=all;return out});
    ok(r.all,'оружие Ордена никогда не выбирается оставленной вещью',JSON.stringify(r));await done(p,'орденское не теряется')}

  // 4. Перезагрузка после гибели не перебрасывает вещь
  {const p=await fresh();await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home;o.best=6;raidTo(9,6,{weapon:A.makeItem('w',3,1),armor:A.makeItem('a',3,1),helmet:A.makeItem('h',3,1),boots:A.makeItem('b',3,1)});window.__dlr=S.dlr.id;localStorage.setItem('__t_dlr',S.dlr.id)});
    await p.reload();await p.waitForTimeout(2500);
    const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home;const F=__ash.F();if(F&&F.done&&!F._d){F._d=1;try{F.done()}catch(e){}}return{mode:S.mode,res:(o.res||[]).map(x=>x.it.id),want:localStorage.getItem('__t_dlr')}});
    ok(r.res.length===1&&r.res[0]===r.want,'после перезагрузки осталась та же вещь',JSON.stringify(r));await done(p,'перезагрузка')}

  // 5. Поражение (не глубже закреплённого): ничего не остаётся на рубеже, расходники с тобой, bd не двигается
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};o.best=8;o.potions=0;
      raidTo(7,8,{weapon:A.makeItem('w',3,1)},(S,h)=>{h.potions=2});A.F().done();out.title=document.getElementById('dT').textContent;out.res=(o.res||[]).length;out.pot=o.potions;out.bd=o.bd.crypt;out.w=!!S.hero.weapon;return out});
    ok(/^Поражение/.test(r.title)&&r.res===0&&r.pot===2&&r.bd===8&&r.w,'поражение: ничего не оставлено, зелья вернулись, закреплённый не сдвинулся',JSON.stringify(r));await done(p,'поражение')}

  // 6. Цены, товар, заказы — по закреплённому рубежу, не по рекорду
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home;o.bd={crypt:6,cave:4};o.best=6;const a=[A.hold(),A.shopP(10,'potion'),A.shopP(10,'arrows')];o.best=30;const b=[A.hold(),A.shopP(10,'potion'),A.shopP(10,'arrows')];
      return{a,b}});
    ok(r.a.join()===r.b.join()&&r.a[0]===6,'рекорд 30 при закреплённом 6 — цены те же, что при рекорде 6',JSON.stringify(r));await done(p,'цены')}


  // ---------- 3в: спасательная вылазка ----------
  // общий шаг: гибель на 9-м с оружием и доспехом, оставлено оружие (выбор принудительно)

  // 7. Экран 2 «Возврат вещи» и обратно; карточка у Распорядителя; спуск: 1 паёк, рубеж без добычи и лестницы вниз, вещь на месте, путь отмечен
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};const rec=deathW();
      [...document.querySelectorAll('#dK button')].find(b=>b.textContent.includes('Выбрать способ возврата')).click();
      const B2=document.getElementById('dB').textContent;out.t2=document.getElementById('dT').textContent;out.s2=['Забрать самому','1 паёк','за своей вещью','Мародёр мог забрать вещь','потеряешь её навсегда','Пепельная крипта · 9-й рубеж'].filter(t=>!B2.includes(t));
      out.pic=!!document.querySelector('#dB canvas[data-pic="hero"]');out.b2=document.getElementById('dK').textContent;
      document.querySelector('#dB [data-dd="back"]').click();out.back=document.getElementById('dT').textContent;hide();
      warMenu();const cards=[...document.querySelectorAll('#dB .rscC')];out.cards=cards.length;out.ct=cards[0]&&cards[0].textContent;out.ic=!!document.querySelector('#dB canvas[data-rsi]');
      const f0=o.food;document.querySelector('#dB [data-rsg]').click();hide();
      out.mode=S.mode;out.food=f0-o.food;out.rsc=!!S.rsc&&S.rsc.id===rec.id;out.fl=S.floor;out.dun=S.dun;out.st=rec.st;out.oq=S.oq;
      const ks={};S.obj.forEach(x=>{if(x)ks[x.k]=(ks[x.k]||0)+1});out.ks=ks;out.ex=S.ex;out.ox=S.ox;const n=S.rsc.n,it=S.obj[n];out.item=!!it&&it.rsc===1&&it.L.it.id===rec.it.id;
      out.path=S.seen[n]>=1;const d=A.bfs?null:null;out.boss=S.obj.some(x=>x&&x.k==='mon'&&x.m.boss);out.red=document.getElementById('rLoc').classList.contains('far');return out});
    ok(r.t2==='Как вернуть вещь?'&&!r.s2.length&&r.pic&&r.b2.includes('В лагерь'),'экран 2 «Как вернуть вещь?»: «Забрать самому · 1 паёк», риск, картинка, кнопка',JSON.stringify(r));
    ok(r.back==='Ты погиб на 9-м рубеже','«Назад» — к экрану 1',r.back);
    ok(r.cards===1&&r.ic&&/Спасательная вылазка/.test(r.ct)&&/9-й рубеж/.test(r.ct)&&/1 паёк/.test(r.ct),'у Распорядителя карточка спасательной вылазки с вещью, рубежом и ценой',r.ct);
    ok(r.mode==='raid'&&r.food===1&&r.rsc&&r.fl===9&&r.dun==='crypt'&&r.st===1&&r.oq===null,'спуск: 1 паёк, 9-й рубеж склепа, попытка отмечена начатой, заказы не считаются',JSON.stringify(r));
    ok(!r.ks.chest&&!r.ks.lchest&&!r.ks.gold&&!r.ks.potion&&!r.ks.food&&!r.ks.oil&&!r.ks.relic&&!r.boss,'на рубеже нет сундуков, золота, зелий, пайков, масла, реликвий и Стража',JSON.stringify(r.ks));
    ok(r.ex<0&&r.ox>=0&&r.item&&r.path,'лестницы вниз нет, выход наверх есть, вещь лежит, путь к ней отмечен',JSON.stringify(r));
    ok(!r.red,'рубеж не помечен «за Пеленой» (пал здесь — это поражение)',JSON.stringify(r));
    await done(p,'спасательная: спуск')}

  // 8. Враги ничего не роняют: ни золота, ни вещей, ни сундуков; опыт — да
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={g:0,xp:0,drop:0};deathW();rscGo(o.res[0].id);hide();const h=S.hero;
      for(let i=0;i<12;i++){const n=S.obj.findIndex(x=>x&&x.k==='mon');if(n<0)break;const m=S.obj[n].m;m.elite=m.elite||(i%3===0?'x':0);A.fight(n);const x0=h.xp+h.lvl*1e6;win();out.xp+=(h.xp+h.lvl*1e6)>x0?1:0;try{A.F().done()}catch(e){}hide();
        out.drop+=S.obj.filter(x=>x&&(x.k==='loot'&&!x.rsc||x.k==='lchest')).length+(typeof flushPend==='function'?(flushPend(),S.obj.filter(x=>x&&x.k==='loot'&&!x.rsc).length):0)}
      out.g=S.bag.gold;out.it=S.bag.items.length;return out});
    ok(r.g===0&&r.it===0&&r.drop===0&&r.xp>=3,'враги в спасательной: золото 0, добычи 0, опыт идёт',JSON.stringify(r));await done(p,'без добычи')}
  // 8а. Правка 2026-12-23: путь 12–30 шагов, до 5 обычных врагов без элиты, у тропы — не больше двух (Мародёр — сверх двух, но в общем счёте)
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,bad=[];
      for(let i=0;i<30;i++){newRun();deathW();const o=A.S().home,r0=o.res[0];r0.mar=i%2;r0.g=0;o.food=3;rscGo(r0.id,true);const S2=A.S(),[W,H]=A.WH(),st=S2.py*W+S2.px,d=bfs(S2.t,S2.rsc.n);
        let mons=0,el=0;for(let q=0;q<W*H;q++){const ob=S2.obj[q];if(ob&&ob.k==='mon'){mons++;if(ob.m.elite||ob.m.boss)el++}}
        if(d[st]<12||d[st]>30||mons>5||el)bad.push([d[st],mons,el])}
      return bad});
    ok(r.length===0,'спасательная: путь 12–30, врагов до 5, без элиты (30 карт)',JSON.stringify(r).slice(0,200));await done(p,'короткий рубеж')}

  // 9. Взял вещь → Орден выводит к костру: оружие снова на герое, оружие Ордена забрано, закреплённый и рекорд не двигаются
  {const p=await fresh();await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home;deathW();o.best=9;rscGo(o.res[0].id);hide();S.maxF=12;rscTake(S.rsc.n);window.__ld=document.getElementById('load').textContent});await p.waitForTimeout(2500);await p.evaluate(()=>{const b=document.getElementById('lgo');b&&b.click()});await p.waitForTimeout(600);
    const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home,h=S.hero;hide();const all=[...['weapon','shield','helmet','armor','boots'].map(k=>h[k]),...o.stash].filter(Boolean);
      return{ld:__ld,mode:S.mode,res:(o.res||[]).length,w:h.weapon&&h.weapon.id===__w.id,ord:all.some(x=>x.oW),bd:o.bd.crypt,best:o.best,rsc:S.rsc,t:document.getElementById('dT').textContent,b:document.getElementById('dB').textContent}});
    ok(r.res===0&&r.w&&!r.ord,'вещь возвращена: меч снова на герое, оружия Ордена нет ни на герое, ни на складе',JSON.stringify(r));
    ok(r.bd===6&&r.best===9&&r.rsc===undefined,'закреплённый (6) и рекорд (9) не сдвинулись',JSON.stringify(r));
    ok(r.t==='Ты вернул свой топор!'&&r.b.includes('Топор снова в твоих руках.')&&r.b.includes('Выданное оружие возвращено Ордену.')&&!r.b.includes('ничего, кроме опыта'),'итог «Ты вернул свой топор!»: «Топор снова в твоих руках.», «Выданное оружие возвращено Ордену.»',r.t+' | '+r.b.slice(0,200));
    ok(r.ld.includes('Вещь найдена! Ты возвращаешься к Воротам фронта.'),'подъём: «Вещь найдена! Ты возвращаешься к Воротам фронта.»',r.ld);
    await done(p,'вещь возвращена')}

  // 10. Ушёл наверх без вещи → потеряна навсегда; оружие Ордена становится обычным
  {const p=await fresh();await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home;deathW();rscGo(o.res[0].id);hide();askOut();window.__ao=document.getElementById('dB').textContent+' '+document.getElementById('dK').textContent;hide();extract();window.__ld=document.getElementById('load').textContent});await p.waitForTimeout(2500);await p.evaluate(()=>{const b=document.getElementById('lgo');b&&b.click()});await p.waitForTimeout(600);
    const r=await p.evaluate(()=>{const S=__ash.S(),o=S.home,h=S.hero;hide();const ow=h.weapon;return{ld:__ld,ao:__ao,res:(o.res||[]).length,ow:!!ow&&ow.id!==__w.id,free:!!ow&&!ow.oW&&!ow.lk,b:document.getElementById('dB').textContent,stash:o.stash.some(x=>x.id===__w.id)}});
    ok(r.ao.includes('Ты ещё не забрал вещь. Если выйдешь к Воротам фронта сейчас, потеряешь её навсегда.')&&r.ao.includes('Уйти без вещи'),'у выхода наверх — предупреждение',r.ao);
    ok(r.res===0&&r.ow&&r.free&&!r.stash,'ушёл без вещи: записи нет, меча нет, оружие Ордена — обычное (без замка)',JSON.stringify(r));
    ok(r.b.includes('Потеряно навсегда')&&r.b.includes('Орден оставляет тебе выданное оружие'),'итог: «Потеряно навсегда» и «Орден оставляет тебе выданное оружие»',r.b.slice(0,300));
    ok(r.ld.includes('Ты возвращаешься без вещи. Её больше не вернуть.'),'подъём без вещи: «Её больше не вернуть»',r.ld);
    await done(p,'ушёл без вещи')}

  // 11. Пал в спасательной → поражение: вещь потеряна навсегда, надетое надломлено, зелья вернулись, новой вещи на рубеже не осталось
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};deathW();__ar.crk=0;o.potions=1;rscGo(o.res[0].id);hide();const h=S.hero;out.pot=h.potions;
      const n=S.obj.findIndex(x=>x&&x.k==='mon');A.fight(n);h.hp=0;die();A.F().done();
      out.t=document.getElementById('dT').textContent;out.b=document.getElementById('dB').textContent;out.res=(o.res||[]).length;out.crk=__ar.crk===1;out.potHome=o.potions;out.mode=S.mode;out.bd=o.bd.crypt;return out});
    ok(/^Поражение/.test(r.t)&&r.res===0&&r.crk&&r.potHome>=r.pot&&r.mode==='home'&&r.bd===6,'пал в спасательной: поражение, вещи на рубеже не осталось, доспех надломлен, зелья дома',JSON.stringify(r));
    ok(r.b.includes('Потеряно навсегда')&&r.b.includes('Ты пал в спасательной вылазке. Орден вернул тебя в лагерь.')&&r.b.includes('Спасательная вылазка не удалась.')&&!r.b.includes('Пелена вытащила'),'итог: «Потеряно навсегда», «Ты пал в спасательной вылазке…», «Спасательная вылазка не удалась»',r.b.slice(0,300));
    await done(p,'пал в спасательной')}

  // 12. Ждёт одна вещь на героя: новая гибель с новой оставленной вещью — прежняя потеряна навсегда, её оружие Ордена — обычное
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};const r1=deathW();const ow1=S.hero.weapon;
      delete S.dlr;S.dlr={id:__ar.id,mar:0};raidTo(10,6,{weapon:ow1,armor:__ar},(S)=>{S.dun='cave'});A.F().done();
      out.res=o.res.length;out.now=o.res[0].it.id===__ar.id;out.free=!ow1.oW&&!ow1.lk;const B=document.getElementById('dB').textContent;
      out.txt=B.includes('Ты оставил на рубеже другую вещь, поэтому прежнюю уже не вернуть')&&B.includes('Орден оставляет тебе выданное оружие');hide();
      warMenu();out.cards=document.querySelectorAll('#dB .rscC').length;hide();o.food=0;o.gold=500;rscGo(o.res[0].id);out.t=document.getElementById('dT').textContent;out.k=document.getElementById('dK').textContent;out.mode=S.mode;return out});
    ok(r.res===1&&r.now&&r.cards===1,'вторая гибель: ждёт только новая вещь, карточка одна',JSON.stringify(r));
    ok(r.free&&r.txt,'прежняя потеряна навсегда, её оружие Ордена стало обычным; экран гибели об этом говорит',JSON.stringify(r));
    ok(r.t==='Нет пайка'&&/Купить паёк · \d+ золота/.test(r.k)&&r.mode==='home','без пайка — окно «Нет пайка», цена с валютой',JSON.stringify(r));
    await done(p,'одна вещь')}

  // 13. Без новой потери ждущая вещь остаётся: поражение; гибель, когда надето только оружие Ордена; вылазка с возвращением
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};const r1=deathW();const ow=S.hero.weapon;
      raidTo(5,6,{weapon:ow,armor:__ar});A.F().done();hide();out.def=o.res.length===1&&o.res[0].id===r1.id;
      delete S.dlr;raidTo(9,6,{weapon:ow});A.F().done();hide();out.dead=o.res.length===1&&o.res[0].id===r1.id&&!!ow.oW;
      S.hero.weapon=ow;startRaid();hide();S.dun='crypt';A.enterFloor(3);hide();extract();hide();out.back=o.res.length===1&&o.res[0].id===r1.id;return out});
    ok(r.def&&r.dead&&r.back,'вещь ждёт дальше: после поражения, после гибели с одним оружием Ордена, после возвращения',JSON.stringify(r));await done(p,'ждёт дальше')}

  // 14. Предупреждение: красная строка на каждом фронте с рубежом Пелены; окно — один раз, при первой обычной вылазке
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};deathW();o.bd.cave=8;o.food=5;
      warMenu();const W=[...document.querySelectorAll('#dB .wfc')].map(c=>{const e=c.querySelector('.rscW');return e?e.textContent:''});
      out.crypt=W[0];out.cave=W[1];out.all=W.every(Boolean);
      document.querySelector('#dB [data-fr^="crypt"]').click();out.t1=document.getElementById('dT').textContent;out.k1=document.getElementById('dK').textContent;out.b1=document.getElementById('dB').textContent;
      [...document.querySelectorAll('#dK button')].find(b=>b.textContent.includes('Отмена')).click();
      document.querySelector('#dB [data-fr^="crypt"]').click();out.mode=S.mode;return out});
    ok(r.all&&r.crypt==='До 6-го рубежа включительно оставленная вещь в безопасности.'&&r.cave.includes('До 8-го рубежа'),'красная строка на каждом фронте, рубеж — свой у фронта',JSON.stringify(r));
    ok(r.t1==='Ты ещё не вернул вещь'&&/На фронт/.test(r.k1)&&/Идти за вещью/.test(r.k1)&&r.b1.includes('прежнюю уже не вернуть')&&r.b1.includes('Пелена защищает до 6-го рубежа включительно'),'первая обычная вылазка — окно с риском и выбором',JSON.stringify(r));
    ok(r.mode==='raid','второй раз окна нет — сразу в бой',r.mode);
    await done(p,'предупреждение')}

  // ---------- 3г: Мародёр, охрана, отряд ----------
  // 15. Мародёр: на месте гибели пусто; обычный враг рядом; дошёл — «пусто», стрелка к нему; победил — вещь упала; взял — к костру
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};const rec=deathW();rec.mar=1;rscGo(rec.id);hide();const W=A.wh()[0];
      const n=S.rsc.n;out.empty=!S.obj[n];out.anyItem=S.obj.some(x=>x&&x.rsc);
      const mi=S.obj.findIndex(x=>x&&x.k==='mon'&&x.m.mar),m=mi>=0&&S.obj[mi].m;out.mar=!!m;out.one=S.obj.filter(x=>x&&x.k==='mon'&&x.m.mar).length;
      out.plain=!!m&&!m.elite&&!m.boss&&!m.legend&&!m.deep;out.nm=m&&m.name;out.hn=m&&m.hn===mi;const d=bfs(S.t,n);out.dist=d[mi];
      const t0=rscTarget();out.t0=!!t0&&t0[0]===n%W&&t0[1]===((n/W)|0);
      const x=n%W,y=(n/W)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const q=(y+dy)*W+x+dx;if(!S.t[q]&&!S.obj[q]){S.px=x+dx;S.py=y+dy;break}}
      rscTick();out.mf=S.rsc.mf===1;out.msg=document.body.innerText.includes('Мародёр забрал твою вещь. Иди по стрелке, чтобы найти его.');const t1=rscTarget();out.t1=!!t1&&t1[0]===mi%W&&t1[1]===((mi/W)|0);
      A.fight(mi);win();A.F().done();hide();const it=S.obj[mi];out.drop=!!it&&it.rsc===1&&it.L.it.id===rec.it.id;const t2=rscTarget();out.t2=!!t2&&t2[0]===mi%W;
      rscTake(mi);return out});
    await p.waitForTimeout(2500);await p.evaluate(()=>{const b=document.getElementById('lgo');if(b)b.click()});await p.waitForTimeout(400);
    const t=await p.evaluate(()=>document.getElementById('dT').textContent);
    ok(r.empty&&!r.anyItem&&r.mar&&r.one===1,'Мародёр: на месте гибели пусто, вещи на рубеже нет, Мародёр один',JSON.stringify(r));
    ok(r.plain&&/^Мародёр · /.test(r.nm)&&r.hn&&r.dist>=1&&r.dist<=10,'Мародёр — обычный враг рубежа (не элита), рядом с местом гибели, держится своего места',JSON.stringify(r));
    ok(r.t0&&r.mf&&r.msg&&r.t1,'стрелка к месту гибели; дошёл — «пусто: вещь подобрал Мародёр», стрелка к нему',JSON.stringify(r));
    ok(r.drop&&r.t2&&t==='Ты вернул свой топор!','победил — вещь упала, стрелка к ней; взял — к костру, «Ты вернул свой топор!»',JSON.stringify(r)+' '+t);
    await done(p,'Мародёр')}

  // 16. Охрана за золото (с экрана гибели): три способа, отряд без медали серый; оплата — Мародёра нет, вещь лежит
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};const rec=deathW();rec.mar=1;o.gold=5000;o.med=0;const g=guardGold(rec.it);out.g=g;
      [...document.querySelectorAll('#dK button')].find(b=>b.textContent.includes('Выбрать способ возврата')).click();
      const B=document.getElementById('dB');out.n=B.querySelectorAll('.ddo').length;out.pics=['hero','guard','squad'].every(k=>B.querySelector(`canvas[data-pic="${k}"]`));
      const sq=B.querySelector('[data-ro="squad"]');out.sqOff=sq.classList.contains('off')&&sq.textContent.includes('Не хватает медали Ордена.');
      out.medOff=B.querySelector('[data-pay="med"]').classList.contains('off');out.warn=B.textContent.includes('Плату за охрану не вернут.')&&B.querySelector('.por');
      B.querySelector('[data-ro="squad"]').click();out.stillSelf=document.querySelector('#dB [data-ro="self"]').classList.contains('on');
      document.querySelector('#dB [data-ro="guard"]').click();out.btn=document.getElementById('dK').textContent;
      document.querySelector('#dK button').click();out.t=document.getElementById('dT').textContent;out.gold=5000-o.gold;out.rg=rec.g===1&&rec.gp.gold===g;hide();
      warMenu();out.card=document.querySelector('#dB .rscC').textContent;hide();rscGo(rec.id);hide();
      out.noMar=!S.obj.some(x=>x&&x.k==='mon'&&x.m.mar);const it=S.obj[S.rsc.n];out.item=!!it&&it.rsc===1;out.late=rscGuard(rec,'gold')===false;return out});
    ok(r.n===3&&r.pics&&r.sqOff&&r.medOff&&r.warn,'экран 2: три способа с картинками; без медали отряд серый («Не хватает медали Ордена.»), медаль не выбрать; предупреждение о новой гибели',JSON.stringify(r));
    ok(r.stillSelf&&r.btn===`Оплатить охрану · ${r.g} золота`,'серый отряд не выбирается; кнопка с валютой: «Оплатить охрану · N золота» (цена вещи, не меньше 100)',JSON.stringify(r));
    ok(r.t==='Охрана нанята'&&r.gold===r.g&&r.rg&&r.card.includes('Вещь под охраной Ордена. Мародёра не будет.'),'оплачено: золото списано, на карточке «Вещь под охраной Ордена»',JSON.stringify(r));
    ok(r.noMar&&r.item&&r.late,'спасательная с охраной: Мародёра нет, вещь лежит; после начала оплатить нельзя',JSON.stringify(r));
    await done(p,'охрана за золото')}

  // 17. Охрана за медаль: следующая медаль — из накопленных знаков; без медали и золота — охрану не оплатить
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};const rec=deathW();o.gold=0;o.med=0;o.zn=0;
      [...document.querySelectorAll('#dK button')].find(b=>b.textContent.includes('Выбрать способ возврата')).click();
      const gd=document.querySelector('#dB [data-ro="guard"]');out.off=gd.classList.contains('off')&&/Для охраны нужна 1 медаль или \d+ золота\./.test(gd.textContent);hide();
      o.med=1;o.zn=10;o.gold=50;out.ok=rscGuard(rec,'med');out.med=o.med;out.zn=o.zn;out.gold=o.gold;out.gp=rec.gp&&rec.gp.med===1;return out});
    ok(r.off,'нет ни медали, ни золота — охрана серая, «Для охраны нужна 1 медаль или N золота.»',JSON.stringify(r));
    ok(r.ok&&r.gp&&r.gold===50&&r.med===1&&r.zn===0,'медаль потрачена, золото нет; 10 ждавших знаков сразу дали новую медаль',JSON.stringify(r));
    await done(p,'охрана за медаль')}

  // 18. Отряд Ордена (от Распорядителя): медаль и золото ×3; вещь сразу в руках, оружие Ордена забрано, вылазки нет
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};const rec=deathW();o.gold=9000;o.med=1;o.zn=0;const g=squadGold(rec.it);
      warMenu();const bt=document.querySelector('#dB [data-rso]');out.bt=bt&&bt.textContent;bt.click();out.t2=document.getElementById('dT').textContent;
      document.querySelector('#dB [data-ro="squad"]').click();out.btn=document.getElementById('dK').textContent;out.g=g;
      document.querySelector('#dK button').click();out.t=document.getElementById('dT').textContent;out.b=document.getElementById('dB').textContent;
      out.res=o.res.length;out.on=S.hero.weapon&&S.hero.weapon.id===rec.it.id;out.ord=[S.hero.weapon,...o.stash].some(x=>x&&x.oW);out.med=o.med;out.gold=9000-o.gold;out.mode=S.mode;return out});
    ok(r.bt==='Охрана или отряд'&&r.t2==='Как вернуть вещь?'&&r.btn===`Вызвать отряд · 1 медаль и ${r.g} золота`,'у Распорядителя «Охрана или отряд» → экран «Как вернуть вещь?»; кнопка с ценой и валютой',JSON.stringify(r));
    ok(r.t==='Отряд Ордена вернул твою вещь!'&&r.b.includes('Топор снова в твоих руках.')&&r.b.includes('Выданное оружие возвращено Ордену.'),'итог: «Отряд Ордена вернул твою вещь!», топор в руках, оружие Ордена возвращено',JSON.stringify(r));
    ok(r.res===0&&r.on&&!r.ord&&r.med===0&&r.gold===r.g&&r.mode!=='raid','записи нет, топор на герое, оружия Ордена нет; списано 1 медаль и золото ×3',JSON.stringify(r));
    await done(p,'отряд Ордена')}

  // 19. Охрана оплачена, но новая гибель с другой вещью — пропадают и вещь, и плата; об этом предупреждают заранее
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};const r1=deathW();o.gold=5000;rscGuard(r1,'gold');const ow1=S.hero.weapon;
      warMenu();out.w=document.querySelector('#dB .rscW').textContent;hide();
      delete S.dlr;S.dlr={id:__ar.id,mar:0};raidTo(10,6,{weapon:ow1,armor:__ar},(S)=>{S.dun='cave'});A.F().done();
      out.b=document.getElementById('dB').textContent;out.res=o.res.length;out.g=!o.res[0].g;return out});
    ok(r.w.includes('Плату за охрану этой вещи тоже не вернут.'),'на карточке спасательной: «Плату за охрану этой вещи тоже не вернут.»',r.w);
    ok(r.b.includes('поэтому прежнюю уже не вернуть')&&r.b.includes('Плату за охрану прежней вещи не вернут.')&&r.res===1&&r.g,'новая гибель: прежняя вещь и охрана пропали, новая вещь ждёт без охраны',JSON.stringify(r));
    await done(p,'охрана и новая гибель')}

  await b.close();console.log(fails?`\n${fails} FAIL`:'\nвсё ok');process.exit(fails?1:0)})();
