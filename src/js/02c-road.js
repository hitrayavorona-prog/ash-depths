// ---------- Дорога сборов (ТЗ владельца 2026-12-16) ----------
// Тропа от лагеря наверх: Склад, Торговец, Кузница, Интендант; у развилки справа — Распорядитель войны перед Воротами фронта (ворота — для вида).
// Это ещё лагерь, а не вылазка (S.mode='road'): врагов нет, покупки и склад — как дома. Ходьба и камера — те же, что в подземелье.
// Сборы (зелья, стрелы, масло, отмычки) и паёк — в момент спуска у Распорядителя. Подъём с фронта — к Воротам, добыча уже дома.
// Выше развилки — Пелена: долина откроется позже (шаг 4 ТЗ). НПС пока схематичные — графика будет отдельным шагом.
const RW=13,RH=19,PATH_DEC=97,ROAD_X=6;
const RSTOP={stash:[8,14,0],shop:[4,12,1],smith:[8,10,2],quarter:[4,8,3],war:[8,6,4],vet:[4,14,5]},RGATE=[10,6],RCAMP=[6,16]; // остановки через 2 клетки: путь от лагеря до развилки ~4 с (было через 3, ~5–6 с)
const onRoad=()=>!!S&&S.mode==='road',onMap=()=>!!S&&(S.mode==='raid'||S.mode==='road');
const roadSolid=o=>o.k==='npc'||o.k==='fgate'||o.k==='camp'||o.k==='vgo'||o.k==='vexit';
const rName=o=>o.k==='fgate'?Lx('Ворота фронта'):o.k==='camp'?Lx('Лагерь'):o.k==='vgo'?Lx('Долина'):o.k==='vexit'?Lx('Дорога'):{stash:Lx('Склад'),shop:Lx('Торговец'),smith:Lx('Кузница'),quarter:Lx('Интендант'),war:Lx('Распорядитель'),vet:Lx('Ветеран')}[o.id];
function genRoad(){setDims(RW,RH);const t=new Array(W*H).fill(1),dec=new Array(W*H).fill(0),obj=new Array(W*H).fill(null),I=(x,y)=>y*W+x;
  for(let y=3;y<=RCAMP[1];y++)for(let x=2;x<=10;x++){t[I(x,y)]=0;if(Math.random()<.16)dec[I(x,y)]=R(1,3)}
  const path=(x,y)=>{dec[I(x,y)]=PATH_DEC};
  for(let y=3;y<RCAMP[1];y++)path(ROAD_X,y); // прямо — в Пелену (долина, шаг 4)
  for(const id in RSTOP){if(id==='vet'&&!vetOn())continue;const[x,y,v]=RSTOP[id];obj[I(x,y)]={k:'npc',id,v};for(let X=Math.min(x,ROAD_X)+1;X<Math.max(x,ROAD_X);X++)path(X,y)}
  obj[I(RGATE[0],RGATE[1])]={k:'fgate'};for(let X=ROAD_X+1;X<RGATE[0];X++)path(X,RGATE[1]);
  obj[I(RCAMP[0],RCAMP[1])]={k:'camp'};
  t[I(ROAD_X,2)]=0;path(ROAD_X,2);obj[I(ROAD_X,2)]={k:'vgo'}; // указатель в долину — в тумане над развилкой
  return{t,dec,fog:2,sealed:false,mood:0,deepN:0,seen:new Array(W*H).fill(2),obj,surf:1,biome:'meadow',dun:null,chasers:[],ret:[],ex:-1,ey:-1,ox:-1,oy:-1}}
// at: 'camp' — от лагеря, 'war' — у Распорядителя, 'gate' — у Ворот (подъём с фронта)
function roadEnter(at){MAPK.forEach(k=>delete S[k]);S.mode='road';Object.assign(S,genRoad());
  const[x,y]=at==='vale'?[ROAD_X,4]:at==='gate'?[RGATE[0]-1,RGATE[1]]:at==='war'?[RSTOP.war[0]-1,RSTOP.war[1]]:[ROAD_X,RCAMP[1]-1];
  S.px=x;S.py=y;S.hx=x+.5;S.hy=y+.5;setBiome('meadow');ax=x;ay=y;snap=true;stopMove();tab='hub';$('#home').hidden=true;showRaid();hud();save();
  say(Lx('Подойди к любому — откроется его окно.'))}
