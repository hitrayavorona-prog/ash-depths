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
// золото по глубине: на 1–2 этажах мало, дальше растёт плавно (раньше — просто × номер этажа, и вместе с числом врагов выходило слишком круто)
const GF=f=>.6+.45*(Math.max(1,f)-1);
// после 5-го этажа монеты вылазки и цена стрел растут «корнем»: на 20-м ~половина прежнего роста, на 100-м ~четверть (решение 2026-12-16)
const GFR=f=>f<=5?GF(f):Math.sqrt(GF(f)*GF(5)),coinK=f=>GFR(f)/GF(f);
/* кланы (решение владельца 2026-12-15, docs/enemies.md): подземелье — владения клана. Клан даёт роли (MON) свой облик и имя;
   числа, поведение и случайность — от роли, баланс не меняется. sk — рисунок, name — имя, lore — для бестиария */
const CLAN={crypt:{bat:{sk:'gob',name:Lx('Гоблин-трупоед'),lore:Lx('Мелкая падаль клана шаманов: гложет кости в склепах и первой бежит на запах свежей крови.')},skel:{sk:'rsk',name:Lx('Поднятый скелет'),lore:Lx('Кости павших, поднятые шаманами клана. Связаны верёвкой и жилами, расписаны кровью — и служат, пока цела роспись.')},spider:{sk:'cut',name:Lx('Гоблин-резак'),lore:Lx('Ловкач клана шаманов: срезает с павших всё ценное, а с живых — сухожилия. Нападает из-за угла и не отстаёт.')}},cave:{},swamp:{},forge:{}};
const skOf=m=>m?m.sk||m.id:'';
function mkMon(b,f){
  // рост по этажу: здоровье +30%, удар +22% за этаж; с 10-го этажа удар растёт быстрее (+0,15 за этаж) — сильный удар героя пробивает броню,
  // бои на глубине короткие, и сложность глубины идёт от удара врагов, а не от долгих боёв (подобрано ботом по всем оружиям, 2026-12-14)
  const k=1+.2*(f-1),kh=1+.3*(f-1),kd=1+.22*(f-1)+.15*Math.max(0,f-10),hp=Math.round(b.hp*kh);
  const cl=S&&S.dun&&CLAN[S.dun]&&CLAN[S.dun][b.id];
  return{id:b.id,name:cl?cl.name:b.name,...(cl?{sk:cl.sk}:{}),f,vs:R(0,999),hp,max:hp,min:Math.round(b.min*kd),mx:Math.round(b.max*kd),def:b.def+Math.floor((f-1)/3),xp:Math.round(b.xp*k),gold:Math.round(R(b.gold[0],b.gold[1])*GF(f))};
}
function wanderer(f){
  const pool=MON.filter(m=>m.from<999&&m.from<=f+4&&m.id!=='bat'),deep=pool.filter(m=>m.from>f),b=pick(deep.length&&Math.random()<.7?deep:pool);
  const df=f+R(3,5),m=mkMon(b,df);m.deep=df;m.coward=false;m.xp=Math.round(m.xp*1.3);m.gold=Math.round(m.gold*1.3);return m}
const LEGT=[Lx('Старый Клык'),Lx('Безглазая Мать'),Lx('Король Праха'),Lx('Шепчущий'),Lx('Гнилозуб'),Lx('Хозяин Пепла'),Lx('Вдовий Крик'),Lx('Железная Челюсть'),Lx('Тот, Кто Ждёт'),Lx('Чёрный Псалом')];
function legend(f,b0){const pool=MON.filter(m=>m.from<999&&m.from<=f+1&&m.id!=='bat'),b=b0||pick(pool),m=mkMon(b,f+1),i=R(0,LEGT.length-1);
  m.hp=m.max=Math.round(m.max*2.3);m.min=Math.round(m.min*1.3);m.mx=Math.round(m.mx*1.3);m.def+=2;m.xp=Math.round(m.xp*4);m.gold=Math.round(m.gold*4);m.legend=i+1;m.name=LEGT[i];m.coward=false;return m}
