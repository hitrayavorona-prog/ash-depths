/* ---------- hero ---------- */
const H_=()=>S.hero;
const wAtk=()=>gsum('atk');
// надлом (правило поражения, 2026-12-14): все свойства надломленной вещи слабее на 30%, пока кузнец не починит
const CRACK_K=.7,crkK=it=>it&&it.crk?CRACK_K:1;
const gsum=k=>{const h=H_();return SLOTS.reduce((a,[sl])=>a+(h[sl]&&h[sl][k]||0)*crkK(h[sl]),0)};
const maxHp=()=>{const h=H_();return Math.round((40+stA('vit')*6+h.lvl*4+gsum('hp'))*(has('t_tough')?1.15:1)*(1+SP('hp'))*(1+.1*matSh().p)*(1-(inRaid()&&S.rs&&S.rs.hng||0)))};
// урон по стилю: ближний бой — от Силы, лук — от Ловкости, посох — от Разума
const pStat=()=>{const k=wKind();return k==='bow'||k==='dagger'?'agi':k==='staff'?'int':'str'};
// булава — «медленно, но тяжело» (пункт 3 блока экономики, 2026-12-17): удар ×1,2, иначе она — просто меч на 80% скорости
const MACE_K=1.2,power=()=>(2+(pStat()==='agi'?2*stA('agi')-5:stA(pStat()))*1.2+wAtk())*(wKind()==='mace'?MACE_K:1);
// заряды посоха: 6, +1 за ступень владения посохом (как стрелы у лука, но копятся сами). Разум сверх 5 усиливает зелья лечения (+2% за очко)
const maxChg=()=>6+mRank('staff');
const intK=()=>1; /* зелья больше не зависят от Разума (пункт 8, 2026-12-17): Разум растёт у всех — иначе сильные зелья у каждого; сильнее зелья — талант «Алхимик» */
const atkMin=()=>Math.round(power()*.85),atkMax=()=>Math.round(power()*1.15);
const armorPts=()=>Math.round(gsum('arm')*(1+SP('arm')));
// броня героя гасит урон врага (не больше 75%). Броня врага (защита ×4) гасит урон героя, но сильный удар пробивает её лучше:
// чем выше сила удара героя (power), тем меньше доля, которую срезает та же броня. Так бронированный враг на любой глубине срезает
// около половины урона, лёгкий — около трети. Полностью сквозь броню бьют только магия посоха и «Сокрушение» булавы
const ARM_PEN=.3;
/* формула брони (2026-12-20): K растёт с рубежом врага — обычный доспех своей глубины режет примерно как раньше, у лат запас сверху; потолок 85% */
const red=(a,f)=>{const K=25*Math.max(1,Math.pow((f||S.floor||1)/24,1.3));return Math.min(.85,a/(a+K))},redM=(a,p)=>a/(a+15+(p===undefined?power():p)*ARM_PEN);
/* Таланты (шаг 6а, макет v4 принят владельцем 2026-12-18): 6 школ × печать · отдача · боевой · вне боя + легендарный.
   Запись: [id, имя, описание, школа, вид]. Вид: seal — печать, pay — отдача, fight — боевой, out — вне боя, leg — легендарный (3 таланта школы). */