function roadHome(){stopMove();MAPK.forEach(k=>delete S[k]);S.mode='home';save();showHome()}
// подошёл к НПС (тап или упёрся) — сразу его окно
function roadStop(o){stopMove();if(o.k==='camp')return setTimeout(roadHome,0); /* не посреди кадра: карта исчезает */if(o.k==='vgo')return setTimeout(valeEnter,0);if(o.k==='vexit')return setTimeout(valeLeave,0);if(o.k==='fgate')return say(Lx('Ворота открывает Распорядитель.')); /* Ворота — для вида: спуск только через Распорядителя (слово владельца) */if(o.id==='war')return warMenu();if(o.id==='quarter')return quarterMenu();if(o.id==='vet')return vetMenu();
  roadTab({stash:'gear',shop:'shop',smith:'smith'}[o.id])}
// экраны лагеря открываются те же самые (один путь кода); «← Дорога» возвращает на тропу
function roadTab(t){tab=t;$('#home').hidden=false;$('#view').hidden=true;$('#raidBar').hidden=true;renderHome();hud();$('#home').scrollTop=$('#camp').offsetHeight}
function roadBack(){tab='hub';$('#home').hidden=true;showRaid();hud();snap=true}
function quarterMenu(){const o=S.home,p=foodP(),loan=!o.food&&o.gold<p;
  dialog(Lx('Интендант'),`<p class="qtr">${I('food')}<b>${o.food}</b><span>${I('coin')}<b>${o.gold}</b></span></p>`+(o.debt?`<p class="debt">${Lt`Должник Ордена: ${o.debt} золота.`}</p>`:''),
    [[Lt`Паёк · ${p} зол.`,()=>{if(o.gold<p)return;o.gold-=p;o.food++;save();hud();quarterMenu()},o.gold<p],...(loan?[[Lt`Паёк в долг · ${loanQ()} зол.`,()=>{orderLoan();save();hud();quarterMenu()}]]:[]),[Lx('Закрыть')]])}
// Ветеран Ордена (пункт 4 блока экономики, решение владельца 2026-12-17): сток золота для рубежей 21–50, где копится излишек.
// Продаёт только окалину и лунную сталь (заточка до +4); пепел душ, руду и тлеющее сердце — никогда (+5/+6 — награда глубины).
// Живая цена: каждая покупка материала — ×1,15 к его цене; каждая вылазка — ступень вниз; подвиг (новый рубеж в любом подземелье
// или новый аванпост) — сразу прежняя цена. Заказы Ордена подвигом не считаются: их сдают почти каждую вылазку.
// Интендант Ордена (пайки) — твёрдая цена. Замер ботом (VET в tools/sim.js): темп тот же, запас на 21–50 — 40–113 тыс. → 4–15 тыс.
const VET_FROM=20,VET_K=20,VET_UP=1.15,VET_M={scale:1,moon:4};
const vetOn=()=>(S.home.best||0)>VET_FROM;
const vetKey=()=>{const o=S.home;let n=0;for(const b in o.bd||{})n+=o.bd[b]||0;for(const b in o.bg||{})n+=(o.bg[b]||[]).length;return n};
function vetCool(){const o=S.home,k=vetKey();if(!o.vet)o.vet={scale:0,moon:0,r:o.raids,k};const v=o.vet,d=o.raids-v.r;
  if(k>v.k){if(v.scale||v.moon)v.deed=1;v.scale=v.moon=0}else if(d>0){v.scale=Math.max(0,v.scale-d);v.moon=Math.max(0,v.moon-d)}v.r=o.raids;v.k=k;return v}
