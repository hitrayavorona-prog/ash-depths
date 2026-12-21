/* Первая вылазка (блок 2026-12-20, решение владельца по макетам docs/plans/first-raid.md).
   Обучение — часть игры: подсказки по одному разу, в нужный момент, никогда поверх окон. */

/* п.1 — зелье: первый раз, когда в бою на карте здоровье на исходе и зелье можно выпить. Бой стоит (coachOn в busy и worldPaused) */
let coachOn=0;
function coachOff(){const d=$('#coach');if(d)d.remove();coachOn=0}
function potCoach(){
  if(coachOn||tutSeen('potcoach')||!inRaid()||!fightOn()||!lowHp()||!((H_().potions||0)>0)||!potReady()||busy())return;
  const b=$('#qpot');if(!b||b.hidden)return;const r=b.getBoundingClientRect();if(!r.width)return;
  tutMark('potcoach');coachOn=1;try{stopMove()}catch(e){}
  const cx=r.left+r.width/2,cy=r.top+r.height/2,R=Math.round(r.width/2+10),d=document.createElement('div');d.id='coach';
  d.style.background=`radial-gradient(circle at ${cx}px ${cy}px,transparent ${R}px,rgba(4,3,2,.8) ${R+3}px)`;
  const top=cy>innerHeight/2,tw=Math.min(innerWidth-32,330),tx=Math.max(16,Math.min(innerWidth-16-tw,cx-tw/2));
  d.innerHTML=`<i class="cring" style="left:${cx-R}px;top:${cy-R}px;width:${2*R}px;height:${2*R}px"></i>`+
    `<div class="cbox" style="left:${tx}px;width:${tw}px;${top?`bottom:${Math.round(innerHeight-cy+R+16)}px`:`top:${Math.round(cy+R+16)}px`}">`+
    `<b>${Lx('Здоровье на исходе!')}</b><p>${Lx('Нажми на зелье — бой ждёт.')}</p><button class="cskip">${Lx('Пропустить')}</button></div>`;
  document.body.append(d);
  d.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('.cskip')){coachOff();return}
    if(Math.hypot(e.clientX-cx,e.clientY-cy)<=R){coachOff();potMenu(false);hud()}});
}

/* п.6 — приёмы: первый раз, когда приём готов и враг рядом, — кольцо на этой кнопке и короткий совет. Окно не открывается, бой идёт */
let tkTipT=0,tkTipN=0,tkTipOk=0;
function techTip(){if(tutSeen('tktip'))return;
  if(!inRaid()||!MF()||busy()||!fightOn())return;
  const near=CH().some(c=>{const o=S.obj[c.n];return o&&Math.hypot(S.hx-(c.n%W+.5),S.hy-(((c.n/W)|0)+.5))<=1.8});if(!near)return;
  const L=techList().filter(t=>techCd(t.id)<=0);if(!L.length)return;
  const b=tkB.querySelector(`[data-t="${L[0].id}"]`);if(!b||b.offsetParent===null)return;
  const r=b.getBoundingClientRect();if(!r.width)return;tutMark('tktip');tkTipOk=1;
  const R=Math.round(r.width/2+7),g=document.createElement('i');g.id='tkRing';g.className='cring';
  g.style.cssText=`position:fixed;z-index:60;pointer-events:none;left:${r.left+r.width/2-R}px;top:${r.top+r.height/2-R}px;width:${2*R}px;height:${2*R}px`;
  document.body.append(g);rToast(Lx('Приём готов — жми'),'hint',4000);
  const t0=performance.now();clearInterval(tkTipT);tkTipT=setInterval(()=>{if(busy()||performance.now()-t0>5000||!tkB.querySelector(`[data-t="${L[0].id}"]`)){clearInterval(tkTipT);g.remove()}},150);
}

/* п.3 — Интендант: поражение в первых трёх вылазках — паёк и зелье, только если их нет (не копится) */
function quartermaster(next){const o=S.home;
  if(!o||(o.raids||0)>3||o.qmR===o.raids)return next&&next();
  const p=(o.potions||0)<1,f=(o.food||0)<1;o.qmR=o.raids;if(!p&&!f)return next&&next();
  if(p)o.potions=(o.potions||0)+1;if(f)o.food=(o.food||0)+1;save();
  dialog(Lx('Интендант Ордена'),`<p class="lnote" style="font-style:italic">${Lx('«Орден не ошибается в выборе. Твой путь только начался. Возьми припасы и попробуй снова.»')}</p><div class="lbox">`+
    (p?`<div class="lrow">${I('potion')}<span>${Lx('Зелье лечения')}</span><b>+1</b></div>`:'')+(f?`<div class="lrow">${I('food')}<span>${Lx('Паёк')}</span><b>+1</b></div>`:'')+`</div>`,
    [[Lx('Спасибо'),()=>{next&&next()}]]);
}

