// проверка части 4д (куски 2 и 3): блок «Закалка», четыре закалки оружия, две — брони и щита, в настоящей игре
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,n,x)=>{console.log((c?'ok  ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 const p=await(await b.newContext({viewport:{width:402,height:800}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(process.env.DBG)console.log('  >',m.text().slice(0,300))});
 await p.goto('file://'+process.cwd()+'/index.html#test');await p.waitForTimeout(500);
 const r=await p.evaluate(async()=>{await new Promise(f=>setTimeout(f,30));const A=__ash,D=A.sm4d,G=A.sm4g,out={},zz=t=>new Promise(f=>setTimeout(f,t));newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;o.tmTip={ash:1,moon:1,blood:1,stone:1,ashA:1,bloodA:1};window.__noAuto=1;
  const hide=()=>{['#load','#dlg','#title'].forEach(s=>document.querySelector(s).hidden=true);const f=document.querySelector('#forge');if(f)f.hidden=true},fin=async()=>{await zz(2600);hide()};hide();
  const mk=(ty,r)=>{const it=A.makeItem(ty,3,r,0,3);delete it.tr;delete it.trI;return it};
  // кому можно: оружие, броня и щит до эпической редкости; уникальное и оружие Ордена — нет; на броне и щите — только Пепельная и Кровавая
  const c=mk('w',0),ra=mk('w',1),ep=mk('w',2),lg=mk('w',2),ar=mk('a',1),ow=mk('w',0);ow.oW=1;lg.r=3;
  out.can=[D.can(c),D.can(ra),D.can(ep),D.can(lg),D.can(ar),D.can(ow),D.list(c).join(),D.list(ar).join(),D.list(mk('s',1)).join(),D.list(mk('h',1)).join(),D.list(mk('b',1)).join()];
  // места: закалка 3; обычная вещь (4) — черта или закалка; редкая (6) — обе
  const sw=G.ids().filter(id=>{const t=mk('w',1);G.set(t,id,0);return G.of(t)===id&&G.kind(t)==='sword'})[0];
  const c2=mk('w',0);D.set(c2,'moon');out.pl1=[D.used(c2),D.cap(c2),D.trFits(c2),D.fits(c2)];
  const c3=mk('w',0);G.set(c3,sw,0);out.pl2=[D.used(c3),D.fits(c3)];
  const r2=mk('w',1);G.set(r2,sw,0);D.set(r2,'moon');out.pl3=[D.used(r2),D.cap(r2),D.fits(r2),D.trFits(r2)];
  const e2=mk('w',2);G.set(e2,sw,1);D.set(e2,'moon');out.pl4=[D.used(e2),D.cap(e2)];
  // кузница: цена, урон −10% у «Пепельной», замена и снятие без возврата материала
  o.stash=[mk('w',1)];const it=o.stash[0],a0=it.atk;o.gold=1000;o.mat={scale:99,moon:99,soul:99,heart:9,ore:9};o.fms={};
  D.go('s:0','ash');out.noMat=[D.of(it),o.gold];
  o.mat.wax=2;o.mat.tear=1;o.fms={wax:1,tear:1};const cost=D.cost('ash');
  D.go('s:0','ash');await fin();out.ash=[D.of(it),it.atk,Math.max(1,Math.round(a0*.9)),a0,o.mat.wax,1000-o.gold===cost.g,cost.m.wax];
  D.go('s:0','ash');out.same=[o.mat.wax,1000-o.gold===cost.g];
  const g1=o.gold;it.up=1;A.applyUp(it);const up1=it.atk;const cl=mk('w',1);Object.keys(it).forEach(k=>{if(k!=='tm')cl[k]=JSON.parse(JSON.stringify(it[k]))});delete cl.tm;A.applyUp(cl);out.up=[up1,Math.max(1,Math.round(cl.atk*.9)),cl.atk];
  D.go('s:0','moon');await fin();out.moon=[D.of(it),it.atk===Math.max(1,Math.round(cl.atk*.9)),o.mat.tear,o.mat.wax];
  D.off('s:0');out.offAsk=!document.querySelector('#dlg').hidden&&D.of(it)==='moon';[...document.querySelectorAll('#dlg button')].find(x=>/Снять/.test(x.textContent)).click();await zz(80);out.off=[D.of(it),it.atk===cl.atk,o.mat.tear,o.mat.wax];hide();
  // бой
  h.weapon=mk('w',2);h.shield=h.armor=h.helmet=h.boots=null;h.lvl=30;h.mx={sword:A.mxTot(30)};startRaid();S.dun='crypt';A.enterFloor(2);hide();
  const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;h.hp=A.maxHp();S.tmN=0};
  const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:999999,max:999999,min:0,mx:0,def:0,xp:1,gold:1},x||{})};return S.obj[n]};
  const hit=async(e,tk)=>{const h0=e.m.hp;let n=0;while(!mfHit(e,false,tk)&&n++<40){hide();await zz(50)}return h0-e.m.hp};
  const hits=async(e,k)=>{let n=0,g=0;while(n<k&&g++<40){if(await hit(e)>0)n++}};
  // «Пепельная»: третье попадание поджигает; приём не в счёт и не запускает; счётчик общий на героя
  room();D.set(h.weapon,'ash');let e=mon(8*W+9);await hits(e,2);out.a2=[S.tmN,!!e.m.brn];
  await hit(e,{k:1,l:'тест'});out.aTk=[S.tmN,!!e.m.brn];
  const e2b=mon(8*W+7);await hits(e2b,1);out.a3=[S.tmN,!!e2b.m.brn,e2b.m.brn&&e2b.m.brn.left,!!e.m.brn];
  // промах не в счёт
  room();e=mon(8*W+9);D.hit(e,{miss:1});D.hit(e,{miss:1});D.hit(e,{miss:1});out.miss=[S.tmN,!!e.m.brn];
  // «Лунная»: третье попадание замедляет; огонь на враге не гасит (с 2026-12-23f минус Лунной — урон оружия −10%)
  room();D.set(h.weapon,'moon');e=mon(8*W+9,{id:'bat'});e.m.brn={left:5,d:1,next:performance.now()+9e5};await hits(e,2);out.m2=[!!e.m.brn,e.m.slowT>performance.now()];await hits(e,1);out.m3=[!!e.m.brn,e.m.slowT>performance.now(),Math.round((e.m.slowT-performance.now())/500)/2];
  // «Кровавая»: крит пускает кровь, обычный удар — нет; зелья слабее на четверть
  room();D.set(h.weapon,'blood');e=mon(8*W+9);D.hit(e,{});out.b0=!!e.m.bl;D.hit(e,{cr:1});out.b1=[!!e.m.bl,e.m.bl&&e.m.bl.left,S.tmN];
  const pot=()=>{h.hp=1;h.potions=1;S.pcdT=0;const v=drink(false);return v};
  const pB=pot();D.set(h.weapon,null);const p0=pot();out.pot=[pB,p0,Math.round(A.maxHp()*.4*.75),D.potK()];
  // «Каменная»: стоя — урон по герою −15%, удары на 10% реже
  room();D.set(h.weapon,null);const k0=[D.cdK(),D.stoneK()];D.set(h.weapon,'stone');out.st=[k0,D.cdK(),D.stoneK()];
  const M=()=>({id:'skel',name:'x',f:1,vs:1,hp:9,max:9,min:1000,mx:1000,def:0});const R0=Math.random;Math.random=()=>.5;const dS=dmgHero(M()).d;D.set(h.weapon,null);const dN=dmgHero(M()).d;Math.random=R0;out.stD=[dS,dN,Math.round(dN*.85)];
  D.set(h.weapon,null);
  // броня и щит. «Пепельная»: броня вещи −10%; ударивший вплотную загорается, не чаще раза в 5 сек.; две вещи — плюс один
  room();h.armor=mk('a',1);h.helmet=mk('h',1);const ar0=h.armor.arm;D.set(h.armor,'ash');out.aArm=[h.armor.arm,Math.max(1,Math.round(ar0*.9)),ar0,D.dup(h.helmet,'ash'),D.dup(h.armor,'ash')];
  D.ashT(0);e=mon(8*W+9,{min:1,mx:1});Math.random=()=>.5;mfEnemyHit(8*W+9,e);const f1=!!e.m.brn;delete e.m.brn;mfEnemyHit(8*W+9,e);const f2=!!e.m.brn;D.set(h.helmet,'ash');mfEnemyHit(8*W+9,e);const f3=!!e.m.brn;D.ashT(0);mfEnemyHit(8*W+9,e);const f4=!!e.m.brn;Math.random=R0;out.aHit=[f1,f2,f3,f4];
  D.set(h.armor,null);D.set(h.helmet,null);D.ashT(0);e=mon(8*W+9,{min:1,mx:1});Math.random=()=>.5;mfEnemyHit(8*W+9,e);Math.random=R0;out.aNo=!!e.m.brn;
  // «Кровавая» на броне: победа лечит на 3%; полное здоровье — ничего; зелья слабее за каждую вещь
  room();D.set(h.armor,'blood');const mh=A.maxHp();h.hp=Math.round(mh*.5);const hb=h.hp;e=mon(8*W+9,{hp:0});mfWin(8*W+9);hide();out.kHp=[h.hp-hb,Math.max(1,Math.round(mh*.03))];
  h.hp=mh;e=mon(8*W+9,{hp:0});mfWin(8*W+9);hide();out.kFull=h.hp===mh;
  const p1=pot();D.set(h.weapon,'blood');const p2=pot();out.pot2=[p1,Math.round(mh*.4*.75),p2,Math.round(mh*.4*.75*.75)];
  D.set(h.weapon,null);D.set(h.armor,null);h.hp=Math.round(mh*.5);const hn=h.hp;e=mon(8*W+9,{hp:0});mfWin(8*W+9);hide();out.kNo=h.hp-hn;
  return out});
 // экран кузницы
 const K=JSON.stringify;if(process.env.DBG)console.log(K(r));
 ok(K(r.can)==='[true,true,true,false,true,false,"ash,moon,blood,stone","ash,blood","ash,blood","ash,blood","ash,blood"]','кому можно закалку: оружие — четыре, броня и щит — Пепельная и Кровавая; уникальное и оружие Ордена — нет',r.can);
 ok(K(r.pl1)==='[3,4,false,true]'&&K(r.pl2)==='[3,false]','обычная вещь (4 места): черта или закалка, вместе не входят',[r.pl1,r.pl2]);
 ok(K(r.pl3)==='[6,6,true,true]'&&K(r.pl4)==='[3,9]','редкая: черта и закалка — 6 из 6; родная черта эпической мест не занимает',[r.pl3,r.pl4]);
 ok(r.noMat[0]===null&&r.noMat[1]===1000,'без материала закалки нет, золото цело',r.noMat);
 ok(r.ash[0]==='ash'&&r.ash[1]===r.ash[2]&&r.ash[1]<r.ash[3]&&r.ash[4]===1&&r.ash[5]&&r.ash[6]===1,'«Пепельная»: воск и золото списаны, урон оружия −10%',r.ash);
 ok(r.same[0]===1&&r.same[1],'та же закалка второй раз не ставится и не списывает',r.same);
 ok(r.up[0]===r.up[1]&&r.up[0]<r.up[2],'заточка закалённой вещи: −10% остаётся',r.up);
 ok(r.moon[0]==='moon'&&r.moon[1]&&r.moon[2]===0&&r.moon[3]===1,'замена на Лунную: минус тот же (урон −10%), слеза списана, воск не возвращён',r.moon);
 ok(r.offAsk&&r.off[0]===null&&r.off[1]&&r.off[2]===0&&r.off[3]===1,'снятие: с подтверждением, материал не возвращается',[r.offAsk,r.off]);
 ok(K(r.a2)==='[2,false]'&&K(r.aTk)==='[2,false]','«Пепельная»: два попадания — огня нет; приём не в счёт и не запускает',[r.a2,r.aTk]);
 ok(r.a3[0]===0&&r.a3[1]&&r.a3[2]>=2&&!r.a3[3],'третье попадание поджигает на 2 сек.; счётчик общий — горит тот, по кому пришёлся третий',r.a3);
 ok(K(r.miss)==='[0,false]','промах не в счёт',r.miss);
 ok(K(r.m2)==='[true,false]'&&r.m3[0]===true&&r.m3[1]&&r.m3[2]===2,'«Лунная»: третье попадание замедляет на 2 сек., огонь не гасит',[r.m2,r.m3]);
 ok(r.b0===false&&r.b1[0]&&r.b1[1]===3&&r.b1[2]===0,'«Кровавая»: кровь только от крита, счётчик третьего удара не нужен',[r.b0,r.b1]);
 ok(r.pot[0]===r.pot[2]&&r.pot[0]<r.pot[1]&&r.pot[3]===1,'«Кровавая»: зелье лечит на четверть слабее; без закалки — как раньше',r.pot);
 ok(r.st[0][0]===1&&r.st[0][1]===1&&Math.abs(r.st[1]-1/.9)<1e-9&&r.st[2]===.85,'«Каменная»: стоя урон ×0,85, удары на 10% реже',r.st);
 ok(r.stD[0]===r.stD[2]&&r.stD[0]<r.stD[1],'«Каменная»: удар врага по стоящему герою слабее на 15%',r.stD);
 ok(r.aArm[0]===r.aArm[1]&&r.aArm[0]<=r.aArm[2]&&r.aArm[3]===true&&r.aArm[4]===false,'«Пепельная» на броне: броня вещи −10%; такая же на другой вещи — предупреждение',r.aArm);
 ok(K(r.aHit)==='[true,false,false,true]'&&r.aNo===false,'ударивший вплотную загорается; не чаще раза в 5 сек., даже с двумя вещами; без закалки — нет',[r.aHit,r.aNo]);
 ok(r.kHp[0]===r.kHp[1]&&r.kFull&&r.kNo===0,'«Кровавая» на броне: победа лечит на 3%; при полном здоровье и без закалки — ничего',[r.kHp,r.kFull,r.kNo]);
 ok(r.pot2[0]===r.pot2[1]&&r.pot2[2]===r.pot2[3],'зелья: одна вещь с «Кровавой» — ×0,75, две — ×0,56',r.pot2);
 ok(!errs.length,'без ошибок JS',errs.slice(0,3));
 console.log(bad?'ЕСТЬ ОШИБКИ: '+bad:'часть 4д (закалки): всё ok');await b.close();process.exit(bad?1:0)})();
