// ---------- Дорога сборов (ТЗ владельца 2026-12-16) ----------
// Тропа от лагеря наверх: Склад, Торговец, Кузница, Интендант; у развилки справа — Распорядитель войны перед Воротами фронта (ворота — для вида).
// Это ещё лагерь, а не вылазка (S.mode='road'): врагов нет, покупки и склад — как дома. Ходьба и камера — те же, что в подземелье.
// Сборы (зелья, стрелы, масло, отмычки) и паёк — в момент спуска у Распорядителя. Подъём с фронта — к Воротам, добыча уже дома.
// Выше развилки — Пелена: долина откроется позже (шаг 4 ТЗ). НПС пока схематичные — графика будет отдельным шагом.
const RW=13,RH=19,PATH_DEC=97,ROAD_X=6;
const RSTOP={stash:[8,14,0],shop:[4,12,1],smith:[8,10,2],quarter:[4,8,3],war:[8,6,4]},RGATE=[10,6],RCAMP=[6,16]; // остановки через 2 клетки: путь от лагеря до развилки ~4 с (было через 3, ~5–6 с)
const onRoad=()=>!!S&&S.mode==='road',onMap=()=>!!S&&(S.mode==='raid'||S.mode==='road');
const roadSolid=o=>o.k==='npc'||o.k==='fgate'||o.k==='camp';
const rName=o=>o.k==='fgate'?Lx('Ворота фронта'):o.k==='camp'?Lx('Лагерь'):{stash:Lx('Склад'),shop:Lx('Торговец'),smith:Lx('Кузница'),quarter:Lx('Интендант'),war:Lx('Распорядитель')}[o.id];
function genRoad(){setDims(RW,RH);const t=new Array(W*H).fill(1),dec=new Array(W*H).fill(0),obj=new Array(W*H).fill(null),I=(x,y)=>y*W+x;
  for(let y=3;y<=RCAMP[1];y++)for(let x=2;x<=10;x++){t[I(x,y)]=0;if(Math.random()<.16)dec[I(x,y)]=R(1,3)}
  const path=(x,y)=>{dec[I(x,y)]=PATH_DEC};
  for(let y=3;y<RCAMP[1];y++)path(ROAD_X,y); // прямо — в Пелену (долина, шаг 4)
  for(const id in RSTOP){const[x,y,v]=RSTOP[id];obj[I(x,y)]={k:'npc',id,v};for(let X=Math.min(x,ROAD_X)+1;X<Math.max(x,ROAD_X);X++)path(X,y)}
  obj[I(RGATE[0],RGATE[1])]={k:'fgate'};for(let X=ROAD_X+1;X<RGATE[0];X++)path(X,RGATE[1]);
  obj[I(RCAMP[0],RCAMP[1])]={k:'camp'};
  return{t,dec,fog:2,sealed:false,mood:0,deepN:0,seen:new Array(W*H).fill(2),obj,surf:1,biome:'meadow',dun:null,chasers:[],ret:[],ex:-1,ey:-1,ox:-1,oy:-1}}
// at: 'camp' — от лагеря, 'war' — у Распорядителя, 'gate' — у Ворот (подъём с фронта)
function roadEnter(at){MAPK.forEach(k=>delete S[k]);S.mode='road';Object.assign(S,genRoad());
  const[x,y]=at==='gate'?[RGATE[0]-1,RGATE[1]]:at==='war'?[RSTOP.war[0]-1,RSTOP.war[1]]:[ROAD_X,RCAMP[1]-1];
  S.px=x;S.py=y;S.hx=x+.5;S.hy=y+.5;setBiome('meadow');ax=x;ay=y;snap=true;stopMove();tab='hub';$('#home').hidden=true;showRaid();hud();save();
  say(Lx('Подойди к любому — откроется его окно.'))}
function roadHome(){stopMove();MAPK.forEach(k=>delete S[k]);S.mode='home';save();showHome()}
// подошёл к НПС (тап или упёрся) — сразу его окно
function roadStop(o){stopMove();if(o.k==='camp')return setTimeout(roadHome,0); /* не посреди кадра: карта исчезает */if(o.k==='fgate')return say(Lx('Ворота открывает Распорядитель.')); /* Ворота — для вида: спуск только через Распорядителя (слово владельца) */if(o.id==='war')return warMenu();if(o.id==='quarter')return quarterMenu();
  roadTab({stash:'gear',shop:'shop',smith:'smith'}[o.id])}