const vetP=(q,n)=>Math.round(VET_K*VET_M[q]*shopP(1)*Math.pow(VET_UP,n));
function vetMenu(){const o=S.home,v=vetCool(),m=mats(),deed=v.deed;v.deed=0;
  const row=q=>{const p=vetP(q,v[q]);return`<div class="vrow"><canvas class="mi" width="48" height="48" data-mat="${q}"></canvas><div><b style="color:${MATN[q][1]}">${MATN[q][0]}</b><small>${Lt`у тебя ${m[q]||0} · следующий ${vetP(q,v[q]+1)} зол.`}</small></div><button data-vb="${q}"${o.gold<p?' disabled':''}>${I('coin')}${p}</button></div>`};
  dialog(Lx('Ветеран Ордена'),`<p class="qtr"><span>${I('coin')}<b>${o.gold}</b></span></p><p class="vq">${deed?Lx('«Слыхал о тебе. Для своих — по прежней цене.»'):Lx('«Сталь — тем, кто воюет. Скупать станешь — подорожает.»')}</p>`+row('scale')+row('moon')
    +`<p class="hint">${Lx('Для заточки у кузнеца, до +4. Каждая покупка дороже; цена остывает после вылазки, а за новый рекорд или аванпост — сразу прежняя.')}</p>`,[[Lx('Закрыть')]]);
  matIcons($('#dB'));$('#dB').onclick=e=>{const b=e.target.closest('[data-vb]');if(!b||b.disabled)return;const q=b.dataset.vb,p=vetP(q,v[q]);if(o.gold<p)return;o.gold-=p;m[q]=(m[q]||0)+1;v[q]++;save();hud();vetMenu()}}
// Распорядитель войны: все входы в подземелья (фронты). Карточка фронта: картинка, граница Пелены, кнопки рубежей
function warMenu(){const o=S.home;stopMove();ordTick();const nd=(o.orders||[]).filter(q=>q.done).length;
  const btn=(b,f,c,lab)=>`<button data-fr="${b}:${f}"${c>1&&o.food<c?' disabled':''}>${lab} <span class="fc">${I('food')}${c}</span></button>`;
  const card=b=>{const Bb=BIOMES[b],pf=pfOf(b),lf=lastOf(b),dz=lf?floorDanger(lf):null;
    return `<div class="front"><canvas width="96" height="96" data-den="${ORDER.indexOf(b)}"></canvas><div class="frm"><b style="color:${Bb.acc}">${Bb.name}</b><small>${Lt`Пелена: до ${Math.max(PELENA_SAFE,bdOf(b))}-го`}</small><div class="frb">`
      +`<span class="frl">${Lx('рубеж')}</span>`+btn(b,1,1,'1')+(pf?btn(b,pf,1,String(pf)):'')+gatesOf(b).map(f=>btn(b,f,1+gateCost(f),String(f))).join('')+(lf?btn(b,lf,1+gateCost(lf),String(lf)+(dz&&dz.q<DQ_HARD?`<i class="fdg" style="color:${dz.lv[1]}">${dz.q<DQ_DEAD?I('skull'):'!'}</i>`:'')):'')+`</div>`
      +(lf?`<small class="frn">${Lt`${lf} — рубеж перед рекордом`}${dz&&dz.q<DQ_HARD?` · <b style="color:${dz.lv[1]}">${dz.q<DQ_DEAD?Lx('смертельно для тебя'):Lx('опасно для тебя')}</b>`:''}</small>`:'')+`</div></div>`};
  dialog(Lx('Распорядитель войны'),`<div class="frh"><span>${I('food')}<b>${o.food}</b></span><button data-ord="1">${Lx('Заказы')}${nd?`<i class="bdg">${nd}</i>`:''}</button></div>`+ORDER.map(card).join(''),[[Lx('Закрыть')]]);
  $('#dB').querySelectorAll('canvas[data-den]').forEach(cv=>{const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.scale(cv.width/100,cv.height/100);ART.den(c,+cv.dataset.den)});
  $('#dB').onclick=e=>{const t=e.target.closest('button');if(!t||t.disabled)return;if(t.dataset.ord)return ordersDlg();const[b,f]=t.dataset.fr.split(':');$('#dlg').hidden=true;descend(b,+f)}}
