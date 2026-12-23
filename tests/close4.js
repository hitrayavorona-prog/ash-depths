// закрытие шага 4: защита доработанных вещей, снятие черты, Лунная «урон −10%», «Стена» как блок щита, отклик кузницы, правки понятности
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,n,x)=>{console.log((c?'ok  ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 const p=await(await b.newContext({viewport:{width:402,height:800}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(process.env.DBG)console.log('  >',m.text().slice(0,300))});
 await p.goto('file://'+process.cwd()+'/index.html#test');await p.waitForTimeout(500);
 const r=await p.evaluate(async()=>{await new Promise(f=>setTimeout(f,30));const A=__ash,E=A.sm4e,D=A.sm4d,G=A.sm4g,out={},zz=t=>new Promise(f=>setTimeout(f,t));newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;o.insTip={};['wax','tear','amber','basalt'].forEach(id=>E.I()[id].forEach(c=>o.insTip[id+c[0]]=1));o.tmTip={ash:1,moon:1,blood:1,stone:1,ashA:1,bloodA:1};window.__noAuto=1;
  const $=s=>document.querySelector(s),hide=()=>{['#load','#dlg','#title'].forEach(s=>$(s).hidden=true);const f=$('#forge');if(f)f.hidden=true;const sh=$('#isheet');if(sh)sh.remove()},fin=async()=>{await zz(2600);hide()};hide();
  const mk=(ty,r,v)=>{const it=A.makeItem(ty,3,r,v||0,3);delete it.tr;delete it.trI;return it},now=()=>performance.now(),dlgOn=()=>!$('#dlg').hidden,dlgTx=()=>$('#dlg').textContent,btn=re=>[...document.querySelectorAll('#dlg button')].find(x=>re.test(x.textContent));
  o.book={sf:{},tr:{}};G.ids().forEach(id=>o.book.tr[id]=2);const tr0=G.opts(mk('w',2,0))[0],click=async sel=>{const e=typeof sel==='string'?$(sel):sel;if(!e)return false;e.click();await zz(60);return true};
  // 1. защита доработанных вещей: «Все обычные» не отмечает; разбор и продажа — с окном и названием работы
  const plain=mk('w',0,0),ins=mk('w',0,0),tm=mk('a',0),trI=mk('w',0,0);E.set(ins,'basalt',0);D.set(tm,'ash');G.set(trI,tr0,0);
  o.stash=[plain,ins,tm,trI];o.gold=0;goSmith('s:0');await click('[data-smt="s"]');await click('[data-salall]');
  out.salall=[...document.querySelectorAll('#home [data-salt].on,#home [data-salt].sel')].length;
  out.salallN=($('#home [data-salgo]')||{}).textContent||'';
  // одиночный разбор доработанной — окно с названием вставки
  salvageDlg(1);out.salDlg=[dlgOn(),/Пропадёт/.test(dlgTx()),/вставка/.test(dlgTx())];hide();out.salKeep=o.stash.length;
  salvageDlg(0);await zz(50);out.salPlain=[dlgOn(),o.stash.length];hide();const f0=$('#forge');if(f0)f0.click();await zz(300);hide();
  // продажа у торговца: обычная — сразу, доработанная — с окном
  o.stash=[mk('w',0,0),ins,tm];await click('[data-tab="hub"]');await click('[data-tab="shop"]');
  const sb=()=>[...document.querySelectorAll('#home [data-sell]')];out.sellBtns=sb().length;const g0=o.gold;
  await click(sb()[0]);out.sellPlain=[dlgOn(),o.stash.length,o.gold>g0];
  await click(sb()[0]);out.sellAsk=[dlgOn(),/Пропадёт/.test(dlgTx()),o.stash.length];await click(btn(/Отмена|ยกเลิก/));out.sellNo=o.stash.length;
  await click(sb()[0]);const g1=o.gold;await click(btn(/^Продать$/));out.sellYes=[o.stash.length,o.gold>g1,o.stash.includes(ins)];hide();
  // продажа из карточки вещи: то же правило
  {const w2=mk('w',0,0);D.set(w2,'ash');o.stash=[w2,mk('w',0,0)];itemCard('s:0');await zz(120);const cb=re=>[...document.querySelectorAll('#isheet button')].find(x=>re.test(x.textContent));
   await click(cb(/Продать/));await zz(250);out.cardAsk=[dlgOn(),/Пропадёт/.test(dlgTx()),o.stash.length];hide();
   itemCard('s:1');await zz(120);await click(cb(/Продать/));await zz(250);out.cardPlain=[dlgOn(),o.stash.length];hide()}
  // 5. снять черту: только поставленную кузнецом, с подтверждением; родная — без кнопки
  const eb=mk('w',2,0),bornIt=mk('w',2,0);G.set(eb,tr0,0);G.set(bornIt,tr0,1);o.stash=[eb,bornIt];o.gold=5000;o.mat={scale:99,moon:99,soul:99,heart:9,ore:9,wax:9,tear:9,amber:9,basalt:9};
  goSmith('s:0','tr');await zz(60);out.offBtn=!!$('#home [data-ftroff]');await click('#home [data-ftroff]');out.offAsk=[dlgOn(),G.of(eb)===tr0];await click(btn(/Оставить/));out.offKeep=G.of(eb)===tr0;
  await click('#home [data-ftroff]');await click(btn(/^Снять$/));out.offDone=[G.of(eb)||null,G.used(eb)];hide();
  /* снятая черта не возвращается после перезагрузки: перенос старых сохранений не выдаёт родную заново; новая черта ставится как обычно */
  locItem(eb);G.born(eb,1);out.offStay=[G.of(eb)||null,JSON.parse(JSON.stringify(eb)).trX];const fresh=mk('w',2,0);G.born(fresh,1);out.bornOk=!!G.of(fresh);
  goSmith('s:1','tr');await zz(60);out.offBorn=!!$('#home [data-ftroff]');
  // 3. Лунная: урон оружия −10%, огонь не гасит; старая вещь с Лунной пересчитывается при загрузке один раз
  const mw=mk('w',1,0),a0=mw.atk;D.set(mw,'moon');out.moonAtk=[mw.atk,Math.max(1,Math.round(a0*.9)),a0];D.set(mw,null);out.moonOff=mw.atk===a0;
  const oldM=mk('w',1,0),b0=oldM.atk;oldM.tm='moon';locItem(oldM);const b1=oldM.atk;locItem(oldM);out.moonMig=[b0,b1,oldM.atk,Math.max(1,Math.round(b0*.9))];
  out.moonTx=D.tx?D.tx('moon','w'):null;
  // бой
  h.weapon=mk('w',2,0);h.shield=mk('s',1);h.armor=h.helmet=h.boots=null;h.lvl=30;h.mx={sword:A.mxTot(30),dagger:A.mxTot(30),shield:A.mxTot(30)};startRaid();S.dun='crypt';A.enterFloor(2);hide();
  const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;h.hp=A.maxHp();E.calm()};
  const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'bat',name:'x',f:1,vs:1,hp:999999,max:999999,min:5,mx:5,def:0,xp:1,gold:1},x||{})};return S.obj[n]};
  room();D.set(h.weapon,'moon');let e=mon(8*W+9);e.m.brn={left:5,d:1,next:now()+9e5};for(let i=0;i<3;i++){D.hit(e,{});}out.moonFire=[!!e.m.brn,e.m.slowT>now()];D.set(h.weapon,null);
  // 6. «Стена» — блок щита: вставка «отбил удар щитом» замедляет каждого ударившего, «Ответ» — один крит за «Стену»
  room();E.set(h.shield,'tear',1);G.set(h.shield,'otp',0);out.otpOk=G.hero('otp');const e1=mon(8*W+9),e2=mon(8*W+7),e3=mon(7*W+8);
  out.wallNo=[techDef(8*W+9,e1),!!(e1.m.slowT>now())];
  h.tks={sword:['wall','guard','bash','parry']};out.wallSl=techSlots().map(t=>t.id).join();out.wallUse=techUse('wall');const hp0=h.hp;
  out.wall=[techDef(8*W+9,e1),techDef(8*W+7,e2),techDef(7*W+8,e3)];out.wallSlow=[e1,e2,e3].map(x=>Math.round((x.m.slowT-now())/500)/2);out.wallHp=h.hp===hp0;out.wallOtp=G.st3().slice(0,1);
  techDef(8*W+9,e1);out.wallOtp2=G.st3()[0];
  E.set(h.shield,null);delete h.shield.tr;
  return out})
 if(process.env.DBG)console.log(JSON.stringify(r));
 ok(r.salall===1,'«Все обычные» отмечает только простую вещь: доработанные (вставка, закалка, черта) пропущены',[r.salall,r.salallN]);
 ok(r.salDlg[0]&&r.salDlg[1]&&r.salDlg[2]&&r.salKeep===4,'разбор доработанной вещи: окно называет, что пропадёт',[r.salDlg,r.salKeep]);
 ok(!r.salPlain[0]&&r.salPlain[1]===3,'разбор простой вещи: без окна',r.salPlain);
 ok(r.sellBtns===3&&!r.sellPlain[0]&&r.sellPlain[1]===2&&r.sellPlain[2],'торговец: простая вещь продаётся сразу',[r.sellBtns,r.sellPlain]);
 ok(r.sellAsk[0]&&r.sellAsk[1]&&r.sellAsk[2]===2&&r.sellNo===2,'торговец: доработанная — с окном; «Отмена» оставляет',[r.sellAsk,r.sellNo]);
 ok(r.sellYes[0]===1&&r.sellYes[1]&&!r.sellYes[2],'торговец: «Продать» в окне продаёт',r.sellYes);
 ok(r.cardAsk[0]&&r.cardAsk[1]&&r.cardAsk[2]===2&&!r.cardPlain[0]&&r.cardPlain[1]===1,'карточка вещи: доработанная продаётся с окном, простая — сразу',[r.cardAsk,r.cardPlain]);
 ok(r.offBtn&&r.offAsk[0]&&r.offAsk[1]&&r.offKeep,'«Снять черту»: с подтверждением; «Оставить» — черта на месте',[r.offBtn,r.offAsk,r.offKeep]);
 ok(r.offDone[0]===null&&r.offDone[1]===0,'«Снять черту»: черта снята, места свободны',r.offDone);
 ok(r.offStay[0]===null&&r.offStay[1]===1&&r.bornOk,'снятая черта после перезагрузки не возвращается; старый эпический предмет без отметки родную получает',[r.offStay,r.bornOk]);
 ok(r.offBorn===false,'родная черта: кнопки «Снять» нет',r.offBorn);
 ok(r.moonAtk[0]===r.moonAtk[1]&&r.moonAtk[0]<r.moonAtk[2]&&r.moonOff,'Лунная: урон оружия −10%; сняли — урон вернулся',[r.moonAtk,r.moonOff]);
 ok(r.moonMig[1]===r.moonMig[3]&&r.moonMig[2]===r.moonMig[1]&&r.moonMig[1]<r.moonMig[0],'старая вещь с Лунной: пересчёт при загрузке, один раз',r.moonMig);
 ok(r.moonFire[0]&&r.moonFire[1],'Лунная: третий удар замедляет, огонь не гасит',r.moonFire);
 ok(r.otpOk&&r.wallNo[0]===false&&!r.wallNo[1],'без «Стены» удар проходит, вставка молчит',[r.otpOk,r.wallNo]);
 ok(r.wallUse&&r.wall.every(x=>x===true)&&r.wallHp&&r.wallSlow.every(x=>x===2),'«Стена»: три врага — три блока, каждый замедлен на 2 сек., урона нет',[r.wallUse,r.wall,r.wallSlow,r.wallHp]);
 ok(r.wallOtp[0]===1&&r.wallOtp2===1,'«Стена» + «Ответ»: один готовый крит за «Стену», сколько бы врагов ни било',[r.wallOtp,r.wallOtp2]);
 ok(!errs.length,'ошибок страницы нет',errs);
 console.log(bad?'ПРОВАЛОВ: '+bad:'закрытие шага 4: всё ok');await b.close();process.exit(bad?1:0)})();
