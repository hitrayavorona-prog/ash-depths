/* ---------- generation ---------- */
function carve(t,a,b){
  let x=a.cx,y=a.cy;
  const sx=()=>{while(x!==b.cx){x+=Math.sign(b.cx-x);t[y*W+x]=0}};
  const sy=()=>{while(y!==b.cy){y+=Math.sign(b.cy-y);t[y*W+x]=0}};
  if(Math.random()<.5){sx();sy()}else{sy();sx()}
}
function bfs(t,s){
  const d=new Array(W*H).fill(-1);d[s]=0;const q=[s];
  for(let i=0;i<q.length;i++){const c=q[i],x=c%W,y=(c/W)|0;
    for(const[dx,dy]of D4){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const n=ny*W+nx;if(t[n]||d[n]>=0)continue;d[n]=d[c]+1;q.push(n)}}
  return d;
}
// золото по глубине: на 1–2 рубежах мало, дальше растёт плавно (раньше — просто × номер рубежа, и вместе с числом врагов выходило слишком круто)
const GF=f=>.6+.45*(Math.max(1,f)-1);
// после 5-го рубежа монеты вылазки и цена стрел растут «корнем»: на 20-м ~половина прежнего роста, на 100-м ~четверть (решение 2026-12-16)
const GFR=f=>f<=5?GF(f):Math.sqrt(GF(f)*GF(5)),coinK=f=>GFR(f)/GF(f);
/* кланы (решение владельца 2026-12-15, docs/enemies.md): подземелье — владения клана. Клан даёт роли (MON) свой облик и имя;
   числа, поведение и случайность — от роли, баланс не меняется. sk — рисунок, name — имя, lore — для бестиария */
const CLAN={crypt:{bat:{sk:'gob',name:Lx('Гоблин-трупоед'),lore:Lx('Мелкая падаль клана шаманов: гложет кости в склепах и первой бежит на запах свежей крови.')},skel:{sk:'rsk',name:Lx('Поднятый скелет'),lore:Lx('Кости павших, поднятые шаманами клана. Связаны верёвкой и жилами, расписаны кровью — и служат, пока цела роспись.')},spider:{sk:'cut',name:Lx('Гоблин-резак'),lore:Lx('Ловкач клана шаманов: срезает с павших всё ценное, а с живых — сухожилия. Нападает из-за угла и не отстаёт.')}},cave:{},swamp:{},forge:{}};
const skOf=m=>m?m.sk||m.id:'';
const DEEP_F=20,DEEP_G=1.02,DEEP_F2=100,DEEP_G2=1.01,deepK=f=>Math.pow(DEEP_G,Math.max(0,Math.min(f,DEEP_F2)-DEEP_F))*Math.pow(DEEP_G2,Math.max(0,f-DEEP_F2));
function mkMon(b,f){
  // рост по рубежу: здоровье +30%, удар +22% за рубеж; с 10-го рубежа удар растёт быстрее (+0,15 за рубеж) — сильный удар героя пробивает броню,
  // бои на глубине короткие, и сложность глубины идёт от удара врагов, а не от долгих боёв (подобрано ботом по всем оружиям, 2026-12-14)
  // глубже 20-го — враги крепнут накопительно (+2% за рубеж, после 100-го — +1%): без этого бой с глубиной дешевел, бот за 30 вылазок брал 100-й рубеж (замер 2026-12-17)
  const k=1+.2*(f-1),kh=1+.3*(f-1),kd=(1+.22*(f-1)+.15*Math.max(0,f-10))*deepK(f),hp=Math.round(b.hp*kh*deepK(f));
  const cl=S&&S.dun&&CLAN[S.dun]&&CLAN[S.dun][b.id];
  return{id:b.id,name:cl?cl.name:b.name,...(cl?{sk:cl.sk}:{}),f,vs:R(0,999),hp,max:hp,min:Math.round(b.min*kd),mx:Math.round(b.max*kd),def:b.def+Math.floor((f-1)/3),xp:Math.round(b.xp*k),gold:Math.round(R(b.gold[0],b.gold[1])*GF(f))};
}
function wanderer(f){
  const pool=MON.filter(m=>m.from<999&&m.from<=f+4&&m.id!=='bat'),deep=pool.filter(m=>m.from>f),b=pick(deep.length&&Math.random()<.7?deep:pool);
  const df=f+R(3,5),m=mkMon(b,df);m.deep=df;m.coward=false;m.xp=Math.round(m.xp*1.3);m.gold=Math.round(m.gold*1.3);return m}
const LEGT=[Lx('Старый Клык'),Lx('Безглазая Мать'),Lx('Король Праха'),Lx('Шепчущий'),Lx('Гнилозуб'),Lx('Хозяин Пепла'),Lx('Вдовий Крик'),Lx('Железная Челюсть'),Lx('Тот, Кто Ждёт'),Lx('Чёрный Псалом')];
function legend(f,b0){const pool=MON.filter(m=>m.from<999&&m.from<=f+1&&m.id!=='bat'),b=b0||pick(pool),m=mkMon(b,f+1),i=R(0,LEGT.length-1);
  m.hp=m.max=Math.round(m.max*2.3);m.min=Math.round(m.min*1.3);m.mx=Math.round(m.mx*1.3);m.def+=2;m.xp=Math.round(m.xp*4);m.gold=Math.round(m.gold*4);m.legend=i+1;m.name=LEGT[i];m.coward=false;return m}