const LORE={bat:Lx('Слепая летучая тварь. Чует кровь за десяток шагов и никогда не нападает одна.'),skel:Lx('Кости павшего стражника, которые так и не узнали, что служба окончена.'),spider:Lx('Плетёт сети поперёк коридоров и ждёт неделями. Яд не смертелен, но жжёт.'),ghoul:Lx('Пожиратель мертвечины. Стал сильнее, когда в подземельях стало больше мертвецов.'),shade:Lx('Сгусток тьмы, оставшийся от того, кто слишком долго жил без света.'),dknight:Lx('Рыцарь, давший клятву стоять до конца. Конец так и не наступил.'),golem:Lx('Пепел, спрессованный древней волей. Медленный, но бьёт как обвал.'),horror:Lx('Приходит, когда гаснет факел. Никто не видел её при свете.'),mimic:Lx('Сундук, который голоден. Жадность — его лучшая приманка.'),boss:Lx('Хранитель лестницы и печати. Пока он жив, путь вниз закрыт.')};
function monster(f,lair){
  const pool=MON.filter(m=>m.from<=f&&(!m.to||f<=m.to));
  // новинка этажа (самый поздний по появлению тип) встречается чаще, но только первые 3 этажа после появления; дальше все типы поровну
  const top=Math.max(...pool.map(m=>m.from)),nw=pool.filter(m=>m.from===top);
  const b=f-top<3&&Math.random()<.35?pick(nw):pick(pool);
  const m=mkMon(b,f);
  if(f>=2&&Math.random()<Math.min(.5,(.06+.02*f)*(lair?2:1))){const a=pick(AFX);a[2](m);m.elite=a[0];m.xp=Math.round(m.xp*2.2);m.gold=Math.round(m.gold*2.2)}
  return m;
}
const HALL=7;
function gen(f,needOut){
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
  const mids=rooms.filter(r=>r!==st&&r!==ex).sort((a,b)=>d[a.cy*W+a.cx]-d[b.cy*W+b.cx]);
  const ou=mids.length?mids[Math.floor(mids.length*(.35+Math.random()*.4))]:st;
  const hasOut=needOut||f<=3||Math.random()<.55;
  const oc=!hasOut?-1:ou===st?(st.cy*W+st.cx+1):(ou.cy*W+ou.cx);
  const obj=new Array(W*H).fill(null),free=[];let sealed=false;
  /* зал Стража (решение владельца 2026-12-15): комната с лестницей вниз — не меньше HALL×HALL клеток, круг пепла — сам зал (m.ar).
     Раньше круг — 5 шагов по проходам: в маленькой комнате бой уходил в коридор, где от рывка не увернуться. Если зал задел бы старт или выход — по-старому */
  let hall=null;
  if(f%5===0){const x0=Math.max(1,Math.min(W-1-HALL,ex.cx-(HALL>>1))),y0=Math.max(1,Math.min(H-1-HALL,ex.cy-(HALL>>1))),r={x:x0,y:y0,w:HALL,h:HALL},inR=i=>{const x=i%W,y=(i/W)|0;return x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h};
    if(!inR(s)&&(oc<0||!inR(oc))){hall=r;for(let j=r.y;j<r.y+r.h;j++)for(let i=r.x;i<r.x+r.w;i++)t[j*W+i]=0;hall.inR=inR}}
  if(f%5===0){const e=ex.cy*W+ex.cx;for(const[dx,dy]of D4){const q=e+dy*W+dx;if(!t[q]&&q!==oc){const m=mkMon(MON.find(x=>x.id==='boss'),f);m.boss=1;m.coward=false;m.post=q;if(hall)m.ar={x:hall.x,y:hall.y,w:hall.w,h:hall.h};obj[q]={k:'mon',m};sealed=true;break}}}
  for(let i=0;i<W*H;i++)if(!t[i]&&!obj[i]&&d[i]>2&&i!==ex.cy*W+ex.cx&&i!==oc&&!(hall&&hall.inR(i)))free.push(i);
  for(let i=free.length-1;i>0;i--){const j=R(0,i);[free[i],free[j]]=[free[j],free[i]]}
  const put=(n,mk)=>{for(let i=0;i<n&&free.length;i++)obj[free.pop()]=mk()};
  /* мебель (сундук, жаровня, алтарь) не ставится туда, где перекроет проход: этаж должен остаться связным, иначе враг упирается в неё и стоит за углом */
  const FURN={chest:1,lchest:1,brazier:1,altar:1},nPass=t.reduce((a,v)=>a+(v?0:1),0);
  const okF=c=>{const g=t.map((v,i)=>v||i===c||(obj[i]&&FURN[obj[i].k])?1:0);if(g[s])return false;const dd=bfs(g,s);let n=0;for(let i=0;i<W*H;i++)if(!g[i]&&dd[i]>=0)n++;return n===nPass-g.reduce((a,v,i)=>a+(v&&!t[i]?1:0),0)};
  const putF=(n,mk)=>{for(let i=0;i<n;i++){let k=free.length-1;while(k>=0&&!okF(free[k]))k--;if(k<0)return;const c=free[k];free.splice(k,1);obj[c]=mk()}};
  if(f<=2){const near=free.filter(i=>d[i]<=9);if(near.length){const ok=near.filter(okF),c=pick(ok.length?ok:near);free.splice(free.indexOf(c),1);obj[c]={k:'lchest',tier:0}}}
  const mood=f%5===0?0:(()=>{const r=Math.random();return r<.18?'lair':r<.33?'calm':0})();
  put(Math.max(3,Math.min(6+f,16)+(mood==='lair'?4:mood==='calm'?-3:0)),()=>({k:'mon',m:monster(f,mood==='lair')}));
  let deepN=0;{const far=free.filter(i=>d[i]>=8);if(Math.random()<(f<=3?.3:.22)+(mood==='lair'?.3:0)&&far.length){const c=pick(far);free.splice(free.indexOf(c),1);obj[c]={k:'mon',m:wanderer(f)};deepN=1}}
  if(f>=3&&f%5&&Math.random()<.1){const far=free.filter(i=>d[i]>=10);if(far.length){const c=pick(far);free.splice(free.indexOf(c),1);obj[c]={k:'mon',m:legend(f)}}}
  if(mood==='lair')put(3,()=>({k:'gold',v:Math.round(R(20,40)*GF(f))}));if(mood==='calm')putF(2,()=>({k:'chest',mimic:f>=2&&Math.random()<.15}));
  put(R(2,3)+Math.floor(f/3),()=>({k:'trap',kind:pick(['spikes','darts','rocks'])}));
  {const tr=[];obj.forEach((o,i)=>{if(o&&o.k==='trap')tr.push(i)}); // капкан и камнепад рядом — смертельная пара: такой капкан становится дротиками
    for(const i of tr)if(obj[i].kind==='spikes'&&tr.some(j=>obj[j].kind==='rocks'&&Math.abs(j%W-i%W)<=3&&Math.abs(((j/W)|0)-((i/W)|0))<=3))obj[i].kind='darts'}
  if(Math.random()<.6)putF(1,()=>({k:'altar'}));
  if(Math.random()<.45)put(1,()=>({k:'relic',id:pick(RELICS)[0]}));
  putF(2,()=>({k:'brazier'}));
  put(R(2,3),()=>({k:'potion'}));
  putF(R(2,3),()=>({k:'chest',mimic:f>=2&&Math.random()<.15}));
  putF(f<3?1:R(1,2),()=>({k:'lchest',tier:lockTier(f)}));
  put(R(2,3),()=>({k:'gold',v:Math.round(R(16,30)*GF(f))}));
  put(R(0,1),()=>({k:'food'}));
  put(R(1,2),()=>({k:'oil'}));
  const dec=t.map(v=>!v&&Math.random()<.17?R(1,3):0);
  return{t,dec,fog:2,sealed,mood,deepN,seen:new Array(W*H).fill(0),obj,px:st.cx,py:st.cy,ex:ex.cx,ey:ex.cy,ox:oc<0?-1:oc%W,oy:oc<0?-1:(oc/W)|0};
}
const lockTier=f=>{const r=Math.random();return r<Math.min(.35,.04*f)?2:r<Math.min(.75,.25+.06*f)?1:0};
const LOCKS=[{n:Lx('Простой замок'),pins:2,zone:.27,sweep:1150},{n:Lx('Прочный замок'),pins:3,zone:.21,sweep:1000},{n:Lx('Мастерский замок'),pins:4,zone:.16,sweep:900}];
const ORDER=['crypt','cave','swamp','forge'];
const biomeFor=f=>S.dun||ORDER[((S.b0||0)+Math.floor((f-1)/3))%4];
function enterFloor(f,needOut){
  setDims(DW,DH);S.surf=0;S.maxF=Math.max(S.maxF||0,f);oqDeep(f);pfMark(f);const nb=biomeFor(f),changed=nb!==S.biome;S.biome=nb;setBiome(nb);
  const m=gen(f,needOut);Object.assign(S,m,{floor:f,chasers:[],ret:[],arena:0,arOk:0}); /* стена пепла и ответ «Войти» — только на своём этаже */
  reveal(S.px,S.py);ax=S.px;ay=S.py;snap=true;
  const mt=[S.mood==='lair'?Lx('Здесь логово: врагов больше, среди них чаще элита — зато больше золота.'):S.mood==='calm'?Lx('Здесь непривычно тихо: врагов мало, сундуков больше.'):'',S.deepN?Lx('Чуется что-то чужое — на этаж забрёл пришелец из глубин. Смотри на метки врагов.'):''].filter(Boolean).join(' ');
  if(mt)setTimeout(()=>{if(inRaid())say(mt)},1600);
  // за рекордом — за пределами Пелены (правило поражения): один раз за вылазку сказать, что гибель здесь отнимет надетое
  if(f>pelenaReach()&&!S.beyW){S.beyW=1;setTimeout(()=>{if(inRaid())say(Lx('Ты глубже, чем заходил в этом подземелье, — за пределами Пелены. Погибнешь здесь — потеряешь всё надетое. Выше Пелена вытащит тебя к костру.'))},mt?5200:2600)}
  return changed;
}
function genSurf(){for(let k=0;k<30;k++){const g=genSurf1();if(g.ok||k===29){delete g.ok;return g}}}
function genSurf1(){
  setDims(VW,VH);const t=new Array(W*H).fill(0),inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x<2||y<2||x>=W-2||y>=H-2||((x<3||y<3||x>=W-3||y>=H-3)&&Math.random()<.5))t[y*W+x]=1;
  for(let k=0;k<34;k++){const cx=R(3,W-4),cy=R(3,H-4),r=R(1,2);for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(inb(cx+i,cy+j)&&i*i+j*j<=r*r+1&&Math.random()<.75)t[(cy+j)*W+cx+i]=1}
  for(let k=0;k<50;k++)t[R(3,H-4)*W+R(3,W-4)]=1;
  let s=-1;for(let k=0;k<200&&s<0;k++){const x=R(W/2-8,W/2+8),y=R(H/2-8,H/2+8);s=y*W+x}
  {const sx=s%W,sy=(s/W)|0;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)if(i*i+j*j<=18)t[(sy+j)*W+sx+i]=0}
  const sx=s%W,sy=(s/W)|0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)t[(sy+j)*W+sx+i]=0;
  const d=bfs(t,s);for(let i=0;i<W*H;i++)if(!t[i]&&d[i]<0)t[i]=1;
  const obj=new Array(W*H).fill(null),dist=(a,b)=>Math.hypot(a%W-b%W,((a/W)|0)-((b/W)|0)),open=[];for(let i=0;i<W*H;i++)if(!t[i]&&i!==s)open.push(i);
  const place=(ok,mk)=>{for(let tr=0;tr<600;tr++){const c=pick(open);if(obj[c]||!ok(c,tr))continue;obj[c]=mk();return c}const c=open.find(c=>!obj[c]&&d[c]>3);if(c===undefined)return -1;obj[c]=mk();return c};
  const dens=[];for(const b of ORDER.slice().sort(()=>Math.random()-.5)){const c=place((c,tr)=>d[c]>=(tr<400?20:12)&&dens.every(e=>dist(c,e)>=(tr<400?18:10)),()=>({k:'den',b}));if(c>=0)dens.push(c)}
  const ways=[];ways.push(place((c,tr)=>d[c]>=8&&d[c]<=(tr<400?16:26)&&dens.every(e=>dist(c,e)>=5),()=>({k:'way'})));
  for(let k=0;k<2;k++)ways.push(place((c,tr)=>dens.every(e=>dist(c,e)>=5)&&ways.every(e=>e<0||dist(c,e)>=(tr<400?16:8)),()=>({k:'way'})));
  {const nf=R(0,2);for(let k=0;k<nf;k++)place(c=>d[c]>3,()=>({k:'food'}))}
  for(let k=0;k<2;k++)place(c=>d[c]>5,()=>({k:'potion'}));
  const dec=t.map(v=>!v&&Math.random()<.22?R(1,3):0),ok=open.length>=1600&&dens.length===4&&ways.every(c=>c>=0);
  return{ok,t,dec,fog:2,sealed:false,mood:0,deepN:0,seen:new Array(W*H).fill(0),obj,px:sx,py:sy,hx:sx+.5,hy:sy+.5,ex:-1,ey:-1,ox:-1,oy:-1,floor:0,surf:1,biome:'meadow',dun:null,chasers:[],ret:[]};
}
function enterSurf(){Object.assign(S,genSurf());setBiome('meadow');reveal(S.px,S.py);ax=S.px;ay=S.py;snap=true}
/* пройденные этажи 1–4 (решение владельца 2026-12-15): спустился с этажа — он пройден, с него можно начать следующую вылазку в этом подземелье. Глубже — только врата за Стражем */
const PF_MAX=4;
function pfMark(f){if(!S.dun||!S.home)return;S.dmx=S.dmx||{};S.dmx[S.dun]=Math.max(S.dmx[S.dun]||0,f);if(f<2)return;const P=S.home.pf=S.home.pf||{};P[S.dun]=Math.max(P[S.dun]||0,Math.min(PF_MAX,f-1))}
const pfOf=b=>{const p=((S.home.pf||{})[b])||0;return p>=2?p:0};
const gatesOf=b=>{const o=S.home;return((o.bg&&o.bg[b])||[]).slice().sort((a,c)=>a-c)};
function denMenu(n){const o=S.obj[n],b=BIOMES[o.b],hm=S.home,g=gatesOf(o.b);
  if(o.sealed)return dialog(b.name,Lx('<p>Серая Пелена затянула вход, как только ты вышел. До конца вылазки сюда не попасть — ищи в долине другой вход.</p><p>Долина каждый раз другая: в следующую вылазку вход в это подземелье появится уже в новом месте.</p>'),[[Lx('Понятно'),()=>{}]]);
  const pf=pfOf(o.b),rc=Math.max(PELENA_SAFE,bdOf(o.b)),opts=[[Lx('Спуститься · 1-й этаж'),()=>enterDen(n,1)]];if(pf)opts.push([Lt`Пройденный · ${pf}-й этаж`,()=>enterDen(n,pf)]);
  for(const f of g){const c=gateCost(f);opts.push([Lt`Врата · ${f}-й этаж · ${c} еды`,()=>{if(hm.food<c)return;hm.food-=c;enterDen(n,f)},hm.food<c])}
  opts.push([Lx('Отойти'),()=>say(Lx('Вход никуда не денется: его видно по свету.'))]);
  dialog(b.name,Lt`<p>${b.text}</p><p>Подземелье уходит вниз этаж за этажом: чем глубже, тем опаснее и богаче. На каждом 5-м этаже — Страж глубин.</p><p>${pf?Lt`Первые этажи до Стража сохраняются: ты прошёл ${pf}-й — можно начать с него, без лишней еды.`+' '+Lx('Но начнёшь с пройденного — пропустишь лёгкую добычу и опыт первых этажей.'):Lx('Первые этажи до Стража сохраняются: пройди этаж — и в следующий раз сможешь начать с него.')}</p><p>${Lt`Здесь Пелена дотягивается до ${rc}-го этажа: глубже, чем ты заходил в это подземелье, гибель отнимет надетое.`}</p>${g.length?Lt`<p>Открыты врата: ${g.map(f=>f+Lx('-й')).join(', ')} этаж. Еда на врата берётся из запасов убежища (там ${hm.food}).</p>`:Lx('<p>Победи Стража глубин — и откроются врата, чтобы в следующий раз начать глубже.</p>')}`,opts)}
