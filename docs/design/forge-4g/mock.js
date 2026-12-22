// макеты части 4г: черты эпических вещей. Настоящие экраны игры + вставленные блоки (кода черт в игре ещё нет)
const {chromium}=require('playwright');const fs=require('fs');const OUT=process.env.OUT||__dirname+'/out';fs.mkdirSync(OUT,{recursive:true});
const CSS=`.ktr{margin:4px 0 10px;font-size:13.5px;line-height:1.4;color:#efe6d2}
.kacc>.kb p.ktx{color:#efe6d2;background:#141012;border-left:3px solid #c77dff;padding:7px 10px;margin:4px 0 8px}
.kbg{margin:12px 0 0;font:800 12.5px var(--fb);letter-spacing:.06em;text-transform:uppercase;color:#a99f8c}
.kbl p.un b{color:var(--dim);font-weight:500}.kbl p .tx{grid-column:1/-1;font-size:13.5px;line-height:1.4;color:#efe6d2}
.kbl small.dim{color:var(--dim)}
.kbg{display:flex;align-items:center;gap:8px}.kbg canvas{width:30px;height:30px;image-rendering:pixelated;background:#0c0b0e;border:1px solid #3a3340}
.kopt button:disabled{opacity:1;border-style:dashed;color:var(--dim);background:none}.kopt button small{font-size:12px;color:var(--dim)}
.kpl{margin:4px 0 10px;padding-top:10px;border-top:1px solid #2c2630}.kpl>p{display:flex;justify-content:space-between;margin:0 0 6px!important;color:var(--ink)!important;font-size:14px}.kpl>p b{font-weight:700}
.kpl>div{display:flex;gap:4px}.kpl>div i{flex:1;height:10px;border-radius:3px;background:#2c2630}.kpl>div i.t{background:#c77dff}.kpl>small{display:block;margin-top:6px;font-size:13px;color:var(--dim)}
.kacc>.kb p.note{color:#e8c46a}`;
const SETUP=`const zz=ms=>new Promise(r=>setTimeout(r,ms));newRun();document.getElementById('title').hidden=true;const A=__ash,C=A.sm4c,S=A.S(),h=S.hero,o=S.home;
 let seed=11;Math.random=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
 const mk=(ty,r,p,f,k,u)=>{let it=A.makeItem(ty,Math.min(6,p),r,0,p);delete it.nw;it.org={s:'raid',f,d:'crypt',t:Date.now(),n:3};if(k&&C.prop(it)!==k)it=C.out(it,k);if(u){it.up=u;A.applyUp(it)}return it};
 const st=document.createElement('style');st.textContent=${JSON.stringify(CSS)};document.head.appendChild(st);
 const worn=mk('w',2,4,9,'atk',4),ep=mk('w',2,6,13,'hp'),rare=mk('w',1,6,13,'atk');h.weapon=worn;o.stash=[ep,rare];o.gold=1240;o.mat={scale:60,moon:20,soul:6,heart:0,ore:0};o.bd={crypt:13};
 C.book().sf.atk=2;C.book().sf.hp=2;
 const copyCv=(a,b)=>{const x=[...a.querySelectorAll('canvas')],y=[...b.querySelectorAll('canvas')];y.forEach((c,i)=>{try{c.getContext('2d').drawImage(x[i],0,0)}catch(e){}})};
 const clone=n=>{const c=n.cloneNode(true);copyCv(n,c);return c};
 const T={put:['Путник','Вне боя ты ходишь быстрее, а факел гаснет медленнее.'],otv:['Ответный клинок','Отбил удар — Отбив снова готов через 3 с, а не через 10.'],per:['Первый удар','Первый удар по каждому врагу — всегда крит. Один раз на врага.']};
 // блок «Черта» в «Улучшить»: берём строку цены у перековки, меняем числа
 const places=(n,take,was)=>'<div class="kpl"><p><span>Места в основе</span><b>займёт '+take+' из '+n+'</b></p><div>'+Array.from({length:n},(_,i)=>'<i class="'+(i<(was||0)+take?'t':'')+'"></i>').join('')+'</div><small>После установки останется '+(n-take-(was||0))+' '+((n-take-(was||0))===3?'свободных места':'свободных мест')+'.</small></div>';
 async function trait(sel,sub,body,btn,cost){A.sm4a.enter();A.sm4b.sel(sel.id);await zz(80);
  if(!document.querySelector('.kacc.open [data-facc="ref"]'))document.querySelector('[data-facc="ref"]').click();await zz(60);
  const ref=document.querySelector('.kacc.open'),row=clone(ref.querySelector('.frow'));
  ref.classList.remove('open');ref.querySelector('.kb').remove();
  const k=document.createElement('div');k.className='kacc open';k.innerHTML='<button class="kh"><span><b>Черта</b>'+(sub?'<small>'+sub+'</small>':'')+'</span><i class="chv"></i></button><div class="kb">'+body+'</div>';
  if(btn){const mics=row.querySelectorAll('.mic');mics[0].lastChild.textContent=cost[0];mics[1].lastChild.textContent=cost[1];const b=row.querySelector('button');b.textContent=btn;k.querySelector('.kb').appendChild(row)}
  ref.after(k);return k}`;