// экраны лагеря открываются те же самые (один путь кода); «← Дорога» возвращает на тропу
function roadTab(t){tab=t;$('#home').hidden=false;$('#view').hidden=true;$('#raidBar').hidden=true;renderHome();hud();$('#home').scrollTop=$('#camp').offsetHeight}
function roadBack(){tab='hub';$('#home').hidden=true;showRaid();hud();snap=true}
function quarterMenu(){const o=S.home,p=foodP(),loan=!o.food&&o.gold<p;
  dialog(Lx('Интендант'),`<p class="qtr">${I('food')}<b>${o.food}</b><span>${I('coin')}<b>${o.gold}</b></span></p>`+(o.debt?`<p class="debt">${Lt`Должник Ордена: ${o.debt} золота.`}</p>`:''),
    [[Lt`Паёк · ${p} зол.`,()=>{if(o.gold<p)return;o.gold-=p;o.food++;save();hud();quarterMenu()},o.gold<p],...(loan?[[Lt`Паёк в долг · ${loanQ()} зол.`,()=>{orderLoan();save();hud();quarterMenu()}]]:[]),[Lx('Закрыть')]])}
// Распорядитель войны: все входы в подземелья (фронты). Карточка фронта: картинка, граница Пелены, кнопки этажей
function warMenu(){const o=S.home;stopMove();ordTick();const nd=(o.orders||[]).filter(q=>q.done).length;
  const btn=(b,f,c,lab)=>`<button data-fr="${b}:${f}"${c>1&&o.food<c?' disabled':''}>${lab} <span class="fc">${I('food')}${c}</span></button>`;
  const card=b=>{const Bb=BIOMES[b],pf=pfOf(b);
    return `<div class="front"><canvas width="96" height="96" data-den="${ORDER.indexOf(b)}"></canvas><div class="frm"><b style="color:${Bb.acc}">${Bb.name}</b><small>${Lt`Пелена: до ${Math.max(PELENA_SAFE,bdOf(b))}-го`}</small><div class="frb">`
      +`<span class="frl">${Lx('этаж')}</span>`+btn(b,1,1,'1')+(pf?btn(b,pf,1,String(pf)):'')+gatesOf(b).map(f=>btn(b,f,1+gateCost(f),String(f))).join('')+`</div></div></div>`};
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
  S.dun=b;enterFloor(f,f>1);save();hud();loading(Lt`${B.name} · этаж ${f}`,{k:'down'});
  say((f>1&&f<=PF_MAX?Lt`${B.name}, этаж ${f}: знакомая дорога.`:f>1?Lt`Врата глубин: ${B.name}, этаж ${f}.`:`${B.name}. ${B.text}`)+(S.rs.hng?' '+Lt`Ты спустился голодным: −${Math.round(S.rs.hng*100)}% к наибольшему здоровью до конца вылазки.`:''))}
// Пелена над развилкой: плотный туман сверху и медленные клубы (долина откроется позже)
function roadFog(ox,oy,w,ts){const y1=oy+4.3*CS,g=ctx.createLinearGradient(0,oy,0,y1);g.addColorStop(0,'rgba(168,174,186,.97)');g.addColorStop(.7,'rgba(168,174,186,.85)');g.addColorStop(1,'rgba(168,174,186,0)');ctx.fillStyle=g;ctx.fillRect(0,oy-CS*10,w,y1-oy+CS*10);
  if(!RM)for(let i=0;i<7;i++){const x=((ts/45+i*131)%(w+CS*4))-CS*2,y=oy+CS*(1.2+(i%3)*.9),q=ctx.createRadialGradient(x,y,0,x,y,CS*1.7);q.addColorStop(0,'rgba(226,230,238,.32)');q.addColorStop(1,'rgba(226,230,238,0)');ctx.fillStyle=q;ctx.fillRect(x-CS*1.7,y-CS*1.7,CS*3.4,CS*3.4)}}
// админка и проверки: сразу спуск на 1-й этаж случайного фронта, без вопросов
function quickDun(){descend(pick(ORDER),1,1)}
