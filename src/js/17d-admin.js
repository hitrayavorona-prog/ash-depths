/* ---------- админ-панель (только для тестов автора) ---------- */
// Открывается пятью быстрыми нажатиями по логотипу ORCDELVE вверху. Обычный игрок её не видит.
// При первом открытии сохраняется копия настоящей игры: «Вернуть мою игру» восстанавливает всё как было.
// Можно сохранять свои тестовые состояния и загружать их. Перед релизом панель убрать (см. docs/decisions.md).
const ADM_SNAP='ashdepths_admin_snap',ADM_SLOTS='ashdepths_admin_slots',ADM_GOD='ashdepths_admin_god';
var admNoCdOn=false; // тренировка: приёмы без перезарядки, заряды и стрелы не кончаются
var admGodOn=(()=>{try{return localStorage.getItem(ADM_GOD)==='1'}catch(e){return false}})();const admGod=()=>admGodOn;
const admSlots=()=>{try{return JSON.parse(localStorage.getItem(ADM_SLOTS)||'{}')}catch(e){return{}}};
const admHasSnap=()=>{try{return !!localStorage.getItem(ADM_SNAP)}catch(e){return false}};
// загрузить состояние игры целиком: сохранить и перезапустить страницу (так сбрасывается всё, что в памяти)
function admLoad(st){S=st;save();location.reload()}
let admTaps=[];
document.querySelector('header .plogo').addEventListener('click',()=>{const now=Date.now();admTaps=admTaps.filter(t=>now-t<2000);admTaps.push(now);if(admTaps.length>=5){admTaps=[];admOpen()}});
const admEl=document.createElement('div');admEl.id='adm';admEl.hidden=true;document.body.append(admEl);
function admOpen(){if(!S||fpOn)return;if(!admHasSnap()){try{localStorage.setItem(ADM_SNAP,JSON.stringify(S))}catch(e){}}admEl.hidden=false;admDraw()}
function admMsg(t){const e=admEl.querySelector('.amsg');if(e){e.textContent=t;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}}
const ADM_W=[['w0',Lx('Меч')],['w1',Lx('Топор')],['w2',Lx('Булава')],['w3',Lx('Лук')],['w4',Lx('Посох')],['w5',Lx('Кинжал')],['s',Lx('Щит')],['h',Lx('Шлем')],['a',Lx('Доспех')],['b',Lx('Обувь')]];
// тренировка: оружие одной кнопкой (старое уходит в рюкзак)
const ADM_GYM=[['w0',Lx('Меч')],['w0t',Lx('Двуручный меч')],['w1',Lx('Топор')],['w2',Lx('Булава')],['w3',Lx('Лук')],['w4',Lx('Посох')],['w5',Lx('Два кинжала')],['s',Lx('+ Щит')]];
function admArm(k){return srcDo('adm',()=>admArm0(k))} // вещи из пульта помечены «из пульта»
function admArm0(k){const h=H_(),t=Math.min(6,Math.max(1,Math.ceil((S.floor||1)/2))),put=x=>S.bag.items.push(x),mk=v=>v===3?makeBow(t,1,t):v===4?makeStaff(t,1,t):v===5?makeDagger(t,1,t):makeItem('w',t,1,v,t);
  if(k==='s'){if(isTH(h.weapon))wear(makeItem('w',t,1,0,t),put);wear(makeItem('s',t,1,R(0,2),t),put);return}
  const v=+k[1];wear(k==='w0t'?twoHand(mk(0)):mk(v),put);if(v===5)wear(mk(5),put,'shield');if(v===3)S.arrows=Math.max(S.arrows||0,30);if(v===4)h.chg=maxChg()}
