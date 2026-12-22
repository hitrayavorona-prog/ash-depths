/* ---------- рюкзак и доска заказов ---------- */
// Рюкзак: 8 мест под вещи. Золото, еда, материалы и головы мест не занимают.
// Больше мест: сумка (пока её продаёт торговец, позже — кожевник) и сила (+1 место за каждые 4 очка сверх 5).
const SACK_G=300;
const strSlots=()=>Math.floor((H_().lvl-1)/8); /* рюкзак растёт с уровнем у всех: +1 место за 8 уровней (пункт 8 — Сила теперь растёт у каждого) */
const bagCap=()=>8+((H_().sack||{}).cap||0)+strSlots()+(has('o_pack')?1:0); // 6г: Запасливый
const bagN=()=>((S.bag&&S.bag.items)||[]).length;
const bagFree=()=>bagCap()-bagN();
const bagFullTxt=()=>Lt`Рюкзак полон: ${bagN()} из ${bagCap()}. Выброси вещь из рюкзака — или неси добычу домой.`;
const bagLine=()=>{const h=H_(),s=(h.sack||{}).cap||0,k=strSlots();return Lt`Рюкзак: ${bagN()} из ${bagCap()} мест`+(s?Lt` · сумка +${s}`:'')+(k?Lt` · сила +${k}`:'')};
// новая вещь с земли — в рюкзак, а выбранная вещь из рюкзака ложится на её место
function bagSwap(n,i){const o=S.obj[n];if(!o||o.k!=='loot'||o.L.t!=='gear')return;const old=S.bag.items[i];if(!old)return;
  S.bag.items[i]=o.L.it;S.obj[n]={k:'loot',L:{t:'gear',it:old}};floatTxt('+ '+o.L.it.name,RAR[o.L.it.r||0].c);say(Lt`Ты взял: ${o.L.it.name}. На земле осталось: ${old.name}.`);hud();save()}
// Окно «Что выбросить?» (владелец 2026-12-22): нажатие выбирает, долгое нажатие показывает карточку, вещь уходит только кнопкой «Выбросить»
function swapDlg(n,sel=-1){const o=S.obj[n];if(!o||o.k!=='loot')return;if(!S.bag.items[sel]||S.bag.items[sel].lk)sel=-1;
  dialog(Lx('Что выбросить?'),'<p>'+bagFullTxt()+'</p>'+Lx('<p>Выбери вещь: она останется лежать здесь, а новая ляжет в рюкзак. Подержи — рассмотреть. Под вещью — цена у торговца.</p>')
    +`<div class="slots swp">${S.bag.items.map((it,i)=>`<button data-sw="${i}" class="${i===sel?'on':''}${it.lk?' lk':''}"><canvas class="ic" width="104" height="104" data-ic="b:${i}" style="border-color:${RAR[it.r||0].c}"></canvas><small>${priceShort(it)}</small></button>`).join('')}</div>`,
    [[Lx('Выбросить'),()=>{if(S.obj[n]===o&&S.bag.items[sel]&&!S.bag.items[sel].lk)bagSwap(n,sel)},sel<0],[Lx('Отмена')]]);
  drawDlg();const B=$('#dB');let lp=0,T=0;const stop=()=>clearTimeout(T);
  B.onpointerdown=e=>{const b=e.target.closest('[data-sw]');stop();lp=0;if(!b)return;T=setTimeout(()=>{lp=1;itemCard('b:'+b.dataset.sw,()=>swapDlg(n,sel),1)},480)};
  B.onpointerup=B.onpointercancel=B.onpointerleave=stop;
  B.onclick=e=>{const b=e.target.closest('[data-sw]');if(lp){lp=0;return}if(!b||b.classList.contains('lk'))return;swapDlg(n,+b.dataset.sw)}}
// выбросить вещь из рюкзака рядом с героем (её можно поднять снова)
function bagDrop(i){const it=S.bag.items[i];if(!it||it.lk)return;S.bag.items.splice(i,1);spill(S.py*W+S.px,[{t:'gear',it}]);say(Lt`Ты выбросил: ${it.name}.`);hud();save()}
function bagHud(){const e=$('#bagN');if(!e)return;const rd=inRaid()&&S.bag;e.hidden=!rd;if(!rd)return;const f=bagFree()<=0;e.innerHTML=`${I('chest')}<b>${bagN()}/${bagCap()}</b>`;e.classList.toggle('full',f);e.title=bagLine()}

