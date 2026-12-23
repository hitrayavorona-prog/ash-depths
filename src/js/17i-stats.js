/* Статистика вылазок (блок 13, владелец 2026-12-20). Сервера нет — пишем в сохранение.
   S.rst — запись идущей вылазки (живёт в сохранении: перезагрузка продолжает ту же запись, двойных нет);
   в журнал o.rlog (последние RLOG_MAX) она попадает один раз — когда вылазка закончилась (наверх, поражение, гибель).
   Общие итоги (o.raids, o.saved, o.defeats, o.lost, o.tms, o.fb) не зависят от лимита. На игру не влияет. */
const GVER='2026-12-23f',RLOG_MAX=60;
const WKNAME={sword:Lx('меч'),axe:Lx('топор'),mace:Lx('булава'),bow:Lx('лук'),staff:Lx('посох'),dagger:Lx('кинжал')};
function rstStart(f0){const h=H_(),o=S.home,wk=wKind();
  S.rst={n:o.raids,v:GVER,d:new Date().toISOString().slice(0,10),w:wk||'-',wm:wk?mLvl(wk):0,lv:h.lvl,c:CTL.m+(CTL.l?'-L':''),f0:f0||1,g0:o.gold,t0:S.torch,
    sn:0,sk:0,dk:0,pot:0,oil:0,br:0,sw:0,ms:0,boss:0,tal:(h.perks||[]).slice()}}
const rstOn=()=>S&&S.rst&&inRaid();
function rstTick(dt,raw){if(rstOn()&&!busy()&&!S.surf){const r=S.rst;r.ms+=dt*1000;
  /* плавность (владелец 2026-12-21): кадры в бою и доля долгих — техническая плавность на телефоне тестера, не оценка ощущений от боя.
     >34 мс — меньше 30 кадров в секунду (заметный рывок), >67 мс — меньше 15 (явная запинка) */
  if(raw>0&&raw<1000&&cmbNow()){r.fc=(r.fc||0)+1;if(raw>34)r.fs=(r.fs||0)+1;if(raw>67)r.fb=(r.fb||0)+1}}} // активное время: кадры идут только на открытом экране; окна и пауза не считаются
function rstBoss(){if(!rstOn())return;S.rst.boss=1;const o=S.home;if(!o.fb)o.fb={n:S.rst.n,min:Math.round(((o.tms||0)+S.rst.ms)/60000)}}
/* найденное в этой вылазке: в рюкзаке и надетое, кроме взятого из убежища (S.rs.own) — по редкости */
function rstFound(){const own=new Set((S.rs&&S.rs.own)||[]),h=H_(),L=((S.bag&&S.bag.items)||[]).filter(it=>!own.has(it.id)).concat(SLOTS.map(([k])=>h[k]).filter(it=>it&&!own.has(it.id))),c=[0,0,0,0,0];
  L.forEach(it=>c[Math.min(4,it.r||0)]++);return c}
function rstEnd(res,m){hsWorn(x=>x.r=(x.r||0)+1);const r=S.rst;if(!r)return;S.rst=null;const o=S.home,h=H_(),fc=rstFound(),n=fc.reduce((a,b)=>a+b,0);
  Object.assign(r,{r:res,f:Math.max(S.floor||0,S.maxF||0),lv1:h.lvl,t1:Math.round(S.torch||0),gb:(S.bag&&S.bag.gold)||0,g1:o.gold,it:fc,itOut:res==='up'?n:0,itLost:res==='up'?0:n,ms:Math.round(r.ms)});
  if(m){r.by=m.id==='horror'?'horror':m.boss?'boss':m.id;r.byN=m.name}
  o.tms=(o.tms||0)+r.ms;o.rlog=(o.rlog||[]).concat([r]).slice(-RLOG_MAX)}
const rstMin=ms=>Math.max(1,Math.round(ms/60000));
function statsHtml(){const o=S.home,L=(o.rlog||[]).slice(-10).reverse();
  const row=r=>{const ok=r.r==='up',col=ok?'#9fe0a0':r.r==='def'?'#ffb86a':'#ff7a70',by=r.by==='horror'?Lx('Твари во тьме'):r.byN||'';
    return `<div class="srow"><b style="color:${col}">${ok?'✓':'✗'}</b><span>${r.n}</span><span>${Lt`р.${r.f0}→${r.f}`}</span><span>${WKNAME[r.w]||'—'}</span><span>${ok?Lt`свет ${r.t1}`:by}</span><span>${Lt`${rstMin(r.ms)} мин`}</span></div>`};
  return Lx('<h2 class="ctr">Последние вылазки</h2>')+(L.length?`<div class="slog">${L.map(row).join('')}</div>`:Lx('<p class="hint" style="text-align:center">Пока пусто — запись начнётся со следующей вылазки.</p>'))
    +(o.fb?`<p class="hint" style="text-align:center">${Lt`Первый бой со Стражем: вылазка ${o.fb.n}, ${o.fb.min} мин игры`}</p>`:'')
    +`<button data-rcopy="1" style="width:100%;margin:6px 0 14px">${Lx('Скопировать для разработчика')}</button>`}