// манекены: двое рядом, один чуть дальше, один далеко (для лука и посоха)
function admDummies(){const id=(admEl.querySelector('#aMon')||{}).value||'skel',b0=MON.find(m=>m.id===id)||MON[0],f=Math.max(1,S.floor||1);
  for(let i=0;i<W*H;i++){const o=S.obj[i];if(o&&o.k==='mon')S.obj[i]=null}S.chasers=[];S.ret=[];
  let put=0;for(const[dx,dy]of[[2,0],[2,1],[3,-1],[-4,0],[-2,1],[2,-2],[-3,-1],[0,3],[0,-3],[3,2],[-2,-2]]){if(put>=4)break;const X=S.px+dx,Y=S.py+dy,q=Y*W+X;if(X<1||Y<1||X>=W-1||Y>=H-1||S.t[q]||S.obj[q]||(X===S.ex&&Y===S.ey)||(X===S.ox&&Y===S.oy))continue;put++;const m=mkMon(b0,f);m.hp=m.max=m.max*40;m.xp=0;m.gold=0;m.dummy=1;m.coward=false;m.name=Lx('Манекен')+' · '+m.name;S.obj[q]={k:'mon',m};S.seen[q]=2}}
// открытая комната вокруг героя: без стен, предметов и ловушек
function admGymRoom(){const h=H_();h.mx={};MAST.forEach(([k])=>h.mx[k]=mxTot(30));
  for(let y=Math.max(1,S.py-4);y<=Math.min(H-2,S.py+4);y++)for(let x=Math.max(1,S.px-6);x<=Math.min(W-2,S.px+6);x++){const q=y*W+x;S.t[q]=0;if(S.obj[q]&&S.obj[q].k!=='mon')S.obj[q]=null;S.seen[q]=2}
  S.torch=100;h.hp=maxHp();if(!h.weapon)admArm('w0');admDummies();admChests();save();hud();mfBtn()}
// тренировка: два запертых сундука в углах комнаты (простой и мастерский замок) и отмычки — проверить отмычку, кубик «силой», щепки. Заново — снова «Тренировочная комната»
function admChests(){let c=0;for(const[dx,dy]of[[-4,-3],[-4,3],[4,-3],[4,3],[-3,-3],[-3,3],[-5,-3],[5,3]]){if(c>=2)break;const X=S.px+dx,Y=S.py+dy,q=Y*W+X;if(X<1||Y<1||X>=W-1||Y>=H-1||S.t[q]||S.obj[q])continue;S.obj[q]={k:'lchest',tier:c?2:0};S.seen[q]=2;c++}
  S.picks=Math.max(S.picks||0,5)}
// Страж и круг пепла (тест арены и рывка): перенос к кругу или в круг, сброс круга.
// Рубеж — из поля «рубеж», округлённый вверх до кратного 5 (там стоит Страж). Если Страж уже жив на этом рубеже — без перехода.
/* спасательная вылазка из пульта (владелец 2026-12-23): одна надетая вещь «остаётся» на рубеже f, как после гибели (оружие — взамен простое от Ордена),
   и сразу выход за ней. mar — вещь у Мародёра. «Слабый герой» — всё надетое надломлено, зелий нет. Паёк не тратится */
let admRscWeak=false;
function admRsc(d,f,mar){const h=H_(),o=S.home,c=SLOTS.filter(([k])=>h[k]&&!h[k].oW);if(!c.length)return false;const k=pick(c)[0],it=h[k];if(!it.id)it.id=newId();h[k]=null;
  (o.res||[]).splice(0).forEach(rscLose);const r={id:newId(),it,dun:d,fl:f,t:Date.now(),mar:mar?1:0,g:0};if(k==='weapon'){const w=ordWeapon(it);h.weapon=w;r.ow=w.id}o.res=[r];
  if(admRscWeak){SLOTS.forEach(([q])=>{if(h[q])h[q].crk=1});o.potions=0;o.ps=o.pm=0}o.food=Math.max(1,o.food||0)+1;$('#dlg').hidden=true;rscGo(r.id,true);return true}
function admGo(d,f){if(!inRaid()){$('#dlg').hidden=true;startRaid()}
  S.dun=d;S.chasers=[];S.ret=[];enterFloor(f,f>1);save();hud();loading(Lt`${BIOMES[d].name} · рубеж ${f}`,{k:'down'})}