/* п.4а — раскладка: один раз перед первой вылазкой. Поменять можно в ≡ → Управление */
function ctlPick(go){
  if(tutSeen('ctlpick')||(S.home.raids||0)>0)return go();
  const set=(m,l)=>{tutMark('ctlpick');if(CTL.m!==m&&(CTL.m==='one'||CTL.m==='two'))ctlSwitch();CTL.l=l?1:0;ctlSave();try{ctlPlace();ctlHandDraw();ctlBarDraw()}catch(e){}go()};
  dialog(Lx('Как держишь телефон?'),`<p class="lnote">${Lx('Кнопки встанут под пальцы. Поменять можно в любой момент: ≡ → Управление.')}</p>`,
    [[Lx('Одной рукой'),()=>set('one',0)],[Lx('Двумя руками'),()=>set('two',0)],[Lx('Левой рукой'),()=>set('one',1)]]);
}

/* что сохраняется — с правильным падежом; чем вид оружия отличается от других (по правилам игры: владение, MAST; лук/посох — 17-map-fight) */
const WKINS={sword:Lx('Владение мечом сохраняется'),axe:Lx('Владение топором сохраняется'),mace:Lx('Владение булавой сохраняется'),bow:Lx('Владение луком сохраняется'),staff:Lx('Владение посохом сохраняется'),dagger:Lx('Владение кинжалом сохраняется')};
const WKF={sword:Lx('Меч точен: с владением растёт шанс крита.'),axe:Lx('Топор рубит до крови: с владением — кровотечение.'),mace:Lx('Булава оглушает: с владением растёт шанс оглушить.'),
  bow:Lx('Лук бьёт издали, пока есть стрелы.'),staff:Lx('Посох бьёт издали зарядами сквозь броню.'),dagger:Lx('Кинжал силён ударом врасплох, второй — в левую руку.')};
/* п.4б — смена вида оружия по выбору игрока: два оружия рядом, под каждым владение; что сохранится и что сменится (макет владельца 2026-12-20) */
/* вторая рука (ошибка из игры владельца, 2026-12-21): щит поверх двуручного молча снимал оружие, двуручное поверх щита — щит. Теперь спрашиваем */
function offAsk(it,go,no,off,t,line){dialog(t,`<div class="wkc"><div><small>${Lx('Снимется')}</small><canvas width="96" height="96" data-wk="0"></canvas><b>${esc(off.name)}</b></div><i>→</i><div><small>${Lx('Новое')}</small><canvas width="96" height="96" data-wk="1"></canvas><b>${esc(it.name)}</b></div></div><div class="wkl"><div class="bad">${pxI('noout')}<span>${line}</span></div></div>`,[[Lx('Надеть'),go],[no||Lx('Отмена'),null]]);
  const cv=document.querySelectorAll('#dB [data-wk]');if(cv[0])itemIcon(cv[0],off);if(cv[1])itemIcon(cv[1],it)}
function wkAsk(it,go,side,no){const h=H_();
  if(it.type==='s'&&isTH(h.weapon))return offAsk(it,go,no,h.weapon,Lx('Надеть щит?'),Lx('Двуручное оружие будет снято — ты останешься без оружия.'));
  if(side==='shield'||slotOf(it.type)!=='weapon')return go();
  const a=h.weapon?wKind():null,b=WK[it.v||0];
  if(!a||a===b){if(h.shield&&handOff(it,side).includes('shield'))return offAsk(it,go,no,h.shield,isTH(it)?Lx('Надеть двуручное?'):Lx('Сменить оружие?'),isDag(h.shield)?Lx('Кинжал из левой руки будет снят.'):Lx('Щит будет снят — оружие двуручное'));return go()}
  const nm=k=>WKI[k]?WKI[k][0]:k,cell=(t,k,i)=>`<div><small>${t}</small><canvas width="96" height="96" data-wk="${i}"></canvas><b>${nm(k)}</b><span>${Lt`Владение: ${mLvl(k)}`}</span></div>`,
    sh=isTH(it)&&h.shield&&!isDag(h.shield),dg=isDag(h.shield)&&!isDag(it);
  dialog(Lx('Сменить оружие?'),`<div class="wkc">${cell(Lx('Сейчас'),a,0)}<i>→</i>${cell(Lx('Новое'),b,1)}</div><div class="wkl">`+
    `<div class="ok">${pxI('orb')}<span>${WKINS[a]||Lt`Владение «${nm(a)}» сохраняется`}</span></div>`+
    `<div>${pxI('arrow')}<span>${Lx('Набор приёмов изменится')}</span></div>`+
    `<div>${pxI('heart')}<span>${Lx('Таланты сохранятся')}<small>${Lx('Эффективность некоторых талантов изменится')}</small></span></div>`+
    (sh?`<div class="bad">${pxI('noout')}<span>${Lx('Щит будет снят — оружие двуручное')}</span></div>`:'')+(dg?`<div class="bad">${pxI('noout')}<span>${Lx('Кинжал из левой руки будет снят.')}</span></div>`:'')+`</div>`+
    (WKF[b]?`<p class="wkh">${WKF[b]}</p>`:''),
    [[Lx('Надеть'),go],[no||Lx('Отмена'),null]]);
  const cv=document.querySelectorAll('#dB [data-wk]');if(cv[0])itemIcon(cv[0],h.weapon);if(cv[1])itemIcon(cv[1],it);
}
