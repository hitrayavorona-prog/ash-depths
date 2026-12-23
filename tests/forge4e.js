// проверка части 4е: блок «Вставка», четыре простые вставки (по два «когда»), в настоящей игре
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,n,x)=>{console.log((c?'ok  ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 const p=await(await b.newContext({viewport:{width:402,height:800}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(process.env.DBG)console.log('  >',m.text().slice(0,300))});
 await p.goto('file://'+process.cwd()+'/index.html#test');await p.waitForTimeout(500);
 const r=await p.evaluate(async()=>{await new Promise(f=>setTimeout(f,30));const A=__ash,E=A.sm4e,D=A.sm4d,G=A.sm4g,out={},zz=t=>new Promise(f=>setTimeout(f,t));newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;o.insTip={};['wax','tear','amber','basalt'].forEach(id=>E.I()[id].forEach(c=>o.insTip[id+c[0]]=1));window.__noAuto=1;
  const hide=()=>{['#load','#dlg','#title'].forEach(s=>document.querySelector(s).hidden=true);const f=document.querySelector('#forge');if(f)f.hidden=true},fin=async()=>{await zz(2600);hide()};hide();
  const mk=(ty,r,v)=>{const it=A.makeItem(ty,3,r,v||0,3);delete it.tr;delete it.trI;return it},now=()=>performance.now();
  // кому что подходит: броне — только воск; щиту — воск и слеза; мечу — всё, кроме «врасплох»; кинжалу — всё
  const sw=mk('w',1,0),dg=mk('w',1,5),sh=mk('s',1),ar=mk('a',1),lg=mk('w',2,0),ow=mk('w',0,0);lg.r=3;ow.oW=1;
  out.list=[E.list(sw).join(),E.list(dg).join(),E.list(sh).join(),E.list(ar).join(),E.list(mk('h',1)).join(),E.list(mk('b',0)).join()];
  out.fit=[E.fitC(sw,'amber',0),E.fitC(sw,'amber',1),E.fitC(dg,'amber',1),E.fitC(sw,'tear',0),E.fitC(sw,'tear',1),E.fitC(sh,'tear',1),E.fitC(ar,'wax',0),E.fitC(ar,'wax',1),E.fitC(sh,'basalt',0)];
  out.can=[E.can(sw),E.can(sh),E.can(ar),E.can(mk('w',0,0)),E.can(lg),E.can(ow)];
  // места: вставка 2. Обычная (4): закалка или вставка. Редкая (6): закалка и вставка; с чертой и закалкой места нет. Эпическая (9): всё вместе — 8
  const tr=G.ids().filter(id=>{const t=mk('w',1,0);G.set(t,id,0);return G.of(t)===id&&G.kind(t)==='sword'})[0];
  const c1=mk('w',0,0);D.set(c1,'moon');const c2=mk('w',0,0);E.set(c2,'basalt',0);out.pl1=[E.fits(c1),E.used(c2),D.fits(c2),D.trFits(c2)];
  const r1=mk('w',1,0);D.set(r1,'moon');E.set(r1,'basalt',0);const r2=mk('w',1,0);G.set(r2,tr,0);D.set(r2,'moon');out.pl2=[E.used(r1),E.fits(r1),E.fits(r2),E.used(r2)];
  const e1=mk('w',2,0);G.set(e1,tr,0);D.set(e1,'moon');E.set(e1,'basalt',1);out.pl3=[E.used(e1),E.fits(e1)];
  // кузница: без материала нельзя; цена; то же самое второй раз не ставится; замена «когда» — снова материал; снятие без возврата
  o.stash=[mk('w',1,0)];const it=o.stash[0];o.gold=1000;o.mat={scale:99,moon:99,soul:99,heart:9,ore:9};o.fms={};
  E.go('s:0','basalt',0);out.noMat=[E.of(it),o.gold];
  o.mat.basalt=3;o.fms={basalt:1};const cost=E.cost('basalt');
  E.go('s:0','amber',1);out.unfit=[E.of(it),o.gold];
  E.go('s:0','basalt',0);await fin();out.put=[JSON.stringify(E.of(it)),o.mat.basalt,1000-o.gold===cost.g,cost.m.basalt,E.used(it),it.atk>0];
  E.go('s:0','basalt',0);out.same=[o.mat.basalt,1000-o.gold===cost.g];
  E.go('s:0','basalt',1);await fin();out.swap=[JSON.stringify(E.of(it)),o.mat.basalt];
  out.line=/Вставка/.test(E.line(it))&&/соседние/.test(E.line(it));
  E.off('s:0');out.offAsk=!document.querySelector('#dlg').hidden&&!!E.of(it);[...document.querySelectorAll('#dlg button')].find(x=>/Снять/.test(x.textContent)).click();await zz(80);out.off=[E.of(it),o.mat.basalt,E.used(it)];hide();
  // бой
  h.weapon=mk('w',2,0);h.shield=h.armor=h.helmet=h.boots=null;h.lvl=30;h.mx={sword:A.mxTot(30),dagger:A.mxTot(30)};startRaid();S.dun='crypt';A.enterFloor(2);hide();
  const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;h.hp=A.maxHp();E.calm()};
  const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'bat',name:'x',f:1,vs:1,hp:999999,max:999999,min:0,mx:0,def:0,xp:1,gold:1},x||{})};return S.obj[n]};
  const sec=t=>Math.round((t-now())/500)/2;
  // «Базальт · первый удар»: первый удар поджигает на 3 сек., второй — уже нет; промах первым ударом не считается
  room();E.set(h.weapon,'basalt',0);let e=mon(8*W+9);E.hit(e,{miss:1});const f0=!!e.m.brn;E.hit(e,{});const f1=e.m.brn&&e.m.brn.left;delete e.m.brn;E.hit(e,{});out.first=[f0,f1,!!e.m.brn];
  // «Базальт · убил»: соседние загораются; огонь от вставки дальше сам не перекидывается
  room();E.set(h.weapon,'basalt',1);e=mon(8*W+9,{hp:0});const n1=mon(8*W+10),n2=mon(7*W+9),far=mon(8*W+12);E.kill(8*W+9,e);out.kill=[n1.m.brn&&n1.m.brn.left,!!n2.m.brn,!!far.m.brn];
  const n3=mon(8*W+11);delete n3.m.brn;n1.m.hp=0;n1.m.byBurn=1;E.kill(8*W+10,n1);out.chain=!!n3.m.brn;
  // подожжённого вставкой добили ударом (не огнём) — вставка срабатывает снова
  delete n1.m.byBurn;E.kill(8*W+10,n1);out.chainHit=!!n3.m.brn;
  // длительности: короткое замедление не укорачивает длинное; Печать Тени не укорачивает растерянность от вставки
  room();e=mon(8*W+9);slowMon(e.m,4000);slowMon(e.m,1000);out.slowMax=sec(e.m.slowT);slowMon(e.m,6000);out.slowUp=sec(e.m.slowT);
  e=mon(8*W+7);e.m.cfT=now()+4000;e.m.cfN=1;const pk=h.perks,sl=h.seal;h.perks=['s_seal'];h.seal='s_seal';sealHit(e,0);out.confMax=[sec(e.m.cfT),e.m.cfN];h.perks=pk;h.seal=sl;
  E.set(h.weapon,'basalt',0);e=mon(4*W+4,{hp:0});const n4=mon(4*W+5);E.kill(4*W+4,e);out.killNo=!!n4.m.brn;
  // «Янтарь · крит»: крит обычной атакой — растерян 2 сек.; приём и обычный удар — нет; Страж — вдвое короче
  room();E.set(h.weapon,'amber',0);e=mon(8*W+9);E.hit(e,{});const a0=e.m.cfT>now();E.hit(e,{cr:1},{k:1,l:'т'});const a1=e.m.cfT>now();E.hit(e,{cr:1});out.crit=[a0,a1,sec(e.m.cfT)];
  e=mon(8*W+7,{boss:1});E.hit(e,{cr:1});out.critB=sec(e.m.cfT);
  // «Янтарь · врасплох»: только кинжал, 4 сек.
  room();h.weapon=mk('w',2,5);E.set(h.weapon,'amber',1);e=mon(8*W+9);E.hit(e,{cr:1});const b0=e.m.cfT>now();E.hit(e,{},null,true);out.amb=[b0,sec(e.m.cfT)];
  // «Слеза · отброс»: настоящий отброс замедляет на 2 сек.; упёрся в стену — нет
  room();h.weapon=mk('w',2,0);E.set(h.weapon,'tear',0);e=mon(8*W+9);const kb=knockMon(8*W+9,e,1);out.kb=[kb,sec(e.m.slowT||0)];
  e=mon(8*W+(W-2));S.px=W-3;const kb2=knockMon(8*W+(W-2),e,1);S.px=8;out.kbWall=[kb2,!!(e.m.slowT>now())];
  // «Слеза · блок»: вставка на щите; блок замедляет ударившего
  room();E.set(h.weapon,null);h.shield=mk('s',1);E.set(h.shield,'tear',1);e=mon(8*W+9);E.blk(e);out.blk=sec(e.m.slowT||0);E.set(h.shield,null);e=mon(8*W+7);E.blk(e);out.blkNo=!!(e.m.slowT>now());h.shield=null;
  // «Воск»: вне боя враг в темноте виден на клетку дальше света; в начале боя — на две; без вставки — нет
  const dark=()=>{room();for(let i=0;i<W*H;i++)S.seen[i]=0};
  dark();let m4=mon(8*W+12),m5=mon(8*W+13);reveal(8,8);out.k0=[S.seen[8*W+12],S.seen[8*W+13]];
  dark();h.boots=mk('b',0);E.set(h.boots,'wax',0);m4=mon(8*W+12);m5=mon(8*W+13);reveal(8,8);out.k1=[S.seen[8*W+12],S.seen[8*W+13]];
  dark();m4=mon(8*W+12);E.touch();reveal(8,8);out.k1f=S.seen[8*W+12];
  dark();E.set(h.boots,'wax',1);m4=mon(8*W+12);m5=mon(8*W+13);reveal(8,8);const q0=S.seen[8*W+13];E.touch();reveal(8,8);out.k2=[q0,S.seen[8*W+12],S.seen[8*W+13]];
  // такая же вставка на другой надетой вещи — предупреждение; другое «когда» — не повтор
  h.helmet=mk('h',1);out.dup=[E.dup(h.helmet,'wax',1),E.dup(h.helmet,'wax',0),E.hero('wax','start'),E.hero('wax','out')];
  // подсказки к словам состояний и название вещи в предупреждении о повторе
  out.tips=['slow','conf','burn'].map(k=>{const d=tipData('st:'+k);return!!d&&d.L.length>0});out.tipNo=tipData('st:zzz');
  return out});
 const K=JSON.stringify;if(process.env.DBG)console.log(K(r));
 ok(K(r.tips)==='[true,true,true]'&&r.tipNo===null,'подсказки: «замедлен», «растерян», «горит» объяснены',r.tips);
 ok(K(r.list)==='["wax,tear,amber,basalt","wax,tear,amber,basalt","wax,tear","wax","wax","wax"]','кому что подходит: оружию — всё, щиту — воск и слеза, броне — воск',r.list);
 ok(K(r.fit)==='[true,false,true,true,false,true,true,true,false]','«когда» по основе: «врасплох» — только кинжал, «блок» — только щит',r.fit);
 ok(K(r.can)==='[true,true,true,true,false,false]','вставка: любая вещь до эпической; уникальное и оружие Ордена — нет',r.can);
 ok(K(r.pl1)==='[false,2,false,false]','обычная вещь (4 места): закалка или вставка; со вставкой ни закалка, ни черта не входят',r.pl1);
 ok(K(r.pl2)==='[5,true,false,6]','редкая (6): закалка и вставка — 5; с чертой и закалкой вставке места нет',r.pl2);
 ok(K(r.pl3)==='[8,true]','эпическая (9): черта, закалка и вставка — 8',r.pl3);
 ok(r.noMat[0]===null&&r.noMat[1]===1000&&r.unfit[0]===null&&r.unfit[1]===1000,'без материала и с неподходящим «когда» вставки нет, золото цело',[r.noMat,r.unfit]);
 ok(r.put[0]==='{"id":"basalt","c":0}'&&r.put[1]===2&&r.put[2]&&r.put[3]===1&&r.put[4]===2,'вставка поставлена: материал фронта и золото списаны, занято 2 места',r.put);
 ok(r.same[0]===2&&r.same[1],'та же вставка второй раз не ставится и не списывает',r.same);
 ok(r.swap[0]==='{"id":"basalt","c":1}'&&r.swap[1]===1&&r.line,'замена «когда» — новая работа и материал; строка вставки в карточке вещи',[r.swap,r.line]);
 ok(r.offAsk&&r.off[0]===null&&r.off[1]===1&&r.off[2]===0,'снятие: с подтверждением, материал не возвращается, места свободны',[r.offAsk,r.off]);
 ok(r.first[0]===false&&r.first[1]>=3&&r.first[2]===false,'«первый удар»: поджигает на 3 сек. один раз; промах не считается',r.first);
 ok(r.chainHit===true,'подожжённого вставкой добили ударом — соседние загораются',r.chainHit);
 ok(r.slowMax===4&&r.slowUp===6,'замедление: короткое не укорачивает длинное, длинное продлевает',[r.slowMax,r.slowUp]);
 ok(r.confMax[0]===4&&r.confMax[1]===1,'растерянность: Печать Тени не укорачивает прежнюю и не сбивает счёт',r.confMax);
 ok(r.kill[0]>=3&&r.kill[1]===true&&r.kill[2]===false&&r.chain===false&&r.killNo===false,'«убил»: соседние горят, дальние нет; дальше огонь сам не идёт; с другим «когда» не работает',[r.kill,r.chain,r.killNo]);
 ok(r.crit[0]===false&&r.crit[1]===false&&r.crit[2]===2&&r.critB===1,'«крит»: растерян 2 сек. от крита обычной атаки; приём не в счёт; Страж — 1 сек.',[r.crit,r.critB]);
 ok(r.amb[0]===false&&r.amb[1]===4,'«врасплох»: растерян 4 сек.; обычный крит эту вставку не запускает',r.amb);
 ok(r.kb[0]===true&&r.kb[1]===2&&r.kbWall[0]===false&&r.kbWall[1]===false,'«отброс»: замедлен на 2 сек.; упёрся в стену — нет',[r.kb,r.kbWall]);
 ok(r.blk===2&&r.blkNo===false,'«блок»: ударивший замедлен на 2 сек.; без вставки — нет',[r.blk,r.blkNo]);
 ok(r.k0[0]!==2&&r.k0[1]!==2&&r.k1[0]===2&&r.k1[1]!==2&&r.k1f!==2,'«воск · вне боя»: враг виден на клетку дальше света; в бою не работает; без вставки — нет',[r.k0,r.k1,r.k1f]);
 ok(r.k2[0]!==2&&r.k2[1]===2&&r.k2[2]===2,'«воск · начало боя»: первые секунды боя — на 2 клетки дальше; вне боя не работает',r.k2);
 ok(K(r.dup)==='[true,false,true,false]','повтор — та же вставка с тем же «когда» на другой надетой вещи',r.dup);
 ok(!errs.length,'без ошибок JS',errs.slice(0,3));
 console.log(bad?'ЕСТЬ ОШИБКИ: '+bad:'часть 4е (вставки): всё ok');await b.close();process.exit(bad?1:0)})();
