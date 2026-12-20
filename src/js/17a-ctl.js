/* ---------- раскладка управления (блок «Управление», 2026-12-20) ----------
   'old' — прежняя: поле ходьбы в углу, приёмы дугой вокруг него.
   'one' — одной рукой: поле лежит там, где палец отдыхает сам (на дуге от угла), и встаёт под палец при касании рядом;
           приёмы и зелье — на внешней дуге по ходу пальца, палец их не закрывает.
   'two' — двумя руками (2026-12-20): поле слева под левым большим пальцем; справа ровная дуга из четырёх приёмов, зелье отдельно внутри дуги.
   CTL.h — высота: весь блок выше на столько pt (у всех разные руки и телефоны).
   CTL.x — сдвиг всего блока влево, к середине экрана (проба: середина выглядит ровнее и годится обеим рукам, но зелье дальше от пальца).
   С 2026-12-20 у всех по умолчанию 'one'; 'old' в меню нет. Числа — предположение, подбираем на телефоне. */
const CTL_PROTO=!!window.__ctlProto,CTL_KEY=CTL_PROTO?'ashdepths_ctl_proto':'ashdepths_ctl';
const CTL=Object.assign({m:'one',h:0,x:0,r:110,a:1,l:0,hs:1,k:{}},(()=>{try{return JSON.parse(localStorage.getItem(CTL_KEY))||{}}catch(e){return{}}})());
/* «Прежняя» убрана из меню (владелец 2026-12-20): по умолчанию «Одной рукой»; у кого была «Прежняя» — переводим. Код раскладки 'old' оставлен — вернуть одной правкой. */
if(CTL.m==='old')CTL.m='one';
/* значок смены рук слева от ≡ (ChatGPT + владелец 2026-12-20): одно нажатие — «одной рукой» ↔ «двумя руками», бой не останавливается.
   На значке — раскладка, НА КОТОРУЮ переключит. У каждой раскладки своя высота и веер (CTL.k). Палец держит поле — смена после отпускания.
   Скрыть — ≡ → «Управление» (CTL.hs). Долгого нажатия нет: скрытый жест никто не найдёт. */
const HAND1='<path d="M1 6h2v3H1zM3 2h1v4H3zM5 1h1v5H5zM7 2h1v4H7zM9 3h1v4H9zM3 6h7v4H3zM4 10h5v1H4z"/>';
function ctlHandDraw(){const b=$('#rHand');if(!b)return;b.hidden=!CTL.hs;const two=CTL.m==='one';
  b.innerHTML=`<svg viewBox="0 0 ${two?22:12} 12" fill="#e6c06a">${two?`<g transform="translate(22,0) scale(-1,1)">${HAND1}</g><g>${HAND1}</g>`:HAND1}</svg>`;
  b.setAttribute('aria-label',two?Lx('Двумя руками'):Lx('Одной рукой'))}
let ctlPend=false;
function ctlSwitch(){if(padP!==null){ctlPend=true;return}ctlPend=false;CTL.k[CTL.m]={h:CTL.h,r:CTL.r};CTL.m=CTL.m==='two'?'one':'two';const s=CTL.k[CTL.m];if(s){CTL.h=s.h;CTL.r=s.r}
  ctlSave();ctlPlace();ctlHandDraw();ctlBarDraw();if(typeof rToast==='function')rToast(CTL.m==='two'?Lx('Двумя руками'):Lx('Одной рукой'))}
function ctlPendGo(){if(ctlPend)setTimeout(ctlSwitch,0)}
const ctlSave=()=>{try{localStorage.setItem(CTL_KEY,JSON.stringify(CTL))}catch(e){}};
// «одной рукой»: поле — в ONE.f[0] pt от угла телефона под углом ONE.f[1]° (угол телефона ниже края игры на pv pt — полоска iPhone);
// зелье и приёмы — тесным веером вокруг поля (радиус CTL.r от его центра, между кнопками 12 pt): зелье слева, приёмы 1–4 вверх и направо.
// Защитный приём щита (4-й) выходит справа сверху от поля — туда палец попадает одним поворотом.
const ONE={pv:34,f:[190,48]};
const ctlPol=([r,a])=>[r*Math.cos(a*Math.PI/180),r*Math.sin(a*Math.PI/180)-ONE.pv];
// центр элемента: [от правого края, от низа поля игры]; i — место на веере (0 — зелье, 1–4 — приёмы)
function ctlFan(i){const[fx,fy]=ctlPol(ONE.f),R=CTL.r,th=i*2*Math.asin(34/R);return[fx+R*Math.cos(th),fy+R*Math.sin(th)]}
/* «двумя руками» (схема ChatGPT, правки владельца 2026-12-20): поле — 70 pt от левого края, 117 pt от низа; четыре приёма — ровной дугой вокруг
   невидимого центра (43 pt от правого края, 74 pt от низа), радиус r+27 (137), шаг — чтобы между кнопками 56 pt было 8 pt; снизу слева вверх направо,
   защита щита — наверху. Зелье отдельно, внутри дуги (86 pt от правого края, 94 от низа); «Вспышка» (плашка 96×44) — под зельем. Размеры в pt, не в % экрана. */
