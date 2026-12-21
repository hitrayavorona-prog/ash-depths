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
        startRaid();hide();S.dun='crypt';A.enterFloor(f);hide();if(extra)extra(S,h,o);const n=S.obj.findIndex(x=>x&&x.k==='mon');A.fight(n);h.hp=0;die()}});return p};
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
      out.sum=['Потеряно на 9-м рубеже','осталось на рубеже','Надломлено','Пропало','Пелена не сдвинулась','закреплён 6-й рубеж','Рекорд глубины — 9-й','Уровень и навыки остались'].filter(t=>!B.includes(t));
      out.icon=!!document.querySelector('#dB canvas[data-lf]');out.noOrd=!B.includes('Выдано Орденом');return out});
    ok(r.mode==='home'&&r.title==='Гибель','гибель за Пеленой: герой в лагере, окно «Гибель»',JSON.stringify(r));
    ok(r.res===1&&r.leftOwn&&r.same&&r.fl===9&&r.dun==='crypt'&&r.mar,'одна своя надетая вещь осталась на 9-м рубеже склепа (та, что выбрана до сохранения)',JSON.stringify(r));
    ok(r.slotEmpty&&r.otherCrk&&r.otherOn,'оставленная снята с героя; другая своя — на герое, надломлена',JSON.stringify(r));
    ok(r.boots,'найденное в вылазке и надетое — пропало',JSON.stringify(r));
    ok(r.pot.join()==='0,0'&&r.picks===0&&r.arw===0,'зелья, отмычки и стрелы (их берут с собой целиком при спуске) пропали',JSON.stringify(r));
    ok(r.bd===6&&r.best===9&&r.lost===1,'закреплённый рубеж не сдвинулся (6), рекорд — 9, гибелей 1',JSON.stringify(r));
    ok(!r.sum.length&&r.icon&&r.noOrd,'итог: потеряно крупно с иконкой, надломлено, пропало, «Пелена не сдвинулась» с закреплённым и рекордом',JSON.stringify(r.sum));
    await done(p,'гибель')}

  // 2. Осталось оружие → оружие Ордена того же вида; не продаётся, не разбирается, не точится, замок не снять
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};o.best=6;
      const w=A.makeItem('w',3,2,1);raidTo(9,6,{weapon:w});A.F().done();hide();const h=S.hero,ow=h.weapon,r0=(o.res||[])[0]||{};
      out.left=r0.it===w;out.ord=!!ow&&ow.oW===1&&ow.lk===1&&ow.v===w.v&&(ow.r||0)===0&&r0.ow===ow.id;out.orgn=ow&&ow.org&&ow.org.s;out.orgf=ow&&ow.org&&ow.org.f;
      out.sumOrd=document.getElementById('dB').textContent.includes('Выдано Орденом');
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
    ok(r.orgn==='order'&&r.orgf===6&&r.sumOrd,'летопись: «выдано Орденом», рубеж вещи — закреплённый (6), не рубеж гибели; в итогах — «Выдано Орденом»',JSON.stringify(r));
    ok(!r.lkb&&r.stillLk&&r.line,'замок не снять (кнопки нет, lkTog не действует), в карточке строка правил',JSON.stringify(r));
    ok(r.ref===false&&r.up&&r.smith,'не перековывается, не точится; в кузнице — пояснение вместо заточки',JSON.stringify(r));
    ok(r.btnOff,'на складе «Продать» и «Разобрать» неактивны',JSON.stringify(r));
    ok(r.kinds[0]===3&&r.kinds[1],'вид сохраняется: лук → лук, двуручное → двуручное',JSON.stringify(r));
    await done(p,'оружие Ордена')}

  // 3. Оружие Ордена не может остаться на рубеже: вторая гибель — остаётся своя вещь, не орденская
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,out={};o.best=6;
      const w=A.makeItem('w',3,1),ar=A.makeItem('a',3,1);raidTo(9,6,{weapon:w});A.F().done();hide();const ow=S.hero.weapon;
      let all=true;for(let i=0;i<8;i++){delete S.dlr;raidTo(9,6,{weapon:ow,armor:ar});all=all&&S.dlr.id===ar.id;A.F().done();hide();S.hero.armor=ar;delete (o.res.pop()||{}).x}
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
    ok(r.title==='Поражение'&&r.res===0&&r.pot===2&&r.bd===8&&r.w,'поражение: ничего не оставлено, зелья вернулись, закреплённый не сдвинулся',JSON.stringify(r));await done(p,'поражение')}

  // 6. Цены, товар, заказы — по закреплённому рубежу, не по рекорду
  {const p=await fresh();const r=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home;o.bd={crypt:6,cave:4};o.best=6;const a=[A.hold(),A.shopP(10,'potion'),A.shopP(10,'arrows')];o.best=30;const b=[A.hold(),A.shopP(10,'potion'),A.shopP(10,'arrows')];
      return{a,b}});
    ok(r.a.join()===r.b.join()&&r.a[0]===6,'рекорд 30 при закреплённом 6 — цены те же, что при рекорде 6',JSON.stringify(r));await done(p,'цены')}

  await b.close();console.log(fails?`\n${fails} FAIL`:'\nвсё ok');process.exit(fails?1:0)})();