const SCHOOLS=[['fire',Lx('Огонь'),'#ff8a3a'],['blood',Lx('Кровь'),'#ff5a4a'],['shadow',Lx('Тень'),'#b08aff'],['steel',Lx('Сталь'),'#c8d2dc'],['veil',Lx('Пелена'),'#4fd8c8'],['order',Lx('Орден'),'#6aa4ff']];
const PERKS=[
 ['f_seal',Lx('Печать Огня'),Lx('Все твои приёмы поджигают врага на 3 с.'),'fire','seal'],['f_fan',Lx('Раздуть пламя'),Lx('По горящему врагу +25% урона, горит на 1 с дольше.'),'fire','pay'],['f_coal',Lx('Жар углей'),Lx('Убил горящего врага (не слабого) — факел +3 огня.'),'fire','fight'],['f_torch',Lx('Живое пламя'),Lx('Факел горит на 25% дольше.'),'fire','out'],['f_leg',Lx('Пепельный след'),Lx('За тобой 2 с тлеет пепел — враги на нём горят.'),'fire','leg'],
 ['b_seal',Lx('Печать Крови'),Lx('Все твои приёмы пускают кровь.'),'blood','seal'],['b_cup',Lx('Жажда'),Lx('Кровотечение врага лечит тебя.'),'blood','pay'],['b_bers',Lx('Берсерк'),Lx('Здоровье ниже половины: чем его меньше, тем сильнее удар (до +50%).'),'blood','fight'],['b_slay',Lx('Резня'),Lx('Каждое убийство — удары на 10% быстрее на 6 с, до 3 раз.'),'blood','fight'],['b_leg',Lx('Неутолимый'),Lx('Твоё убийство брызжет кровью: соседи убитого кровоточат.'),'blood','leg'],
 ['s_seal',Lx('Печать Тени'),Lx('Твои приёмы: враг растерян 2 с и промахивается через раз.'),'shadow','seal'],['s_dag',Lx('Беспощадность'),Lx('По беззащитному врагу +15% урона.'),'shadow','pay'],['s_step',Lx('Шаг в сторону'),Lx('Увернулся или ушёл из-под замаха «!» — два следующих удара крит.'),'shadow','fight'],['s_track',Lx('Следопыт'),Lx('Туман рассеивается на 2 клетки вокруг.'),'shadow','out'],['s_leg',Lx('Призрак'),Lx('Увернулся — на 1 с враги теряют тебя.'),'shadow','leg'],
 ['t_seal',Lx('Печать Стали'),Lx('Твои приёмы ломают броню; сломанная держится дольше.'),'steel','seal'],['t_anvil',Lx('Наковальня'),Lx('Враг отлетел в стену или в другого — оглушён на 1 с.'),'steel','pay'],['t_stand',Lx('Стойка'),Lx('Шагнул и встал на 1 с — следующий удар по тебе −40%.'),'steel','fight'],['t_tough',Lx('Закалка'),Lx('Здоровье +15%.'),'steel','out'],['t_leg',Lx('Бастион'),Lx('Простоял 2 с и выдержал удар — следующий твой удар даёт волну с отбросом.'),'steel','leg'],
 ['v_seal',Lx('Печать Пелены'),Lx('Приёмы ставят метку: следующий удар по врагу +40%.'),'veil','seal'],['v_reap',Lx('Жатва'),Lx('Удар метки убил — метка прыгает на соседа и растёт (до 3 раз).'),'veil','pay'],['v_alch',Lx('Алхимик'),Lx('Зелья лечат 60% вместо 40%.'),'veil','fight'],['v_luck',Lx('Благосклонность'),Lx('+1 к броску кубика у сундука.'),'veil','out'],['v_leg',Lx('Второе дыхание'),Lx('Раз за вылазку смертельный удар оставляет 1 здоровья и 2 с защиты.'),'veil','leg'],
 ['o_seal',Lx('Печать Ордена'),Lx('Твои приёмы перезаряжаются на 25% быстрее.'),'order','seal'],['o_link',Lx('Связка'),Lx('После приёма следующий удар +30%.'),'order','pay'],['o_first',Lx('Первый в строю'),Lx('Первый приём в новом бою перезаряжается вдвое быстрее.'),'order','fight'],['o_pack',Lx('Запасливый'),Lx('+1 место в рюкзаке.'),'order','out'],['o_leg',Lx('Мастер приёмов'),Lx('2 разных приёма за 6 с — следующий приём усилен.'),'order','leg']];
/* С чем сочетается талант (решение круга 2, п. 10): одна строка на карточке выбора. [виды оружия ('shield' — щит), таланты-пары] */
const TSYN={f_seal:[['bow','staff'],['f_fan','f_coal','f_leg']],f_fan:[['staff','bow'],['f_seal']],f_coal:[['bow','staff'],['f_seal','f_torch']],f_torch:[[],['f_coal']],f_leg:[['bow'],['f_seal','f_fan']],
 b_seal:[['axe','dagger'],['b_cup','b_leg']],b_cup:[['axe','dagger'],['b_seal','b_bers']],b_bers:[['axe','dagger'],['b_cup']],b_slay:[['dagger','axe'],['b_bers']],b_leg:[['axe'],['b_seal','b_cup']],
 s_seal:[['mace','dagger'],['s_dag']],s_dag:[['dagger','mace','bow'],['s_seal']],s_step:[['sword','dagger'],['s_leg','s_dag']],s_track:[[],[]],s_leg:[['dagger'],['s_step']],
 t_seal:[['axe','mace'],[]],t_anvil:[['sword','axe','mace','shield'],['t_leg']],t_stand:[['sword','axe','mace','shield'],['t_leg']],t_tough:[[],['t_stand']],t_leg:[['sword','mace','shield'],['t_anvil','t_stand']],
 v_seal:[['axe','bow'],['v_reap']],v_reap:[['axe'],['v_seal']],v_alch:[[],[]],v_luck:[[],[]],v_leg:[[],[]],
 o_seal:[['staff','shield'],['o_link','o_leg']],o_link:[['sword','staff'],['o_seal']],o_first:[['staff'],['o_leg']],o_pack:[[],[]],o_leg:[['staff','shield'],['o_seal','o_first']]};