function ordersDlg(){dialog(Lx('Заказы'),boardHtml(),[[Lx('Назад'),warMenu]]);$('#dB').onclick=e=>{const t=e.target.closest('[data-oclaim]');if(t)ordClaim(+t.dataset.oclaim)}}
// спуск на фронт: сборы и паёк — здесь. Цена та же, что была: паёк за выход, у Врат — ещё их цена (gateCost). force — без вопросов (админка)
function descend(b,f,force){const o=S.home,gate=f>PF_MAX;
  if(o.stash.length>stashCap()&&!force)return dialog(Lx('Склад переполнен'),Lt`<p>На складе ${o.stash.length} ${plural(o.stash.length,Lx('вещь'),Lx('вещи'),Lx('вещей'))}, а места только на ${stashCap()}. Продай, разбери или надень лишнее — или расширь склад в Постройках. Новая добыча иначе не поместится.</p>`,[[Lx('Склад'),()=>roadTab('gear')],[Lx('К торговцу'),()=>roadTab('shop')],[Lx('Отмена')]]);
  if(gate){if(o.food<1+gateCost(f))return;o.food--;startRaid(f)}
  else{if(o.food<1&&!force){const p=foodP(),pc=Math.round(hngK()*100),can=o.gold>=p;if(pc>0)return dialog(Lx('Нет пайка'),Lt`<p>Еды нет. Голодным ты спустишься с −${pc}% к наибольшему здоровью до конца вылазки — зелья этого не вылечат.</p>`+(can?'':Lt`<p>Денег на паёк нет — но Орден даст его в долг. Вернёшь ${loanQ()} золота: Орден сам удержит их, когда принесёшь добычу домой.</p>`),
      [can?[Lt`Купить паёк · ${p}`,()=>{o.gold-=p;o.food++;descend(b,f)}]:[Lx('Паёк в долг у Ордена'),()=>{orderLoan();descend(b,f)}],[Lx('Идти голодным'),()=>descend(b,f,1)],[Lx('Отмена')]])}
    startRaid(1)}
  S.dun=b;o.lastF=b;if(S.rs.hng)dLog('hungry',{N:f});else dLog('down',{F:BIOMES[b].name,N:f,P:H_().potions});enterFloor(f,f>1);save();hud();loading(Lt`${B.name} · рубеж ${f}`,{k:'down'});
  say((f>1&&f<=PF_MAX?Lt`${B.name}, рубеж ${f}: знакомая дорога.`:f>1?Lt`Аванпост Ордена: ${B.name}, рубеж ${f}.`:`${B.name}. ${B.text}`)+(S.rs.hng?' '+Lt`Ты спустился голодным: −${Math.round(S.rs.hng*100)}% к наибольшему здоровью до конца вылазки.`:''))}
// Пелена над развилкой: плотный туман сверху и медленные клубы (долина откроется позже)
function roadFog(ox,oy,w,ts){const y1=oy+4.3*CS,g=ctx.createLinearGradient(0,oy,0,y1);g.addColorStop(0,'rgba(168,174,186,.97)');g.addColorStop(.7,'rgba(168,174,186,.85)');g.addColorStop(1,'rgba(168,174,186,0)');ctx.fillStyle=g;ctx.fillRect(0,oy-CS*10,w,y1-oy+CS*10);
  if(!RM)for(let i=0;i<7;i++){const x=((ts/45+i*131)%(w+CS*4))-CS*2,y=oy+CS*(1.2+(i%3)*.9),q=ctx.createRadialGradient(x,y,0,x,y,CS*1.7);q.addColorStop(0,'rgba(226,230,238,.32)');q.addColorStop(1,'rgba(226,230,238,0)');ctx.fillStyle=q;ctx.fillRect(x-CS*1.7,y-CS*1.7,CS*3.4,CS*3.4)}}
// админка и проверки: сразу спуск на 1-й рубеж случайного фронта, без вопросов
function quickDun(){descend(pick(ORDER),1,1)}

