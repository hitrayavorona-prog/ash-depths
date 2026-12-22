// проверка части 4б: усиление любимой вещи + снимки
const {chromium}=require('playwright');const OUT=(process.env.OUT||require('os').tmpdir())+'/forge4b';require('fs').mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,n,x)=>{console.log((c?'ok  ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 for(const[W,lang]of[[402,'ru'],[402,'th'],[320,'ru'],[320,'th']]){
  const p=await(await b.newContext({viewport:{width:W,height:800},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(l=>{try{localStorage.setItem('ashdepths_lang',l)}catch(e){}},lang);
  await p.goto('file://'+process.cwd()+'/index.html#test');await p.waitForTimeout(500);
  ok(await p.evaluate(()=>{newRun();const A=__ash,S=A.S(),o=S.home;document.getElementById('title').hidden=true;const it=A.makeItem('w',4,2,0,4);it.org={s:'raid',f:9,d:'crypt',t:1,n:1};const g=A.makeItem('w',6,0,0,6);g.org={s:'raid',f:13,d:'crypt',t:1,n:1};S.hero.weapon=it;o.stash=[g];o.bd={crypt:13};A.sm4a.enter();const off=!A.sm4b.can(it)&&!document.querySelector('[data-facc="bst"]');A.sm4b.on(true);return off}),`${lang} ${W}: в игре усиление выключено (концепция v3) — блока нет; дальше проверка включает его сама`);
  const r=await p.evaluate(async()=>{const zz=ms=>new Promise(r=>setTimeout(r,ms));newRun();const A=__ash,B=A.sm4b,S=A.S(),h=S.hero,o=S.home,out={};document.getElementById('title').hidden=true;o.mf=1;
   const mk=(ty,r,v,p,f,th)=>{let it=A.makeItem(ty,Math.min(6,p),r,v,p);if(th)it=twoHand(it);delete it.nw;it.org={s:'raid',f,d:'crypt',t:Date.now(),n:3};return it};
   const openB=async()=>{if(!document.querySelector('.kacc.open [data-facc="bst"]'))document.querySelector('[data-facc="bst"]').click();await zz(30)};const hide=()=>{document.getElementById('dlg').hidden=true;const f=document.getElementById('forge');if(f)f.hidden=true};
   o.gold=5000;o.mat={scale:9,moon:9,soul:9,heart:9,ore:0};o.bld=o.bld||{};o.bld.forge=0;o.bd={crypt:13};
   // любимая вещь: эпический двуручный меч с 9-го рубежа, заточка +4
   const fav=mk('w',2,0,4,9,1);fav.up=4;A.applyUp(fav);fav.hs={r:64,g:1};h.weapon=fav;
   const g6=mk('w',0,0,6,13),r6=mk('w',1,0,6,13),axe=mk('w',0,1,7,13),weak=mk('w',0,0,4,10),deep=mk('w',0,0,7,15),lk=mk('w',0,0,6,12);lk.lk=1;
   o.stash=[axe,r6,weak,deep,lk,g6];
   // 1. кому можно
   const grey=mk('w',0,0,3,7),ow=mk('w',1,0,3,7);ow.oW=1;out.can=[B.can(fav),B.can(grey),B.can(ow)];
   // 2. список
   let Q=B.src(fav);out.ok=Q.ok.map(x=>x.id===g6.id?'g6':x.id===r6.id?'r6':'?');out.weak=Q.weak.length===1&&Q.weak[0].id===weak.id;out.deep=Q.deep.length===1&&Q.deep[0].id===deep.id;
   // 3. показ = итог; что сохраняется
   const pre=B.out(fav,g6),c=B.cost(fav,g6),before=JSON.parse(JSON.stringify(fav)),val0=B.val(fav);out.cost=[JSON.stringify(c.m),c.g,(B.val(pre)-val0)*1.25];
   o.bld.forge=2;out.costF=B.cost(fav,g6).g;o.bld.forge=0;
   A.sm4a.enter();B.sel(fav.id);await zz(30);const Qs=s=>[...document.querySelectorAll(s)];
   out.acc=Qs('.kacc').map(e=>[e.querySelector('[data-facc]').dataset.facc,e.classList.contains('open')]);
   out.rows=Qs('.kacc.open .kres p').map(e=>e.textContent);out.use=(document.querySelector('.kuse')||{}).textContent||'';out.other=!!document.querySelector('[data-fbsn]');
   document.querySelector('[data-fbsn]').click();await zz(30);out.use2=document.querySelector('.kuse').textContent;document.querySelector('[data-fbsn]').click();await zz(30);out.use3=document.querySelector('.kuse').textContent;
   document.querySelector('[data-facc="bst"]').click();await zz(30);out.one=document.querySelector('.kacc [data-facc="bst"] small').textContent;document.querySelector('[data-facc="bst"]').click();await zz(30);
   const g0=o.gold,s0=o.mat.soul,n0=o.stash.length;document.querySelector('[data-fbst]').click();await zz(60);hide();
   out.same=['atk','p','pf','p0','up','sf','name','id'].map(k=>k+':'+(JSON.stringify(fav[k])===JSON.stringify(pre[k])));out.res={atk:[before.atk,fav.atk],b0:[before.b0.atk,fav.b0.atk],p:[before.p??before.t,fav.p],pf:fav.pf,p0:fav.p0,up:fav.up,sf:before.sf===fav.sf,name:before.name===fav.name,org:fav.org.f,hs:fav.hs.r,worn:h.weapon===fav};
   out.paid=[g0-o.gold,s0-o.mat.soul,n0-o.stash.length,o.stash.some(x=>x.id===g6.id),o.stash.some(x=>x.id===r6.id)];
   // 4. сравнение с новой вещью той же силы: основа усиленной — в пределах свежих эпических двуручных мечей силы 6
   const fresh=[];for(let i=0;i<300;i++){const x=mk('w',2,0,6,13,1);if(x.sf===fav.sf)fresh.push(x.atk)}out.fresh=[Math.min(...fresh),Math.max(...fresh),fav.b0.atk,fresh.length];
   // 5. после усиления та же глубина больше не подходит; подсказки
   Q=B.src(fav);out.after=[Q.ok.length,Q.weak.length,Q.deep.length];renderHome();await zz(30);out.need=(document.querySelector('.kacc [data-facc="bst"] small')||{}).textContent||'';
   await openB();out.needBody=document.querySelector('.kacc.open .kb').textContent;out.noBtn=!document.querySelector('[data-fbst]');
   // 6. закреплённый рубеж: 15-й подходит, только когда вернулся с него
   o.bd={crypt:15};Q=B.src(fav);out.hold=[Q.ok.length===1&&Q.ok[0].id===deep.id,Q.deep.length];
   // 7. нехватка материала
   o.mat.soul=0;renderHome();await zz(30);await openB();out.lack=[(document.querySelector('.kacc.open p.warn')||{}).textContent||'',(document.querySelector('[data-fbst]')||{}).disabled];o.mat.soul=9;
   // 8. ценная расходуемая вещь — вопрос; «Отмена» ничего не тратит
   const ep=mk('w',2,0,8,15);o.stash=[ep];renderHome();await zz(30);await openB();const g1=o.gold;document.querySelector('[data-fbst]').click();await zz(40);const d=document.getElementById('dlg');out.ask=[!d.hidden,d.textContent.includes('ценная вещь')];
   [...d.querySelectorAll('button')].pop().click();await zz(40);out.cancel=[o.gold===g1,o.stash.length===1,fav.pf===13];
   await openB();document.querySelector('[data-fbst]').click();await zz(40);(B2=>B2[B2.length-2])([...d.querySelectorAll('button')]).click();await zz(60);hide();out.second=[fav.pf,fav.p,fav.p0,o.stash.length];
   // 9. руда при разборе — по силе, с которой вещь найдена
   const e4=mk('w',2,0,4,9),g12=mk('w',0,0,12,25);o.bd={crypt:25};o.stash=[g12];const e12=B.out(e4,g12),f12=mk('w',2,0,12,25);out.ore=[salvOut(e12).ore||0,salvOut(f12).ore||0];
   // 10. хитрый: усилить и продать — в убыток для любых видов, редкостей и глубин (с лучшим Горном и заточкой)
   o.bld.forge=3;let worst=-1e9,wc='';const T=[['w',0],['w',3],['w',5],['a',0],['h',0],['s',0],['b',0]];
   for(const[ty,v]of T)for(const r of[1,2,3])for(const p1 of[0,3,6,12])for(const p2 of[p1+1,p1+4,p1+12])for(const up of[0,6])for(let k=0;k<6;k++){
     const a=mk(ty,r,v,p1,2*p1+1),s=mk(ty,0,v,p2,2*p2+1);if(up){a.up=Math.min(up,[3,4,5,6][a.r]);A.applyUp(a)}const n=B.out(a,s),cc=B.cost(a,s),pf=B.val(n)-B.val(a)-B.val(s)-cc.g;if(pf>worst){worst=pf;wc=[ty,v,r,p1,p2,up].join(',')}
     if(['atk','arm','hp','blk','flee'].some(q=>(n[q]||0)<(a[q]||0)))out.down=1}
   out.loop=[worst,wc];o.bld.forge=0;
   // 11. виды: доспех — доспехом любого материала, не шлемом; щит — блок не выше предела
   const ar=mk('a',1,0,2,5),ar2=mk('a',0,1,6,13),hl=mk('h',0,0,6,13);o.bd={crypt:13};o.stash=[ar2,hl];Q=B.src(ar);out.kind=[Q.ok.length===1&&Q.ok[0].id===ar2.id];
   const sh=mk('s',2,0,3,7),sh2=mk('s',0,0,20,41);o.bd={crypt:41};o.stash=[sh2];const shN=B.out(sh,sh2);out.blk=[sh.blk,shN.blk,shN.arm>sh.arm];
   // 12. вещь «до летописи» и надломленная
   const old=mk('w',1,0,3,7);delete old.org;const oldS=mk('w',0,0,5,11);delete oldS.org;o.stash=[oldS];out.old=[B.F(old),B.F(oldS),B.src(old).ok.length];
   const ck=mk('w',1,0,3,7);ck.crk=1;o.stash=[mk('w',0,0,6,13)];o.bd={crypt:13};h.weapon=ck;B.sel(ck.id);await zz(30);await openB();
   out.crkRow=Qs('.kacc.open .kres p').map(e=>e.textContent)[1]||'';out.crkAtk=[Math.round(ck.atk*.7)];document.querySelector('[data-fbst]').click();await zz(60);hide();out.crkKept=ck.crk===1&&ck.pf===13;
   // 12а. вещи торговца (без рубежа находки) — не глубже закреплённого рубежа при любом рубеже
   out.shop=[];for(const hf of[5,8,13,14,21,30]){o.bd={crypt:hf};o.mstock=null;o.mraid=-1;const L=mStock();out.shop.push(L.every(x=>B.F(x)<=hf))}
   // 13. обычная вещь и оружие Ордена — блока нет
   h.weapon=grey;o.stash=[mk('w',0,0,6,13)];B.sel(grey.id);await zz(30);out.noGrey=!document.querySelector('[data-facc="bst"]');
   // 14. карточка: подпись — рубеж силы, летопись — где найдена и «усилено»
   h.weapon=fav;out.card=orgLine(fav);
   return out});
  if(lang==='ru'&&W===402){
   ok(r.can.join()==='true,false,false','усиливать можно редкие и выше; обычные и оружие Ордена — нет',r.can);
   ok(r.ok.join()==='g6,r6'&&r.weak&&r.deep,'список: тот же вид, сильнее, не под замком; первой — дешёвая; «не сильнее» и «глубже закреплённого» — отдельно',[r.ok,r.weak,r.deep]);
   ok(r.cost[0]==='{"soul":1}'&&r.cost[1]>=20&&Math.abs(r.cost[1]-r.cost[2])<=3&&r.costF===Math.round(r.cost[1]*.9),'цена: пепел душ ×1 и золото = прирост цены вещи ×1,25; Горн даёт скидку',[r.cost,r.costF]);
   ok(JSON.stringify(r.acc[0])==='["bst",true]','блок «Усиление» — первый и открыт, когда есть чем усилить',r.acc);
   ok(/^Рубеж9 → 13$/.test(r.rows[0])&&/^Урон\d+ → \d+$/.test(r.rows[1])&&r.rows.every(x=>/\d+ → \d+$/.test(x)),'строки итога: рубеж, урон и всё, что ещё вырастет',r.rows);
   ok(/Расходуется:/.test(r.use)&&/13-й рубеж/.test(r.use)&&/будет уничтожена/.test(r.use)&&r.other&&r.use2!==r.use&&r.use3===r.use,'расходуемая вещь показана; «Другая» листает по кругу',[r.use,r.use2]);
   ok(/^Рубеж 9 → 13 · Урон \d+ → \d+$/.test(r.one),'свёрнутый блок: итог одной строкой',r.one);
   ok(r.same.every(x=>x.endsWith('true')),'показ до нажатия = итог',r.same);
   ok(r.res.atk[1]>r.res.atk[0]&&r.res.p[0]===4&&r.res.p[1]===6&&r.res.pf===13&&r.res.p0===4&&r.res.up===4&&r.res.sf&&r.res.name&&r.res.org===9&&r.res.hs===64&&r.res.worn,'усиление: урон вырос; заточка, свойство, имя, летопись сохранены',r.res);
   ok(r.paid[0]===r.cost[1]&&r.paid[1]===1&&r.paid[2]===1&&!r.paid[3]&&r.paid[4],'оплата: золото, пепел душ ×1, израсходована одна вещь — та, что показана',r.paid);
   ok(r.fresh[3]>3&&r.fresh[2]>=r.fresh[0]*.9&&r.fresh[2]<=r.fresh[1]*1.1,'усиленная вещь — в пределах новых той же силы',r.fresh);
   ok(r.after.join()==='0,0,1'&&/^Принеси меч с рубежа глубже 13-го\. Кузнец израсходует/.test(r.needBody)&&/когда вернёшься оттуда живым/.test(r.needBody)&&r.noBtn,'нет подходящей вещи: что принести и почему не годится глубокая',[r.after,r.need,r.needBody]);
   ok(r.hold[0]&&r.hold[1]===0,'закреплённый рубеж: вернулся с 15-го — вещь с 15-го подходит',r.hold);
   ok(/Не хватает пепла душ/.test(r.lack[0])&&r.lack[1]===true,'нехватка материала: строка и выключенная кнопка',r.lack);
   ok(r.ask.every(Boolean)&&r.cancel.every(Boolean),'ценная расходуемая вещь: вопрос; «Отмена» ничего не тратит',[r.ask,r.cancel]);
   ok(r.second[0]===15&&r.second[1]===8&&r.second[2]===4&&r.second[3]===0,'второе усиление: рубеж 15, исходная сила помнится',r.second);
   ok(r.ore.join()==='0,1','руда при разборе — по силе находки: усиление руды не добавляет',r.ore);
   ok(r.loop[0]<=0&&!r.down,'хитрый: усилить и продать — в убыток (любой вид, редкость, глубина, лучший Горн, заточка +6); характеристики не падают',r.loop);
   ok(r.kind[0],'виды: доспех усиливается доспехом другого материала, шлем не подходит',r.kind);
   ok(r.blk[1]>=r.blk[0]&&r.blk[1]<=50&&r.blk[2],'щит: блок не выше предела, броня растёт',r.blk);
   ok(r.old.join()==='5,9,1','вещь «до летописи»: рубеж считается по силе',r.old);
   ok(new RegExp('^Урон'+r.crkAtk[0]+' → \\d+$').test(r.crkRow)&&r.crkKept,'надломленная: числа с учётом надлома, надлом остаётся',[r.crkRow,r.crkAtk]);
   ok(r.noGrey,'обычная вещь: блока «Усиление» нет');
   ok(r.shop.every(Boolean),'вещи торговца подходят для усиления: их рубеж не глубже закреплённого',r.shop);
   ok(/9-й рубеж/.test(r.card)&&/усилено до 15-го рубежа/.test(r.card),'летопись: где найдена — прежнее, добавлено «усилено до…»',r.card)}
  ok(!errs.length,`${lang} ${W}: без ошибок страницы`,errs);
  await p.waitForTimeout(3600);await p.evaluate(()=>{const f=document.getElementById('forge');if(f)f.hidden=true;document.getElementById('dlg').hidden=true});
  const shot=async(n,f)=>{await p.evaluate(f);await p.waitForTimeout(150);const ov=await p.evaluate(()=>{const hb=document.getElementById('homeBody');return[...hb.querySelectorAll('*')].filter(e=>e.offsetParent&&!e.closest('.fstrip')&&!e.closest('.fchips')&&e.getBoundingClientRect().right>innerWidth+1).map(e=>e.className||e.tagName).slice(0,4)});
    ok(!ov.length&&await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${lang} ${W} ${n}: ничего не вылезает`,ov);await p.screenshot({path:`${OUT}/${lang}${W}-${n}.png`})};
  const setup=`const A=__ash,S=A.S(),h=S.hero,o=S.home;const mk=(ty,r,v,p,f,th)=>{let it=A.makeItem(ty,Math.min(6,p),r,v,p);if(th)it=twoHand(it);delete it.nw;it.org={s:'raid',f,d:'crypt',t:Date.now(),n:3};return it};`;
  await shot('1-can',new Function(setup+`let seed=7;const R0=Math.random;Math.random=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};const fav=mk('w',2,0,4,9,1);const g=mk('w',0,0,6,13,1),g2=mk('w',1,0,6,12),a=mk('a',1,1,5,11);Math.random=R0;fav.up=4;A.applyUp(fav);fav.hs={r:64,g:1};h.weapon=fav;o.stash=[g,g2,a];o.bd={crypt:13};o.gold=2460;o.mat={scale:64,moon:23,soul:7,heart:1,ore:0};o.smL=null;A.sm4a.enter();A.sm4b.sel(fav.id);document.getElementById('home').scrollTop=0;window.__fav=fav`));
  await shot('2-need',()=>{const o=__ash.S().home;o.stash=o.stash.filter(x=>x.type!=='w');__ash.sm4b.sel(__fav.id);if(!document.querySelector('.kacc.open [data-facc="bst"]'))document.querySelector('[data-facc="bst"]').click()});
  await shot('3-lack',new Function(setup+`o.stash.push(mk('w',0,0,6,13));o.mat.soul=0;A.sm4b.sel(__fav.id);if(!document.querySelector('.kacc.open [data-facc="bst"]'))document.querySelector('[data-facc="bst"]').click()`));
  await p.evaluate(()=>{const o=__ash.S().home;o.mat.soul=3;__ash.sm4b.go('h:weapon',o.stash[o.stash.length-1].id,1)});await p.waitForTimeout(3600);
  await shot('4-done',()=>{});
  await shot('5-card',()=>{document.getElementById('dlg').hidden=true;const f=document.getElementById('forge');if(f)f.hidden=true;itemCard('h:weapon')});
  await p.close()}
 await b.close();console.log(bad?`ПРОВАЛОВ: ${bad}`:'часть 4б: всё ok');process.exit(bad?1:0)})();