const PKV=1; // версия талантов: старые герои (без tv) получают все выборы обратно один раз
const perkOf=id=>PERKS.find(p=>p[0]===id);
// действует только одна печать — выбранная (h.seal), и только если талант взят
const sealOn=id=>{const h=H_();return !!h&&h.seal===id&&has(id)};
const has=k=>!!(S&&S.hero&&(S.hero.perks||[]).includes(k));
const gm=v=>Math.round(v*(1+RB('gold'))*coinK((S&&S.floor)||1));
const MAST=[['sword',Lx('Меч'),Lx('крит'),Lx('+4% к шансу крита')],['axe',Lx('Топор'),Lx('кровотечение'),Lx('шанс кровотечения 8%')],['mace',Lx('Булава'),Lx('оглушение'),Lx('шанс оглушить 6%')],['bow',Lx('Лук'),Lx('дальность'),Lx('+1 клетка дальности')],['staff',Lx('Посох'),Lx('заряды'),Lx('+1 заряд')],['dagger',Lx('Кинжал'),Lx('врасплох'),Lx('+0,5 к удару врасплох')],['shield',Lx('Щит'),Lx('блок'),Lx('+4% к блоку')]];
const MSTEP=[5,15,35,70]; // старые ступени (только для пересчёта сохранений)
// владение: 30 уровней на вид оружия и щит. Опыт — за победы, по силе врага. +1% урона за уровень оружия;
// постоянный бонус (крит / кровотечение / оглушение / блок) — на 10, 20 и 30 уровнях; приёмы — на 5, 15, 25.
// опыт до следующего уровня: первые 5 уровней быстрые (2,3,4,5,6 — всего 20: первый приём за 1–2 вылазки с одним оружием), дальше 10+4·уровень
// очки мастерства на уровень. Темп, шаг 2 (2026-12-17): до 10-го как было (быстрое начало — новичку и булаве), с 10-го +28 за каждый следующий — 30-й к ~100-й вылазке у бота
const MXN=l=>l<5?2+l:10+4*l+28*Math.max(0,l-10),MXN1=l=>l<5?2+l:10+4*l,MXN2=l=>l<5?2+l:10+4*l+18*(l-5),MXMAX=30,MXV=3; // MXN1 — кривая до темпа, MXN2 — утренняя (выложена 2026-12-17, дорожала с 5-го): только для пересчёта сохранений
const mxTot=l=>{let s=0;for(let i=0;i<l;i++)s+=MXN(i);return s};
const mLvl=k=>{let x=((H_().mx||{})[k])||0,l=0;while(l<MXMAX&&x>=MXN(l)){x-=MXN(l);l++}return l};
const mXp=k=>{const l=mLvl(k);return l>=MXMAX?[1,1]:[(((H_().mx||{})[k])||0)-mxTot(l),MXN(l)]};
const mRank=k=>{const l=mLvl(k);return l>=30?3:l>=20?2:l>=10?1:0};
// опыт владения за победу: слабые (серая метка) — ничего, опасные — больше; элита ×2, Страж и легенда ×5
// догоняющее владение: оружие, что отстаёт от твоего лучшего больше чем на 5 уровней, учится втрое быстрее — новое оружие не наказание
const MX_CATCH=3,mxCatch=k=>k!=='shield'&&mLvl(k)<Math.max(...WK.map(mLvl))-5?MX_CATCH:1;
const mxGainOf=(m,triv)=>{if(triv)return 0;const q=danger(m,true).q0;let g=q>=3?2:q>=1.6?3:q>=1?5:8;if(m.elite)g*=2;if(m.boss||m.legend)g*=5;return g};
const WK=['sword','axe','mace','bow','staff','dagger'];
// щит в левой руке (там может быть и второй кинжал)
const hasShield=()=>{const s=H_().shield;return !!s&&s.type==='s'};
const wKind=()=>{const w=H_().weapon;return w?WK[w.v||0]:null};
const blk=()=>gsum('blk')+(hasShield()?SP('blk')+mRank('shield')*4:0);
const crit=()=>Math.min(.5,.05+stA('agi')*.01+(wKind()==='sword'?mRank('sword')*.04:0));
/* доли материала на герое: доспех ½, шлем ¼, обувь ¼ (комплект не обязателен). Ткань: приёмы бьют сильнее и быстрее перезаряжаются;
   кожа: уворот сверх потолка 30%; латы: +10% здоровья. Щит: баклер — приёмы щита быстрее, башенный — медленнее */