// Доска заказов: 3 заказа в убежище, каждый висит несколько вылазок.
// Засчитывается сделанное в вылазке, из которой ты вернулся живым: погиб — сделанное в этой вылазке пропало.
const ORD_LIFE=4,ordStart=()=>ordTick().forEach(q=>delete q._ping),ORDK=['kill','deep','elite','lchest','nopot'];
const r5=v=>Math.max(5,Math.round(v/5)*5);
function ordNew(skip){const o=S.home,b=holdF(),gf=GF(b),ks=ORDK.filter(k=>!skip.includes(k)&&(k!=='elite'||b>=2)),k=pick(ks),q={k,prog:0,exp:o.raids+(inRaid()?0:1)+ORD_LIFE-1,rw:{g:0,m:{}}};
  if(k==='kill'){const ms=MON.filter(m=>m.from<999&&m.from<=b&&(!m.to||m.to>=b));const m=pick(ms);q.id=m.id;q.need=R(4,7);q.rw.g=r5(18*q.need*gf)}
  else if(k==='deep'){q.dun=pick(ORDER);q.need=Math.max(2,b+R(0,1));q.rw.g=r5(160*GF(q.need));q.rw.it=Math.random()<.25}
  else if(k==='elite'){q.need=R(1,2);q.rw.g=r5(90*q.need*gf);q.rw.it=Math.random()<.25}
  else if(k==='lchest'){q.need=R(2,3);q.rw.g=r5(70*q.need*gf);q.min=Math.max(1,Math.ceil(b/2))} /* наименьший рубеж — половина закреплённого (holdF) на момент выдачи, потом не меняется (поиск лазеек, 2026-12-20: заказ закрывался на 1-м рубеже за награду по рекорду) */
  else{q.need=R(5,8);q.rw.g=r5(22*q.need*gf)}
  if(k==='deep'||k==='elite')q.rw.m=b>=3?{moon:1}:{scale:3};else q.rw.m={scale:R(2,4)};
  return q}
// заказ действует в вылазках до номера exp включительно (дома — для следующей вылазки, в вылазке — для текущей)
function ordTick(){const o=S.home;if(!o)return[];const cur=inRaid()?o.raids:o.raids+1,L=o.orders=(o.orders||[]).filter(q=>q.done||cur<=q.exp);
  while(L.length<3)L.push(ordNew(L.map(q=>q.k)));return L}
const monName=id=>(MON.find(m=>m.id===id)||{}).name||id;
function ordTxt(q){return q.k==='kill'?Lt`Победи «${monName(q.id)}» ×${q.need}`:q.k==='deep'?Lt`Спустись на ${q.need}-й рубеж: ${BIOMES[q.dun].name}`:q.k==='elite'?Lt`Победи элиту (золотой круг) ×${q.need}`:q.k==='lchest'?Lt`Открой запертые сундуки ×${q.need}`+(q.min>1?Lt` (с ${q.min}-го рубежа)`:''):Lt`За одну вылазку победи ${q.need} врагов, не выпив ни одного зелья`}
// сделанное в текущей вылазке для заказа q
function ordRaid(q){const v=S.oq;if(!v)return 0;return q.k==='kill'?(v.kill[q.id]||0):q.k==='elite'?v.elite:q.k==='lchest'?(v.lcf?v.lcf.filter(f=>f>=(q.min||0)).length:v.lchest):q.k==='deep'?(v.deep[q.dun]||0):(v.pot?0:v.kills)}
const ordSum=q=>q.k==='deep'||q.k==='nopot'?Math.max(q.prog,ordRaid(q)):q.prog+ordRaid(q);
function ordRw(q){const p=[Lt`${q.rw.g} зол.`];for(const k in q.rw.m)p.push(`${MATN[k][0].toLowerCase()} ×${q.rw.m[k]}`);if(q.rw.it)p.push(Lx('редкая вещь'));return p.join(' · ')}
// что-то в вылазке продвинуло заказ — короткая строка над картой
function ordPing(kinds){if(!S.oq||!S.home.orders)return;for(const q of S.home.orders){if(q.done||!kinds.includes(q.k))continue;const s=Math.min(q.need,ordSum(q)),was=q._ping||0;if(s<=was)continue;q._ping=s;
  const t=(s>=q.need?Lx('Заказ готов: '):Lx('Заказ: '))+ordTxt(q)+' '+(q.k==='deep'?Lt`рубеж ${s}/${q.need}`:`${s}/${q.need}`),c=s>=q.need?'#9fe0a0':'#e3d3a8';if(inRaid()&&typeof rToast==='function')rToast(t,c);else floatTxt(t,c);logNote(t,c)}}