// ---------- Тихая долина (шаг 4 ТЗ, первая версия) ----------
// С дороги прямо вверх, сквозь Пелену. Это вылазка без пайка: S.mode='raid', S.surf=1 (дневной свет — факел не горит, Твари не приходят), S.vale=1.
// Сборы — как при спуске (зелья, стрелы); всё неистраченное и найденное при выходе ложится в лагерь. Края — туман Пелены. Выход — внизу, к дороге.
const VALE_DEC=97;
function genVale(){setDims(VW,VH);const t=new Array(W*H).fill(0),dec=new Array(W*H).fill(0),obj=new Array(W*H).fill(null),I=(x,y)=>y*W+x,inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x<2||y<2||x>=W-2||y>=H-2||((x<3||y<3||x>=W-3||y>=H-3)&&Math.random()<.5))t[I(x,y)]=1;
  for(let k=0;k<22;k++){const cx=R(3,W-4),cy=R(3,H-8),r=R(1,2);for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(inb(cx+i,cy+j)&&i*i+j*j<=r*r+1&&Math.random()<.75)t[I(cx+i,cy+j)]=1}
  for(let k=0;k<30;k++)t[R(3,H-8)*W+R(3,W-4)]=1;
  const ex=W>>1,ey=H-3;for(let j=-4;j<=0;j++)for(let i=-3;i<=3;i++)if(inb(ex+i,ey+j))t[I(ex+i,ey+j)]=0; // поляна у выхода
  t[I(ex,ey+1)]=0;obj[I(ex,ey+1)]={k:'vexit'};const sx=ex,sy=ey-1;
  const d=bfs(t,I(sx,sy));for(let i=0;i<W*H;i++)if(!t[i]&&d[i]<0&&!obj[i])t[i]=1;
  for(let i=0;i<W*H;i++)if(!t[i]&&!obj[i]&&Math.random()<.18)dec[i]=R(1,3);
  for(let y=ey-3;y<=ey;y++)dec[I(ex,y)]=VALE_DEC; // тропа от выхода
  {const d2=bfs(t,I(sx,sy)),free=[];for(let i=0;i<W*H;i++)if(!t[i]&&!obj[i]&&d2[i]>=10)free.push(i);valeBeasts(obj,free)}
  return{t,dec,fog:2,sealed:false,mood:0,deepN:0,seen:new Array(W*H).fill(2),obj,px:sx,py:sy,hx:sx+.5,hy:sy+.5,ex:-1,ey:-1,ox:-1,oy:-1,floor:0,surf:1,vale:1,biome:'meadow',dun:null,chasers:[],ret:[]}}
// звери долины (v1): олень убегает, кабан сам бросается. Сила — по половине рекорда глубины; каждый заход — новые звери
const BEAST_N={deer:[4,6],boar:[2,3]};
function valeBeasts(obj,free){const f=Math.max(1,Math.round((S.home.best||1)*.5));
  for(const id in BEAST_N){const b=MON.find(x=>x.id===id),n=R(...BEAST_N[id]);for(let i=0;i<n&&free.length;i++){const q=free.splice(R(0,free.length-1),1)[0],m=mkMon(b,f);m.name=b.name;delete m.sk;m.beast=1;m.coward=id==='deer';m.hn=q;obj[q]={k:'mon',m}}}}
// олень бежит к клетке подальше от героя (до 7 шагов); загнан в угол — стоит и отбивается
function deerFlee(n){const o=S.obj[n];if(!o||o.k!=='mon')return false;mfHero();const P=S.py*W+S.px,d=bfs(S.t.map((v,i)=>v||i===P||(i!==n&&S.obj[i]&&!chPass(S.obj[i]))?1:0),n),[x0,y0]=monPos(n),d0=Math.hypot(x0-S.hx,y0-S.hy);
  let best=-1,bv=d0+1.5;for(let i=0;i<W*H;i++){if(d[i]<1||d[i]>7)continue;const v=Math.hypot(i%W+.5-S.hx,((i/W)|0)+.5-S.hy);if(v>bv){bv=v;best=i}}
  if(best<0)return false;o.m.hn=best;const r=retAt(n);if(r){r.d=null;r.w=0}else RT().push({n,w:0});return true}
// в долине нет «чуткости» подземелий: звери замечают героя сами, когда он в 4 клетках и на виду
function valeTick(){if(busy()||F)return;mfHero();
  for(let n=0;n<W*H;n++){const o=S.obj[n];if(!o||o.k!=='mon'||!o.m.beast||isChasing(n))continue;const[x,y]=monPos(n),d=Math.hypot(x-S.hx,y-S.hy);
    if(d>4.2||!los(S.px,S.py,n%W,(n/W)|0))continue;
    if(!o.m.spotted){const t=notice(n);if(t)say(t);continue}
    if(o.m.id==='deer'&&d<3.2){const r=retAt(n);if(!r||o.m.hn===n||Math.hypot(o.m.hn%W+.5-S.hx,((o.m.hn/W)|0)+.5-S.hy)<3.5)deerFlee(n)}}}