const SH=[
 ['1-kartochka','1. Карточка находки: эпический меч с врождённой чертой',402,`
  itemCard('s:0');await zz(120);const kp=document.querySelector('#isheet .kprop');
  kp.insertAdjacentHTML('afterend','<p class="kprop">Черта «'+T.otv[0]+'» · <em>освоишь при разборе</em></p><p class="ktr">'+T.otv[1]+'</p>');`],
 ['2-ustanovit','2. Блок «Черта»: у редкого меча черты нет. Одна черта освоена, вторая встречена, но не освоена — выбрать её нельзя',402,`
  const k=await trait(rare,'нет','<p>У этой вещи нет черты. Выбери:</p><div class="kopt"><button class="on"><b>'+T.otv[0]+'</b></button><button disabled><b>'+T.per[0]+'</b><small>не освоено</small></button></div><p class="ktx">'+T.otv[1]+'</p>'+places(6,3),'Установить',[3,150]);
  const sp=document.createElement('div');sp.style.height='96px';k.after(sp);sp.scrollIntoView({block:'end'});`],
 ['3-zamenit','3. Замена врождённой черты, которую ты ещё не освоил',402,`
  const k=await trait(ep,'«'+T.per[0]+'» · врождённая','<p>Сейчас черта «'+T.per[0]+'». Она врождённая и мест не занимает. Выбери новую:</p><div class="kopt"><button class="on"><b>'+T.otv[0]+'</b></button></div><p class="ktx">'+T.otv[1]+'</p>'+places(9,3)+'<p class="warn">Черта «'+T.per[0]+'» пропадёт навсегда. Ты её ещё не освоил.</p>','Заменить',[3,150]);
  const sp=document.createElement('div');sp.style.height='96px';k.after(sp);sp.scrollIntoView({block:'end'});`],
 ['4-net-osvoennyh','4. Освоенных черт для меча ещё нет',402,`
  const k=await trait(rare,'нет','<p><b>Нет освоенных черт для меча</b></p><p>Черту осваивают разбором эпической вещи с этой чертой.</p><div class="frow"><span></span><button data-smt="b">Книга</button></div>',null);
  k.scrollIntoView({block:'center'});`],
 ['5-kniga','5. Книга кузнеца: раздел «Черты». У встреченной черты описание видно сразу',402,`
  A.sm4a.enter();await zz(60);document.querySelector('[data-smt="b"]').click();await zz(60);
  const ck=document.querySelector('.kbl .ok em').innerHTML;const bk=document.querySelector('.kbk');
  const row=(n,s,t,d)=>s===2?'<p class="ok"><b>'+n+'</b><em>'+ck+'</em><span class="tx">'+d+'</span></p>':'<p><b>'+n+'</b><em>Не освоено</em><span class="tx">'+d+'</span><small>'+t+'</small></p>';
  const G=[['Меч','w',0,2,[['Ответный клинок',2,'',T.otv[1]],['Первый удар',1,'Разбери меч с этой чертой',T.per[1]]]],['Топор','w',1,2,[['Мясник',2,'','Удар по кровоточащему врагу задевает врагов рядом с ним.']]],['Булава','w',2,2,[]],['Кинжал','w',5,2,[['Кровопускание',1,'Разбери кинжал с этой чертой','Каждый удар «врасплох» пускает кровь.']]],['Лук','w',3,2,[]],['Посох','w',4,2,[]],['Щит','s',0,2,[['Ответ',2,'','После удачного блока щитом следующий удар — крит. Не чаще раза в 4 с.']]],['Доспех, шлем, обувь','a',0,3,[['Путник',1,'Разбери доспех, шлем или обувь с этой чертой',T.put[1]]]]];
  const a=document.createElement('div');a.className='kacc';a.innerHTML='<button class="kh"><span><b>Свойства</b><small>Освоено 2 из 5</small></span><i class="chv"></i></button>';
  const b=document.createElement('div');b.className='kacc open';b.innerHTML='<button class="kh"><span><b>Черты</b><small>Освоено 3 из 17</small></span><i class="chv"></i></button><div class="kb">'+G.map(([g,ty,v,n,L],gi)=>'<h5 class="kbg"><canvas width="88" height="88" data-g="'+gi+'"></canvas>'+g+'</h5><div class="kbl">'+L.map(x=>row(...x)).join('')+(n-L.length?'<p class="un"><b>Не встречал: '+(n-L.length)+'</b></p>':'')+'</div>').join('')+'<p style="margin-top:12px">Освоенную черту кузнец ставит на вещь того же вида. На вещи — одна черта.</p></div>';
  bk.replaceWith(a,b);b.querySelectorAll('canvas[data-g]').forEach(cv=>{const g=G[+cv.dataset.g];itemIcon(cv,A.makeItem(g[1],3,0,g[2],3))});`],
 ['6-razbor','6. Разбор: видно, что освоишь, до нажатия',402,`
  delete C.book().sf.hp;A.sm4a.enter();await zz(60);document.querySelector('[data-smt="s"]').click();await zz(60);document.querySelector('[data-salt="'+ep.id+'"]').click();await zz(80);
  const f=document.querySelector('.flearn b');f.textContent='черта «'+T.otv[0]+'» · '+f.textContent;`],
 ['7-zamenit-320','7. Экран 3 на узком телефоне (320)',320,`
  const k=await trait(ep,'«'+T.per[0]+'» · врождённая','<p>Сейчас черта «'+T.per[0]+'». Она врождённая и мест не занимает. Выбери новую:</p><div class="kopt"><button class="on"><b>'+T.otv[0]+'</b></button></div><p class="ktx">'+T.otv[1]+'</p>'+places(9,3)+'<p class="warn">Черта «'+T.per[0]+'» пропадёт навсегда. Ты её ещё не освоил.</p>','Заменить',[3,150]);
  const sp=document.createElement('div');sp.style.height='96px';k.after(sp);sp.scrollIntoView({block:'end'});`],
 ['8-povtor','8. Такая же черта уже есть на надетой вещи: предупреждение до оплаты',402,`
  const helm=mk('h',1,6,13,'hp');h.armor=mk('a',2,5,11,'hp');o.stash=[helm];
  const k=await trait(helm,'нет','<p>У этой вещи нет черты. Выбери:</p><div class="kopt"><button class="on"><b>'+T.put[0]+'</b></button></div><p class="ktx">'+T.put[1]+'</p>'+places(6,3)+'<p class="note">Черта «'+T.put[0]+'» уже есть на надетом доспехе. Одинаковые черты не складываются.</p>','Установить',[3,150]);
  const sp=document.createElement('div');sp.style.height='96px';k.after(sp);sp.scrollIntoView({block:'end'});`],
];
(async()=>{const b=await chromium.launch();const only=process.argv[2];
 for(const[name,cap,W,code]of SH){if(only&&!name.startsWith(only))continue;
  const p=await(await b.newContext({viewport:{width:W,height:name[0]==='5'?1330:/^[2378]/.test(name)?940:840},deviceScaleFactor:2})).newPage();p.on('pageerror',e=>console.log('ERR',name,e.message));
  await p.goto('file:///home/user/ash-depths/index.html#test');await p.waitForTimeout(500);
  await p.evaluate(new Function('return (async()=>{'+SETUP+code+'})()'));await p.waitForTimeout(250);
  const raw=OUT+'/raw-'+name+'.png';await p.screenshot({path:raw});
  const q=await(await b.newContext({viewport:{width:W,height:200},deviceScaleFactor:2})).newPage();
  await q.setContent('<body style="margin:0;background:#0c0b0e"><div style="font:700 15px/1.35 system-ui,sans-serif;color:#f0cf7a;background:#1d1712;padding:10px 12px;border-bottom:2px solid #6b5326">'+cap+'<br><span style="font-weight:400;font-size:12px;color:#a99f8c">макет 4г · числа пробные</span></div><img src="data:image/png;base64,'+fs.readFileSync(raw).toString('base64')+'" style="display:block;width:'+W+'px"></body>');
  await q.waitForTimeout(200);await q.screenshot({path:OUT+'/'+name+'.png',fullPage:true});fs.unlinkSync(raw);console.log('ok',name)}
 await b.close()})();
