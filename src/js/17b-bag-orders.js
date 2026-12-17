/* ---------- рюкзак и доска заказов ---------- */
// Рюкзак: 8 мест под вещи. Золото, еда, материалы и головы мест не занимают.
// Больше мест: сумка (пока её продаёт торговец, позже — кожевник) и сила (+1 место за каждые 4 очка сверх 5).
const SACK_G=300;
const strSlots=()=>Math.floor((H_().lvl-1)/8); /* рюкзак растёт с уровнем у всех: +1 место за 8 уровней (пункт 8 — Сила теперь растёт у каждого) */
const bagCap=()=>8+((H_().sack||{}).cap||0)+strSlots();
const bagN=()=>((S.bag&&S.bag.items)||[]).length;
const bagFree=()=>bagCap()-bagN();
const bagFullTxt=()=>Lt`Рюкзак полон: ${bagN()} из ${bagCap()}. Выброси вещь из рюкзака — или неси добычу домой.`;
const bagLine=()=>{const h=H_(),s=(h.sack||{}).cap||0,k=strSlots();return Lt`Рюкзак: ${bagN()} из ${bagCap()} мест`+(s?Lt` · сумка +${s}`:'')+(k?Lt` · сила +${k}`:'')};
// новая вещь с земли — в рюкзак, а выбранная вещь из рюкзака ложится на её место
function bagSwap(n,i){const o=S.obj[n];if(!o||o.k!=='loot'||o.L.t!=='gear')return;const old=S.bag.items[i];if(!old)return;
  S.bag.items[i]=o.L.it;S.obj[n]={k:'loot',L:{t:'gear',it:old}};floatTxt('+ '+o.L.it.name,RAR[o.L.it.r||0].c);say(Lt`Ты взял: ${o.L.it.name}. На земле осталось: ${old.name}.`);hud();save()}
function swapDlg(n){const o=S.obj[n];if(!o||o.k!=='loot')return;
  dialog(Lx('Что выбросить?'),'<p>'+bagFullTxt()+'</p>'+Lx('<p>Выбери вещь: она останется лежать здесь, а новая ляжет в рюкзак. Под вещью — твоя оценка цены у торговца.</p>')
    +`<div class="slots">${S.bag.items.map((it,i)=>`<button data-sw="${i}"><canvas class="ic" width="104" height="104" data-ic="b:${i}" style="border-color:${RAR[it.r||0].c}"></canvas><small>${priceShort(it)}</small></button>`).join('')}</div>`,[[Lx('Отмена')]]);
  drawDlg();$('#dB').onclick=e=>{const b=e.target.closest('[data-sw]');if(!b)return;$('#dlg').hidden=true;bagSwap(n,+b.dataset.sw)}}
// выбросить вещь из рюкзака рядом с героем (её можно поднять снова)
function bagDrop(i){const it=S.bag.items[i];if(!it)return;S.bag.items.splice(i,1);spill(S.py*W+S.px,[{t:'gear',it}]);say(Lt`Ты выбросил: ${it.name}.`);hud();save()}
function bagHud(){const e=$('#bagN');if(!e)return;const rd=inRaid()&&S.bag;e.hidden=!rd;if(!rd)return;const f=bagFree()<=0;e.innerHTML=`${I('chest')}<b>${bagN()}/${bagCap()}</b>`;e.classList.toggle('full',f);e.title=bagLine()}