function enterDen(n,f){const b=S.obj[n].b,sv={n};['t','dec','seen','obj'].forEach(k=>sv[k]=S[k]);S.sv=sv;S.dun=b;S.chasers=[];S.ret=[];
  enterFloor(f,f>1);save();hud();loading(Lt`${B.name} · этаж ${f}`,{k:'down'});say(f>1&&f<=PF_MAX?Lt`${B.name}, этаж ${f}: знакомая дорога.`:f>1?Lt`Врата глубин: ${B.name}, этаж ${f}.`:`${B.name}. ${B.text}`)}
function backToSurf(){const sv=S.sv;if(!sv)return extract();setDims(VW,VH);
  Object.assign(S,{t:sv.t,dec:sv.dec,seen:sv.seen,obj:sv.obj,fog:2,sealed:false,mood:0,deepN:0,ex:-1,ey:-1,ox:-1,oy:-1,floor:0,surf:1,biome:'meadow',dun:null,chasers:[],ret:[]});delete S.sv;
  const dn=S.obj[sv.n];if(dn&&dn.k==='den')dn.sealed=1;
  let p=sv.n;for(const[dx,dy]of D4){const q=sv.n+dy*W+dx;if(!S.t[q]&&!S.obj[q]){p=q;break}}S.px=p%W;S.py=(p/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;
  setBiome('meadow');reveal(S.px,S.py);ax=S.px;ay=S.py;snap=true;save();hud();loading(Lx('Тихая долина'),{k:S.bag&&S.bag.heads&&S.bag.heads.length?'upboss':'up',id:S.bag&&S.bag.heads&&S.bag.heads.length?S.bag.heads[S.bag.heads.length-1].id:0});say(Lx('Ты выбрался обратно в Тихую долину. Добыча всё ещё при тебе — донеси её до путевого камня.')+' '+Lx('За спиной Пелена затянула вход: в это подземелье до конца вылазки уже не вернуться.'))}
function wayMenu(){dialog(Lx('Путевой камень'),Lt`<p>Огонь в руне связан с твоим костром. Коснёшься — и Пелена вернёт тебя в убежище вместе с добычей: <span class="bag">${bagTxt()}</span>.</p>`,[[Lx('В убежище'),extract],[Lx('Остаться'),()=>say(Lx('Путевой камень видно издалека — вернёшься, когда захочешь.'))]])}
// новая игра: на складе простое оружие разных стилей — игрок сам выбирает, с чем идти (классов нет, сменить можно всегда)
const startKit=()=>{const w=makeItem('w',0,0,0),m=makeItem('w',0,0,2);w.atk=m.atk=3;w.nm=m.nm=0;w.nr=w.name=baseNameRu(w);locItem(w);const b=makeBow(0,0,0);b.atk=3;b.nm=0;b.nr=b.name=baseNameRu(b);locItem(b);const st=makeStaff(0,0,0);st.atk=3;st.nm=0;st.nr=st.name=baseNameRu(st);locItem(st);const dg=[0,1].map(()=>{const d=makeDagger(0,0,0);d.atk=2;d.nm=0;d.nr=d.name=baseNameRu(d);return locItem(d)});return [w,makeItem('s',0,0),twoHand(m),b,st,...dg]}; // урон 3 и 4 (двуручное)
function newRun(){S={mode:'home',hero:newHero(),home:newHome()};S.home.stash=startKit();S.home.arrows=QUIVER;/* полный колчан на старте (было 15: лучник в первых вылазках не мог купить запас, 33% провалов) */S.hero.hp=maxHp();save();showHome()}
const MAPK=['rs','ret','bf','mood','deepN','t','dec','fog','biome','b0','torch','sealed','seen','obj','px','py','ex','ey','ox','oy','floor','bag','chasers','picks','cd','bl','relics','pcdT','pcdR','surf','sv','dun','maxF','ins','insD','insW','oq','arrows','arena','arOk','beyW','dmx'];
const info=m=>MON.find(x=>x.id===m.id)||MON[0];
const spd=m=>info(m).speed+(m.spd||0);
const fleeChance=m=>m.boss?.3:Math.max(.15,Math.min(.9,.65-(spd(m)-1)*.3+(buff('spd')?.15:0)+stA('agi')*.01+(gsum('flee')+SP('flee'))/100+(has('runner')?.15:0)));
const fleeNow=()=>F?Math.max(.1,fleeChance(F.m)-.1*F.queue.filter(n=>S.obj[n]).length):0;
const SPEEDTXT=m=>{const v=spd(m);return v>=1.5?Lx('очень быстрый'):v>1.1?Lx('быстрый'):v<.8?Lx('медленный'):Lx('бежит с тобой вровень')};
// упорство погони: сколько шагов враг гонится, пока ты не рядом. Мышь отстаёт за 4–5 шагов, мёртвый рыцарь — за двадцать с лишним
function chaseLen(m){const b=info(m);return Math.max(3,Math.round((4+(b.persist-.7)/.3*24)*(m.elite||m.legend?1.4:1)*(has('runner')?.7:1)))}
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
    if(o.m.boss&&arOn())continue; // Страж в своей арене не отстаёт
    c.t++;if(c.left===undefined){c.left=Math.round(chaseLen(o.m)*(.8+Math.random()*.4));c.lm=c.left}if(d[c.n]>2)c.left--;if(c.lm&&!c.pt&&c.left<=c.lm*.35)c.pt=Date.now();
    if(d[c.n]>2&&(c.left<=0||d[c.n]<0||d[c.n]>14)){L.splice(L.indexOf(c),1);o.m.spotted=0;lost.push(o.m.name);if(o.m.hn!==undefined&&o.m.hn!==c.n)RT().push({n:c.n,fx:c.fx,fy:c.fy,w:1.6+Math.random()});continue}
  }
  if(caught.length){S.chasers=L.filter(c=>!caught.includes(c.n));const t0=performance.now();caught.forEach(n=>FX.push({k:'lunge',n,id:skOf(S.obj[n].m),v:monV(S.obj[n].m),t0}));FX.push({k:'flash',t0:t0+200});lock=1;walking=null;try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}
    say(caught.length>1?Lx('Тебя догнали!'):Lt`Враг «${S.obj[caught[0]].m.name}» догнал тебя!`);setTimeout(()=>{lock=0;ambush(caught)},550);return}
  const parts=L.map(c=>`${S.obj[c.n].m.name} — ${d[c.n]} ${plural(d[c.n],Lx('шаг'),Lx('шага'),Lx('шагов'))}`);
  if(parts.length)say((L.length>1?Lx('За тобой гонятся: '):Lx('Погоня: '))+parts.join(', ')+(lost.length?Lt`. ${lost.join(', ')} отстал(и).`:''));
  else if(lost.length)say(Lt`${lost.join(', ')} потерял(и) твой след.`);
}
function ambush(list,how=Lx('догнал тебя!')){
  list=list.filter(n=>S.obj[n]&&S.obj[n].k==='mon');if(!list.length||!inRaid())return; // за 550 мс до боя этаж мог смениться, враг — исчезнуть
  fight(list[0],list.slice(1));
  let txt='';F.amb=1;for(const n of list){const m=S.obj[n].m;F.m=m;txt+=Lt`<span class="hurt">Враг «${m.name}» ${how}</span>`+enemyHits()}
  F.amb=0;F.m=S.obj[list[0]].m;F.r++;entry(list.length>1?Lx('Тебя окружили'):how===Lx('догнал тебя!')?Lx('Погоня'):Lx('Засада'),txt);after();
}
const gateCost=f=>1+Math.floor((f-1)/5);
// ВРЕМЕННО, для проверок: обычная вылазка, но сразу вход в случайное открытое подземелье (1-й этаж), без поиска по долине
function quickDun(){depart();if(!inRaid()||!S.surf)return;const d=[];S.obj.forEach((o,i)=>{if(o&&o.k==='den'&&!o.sealed)d.push(i)});if(d.length)enterDen(pick(d),1)}
function raidMenu(){tab='prep';renderHome();$('#home').scrollTop=$('#camp').offsetHeight}
// залог Пелены отменён (правило поражения, 2026-12-14). Если в сохранении вылазка с уплаченным залогом — золото вернётся целиком
const insRefund=()=>(S.ins||[]).reduce((a,x)=>a+(x.c||0),0);
const costTxt=(c,col)=>{const m=mats();return[`<span style="color:${!col||S.home.gold>=c.g?'var(--gold)':'#ff7a70'}">${c.g} ${Lx('зол.')}</span>`,...MATK.filter(q=>c.m[q]).map(q=>`<span style="color:${!col||(m[q]||0)>=c.m[q]?MATN[q][1]:'#ff7a70'}">${MATN[q][0].toLowerCase()} ×${c.m[q]}</span>`)].join(' · ')};
// паёк в долг у Ордена (решение владельца 2026-12-16): нет еды и денег — Орден даёт паёк, долг = цена × 1,25; удерживается сам, когда золото приходит домой.
// Никаких наказаний за долг (иначе голодная спираль у новичка) — только подпись «Должник Ордена» и ворчание интенданта.
const foodP=()=>shopP(SHOP.find(x=>x[0]==='food')[3],'food'),loanQ=()=>Math.round(foodP()*1.25);
function orderLoan(){const o=S.home,q=loanQ();o.food++;o.debt=(o.debt||0)+q;return q}
function debtPay(){const o=S.home;if(!o.debt)return 0;const t=Math.min(o.debt,o.gold);o.gold-=t;o.debt-=t;return t}
function depart(go){const o=S.home,h=H_();
  if(o.stash.length>stashCap())return dialog(Lx('Склад переполнен'),Lt`<p>На складе ${o.stash.length} ${plural(o.stash.length,Lx('вещь'),Lx('вещи'),Lx('вещей'))}, а места только на ${stashCap()}. Продай, разбери или надень лишнее — или расширь склад в Постройках. Новая добыча иначе не поместится.</p>`,[[Lx('К торговцу'),()=>{tab='shop';renderHome()}],[Lx('Постройки'),()=>{tab='build';renderHome()}],[Lx('Отмена')]]);
  if(o.food<1&&!go){const p=foodP(),pc=Math.round(hngK()*100),can=o.gold>=p;if(pc>0)return dialog(Lx('Нет пайка'),Lt`<p>Еды дома нет. Голодным ты выйдешь с −${pc}% к наибольшему здоровью до конца вылазки — зелья этого не вылечат.</p>`+(can?'':Lt`<p>Денег на паёк нет — но Орден даст его в долг. Вернёшь ${loanQ()} золота: Орден сам удержит их, когда принесёшь добычу домой.</p>`),
    [can?[Lt`Купить паёк и идти · ${p}`,()=>{o.gold-=p;o.food++;depart(1)}]:[Lx('Взять паёк в долг у Ордена'),()=>{orderLoan();depart(1)}],[Lx('Идти голодным'),()=>depart(1)],[Lx('Отмена')]])}
  startRaid()}