const TWO={f:[70,117],c:[40,70],brk:[60,44]};
function ctlTwo(k,i){const vw=($('#view')&&$('#view').clientWidth)||390;if(k==='f')return[vw-TWO.f[0],TWO.f[1]];if(k==='brk')return TWO.brk;
  const R=CTL.r+10,st=2*Math.asin(32/R);if(k==='pot'){const t=Math.PI/2-1.5*st,d=R-62;return[TWO.c[0]+d*Math.cos(t),TWO.c[1]+d*Math.sin(t)]}const th=Math.PI/2-(3-i)*st;return[TWO.c[0]+R*Math.cos(th),TWO.c[1]+R*Math.sin(th)]}
/* зеркало для левшей (2026-12-20): CTL.l — вся раскладка отражена слева направо. Места считаются как для правой руки, затем «от правого края» → «от левого». */
const ctlVw=()=>($('#view')&&$('#view').clientWidth)||390;
function ctlC(k,i){const c=ctlC0(k,i);if(CTL.l)c[0]=ctlVw()-c[0];return c}
function ctlC0(k,i){const one=CTL.m==='one';let c;
  if(CTL.m==='two'){c=ctlTwo(k,i);return[Math.round(c[0]),Math.round(c[1]+CTL.h)]}
  if(k==='f')c=one?ctlPol(ONE.f):[52,52];
  else if(k==='pot')c=one?ctlFan(0):[176,52];
  else if(k==='brk'){if(one){const[fx,fy]=ctlPol(ONE.f);c=[fx+CTL.r+53,Math.max(26,fy-67)]}else c=[256,120]}
  else if(one)c=ctlFan(i+1);
  else{const[r,b]=i<3?arcPos(i+1):[218,24];c=[r+28,b+28]}
  return[Math.round(c[0]+CTL.x),Math.round(c[1]+CTL.h)]}
// «одной рукой»: блок кнопок стоит выше — картинку поднимаем на клетку, чтобы под кнопками не прятались враги рядом с героем
/* сколько снизу занято полем ходьбы и зельем — стрелки-указатели встают выше */
function ctlArrowBot(){try{return Math.max(ctlC('f')[1]+46,ctlC('pot')[1]+28)+14}catch(e){return 170}}
const ctlCamY=()=>CTL.m!=='old'?CS:0;
const padHome=()=>{const[r,b]=ctlC('f');atkB.style.right=(r-46)+'px';atkB.style.bottom=(b-46)+'px'};
function ctlPlace(){padHome();atkB.classList.toggle('nk',CTL.m!=='old');snap=true;const q=$('#qpot'),[pr,pb]=ctlC('pot');q.style.right=(pr-28)+'px';q.style.bottom=(pb-28)+'px';
  const A=$('#ammo'),[fr,fb]=ctlC('f');A.style.right=fr+'px';A.style.bottom=(fb+34)+'px';
  tkSig='';if(S&&S.obj&&inRaid())techUi()}
/* адаптивная прозрачность (идея владельца, 2026-12-20): поднятый блок кнопок заходит на карту, поэтому пока врагов не видно — он полупрозрачный
   и карта видна сквозь него. Враг на виду (ещё до того, как заметил героя: засада кинжалом и выстрел по спящему — тоже бой), погоня, круг Стража
   или мало здоровья — всё яркое, и ещё 1,5 с после: на уклонениях кнопки не мигают. Места, размеры и нажатия не меняются. */
let ctlDimT=0,ctlDimN=0;
function ctlDimTick(now){if(now<ctlDimN)return;ctlDimN=now+150;let hot=true;
  if(CTL.a&&(CTL.m!=='old'||CTL.h>0)&&inRaid()&&S.obj&&!S.surf){hot=CH().length>0||arOn()||lowHp();
    if(!hot)for(let n=0;n<W*H;n++){const o=S.obj[n];if(o&&o.k==='mon'&&S.seen[n]===2&&onScr(n)){hot=true;break}}}
  if(hot)ctlDimT=now+1500;$('#view').classList.toggle('cdim',now>=ctlDimT)}