// Доска заказов: 3 заказа в убежище, каждый висит несколько вылазок.
// Засчитывается сделанное в вылазке, из которой ты вернулся живым: погиб — сделанное в этой вылазке пропало.
const ORD_LIFE=4,ordStart=()=>ordTick().forEach(q=>delete q._ping),ORDK=['kill','deep','elite','lchest','nopot'];
const r5=v=>Math.max(5,Math.round(v/5)*5);
function ordNew(skip){const o=S.home,b=Math.max(1,o.best||1),gf=GF(b),ks=ORDK.filter(k=>!skip.includes(k)&&(k!=='elite'||b>=2)),k=pick(ks),q={k,prog:0,exp:o.raids+(inRaid()?0:1)+ORD_LIFE-1,rw:{g:0,m:{}}};
  if(k==='kill'){const ms=MON.filter(m=>m.from<999&&m.from<=b&&(!m.to||m.to>=b));const m=pick(ms);q.id=m.id;q.need=R(4,7);q.rw.g=r5(18*q.need*gf)}
  else if(k==='deep'){q.dun=pick(ORDER);q.need=Math.max(2,b+R(0,1));q.rw.g=r5(160*GF(q.need));q.rw.it=Math.random()<.25}
  else if(k==='elite'){q.need=R(1,2);q.rw.g=r5(90*q.need*gf);q.rw.it=Math.random()<.25}
  else if(k==='lchest'){q.need=R(2,3);q.rw.g=r5(70*q.need*gf)}
  else{q.need=R(5,8);q.rw.g=r5(22*q.need*gf)}
  if(k==='deep'||k==='elite')q.rw.m=b>=3?{moon:1}:{scale:3};else q.rw.m={scale:R(2,4)};
  return q}
// заказ действует в вылазках до номера exp включительно (дома — для следующей вылазки, в вылазке — для текущей)
function ordTick(){const o=S.home;if(!o)return[];const cur=inRaid()?o.raids:o.raids+1,L=o.orders=(o.orders||[]).filter(q=>q.done||cur<=q.exp);
  while(L.length<3)L.push(ordNew(L.map(q=>q.k)));return L}
const monName=id=>(MON.find(m=>m.id===id)||{}).name||id;
function ordTxt(q){return q.k==='kill'?Lt`Победи «${monName(q.id)}» ×${q.need}`:q.k==='deep'?Lt`Спустись на ${q.need}-й рубеж: ${BIOMES[q.dun].name}`:q.k==='elite'?Lt`Победи элиту (золотой круг) ×${q.need}`:q.k==='lchest'?Lt`Открой запертые сундуки ×${q.need}`:Lt`За одну вылазку победи ${q.need} врагов, не выпив ни одного зелья`}
// сделанное в текущей вылазке для заказа q
function ordRaid(q){const v=S.oq;if(!v)return 0;return q.k==='kill'?(v.kill[q.id]||0):q.k==='elite'?v.elite:q.k==='lchest'?v.lchest:q.k==='deep'?(v.deep[q.dun]||0):(v.pot?0:v.kills)}
const ordSum=q=>q.k==='deep'||q.k==='nopot'?Math.max(q.prog,ordRaid(q)):q.prog+ordRaid(q);
function ordRw(q){const p=[Lt`${q.rw.g} зол.`];for(const k in q.rw.m)p.push(`${MATN[k][0].toLowerCase()} ×${q.rw.m[k]}`);if(q.rw.it)p.push(Lx('редкая вещь'));return p.join(' · ')}
// что-то в вылазке продвинуло заказ — короткая строка над картой
function ordPing(kinds){if(!S.oq||!S.home.orders)return;for(const q of S.home.orders){if(q.done||!kinds.includes(q.k))continue;const s=Math.min(q.need,ordSum(q)),was=q._ping||0;if(s<=was)continue;q._ping=s;
  const t=(s>=q.need?Lx('Заказ готов: '):Lx('Заказ: '))+ordTxt(q)+' '+(q.k==='deep'?Lt`рубеж ${s}/${q.need}`:`${s}/${q.need}`),c=s>=q.need?'#9fe0a0':'#e3d3a8';if(inRaid()&&typeof rToast==='function')rToast(t,c);else floatTxt(t,c);logNote(t,c)}}