/* отчёт для разработчика: только числа, оружие, враги и таланты — без имени героя и без сохранения целиком */
function rstReport(){const o=S.home,h=H_(),L=o.rlog||[];
  const head=`ORCDELVE ${GVER} · ${LANG} · ${innerWidth}x${innerHeight} · ${CTL.m}${CTL.l?'-L':''}\nвылазок ${o.raids} · вернулся ${o.saved} · поражений ${o.defeats||0} · гибелей ${o.lost} · рекорд ${o.best||0} · ур ${h.lvl} · золото ${o.gold} · минут ${Math.round((o.tms||0)/60000)}${o.fb?` · 1-й Страж: вылазка ${o.fb.n}, ${o.fb.min} мин`:''}`;
  const cols='n|ver|date|res|f0>f|weapon(m)|lv|ctl|by|boss|min|torch0>1|dark|new/known|pot|oil|braz|items r0-4|out|lost|gold0>1 bag|swaps|talents|jank';
  const line=r=>[r.n,r.v,r.d,r.r,r.f0+'>'+r.f,r.w+'('+r.wm+')',r.lv+(r.lv1>r.lv?'>'+r.lv1:''),r.c,r.by||'-',r.boss?1:0,(r.ms/60000).toFixed(1),r.t0+'>'+r.t1,r.dk,r.sn+'/'+r.sk,r.pot,r.oil,r.br,(r.it||[]).join(','),r.itOut,r.itLost,r.g0+'>'+(r.g1==null?'?':r.g1)+' '+r.gb,r.sw,(r.tal||[]).join(','),r.fc?r.fc+':'+Math.round(100*(r.fs||0)/r.fc)+'%/'+Math.round(100*(r.fb||0)/r.fc)+'%':'-'].join('|');
  return head+'\n'+rstHero()+'\n'+cols+'\n'+L.map(line).join('\n')}
/* блок «Герой» (владелец 2026-12-21): сила героя и снаряжение числами — чтобы разбор шёл по настоящему герою, а не по догадкам. Без имени героя.
   «пульт» — открывали ли пульт тестера (5 касаний по логотипу) и включены ли бессмертие / приёмы без перезарядки: иначе разбор силы героя ничего не значит. */
function rstHero(){const o=S.home,h=H_(),pc=v=>Math.round(v*100)+'%',ms=matSh(),K=['str','agi','vit','int'];
  const it=(k,x)=>{if(!x)return k+': —';const st=['atk','arm','hp','blk','flee'].filter(q=>x[q]).map(q=>q+' '+x[q]).join(' ');
    return k+': '+[x.name,'r'+(x.r||0),'p'+(x.p??x.t??0),itMat(x)||'',x.th?'2h':'',x.up?'+'+x.up:'',st,setOf(x)!=null?'комплект':'',x.crk?'трещина':''].filter(Boolean).join(' · ')};
  const bd=Object.entries(o.bd||{}).map(([b,v])=>b+' '+v).join(', ')||'—',mx=Object.keys(WKNAME).concat(['shield']).map(k=>[k,mLvl(k)]).filter(x=>x[1]).map(x=>x[0]+' '+x[1]).join(', ')||'—';
  let snap=false;try{snap=!!localStorage.getItem(ADM_SNAP)}catch(e){}
  return ['ГЕРОЙ · ур '+h.lvl+' · '+K.map(k=>k+' '+h[k]+(stA(k)!==h[k]?'('+stA(k)+')':'')).join(' ')+' · очков '+(h.pts||0),
    'здоровье '+maxHp()+' · броня '+armorPts()+' · сила удара '+Math.round(power())+' (оружие '+wAtk()+') · крит '+pc(crit())+' · уклон '+pc(dodge())+' · ткань/кожа/латы '+[ms.c,ms.l,ms.p].map(v=>pc(v||0)).join('/'),
    ...SLOTS.map(([k])=>it(k,h[k])),
    'таланты: '+((h.perks||[]).join(',')||'—')+' · печать '+(h.seal||'—')+' · очков талантов '+(h.perkPts||0),
    'владение: '+mx,
    'рекорд '+(o.best||0)+' · по фронтам '+bd+' · медали '+(o.med||0)+' · знаки '+(o.zn||0)+' · зелий в запасе '+(o.potions||0),
    'пульт: '+(snap?'открывали':'не открывали')+' · бессмертие '+(admGod()?'ВКЛ':'выкл')+' · без перезарядки '+(admNoCdOn?'ВКЛ':'выкл')].join('\n')}
function rstCopy(){const t=rstReport(),ok=()=>say(Lx('Отчёт скопирован — вставь его в сообщение разработчику.')),
  fb=()=>dialog(Lx('Отчёт'),`<p class="hint">${Lx('Выдели текст и скопируй его вручную.')}</p><textarea readonly style="width:100%;height:220px;font-size:11px">${t.replace(/</g,'&lt;')}</textarea>`,[[Lx('Закрыть')]]);
  try{navigator.clipboard.writeText(t).then(ok,fb)}catch(e){fb()}}