/* плавающий джойстик: палец коснулся поля или карты рядом с ним — поле встаёт под палец; кнопки приёмов неподвижны.
   Короткое касание карты в этой зоне без движения остаётся обычным тапом (идти, выбрать врага). */
/* промах мимо кнопки (видео Мины 2026-12-20): палец толще кнопки — касание у края щита уходило на карту, поле ходьбы прыгало под палец и закрывало щит,
   герой шагал вместо Отбива. Касание карты в 18 pt от края видимой кнопки (приём, «Вспышка», зелье), если оно ближе к ней, чем к краю поля, — нажатие этой кнопки: срабатывает при отпускании рядом с ней. */
const NEAR_PAD=18;
function ctlNear(x,y){if(!inRaid())return null;let best=null,bd=NEAR_PAD;if(!atkB.hidden){const r=atkB.getBoundingClientRect();bd=Math.min(bd,Math.hypot(x-(r.left+r.right)/2,y-(r.top+r.bottom)/2)-atkB.offsetWidth/2)} /* ближе к краю поля ходьбы — касание его */for(const el of[...document.querySelectorAll('#tkB button'),$('#qpot')]){if(!el||el.hidden||el.disabled||!el.offsetWidth)continue;
  const r=el.getBoundingClientRect(),d=Math.hypot(x-(r.left+r.right)/2,y-(r.top+r.bottom)/2)-el.offsetWidth/2;if(d<bd){bd=d;best=el}}return best}
function ctlNearFire(el){const root=el.closest('#tkB')||el;if(root._fire)root._fire(el.dataset.t||'1')}
const PAD_ZONE=105,padSt={n:0,x:0,y:0};let padFl=false;
function padMove(e){const v=$('#view').getBoundingClientRect(),x=Math.max(v.left+46,Math.min(v.right-46,e.clientX)),y=Math.max(v.top+46,Math.min(v.bottom-46,e.clientY));
  atkB.style.right=Math.round(v.right-x-46)+'px';atkB.style.bottom=Math.round(v.bottom-y-46)+'px';padFl=true;padSt.n++;padSt.x+=CTL.l?e.clientX-v.left:v.right-e.clientX;padSt.y+=v.bottom-e.clientY;ctlInfo()}
function padFloat(e){if(CTL.m==='old'||atkB.hidden||padP!==null||busy())return false;const v=$('#view').getBoundingClientRect(),[cr,cb]=ctlC('f');
  if(Math.hypot(e.clientX-(v.right-cr),e.clientY-(v.bottom-cb))>PAD_ZONE)return false;padP=e.pointerId;atkB.classList.add('dr');padMove(e);padSet(e);return true}
/* --- проба: полоска настройки поверх игры и герой с четырьмя приёмами (только на закрытой пробной странице) --- */
const ctlMm=v=>Math.round(v/6.4);
function ctlInfo(){const e=$('#ctlInf');if(e)e.textContent=padSt.n?(CTL.l?Lt`палец ложится: ${ctlMm(padSt.x/padSt.n)} мм от левого края, ${ctlMm(padSt.y/padSt.n)} мм от низа игры`:Lt`палец ложится: ${ctlMm(padSt.x/padSt.n)} мм от правого края, ${ctlMm(padSt.y/padSt.n)} мм от низа игры`):Lx('походи — здесь появится, куда ложится палец')}
function ctlBar(){let b=$('#ctlBar');if(!b){b=document.createElement('div');b.id='ctlBar';$('#view').append(b);
    b.addEventListener('click',e=>{const a=e.target.closest('[data-c]');if(!a)return;const c=a.dataset.c;if(c==='x'){b.hidden=true;return}
      if(c==='up')CTL.h=Math.min(160,CTL.h+10);if(c==='dn')CTL.h=Math.max(0,CTL.h-10);if(c==='lf')CTL.x=Math.min(120,CTL.x+10);if(c==='rt')CTL.x=Math.max(0,CTL.x-10);if(c==='in')CTL.r=Math.max(98,CTL.r-4);if(c==='out')CTL.r=Math.min(130,CTL.r+4);if(c==='al')CTL.a=CTL.a?0:1;if(c==='lh')CTL.l=CTL.l?0:1;if(c==='hs')CTL.hs=CTL.hs?0:1;if((c==='one'||c==='two')&&c!==CTL.m){CTL.k[CTL.m]={h:CTL.h,r:CTL.r};CTL.m=c;const s=CTL.k[c];if(s){CTL.h=s.h;CTL.r=s.r}}if(c==='z'){CTL.h=CTL.x=0;CTL.r=110;padSt.n=padSt.x=padSt.y=0}ctlSave();ctlPlace();ctlBarDraw();ctlHandDraw()})}
  b.hidden=false;ctlBarDraw()}