const MSH={armor:.5,helmet:.25,boots:.25};
const matSh=()=>{const h=H_(),o={c:0,l:0,p:0};for(const k in MSH){const m=itMat(h[k]);if(m)o[m]+=MSH[k]}return o};
const shKind=()=>hasShield()?itSk(H_().shield):null;
const clothK=()=>1+.2*matSh().c;
const dodge=()=>Math.min(.3,.03+stA('agi')*.008)+.12*matSh().l;
// опыт на уровень; темп, шаг 2б (2026-12-17): после 20-го каждый уровень ещё на 6% дороже предыдущего — у бота 40-й уровень к ~55–65-й вылазке (было ~25–40)
const XP_F=20,XP_G=1.06,need=l=>Math.round((18*l+4*l*l)*Math.pow(XP_G,Math.max(0,l-XP_F)));
// уровни, на которых даётся талант (было: каждый 3-й — все 9 к 27-му, у бота к ~20-й вылазке)
const PERK_LV=[3,6,9,12,15,20,26,33,40];
const SKILLS=[
  {id:'power',name:Lx('Мощный удар'),lvl:2,cd:12,info:Lx('двойной урон')},
  {id:'guard',name:Lx('Оборона'),lvl:4,cd:20,info:Lx('−70% урона по тебе, слабый удар')},
  {id:'bleed',name:Lx('Рваная рана'),lvl:6,cd:30,info:Lx('удар и кровотечение на 3 хода')}
];
function newHero(){return{lvl:1,xp:0,str:5,agi:5,vit:5,int:5,pts:0,sa:1,hp:0,potions:0,weapon:null,armor:null,shield:null,helmet:null,boots:null,kills:0,perks:[],perkPts:0,pkv:PKV,mast:{},mx:{},mxv:MXV}}
const newHome=()=>({gold:20,food:3,potions:2,oil:2,picks:3,stash:[],raids:0,saved:0,lost:0,best:0,th15:1});
const inRaid=()=>S&&S.mode==='raid';
const score=it=>((it.atk||0)*3+(it.arm||0)*2+(it.hp||0)/2+(it.blk||0)/2+(it.flee||0)/3)*crkK(it);
const itemVal=it=>Math.round(score(it)*1.7*(RAR[it.r||0].v/RAR[it.r||0].k));
const itemName=(it,bare)=>`<span style="color:${setOf(it)?SETS[it.sf].c:RAR[it.r||0].c}">${it.name}${it.up?' +'+it.up:''}</span>${it.crk&&!bare?` <small style="color:#ff7a70">${Lx('надломлено')}</small>`:''}`;
const itemTxt=(it,c=x=>Math.round(x*crkK(it)))=>[it.crk?Lx('надломлено: −30%'):'',it.r>=2?baseName(it).toLowerCase():'',it.r?RAR[it.r].n:'',it.atk?Lt`урон +${c(it.atk)}`:'',it.arm?Lt`броня ${c(it.arm)}`:'',it.hp?Lt`здоровье +${c(it.hp)}`:'',it.blk?Lt`блок ${c(it.blk)}%`:'',it.flee?Lt`побег +${c(it.flee)}%`:''].filter(Boolean).join(' · ');
// двуручное оружие (it.th) занимает обе руки: со щитом не носится. Сравнение учитывает, что придётся снять вторую руку
const isTH=it=>!!(it&&it.type==='w'&&it.th);
// мощь вещи — одно число «насколько вещь сильна» (замечание владельца 2026-12-15: непонятно, что носить и что улучшать)
const pow=it=>it?Math.round(score(it)):0;
// с чем сравнивать вещь a: надетое в её слоте (двуручное — вместе со щитом, щит при двуручном — вместе с оружием)
const cmpBase=(a,b)=>{const h=H_();let s=b?score(b):0;if(isTH(a)&&h.shield)s+=score(h.shield);if(a.type==='s'&&isTH(h.weapon))s+=score(h.weapon);if(a.type==='w'&&!isDag(a)&&isDag(h.shield))s+=score(h.shield);return s};
// «лучше» — только внутри своего вида оружия: посох, меч, лук играются по-разному и у каждого своё владение, сменить вид — решение игрока
const otherKind=(a,b)=>!!(a&&b&&a.type==='w'&&b.type==='w'&&(a.v||0)!==(b.v||0));
const better=(a,b)=>{if(otherKind(a,b))return false;const s=cmpBase(a,b);return s===0||score(a)>s};
// мощь героя — сумма мощи надетого: «▲+5» на вещи поднимет это число ровно на 5
const heroPow=()=>{const h=H_();return SLOTS.reduce((t,[k])=>t+pow(h[k]),0)};
const powB=it=>''; /* шаг 2: мощь отдельной вещи убрана (сравнение — по свойствам); общая мощь героя в шапке — до шага 7 */
// какие слоты придётся освободить, чтобы надеть вещь (свой слот и, если мешает, вторую руку)
// side='shield' — кинжал в левую руку (только если в правой тоже кинжал); оружие не-кинжал выгоняет кинжал из левой руки
function handOff(it,side){const h=H_(),sl=side||slotOf(it.type),L=[];if(h[sl])L.push(sl);if(isTH(it)&&h.shield)L.push('shield');if(it.type==='s'&&isTH(h.weapon))L.push('weapon');
  if(sl==='weapon'&&!isDag(it)&&isDag(h.shield)&&!L.includes('shield'))L.push('shield');return L}
