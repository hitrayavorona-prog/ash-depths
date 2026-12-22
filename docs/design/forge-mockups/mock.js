const {chromium}=require('playwright');
const OUT=__dirname,W=+process.env.W||402,H0=714;
const TH={
'Книга':'ตำรา','Ковать':'ตีเหล็ก','Усиление':'ยกระดับ','Усилить':'ยกระดับ','Кузнец:':'ช่างตีเหล็ก:','Улучшить':'ปรับปรุง',
'— Чиню надломленное, точу острое. Ковать свои вещи научу, когда одолеешь первого Стража.':'— ของร้าวข้าซ่อมให้ ของทื่อข้าเสริมพลังให้ ส่วนการตีของขึ้นเอง ข้าจะสอนเมื่อเจ้าโค่นผู้พิทักษ์ตนแรกได้',
'Вещь надломлена: характеристики снижены на 30% до починки.':'ของร้าว: ค่าพลังลดลง 30% จนกว่าจะซ่อม',
'заточка +0 из 3 · надломлена':'เสริมพลัง +0 จาก 3 · ร้าว','Заточка +0 → +1':'เสริมพลัง +0 → +1',
'9-й рубеж · заточка +4 из 5':'แนว 9 · เสริมพลัง +4 จาก 5','Заточка +4 → +5':'เสริมพลัง +4 → +5',
'Для +5 нужна руда. Её добывают у Стражей с 25-го рубежа.':'เสริมพลัง +5 ต้องใช้แร่ แร่ได้จากผู้พิทักษ์ตั้งแต่แนว 25 ลงไป',
'Рубеж':'แนว','Заточка':'เสริมพลัง','+4, сохранится':'+4 คงเดิม','Особые свойства':'คุณสมบัติพิเศษ','сохранятся':'คงเดิม','Имя и летопись':'ชื่อและประวัติ',
'Расходуется:':'จะใช้ไป:',' · 13-й рубеж':' · แนว 13',' · 6-й рубеж':' · แนว 6','Эта вещь исчезнет.':'ของชิ้นนี้จะหายไป',
'Сейчас:':'ตอนนี้:','Выбери освоенное свойство:':'เลือกคุณสมบัติที่เชี่ยวชาญแล้ว:','не освоено':'ยังไม่เชี่ยวชาญ',
'Освоишь':'จะเชี่ยวชาญ','свойство':'คุณสมบัติ','черту':'ลักษณะเด่น',
'Среди отмеченных — надломленная вещь: материалов из неё вдвое меньше.':'ในของที่เลือกมีของร้าว: ได้วัตถุดิบจากมันเพียงครึ่งเดียว',
'— Выбери основу и добавь к ней одно свойство. Что получится — видно сразу.':'— เลือกของตั้งต้น แล้วใส่คุณสมบัติให้มันหนึ่งอย่าง จะได้อะไรออกมา ดูได้ทันที',
'Что получится':'สิ่งที่จะได้','Основа':'ของตั้งต้น','Закалка':'การชุบ','Вставка':'ของฝัง','Сменить':'เปลี่ยน','Выбрать':'เลือก','Не выбрана':'ยังไม่เลือก',
'Нет материалов. Пепельный воск — Крипта, с 10-го рубежа.':'ไม่มีวัตถุดิบ ขี้ผึ้งเถ้าถ่าน — สุสานใต้ดิน ตั้งแต่แนว 10',
'Места в основе':'ที่ในของตั้งต้น','Занято':'ใช้แล้ว','Свободно':'ว่าง','2 места':'2 ที่','3 места':'3 ที่','4 места':'4 ที่',
'Кость часового':'กระดูกยามเฝ้า','Видишь врагов в темноте на клетку дальше.':'มองเห็นศัตรูในความมืดไกลขึ้น 1 ช่อง',
'Когда срабатывает:':'ทำงานเมื่อ:','всегда вне боя':'ตลอดเวลานอกการต่อสู้','первые 3 с боя':'3 วิแรกของการต่อสู้',
'Донный ил':'โคลนก้นถ้ำ','Нет материала. Пещеры, с 10-го рубежа.':'ไม่มีวัตถุดิบ ถ้ำ ตั้งแต่แนว 10','Замедляет врага на 2 с.':'ทำให้ศัตรูช้าลง 2 วิ',
'Что такое места в основе?':'ที่ในของตั้งต้นคืออะไร?',
'У каждой основы есть места: у обычной — 4, у редкой — 6, у эпической — 9. Закалка и вставка занимают места. Что не помещается, выбрать нельзя.':'ของตั้งต้นแต่ละชิ้นมีที่จำกัด: ธรรมดา 4 หายาก 6 มหากาพย์ 9 การชุบและของฝังต้องใช้ที่ อะไรที่ใส่ไม่พอจะเลือกไม่ได้',
'Сапоги дозорного':'รองเท้ายามเฝ้า','Каменный омут':'วังน้ำศิลา','Каменная корона':'มงกุฎศิลา',
'— Камень и ил… Не знаю, как они поведут себя вместе. Узнаем после ковки.':'— หินกับโคลน… ข้าไม่รู้ว่าอยู่ด้วยกันแล้วจะเป็นอย่างไร ตีเสร็จแล้วค่อยรู้กัน',
'— Камень и королевская сталь… Не знаю, как они поведут себя вместе. Узнаем после ковки.':'— หินกับเหล็กกล้าของราชัน… ข้าไม่รู้ว่าอยู่ด้วยกันแล้วจะเป็นอย่างไร ตีเสร็จแล้วค่อยรู้กัน',
'Каменная закалка':'การชุบศิลา','Каменная':'ชุบศิลา','Пепельная':'ชุบเถ้าถ่าน','Лунная':'ชุบจันทรา','Кровавая':'ชุบโลหิต',
'Пока стоишь на месте, урон по тебе ниже на 15%. Удары на 10% реже.':'ขณะยืนอยู่กับที่ ความเสียหายที่เจ้าได้รับลดลง 15% แต่โจมตีช้าลง 10%',
'Приём с отбросом замедляет врага на 2 с.':'ท่าที่ผลักศัตรูกระเด็นจะทำให้มันช้าลง 2 วิ',
'при приёме с отбросом':'เมื่อใช้ท่าที่ผลักกระเด็น','при блоке щитом':'เมื่อบล็อกด้วยโล่','при Отбиве':'เมื่อปัด','при крите':'เมื่อคริติคอล','при ударе «врасплох»':'เมื่อจู่โจมไม่ทันตั้งตัว',
'Сталь Короля Праха':'เหล็กกล้าของราชันแห่งธุลี','Поджигает врага на 3 с.':'จุดไฟเผาศัตรู 3 วิ','Не хватает места: нужно 4, свободно 1.':'ที่ไม่พอ: ต้องใช้ 4 ว่าง 1',
'Споры':'สปอร์','Враг растерян 2 с: промахивается через раз.':'ศัตรูสับสน 2 วิ: โจมตีพลาดครั้งเว้นครั้ง',
'На редкой основе вставка слабее: враг горит 2 с, а не 3.':'บนของตั้งต้นระดับหายาก ของฝังจะอ่อนลง: ศัตรูติดไฟ 2 วิ แทน 3 วิ',
'Отбив поджигает врага на 2 с.':'การปัดจุดไฟเผาศัตรู 2 วิ','Базальт':'หินบะซอลต์',
'Книга кузнеца':'ตำราช่างตีเหล็ก','Звание: Кузнец':'ยศ: ช่างตีเหล็ก','До звания «Мастер»: открыто сочетаний 7 из 12':'สู่ยศ «ช่างเอก»: ค้นพบการผสมแล้ว 7 จาก 12',
'Свойства':'คุณสมบัติ','Освоено 5 из 12 · для перековки':'เชี่ยวชาญแล้ว 5 จาก 12 · ใช้ตีคุณสมบัติใหม่',
'Видел — освоишь, разобрав вещь с этим свойством.':'เคยเห็นแล้ว — แยกชิ้นส่วนของที่มีคุณสมบัตินี้เพื่อเชี่ยวชาญ',
'Черты эпических вещей':'ลักษณะเด่นของของมหากาพย์','Освоено 2 · для своих вещей':'เชี่ยวชาญแล้ว 2 · ใช้กับของที่ตีเอง',
'Ответный клинок':'ดาบสวนกลับ','Отбил удар — Отбив снова готов через 3 с, а не через 10.':'ปัดการโจมตีได้ — ท่าปัดพร้อมใช้อีกครั้งใน 3 วิ แทน 10 วิ',
'Твёрдая рука':'มือมั่น','Стоишь на месте — каждый следующий выстрел на 10% быстрее, до 30%.':'ยืนอยู่กับที่ — ยิงครั้งถัดไปเร็วขึ้นทีละ 10% สูงสุด 30%',
'Мясник':'คนชำแหละ','видел':'เคยเห็น','освоена':'เชี่ยวชาญแล้ว','Ещё не встречал':'ยังไม่เคยพบ',
'Удар по кровоточащему врагу задевает врагов рядом с ним.':'โจมตีศัตรูที่เลือดไหล จะโดนศัตรูที่อยู่ข้างมันด้วย',
'Сочетания':'การผสม','Эффекты не мешают друг другу.':'ผลทั้งสองไม่ขัดกัน','Огонь от вставки горит на 1 с дольше.':'ไฟจากของฝังลุกนานขึ้น 1 วิ','Ещё не ковал.':'ยังไม่เคยตี',
'Огненная жила':'สายแร่เพลิง','Мои вещи':'ของที่ข้าตี','Повторить':'ตีซ้ำ',
'волка':'แห่งหมาป่า','медведя':'แห่งหมี','стража':'แห่งยามเฝ้า','бастиона':'แห่งป้อมปราการ','ветра':'แห่งสายลม','лиса':'แห่งจิ้งจอก','палача':'แห่งเพชฌฆาต','вепря':'แห่งหมูป่า','черепахи':'แห่งเต่า',
'«Тень королей»':'«เงาแห่งราชันย์»'};
const PIX={ // значки новых материалов 10×10
wax:['....o.....','...oYo....','....o.....','...www....','..wwwww...','..wWwww...','..wWwww...','..wwwww...','.gwwwwwg..','.ggggggg..',{o:'#ff8a3a',Y:'#ffe08a',w:'#cfc6b4',W:'#f2ecdc',g:'#5a5560'}],
tear:['....b.....','....b.....','...bBb....','...bBb....','..bBBBb...','..bBWBb...','.bBBWBBb..','.bBBBBBb..','..bBBBb...','...bbb....',{b:'#2f5fa8',B:'#6aa8ff',W:'#dff0ff'}],
basalt:['..........','..kk..kk..','.kKKkkKKk.','.kKKkkKKk.','.kKKkkKKk.','.kKKkKKKk.','.kKKkKKKk.','.kKrkKKKk.','.kkkkkkkk.','..........',{k:'#2a2630',K:'#5a5466',r:'#ff7a3a'}],
bone:['.ww.......','wWWw......','.wWWw.....','..wWw.....','...wWw....','....wWw...','.....wWw..','.....wWWw.','......wWWw','.......ww.',{w:'#9a917e',W:'#efe6d0'}],
silt:['..........','..........','...ssss...','..sSSSSs..','.sSSbSSSs.','.sSSSSbSs.','sSSSSSSSSs','sSSbSSSSSs','.ssssssss.','..........',{s:'#4a3a2a',S:'#7a6248',b:'#6aa8c8'}],
spore:['..g....g..','.gGg..gGg.','..g....g..','.....g....','....gGg...','..g..g....','.gGg...g..','..g...gGg.','.......g..','..........',{g:'#3f7a3a',G:'#a8e07a'}],
king:['..y.y.y...','..yyyyy...','..........','..mmmmmm..','.mMMMMMMm.','mMMWMMMMMm','mMMMMMMMMm','mmmmmmmmmm','.mmmmmmmm.','..........',{y:'#e3b14c',m:'#6a4a3a',M:'#c9825a',W:'#ffd8b0'}]};
const BODY=({scn,lang,TH,PIX,W})=>{
 newRun();const A=__ash,S=A.S(),h=S.hero,o=S.home,th=lang==='th',MISS=[];
 const t0=s=>{if(!th)return s;if(TH[s]!==undefined)return TH[s];const x=Lx(s);if(x===s&&/[а-яё]/i.test(s))MISS.push(s);return x},t=s=>t0(s).replace(/(\d) (с|วิ)(?![а-яёก-๙])/g,'$1\u00a0$2');
 const mk=(type,tr,r,v,p,f,fix)=>{let it,n=0;do{it=A.makeItem(type,tr,r,v,p)}while(fix&&!fix(it)&&++n<400);it.org={s:'raid',f,d:'crypt',t:Date.now(),n:5};delete it.nw;return it};
 document.getElementById('title').hidden=true;o.mf=1;['weapon','shield','helmet','armor','boots'].forEach(k=>h[k]=null);o.stash.length=0;
 const pix=k=>{const g=PIX[k],pal=g[10],c=document.createElement('canvas');c.width=c.height=10;const x=c.getContext('2d');for(let y=0;y<10;y++)for(let i=0;i<10;i++){const ch=g[y][i];if(pal[ch]){x.fillStyle=pal[ch];x.fillRect(i,y,1,1)}}return`<img class="pmi" src="${c.toDataURL()}">`};
 let items=[];const ic=(it,cls='')=>{items.push(it);return`<canvas class="ic ${cls}" width="128" height="128" data-mi="${items.length-1}" style="border-color:${['#d8d0c4','#6aa8ff','#c77dff','#ffb347'][it.r||0]}"></canvas>`};
 // состояние
 let sel;
 if(scn[0]==='N'){h.lvl=4;o.gold=85;o.mat={scale:4,moon:0,soul:0,heart:0,ore:0};const w=mk('w',0,0,0,0,2);w.crk=1;h.weapon=w;h.armor=mk('a',0,0,1,0,1);h.boots=mk('b',1,0,1,2,6,it=>it.mt==='l');sel='h:weapon'}
 else{h.lvl=18;o.gold=2460;o.mat={scale:64,moon:23,soul:7,heart:1,ore:0};const w=mk('w',4,2,0,4,9);w.nr=w.name='«Тень королей»';delete w.ep;if(th)w.name=TH[w.nr];w.up=4;A.applyUp(w);h.weapon=w;
  h.armor=mk('a',5,2,0,6,12);h.helmet=mk('h',5,1,0,6,13);h.boots=mk('b',4,1,1,5,11);h.shield=mk('s',5,1,0,6,12);
  o.stash.push(mk('w',6,1,0,6,13,it=>it.sf===6),mk('w',6,0,0,6,13),mk('w',5,2,1,6,12),mk('a',5,1,0,5,11,it=>it.sf===2),mk('h',4,0,0,5,10),mk('b',4,1,0,5,10),mk('s',4,0,1,5,9),mk('w',5,1,3,6,12),mk('a',4,0,2,5,10),mk('h',5,2,0,6,13),mk('b',3,0,1,4,8),mk('w',4,0,2,5,10));
  o.stash[3].crk=1;o.stash[9].lk=1;sel='h:weapon'}
 goSmith(sel);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);
 const HB=document.getElementById('homeBody'),coin=(HB.querySelector('.fcost svg')||{}).outerHTML||'',mimg={};
 HB.querySelectorAll('.fmats>span').forEach((sp,i)=>{mimg[['scale','moon','soul','heart','ore'][i]]=`<img class="pmi" src="${sp.querySelector('canvas').toDataURL()}">`});
 const tabsv=[...HB.querySelectorAll('.ftabs svg')].map(s=>s.outerHTML);
 const sv=d=>`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
 const anvil=sv('<path d="M3 8h12a5 5 0 0 0 5-3v3a4 4 0 0 1-4 4h-1v3l3 4H6l3-4v-3a6 6 0 0 1-6-4z"/>'),book=sv('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/>'),lock=sv('<rect x="6" y="11" width="12" height="9"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>');
 const M=(k,n,no)=>`<span class="${no?'no':''}"><span class="mic">${mimg[k]||pix(k)}${n}</span></span>`,G=(n,no)=>`<span class="${no?'no':''}"><span class="mic">${coin}${n}</span></span>`;
 const head=HB.querySelector('.back');const bk=document.createElement('button');bk.className='kbook';bk.innerHTML=book+`<span>${t('Книга')}</span>`;head.insertBefore(bk,head.querySelector('.bcoin'));
 const fm=`<div class="fmats">${['scale','moon','soul','heart','ore'].map((k,i)=>`<span><span class="mic">${mimg[k]}<b style="color:${['#b8b2a8','#7fb4ff','#c77dff','#ffa23d','#5fd0b0'][i]}">${o.mat[k]||0}</b></span></span>`).join('')}</div>`;
 const nav=(on,lk)=>`<nav class="bnav ftabs k3">${[['u','Улучшить',tabsv[0]],['s','Разобрать',tabsv[1]],['k','Ковать',anvil]].map(([k,n,i])=>`<button class="${on===k?'on':''}${k==='k'&&lk?' klk':''}">${i}<span>${t(n)}${k==='k'&&lk?' '+lock:''}</span></button>`).join('')}</nav>`;
 const say=x=>`<div class="ksay"><span><b>${t('Кузнец:')}</b> ${t(x)}</span></div>`;
 const fact=(ttl,body,cost,btn)=>`<div class="fact"><h4>${ttl}</h4>${body}${cost||btn?`<div class="frow"><div class="fcost">${cost||''}</div>${btn||''}</div>`:''}</div>`;
 const rn=r=>t(['обычное','редкое','эпическое','уникальное'][r]),rc=r=>['#d8d0c4','#6aa8ff','#c77dff','#ffb347'][r];
 const strip=L=>`<div class="fstrip">${L.map((x,i)=>`<button class="fst${i?'':' on'}">${ic(x,x.crk?'crk':'')}${x.worn?`<em>${t('надето')}</em>`:''}<small>${x.org&&x.org.f?(th?'แนว '+x.org.f:'Р. '+x.org.f):'&nbsp;'}</small></button>`).join('')}</div>`;
 const worn=['weapon','armor','helmet','boots','shield'].map(k=>h[k]).filter(Boolean);worn.forEach(x=>x.worn=1);
 let html='',foot='',tab='u',lk=false;
 if(scn==='N1'){lk=true;const w=h.weapon;
  html=say('— Чиню надломленное, точу острое. Ковать свои вещи научу, когда одолеешь первого Стража.')+fm+strip(worn)
   +`<div class="fsel">${ic(w,'crk')}<div><b style="color:${rc(0)}">${w.name}</b><small>${t('надето · ')}${t('заточка +0 из 3 · надломлена')}</small><div class="pips"><i></i><i></i><i></i></div></div></div>`
   +fact(t('Починка'),`<p>${t('Вещь надломлена: характеристики снижены на 30% до починки.')}</p>`,M('scale',1)+G(15),`<button class="main">${t('Починить')}</button>`)
   +fact(t('Заточка +0 → +1'),`<p>${t('Урон')} <b>2 → 3</b></p>`,M('scale',3)+G(20),`<button>${t('Заточить')}</button>`)}
 if(scn==='E1'){const w=h.weapon,src=o.stash[1];
  html=fm+strip([...worn,...o.stash.slice(0,3)])
   +`<div class="fsel">${ic(w)}<div><b style="color:${rc(2)}">${w.name}</b><small>${t('надето · ')}${t('9-й рубеж · заточка +4 из 5')}</small><div class="pips"><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i></i></div></div></div>`
   +fact(t('Усиление'),`<div class="kres"><p><span>${t('Рубеж')}</span><b>9 → 13</b></p><p><span>${t('Урон')}</span><b>34 → 55</b></p><p><span>${t('Заточка')}</span><b class="ok">${t('+4, сохранится')}</b></p><p><span>${t('Особые свойства')}</span><b class="ok">${t('сохранятся')}</b></p><p><span>${t('Имя и летопись')}</span><b class="ok">${t('сохранятся')}</b></p></div>`
     +`<div class="kuse">${ic(src)}<span><small>${t('Расходуется:')}</small><b>${src.name}${t(' · 13-й рубеж')}</b><small>${t('Эта вещь исчезнет.')}</small></span></div>`,M('soul',1)+G(180),`<button class="main">${t('Усилить')}</button>`)
   +fact(t('Заточка +4 → +5'),`<p>${t('Урон')} <b>34 → 37</b></p><p class="frisk">${t('Для +5 нужна руда. Её добывают у Стражей с 25-го рубежа.')}</p>`,M('soul',3)+M('ore',3,1)+G(300),`<button disabled>${t('Заточить')}</button>`)
   +fact(t('Перековать свойство'),`<p>${t('Сейчас:')} <b>«${t('вепря')}» · ${t('Здоровье')} +32</b>. ${t('Выбери освоенное свойство:')}</p><div class="kcond"><span class="on">«${t('волка')}» · ${t('Урон')} +9</span><span>«${t('стража')}» · ${t('Броня')} +11</span><span>«${t('медведя')}» · ${t('Здоровье')} +34</span><span class="un">«${t('черепахи')}» — ${t('не освоено')}</span></div>`,M('soul',1)+G(50),`<button>${t('Перековать')}</button>`)}
 if(scn==='N2'||scn==='E3'||scn==='E4'){tab='k';const nov=scn==='N2',pl=scn!=='E4';
  const base=nov?h.boots:o.stash[0],cap=nov?4:6;
  const cells=(a,b)=>`<div class="kcells">${Array.from({length:cap},(_,i)=>`<i class="${i<a?'a':i<a+b?'b':''}"></i>`).join('')}</div>`;
  const cost=n=>pl?`<span class="kc">${t(n+' места')}</span>`:'';
  const opt=(cls,ico,nm,cnt,c,txt,extra)=>`<div class="kopt ${cls}"><div class="h">${ico}<span>${t(nm)} <em>×${cnt}</em></span>${c}</div><p>${txt}</p>${extra||''}</div>`;
  const cond=(a,b,on)=>`<div class="kcond"><small>${t('Когда срабатывает:')}</small><span class="${on===0?'on':''}">${t(a)}</span><span class="${on===1?'on':''}">${t(b)}</span></div>`;
  const step=(n,nm,val,sub,done,body,btn)=>`<div class="kstep${done?' done':''}"><div class="kh"><span class="n">${done?'✓':n}</span><span><b>${t(nm)}${val?': '+val:''}</b>${sub?`<small>${sub}</small>`:''}</span>${btn?`<button class="chg">${t(btn)}</button>`:''}</div>${body?`<div class="kopts">${body}</div>`:''}</div>`;
  if(nov){
   html=say('— Выбери основу и добавь к ней одно свойство. Что получится — видно сразу.')
    +`<div class="kprev">${ic(base)}<div><small class="kl">${t('Что получится')}</small><b class="nm" style="color:${rc(0)}">${t('Сапоги дозорного')}</b><small>${base.name} · ${rn(0)}${t(' · 6-й рубеж')}</small><p><i style="color:#efe6d0">${t('Кость часового')}:</i> ${t('Видишь врагов в темноте на клетку дальше.')}</p></div></div>`
    +`<div class="kpl"><h6><span>${t('Места в основе')}: ${cap}</span></h6>${cells(0,2)}<p><span>${t('Занято')}: 2</span><b>${t('Свободно')}: 2</b></p></div>`
    +step(1,'Основа',base.name,'',1,'','Сменить')
    +step(2,'Закалка',t('Не выбрана'),t('Нет материалов. Пепельный воск — Крипта, с 10-го рубежа.'),0,'','')
    +step(3,'Вставка',t('Кость часового'),'',1,
      opt('on',pix('bone'),'Кость часового',1,cost(2),t('Видишь врагов в темноте на клетку дальше.'),cond('всегда вне боя','первые 3 с боя',0))
      +opt('off',pix('silt'),'Донный ил',0,cost(2),t('Замедляет врага на 2 с.')+` <span class="warn">${t('Нет материала. Пещеры, с 10-го рубежа.')}</span>`),'')
    +`<details class="kdet"><summary>${t('Что такое места в основе?')}</summary></details>`;
   foot=`<div class="fsb"><div class="fcost">${M('bone',1)+M('scale',4)+G(60)}</div><button class="main salgo">${t('Ковать')}</button></div>`}
  else{const two=scn==='E4';
   html=say(two?'— Камень и королевская сталь… Не знаю, как они поведут себя вместе. Узнаем после ковки.':'— Камень и ил… Не знаю, как они поведут себя вместе. Узнаем после ковки.')
    +`<div class="kprev">${ic(base)}<div><small class="kl">${t('Что получится')}</small><b class="nm" style="color:${rc(1)}">${t(two?'Каменная корона':'Каменный омут')}</b><small>${base.name} · ${rn(1)}${t(' · 13-й рубеж')}</small><p><i style="color:#c9a25a">${t('Каменная закалка')}:</i> ${t('Пока стоишь на месте, урон по тебе ниже на 15%. Удары на 10% реже.')}</p><p>${two?`<i style="color:#e0a070">${t('Сталь Короля Праха')}:</i> ${t('Отбив поджигает врага на 2 с.')}`:`<i style="color:#8fb0e8">${t('Донный ил')}:</i> ${t('Приём с отбросом замедляет врага на 2 с.')}`}</p></div></div>`
    +(pl?`<div class="kpl"><h6><span>${t('Места в основе')}: ${cap}</span></h6>${cells(3,2)}<p><span>${t('Занято')}: 5</span><b>${t('Свободно')}: 1</b></p></div>`:'')
    +step(1,'Основа',base.name,'',1,'','Сменить')
    +step(2,'Закалка',`${t('Каменная')}${pl?' · '+t('3 места'):''}`,'',1,'','Сменить')
    +step(3,'Вставка',t(two?'Сталь Короля Праха':'Донный ил'),'',1,
      (two?opt('on',pix('king'),'Сталь Короля Праха',1,'',t('Поджигает врага на 3 с.')+` <span class="warn">${t('На редкой основе вставка слабее: враг горит 2 с, а не 3.')}</span>`,cond('при Отбиве','при блоке щитом',0))
          +opt('',pix('silt'),'Донный ил',6,'',t('Замедляет врага на 2 с.'))
       :opt('on',pix('silt'),'Донный ил',6,cost(2),t('Замедляет врага на 2 с.'),cond('при приёме с отбросом','при блоке щитом',0))
          +opt('off',pix('king'),'Сталь Короля Праха',1,cost(4),t('Поджигает врага на 3 с.')+` <span class="warn">${t('Не хватает места: нужно 4, свободно 1.')}</span>`))
      +opt('',pix('spore'),'Споры',3,cost(2),t('Враг растерян 2 с: промахивается через раз.')),'')
    +(pl?`<details class="kdet"><summary>${t('Что такое места в основе?')}</summary></details>`:'');
   foot=`<div class="fsb"><div class="fcost">${M('basalt',2)+(two?M('king',1):M('silt',1))+M('moon',2)+G(240)}</div><button class="main salgo">${t('Ковать')}</button></div>`}}
 if(scn==='E5'){const ch=(c,x)=>`<span class="kch ${c}">${x}</span>`,row=(c,nm,st,tx)=>`<div class="kopt ${c}"><div class="h"><span>${nm}</span><span class="kc">${st}</span></div>${tx?`<p>${tx}</p>`:''}</div>`;
  head.querySelector('h2').textContent=t('Книга кузнеца');bk.remove();
  html=`<div class="fsel kbkh"><div><b>${t('Звание: Кузнец')}</b><small>${t('До звания «Мастер»: открыто сочетаний 7 из 12')}</small><div class="pips">${Array.from({length:12},(_,i)=>`<i${i<7?' class="f"':''}></i>`).join('')}</div></div></div>`
   +`<div class="fact"><h4>${t('Свойства')}</h4><p>${t('Освоено 5 из 12 · для перековки')}</p><div>${['волка','медведя','стража','бастиона','ветра'].map(x=>ch('ok','✓ «'+t(x)+'»')).join('')}${['лиса','палача'].map(x=>ch('seen','«'+t(x)+'»')).join('')}${ch('un','?')}${ch('un','?')}</div><p class="knote">${t('Видел — освоишь, разобрав вещь с этим свойством.')}</p></div>`
   +`<div class="fact"><h4>${t('Черты эпических вещей')}</h4><p>${t('Освоено 2 · для своих вещей')}</p><div class="kopts k0">${row('ok','✓ '+t('Ответный клинок'),t('освоена'),t('Отбил удар — Отбив снова готов через 3 с, а не через 10.'))}${row('ok','✓ '+t('Твёрдая рука'),t('освоена'),t('Стоишь на месте — каждый следующий выстрел на 10% быстрее, до 30%.'))}${row('',t('Мясник'),t('видел'),t('Удар по кровоточащему врагу задевает врагов рядом с ним.'))}${row('un','???',t('Ещё не встречал'),'')}</div></div>`
   +`<div class="fact"><h4>${t('Сочетания')}</h4><div class="kopts k0">${row('ok',t('Каменная')+' + '+t('Донный ил'),'✓',t('Эффекты не мешают друг другу.'))}${row('ok',t('Пепельная')+' + '+t('Сталь Короля Праха'),'✓',t('Огонь от вставки горит на 1 с дольше.'))}${row('un',t('Лунная')+' + '+t('Огненная жила'),'?',t('Ещё не ковал.'))}</div></div>`
   +`<div class="fact"><h4>${t('Мои вещи')}</h4><div class="frow"><div class="fcost"><span>${t('Сапоги дозорного')}</span></div><button>${t('Повторить')}</button></div></div>`}
 if(scn==='E2'){ // настоящий экран «Разобрать» + новые строки
  HB.querySelector('[data-smt="s"]').click();const HB2=document.getElementById('homeBody');
  [1,2,4].forEach(i=>{const e=document.querySelectorAll('#homeBody .ftl')[i];if(e&&!e.classList.contains('lk'))e.click()});
  const H3=document.getElementById('homeBody'),bar=H3.querySelector('.fsb'),hd=H3.querySelector('.back');
  const b2=document.createElement('button');b2.className='kbook';b2.innerHTML=book+`<span>${t('Книга')}</span>`;hd.insertBefore(b2,hd.querySelector('.bcoin'));
  const add=document.createElement('div');add.className='klearn';add.innerHTML=`<p><small>${t('Освоишь')}</small><b>${t('свойство')} «${t('стража')}» · ${t('черту')} «${t('Мясник')}»</b></p><p class="warn">${t('Среди отмеченных — надломленная вещь: материалов из неё вдвое меньше.')}</p>`;bar.insertBefore(add,bar.querySelector('.salgo'));
  H3.querySelector('.ftabs').outerHTML=nav('s',false);return{MISS}}
 // собрать
 [...HB.children].forEach(c=>{if(c!==head)c.remove()});HB.insertAdjacentHTML('beforeend',html+`<div class="fbot">${foot}${nav(scn==='E5'?'':tab,lk)}</div>`);
 HB.querySelectorAll('canvas[data-mi]').forEach(cv=>itemIcon(cv,items[+cv.dataset.mi]));
 return{MISS}};
const CSS=`.pmi{width:20px;height:20px;image-rendering:pixelated;vertical-align:-5px;margin-right:3px}.fmats .pmi{width:24px;height:24px}
.ksay{background:#1d1613;border-left:3px solid #8a6a2a;padding:8px 10px;margin:0 0 10px;font:500 14px/1.4 var(--fb);color:#e8dcc4}.ksay b{color:#e3c27a}
.kbook{margin-left:auto;margin-right:8px;min-height:40px;padding:0 10px;border:1.5px solid var(--line);background:#141012;color:#f3d27a;font:700 13.5px var(--fb);display:flex;gap:6px;align-items:center;border-radius:0}.kbook svg{width:18px;height:18px}
.back .kbook+.bcoin{margin-left:0}
.back h2{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
@media(max-width:360px){.kbook span{display:none}.kbook{padding:0 9px}}
.ftabs.k3{grid-template-columns:1fr 1fr 1fr}.ftabs .klk{opacity:.5}.ftabs .klk span svg{width:12px;height:12px;display:inline;vertical-align:-1px;opacity:1}
.kres{margin:2px 0 8px}.kres p{display:flex;justify-content:space-between;gap:8px;margin:3px 0;font:500 14px/1.35 var(--fb);color:var(--dim)}.kres p b{color:var(--ink);white-space:nowrap}.kres p b.ok{color:#9fe0a0}
.kuse{display:flex;gap:10px;align-items:center;border:1.5px dashed #8a5a4a;padding:8px;margin:0 0 8px}.kuse canvas{width:44px;height:44px;border:2px solid;flex:none;image-rendering:pixelated;background:#0c0b0e}.kuse span{display:flex;flex-direction:column;font-size:14px}.kuse small{font-size:12.5px;color:var(--dim)}.kuse b{font:700 14px var(--fb)}
.kcond{display:flex;gap:6px;margin:6px 0 8px;flex-wrap:wrap;align-items:center}.kcond small{width:100%;font-size:12.5px;color:var(--dim)}.kcond span{border:1.5px solid var(--line);padding:6px 8px;font:700 13px var(--fb);color:var(--dim);background:#141012}.kcond span.on{border-color:#e3b14c;color:#f3d27a;background:#231b10}.kcond span.un{border-style:dashed;opacity:.6}
.kprev{display:flex;gap:12px;background:#1a1519;border:1px solid #8a6a2a;padding:10px;margin-bottom:8px}.kprev canvas{width:64px;height:64px;border:2px solid;flex:none;background:#0c0b0e;image-rendering:pixelated}
.kprev .kl{font:700 11.5px/1.5 var(--fb);color:#e3c27a;text-transform:uppercase;letter-spacing:.04em}.kprev b.nm{font:800 18px var(--fh);display:block}.kprev small{display:block;color:var(--dim);font-size:13px}.kprev p{margin:5px 0 0;font-size:13.5px;line-height:1.35;color:#e8dcc4}.kprev p i{font-style:normal;font-weight:700}
.kpl{background:#18141a;border:1px solid var(--line);padding:8px 12px;margin-bottom:8px}.kpl h6{margin:0 0 6px;font:700 13.5px var(--fb);color:var(--dim)}
.kcells{display:flex;gap:4px}.kcells i{flex:1;height:14px;background:#2c2630;border:1px solid #4a4050}.kcells i.a{background:#c9a25a;border-color:#c9a25a}.kcells i.b{background:#6a8fd0;border-color:#6a8fd0}
.kpl p{display:flex;justify-content:space-between;margin:6px 0 0;font:700 14px var(--fb)}.kpl p span{color:var(--dim)}
.kstep{background:#18141a;border:1px solid var(--line);margin-bottom:8px}.kstep>.kh{display:flex;align-items:center;gap:8px;padding:9px 12px}
.kstep .n{width:24px;height:24px;display:grid;place-items:center;background:#2c2630;font:800 13px var(--fb);color:#e3c27a;flex:none}.kstep.done .n{background:#2f6a3a;color:#dfffe0}
.kstep .kh b{font:800 15.5px var(--fh)}.kstep .kh small{display:block;font-size:12.5px;color:#ffb08a;line-height:1.3}
.kstep .chg{margin-left:auto;min-height:34px;padding:0 10px;border-radius:0;background:#141012;border:1.5px solid var(--line);color:var(--dim);font:700 13px var(--fb);flex:none}
.kopts{padding:0 12px 10px;display:flex;flex-direction:column;gap:6px}.kopts.k0{padding:0}
.kopt{border:1.5px solid var(--line);background:#141012;padding:8px 10px}.kopt.on{border-color:#e3b14c;background:#231b10}.kopt.off{opacity:.6}.kopt.ok{border-color:#2f6a3a}.kopt.un{border-style:dashed;opacity:.6}
.kopt .h{display:flex;align-items:center;gap:4px;font:800 15px var(--fb)}.kopt .h em{font-style:normal;color:var(--dim);font-weight:700}.kopt .h .kc{margin-left:auto;font:700 12.5px var(--fb);color:#e3c27a;white-space:nowrap}
.kopt p{margin:4px 0 0;font-size:13.5px;line-height:1.35;color:var(--dim)}.warn{color:#ff9a7a;font-weight:700}.kopt .kcond{margin:6px 0 0}
.kdet{margin:0 0 8px;font-size:13.5px;color:var(--dim)}.kdet summary{color:#e3c27a;font-weight:700;padding:4px 0}
.kch{display:inline-block;border:1.5px solid var(--line);padding:4px 8px;margin:0 6px 6px 0;font:700 13px var(--fb);color:var(--dim)}.kch.ok{border-color:#2f6a3a;color:#9fe0a0}.kch.un{border-style:dashed;opacity:.6}
.knote{font-size:12.5px!important}.kbkh b{font:800 18px var(--fh)}.kbkh>div{flex:1}.kbkh .pips i{flex:1;width:auto}
.klearn p{margin:0 0 4px;display:flex;flex-direction:column;font-size:14px}.klearn small{font-size:11.5px;color:var(--dim)}.klearn b{font:800 14px var(--fb);color:#9fe0a0}.klearn .warn{font-size:12.5px}
.fsb .fcost{justify-content:center}.kline{position:fixed;left:0;right:0;top:${H0}px;border-top:2px dashed #ff5a4a;z-index:99;pointer-events:none}`;
(async()=>{const b=await chromium.launch();const miss=new Set();
 for(const lang of (process.env.L||'ru,th').split(','))for(const scn of (process.env.S||'N1,N2,E1,E2,E3,E4,E5').split(',')){
  const p=await b.newPage({viewport:{width:W,height:H0},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file:///home/user/ash-depths/index.html#test');await p.evaluate(l=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1,"potcoach":1,"tktip":1,"ctlpick":1}');localStorage.setItem('ashdepths_lang',l)},lang);await p.reload();await p.waitForTimeout(400);
  await p.addStyleTag({content:CSS});
  const r=await p.evaluate(BODY,{scn,lang,TH,PIX,W});r.MISS.forEach(x=>miss.add(x));await p.waitForTimeout(300);
  const sh=await p.evaluate(()=>{const h=document.getElementById('home');return Math.max(h.scrollHeight,document.getElementById('homeBody').scrollHeight+40)});
  const ov=await p.evaluate(()=>{const w=innerWidth;return [...document.querySelectorAll('#homeBody *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>w+1&&!e.closest('.fstrip')&&!e.closest('.fchips')}).length});
  if(sh>H0+4){await p.setViewportSize({width:W,height:sh});await p.evaluate(()=>{const d=document.createElement('div');d.className='kline';document.body.appendChild(d)});await p.waitForTimeout(200)}
  await p.screenshot({path:`${OUT}/${scn}_${lang}_${W}.png`});console.log(lang,scn,'h='+sh,'overflow='+ov,errs.join(' | ')||'ok');await p.close()}
 console.log('MISS',[...miss]);await b.close()})();