const LORE={deer:Lx('Пугливый зверь Тихой долины. Близко не подпустит: бери луком или загоняй к деревьям.'),boar:Lx('Клыкастый хозяин долины. Чужих не терпит и бросается первым.'),bat:Lx('Слепая летучая тварь. Чует кровь за десяток шагов и никогда не нападает одна.'),skel:Lx('Кости павшего стражника, которые так и не узнали, что служба окончена.'),spider:Lx('Плетёт сети поперёк коридоров и ждёт неделями. Яд не смертелен, но жжёт.'),ghoul:Lx('Пожиратель мертвечины. Стал сильнее, когда в подземельях стало больше мертвецов.'),shade:Lx('Сгусток тьмы, оставшийся от того, кто слишком долго жил без света.'),dknight:Lx('Рыцарь, давший клятву стоять до конца. Конец так и не наступил.'),golem:Lx('Пепел, спрессованный древней волей. Медленный, но бьёт как обвал.'),horror:Lx('Приходит, когда гаснет факел. Никто не видел её при свете.'),mimic:Lx('Сундук, который голоден. Жадность — его лучшая приманка.'),boss:Lx('Хранитель лестницы и печати. Пока он жив, путь вниз закрыт.')};
function monster(f,lair){
  const pool=MON.filter(m=>m.from<=f&&(!m.to||f<=m.to));
  // новинка рубежа (самый поздний по появлению тип) встречается чаще, но только первые 3 рубежа после появления; дальше все типы поровну
  const top=Math.max(...pool.map(m=>m.from)),nw=pool.filter(m=>m.from===top);
  const b=f-top<3&&Math.random()<.35?pick(nw):pick(pool);
  const m=mkMon(b,f);
  if(f>=2&&Math.random()<Math.min(.5,(.06+.02*f)*(lair?2:1))){const a=pick(AFX);a[2](m);m.elite=a[0];m.xp=Math.round(m.xp*2.2);m.gold=Math.round(m.gold*2.2)}
  return m;
}
const HALL=7,AR_GAP=3;
const EXF=.6; // лестница не ближе этой доли пути до самой дальней комнаты
function gen(f,needOut,pre){
  const t=new Array(W*H).fill(1),rooms=[];
  for(let k=0;k<300&&rooms.length<9+Math.min(f,4);k++){
    const w=R(3,6),h=R(3,6),x=R(1,W-w-1),y=R(1,H-h-1);
    if(rooms.some(r=>x<r.x+r.w+1&&x+w+1>r.x&&y<r.y+r.h+1&&y+h+1>r.y))continue;
    rooms.push({x,y,w,h,cx:x+(w>>1),cy:y+(h>>1)});
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)t[j*W+i]=0;
  }
  const con=[rooms[0]];
  for(const r of rooms.slice(1)){let b=con[0],bd=1e9;for(const c of con){const d=Math.abs(c.cx-r.cx)+Math.abs(c.cy-r.cy);if(d<bd){bd=d;b=c}}carve(t,r,b);con.push(r)}
  for(let k=0;k<2;k++){const a=pick(rooms),b=pick(rooms);if(a!==b)carve(t,a,b)}
  const st=rooms[0],s=st.cy*W+st.cx,d=bfs(t,s);
  let ex=rooms[1];for(const r of rooms)if(d[r.cy*W+r.cx]>d[ex.cy*W+ex.cx])ex=r;
  /* лестница — в случайной из дальних комнат, не всегда в самой дальней (решение владельца 2026-12-16: искать спуск через весь рубеж каждый раз надоедает).
     Рубеж со Стражем — по-старому: зал в самом конце */
  if(f%5!==0){const mx=d[ex.cy*W+ex.cx],far=rooms.filter(r=>r!==st&&d[r.cy*W+r.cx]>=mx*EXF);if(far.length)ex=pick(far)}
  const mids=rooms.filter(r=>r!==st&&r!==ex).sort((a,b)=>d[a.cy*W+a.cx]-d[b.cy*W+b.cx]);
  const ou=mids.length?mids[Math.floor(mids.length*(.35+Math.random()*.4))]:st;
  const hasOut=needOut||f<=3||f%5===0||(pre!=null?!!pre:Math.random()<.55); /* pre — прогноз, показанный у лестницы (блок «Выход наверх и свет», 2026-12-20) */ // на рубеже Стража выход наверх есть всегда: можно отступить и подготовиться к осаде аванпоста (решение владельца 2026-12-17)
  const oc=!hasOut?-1:ou===st?(st.cy*W+st.cx+1):(ou.cy*W+ou.cx);
  const obj=new Array(W*H).fill(null),free=[];let sealed=false;
  /* зал Стража (решение владельца 2026-12-15): комната с лестницей вниз — не меньше HALL×HALL клеток, круг пепла — сам зал (m.ar).
     Раньше круг — 5 шагов по проходам: в маленькой комнате бой уходил в коридор, где от рывка не увернуться. Если зал задел бы старт или выход — по-старому */
  let hall=null;
  if(f%5===0){const x0=Math.max(1,Math.min(W-1-HALL,ex.cx-(HALL>>1))),y0=Math.max(1,Math.min(H-1-HALL,ex.cy-(HALL>>1))),r={x:x0,y:y0,w:HALL,h:HALL},inR=i=>{const x=i%W,y=(i/W)|0;return x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h};
    if(!inR(s)&&(oc<0||!inR(oc))){hall=r;for(let j=r.y;j<r.y+r.h;j++)for(let i=r.x;i<r.x+r.w;i++)t[j*W+i]=0;hall.inR=inR}}
  let arP=-1;
  if(f%5===0){const e=ex.cy*W+ex.cx;for(const[dx,dy]of D4){const q=e+dy*W+dx;if(!t[q]&&q!==oc){const m=mkMon(MON.find(x=>x.id==='boss'),f);m.boss=1;m.coward=false;m.post=q;if(hall)m.ar={x:hall.x,y:hall.y,w:hall.w,h:hall.h};obj[q]={k:'mon',m};sealed=true;arP=q;break}}}
  /* у круга Стража ничего не ставим ближе AR_GAP шагов (владелец 2026-12-21): ни сундуков с мимиками, ни алтарей, ни врагов, ни добычи.
     Узкий карман между стеной и краем круга — место, где бой с мимиком превращался в борьбу с управлением */
  let arNear=null;if(arP>=0){const dP=bfs(t,arP),inC=i=>!t[i]&&(hall?hall.inR(i):dP[i]>=0&&dP[i]<=ARENA_R),dd=new Int16Array(W*H).fill(-1),q=[];
    for(let i=0;i<W*H;i++)if(inC(i)){dd[i]=0;q.push(i)}
    for(let k=0;k<q.length;k++){const c=q[k];if(dd[c]>=AR_GAP)continue;const x=c%W,y=(c/W)|0;for(const[dx,dy]of D4){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const m=Y*W+X;if(t[m]||dd[m]>=0)continue;dd[m]=dd[c]+1;q.push(m)}}
    arNear=i=>dd[i]>=0}
  for(let i=0;i<W*H;i++)if(!t[i]&&!obj[i]&&d[i]>2&&i!==ex.cy*W+ex.cx&&i!==oc&&!(hall&&hall.inR(i))&&!(arNear&&arNear(i)))free.push(i);
  for(let i=free.length-1;i>0;i--){const j=R(0,i);[free[i],free[j]]=[free[j],free[i]]}
  const put=(n,mk)=>{for(let i=0;i<n&&free.length;i++)obj[free.pop()]=mk()};
  /* мебель (сундук, жаровня, алтарь) не ставится туда, где перекроет проход: рубеж должен остаться связным, иначе враг упирается в неё и стоит за углом */
  const FURN={chest:1,lchest:1,brazier:1,altar:1,trap:1}, /* ловушка — тоже преграда для врагов (поиск лазеек, 2026-12-20): в узком проходе она была стеной, за которой враг стоял под стрелами */nPass=t.reduce((a,v)=>a+(v?0:1),0);
  const exN=ex.cy*W+ex.cx,okF=c=>{const g=t.map((v,i)=>v||i===c||i===exN||i===oc||(obj[i]&&FURN[obj[i].k])?1:0); /* лестницы — тоже преграда: враг через них не ходит, герой в бою тоже (2026-12-21) */if(g[s])return false;const dd=bfs(g,s);let n=0;for(let i=0;i<W*H;i++)if(!g[i]&&dd[i]>=0)n++;return n===nPass-g.reduce((a,v,i)=>a+(v&&!t[i]?1:0),0)};
  const putF=(n,mk)=>{for(let i=0;i<n;i++){let k=free.length-1;while(k>=0&&!okF(free[k]))k--;if(k<0)return;const c=free[k];free.splice(k,1);obj[c]=mk()}};
  if(f<=2){const near=free.filter(i=>d[i]<=9);if(near.length){const ok=near.filter(okF),c=pick(ok.length?ok:near);free.splice(free.indexOf(c),1);obj[c]={k:'lchest',tier:0}}}
  const mood=f%5===0?0:(()=>{const r=Math.random();return r<.18?'lair':r<.33?'calm':0})();
  put(Math.max(3,Math.min(6+f,16)+(mood==='lair'?4:mood==='calm'?-3:0)),()=>({k:'mon',m:monster(f,mood==='lair')}));
  let deepN=0;{const far=free.filter(i=>d[i]>=8);if(Math.random()<(f<=3?.3:.22)+(mood==='lair'?.3:0)&&far.length){const c=pick(far);free.splice(free.indexOf(c),1);obj[c]={k:'mon',m:wanderer(f)};deepN=1}}
  if(f>=3&&f%5&&Math.random()<.1){const far=free.filter(i=>d[i]>=10);if(far.length){const c=pick(far);free.splice(free.indexOf(c),1);obj[c]={k:'mon',m:legend(f)}}}
  if(mood==='lair')put(3,()=>({k:'gold',v:Math.round(R(20,40)*GF(f))}));if(mood==='calm')putF(2,()=>({k:'chest',mimic:f>=2&&Math.random()<.15}));
  putF(R(2,3)+Math.floor(f/3),()=>({k:'trap',kind:pick(['spikes','darts','rocks'])}));
  {const tr=[];obj.forEach((o,i)=>{if(o&&o.k==='trap')tr.push(i)}); // капкан и камнепад рядом — смертельная пара: такой капкан становится дротиками
    for(const i of tr)if(obj[i].kind==='spikes'&&tr.some(j=>obj[j].kind==='rocks'&&Math.abs(j%W-i%W)<=3&&Math.abs(((j/W)|0)-((i/W)|0))<=3))obj[i].kind='darts'}
  if(Math.random()<.6)putF(1,()=>({k:'altar'}));
  if(Math.random()<.45)put(1,()=>({k:'relic',id:pick(RELICS)[0]}));
  putF(2,()=>({k:'brazier'}));
  put(R(0,1),()=>({k:'potion'})); // было 2–3 на рубеж — зелья покупать было незачем (замер 2026-12-16: кто не покупает, шёл так же глубоко); теперь покупка решает, а тот, кто покупает, не пострадал
  putF(R(2,3),()=>({k:'chest',mimic:f>=2&&Math.random()<.15}));
  putF(f<3?1:R(1,2),()=>({k:'lchest',tier:lockTier(f)}));
  put(R(2,3),()=>({k:'gold',v:Math.round(R(16,30)*GF(f))}));
  put(R(0,1),()=>({k:'food'}));
  put(R(1,2),()=>({k:'oil'}));
  const dec=t.map(v=>!v&&Math.random()<.17?R(1,3):0);
  return{t,dec,fog:2,sealed,mood,deepN,seen:new Array(W*H).fill(0),obj,px:st.cx,py:st.cy,ex:ex.cx,ey:ex.cy,ox:oc<0?-1:oc%W,oy:oc<0?-1:(oc/W)|0};
}
/* «Знакомая дорога» (решение владельца 2026-12-16): на рубеже, с которого в этом подземелье уже спускался (глубже него бывал), разведчики Ордена
   отметили путь — тропа от входа до лестницы вниз видна сразу (как запомненные клетки), у края экрана — стрелка к лестнице. Новые рубежи — искать самому. */