// слабые для героя враги (серая метка) для заказов не считаются — иначе заказ закрывался бы на мелких рубежах
function oqKill(m,triv){const v=S.oq;if(!v)return;if(triv){if((S.home.orders||[]).some(q=>!q.done&&(q.k==='nopot'||(q.k==='kill'&&q.id===m.id))))floatTxt(Lx('Слабый враг — для заказа не в счёт'),'#c8c0b0');return}v.kill[m.id]=(v.kill[m.id]||0)+1;v.kills++;if(m.elite||m.deep||m.legend)v.elite++;ordPing(['kill','elite','nopot'])}
function oqChest(){if(S.oq){S.oq.lchest++;ordPing(['lchest'])}}
function oqDeep(f){const v=S.oq;if(!v||!S.dun)return;v.deep[S.dun]=Math.max(v.deep[S.dun]||0,f);ordPing(['deep'])}
function oqPot(){if(S.oq&&!S.oq.pot){S.oq.pot=1;if((S.home.orders||[]).some(q=>q.k==='nopot'&&!q.done)){floatTxt(Lx('Заказ «без зелий» в этой вылазке сорван'),'#ff7a70');logNote(Lx('Заказ «без зелий» в этой вылазке сорван'),'#ff7a70')}}}
// вернулся живым: сделанное засчитывается; возвращает выполненные заказы
function ordApply(){const done=[];for(const q of ordTick()){delete q._ping;if(q.done)continue;q.prog=Math.min(q.need,ordSum(q));if(q.prog>=q.need){q.done=1;done.push(ordTxt(q))}}return done}
const ordLost=()=>(S.home.orders||[]).some(q=>!q.done&&ordRaid(q)>0);
function ordClaim(i,back){const o=S.home,q=(o.orders||[])[i];if(!q||!q.done)return;o.gold+=q.rw.g;const m=mats();for(const k in q.rw.m)m[k]=(m[k]||0)+q.rw.m[k];let it=null;
  if(q.rw.it){const p=itemPow(Math.max(1,o.best||1));it=makeItem(pick(['w','w','a','a','h','s','b']),Math.min(6,p),1,R(0,2),p);o.stash.push(it)}
  o.orders.splice(i,1);ordTick();save();renderHome();hud();
  dialog(Lx('Заказ выполнен'),Lt`<p>Награда: ${ordRw(q)}.</p>`+(it?Lt`<p>Вещь ${itemName(it)} — на складе.</p>`:'')+Lx('<p>На доске уже висит новый заказ.</p>'),[[Lx('Отлично'),back]])}
function boardHtml(){const o=S.home,L=ordTick();
  return `<div class="board"><h3>${Lx('Доска заказов')}</h3><p class="hint">${Lx('Засчитывается, только если вернёшься живым.')}</p>`+L.map((q,i)=>{const left=q.exp-o.raids;/* дома: сколько ещё вылазок заказ действует */
    return `<div class="ord${q.done?' done':''}"><div><b>${ordTxt(q)}</b><small>${q.done?Lx('выполнено'):(q.k==='deep'?Lt`лучший рубеж ${q.prog}/${q.need}`:`${q.prog}/${q.need}`)} · ${ordRw(q)}${q.done?'':' · '+Lt`ещё ${left} ${plural(left,Lx('вылазка'),Lx('вылазки'),Lx('вылазок'))}`}</small></div>${q.done?`<button class="main" data-oclaim="${i}">${Lx('Забрать')}</button>`:''}</div>`}).join('')+`</div>`}
// заказы в окне «Герой» во время вылазки
function ordSheet(){if(!inRaid()||!S.home.orders)return '';const L=S.home.orders.filter(q=>!q.done);if(!L.length)return '';
  return `<p class="ctl">${Lx('Заказы (засчитаются, если вернёшься живым):')}</p><ul class="ordl">`+L.map(q=>`<li>${ordTxt(q)} — <b>${q.k==='deep'?Lt`рубеж ${Math.min(q.need,ordSum(q))}/${q.need}`:`${Math.min(q.need,ordSum(q))}/${q.need}`}</b></li>`).join('')+`</ul>`}