function valeEnter(){const h=H_(),o=S.home;stopMove();MAPK.forEach(k=>delete S[k]);
  h.potions=Math.min(potMax(),o.potions);o.potions-=h.potions;h.ps=Math.min(2,o.ps||0);o.ps=(o.ps||0)-h.ps;h.pm=Math.min(2,o.pm||0);o.pm=(o.pm||0)-h.pm;
  S.picks=0;S.arrows=Math.min(QUIVER,o.arrows||0);o.arrows=(o.arrows||0)-S.arrows;h.chg=maxChg();delete h.mana;
  SLOTS.forEach(([k])=>{if(h[k]&&!h[k].id)h[k].id=newId()});
  lvPending(); /* запомнить уровень до вылазки, чтобы экран нового уровня показался в лагере */S.mode='raid';S.bag={gold:0,food:0,items:[]};S.oq={kill:{},elite:0,lchest:0,deep:{},kills:0,pot:0};S.rs={k:0,xp:0,lv:h.lvl,g0:gearSig(),own:SLOTS.map(([k])=>h[k]&&h[k].id).filter(Boolean)};S.torch=100;S.maxF=0;S.b0=0;
  Object.assign(S,genVale());setBiome('meadow');reveal(S.px,S.py);ax=S.px;ay=S.py;snap=true;tab='hub';
  $('#home').hidden=true;save();showRaid();hud();say(Lx('Тихая долина. Пайки здесь не тратятся, выход — внизу.'))}
// выход к дороге: найденное и неистраченное — в лагерь, герой — у края тумана над развилкой
function valeLeave(){const h=H_(),o=S.home,b=S.bag||{gold:0,food:0,items:[]};
  (b.items||[]).forEach(it=>it.kv=1);o.gold+=b.gold||0;o.food+=b.food||0;o.stash.push(...(b.items||[]));if(b.mat){const m=mats();MATK.forEach(k=>m[k]+=(b.mat[k]||0))}if(b.oil)o.oil=(o.oil||0)+b.oil;
  o.potions+=h.potions;h.potions=0;o.ps=(o.ps||0)+(h.ps||0);o.pm=(o.pm||0)+(h.pm||0);h.ps=h.pm=0;o.arrows=(o.arrows||0)+(S.arrows||0);
  const txt=bagTxt();roadEnter('vale');h.hp=maxHp();save();if(txt!==Lx('пусто'))say(Lt`Из долины в лагерь: ${txt}.`);if(lvPending())setTimeout(()=>lvScreen(),400)}
// туман Пелены по краям долины — ступенчатыми полосами, с медленными клочьями
function valeFog(ox,oy,ts){const E=3.2*CS,x0=ox,y0=oy,x1=ox+W*CS,y1=oy+H*CS,c='168,174,186';
  for(let i=0;i<6;i++){const a=(.9*(1-i/6)).toFixed(2),d=E*i/6,s=E/6+1;ctx.fillStyle=`rgba(${c},${a})`;
    ctx.fillRect(x0-CS*6,y0-CS*6+0,(x1-x0)+CS*12,CS*6+d+s);ctx.fillRect(x0-CS*6,y1-d-s,(x1-x0)+CS*12,CS*6+d+s);
    ctx.fillRect(x0-CS*6,y0,CS*6+d+s,y1-y0);ctx.fillRect(x1-d-s,y0,CS*6+d+s,y1-y0)}
  if(!RM)for(let i=0;i<10;i++){const x=x0+((ts/60+i*197)%((x1-x0)+CS*4))-CS*2,y=i%2?y0+CS*(1+(i%3)):y1-CS*(1+(i%3)),q=ctx.createRadialGradient(x,y,0,x,y,CS*1.8);q.addColorStop(0,'rgba(226,230,238,.28)');q.addColorStop(1,'rgba(226,230,238,0)');ctx.fillStyle=q;ctx.fillRect(x-CS*1.8,y-CS*1.8,CS*3.6,CS*3.6)}}
