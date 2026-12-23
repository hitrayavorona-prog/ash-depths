// проверка части 4г-3: черты щита и брони в настоящей игре
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,n,x)=>{console.log((c?'ok  ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 const p=await(await b.newContext({viewport:{width:402,height:800}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(process.env.DBG)console.log('  >',m.text().slice(0,300))});
 await p.goto('file://'+process.cwd()+'/index.html#test');await p.waitForTimeout(500);
 const r=await p.evaluate(async()=>{const A=__ash,G=A.sm4g,out={},zz=t=>new Promise(f=>setTimeout(f,t));newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;o.trTip={otp:1,nap:1,put:1,rub:1,shg:1};window.__noAuto=1;
  const mk=(ty,tr)=>{const it=A.makeItem(ty,3,2,0,3);delete it.tr;delete it.trI;if(tr)G.set(it,tr,1);return it};
  const gear=(sh,ar)=>{h.weapon=mk('w');h.shield=sh?mk('s',sh===1?null:sh):null;h.armor=ar?mk('a',ar===1?null:ar):null;h.helmet=h.boots=null;h.mx={shield:A.mxTot(30)}};
  gear(1,1);h.lvl=30;startRaid();S.dun='crypt';A.enterFloor(1);const hide=()=>['#load','#dlg','#title'].forEach(s=>document.querySelector(s).hidden=true);hide();
  const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;h.hp=A.maxHp()};
  const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:99999,max:99999,min:0,mx:0,def:0,xp:1,gold:1},x||{})};return S.obj[n]};
  const cell=m=>S.obj.findIndex(x=>x&&x.m===m),M=()=>({id:'skel',name:'x',f:1,vs:1,hp:99999,max:99999,min:100,mx:100,def:0});
  const blockHit=()=>{for(let i=0;i<40;i++){const z=dmgHero(M(),true);if(!z.dodge)return z}return{}};
  // «Ответ»: блок готовит крит следующему удару; повторно — не раньше чем через 4 сек.; без черты — ничего
  room();gear('otp',1);await zz(50);{const hitM=()=>{let q;for(let i=0;i<40;i++){q=strike(1,'',M());if(!q.miss)break}return q}; /* враг может увернуться (обычное правило боя): такой удар крит не тратит — для проверки берём первый попавший. Раньше тест изредка падал именно на уклоне */
   const z=blockHit(),a=G.st3()[0],s1=hitM(),b2=G.st3()[0],z2=blockHit(),c=G.st3()[0],cd=G.st3()[1];gear(1,1);const z3=blockHit();out.otp=[!!z.otp,a,!!s1.cr,s1.tr,b2,!!z2.otp,c,Math.round(cd),!!z3.otp,G.st3()[0]]}
  // «Напор»: враг улетает на 2 клетки, герой встаёт на его место; без черты — 1 клетка, герой на месте
  const nap=async tr=>{room();gear(tr,1);const e=mon(8*W+9,{agg:1,spotted:1,dummy:1});await zz(80);const u=techUse('bash');await zz(700);return[u,cell(e.m)%W,S.px]};
  out.nap=await nap('nap');out.nap0=await nap(1);
  // «Напор» у преград: стена, другой враг или ловушка сразу за целью — никто не двигается; преграда через клетку — враг на клетку, герой за ним. Шаг героя — обычный шаг (факел −1)
  const nap2=async(pre)=>{room();gear('nap',1);const e=mon(8*W+9,{agg:1,spotted:1,dummy:1});pre();await zz(80);const t0=S.torch;techUse('bash');await zz(700);return[cell(e.m)%W,S.px,t0-S.torch]};
  out.napW1=await nap2(()=>{S.t[8*W+10]=1});out.napW2=await nap2(()=>{S.t[8*W+11]=1});out.napE1=await nap2(()=>{mon(8*W+10,{dummy:1})});out.napE2=await nap2(()=>{mon(8*W+11,{dummy:1})});
  out.napT=await nap2(()=>{S.obj[8*W+10]={k:'trap',kind:'spikes',found:1}});out.napT.push(!!(S.obj[8*W+10]&&S.obj[8*W+10].k==='trap'));
  // «Путник»: вне боя шаг ×1,15 и факел гаснет на четверть медленнее; в бою — как обычно
  room();gear(1,'put');await zz(100);{const v0=G.st3()[3];let n=0;for(let i=0;i<4000;i++){S.torch=50;torchBurn();if(S.torch<50)n++}S.torch=100;const e=mon(8*W+9,{agg:1,spotted:1});S.chasers.push({n:8*W+9,t:0});await zz(200);const v1=G.st3()[3];S.obj[8*W+9]=null;S.chasers=[];gear(1,1);await zz(3300);let n0=0;for(let i=0;i<1000;i++){S.torch=50;torchBurn();if(S.torch<50)n0++}S.torch=100;out.put=[v0,n/4000,v1,G.st3()[3],n0/1000]}
  // «Последний рубеж»: ниже трети здоровья — 4 сек. урон вдвое меньше; один раз на рубеже; на новом рубеже — снова
  const med=()=>{const L=[];for(let i=0;i<41;i++){const z=dmgHero(M(),false);if(!z.dodge&&!z.cr&&!z.bk)L.push(z.d)}L.sort((a,b)=>a-b);return L[L.length>>1]};
  room();gear(0,'rub');await zz(100);{const d0=med();h.hp=Math.floor(A.maxHp()*.3);await zz(150);const t1=G.st3()[2],d1=med();await zz(4200);const d2=med();h.hp=A.maxHp();await zz(100);h.hp=Math.floor(A.maxHp()*.3);await zz(150);const t2=G.st3()[2];
   A.enterFloor(2);hide();room();await zz(100);h.hp=Math.floor(A.maxHp()*.3);await zz(150);const t3=G.st3()[2];gear(0,1);out.rub=[d0,d1,d2,Math.round(t1),t2>0,t3>3000]}
  // «Последний рубеж» от настоящего удара врага: удар уронил здоровье ниже трети — черта включилась; сам этот удар не уменьшен
  await zz(4200);A.enterFloor(2);hide();room();gear(0,"rub");await zz(100);{const mx=A.maxHp(),e=mon(8*W+9,{agg:1,spotted:1});e.m.min=e.m.mx=Math.round(mx*.15);let d=0,k=0;while(!d&&k++<40){h.hp=Math.round(mx*.36);const hb=h.hp;mfEnemyHit(8*W+9,e);d=hb-h.hp} /* удар 15% здоровья: даже критом не убьёт, но уронит ниже трети */
   const alive=h.hp>0,low=h.hp<mx/3;await zz(150);out.rubHit=[d>0&&low,alive,G.st3()[2]>3000];S.obj[8*W+9]=null;S.chasers=[]}
  // «Тихий шаг»: скелет замечает на клетку позже (но не ближе 1,2)
  await zz(4200);room();gear(0,1);const s0=G.st3()[4];gear(0,'shg');out.shg=[s0,G.st3()[4],senseR({id:'bat'})];gear(0,1);out.shg.push(senseR({id:'bat'}));
  out.born=[A.makeItem('s',3,2,0,3),A.makeItem('a',3,2,0,3),A.makeItem('h',3,2,0,3),A.makeItem('b',3,2,0,3)].map(it=>G.of(it));
  // смертельный удар: черта не спасает (здоровье выше трети → удар сильнее всего здоровья)
  await zz(4200);A.enterFloor(2);hide();room();gear(0,"rub");await zz(100);{h.hp=A.maxHp();const e=mon(8*W+9,{agg:1,spotted:1});e.m.min=e.m.mx=A.maxHp()*50;let k=0;while(h.hp>0&&k++<40)mfEnemyHit(8*W+9,e);await zz(200);out.rubDie=[h.hp<=0,G.st3()[2]>0]}
  return out});
 console.log(JSON.stringify(r));
 ok(r.otp[0]&&r.otp[1]===1&&r.otp[2]&&r.otp[4]===0&&!r.otp[5]&&r.otp[6]===0&&r.otp[7]>3000&&!r.otp[8]&&r.otp[9]===0,'Ответ: блок → крит следующим ударом, не чаще раза в 4 сек.; без черты — нет',r.otp);
 ok(r.nap[0]&&r.nap[1]===11&&r.nap[2]===9,'Напор: враг на 2 клетки, герой на его место',r.nap);
 ok(r.nap0[0]&&r.nap0[1]===10&&r.nap0[2]===8,'без Напора: враг на 1 клетку, герой на месте',r.nap0);
 const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
 ok(same(r.napW1,[9,8])&&same(r.napE1,[9,8])&&same(r.napT,[9,8])&&r.napT[3],'Напор: стена, враг или ловушка сразу за целью — никто не двигается, ловушка цела',[r.napW1,r.napE1,r.napT]);
 ok(same(r.napW2,[10,9])&&same(r.napE2,[10,9]),'Напор: преграда через клетку — враг на клетку, герой за ним',[r.napW2,r.napE2]);
 ok(r.rubHit[0]&&r.rubHit[1]&&r.rubHit[2],'Последний рубеж: включается от настоящего удара врага',r.rubHit);
 ok(r.rubDie[0]&&!r.rubDie[1],'Последний рубеж: смертельный удар не отменяет',r.rubDie);
 ok(Math.abs(r.put[0]-1.15)<.001&&Math.abs(r.put[1]-.75)<.04&&r.put[2]===1&&r.put[3]===1&&r.put[4]>.97,'Путник: вне боя ×1,15 и факел −25%; в бою и без черты — как обычно',r.put);
 ok(Math.abs(r.rub[1]/r.rub[0]-.5)<.03&&r.rub[2]===r.rub[0]&&r.rub[3]>3500&&!r.rub[4]&&r.rub[5],'Последний рубеж: 4 сек. урон вдвое меньше, раз на рубеже',r.rub);
 ok(r.shg[0]===2&&r.shg[1]===1.2&&r.shg[3]-r.shg[2]===1,'Тихий шаг: на клетку позже, не ближе 1,2',r.shg);
 ok(['otp','nap'].includes(r.born[0])&&r.born.slice(1).every(x=>['put','rub','shg'].includes(x)),'найденные эпические щит и броня получают черту',r.born);
 ok(errs.length===0,'без ошибок JS',errs);await b.close();console.log(bad?'ЕСТЬ ОШИБКИ: '+bad:'часть 4г-3: всё ok');process.exit(bad?1:0)})();
