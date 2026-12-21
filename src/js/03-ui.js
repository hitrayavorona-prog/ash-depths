/* ---------- ui ---------- */
let LOG=[];
/* sh — короткая версия для строки над картой (смысл тот же); целиком — в нижней строке и в журнале */
function say(t,sh){const m=$('#msg');m.textContent=t;m.scrollTop=0;if(t&&inRaid())rToast(sh||t);if(t&&LOG[0]!==t){LOG.unshift(t);if(LOG.length>30)LOG.length=30}}
$('#msgW').onclick=journal;$('#msgW').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();journal()}};
// запись в журнал с цветом (без строки внизу экрана): заказы и другие всплывающие события
function logNote(t,c){LOG.unshift({t,c});if(LOG.length>30)LOG.length=30}
function journal(){if(!inRaid()||busy())return;dialog(Lx('Журнал событий'),LOG.length?`<ul class="jl">${LOG.map(t=>typeof t==='string'?`<li>${esc(t)}</li>`:`<li style="color:${t.c}">${esc(t.t)}</li>`).join('')}</ul>`:Lx('<p>Пока ничего не случилось.</p>'),[[Lx('Закрыть')]])}
function esc(t){return String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
/* ---------- итоги вылазки ---------- */
function raidSum(ok,d){
  const tile=(v,n,c='')=>`<div class="${c}"><b>${v}</b><small>${n}</small></div>`,lv=d.lv>0;
  const tiles=`<div class="sumt">${tile(d.fl?Lt`${d.fl}-й`:Lx('долина'),Lx('глубина'))}${tile(d.k,plural(d.k,Lx('враг повержен'),Lx('врага повержено'),Lx('врагов повержено')))}${tile('+'+d.xp,lv?Lt`опыта · уровень ${d.lvl}!`:Lx('опыта'),lv?'up':'')}</div>`;
  const chips=(L,cls)=>L.length?`<div class="suml ${cls}">${L.join('')}</div>`:'';
  const res=[];if(d.gold)res.push(`<span>${I('coin')}${d.gold}</span>`);if(d.food)res.push(`<span>${I('food')}${d.food}</span>`);
  MATK.forEach(k=>{if(d.mat&&d.mat[k])res.push(`<span><canvas width="48" height="48" data-mat="${k}"></canvas>${MATN[k][0]} ×${d.mat[k]}</span>`)});
  if(d.heads)res.push(`<span>${I('crown')}${Lx('трофейная голова')}${d.heads>1?' ×'+d.heads:''}</span>`);
  const its=d.items.map((it,i)=>`<span style="color:${RAR[it.r||0].c}"><canvas width="48" height="48" data-si="${i}"></canvas>${esc(it.name)}</span>`);
  let html=`<canvas class="retcv" data-ok="${ok?1:0}"></canvas>`+tiles;
  /* экран «Добыча» (шаг 2, items-system.md §9): вещи крупно, под каждой — откуда она; тап — карточка со сравнением (только смотреть); материалы — одной строкой */
  const tiles2=d.items.map((it,i)=>[it,i]).sort((a,b)=>(b[0].r||0)-(a[0].r||0)).map(([it,i])=>{const c=RAR[it.r||0].c;return`<button class="lootR${(it.r||0)>=2?' big':''}" data-lv="${i}" style="--c:${c}"><canvas class="ic${rq(it)}" width="104" height="104" data-si="${i}" style="border-color:${c}"></canvas><span><b style="color:${c}">${esc(it.name)}</b><small>${it.org?ORGN[it.org.s]||'':''}</small></span></button>`});
  if(ok){html+=`<p class="sumh ok">${Lx('Принесено домой')}</p>`+(res.length||its.length||(d.wore&&d.wore.length)?chips(res,'')+(tiles2.length?`<div class="lootL">${tiles2.join('')}</div>`+'<p class="hint">'+Lx('Нажми на вещь, чтобы рассмотреть. Всё уже на складе.')+'</p>':''):d.br||d.zn?'':Lx('<p>В этот раз — ничего, кроме опыта.</p>'));
    if(d.wore&&d.wore.length)html+=`<p class="sumh ok">${Lx('Надето в вылазке')}</p>`+chips(d.wore.map((it,i)=>`<span style="color:${RAR[it.r||0].c}"><canvas width="48" height="48" data-wi="${i}"></canvas>${esc(it.name)}</span>`),'')+'<p class="hint">'+Lx('Эти вещи на герое, а не на складе.')+'</p>';
    if(d.br)html+=`<p class="sumh ok">${Lt`Награда Ордена · Прорыв ${d.br.n}`}</p>`+chips([`<span style="color:${RAR[d.br.it.r||0].c}"><canvas width="48" height="48" data-bi="0"></canvas>${esc(d.br.it.name)}</span>`],'');
    if(d.zn){const o=S.home;html+=`<p class="sumh ok">${Lt`Знаки Ордена: +${d.zn}`}</p><p class="hint">`+(d.medGot?Lx('Получена Медаль Ордена! При гибели за Пеленой ею можно оплатить охрану оставленной вещи.'):o.med?Lt`Медаль у тебя. Знаки копятся для следующей: ${o.zn} / ${ZN_MED}.`:Lt`До Медали Ордена: ${o.zn} / ${ZN_MED}.`)+'</p>'}
    if(d.ref)html+=Lt`<p>Залога у Пелены больше нет — уплаченное возвращено: +${d.ref} зол.</p>`;
    if(d.debt)html+=Lt`<p>Орден удержал ${d.debt} золота за паёк.`+(d.debtLeft?Lt` Осталось долга: ${d.debtLeft}.`:Lx(' Свободен!'))+'</p>';
    if(d.ord&&d.ord.length)html+=`<p class="sumh ok">${Lx('Заказы выполнены')}</p>`+chips(d.ord.map(t=>`<span>${esc(t)}</span>`),'')+Lx('<p class="hint">Награду забери на доске заказов.</p>');}
  else if(d.soft){html+=`<p class="sumh bad">${d.fl?Lt`Сумка потеряна на ${d.fl}-м рубеже`:Lx('Сумка потеряна в долине')}</p>`+(res.length||its.length?chips(res,'bad')+chips(its,'bad'):Lx('<p>Ничего — рюкзак был пуст.</p>'));
    if(d.fnd)html+='<p class="hint">'+Lx('Найденное в вылазке пропало, даже надетое.')+'</p>';
    html+=Lx('<p>Пелена вытащила тебя к костру: здесь, не глубже, чем ты заходил в этом подземелье, её рука дотягивается.</p>');
    if(d.crk.length)html+=`<p class="sumh bad">${Lx('Надломлено')}</p>`+chips(d.crk.map((it,i)=>`<span style="color:${RAR[it.r||0].c}"><canvas width="48" height="48" data-ci="${i}"></canvas>${esc(it.name)}</span>`),'')+'<p class="hint">'+Lx('Надломленные вещи слабее на 30%, пока кузнец не починит.')+'</p>';
    if(d.kept.length)html+=`<p class="sumh ok">${Lx('Осталось с тобой')}</p>`+chips(d.kept.map(t=>`<span>${esc(t)}</span>`),'');
    if(d.ordLost)html+=Lx('<p style="color:#ff7a70">Сделанное для заказов в этой вылазке не засчитано.</p>');
    html+=Lx('<p class="hint" style="margin:4px 0 6px">Уровень и навыки остались с тобой.</p>');
    if(d.tip)html+=`<div class="sumtip">${d.tip}</div>`}
  else{ /* гибель (вариант В, шаг 3): одна надетая вещь осталась на рубеже — крупно; надломлено; пропало; Пелена не сдвинулась */
    const L=d.left,lc=L?RAR[L.r||0].c:'',gone=chips(res,'bad')+chips(its.concat((d.gone||[]).map(t=>`<span>${esc(t)}</span>`)),'bad');
    html+=`<p class="sumh bad">${d.fl?Lt`Потеряно на ${d.fl}-м рубеже`:Lx('Потеряно в долине')}</p>`;
    if(L)html+=`<div class="lootL"><div class="lootR big" style="--c:${lc}"><canvas class="ic${rq(L)}" width="104" height="104" data-lf="0" style="border-color:${lc}"></canvas><span><b style="color:${lc}">${esc(L.name)}</b><small>${Lx('осталось на рубеже · вернуть можно одной спасательной вылазкой')}</small></span></div></div>`;
    if(d.ordW)html+=`<p class="sumh ok">${Lx('Выдано Орденом')}</p>`+chips([`<span style="color:${RAR[d.ordW.r||0].c}"><canvas width="48" height="48" data-ow="0"></canvas>${esc(d.ordW.name)}</span>`],'')+'<p class="hint">'+Lx('Простое оружие того же вида — пока не вернёшь своё. Не продаётся, не разбирается, не точится.')+'</p>';
    if(d.crk.length)html+=`<p class="sumh bad">${Lx('Надломлено')}</p>`+chips(d.crk.map((it,i)=>`<span style="color:${RAR[it.r||0].c}"><canvas width="48" height="48" data-ci="${i}"></canvas>${esc(it.name)}</span>`),'')+'<p class="hint">'+Lx('Надломленные вещи слабее на 30%, пока кузнец не починит.')+'</p>';
    if(gone)html+=`<p class="sumh bad">${Lx('Пропало')}</p>`+gone+(d.fnd?'<p class="hint">'+Lx('Найденное в вылазке пропало, даже надетое.')+'</p>':'');
    html+=`<p class="pinl">${d.hold?Lt`Пелена не сдвинулась: закреплён <b>${d.hold}-й рубеж</b> — глубже ты пока не возвращался живым.`:Lx('Пелена не сдвинулась: из этого подземелья ты ещё не возвращался живым.')} ${Lt`Рекорд глубины — <b>${d.rec}-й</b>.`}</p>`;
    if(d.ordLost)html+=Lx('<p style="color:#ff7a70">Сделанное для заказов в этой вылазке не засчитано.</p>');
    html+=Lx('<p class="hint" style="margin:4px 0 6px">Уровень и навыки остались с тобой.</p>');
    if(d.tip)html+=`<div class="sumtip">${d.tip}</div>`}
  dialog(ok?Lx('Ты вернулся'):d.soft?Lx('Поражение'):Lx('Гибель'),html,[[ok?Lx('В лагерь'):Lx('К костру'),()=>ok?lvScreen():lvScreen(()=>quartermaster())]]);
  const B=$('#dB');matIcons(B);if(ok)B.onclick=e=>{const t=e.target.closest('[data-lv]');if(!t)return;const it=d.items[+t.dataset.lv];if(it&&it.id)itemCard('v:'+it.id,()=>raidSum(ok,d))};B.querySelectorAll('canvas[data-si]').forEach(c=>{try{itemIcon(c,d.items[+c.dataset.si])}catch(e){}});B.querySelectorAll('canvas[data-bi]').forEach(c=>{try{itemIcon(c,d.br.it)}catch(e){}});B.querySelectorAll('canvas[data-lf]').forEach(c=>{try{itemIcon(c,d.left)}catch(e){}});B.querySelectorAll('canvas[data-ow]').forEach(c=>{try{itemIcon(c,d.ordW)}catch(e){}});B.querySelectorAll('canvas[data-wi]').forEach(c=>{try{itemIcon(c,d.wore[+c.dataset.wi])}catch(e){}});B.querySelectorAll('canvas[data-ci]').forEach(c=>{try{itemIcon(c,d.crk[+c.dataset.ci])}catch(e){}});
}
function deathTip(m,pots,bagN){
  if(pots)return Lx('Совет: в бою можно выпить зелье — у тебя оставались нераспитые.');
  if(m&&!m.boss&&danger(m,true).q<DQ_HARD)return Lx('Совет: нажми на врага до боя — карточка покажет, насколько он опасен. Опасных можно обойти.');
  if(bagN)return Lx('Совет: чем полнее рюкзак, тем раньше стоит искать выход — добыча твоя, только когда донесёшь её.');
  return Lx('Совет: улучшай снаряжение в Кузнице. Глубже закреплённого рубежа ты за Пеленой: гибель там оставит на рубеже одну надетую вещь.')}
/* кнопку перерисовываем, только если надпись изменилась: на iPhone перерисовка под пальцем съедает нажатие (зелье «не тапалось», когда враги били часто) */
const setH=(e,t)=>{if(e&&e._h!==t){e._h=t;e.innerHTML=t}};
// пиксельная монета для плашки золота (9×9)
function coinPx(cv){if(!cv||cv._ok)return;cv._ok=1;const g=cv.getContext('2d'),R=['..aaaaa..','.abbbbba.','abbccbbba','abcbbbcba','abcbbbbda','abcbbbbda','abbbbbdda','.addddda.','..aaaaa..'],C={a:'#5a3a0c',b:'#e8b232',c:'#fff0a0',d:'#b07a18'};
  R.forEach((r,y)=>[...r].forEach((ch,x)=>{if(C[ch]){g.fillStyle=C[ch];g.fillRect(x,y,1,1)}}))}
function hud(){mfBtn();bagHud();
  const h=H_(),mh=maxHp(),rd=inRaid();
  $('#hpb').style.width=Math.max(0,h.hp/mh*100)+'%';$('#hpt').textContent=Lt`Здоровье ${Math.max(0,h.hp)} / ${mh}`;
  $('#xpb').style.width=(h.xp/need(h.lvl)*100)+'%';
  $('#lvl').textContent=h.lvl;
  $('#goldL').textContent=Lx('В рюкзаке');$('#gold').textContent=rd?S.bag.gold:0;$('.stats .g').hidden=!rd;const R=$('#res');R.hidden=rd;
  if(!rd){const o=S.home;R.innerHTML=[['coin',o.gold,Lx('золото'),'gd'],['food',o.food,Lx('еда')],['potion',o.potions,Lx('зелья')],['oil',o.oil||0,Lx('масло')],['key',o.picks||0,Lx('отмычки')]].map(([k,v,n,c])=>`<span class="${c||''}" title="${n}" aria-label="${n} ${v}">${I(k)}<b>${v}</b></span>`).join('')}
  {const cp=!rd&&!onRoad();document.body.classList.toggle('camp',cp);if(cp){$('#coinN').textContent=S.home.gold;coinPx($('#coinI'))}}
  {const fl=$('#floor');fl.textContent=rd&&S.vale?Lx('Тихая долина'):rd?Lt`${B.short} · рубеж ${S.floor}`:onRoad()?Lx('Дорога сборов'):Lx('Убежище');if(rd&&!S.vale&&S.rs&&S.rs.br){const e=document.createElement('small');e.className='brk';e.textContent=Lt`Прорыв ${S.rs.br}`;fl.appendChild(e)}} /* прорыв — второй строкой под рубежом: в одну строку не влезает на узком экране */$('#floor').style.color=rd&&!S.surf&&S.floor>pelenaReach()?'#ff8f80':''; // красноватый — за пределами Пелены
  document.body.classList.toggle('infight',!$('#fight').hidden&&rd);if((!rd||!$('#fight').hidden)&&!$('#tip').hidden){$('#tip').hidden=true;clearTimeout(tipT)}fxBar();$('#foesW').hidden=!rd||!!S.surf;{const bw=rd&&wKind()==='bow';$('#arwW').hidden=!bw;if(bw){const a=$('#arw');a.textContent=(S.arrows||0)+'/'+QUIVER;a.style.color=S.arrows?'':'#ff5a4f'}}{const sw=rd&&wKind()==='staff';$('#mnW').hidden=!sw;if(sw)chgHud()}if(rd){const t=$('#foes');t.textContent=S.torch;t.style.color=S.torch<=0?'#ff5a4f':S.torch<=30?'#ffa04a':''}
  setH($('#pot'),I('potion')+Lx('Зелья ×')+potCount(h)+(!potReady()&&h.potions?` · ${potWait(false)}`:''));$('#pot').disabled=!potCount(h);$('#pot').hidden=onRoad();if(rd)bfUi();setH($('#me'),I('helm')+Lx('Герой')+(h.perkPts?'<i class="pend">!</i>':''));rtopUi();
}
/* Экран вылазки (пункт 8, шаг 5а; ориентир владельца): одна компактная панель сверху — щиток уровня с полосой опыта, здоровье,
   факел, рубеж, золото в рюкзаке, место в рюкзаке, меню ≡ (Герой, Журнал, Как играть). Старые шапка, полосы и нижняя строка в вылазке скрыты. */
function rtopUi(){const rd=inRaid(),T=$('#rtop');if(!T)return;const on=rd&&!document.body.classList.contains('infight');document.body.classList.toggle('rd2',rd);T.hidden=!on;if(!on){$('#ammo').hidden=true;return}
  const h=H_(),mh=maxHp();
  setH($('#rLvN'),String(h.lvl));$('#rXp').style.width=Math.min(100,h.xp/need(h.lvl)*100).toFixed(1)+'%';
  $('#rHpB').style.width=Math.max(0,h.hp/mh*100).toFixed(1)+'%';setH($('#rHpT'),pxI('heart')+`${Math.max(0,h.hp)} / ${mh}`);$('#rtop').classList.toggle('low',h.hp<=mh*.3);
  const tv=S.torch||0;$('#rTo').classList.toggle('out',!S.surf&&tv<=0); /* без огня — значок факела горит красным, пока тьма (вместо вечной строки) */setH($('#rTo'),S.surf?'':pxI('torch')+`<b style="color:${tv<=0?'#ff5a4f':tv<=30?'#ffa04a':''}">${tv}</b><i><u style="width:${Math.max(0,Math.min(100,tv))}%"></u></i>`);$('#rTo').hidden=!!S.surf;
  setH($('#rLoc'),S.vale?Lx('Тихая долина'):Lt`${B.short} · р.${S.floor}`+(S.rs&&S.rs.br&&!S.vale?`<small>${Lt`Прорыв ${S.rs.br}`}</small>`:''));$('#rLoc').classList.toggle('far',!S.surf&&!S.vale&&S.floor>pelenaReach());
  setH($('#rG'),pxI('coin')+`<b>${S.bag.gold}</b>`);const bf=bagFree()<=0;setH($('#rBag'),pxI('bag')+`<b>${bagN()}/${bagCap()}</b>`);$('#rBag').classList.toggle('full',bf);
  setH($('#rMenu'),'<span class="hb"><i></i><i></i><i></i></span>'+(h.perkPts||(typeof tkAlert==='function'&&tkAlert())?'<i class="pend">!</i>':''));
  const A=$('#ammo'),wk=wKind(),am=!atkB.hidden&&(wk==='bow'||wk==='staff');A.hidden=!am;
  if(am){const v=wk==='bow'?(S.arrows||0):Math.floor(h.chg||0),mx=wk==='bow'?QUIVER:maxChg();setH(A,pxI(wk==='bow'?'arrow':'orb')+`<b>${v}/${mx}</b>`);A.classList.toggle('out',v<1)}}
// меню ≡ в вылазке
function rMenu(){if(!inRaid()||busy())return;const h=H_();dialog(Lx('Меню'),'',[[Lx('Герой')+(h.perkPts?' !':''),sheet],[Lx('Журнал событий'),journal],[Lx('Как играть'),rulesDlg],[Lx('Управление'),ctlBar],...(CTL_PROTO?[['Герой для пробы',ctlHero]]:[]),[Lx('Закрыть')]]);$('#dK').classList.add('col')}
// сообщение в вылазке — короткой плашкой над картой, гаснет само; полный текст — в журнале (меню ≡)
/* строка над картой — в 03b-lines.js */
function save(){S.ts=Date.now();S.gv=GVER;tmKeep();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function dialog(title,body,btns){
  $('#dlg').classList.remove('low','isd');$('#dK').classList.remove('col');$('#dT').hidden=false;$('#dlg .card').classList.remove('lvc','war');$('#dlg').classList.remove('war');$('#dT').textContent=title;$('#dT').style.textAlign='center';$('#dB').innerHTML=body;$('#dB').onclick=null;
  $('#dK').innerHTML=btns.map((b,i)=>`<button data-i="${i}" class="${i===0?'main':''}"${b[2]?' disabled':''}>${b[0]}</button>`).join('');
  $('#dK').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('#dlg').hidden=true;btns[+b.dataset.i][1]&&btns[+b.dataset.i][1]()};
  // крестик сверху справа — то же, что «Закрыть»/«Назад» внизу (длинные окна не надо листать)
  const xi=btns.findIndex(b=>b[0]===Lx('Закрыть')||b[0]===Lx('Назад'));$('#dX').hidden=xi<0;$('#dX').setAttribute('aria-label',xi<0?'':btns[xi][0]);$('#dX').onclick=()=>{if(xi<0)return;$('#dlg').hidden=true;btns[xi][1]&&btns[xi][1]()};
  $('#dlg').hidden=false;decor($('#dB'));$('#dK button').focus({preventScroll:true});$('#dlg .card').scrollTop=0;
}
const busy=()=>lock||coachOn||!onMap()||!$('#fight').hidden||!$('#dlg').hidden||!$('#pick').hidden||!$('#title').hidden||!$('#load').hidden;