function startRaid(start=1){
  const h=H_(),o=S.home;let hungry=false;
  if(start>1){o.food-=gateCost(start);h.hp=maxHp()}
  else if(o.food>0){o.food--;h.hp=maxHp()}else hungry=true;
  h.potions=Math.min(potMax(),o.potions);o.potions-=h.potions;h.ps=Math.min(2,o.ps||0);o.ps=(o.ps||0)-h.ps;h.pm=Math.min(2,o.pm||0);o.pm=(o.pm||0)-h.pm;o.raids++;
  const fl=Math.min(2,o.oil||0);o.oil=(o.oil||0)-fl;
  const pk=Math.min(5,o.picks||0);o.picks=(o.picks||0)-pk;S.picks=pk;S.arrows=Math.min(QUIVER,o.arrows||0);o.arrows=(o.arrows||0)-S.arrows;h.chg=maxChg();delete h.mana; // стрелы — до полного колчана (QUIVER), лишние остаются дома; заряды посоха — полные
  {const n=SLOTS.filter(([k])=>h[k]&&h[k].crk).length;if(n)setTimeout(()=>{if(inRaid())say(Lt`Снаряжение надломлено: ${n}`)},3600)}
  if(wKind()==='staff'&&!o.staffTip){o.staffTip=1;setTimeout(()=>{if(inRaid())say(Lx('Посох: нажми на врага в 3 клетках — заряд магии бьёт сквозь броню. Заряды видно наверху, новый набирается сам за несколько секунд. Вплотную посох бьёт слабо.'))},2500)}
  if(wKind()==='dagger'&&!o.dagTip){o.dagTip=1;setTimeout(()=>{if(inRaid())say(Lx('Кинжал: удары быстрые, но слабые, сила — от ловкости. Подкрадись к врагу незамеченным и ударь первым — удар «врасплох» в 2,5 раза сильнее. Во второй руке может быть ещё один кинжал.'))},2500)}
  if(wKind()==='bow'&&!o.bowTip){o.bowTip=1;setTimeout(()=>{if(inRaid())say(Lx('Лук: нажми на врага вдали — герой выстрелит, если враг на виду и стрелы есть. Вплотную лук бьёт слабо — отходи и стреляй снова.'))},2500)}
  apprMark();S.mode='raid';S.bag={gold:0,food:0,items:[]};ordStart();S.oq={kill:{},elite:0,lchest:0,deep:{},kills:0,pot:0};SLOTS.forEach(([k])=>{if(h[k]&&!h[k].id)h[k].id=newId()});S.rs={k:0,xp:0,lv:h.lvl,g0:gearSig(),own:SLOTS.map(([k])=>h[k]&&h[k].id).filter(Boolean)};if(hungry){S.rs.hng=hngK();h.hp=maxHp()} /* голод: меньше наибольшего здоровья до конца вылазки — зельем не снять */ /* own — что взято из убежища: при поражении остаётся (надломленным), найденное — пропадает */LOG=[];S.b0=R(0,3);S.torch=60+fl*20;S.maxF=0;enterSurf();
  save();showRaid();hud();loading(undefined,{k:'depart'},undefined,Lx('Ты выходишь из убежища и идёшь по лесной тропе к Пелене. За ней — Тихая долина и входы в подземелья.'));
  say(Lx('Пелена выпустила тебя в Тихой долине. ')+(hungry?Lt`Ты вышел голодным: −${Math.round(S.rs.hng*100)}% к наибольшему здоровью до конца вылазки. `:'')+Lx('Ищи входы в подземелья — их видно по столбам света. Путевой камень вернёт тебя к костру.'));
}
function bagTxt(){const b=S.bag,p=[];if(b.gold)p.push(b.gold+Lx(' золота'));if(b.food)p.push(b.food+Lx(' еды'));if(b.items.length)p.push(b.items.length+' '+(b.items.length===1?Lx('вещь'):b.items.length<5?Lx('вещи'):Lx('вещей')));if(b.mat)MATK.forEach(k=>{if(b.mat[k])p.push(MATN[k][0].toLowerCase()+' ×'+b.mat[k])});if(b.heads&&b.heads.length)p.push(Lx('трофейные головы ×')+b.heads.length);return p.join(', ')||Lx('пусто')}
// снимок надетого на старте вылазки: в итогах покажем, что надето по дороге (эти вещи на герое, а не на складе)
function gearSig(){const h=H_();return SLOTS.map(([k])=>h[k]?JSON.stringify(Object.assign({},h[k],{kv:0})):'')}
function extract(){
  const h=H_(),o=S.home,b=S.bag;
  b.items.forEach(it=>it.kv=1);apprMark();o.gold+=b.gold;o.food+=b.food;o.stash.push(...b.items);if(b.mat){const m=mats();MATK.forEach(k=>m[k]+=(b.mat[k]||0))}o.potions+=h.potions;h.potions=0;o.ps=(o.ps||0)+(h.ps||0);o.pm=(o.pm||0)+(h.pm||0);h.ps=h.pm=0;o.picks=(o.picks||0)+(S.picks||0);o.arrows=(o.arrows||0)+(S.arrows||0);o.saved++;o.best=Math.max(o.best,S.floor||0,S.maxF||0);bdSave();
  const hd=b.heads||[];if(hd.length)(o.tro=o.tro||[]).push(...hd);const ref=insRefund();o.gold+=ref;const debt=debtPay(); // залог отменён (2026-12-14): уплаченный в старых сохранениях — назад целиком
  const ord=ordApply(),rs=S.rs||{k:0,xp:0,lv:h.lvl},sd={ord,fl:Math.max(S.floor||0,S.maxF||0),k:rs.k,xp:rs.xp,lv:h.lvl-rs.lv,lvl:h.lvl,gold:b.gold+0,food:b.food,mat:b.mat,heads:hd.length,items:b.items.slice(),ref,debt,debtLeft:o.debt||0,wore:rs.g0?SLOTS.map(([k],i)=>h[k]&&gearSig()[i]!==rs.g0[i]?h[k]:null).filter(Boolean):[]};
  const road=!!S.surf,txt=bagTxt(),sc=road?{k:'road',id:hd.length?hd[hd.length-1].id:0}:hd.length?{k:'upboss',id:hd[hd.length-1].id}:{k:'up'};MAPK.forEach(k=>delete S[k]);S.mode='home';h.hp=maxHp();save();showHome();
  sc.done=()=>raidSum(true,sd);
  loading(road?Lx('Дорога домой'):Lx('Подъём к свету'),sc,Lx('Убежище'),road?(hd.length?Lx('Ты сворачиваешь с поляны на лесную тропу с мешком добычи и головой поверженного врага. Вдали уже светится окно убежища.'):Lx('Ты сворачиваешь с поляны на лесную тропу. Мешок оттягивает плечо, а вдали уже светится окно убежища.')):hd.length?Lx('Ты выбираешься наверх с мешком добычи и головой поверженного врага. У костра тебя уже ждут.'):Lx('Ты выбираешься наверх с мешком добычи. Впереди тёплый свет костра.'),Lx('К костру'));
}
function askOut(){
  dialog(Lx('Выход на поверхность'),Lt`<p>Отсюда можно вернуться в убежище${S.sv?Lx(' или подняться в Тихую долину и поискать другие подземелья'):''}. В рюкзаке: <span class="bag">${bagTxt()}</span>.</p><p>Если пойдёшь дальше и погибнешь, потеряешь всё, что несёшь.</p>`,
    [[Lx('В убежище'),extract],...(S.sv?[[Lx('Наверх, в долину'),backToSurf]]:[]),[Lx('Остаться'),()=>say(Lx('Выход отмечен на карте светом.'))]]);
}
// обзор в подземелье: на сколько светит факел (полный 3 клетки, слабый 2, погасший 1; «Разведчик» +1). Стены закрывают видимость.
const lightR=()=>(S.torch>30?3:S.torch>0?2:1)+(has('scout')?1:0);
function los(x0,y0,x1,y1){let dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx-dy,x=x0,y=y0;
  while(!(x===x1&&y===y1)){const e2=2*e;let mx=false,my=false;if(e2>-dy){e-=dy;x+=sx;mx=true}if(e2<dx){e+=dx;y+=sy;my=true}
    if(mx&&my&&S.t[y*W+x-sx]&&S.t[(y-sy)*W+x])return false;if(x===x1&&y===y1)break;if(S.t[y*W+x])return false}return true}
function lightReveal(x,y){const r=lightR();for(let j=-r-1;j<=r+1;j++)for(let i=-r-1;i<=r+1;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;const d=Math.hypot(i,j);if(d>r+1.3||!los(x,y,X,Y))continue;
  const n=Y*W+X;if(d<=r+.3)S.seen[n]=2;else if(!S.seen[n])S.seen[n]=1}}
function reveal(x,y){if(!S.surf){lightReveal(x,y);keenReveal(x,y)}if(S.surf){for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){if(i*i+j*j>28)continue;const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;S.seen[Y*W+X]=2}return}if(has('scout'))for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;const n=Y*W+X;if(!S.seen[n])S.seen[n]=1}
  S.seen[y*W+x]=2;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;const n=Y*W+X;if(S.t[n])S.seen[n]=2;else if(!S.seen[n])S.seen[n]=1}}