const knownFl=f=>!!S.dun&&!S.surf&&f<bdOf(S.dun);
function knownTrail(){const d=bfs(S.t,S.ey*W+S.ex);let c=S.py*W+S.px;if(d[c]<0)return;
  const mark=n=>{const x=n%W,y=(n/W)|0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;const q=Y*W+X;if(!S.seen[q])S.seen[q]=1}};
  for(let k=0;k<W*H&&d[c]>0;k++){mark(c);const x=c%W,y=(c/W)|0;let nx=-1;for(const[dx,dy]of D4){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const q=Y*W+X;if(d[q]>=0&&d[q]<d[c]){nx=q;break}}if(nx<0)break;c=nx}mark(c)}
/* «Прорыв» (решение владельца 2026-12-16): каждый новый рубеж за Пеленой (глубже, чем бывал в этом подземелье, и глубже 5-го) в этой вылазке — +1.
   Пока идёшь: удача на редкость +10% за каждый, не больше +40%. Вышел живым — «Награда Ордена»: одна вещь, цвет по прорыву:
   1–2 — без вещи (только знаки, ниже), 3–4 — фиолетовая, 5+ — фиолетовая, с шансом 1 из 5 оранжевая. Поражение или гибель — прорыв сгорает. Золота не даёт (его и так с избытком). */