// круг открыт, Страж на посту с полным здоровьем, ничего не помнит
function admArReset(){const b=arBoss();if(!b)return false;const m=b.o.m;S.arena=0;S.arOk=0;m.hp=m.max;delete m.ch;m.agg=0;m.spotted=0;m.at=0;m.wu=0;m.stunT=m.slowT=m.pinT=0;
  S.chasers=CH().filter(c=>c.n!==b.n);S.ret=RT().filter(r=>r.n!==b.n);if(b.n!==m.post&&!S.obj[m.post]){S.obj[m.post]=b.o;S.obj[b.n]=null}m.hn=m.post;return true}
// герой: 'out' — в шаге от круга, 'in' — в круге в 3 шагах от Стража (стена сразу поднимается). Клетка на виду у Стража, если такая есть
function admArPlace(k){const b=arBoss(),d=arMap();if(!b||!d)return false;admArReset();const post=b.o.m.post,px=post%W,py=(post/W)|0,L=[],nearIn=q=>[1,-1,W,-W].some(z=>arIn(q+z)),fit=q=>k==='in'?arIn(q)&&d[q]===3:!arIn(q)&&d[q]>=0&&nearIn(q); /* снаружи — у самой границы круга (зала) */
  for(let q=0;q<W*H;q++)if(fit(q)&&!S.t[q]&&!S.obj[q]&&!(q%W===S.ex&&((q/W)|0)===S.ey)&&!(q%W===S.ox&&((q/W)|0)===S.oy))L.push(q);if(!L.length)return false;
  for(let i=0;i<W*H;i++){const o=S.obj[i];if(o&&o.k==='mon'&&!o.m.boss&&d[i]>=0&&d[i]<=ARENA_R+4)S.obj[i]=null}S.chasers=CH().filter(c=>S.obj[c.n]);S.ret=RT().filter(r=>S.obj[r.n]); // обычных врагов у круга убираем — не мешают проверке
  const q=L.find(q=>los(q%W,(q/W)|0,px,py))??L[0];walking=null;stopMove();S.px=q%W;S.py=(q/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;S.face=px<S.px?-1:1;
  reveal(S.px,S.py);for(let i=0;i<W*H;i++)if(d[i]>=0&&d[i]<=ARENA_R+4)S.seen[i]=2;snap=true;if(k==='in'){S.arOk=S.floor;arEnter()}save();hud();return true}
function admBoss(k){const d=admEl.querySelector('#aDun').value,f=Math.max(5,Math.ceil(Math.max(1,Math.floor(+admEl.querySelector('#aFl').value||1))/5)*5);admEl.hidden=true;
  const place=()=>{['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);if(!admArPlace(k)){admEl.hidden=false;admDraw();return admMsg(Lx('Не нашлось места у круга.'))}
    say(k==='in'?Lt`Ты в круге Стража (рубеж ${S.floor}). Замах рывка — ${(chWind()/1000).toFixed(1)} с.`:Lt`Ты у круга Стража (рубеж ${S.floor}). Шаг вперёд — игра спросит, входить ли в круг.`)};
  if(inRaid()&&!S.surf&&S.dun===d&&S.floor===f&&arBoss())return place();
  admGo(d,f);setTimeout(place,60)}
function admDraw(){const h=H_(),o=S.home,rd=inRaid(),sl=admSlots(),num=(id,v,mx)=>`<input id="${id}" type="number" min="0" max="${mx}" value="${v}" inputmode="numeric">`;
  const opt=(L,sel)=>L.map(([v,n])=>`<option value="${v}"${v==sel?' selected':''}>${n}</option>`).join('');
  admEl.innerHTML=`<div class="acard"><div class="ahd"><b>${Lx('Админ-панель')}</b><button data-a="close">✕</button></div><div class="amsg"></div>
  <h3>${Lx('Проба боя')}</h3><p class="hint">${Lx('Комната с манекеном, герой всегда один и тот же. Твоя игра не меняется.')}</p>
  <button class="main" data-a="trial">${Lx('Проба боя')}</button>
  <h3>${Lx('Тренировка приёмов')}</h3><p class="hint">${Lx('Открытая комната с манекенами: они стоят на месте и не бьют. Всё владение — 30, все приёмы открыты.')}</p>
  <button class="main" data-a="gym">${Lx('Тренировочная комната')}</button>
  <div class="arow wrap">${ADM_GYM.map(([k,n])=>`<button data-a="arm" data-k="${k}"${rd&&!S.surf?'':' disabled'}>${n}</button>`).join('')}</div>
  <div class="arow wrap"><button data-a="dummies"${rd&&!S.surf?'':' disabled'}>${Lx('Новые манекены')}</button><button data-a="nocd" class="${admNoCdOn?'on':''}">${admNoCdOn?Lx('Без перезарядки: вкл'):Lx('Без перезарядки: выкл')}</button></div>
  <h3>${Lx('Темп боя')}</h3><p class="hint">${Lx('Как часто бьют враги, сколько длится замах «!» и «?». Попробуй каждый и выбери, где играть приятнее.')}</p>
  <div class="arow wrap">${[['now',Lx('Прежний, быстрый')],['calm',Lx('Основной')],['calmer',Lx('Ещё спокойнее')]].map(([k,n])=>`<button data-a="pace" data-k="${k}" class="${paceK===k?'on':''}">${n}</button>`).join('')}</div>
  <p class="hint">${(p=>Lt`Сейчас: замах ${(p.wu/1000).toFixed(2)} с, «?» ${(p.sus/1000).toFixed(1)} с, удар мыши раз в ${(p.cdB/Math.pow(1.6,p.cdP)).toFixed(2)} с, скелета — раз в ${(p.cdB/Math.pow(.65,p.cdP)).toFixed(2)} с, урон врагов ×${p.dmg}.`)(PACE())}</p>
  <h3>${Lx('Сохранения')}</h3><p class="hint">${Lx('Твоя настоящая игра сохранена при первом открытии панели. Крути что угодно — потом верни как было.')}</p>
  <button class="main" data-a="restore"${admHasSnap()?'':' disabled'}>${Lx('Вернуть мою игру')}</button>
  ${(()=>{let v='';try{v=localStorage.getItem(KEY+'_bak')?localStorage.getItem(KEY+'_bakv')||'?':''}catch(x){}return v?`<button data-a="bak">${v==='?'?Lx('Вернуть сохранение до обновления'):Lt`Вернуть сохранение до обновления (${v})`}</button>`:''})()}
  <div class="arow"><input id="aSlot" type="text" maxlength="30" placeholder="${Lx('название, например «лук 30»')}"><button data-a="slotSave">${Lx('Сохранить состояние')}</button></div>
  ${Object.keys(sl).map(k=>`<div class="arow"><span class="aname">${esc(k)}</span><button data-a="slotLoad" data-k="${esc(k)}">${Lx('Загрузить')}</button><button data-a="slotDel" data-k="${esc(k)}">✕</button></div>`).join('')}
  <h3>${Lx('Герой')}</h3>
  <div class="arow"><span class="aname">${Lx('Уровень')}</span>${num('aLvl',h.lvl,200)}<button data-a="lvl">${Lx('Поставить')}</button></div>
  <p class="hint">${Lx('Уровень ставится «с нуля»: характеристики и таланты сбрасываются, все очки свободны.')}</p>
  <div class="arow"><button data-a="perks">${Lx('Все таланты')}</button><button data-a="heal">${Lx('Полное здоровье')}</button></div>
  <h3>${Lx('Владение')}</h3>
  ${MAST.map(([k,n])=>`<div class="arow"><span class="aname">${n}</span>${num('aM_'+k,mLvl(k),30)}<button data-a="mast" data-k="${k}">${Lx('Поставить')}</button></div>`).join('')}
  <div class="arow"><button data-a="mastAll">${Lx('Всё владение 30')}</button><button data-a="mastNone">${Lx('Всё владение 0')}</button></div>
  <h3>${Lx('Ресурсы')}</h3>
  <div class="arow wrap"><button data-a="gold">${Lx('+1000 золота')}</button><button data-a="arrows">${Lx('+50 стрел')}</button><button data-a="pots">${Lx('+10 зелий')}</button><button data-a="picks">${Lx('+10 отмычек')}</button><button data-a="mats">${Lx('+10 материалов')}</button><button data-a="food">${Lx('+10 еды')}</button></div>
  <h3>${Lx('Вещь')}</h3>
  <div class="arow wrap"><select id="aIt">${opt(ADM_W,'w0')}</select><select id="aTier">${opt([0,1,2,3,4,5,6].map(t=>[t,Lx('ступень')+' '+t]),2)}</select><select id="aRar">${opt(RAR.map((r,i)=>[i,r.n]),1)}</select>
  <label class="achk"><input id="aTh" type="checkbox">${Lx('двуручное')}</label><button data-a="item">${Lx('Выдать')}</button></div>
  <p class="hint">${rd?Lx('Вещь ляжет в рюкзак.'):Lx('Вещь ляжет на склад.')}</p>
  <h3>${Lx('Вылазка')}</h3>
  <div class="arow wrap"><select id="aDun">${opt(ORDER.map(k=>[k,BIOMES[k].name]),S.dun||'crypt')}</select><span class="aname">${Lx('рубеж')}</span>${num('aFl',S.floor||1,99)}<button data-a="go">${Lx('Перейти')}</button></div>
  <div class="arow wrap"><span class="aname">${Lx('Спасательная вылазка (фронт и рубеж — выше)')}</span><button data-a="rsc" data-k="0"${rd?' disabled':''}>${Lx('Вещь лежит')}</button><button data-a="rsc" data-k="1"${rd?' disabled':''}>${Lx('С Мародёром')}</button><button data-a="rscW" class="${admRscWeak?'on':''}">${admRscWeak?Lx('Слабый герой: вкл'):Lx('Слабый герой: выкл')}</button></div>
  <div class="arow"><button data-a="quick"${rd?' disabled':''}>${Lx('Сразу в подземелье (с обычными сборами)')}</button></div>
  <div class="arow wrap"><button data-a="map"${rd?'':' disabled'}>${Lx('Открыть карту')}</button><button data-a="torch"${rd?'':' disabled'}>${Lx('Факел 100')}</button>
  <button data-a="god" class="${admGod()?'on':''}">${admGod()?Lx('Бессмертие: вкл'):Lx('Бессмертие: выкл')}</button></div>
  <div class="arow wrap"><select id="aMon">${opt(MON.filter(m=>m.from<999).map(m=>[m.id,monName(m.id)]),'skel')}</select>
  <select id="aEl">${opt([[-1,Lx('без приметы')]].concat(AFX.map((a,i)=>[i,a[0]])),-1)}</select><label class="achk"><input id="aBoss" type="checkbox">${Lx('легенда')}</label>
  <button data-a="mon"${rd?'':' disabled'}>${Lx('Поставить врага')}</button></div>
  <p class="hint">${Lx('Враг встанет в двух клетках от героя, сила — по текущему рубежу.')}</p>
  <h3>${Lx('Страж и круг пепла')}</h3><p class="hint">${Lx('Рубеж берётся из поля «рубеж» выше и округляется вверх до кратного 5 — там стоит Страж. Обычных врагов у круга убираем, чтобы не мешали. Замах рывка: 1,2 с на 5 рубеже, 0,8 с с 20-го.')}</p>
  <div class="arow wrap"><button data-a="bossOut">${Lx('К кругу Стража')}</button><button data-a="bossIn">${Lx('В круг к Стражу')}</button><button data-a="bossReset"${rd&&arBoss()?'':' disabled'}>${Lx('Сбросить круг')}</button></div>
  <div class="arow wrap"><button data-a="hp10"${rd?'':' disabled'}>${Lx('Герою 10% здоровья')}</button><button data-a="boss10"${rd&&arBoss()?'':' disabled'}>${Lx('Стражу 10% здоровья')}</button></div></div>`}
admEl.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b)return;const a=b.dataset.a,h=H_(),o=S.home,v=id=>Math.max(0,Math.floor(+admEl.querySelector('#'+id).value||0)),done=t=>{save();hud();if(!inRaid())renderHome();admDraw();admMsg(t)};
  if(a==='close'){admEl.hidden=true;return}
  if(a==='trial'){admEl.hidden=true;return fpStart()}
  if(a==='bak'){let st=null;try{st=JSON.parse(localStorage.getItem(KEY+'_bak'))}catch(x){}if(!st||!st.hero)return;return admLoad(st)} /* копия, сделанная при первом запуске новой версии; сама копия остаётся */
  if(a==='restore'){let st=null;try{st=JSON.parse(localStorage.getItem(ADM_SNAP))}catch(x){}if(!st)return;localStorage.removeItem(ADM_SNAP);return admLoad(st)}
  if(a==='slotSave'){const n=(admEl.querySelector('#aSlot').value||'').trim()||new Date().toLocaleTimeString();const L=admSlots();L[n]=JSON.parse(JSON.stringify(S));try{localStorage.setItem(ADM_SLOTS,JSON.stringify(L))}catch(x){return admMsg(Lx('Не хватило места для сохранения.'))}admDraw();return admMsg(Lx('Сохранено: ')+n)}
  if(a==='slotLoad'){const st=admSlots()[b.dataset.k];if(st)admLoad(JSON.parse(JSON.stringify(st)));return}
  if(a==='slotDel'){const L=admSlots();delete L[b.dataset.k];localStorage.setItem(ADM_SLOTS,JSON.stringify(L));return admDraw()}
  if(a==='lvl'){const L=Math.max(1,Math.min(200,v('aLvl')));Object.assign(h,{lvl:L,xp:0,str:5+(L-1)*ST_UP,agi:5+(L-1)*ST_UP,int:5+(L-1)*ST_UP,vit:5+(L-1)*ST_UP,pts:0,perks:[],perkPts:PERK_LV.filter(x=>x<=L).length,offer:[],seal:null,adm:0});S.home.lvShown=L;h.hp=maxHp();return done(Lx('Уровень поставлен, характеристики — по уровню. Таланты сброшены — выбери заново.'))}
  if(a==='perks'){h.perks=PERKS.map(p=>p[0]);h.perkPts=0;h.offer=[];h.adm=1;h.seal=h.seal||'f_seal';h.hp=Math.min(maxHp(),h.hp);return done(Lx('Все таланты открыты.'))}
  if(a==='heal'){h.hp=maxHp();return done(Lx('Здоровье полное.'))}
  if(a==='mast'){(h.mx||(h.mx={}))[b.dataset.k]=mxTot(Math.min(30,v('aM_'+b.dataset.k)));return done(Lx('Владение поставлено.'))}
  if(a==='mastAll'||a==='mastNone'){h.mx={};if(a==='mastAll')MAST.forEach(([k])=>h.mx[k]=mxTot(30));return done(Lx('Владение поставлено.'))}
  if(a==='gold'){o.gold+=1000;return done('+1000')}
  if(a==='arrows'){if(inRaid())S.arrows=(S.arrows||0)+50;else o.arrows=(o.arrows||0)+50;return done('+50')}
  if(a==='pots'){if(inRaid())h.potions+=10;else o.potions+=10;return done('+10')}
  if(a==='picks'){if(inRaid())S.picks=(S.picks||0)+10;else o.picks=(o.picks||0)+10;return done('+10')}
  if(a==='mats'){const m=mats();MATK.forEach(k=>m[k]+=10);return done('+10')}
  if(a==='food'){if(inRaid())S.bag.food+=10;else o.food+=10;return done('+10')}
  if(a==='item'){const k=admEl.querySelector('#aIt').value,t=+admEl.querySelector('#aTier').value,r=+admEl.querySelector('#aRar').value,th=admEl.querySelector('#aTh').checked;
    let it=srcDo('adm',()=>k[0]==='w'?(k==='w3'?makeBow(t,r,t):k==='w4'?makeStaff(t,r,t):k==='w5'?makeDagger(t,r,t):makeItem('w',t,r,+k[1],t)):makeItem(k,t,r,R(0,2),t));if(th&&k[0]==='w'&&+k[1]<3)it=twoHand(it);
    if(inRaid())S.bag.items.push(it);else o.stash.push(it);return done(Lx('Выдано: ')+it.name)}
  if(a==='rscW'){admRscWeak=!admRscWeak;const d0=admEl.querySelector('#aDun').value,f0=admEl.querySelector('#aFl').value;done(admRscWeak?Lx('Слабый герой: всё надломлено, зелий нет.'):Lx('Слабый герой выключен.'));admEl.querySelector('#aDun').value=d0;admEl.querySelector('#aFl').value=f0;return} /* выбранные фронт и рубеж не сбрасываются */
  if(a==='rsc'){const d=admEl.querySelector('#aDun').value,f=Math.max(1,Math.min(99,v('aFl')));if(inRaid())return done(Lx('Сначала вернись в лагерь.'));if(!admRsc(d,f,b.dataset.k==='1'))return done(Lx('Нечего терять: надень хоть одну вещь.'));admEl.hidden=true;return}
  if(a==='go'){const d=admEl.querySelector('#aDun').value,f=Math.max(1,Math.min(99,v('aFl')));admEl.hidden=true;return admGo(d,f)}
  if(a==='bossOut'||a==='bossIn')return admBoss(a==='bossIn'?'in':'out');
  if(a==='bossReset'){admArReset();save();admEl.hidden=true;return say(Lx('Круг открыт, Страж на посту и здоров.'))}
  if(a==='hp10'){h.hp=Math.max(1,Math.round(maxHp()*.1));return done(Lx('У героя 10% здоровья.'))}
  if(a==='boss10'){const b=arBoss();if(b)b.o.m.hp=Math.max(1,Math.round(b.o.m.max*.1));return done(Lx('У Стража 10% здоровья.'))}
  if(a==='gym'){admEl.hidden=true;const go=()=>{if(!inRaid()||S.surf)return;['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);admGymRoom();admMsg('');say(Lx('Тренировочная комната: манекены стоят и не бьют, в углах — два запертых сундука (простой и мастерский замок), отмычек 5. Оружие и манекены — в админ-панели; сундуки заново — снова «Тренировочная комната».'))};
    if(!inRaid()){$('#dlg').hidden=true;quickDun();return setTimeout(go,60)}
    return go()}
  if(a==='arm'){admArm(b.dataset.k);return done(Lx('Оружие в руках: ')+(H_().weapon?H_().weapon.name:''))}
  if(a==='dummies'){admDummies();return done(Lx('Манекены поставлены.'))}
  if(a==='pace'){paceK=b.dataset.k;try{localStorage.setItem('ashdepths_pace',paceK)}catch(x){}return done(Lx('Темп боя переключён.'))}
  if(a==='nocd'){admNoCdOn=!admNoCdOn;S.tcd={};return done(admNoCdOn?Lx('Приёмы без перезарядки.'):Lx('Перезарядка приёмов как обычно.'))}
  if(a==='quick'){admEl.hidden=true;return quickDun()}
  if(a==='map'){for(let i=0;i<W*H;i++)S.seen[i]=2;return done(Lx('Карта открыта.'))}
  if(a==='torch'){S.torch=100;return done(Lx('Факел полный.'))}
  if(a==='god'){admGodOn=!admGodOn;try{localStorage.setItem(ADM_GOD,admGodOn?'1':'0')}catch(x){}return done(admGod()?Lx('Бессмертие включено: враги не ранят.'):Lx('Бессмертие выключено.'))}
  if(a==='mon'){const id=admEl.querySelector('#aMon').value,el=+admEl.querySelector('#aEl').value,lg=admEl.querySelector('#aBoss').checked,f=Math.max(1,S.floor||1),b0=MON.find(m=>m.id===id);
    const m=lg?legend(f,b0):mkMon(b0,f);
    if(el>=0){AFX[el][2](m);m.elite=AFX[el][0]}
    const P=S.py*W+S.px;let best=-1;for(const[dx,dy]of[[2,0],[-2,0],[0,2],[0,-2],[2,1],[-2,1],[1,2],[1,-2],[1,0],[-1,0],[0,1],[0,-1]]){const X=S.px+dx,Y=S.py+dy,q=Y*W+X;if(X>0&&Y>0&&X<W-1&&Y<H-1&&!S.t[q]&&!S.obj[q]){best=q;break}}
    if(best<0)return admMsg(Lx('Рядом нет свободного места.'));S.obj[best]={k:'mon',m};S.seen[best]=2;return done(Lx('Враг поставлен: ')+m.name)}
});
