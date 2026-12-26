// Дуэль в комнате пробы боя: первый рабочий противник — Истлевший. Проверки правил + (STAT=1) замер стратегий ботами на настоящем коде.
//   node tests/duel.js            — проверки
//   STAT=1 N=12 node tests/duel.js — замер: по N дуэлей на стратегию (STAND, BAIT, POKE, SIDE), итог таблицей
const {chromium}=require('playwright');const STAT=!!process.env.STAT,N=+process.env.N||8,OUT=process.env.OUT||null;
const open=async(b,dsf)=>{const p=await(await b.newContext({viewport:{width:430,height:860},deviceScaleFactor:dsf||1})).newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.goto('file://'+process.cwd()+'/index.html#test');await p.waitForTimeout(400);
  await p.evaluate(()=>{newRun();document.getElementById('title').hidden=true;['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);admOpen()});await p.waitForTimeout(500);
  await p.click('#adm [data-a=trial]');await p.waitForTimeout(800);return p};
const set=(p,...L)=>p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`).click()}},L);
const dbg=p=>p.evaluate(()=>{const d=fpDuDbg(),S=__ash.S();return d&&Object.assign(d,{hx:S.hx,hy:S.hy,hhp:S.hero.hp,mons:S.obj.filter(o=>o&&o.k==='mon').length,dummy:S.obj.some(o=>o&&o.k==='mon'&&o.m.dummy)})});
const until=async(p,f,ms)=>{const t=Date.now();for(;;){const d=await dbg(p);if(d&&f(d))return d;if(Date.now()-t>ms)return null;await p.waitForTimeout(40)}};
/* боты героя: работают внутри страницы, раз в кадр читают состояние и ведут поле ходьбы. Автоатака — обычная (стоит 0,2 сек. — бьёт) */
const BOT=`(name)=>{const mv=__ash.mv(),S=__ash.S(),st={ph:'in',t:0,n0:0};window.__bot=()=>{const d=fpDuDbg();if(!d||d.over){mv.x=mv.y=0;return}
  const dx=S.hx-d.x,dy=S.hy-d.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,now=performance.now(),atk=['ent','otv','wind','k'].includes(d.st),open=d.st==='miss',landed=fpDbg().snd;
  const go=(x,y)=>{/* у стены уходим вдоль неё к середине комнаты */const cx=10.5-S.hx,cy=11.5-S.hy,nw=S.hx<7||S.hx>14||S.hy<7||S.hy>16;if(nw){x+=cx*.5;y+=cy*.5}const l=Math.hypot(x,y)||1;mv.x=x/l;mv.y=y/l},stop=()=>{mv.x=mv.y=0};
  if(name==='STAND'){if(L>1.3)go(-ux,-uy);else stop();return}
  if(name==='POKE'){/* сценарий 2: подошёл на край, ударил, ушёл — на противника не смотрит */
    if(st.ph==='in'){if(L>1.34)go(-ux,-uy);else{stop();if(landed>st.n0||fpDbg().miss>st.m0){st.ph='out';st.t=now}}}
    else{if(L<2.1)go(ux,uy);else stop();if(now-st.t>650){st.ph='in';st.n0=landed;st.m0=fpDbg().miss}}if(st.m0===undefined){st.m0=fpDbg().miss;st.n0=landed}return}
  /* сценарий 1: BAIT — вызвал удар, ушёл назад, наказал за промах; SIDE — то же, но уходит вбок */
  if(atk){if(name==='SIDE'){const s=st.s||(st.s=Math.random()<.5?1:-1);go(-uy*s+ux*.25,ux*s+uy*.25)}else go(ux,uy);st.ph='dodge';return}
  st.s=0;if(open||d.st==='hurt'||st.ph==='dodge'&&d.st==='guard'&&d.t<200){if(L>1.3)go(-ux,-uy);else stop();st.ph='punish';return}
  if(L>1.42)go(-ux,-uy);else stop();st.ph='in'};
  if(!window.__botI)window.__botI=setInterval(()=>window.__bot&&window.__bot(),16)}`;
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,n,x)=>{console.log((c?'ok  ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 if(!STAT){const p=await open(b,OUT?2:1);
  await p.evaluate(()=>{window.__noAuto=1});await set(p,'op=i');let d=await dbg(p);const xp0=await p.evaluate(()=>{const S=__ash.S();return[S.hero.xp,S.gold|0,S.mode]});
  ok(d&&d.on&&d.mons===1&&!d.dummy&&d.hp===100&&d.hhp===220&&d.img===8,'выбран Истлевший: манекена нет, противник один, здоровье 100 и 220, восемь листов кадров загружены',d);
  const w=await until(p,d=>d.st==='walk'&&d.y>9.2,6000);ok(!!w&&Math.abs(w.x-10.5)<.05&&w.pd===2,'идёт к герою вниз, рисунок — «вниз»',w);
  const k=await until(p,d=>d.st==='wind'&&d.lk===1,8000);ok(!!k,'последний шаг → замах → направление закреплено',k);
  const h=await until(p,d=>d.c.eh===1,3000);ok(!!h&&h.hhp===165&&h.hy>13.5+.2,'стоящий герой получает 55 и отлетает на 0,25 клетки',h&&{hp:h.hhp,hy:h.hy});
  if(OUT){await set(p,'dz=1','ds=1','dc=1');await until(p,d=>d.st==='wind'&&d.lk===1,6000);await p.screenshot({path:OUT+'/duel-windup.png'});await set(p,'dz=0','ds=0','dc=0')}
  await set(p,'ih=1');const hp1=(await dbg(p)).hhp;const h2=await until(p,d=>d.c.eh>=h.c.eh+2,9000);ok(!!h2&&h2.hhp===hp1,'бессмертие героя: удары проходят, здоровье не убывает',h2&&h2.hhp);await set(p,'ih=0');
  // уход: герой уходит из зоны до контакта — промах, противник открыт 0,73 сек.
  await set(p,'op=i');await p.evaluate(()=>{window.__esc=setInterval(()=>{const d=fpDuDbg(),mv=__ash.mv();if(!d)return;mv.x=0;mv.y=['ent','otv','wind'].includes(d.st)?1:0},16)});
  const ms=await until(p,d=>d.st==='miss',12000);await p.evaluate(()=>{clearInterval(window.__esc);const mv=__ash.mv();mv.x=mv.y=0});ok(!!ms&&ms.c.em===1&&ms.hhp===220,'герой ушёл назад во время замаха — промах, урона нет, противник открыт',ms&&{em:ms.c.em,hp:ms.hhp});
  // удар героя вверх: те же правила, что вправо и влево — замах 0,15 сек., урон в миг контакта, ровно 17
  await set(p,'op=i','ie=1');await p.evaluate(()=>{window.__noAuto=0;const S=__ash.S();S.hx=10.5;S.hy=9.8;S.px=10;S.py=9});
  const r=await p.evaluate(()=>new Promise(res=>{const t0=performance.now(),L=[];const I=setInterval(()=>{const d=fpDuDbg(),fx=__ash.FX(),h=fx.find(f=>f.k==='hsw'&&f.st),pd=fx.find(f=>f.k==='fpd');if(h&&!L.length)L.push({t:performance.now(),hp:d.hp,st:h.st,dy:h.dy,fpd:!!pd,held:!!(fpDbg().lk||0)});if(L.length&&d.hp<100){L.push({t:performance.now(),hp:d.hp});clearInterval(I);res(L)}if(performance.now()-t0>5000){clearInterval(I);res(L)}},8)}));
  ok(r.length===2&&r[0].hp===100&&r[0].st===7&&r[0].fpd&&r[0].dy<-.9&&r[1].hp===83&&r[1].t-r[0].t>100&&r[1].t-r[0].t<260,'удар героя вверх: свой рисунок (не подмена ударом вбок), в начале замаха урона нет, через 0,15 сек. — ровно 17 (без крита и разброса)',r);
  // победа: без наград, без перезагрузки, новая дуэль сразу
  await set(p,'ie=0','hd=25','ih=1');const wn=await until(p,d=>d.over==='won',30000);await p.waitForTimeout(1100);
  const aft=await p.evaluate(()=>{const S=__ash.S(),b=document.querySelector('#fpDuB');return{xp:[S.hero.xp,S.gold|0,S.mode],ban:b&&!b.hidden&&b.textContent,st:fpDuDbg().st}});
  ok(!!wn&&aft.st==='dead'&&/Victory/.test(aft.ban||'')&&JSON.stringify(aft.xp)===JSON.stringify(xp0),'победа: противник пал, табличка «Victory», опыта и золота нет',aft);
  if(OUT)await p.screenshot({path:OUT+'/duel-won.png'});
  await p.click('#fpDuB button');d=await dbg(p);ok(d.st==='idle'&&d.hp===100&&d.hhp===220&&!d.over&&await p.evaluate(()=>document.querySelector('#fpDuB').hidden),'«Fight again» — новая дуэль сразу: здоровье полное, счётчики с нуля',d);
  // поражение: табличка, герой стоит, игра не уходит в лагерь
  await set(p,'ih=0','ed=80');await p.evaluate(()=>{window.__noAuto=1});const ls=await until(p,d=>d.over==='lost',30000);await p.waitForTimeout(700);
  const l2=await p.evaluate(()=>{const S=__ash.S(),b=document.querySelector('#fpDuB'),mv=__ash.mv(),x=S.hx;mv.x=1;return new Promise(r=>setTimeout(()=>{mv.x=0;r({mode:S.mode,ban:b&&!b.hidden&&b.textContent,moved:Math.abs(S.hx-x)>.01,trial:!!document.querySelector('#fpB')})},300))});
  ok(!!ls&&l2.mode==='raid'&&/Defeat/.test(l2.ban||'')&&!l2.moved&&l2.trial,'поражение: табличка «Defeat», герой стоит, комната на месте',l2);
  await set(p,'op=d');d=await p.evaluate(()=>{const S=__ash.S();return{du:fpDuDbg(),dummy:S.obj.filter(o=>o&&o.k==='mon'&&o.m.dummy).length,hp:S.hero.hp}});ok(!d.du&&d.dummy===1&&d.hp===220,'обратно к манекену: противника нет, манекен на месте',d);
  // замедление времени: часы игры идут вдвое медленнее
  await set(p,'ts=0.5');const tt=await p.evaluate(()=>new Promise(r=>{const a=performance.now(),A=Date.now();setTimeout(()=>r((performance.now()-a)/(Date.now()-A)),600)}));ok(tt>.4&&tt<.6,'Time 0.5x: часы игры идут вдвое медленнее настоящих',tt);
  ok(!p.errs.length,'ошибок на странице нет',p.errs.slice(0,3));await b.close();if(bad){console.log('ПРОВАЛЕНО:',bad);process.exit(1)}console.log('дуэль: всё в порядке');return}
 /* ---------- замер стратегий ---------- */
 const SETS=(process.env.SETS||'').split(';').filter(Boolean).map(s=>s.split(',')),BOTS=(process.env.BOTS||'STAND,BAIT,POKE,SIDE').split(','),K=+process.env.K||2;
 const run=async(bot,extra)=>{const p=await open(b);await set(p,'op=i',...extra);await p.evaluate(k=>{fpDuTime(k)},K);const R=[];
  for(let i=0;i<N;i++){await p.evaluate(()=>{const mv=__ash.mv();mv.x=mv.y=0;window.__bot=null});await set(p,'op=i');await p.evaluate(`(${BOT})('${bot}')`);
   const t0=Date.now();let d;for(;;){d=await dbg(p);if(d.over||Date.now()-t0>70000/K*2)break;await p.waitForTimeout(100)}
   R.push({w:d.over==='won'?1:0,l:d.over==='lost'?1:0,lost:220-Math.max(0,d.hhp),eh:d.c.eh,em:d.c.em,hh:d.c.hh,t:((d.c.t1||0)-d.c.t0)/1000})}
  const m=k=>R.reduce((a,r)=>a+r[k],0)/R.length;await p.close();return{bot,win:Math.round(m('w')*100),lose:Math.round(m('l')*100),lost:Math.round(m('lost')/220*100),eh:m('eh').toFixed(1),em:m('em').toFixed(1),hh:m('hh').toFixed(1),t:m('t').toFixed(0),errs:p.errs.length}};
 for(const extra of(SETS.length?SETS:[[]])){const res=await Promise.all(BOTS.map(q=>run(q,extra)));console.log('набор:',extra.join(' ')||'основа');
  for(const r of res)console.log(`  ${r.bot.padEnd(6)} победы ${String(r.win).padStart(3)}% · поражения ${String(r.lose).padStart(3)}% · потеря здоровья ${String(r.lost).padStart(3)}% · враг попал ${r.eh} / промахнулся ${r.em} · герой попал ${r.hh} · ${r.t} сек.`+(r.errs?' · ОШИБКИ':''))}
 await b.close()})();