const BR_LUCK=.1,BR_LUCK_MAX=4,BR_ORANGE=.2;
function brStep(f){const r=S.rs;if(!r||S.surf||!S.dun||f<=pelenaReach()||(r.brF||0)>=f)return false;r.brF=f;r.br=(r.br||0)+1;return true}
const brLuck=()=>inRaid()&&S.rs&&S.rs.br?1+BR_LUCK*Math.min(BR_LUCK_MAX,S.rs.br):1;
/* Знаки и медаль Ордена (пункт 9 блока экономики, решение владельца 2026-12-17): за каждый прорыв — знак, когда вернёшься живым
   (прорыв N — N знаков). 10 знаков — Медаль Ордена; держать можно одну, знаки при ней копятся до 10 и ждут.
   Медаль при гибели за Пеленой оплачивает охрану оставленной вещи (шаг 3г) и тратится. Прорыв 1–2 вещи не даёт — только знаки; с 3-го — вещь, как было.
   Почему 10 и одна (замер ботом): 5 знаков / две медали спасали оружие в 54–68% гибелей — гибель переставала пугать; 10 / одна — 34–49%. */
const ZN_MED=10,ZN_HOLD=1;
function znAdd(n){const o=S.home;o.zn=(o.zn||0)+n;let got=0;while(o.zn>=ZN_MED&&(o.med||0)<ZN_HOLD){o.zn-=ZN_MED;o.med=(o.med||0)+1;o.medT=(o.medT||0)+1;got++} /* medT — всего получено (для ступеней заслуг, вопрос открыт) */if((o.med||0)>=ZN_HOLD)o.zn=Math.min(o.zn,ZN_MED);return got}
const brName=n=>n<=4?Lx('фиолетовая вещь'):Lx('фиолетовая вещь, а может, и оранжевая');
const brHint=n=>n<=2?Lt`Вернёшься живым — +${n} ${znW(n)} Ордена.`:Lt`Вернёшься живым — +${n} ${znW(n)} Ордена и награда: ${brName(n)}.`;
const znW=n=>{const a=n%10,b=n%100;return a===1&&b!==11?Lx('знак'):a>=2&&a<=4&&(b<12||b>14)?Lx('знака'):Lx('знаков')};
function brReward(){const n=S.rs&&S.rs.br;if(!n||n<=2)return null;const it=srcDo('br',()=>rollItem(n<=2?1:n<=4?2:(Math.random()<BR_ORANGE?3:2)));it.kv=1;return it}
const lockTier=f=>{const r=Math.random();return r<Math.min(.35,.04*f)?2:r<Math.min(.75,.25+.06*f)?1:0};
const LOCKS=[{n:Lx('Простой замок'),pins:2,zone:.27,sweep:1150},{n:Lx('Прочный замок'),pins:3,zone:.21,sweep:1000},{n:Lx('Мастерский замок'),pins:4,zone:.16,sweep:900}];
const ORDER=['crypt','cave','swamp','forge'];
const biomeFor=f=>S.dun||ORDER[((S.b0||0)+Math.floor((f-1)/3))%4];
function enterFloor(f,needOut){if(typeof linesReset==="function")linesReset();delete S.rubU; /* «Последний рубеж» — раз на рубеже */
  setDims(DW,DH);S.surf=0;const rsc=!!S.rsc;if(!rsc){S.maxF=Math.max(S.maxF||0,f);oqDeep(f);pfMark(f)} /* спасательная вылазка (3в): ни рекорда, ни пройденных рубежей, ни заказов */const nb=biomeFor(f),changed=nb!==S.biome;S.biome=nb;setBiome(nb);
  /* прогноз выхода: бросок за следующий рубеж делается заранее — у лестницы игрок видит «ниже выхода нет»; двух рубежей без выхода подряд не бывает */
  const pre=S.nxF===f&&S.nxOut!=null?S.nxOut:(!S.surf&&S.floor===f-1&&S.ox<0?1:null);
  const m=gen(f,needOut,pre);Object.assign(S,m,{floor:f,chasers:[],ret:[],arena:0,arOk:0});S.vis=new Array(W*H).fill(0);S.vis[S.py*W+S.px]=1;S.tq=0;S.nxF=f+1;S.nxOut=(f+1<=3||(f+1)%5===0||S.ox<0||Math.random()<.55)?1:0;if(rsc)rscFloor();S.bf={}; /* зелья — до конца рубежа (блок «Сроки») */ /* стена пепла и ответ «Войти» — только на своём рубеже */
  S.known=!rsc&&knownFl(f);if(S.known)knownTrail();
  const brUp=!rsc&&brStep(f);if(!rsc&&S.dun&&!S.surf&&f>1&&f>bdOf(S.dun))dLog('record',{N:f,X:f>PELENA_SAFE?1:undefined},{once:1});
  reveal(S.px,S.py);ax=S.px;ay=S.py;snap=true;
  const mt=[S.mood==='lair'?Lx('Здесь логово: врагов больше, среди них чаще элита — зато больше золота.'):S.mood==='calm'?Lx('Здесь непривычно тихо: врагов мало, сундуков больше.'):'',S.deepN?Lx('Чуется что-то чужое — на рубеж забрёл пришелец из глубин. Смотри на метки врагов.'):''].filter(Boolean).join(' ');
  if(mt)setTimeout(()=>{if(inRaid())say(mt)},1600);
  if(brUp){const o=S.home,n=S.rs.br,first=!o.brTip;o.brTip=1;setTimeout(()=>{if(!inRaid())return;floatTxt(Lt`Прорыв ${n}`,'#ffcf6a');say(Lt`Прорыв ${n}!`+' '+brHint(n)+(first?' '+Lx('10 знаков — медаль Ордена: при гибели ею можно оплатить охрану оставленной вещи. С 3-го прорыва подряд — ещё и вещь. Погибнешь — прорыв сгорит.'):''),Lt`Прорыв ${n}!`)},n===1?(mt?8000:5400):(mt?4000:1800))}
  if(S.known&&S.rs&&!S.rs.kw){S.rs.kw=1;setTimeout(()=>{if(inRaid())say(Lx('Знакомая дорога: разведчики Ордена отметили путь к лестнице.'),Lx('Разведка Ордена отметила путь к лестнице.'))},mt?3400:900)}
  // за рекордом — за пределами Пелены (правило поражения): один раз за вылазку сказать, что гибель здесь отнимет надетое
  if(!rsc&&f>pelenaReach()&&!S.beyW){S.beyW=1;setTimeout(()=>{if(inRaid()&&!S.rsc)say(Lx('Ты глубже закреплённого рубежа — за пределами Пелены. Погибнешь здесь — одна надетая вещь останется на этом рубеже, остальное надетое надломится, зелья, отмычки и стрелы пропадут. Выше Пелена вытащит тебя к костру.'),Lx('За Пеленой. Гибель здесь оставит на рубеже одну надетую вещь.'))},mt?5200:2600)}
  return changed;
}
/* пройденные рубежи 1–4 (решение владельца 2026-12-15): спустился с рубежа — он пройден, с него можно начать следующую вылазку в этом подземелье. Глубже — только врата за Стражем */
const PF_MAX=4;
function pfMark(f){if(!S.dun||!S.home)return;S.dmx=S.dmx||{};S.dmx[S.dun]=Math.max(S.dmx[S.dun]||0,f);if(f<2)return;const P=S.home.pf=S.home.pf||{};P[S.dun]=Math.max(P[S.dun]||0,Math.min(PF_MAX,f-1))}
const pfOf=b=>{const p=((S.home.pf||{})[b])||0;return p>=2?p:0};
const gatesOf=b=>{const o=S.home;return((o.bg&&o.bg[b])||[]).slice().sort((a,c)=>a-c)};
// старт «рекорд − 1» (решение владельца 2026-12-16/17: умер на 8-м — можно начать с 7-го). Кнопка у Распорядителя, если этот рубеж глубже первых и аванпостов. Цена в пайках — по глубине, как у аванпоста
const lastOf=b=>{const f=bdOf(b)-1;return f>PF_MAX&&f>Math.max(0,...gatesOf(b))?f:0};
// сила обычных врагов рубежа против героя сейчас — средняя честная метка; для подсказки «опасно для тебя»
function floorDanger(f){const pool=MON.filter(m=>m.from<999&&m.from<=f&&(!m.to||f<=m.to)&&!m.beast);if(!pool.length)return null;
  const z=pool.map(b=>danger(mkMon(b,f),true)).sort((x,y)=>x.q-y.q);return z[z.length>>1]}