// сумка у торговца (пока кожевников нет): +2 места, надевается сразу, при гибели теряется
function sackHtml(){const h=H_(),o=S.home;return `<div class="row"><span class="rowi">${I('chest')}</span><div style="flex:1"><b>${Lx('Простая сумка')}</b><small>${Lx('+2 места в рюкзаке. Надевается сразу. При гибели теряется, как снаряжение.')}</small></div>`
  +(h.sack?`<span style="color:var(--dim)">${Lx('надета')}</span>`:`<button data-sack="1"${o.gold<SACK_G?' disabled':''}>${Lt`Купить · ${SACK_G}`}</button>`)+`</div>`}

// Оценка цены (идея автора): в подземелье цена найденной вещи — вилка «≈ 20–35», правда всегда внутри.
// Точную цену называет торговец в убежище; вещи, побывавшие дома (it.kv), герой знает точно.
// Навык растёт практикой: каждая вещь, проданная или разобранная дома. 5 уровней: вилка ±30% → ±5%, редкие шире, уникальную без 3-го уровня не оценить.
const APPR_XP=[0,4,12,28,55,95];
const apprLvl=()=>{const x=(S.home&&S.home.appr)||0;let l=0;while(l<5&&x>=APPR_XP[l+1])l++;return l};
const apprW=it=>(.30-.05*apprLvl())*[1,1.25,1.5,1.5][it.r||0];
const apprKnown=it=>!inRaid()||!!it.kv;
const hsh=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967296};
// вилка постоянна для вещи и уровня навыка — пересматривать карточку бесполезно
function apprRange(it){const v=itemVal(it),w=apprW(it),a=hsh((it.id||it.name)+':'+apprLvl());return[Math.max(0,Math.floor(v*(1-2*w*a)/5)*5),Math.ceil(v*(1+2*w*(1-a))/5)*5]}
const apprBlind=it=>(it.r||0)===3&&apprLvl()<3;
function priceRow(it){if(apprKnown(it))return Lt`<dt>Цена у торговца</dt><dd>${itemVal(it)} золота</dd>`;
  if(apprBlind(it))return Lt`<dt>Оценка цены</dt><dd>неизвестна (нужна оценка 3-го уровня)</dd>`;const[lo,hi]=apprRange(it);return Lt`<dt>Оценка цены</dt><dd>≈ ${lo}–${hi} золота</dd>`}
const priceShort=it=>apprKnown(it)?String(itemVal(it)):apprBlind(it)?'?':apprRange(it).join('–');
function apprXp(){const o=S.home,l0=apprLvl();o.appr=(o.appr||0)+1;const l=apprLvl();if(l>l0)setTimeout(()=>dialog(Lx('Навык оценки вырос'),Lt`<p>Оценка вещей: уровень ${l} из 5. В подземелье ты точнее угадываешь цену находок (вилка ±${Math.round(apprW({r:0})*100)}%).</p>`+(l===3?Lx('<p>Теперь ты можешь оценить и уникальные вещи.</p>'):''),[[Lx('Хорошо')]]),60)}
const apprLine=()=>{const l=apprLvl();return Lt`Оценка вещей: уровень ${l} из 5 — вилка цены в подземелье ±${Math.round(apprW({r:0})*100)}%`};
function apprHome(){const o=S.home,l=apprLvl();return `<p class="hint">${apprLine()}. `+(l<5?Lt`До следующего уровня: ${APPR_XP[l+1]-(o.appr||0)}.`:'')+' '+Lx('Каждая проданная или разобранная вещь учит точнее оценивать находки.')+`</p>`}
// вещи, побывавшие дома, герой знает точно
function apprMark(){const h=H_();SLOTS.forEach(([k])=>{if(h[k])h[k].kv=1})}