// слабые для героя враги (серая метка) для заказов не считаются — иначе заказ закрывался бы на мелких рубежах
function oqKill(m,triv){const v=S.oq;if(!v)return;if(triv){if((S.home.orders||[]).some(q=>!q.done&&(q.k==='nopot'||(q.k==='kill'&&q.id===m.id))))floatTxt(Lx('Слабый враг — для заказа не в счёт'),'#c8c0b0');return}v.kill[m.id]=(v.kill[m.id]||0)+1;v.kills++;if(m.elite||m.deep||m.legend)v.elite++;ordPing(['kill','elite','nopot'])}
function oqChest(){const v=S.oq;if(!v)return;v.lchest++;const f=S.floor||0;(v.lcf||(v.lcf=[])).push(f);if((S.home.orders||[]).some(q=>!q.done&&q.k==='lchest'&&f<(q.min||0)))floatTxt(Lx('Мелкий рубеж — для заказа не в счёт'),'#c8c0b0');ordPing(['lchest'])}
function oqDeep(f){const v=S.oq;if(!v||!S.dun)return;v.deep[S.dun]=Math.max(v.deep[S.dun]||0,f);ordPing(['deep'])}
function oqPot(){if(S.oq&&!S.oq.pot){S.oq.pot=1;if((S.home.orders||[]).some(q=>q.k==='nopot'&&!q.done)){floatTxt(Lx('Заказ «без зелий» в этой вылазке сорван'),'#ff7a70');logNote(Lx('Заказ «без зелий» в этой вылазке сорван'),'#ff7a70')}}}
// вернулся живым: сделанное засчитывается; возвращает выполненные заказы
function ordApply(){const done=[];for(const q of ordTick()){delete q._ping;if(q.done)continue;q.prog=Math.min(q.need,ordSum(q));if(q.prog>=q.need){q.done=1;done.push(ordTxt(q))}}return done}
const ordLost=()=>(S.home.orders||[]).some(q=>!q.done&&ordRaid(q)>0);
function ordClaim(i,back){const o=S.home,q=(o.orders||[])[i];if(!q||!q.done)return;o.gold+=q.rw.g;const m=mats();for(const k in q.rw.m)m[k]=(m[k]||0)+q.rw.m[k];let it=null;
  if(q.rw.it){const p=itemPow(holdF());it=srcDo('ord',()=>makeItem(pick(['w','w','a','a','h','s','b']),Math.min(6,p),1,R(0,2),p));o.stash.push(it)}
  o.orders.splice(i,1);ordTick();save();renderHome();hud();
  dialog(Lx('Заказ выполнен'),Lt`<p>Награда: ${ordRw(q)}.</p>`+(it?Lt`<p>Вещь ${itemName(it)} — на складе.</p>`:'')+Lx('<p>На доске уже висит новый заказ.</p>'),[[Lx('Отлично'),back]])}
// заказы в окне «Герой» во время вылазки
function ordSheet(){if(!inRaid()||!S.home.orders)return '';const L=S.home.orders.filter(q=>!q.done);if(!L.length)return '';
  return `<p class="ctl">${Lx('Заказы (засчитаются, если вернёшься живым):')}</p><ul class="ordl">`+L.map(q=>`<li>${ordTxt(q)} — <b>${q.k==='deep'?Lt`рубеж ${Math.min(q.need,ordSum(q))}/${q.need}`:`${Math.min(q.need,ordSum(q))}/${q.need}`}</b></li>`).join('')+`</ul>`}
// сумка у торговца (пока кожевников нет): +2 места, надевается сразу, при гибели теряется
function sackHtml(){const h=H_(),o=S.home;return `<div class="row"><span class="rowi">${I('chest')}</span><div style="flex:1"><b>${Lx('Простая сумка')}</b><small>${Lx('+2 места в рюкзаке. Надевается сразу. При гибели теряется, как снаряжение.')}</small></div>`
  +(h.sack?`<span style="color:var(--dim)">${Lx('надета')}</span>`:`<button data-sack="1"${o.gold<SACK_G?' disabled':''}>${Lt`Купить · ${SACK_G}`}</button>`)+`</div>`}

// Цена находки (владелец 2026-12-22: навык «оценки» убран как лишняя механика): в подземелье видна та же цена, что даст торговец.
// Формула цены одна — itemVal; вилок, уровней навыка и «неизвестной цены» уникальных вещей больше нет.
function priceRow(it){return Lt`<dt>Цена у торговца</dt><dd>${itemVal(it)} золота</dd>`}
const priceShort=it=>String(itemVal(it));