// новая игра: на складе простое оружие разных стилей — игрок сам выбирает, с чем идти (классов нет, сменить можно всегда)
const startKit=()=>srcDo('start',startKit0),startKit0=()=>{const w=makeItem('w',0,0,0),m=makeItem('w',0,0,2);w.atk=m.atk=3;w.nm=m.nm=0;w.nr=w.name=baseNameRu(w);locItem(w);const b=makeBow(0,0,0);b.atk=3;b.nm=0;b.nr=b.name=baseNameRu(b);locItem(b);const st=makeStaff(0,0,0);st.atk=3;st.nm=0;st.nr=st.name=baseNameRu(st);locItem(st);const dg=[0,1].map(()=>{const d=makeDagger(0,0,0);d.atk=2;d.nm=0;d.nr=d.name=baseNameRu(d);return locItem(d)});return [w,makeItem('s',0,0),twoHand(m),b,st,...dg]}; // урон 3 и 4 (двуручное)
function newRun(){S={mode:'home',hero:newHero(),home:newHome()};S.home.stash=startKit();S.home.arrows=QUIVER;/* полный колчан на старте (было 15: лучник в первых вылазках не мог купить запас, 33% провалов) */S.hero.hp=maxHp();save();showHome()}
const MAPK=['rs','known','lastBy','ret','bf','mood','deepN','t','dec','fog','biome','b0','torch','sealed','seen','obj','px','py','ex','ey','ox','oy','floor','bag','chasers','picks','cd','bl','relics','pcdT','pcdR','surf','vale','sv','dun','maxF','ins','insD','insW','oq','arrows','arena','arOk','beyW','dmx','dead','dlr','rsc','idl','rg','tm','vis','tq','nxF','nxOut','rst'];
const info=m=>MON.find(x=>x.id===m.id)||MON[0];
const spd=m=>info(m).speed+(m.spd||0);
const fleeChance=m=>m.boss?.3:Math.max(.15,Math.min(.9,.65-(spd(m)-1)*.3+(buff('spd')?.15:0)+stA('agi')*.01+(gsum('flee')+SP('flee'))/100));
const fleeNow=()=>F?Math.max(.1,fleeChance(F.m)-.1*F.queue.filter(n=>S.obj[n]).length):0;
const SPEEDTXT=m=>{const v=spd(m);return v>=1.5?Lx('очень быстрый'):v>1.1?Lx('быстрый'):v<.8?Lx('медленный'):Lx('бежит с тобой вровень')};
// упорство погони: сколько шагов враг гонится, пока ты не рядом. Мышь отстаёт за 4–5 шагов, мёртвый рыцарь — за двадцать с лишним
function chaseLen(m){const b=info(m);return Math.max(3,Math.round((4+(b.persist-.7)/.3*24)*(m.elite||m.legend?1.4:1)))}
function chaseDist(){const p=S.py*W+S.px,d=bfs(S.t,p);return d}
const CH=()=>S.chasers||(S.chasers=[]);
const RT=()=>S.ret||(S.ret=[]);const retAt=n=>RT().find(r=>r.n===n);
const isChasing=n=>CH().some(c=>c.n===n);
const plural=(d,a,b,c)=>d===1?a:d<5?b:c;
function chaseTick(){
  const L=CH();if(!L.length)return;
  const P=S.py*W+S.px,d=chaseDist(),caught=[],lost=[];
  for(const c of L.slice()){
    const o=S.obj[c.n];if(!o||o.k!=='mon'){L.splice(L.indexOf(c),1);continue}
    if(arOn())continue; // Страж в своей арене не отстаёт; чужие враги ждут у стены пепла — зайти в круг, чтобы сбросить погоню, нельзя
    c.t++;if(c.left===undefined){c.left=Math.round(chaseLen(o.m)*(.8+Math.random()*.4));c.lm=c.left}if(d[c.n]>2)c.left--;if(c.lm&&!c.pt&&c.left<=c.lm*.35)c.pt=Date.now();
    if(d[c.n]>2&&(c.left<=0||d[c.n]<0||d[c.n]>14)){L.splice(L.indexOf(c),1);o.m.spotted=0;lost.push(o.m.name);if(o.m.hn!==undefined&&o.m.hn!==c.n)RT().push({n:c.n,fx:c.fx,fy:c.fy,w:1.6+Math.random()});continue}
  }
  if(caught.length){S.chasers=L.filter(c=>!caught.includes(c.n));const t0=performance.now();caught.forEach(n=>FX.push({k:'lunge',n,id:skOf(S.obj[n].m),v:monV(S.obj[n].m),t0}));FX.push({k:'flash',t0:t0+200});lock=1;walking=null;try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}
    threat('');chLogK='';say(caught.length>1?Lx('Тебя догнали!'):Lt`Враг «${S.obj[caught[0]].m.name}» догнал тебя!`);setTimeout(()=>{lock=0;ambush(caught)},550);return}
  const parts=L.map(c=>`${S.obj[c.n].m.name} — ${d[c.n]} ${plural(d[c.n],Lx('шаг'),Lx('шага'),Lx('шагов'))}`);
  /* погоня — строка угрозы, пока за героем гонятся (блок «Бой», шаг 3); в журнал — только когда погоня началась или сменился её состав */
  if(parts.length){const full=(L.length>1?Lx('За тобой гонятся: '):Lx('Погоня: '))+parts.join(', ')+(lost.length?Lt`. ${lost.join(', ')} отстал(и).`:''),dm=Math.min(...L.map(c=>d[c.n]));
    threat(L.length>1?Lt`Погоня: ${L.length} — ближе всех ${dm} ${plural(dm,Lx('шаг'),Lx('шага'),Lx('шагов'))}`:Lx('Погоня: ')+parts[0]);$('#msg').textContent=full;
    const k=L.map(c=>c.n).sort().join();if(k!==chLogK){chLogK=k;logLine(full)}if(lost.length)rToast(Lt`${lost.join(', ')} отстал(и).`)}
  else{threat('');chLogK='';if(lost.length)say(Lt`${lost.join(', ')} потерял(и) твой след.`)}
}
function ambush(list,how=Lx('догнал тебя!')){
  list=list.filter(n=>S.obj[n]&&S.obj[n].k==='mon');if(!list.length||!inRaid())return; // за 550 мс до боя рубеж мог смениться, враг — исчезнуть
  fight(list[0],list.slice(1));
  let txt='';F.amb=1;for(const n of list){const m=S.obj[n].m;F.m=m;txt+=Lt`<span class="hurt">Враг «${m.name}» ${how}</span>`+enemyHits()}
  F.amb=0;F.m=S.obj[list[0]].m;F.r++;entry(list.length>1?Lx('Тебя окружили'):how===Lx('догнал тебя!')?Lx('Погоня'):Lx('Засада'),txt);after();
}
const gateCost=f=>1+Math.floor((f-1)/5);
// залог Пелены отменён (правило поражения, 2026-12-14). Если в сохранении вылазка с уплаченным залогом — золото вернётся целиком
const insRefund=()=>(S.ins||[]).reduce((a,x)=>a+(x.c||0),0);
const costTxt=(c,col)=>{const m=mats();return[`<span style="color:${!col||S.home.gold>=c.g?'var(--gold)':'#ff7a70'}">${c.g} ${Lx('зол.')}</span>`,...MATK.filter(q=>c.m[q]).map(q=>`<span style="color:${!col||(m[q]||0)>=c.m[q]?MATN[q][1]:'#ff7a70'}">${MATN[q][0].toLowerCase()} ×${c.m[q]}</span>`)].join(' · ')};
// паёк в долг у Ордена (решение владельца 2026-12-16): нет еды и денег — Орден даёт паёк, долг = цена × 1,25; удерживается сам, когда золото приходит домой.
// Никаких наказаний за долг (иначе голодная спираль у новичка) — только подпись «Должник Ордена» и ворчание интенданта.
const foodP=()=>shopP(SHOP.find(x=>x[0]==='food')[3],'food'),loanQ=()=>Math.round(foodP()*1.25);
function orderLoan(){const o=S.home,q=loanQ();o.food++;o.debt=(o.debt||0)+q;dLog('loan');return q}
function debtPay(){const o=S.home;if(!o.debt)return 0;const t=Math.min(o.debt,o.gold);o.gold-=t;o.debt-=t;return t}
// сборы и паёк — в момент спуска (дорога сборов, 2026-12-16): start>1 — Врата (цена gateCost), иначе 1 паёк или голодным
function startRaid(start=1){
  const h=H_(),o=S.home;let hungry=false;
  lvPending(); /* запомнить уровень до вылазки, чтобы экран нового уровня показался в лагере */
  if(typeof tgReset==='function')tgReset(); // 6г: заряды героя не переходят из вылазки в вылазку
  if(start>1){o.food-=gateCost(start);h.hp=maxHp()}
  else if(o.food>0){o.food--;h.hp=maxHp()}else hungry=true;
  h.potions=Math.min(potMax(),o.potions);o.potions-=h.potions;h.ps=Math.min(2,o.ps||0);o.ps=(o.ps||0)-h.ps;h.pm=Math.min(2,o.pm||0);o.pm=(o.pm||0)-h.pm;o.raids++;
  const fl=Math.min(2,o.oil||0);o.oil=(o.oil||0)-fl;if(fl)setTimeout(()=>{if(inRaid())say(Lt`Масло ×${fl}: факел ${60+fl*20}`)},1200);
  const pk=Math.min(5,o.picks||0);o.picks=(o.picks||0)-pk;S.picks=pk;S.arrows=Math.min(QUIVER,o.arrows||0);o.arrows=(o.arrows||0)-S.arrows;h.chg=maxChg();delete h.mana; // стрелы — до полного колчана (QUIVER), лишние остаются дома; заряды посоха — полные
  {const n=SLOTS.filter(([k])=>h[k]&&h[k].crk).length;if(n)setTimeout(()=>{if(inRaid())say(Lt`Снаряжение надломлено: ${n}`)},3600)}
  let pdT=0;if(MF()&&!o.padTip){o.padTip=1;pdT=6000;setTimeout(()=>{if(inRaid())hint(Lx('Поле ходьбы внизу справа: веди по нему пальцем — герой идёт. Отпустил — стоит и сам бьёт тех, кто тебя заметил. Не заметившего врага бей нажатием на него или приёмом.'),Lx('ведёшь — идёшь, отпустил — бьёшь'))},700)}
  if(wKind()==='staff'&&!o.staffTip){o.staffTip=1;setTimeout(()=>{if(inRaid())hint(Lx('Посох: нажми на врага в 3 клетках — заряд магии бьёт сквозь броню. Заряды видно наверху, новый набирается сам за несколько секунд. Вплотную посох бьёт слабо.'),Lx('посох бьёт издали, сквозь броню'))},2500+pdT)}
  if(wKind()==='dagger'&&!o.dagTip){o.dagTip=1;setTimeout(()=>{if(inRaid())hint(Lx('Кинжал: удары быстрые, но слабые, сила — от ловкости. Первый удар, пока враг тебя не заметил («?» ещё горит), — «врасплох»: в 2,5 раза сильнее. Такого врага бей сам — нажатием на него или приёмом. Во второй руке может быть ещё один кинжал.'),Lx('кинжал любит бить первым, из тени'))},2500+pdT)}
  if(wKind()==='bow'&&!o.bowTip){o.bowTip=1;setTimeout(()=>{if(inRaid())hint(Lx('Лук: нажми на врага вдали — герой выстрелит, если враг на виду и стрелы есть. Вплотную лук бьёт слабо — отходи и стреляй снова.'),Lx('лук бьёт издали — держи дистанцию'))},2500+pdT)}
  S.mode='raid';S.bag={gold:0,food:0,items:[]};ordStart();S.oq={kill:{},elite:0,lchest:0,lcf:[],deep:{},kills:0,pot:0};SLOTS.forEach(([k])=>{if(h[k]&&!h[k].id)h[k].id=newId()});S.rs={k:0,xp:0,lv:h.lvl,g0:gearSig(),own:SLOTS.map(([k])=>h[k]&&h[k].id).filter(Boolean)};if(hungry){S.rs.hng=hngK();h.hp=maxHp()} /* голод: меньше наибольшего здоровья до конца вылазки — зельем не снять */ /* own — что взято из убежища: при поражении остаётся (надломленным), найденное — пропадает */LOG=[];S.b0=R(0,3);S.torch=60+fl*20;S.maxF=0;S.chasers=[];S.ret=[];rstStart(start);
  $('#home').hidden=true;save();showRaid();hud(); /* карту даёт enterFloor: спуск у Распорядителя (descend) */
}
function bagTxt(){const b=S.bag,p=[];if(b.gold)p.push(b.gold+Lx(' золота'));if(b.food)p.push(b.food+Lx(' еды'));if(b.oil)p.push(Lx('масло ×')+b.oil);if(b.items.length)p.push(b.items.length+' '+(b.items.length===1?Lx('вещь'):b.items.length<5?Lx('вещи'):Lx('вещей')));if(b.mat)MATK.forEach(k=>{if(b.mat[k])p.push(MATN[k][0].toLowerCase()+' ×'+b.mat[k])});if(b.heads&&b.heads.length)p.push(Lx('трофейные головы ×')+b.heads.length);return p.join(', ')||Lx('пусто')}
// снимок надетого на старте вылазки: в итогах покажем, что надето по дороге (эти вещи на герое, а не на складе)
function gearSig(){const h=H_();return SLOTS.map(([k])=>h[k]?JSON.stringify(Object.assign({},h[k],{kv:0})):'')}
function extract(){
  const h=H_(),o=S.home,b=S.bag,brIt=brReward(),brN=brIt?S.rs.br:0,zn=(S.rs&&S.rs.br)||0,medGot=zn?znAdd(zn):0;if(brIt)o.stash.push(brIt); /* Награда Ордена за прорыв — сразу в лагерь */
  o.gold+=b.gold;o.food+=b.food;o.stash.push(...b.items);if(b.mat){const m=mats();MATK.forEach(k=>m[k]+=(b.mat[k]||0))}o.potions+=h.potions;h.potions=0;o.ps=(o.ps||0)+(h.ps||0);o.pm=(o.pm||0)+(h.pm||0);h.ps=h.pm=0;o.picks=(o.picks||0)+(S.picks||0);o.arrows=(o.arrows||0)+(S.arrows||0);o.saved++;if(!S.rsc){o.best=Math.max(o.best,S.floor||0,S.maxF||0);bdSave()} /* спасательная: рекорд и закреплённый не двигаются */const rscR=S.rsc?rscEnd(!!S.rsc.got):null;
  const hd=b.heads||[];if(hd.length)(o.tro=o.tro||[]).push(...hd);const ref=insRefund();o.gold+=ref;const debt=debtPay(); // залог отменён (2026-12-14): уплаченный в старых сохранениях — назад целиком
  const ord=ordApply(),rs=S.rs||{k:0,xp:0,lv:h.lvl},sd={ord,fl:Math.max(S.floor||0,S.maxF||0),k:rs.k,xp:rs.xp,lv:h.lvl-rs.lv,lvl:h.lvl,gold:b.gold+0,food:b.food,mat:b.mat,gm:rs.gm||null,heads:hd.length,items:b.items.slice(),br:brIt?{n:brN,it:brIt}:null,zn,medGot,ref,debt,debtLeft:o.debt||0,rsc:rscR,wore:rs.g0?SLOTS.map(([k],i)=>h[k]&&gearSig()[i]!==rs.g0[i]&&!(rscR&&(h[k]===rscR.it||h[k]===rscR.ow))?h[k]:null).filter(Boolean):[]};
  rstEnd('up');diaBack(sd,brIt,brN);
  const sc=hd.length?{k:'upboss',id:hd[hd.length-1].id}:{k:'up'};roadEnter('gate');h.hp=maxHp();save(); // подъём с фронта — к Воротам на дороге сборов: вылазка окончена, добыча в лагере
  sc.done=()=>raidSum(true,sd);
  loading(Lx('Подъём к свету'),sc,Lx('Ворота фронта'),rscR?(rscR.ok?Lx('Вещь найдена! Ты возвращаешься к Воротам фронта.'):Lx('Ты возвращаешься без вещи. Её больше не вернуть.')):hd.length?Lx('Ты выбираешься наверх с мешком добычи и головой поверженного врага. Добыча уже в лагере.'):Lx('Ты выбираешься наверх с мешком добычи. Добыча уже в лагере.'),Lx('Дальше'));
}
function askOut(){
  dialog(Lx('Выход на поверхность'),rscOn()?rscOutTxt():Lt`<p>Отсюда — наверх, к Воротам фронта. В рюкзаке: <span class="bag">${bagTxt()}</span>.</p><p>Если пойдёшь дальше и погибнешь, потеряешь всё, что несёшь.</p>`,
    [[rscOn()&&!S.rsc.got?Lx('Уйти без вещи'):Lx('Наверх'),extract],[Lx('Остаться'),()=>say(Lx('Выход отмечен на карте светом.'))]]);
}
// обзор в подземелье: на сколько светит факел (полный 3 клетки, слабый 2, погасший 1; «Разведчик» +1). Стены закрывают видимость.
const lightR=()=>S.torch>30?3:S.torch>0?2:1; // 6г: Следопыт больше не даёт света — только туман (v2)
function los(x0,y0,x1,y1){let dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx-dy,x=x0,y=y0;
  while(!(x===x1&&y===y1)){const e2=2*e;let mx=false,my=false;if(e2>-dy){e-=dy;x+=sx;mx=true}if(e2<dx){e+=dx;y+=sy;my=true}
    if(mx&&my&&S.t[y*W+x-sx]&&S.t[(y-sy)*W+x])return false;if(x===x1&&y===y1)break;if(S.t[y*W+x])return false}return true}
function lightReveal(x,y){const r=lightR();for(let j=-r-1;j<=r+1;j++)for(let i=-r-1;i<=r+1;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;const d=Math.hypot(i,j);if(d>r+1.3||!los(x,y,X,Y))continue;
  const n=Y*W+X;if(d<=r+.3)S.seen[n]=2;else if(!S.seen[n])S.seen[n]=1}}
function reveal(x,y){if(!S.surf){lightReveal(x,y);keenReveal(x,y);insKeen(x,y)}if(S.surf){for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){if(i*i+j*j>28)continue;const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;S.seen[Y*W+X]=2}return}if(has('s_track'))for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;const n=Y*W+X;if(!S.seen[n])S.seen[n]=1}
  S.seen[y*W+x]=2;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;const n=Y*W+X;if(S.t[n])S.seen[n]=2;else if(!S.seen[n])S.seen[n]=1}}

