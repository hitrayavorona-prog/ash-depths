// Правило интерфейса: на любом экране с экипировкой можно открыть полные характеристики; вещь не пропадает от случайного нажатия.
// Кузница «Улучшить» (долгое нажатие, большая карточка, числа починки) и окно «Что выбросить?» (выбор → кнопка).
const {chromium}=require('playwright');const OUT=process.env.OUT?process.env.OUT+'/uxcard':null;if(OUT)require('fs').mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,n,x)=>{console.log((c?'ok  ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 for(const[W,lang]of[[402,'ru'],[320,'th']]){
  const p=await(await b.newContext({viewport:{width:W,height:800},deviceScaleFactor:2,hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(l=>{try{localStorage.setItem('ashdepths_lang',l)}catch(e){}},lang);
  await p.goto('file://'+process.cwd()+'/index.html#test');await p.waitForTimeout(500);
  const shot=async n=>{if(OUT)await p.screenshot({path:OUT+'/'+lang+W+'-'+n+'.png'})};
  const hold=async sel=>{const e=await p.$(sel);const bx=await e.boundingBox();await p.mouse.move(bx.x+bx.width/2,bx.y+bx.height/2);await p.mouse.down();await p.waitForTimeout(620);await p.mouse.up();await p.waitForTimeout(260)};
  // ── кузница
  const ids=await p.evaluate(async()=>{newRun();document.getElementById('title').hidden=true;const A=__ash,S=A.S(),h=S.hero,o=S.home;let seed=7;Math.random=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
   const mk=(ty,r,pw)=>{const it=A.makeItem(ty,Math.min(6,pw),r,0,pw);delete it.nw;return it};
   const worn=mk('w',2,5),crk=mk('w',1,6),c=mk('w',0,4);crk.crk=1;h.weapon=worn;o.stash=[crk,c,mk('a',1,5),mk('h',0,3),mk('b',1,4),mk('s',1,4)];o.gold=0;o.mat={scale:0,moon:0,soul:0,heart:0,ore:0};
   A.sm4a.enter();A.sm4b.sel(crk.id);await new Promise(r=>setTimeout(r,100));return {crk:crk.id,c:c.id,worn:worn.id,atk:crk.atk}});
  const r1=await p.evaluate(()=>{const f=document.querySelector('.fsel'),k=document.querySelector('.kacc.open');
   return {tag:f.tagName,go:!!f.querySelector('.fgo'),open:(k.querySelector('[data-facc]')||{}).dataset.facc,rows:[...k.querySelectorAll('.kres p')].map(e=>e.textContent),dis:k.querySelector('[data-fix]').disabled,lack:!!k.querySelector('.warn,.klack')||/./.test(k.textContent)}});
  if(lang==='ru'){ok(r1.tag==='BUTTON'&&r1.go,'кузница: большая карточка нажимается, у неё указатель «›»',r1);
   ok(r1.open==='fix'&&r1.rows.length>=1&&new RegExp('^Урон'+Math.round(ids.atk*.7)+' → '+ids.atk+'$').test(r1.rows[0])&&r1.dis,'починка: числа «сейчас → после» видны и при нехватке материалов',r1)}
  await shot('1-fix');
  const y0=await p.evaluate(()=>{const h=document.getElementById('home');h.scrollTop=60;return h.scrollTop});
  await p.click('.fsel');await p.waitForTimeout(260);
  const r2=await p.evaluate(()=>{const s=document.getElementById('isheet');return {card:!!s,cmp:!!(s&&s.querySelector('table.cmp')),btns:s?[...s.querySelectorAll('button')].map(e=>e.textContent):[]}});
  if(lang==='ru')ok(r2.card&&r2.cmp&&!r2.btns.some(t=>/В кузницу/.test(t))&&r2.btns.some(t=>/^Надеть/.test(t)),'кузница: нажатие на большую карточку открывает полную карточку, без кнопки «В кузницу»',r2);
  await shot('2-card');
  await p.evaluate(()=>document.querySelector('#isheet .isbg').click());await p.waitForTimeout(260);
  const r3=await p.evaluate(()=>({sel:(document.querySelector('.fst.on')||{dataset:{}}).dataset.fsel,y:document.getElementById('home').scrollTop,gone:!document.getElementById('isheet')}));
  if(lang==='ru')ok(r3.gone&&r3.sel===ids.crk&&r3.y===y0&&y0>0,'кузница: после закрытия карточки та же вещь и та же прокрутка',r3);
  await p.evaluate(()=>{document.getElementById('home').scrollTop=0});await p.waitForTimeout(150); /* событие прокрутки отменяет долгое нажатие — ждём, пока оно пройдёт */
  await p.evaluate(id=>document.querySelector('.fst[data-fsel="'+id+'"]').scrollIntoView({inline:'center',block:'nearest'}),ids.c);await p.waitForTimeout(200); /* на узком экране значок за краем ленты */
  await hold('.fst[data-fsel="'+ids.c+'"]');
  const r4=await p.evaluate(()=>({card:!!document.getElementById('isheet'),sel:(document.querySelector('.fst.on')||{dataset:{}}).dataset.fsel}));
  if(lang==='ru')ok(r4.card&&r4.sel===ids.crk,'кузница: долгое нажатие на значок открывает карточку и не меняет выбор',r4);
  await p.evaluate(()=>document.querySelector('#isheet .isbg').click());await p.waitForTimeout(260);
  await p.click('.fst[data-fsel="'+ids.c+'"]');await p.waitForTimeout(80);
  const r5=await p.evaluate(()=>(document.querySelector('.fst.on')||{dataset:{}}).dataset.fsel);
  if(lang==='ru')ok(r5===ids.c,'кузница: короткое нажатие выбирает вещь',r5);
  // «Разобрать»: долгое нажатие не отмечает
  await p.click('[data-smt="s"]');await p.waitForTimeout(80);await hold('.ftl[data-salt="'+ids.c+'"]');
  const r6=await p.evaluate(()=>({card:!!document.getElementById('isheet'),marked:document.querySelectorAll('.ftl.on').length}));
  if(lang==='ru')ok(r6.card&&r6.marked===0,'разбор: долгое нажатие показывает карточку и не отмечает вещь',r6);
  await p.evaluate(()=>{document.querySelector('#isheet .isbg').click();__ash.sm4a.leave()});await p.waitForTimeout(260);
  // ── подземелье: полный рюкзак, окно «Что выбросить?»
  const st=await p.evaluate(async()=>{const A=__ash,S=A.S(),[W]=A.WH();startRaid();S.dun='crypt';A.enterFloor(2);['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);
   S.obj.forEach((o,i)=>{if(o&&o.k==='mon')S.obj[i]=null});S.bag.items=[];while(S.bag.items.length<A.bagCap())S.bag.items.push(rollItem(1));S.bag.items[1].lk=1;
   const P=S.py*W+S.px;let n=-1;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=P+dy*W+dx;if(!S.t[q]&&!S.obj[q]){n=q;break}}
   const nw=rollItem(2);S.obj[n]={k:'loot',L:{t:'gear',it:nw}};swapDlg(n);await new Promise(r=>setTimeout(r,80));
   return {n,nw:nw.id||nw.name,bag:S.bag.items.map(x=>x.name),btn:[...document.querySelectorAll('#dK button')].map(e=>[e.textContent,e.disabled])}});
  if(lang==='ru')ok(st.btn[0][0]==='Выбросить'&&st.btn[0][1]===true,'что выбросить: пока вещь не выбрана, кнопка «Выбросить» не нажимается',st.btn);
  await p.click('#dB [data-sw="0"]');await p.waitForTimeout(80);
  const s1=await p.evaluate(n=>{const S=__ash.S();return {bag:S.bag.items.map(x=>x.name),loot:!!(S.obj[n]&&S.obj[n].k==='loot'),on:[...document.querySelectorAll('#dB [data-sw].on')].map(e=>e.dataset.sw),dis:document.querySelector('#dK button').disabled,open:!document.getElementById('dlg').hidden}},st.n);
  if(lang==='ru')ok(s1.bag.join()===st.bag.join()&&s1.loot&&s1.on.join()==='0'&&!s1.dis&&s1.open,'что выбросить: нажатие только выбирает — рюкзак и находка на месте',s1);
  await shot('3-swap');
  await p.click('#dB [data-sw="1"]');await p.waitForTimeout(80);
  const s2=await p.evaluate(()=>[...document.querySelectorAll('#dB [data-sw].on')].map(e=>e.dataset.sw).join());
  if(lang==='ru')ok(s2==='0','что выбросить: вещь под замком не выбирается',s2);
  await hold('#dB [data-sw="2"]');
  const s3=await p.evaluate(n=>{const S=__ash.S();return {btns:[...document.querySelectorAll('#dK button')].map(e=>e.textContent),stat:/Урон|Броня|Здоровье|พลัง|เกราะ|ความเสียหาย/.test(document.getElementById('dB').textContent),bag:S.bag.items.length,loot:!!(S.obj[n]&&S.obj[n].k==='loot')}},st.n);
  if(lang==='ru')ok(s3.btns.join()==='Назад'&&s3.stat&&s3.loot,'что выбросить: долгое нажатие — карточка только для просмотра (одна кнопка «Назад»)',s3);
  await shot('4-view');
  await p.click('#dK button');await p.waitForTimeout(100);
  const s4=await p.evaluate(n=>{const S=__ash.S();return {on:[...document.querySelectorAll('#dB [data-sw].on')].map(e=>e.dataset.sw).join(),title:document.getElementById('dT').textContent,bag:S.bag.items.map(x=>x.name).join(),loot:!!(S.obj[n]&&S.obj[n].k==='loot')}},st.n);
  if(lang==='ru')ok(s4.on==='0'&&s4.title==='Что выбросить?'&&s4.bag===st.bag.join()&&s4.loot,'что выбросить: «Назад» возвращает окно с тем же выбором, находка на месте',s4);
  await p.click('#dK button');await p.waitForTimeout(120);
  const s5=await p.evaluate(n=>{const S=__ash.S();return {bag:S.bag.items.map(x=>x.name),floor:S.obj[n]&&S.obj[n].L&&S.obj[n].L.it.name,closed:document.getElementById('dlg').hidden}},st.n);
  if(lang==='ru')ok(s5.bag.length===st.bag.length&&s5.bag[0]!==st.bag[0]&&s5.floor===st.bag[0]&&s5.closed,'что выбросить: кнопка «Выбросить» меняет вещи; прежняя лежит на земле',s5);
  ok(!errs.length,lang+W+': без ошибок JS',errs);await p.close()}
 await b.close();console.log(bad?'FAILS '+bad:'удобство карточек: всё ok');process.exit(bad?1:0)})();
