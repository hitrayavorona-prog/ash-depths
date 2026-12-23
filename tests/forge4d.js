// проверка части 4д (кусок 1): материалы фронтов — разовая награда Стража, сундуки и сильные враги с 10-го рубежа
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,n,x)=>{console.log((c?'ok  ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 const p=await(await b.newContext({viewport:{width:402,height:800}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(process.env.DBG)console.log('  >',m.text().slice(0,300))});
 await p.goto('file://'+process.cwd()+'/index.html#test');await p.waitForTimeout(500);
 const r=await p.evaluate(async()=>{const A=__ash,D=A.sm4d,out={},zz=t=>new Promise(f=>setTimeout(f,t));newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;window.__noAuto=1;
  h.weapon=A.makeItem('w',3,2,0,3);h.lvl=30;startRaid();const hide=()=>['#load','#dlg','#title'].forEach(s=>document.querySelector(s).hidden=true);
  const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;h.hp=A.maxHp()};
  const go=(dun,f)=>{S.dun=dun;A.enterFloor(f);hide();room()};
  const kill=x=>{const n=8*W+9;S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:S.floor,vs:1,hp:0,max:99999,min:900,mx:900,max0:99999,def:0,xp:1,gold:1},x)};mfWin(n);const t=document.querySelector('#dlg').hidden?'':document.querySelector('#dlg').textContent;hide();S.obj[n]=null;return t};
  const cm=k=>(o.mat&&o.mat[k])||0,bm=k=>(S.bag.mat&&S.bag.mat[k])||0;
  out.shown0=D.shown().join();
  // Страж: материал своего фронта, один раз с каждого, сразу в лагерь
  go('crypt',5);const t1=kill({boss:1});out.b1=[cm('wax'),bm('wax'),JSON.stringify(o.gm),(S.rs.gm||[]).join(),/Пепельный воск/.test(t1)&&/Уже в лагере/.test(t1)];
  const t2=kill({boss:1});out.b2=[cm('wax'),/Пепельный воск/.test(t2)];
  go('crypt',10);kill({boss:1});out.b3=[cm('wax'),JSON.stringify(o.gm.crypt)];
  go('cave',5);kill({boss:1});out.b4=[cm('tear'),cm('wax')];
  go('swamp',5);kill({boss:1});go('forge',5);kill({boss:1});out.b5=[cm('amber'),cm('basalt')];
  out.shown1=D.shown().join();
  // спасательная вылазка и вылазка без фронта — ничего
  go('crypt',15);S.rsc=1;kill({boss:1});S.rsc=0;out.rsc=[cm('wax'),(o.gm.crypt||[]).join()];
  // обычный враг и сильный враг ниже 10-го — ничего; сильный с 10-го — по шансу, в рюкзак
  const R0=Math.random,lo=()=>{Math.random=()=>.01},hi=()=>{Math.random=()=>.5},nat=()=>{Math.random=R0};
  go('crypt',9);lo();kill({elite:1});nat();out.e9=bm('wax');go('crypt',10);lo();kill({});out.e10n=bm('wax');kill({elite:1});out.e10=[bm('wax'),cm('wax')];
  hi();kill({elite:1});nat();out.e10miss=bm('wax');
  // сундук: с 10-го рубежа по шансу
  const seq=a=>{let i=0;Math.random=()=>a[Math.min(i++,a.length-1)]};
  const chest=(f,a)=>{go('cave',f);const n=8*W+9;S.obj[n]={k:'chest'};seq(a);const b0=bm('tear');take(n,S.obj[n]);Math.random=R0;return bm('tear')-b0};
  out.c9=chest(9,[.5,.01]);out.c10=chest(10,[.5,.01]);out.c10miss=chest(10,[.5,.5]);
  Math.random=R0;
  // подсказка «где взять» и итоги вылазки
  out.w=[D.w('wax'),D.w('basalt')];
  S.rs.gm=['wax'];raidSum(true,{fl:10,k:1,xp:1,lv:0,lvl:30,gold:0,food:0,mat:{tear:1},gm:['wax'],heads:0,items:[]});await zz(100);out.sum=document.body.textContent.includes('уже в лагере')&&document.body.textContent.includes('Слеза глубин');
  go('crypt',5);save();return out});
 // сохранение: после перезагрузки отметки на месте, повторной выдачи нет, фронты независимы
 await p.reload();await p.waitForTimeout(1500);
 r.re=await p.evaluate(()=>{const A=__ash,S=A.S(),o=S.home,[W]=A.WH();['#load','#dlg','#title'].forEach(s=>document.querySelector(s).hidden=true);
  const kill=()=>{const n=S.py*W+S.px+1;S.t[n]=0;S.obj[n]={k:'mon',m:{id:'skel',name:'x',f:S.floor,vs:1,hp:0,max:99999,min:900,mx:900,def:0,xp:1,gold:1,boss:1}};mfWin(n);document.querySelector('#dlg').hidden=true;S.obj[n]=null};
  const g0=JSON.stringify(o.gm),w0=o.mat.wax,t0=o.mat.tear;kill();return[g0,S.dun,S.floor,w0,o.mat.wax,t0,o.mat.tear,JSON.stringify(o.fms)]});
 const K=JSON.stringify;if(process.env.DBG)console.log(K(r));
 ok(r.shown0==='scale,moon,soul,heart,ore','до первой находки материалы фронтов не показаны',r.shown0);
 ok(r.b1[0]===1&&r.b1[1]===0&&r.b1[2]==='{"crypt":[5]}'&&r.b1[3]==='wax'&&r.b1[4],'Страж крипты: воск сразу в лагерь, отметка, строка в окне',r.b1);
 ok(r.b2[0]===1&&!r.b2[1],'тот же Страж второй раз материала не даёт',r.b2);
 ok(r.b3[0]===2&&r.b3[1]==='[5,10]','следующий Страж фронта даёт ещё один',r.b3);
 ok(r.b4[0]===1&&r.b4[1]===2&&r.b5[0]===1&&r.b5[1]===1,'у каждого фронта свой материал',[r.b4,r.b5]);
 ok(r.shown1==='scale,moon,soul,heart,ore,wax,tear,amber,basalt','встреченные материалы фронтов показаны',r.shown1);
 ok(r.rsc[0]===2&&r.rsc[1]==='5,10','спасательная вылазка материала не даёт',r.rsc);
 ok(r.e9===0&&r.e10n===0&&r.e10[0]===1&&r.e10[1]===2&&r.e10miss===1,'сильный враг: только с 10-го рубежа, по шансу, в рюкзак',[r.e9,r.e10n,r.e10,r.e10miss]);
 ok(r.c9===0&&r.c10===1&&r.c10miss===0,'сундук: только с 10-го рубежа, по шансу',[r.c9,r.c10,r.c10miss]);
 ok(/Пепельная крипта/.test(r.w[0])&&/Огненные недра/.test(r.w[1])&&/10/.test(r.w[0]),'подсказка «где взять» называет фронт и рубеж',r.w);
 ok(r.sum,'итоги вылазки: материал Стража «уже в лагере», из рюкзака — как обычно');
 ok(r.re[0]==='{"crypt":[5,10],"cave":[5],"swamp":[5],"forge":[5]}'&&r.re[1]==='crypt'&&r.re[2]===5&&r.re[3]===r.re[4]&&r.re[5]===r.re[6]&&/wax/.test(r.re[7]),'после перезагрузки: отметки сохранены, повторной выдачи нет',r.re);
 ok(!errs.length,'без ошибок JS',errs.slice(0,3));
 console.log(bad?'ЕСТЬ ОШИБКИ: '+bad:'часть 4д (материалы): всё ok');await b.close();process.exit(bad?1:0)})();