function ctlBarDraw(){const b=$('#ctlBar');if(!b)return;b.innerHTML=`<div><button data-c="one" class="${CTL.m==='one'?'on':''}">${Lx('Одной рукой')}</button><button data-c="two" class="${CTL.m==='two'?'on':''}">${Lx('Двумя руками')}</button><button data-c="x" aria-label="${Lx('Закрыть')}">✕</button></div>
<div><button data-c="dn">▼ ${Lx('ниже')}</button><b>${Lx('высота')} +${CTL.h}</b><button data-c="up">▲ ${Lx('выше')}</button><button data-c="z">${Lx('сброс')}</button></div>${CTL.m!=='two'?(CTL.l?`<div><button data-c="rt">◄ ${Lx('левее')}</button><b>${Lx('вправо')} +${CTL.x}</b><button data-c="lf">${Lx('правее')} ►</button></div>`:`<div><button data-c="lf">◄ ${Lx('левее')}</button><b>${Lx('влево')} +${CTL.x}</b><button data-c="rt">${Lx('правее')} ►</button></div>`):''}<div><button data-c="lh" class="${CTL.l?'on':''}">${CTL.l?Lx('для левой руки: да'):Lx('для левой руки: нет')}</button><button data-c="hs" class="${CTL.hs?'on':''}">${CTL.hs?Lx('значок смены рук: да'):Lx('значок смены рук: нет')}</button></div>${CTL.m!=='old'?`<div><button data-c="in">${Lx('кнопки ближе')}</button><b>${Lx('веер')} ${CTL.r}</b><button data-c="out">${Lx('кнопки дальше')}</button></div>`:''}${CTL.m!=='old'||CTL.h>0?`<div><button data-c="al" class="${CTL.a?'on':''}">${CTL.a?Lx('прозрачные без врагов: да'):Lx('прозрачные без врагов: нет')}</button></div>`:''}<p id="ctlInf"></p>`;ctlInfo()}
// один раз говорим тестеру, где сменить раскладку (на пробной странице не нужно — там она уже включена)
function ctlTip(){if(CTL_PROTO||!inRaid()||!S.home||S.home.ctlTip)return;S.home.ctlTip=1;hint(Lx('Пробуем новую раскладку кнопок: меню ≡ → «Управление». Там же высота и сдвиг.'),Lx('новая раскладка: меню ≡ → «Управление»'))}
// герой для пробы: 14-й уровень, всё владение 30 (четыре приёма у меча со щитом), зелья, 6-й рубеж
function ctlHero(){const go=()=>{['#load','#dlg'].forEach(s=>$(s).hidden=true);const h=H_(),L=14;
    Object.assign(h,{lvl:L,xp:0,str:5+(L-1)*ST_UP,agi:5+(L-1)*ST_UP,int:5+(L-1)*ST_UP,vit:5+(L-1)*ST_UP,pts:0,perks:[],perkPts:0,offer:[],seal:null});S.home.lvShown=L;
    h.mx={};MAST.forEach(([k])=>h.mx[k]=mxTot(30));S.home.best=Math.max(S.home.best||0,8);admGo(S.dun||pick(ORDER),6);
    const put=x=>S.bag.items.push(x);admArm('w0');admArm('s');['h','a','b'].forEach(k=>wear(makeItem(k,3,1,0,3),put));S.bag.items=[];
    h.potions=potMax();h.hp=maxHp();S.torch=100;try{localStorage.setItem(CTL_KEY+'_hero','1')}catch(e){}save();hud();mfBtn();ctlPlace();ctlBar();
    say('Проба управления: меч, щит и четыре приёма. Настройка — полоска сверху; вернуть её — меню ≡ → «Управление».')};
  if(!inRaid()){$('#dlg').hidden=true;quickDun();return setTimeout(go,80)}go()}
if(CTL_PROTO){const t=setInterval(()=>{if(!S||!S.hero||!S.home||!$('#title').hidden||!$('#load').hidden||!$('#dlg').hidden)return;clearInterval(t);
    let was=false;try{was=!!localStorage.getItem(CTL_KEY+'_hero')}catch(e){}if(was)return;
    dialog('Проба управления','<p>Дать героя с мечом, щитом и четырьмя приёмами и сразу отправить в подземелье?</p>',[['Да, в бой',ctlHero],['Нет, играю сам']])},400)}
setTimeout(()=>{ctlPlace();ctlHandDraw()},0);