const canOff=it=>isDag(it)&&isDag(H_().weapon);
// после снятия: кинжал из левой руки переходит в пустую правую
function fixHands(){const h=H_();if(isDag(h.shield)&&!h.weapon){h.weapon=h.shield;h.shield=null}}
// надеть вещь; всё снятое отдаётся в put (рюкзак, склад или земля). Возвращает список снятого
function wear(it,put,side){delete it.nw;if(S&&S.rst&&inRaid()&&slotOf(it.type)==='weapon')S.rst.sw++; /* статистика: смена оружия в вылазке */if(side==='shield'&&!canOff(it))side=null;const h=H_(),sl=side||slotOf(it.type),old=maxHp(),off=handOff(it,side).map(k=>{const x=h[k];h[k]=null;return x});h[sl]=it;off.forEach(put);
  h.hp=inRaid()?Math.min(maxHp(),h.hp):maxHp();return off} /* в вылазке смена вещей не лечит (аудит 2026-12-20: снять-надеть броню прибавляло здоровье без конца); дома — полное */
/* Рост героя (пункт 8 блока экономики, решение владельца 2026-12-17): характеристики растут сами — +1 к каждой за уровень, ручных очков нет.
   Замер ботом (a1y): темп и провалы как у прежнего бота; поэтому зелья не от Разума, рюкзак — от уровня, лук и кинжал берут от Ловкости урон вдвое. */
const ST_UP=1,STK=['str','agi','int','vit'];
function stUp(h){STK.forEach(k=>h[k]=(h[k]||5)+ST_UP)}
function migrate(h){
  if(h.str===undefined){Object.assign(h,{str:5,agi:5,vit:5,pts:(h.lvl-1)*3});delete h.baseHp;delete h.bMin;delete h.bMax}
  if(h.int===undefined)h.int=5; // «Разум» (посох) появился позже: у всех начинается с 5, как остальные
  if(!h.sa){h.sa=1;h.str=h.agi=h.int=h.vit=5+((h.lvl||1)-1)*ST_UP;h.pts=0} /* характеристики растут сами (пункт 8): старым сохранениям — по уровню, свободные очки сгорают */
  // старое мастерство (число побед, 4 ступени) → уровни владения: ступень = 5 уровней, накопленное не пропадает
  if(!h.mx){h.mxv=MXV;h.mx={};const M=h.mast||{};for(const[k]of MAST){const x=M[k]||0;let r=0;while(r<4&&x>=MSTEP[r])r++;const a=r?MSTEP[r-1]:0,b=MSTEP[r]||a,fr=r<4&&b>a?(x-a)/(b-a):0;h.mx[k]=mxTot(Math.min(20,r*5+Math.floor(fr*5)))}}
  return h;
}

