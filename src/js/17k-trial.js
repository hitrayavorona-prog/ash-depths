/* ---------- «Проба боя» (6а, решение владельца 2026-12-24): комната, герой с мечом, манекен ---------- */
// Настоящая игра не меняется: перед пробой она сохраняется, во время пробы save() молчит, а выход перезагружает страницу — игра поднимается из сохранения.
// Герой, снаряжение и комната всегда одинаковые, чтобы сравнивать только ощущение боя.
const FP_X0=6,FP_X1=14,FP_Y0=6,FP_Y1=16,FP_COL=[[8,11],[12,11]];let fpT=0;
function fpHero(){const h=H_(),L=10,mk=(ty,v)=>{const it=makeItem(ty,3,0,v,3);if(ty!=='w')it.mt='p';it.s=7;return it};
  Object.assign(h,{lvl:L,str:5+(L-1)*ST_UP,agi:5+(L-1)*ST_UP,int:5+(L-1)*ST_UP,vit:5+(L-1)*ST_UP});S.home.lvShown=L;
  h.weapon=mk('w',0);h.armor=mk('a',0);h.helmet=mk('h',0);h.boots=mk('b',2);h.shield=null}
function fpRoom(){for(let i=0;i<W*H;i++){const x=i%W,y=(i/W)|0;S.t[i]=x>=FP_X0&&x<=FP_X1&&y>=FP_Y0&&y<=FP_Y1?0:1;S.obj[i]=null;S.seen[i]=2;if(S.dec)S.dec[i]=0}
  FP_COL.forEach(([x,y])=>S.t[y*W+x]=1);
  walking=null;stopMove();S.px=10;S.py=13;S.hx=10.5;S.hy=13.5;S.face=1;S.ex=S.ey=S.ox=S.oy=-5;S.mood=0;S.known=0;S.torch=100;S.chasers=[];S.ret=[];
  const m=mkMon(MON.find(q=>q.id==='dknight'),1);Object.assign(m,{sk:'tdum',name:Lx('Манекен'),dummy:1,coward:false,xp:0,gold:0,elite:null,deep:0,max:9999,hp:9999});S.obj[10*W+10]={k:'mon',m};ax=S.px;ay=S.py;snap=true}
function fpStart(){if(!S||fpOn)return;save();try{fpReal=JSON.parse(JSON.stringify(S))}catch(e){fpReal=null}fpOn=true;fpRoomLoad();fpAtkLoad();fpSnd();addEventListener('pointerdown',fpSnd,{passive:true});
  S={mode:'home',hero:newHero(),home:newHome()};fpHero();startRaid();S.dun='crypt';enterFloor(1);fpRoom();H_().hp=maxHp();H_().potions=0;
  ['#load','#dlg','#title'].forEach(s=>{const e=$(s);if(e)e.hidden=true});LOG=[];$('#msg').textContent='';{const r=$('#rmsg');if(r)r.hidden=true}hud();mfBtn();fpUi();clearInterval(fpT);
  fpT=setInterval(()=>{if(!fpOn)return;S.torch=100;const o=S.obj.find(o=>o&&o.k==='mon'&&o.m.dummy);if(o&&o.m.hp<o.m.max/2)o.m.hp=o.m.max},500)}
function fpExit(){try{sessionStorage.setItem('fpBack','1')}catch(e){}location.reload()} /* после перезагрузки — сразу туда, откуда вошли (лагерь), мимо заставки: см. 18-boot.js */
// Кнопки пробы движения: скорость героя, вид движения и камера. После выбора владельца они уйдут. Скорость меняется только здесь, у врагов и в остальной игре — прежняя
// m — управление (a автоатака, b кнопка, c короткое касание поля ходьбы), lk — замах держит героя на месте, ad — пауза перед автоатакой (мс), rg — дальность удара (клетки),
// r — манекен (0 стоит, 1 салазки, 2 ходит), ct — урон в миг контакта. В ручных режимах (b, c) урон всегда считается в миг контакта: иначе не ударить в пустоту
/* Стандарт 1.0 (владелец 2026-12-25): герой А, обычный шаг, скорость 1,8, камера за героем, замах запирает 0,15 с. Остальные варианты остаются в настройках */
const FP_V1={v:1.8,g:'walk',c:'hero',ct:'1',r:'0',m:'a',lk:'1',ad:'200',rg:'1.39',hv:'1',hb:'a'};
/* Версия 1.1 (владелец 2026-12-25): тот же герой А, но меч — отдельный слой поверх тела, и боевая стойка как у гибрида (вправо и влево) */
const FP_V11={...FP_V1,hb:'c'};
/* Версия 1.2 (владелец 2026-12-25): 1.1 + бег как у гибрида (вправо и влево); управление (Auto/Button/Tap) и походка выбираются свободно, версия остаётся 1.2 */
const FP_V12={...FP_V1,hb:'d'};
const FP_SET={...FP_V12,ls:'r',dm:'',ps:'3',wp:'a',ns:'1',sd:'o'}; /* ns — правая сторона: 0 прежняя, 1 новая боевая стойка и удар из неё (владелец 2026-12-25: «Правую сторону принимаю за визуальную основу»); sd — щит (только с новой стойкой): 0 нет, o Ордена, r круглый */ /* wp — опыт «сменяемое оружие» (только вправо): a наш меч как есть, b топор, c меч-картинка */ /* hb — герой: a наш, b — «Герой Б» (PixelLab как есть), h — гибрид (тело PixelLab, меч и удар наши); оба только вправо; dm — показ движения Б */ /* hv — попадание: 1 клинок упёрся (дерево, латы), 0 прежний провод насквозь */let fpOpen=false;
const fpK=()=>fpOn?FP_SET.v/HSPD:1,fpMan=()=>fpOn&&FP_SET.m!=='a',fpPadTap=()=>fpOn&&FP_SET.m==='c',fpReach=()=>+FP_SET.rg,fpSettle=()=>+FP_SET.ad;
const FP_ROWS_UI=[['Preset','ps',[['1','1.0'],['2','1.1'],['3','Standard 1.2']]],['Stance (right, left)','ns',[['0','Old'],['1','New']]],['Shield (right, left)','sd',[['0','None'],['o','Order'],['r','Round']]],['Control','m',[['a','Auto'],['b','Button'],['c','Tap']]],['Windup','lk',[['0','Free'],['1','Locks 0.15 s']]],['Auto-attack','ad',[['200','Delay 0.2 s'],['0','No delay']]],['Range','rg',[['1.45','1.45'],['1.39','1.39']]],['Hit','hv',[['0','Through'],['1','Stops']]],
  ['Dummy','r',[['0','Still'],['1','Rail'],['2','Walks']]],['Damage','ct',[['0','Instant'],['1','On contact']]],['Speed','v',[['1.6','1.6'],['1.8','1.8'],['2','2.0'],['2.4','2.4']]],['Gait','g',[['walk','Walk'],['wide','Wide'],['run','Run']]],['Camera','c',[['fix','Fixed'],['hero','Follow']]],['Hero','hb',[['a','A 1.0'],['c','A 1.1'],['d','A 1.2'],['b','B'],['h','Hybrid']]],['Left sword','ls',[['r','Right hand'],['n','Near hand']]],['Weapon (right, left)','wp',[['a','Sword'],['b','Axe'],['c','Sword 2']]],['Show','dm',[['st','Stance'],['hurt','Hurt'],['die','Death']]]];
// Настройки пробы свёрнуты под одну кнопку: во время боя видно поле, героя, манекен и управление. Счётчики — внутри, под настройками
function fpUi(){let b=$('#fpB');if(!b){b=document.createElement('div');b.id='fpB';
  b.innerHTML=`<button data-l="o"></button><section>${FP_ROWS_UI.map(([t,k,L])=>`<div><b>${Lx(t)}</b>${L.map(([v,n])=>`<button data-k="${k}" data-v="${v}">${Lx(n)}</button>`).join('')}</div>`).join('')}<p></p><div><button data-l="z">${'Reset count'}</button><button data-l="x">${'Exit'}</button></div></section>`;
  b.onclick=e=>{const t=e.target.closest('button');if(!t)return;const l=t.dataset.l;if(l==='x')return fpExit();if(l==='o')fpOpen=!fpOpen;else if(l==='z')fpZero();else{const k=t.dataset.k;FP_SET[k]=k==='v'?+t.dataset.v:t.dataset.v;fpDuSet(k);if(k==='sd'&&FP_SET.sd!=='0')FP_SET.ns='1';if(k==='ns'&&FP_SET.ns==='0'||k==='ps'||k==='hb'){FP_SET.ns='0';FP_SET.sd='0'}if((k==='sd'||k==='ns')&&FP_SET.ns==='1')FP_SET.hb='d';if(k==='ps')Object.assign(FP_SET,t.dataset.v==='3'?FP_V12:t.dataset.v==='2'?FP_V11:FP_V1);FP_SET.ps=Object.keys(FP_V1).every(q=>q==='hb'||FP_SET.hb==='d'&&(q==='m'||q==='g')||FP_SET[q]==FP_V1[q])?({a:'1',c:'2',d:'3'}[FP_SET.hb]||''):'';if(k==='r')fpSt.w0=performance.now();if(k==='dm'){fpSt.dm=[t.dataset.v,performance.now()+250];if(FP_SET.hb==='a'||FP_SET.hb==='c'||FP_SET.hb==='d')FP_SET.hb='h';fpOpen=false}if((k==='hb'||k==='dm')&&FP_SET.hb!=='a')fpA.d=fpA.td=0; /* «Герой Б» нарисован только вправо — поворачиваем его туда */if(k==='m'){mfBuf=null;fpSt.buf=0}}fpUi()};$('#view').append(b);
  const a=document.createElement('button');a.id='fpAt';a.innerHTML='<i></i>'+tkImg({id:'atk_sword'});a.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});a.addEventListener('pointerdown',e=>{e.preventDefault();fpSnd();fpPress()});$('#view').append(a);
  // контуры зелья и четырёх приёмов — там же, где они в игре. Ничего не делают: только считают, сколько раз палец их задел
  const g=document.createElement('div');g.id='fpGh';g.innerHTML='<i>'+'potion'+'</i><i>1</i><i>2</i><i>3</i><i>4</i>';g.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  g.addEventListener('pointerdown',e=>{const t=e.target.closest('i');if(!t)return;e.preventDefault();fpC.gh++;t.classList.add('ht');setTimeout(()=>t.classList.remove('ht'),220);fpStat()});$('#view').append(g)}
  [['pot'],['t',0],['t',1],['t',2],['t',3]].forEach((a,i)=>{const[cr,cb]=ctlC(...a),e=$('#fpGh').children[i];e.style.right=cr-28+'px';e.style.bottom=cb-28+'px'});
  b.querySelectorAll('[data-k]').forEach(t=>t.classList.toggle('on',String(FP_SET[t.dataset.k])===t.dataset.v));b.classList.toggle('op',fpOpen);
  b.firstChild.textContent=fpOpen?'Close settings':'Settings · '+{a:'Auto',b:'Button',c:'Tap'}[FP_SET.m];b.hidden=false;$('#fpAt').hidden=FP_SET.m!=='b';fpStat();fpLoad()}
// Неподвижная камера: комната целиком между кнопками и низом экрана. Не помещается по высоте — сдвигается ровно настолько, чтобы герой был виден
function fpCamT(w,h){if(!fpOn||FP_SET.c!=='fix')return null;const b=$('#fpB'),top=(b?b.offsetTop+b.firstChild.offsetHeight+8:0)+CS*.55,y=FP_Y0*CS-top;
  return[(FP_X0+FP_X1+1)/2*CS-w/2,Math.max(y,Math.min((FP_Y1+1)*CS+CS*.3-h,S.hy*CS+CS*2.2-h))]}
/* ---------- комната пробы: рисунок FP_ROOM (17k1-room.js), точка пола = точка героя ---------- */
// Лист один раз переводится в точки экрана (fpR.b), дальше каждый кадр — одна картинка вместо сотни плиток. Правила комнаты те же: стены и две колонны — клетки S.t
const fpR={i:null,o:null,b:null,k:0,h:null};
function fpRoomLoad(){if(fpR.i)return;const L=s=>{const i=new Image();i.src=s;return i};fpR.i=L(FP_ROOM.src);fpR.o=L(FP_ROOM.col)}
function fpRoomBake(){const R=FP_ROOM,k=CS/R.c*dpr;if(fpR.k===k&&fpR.b)return true;if(!fpR.i.naturalWidth||!fpR.o.naturalWidth)return false;
  // целое число точек экрана на точку рисунка — ровно; иначе сначала крупно без сглаживания, потом плавно до размера: точки остаются одинаковыми
  const up=i=>{const w=Math.round(i.naturalWidth*k),h=Math.round(i.naturalHeight*k),mk=(s,W1,H1,sm)=>{const c=document.createElement('canvas');c.width=W1;c.height=H1;const q=c.getContext('2d');q.imageSmoothingEnabled=sm;q.imageSmoothingQuality='high';q.drawImage(s,0,0,W1,H1);return c};
    if(Math.abs(k-Math.round(k))<1e-6)return mk(i,w,h,false);const n=Math.ceil(k);return mk(mk(i,i.naturalWidth*n,i.naturalHeight*n,false),w,h,true)};
  fpR.b=up(fpR.i);fpR.c=up(fpR.o);fpR.k=k;return true}
function fpRoomDraw(ox,oy){if(!fpOn)return false;fpRoomLoad();if(!fpRoomBake())return true;const R=FP_ROOM,z=CS/R.c;ctx.drawImage(fpR.b,ox+FP_X0*CS-R.pad*z,oy+FP_Y0*CS-R.top*z,fpR.b.width/dpr,fpR.b.height/dpr);return true}
// герой за колонной: её верх рисуется ещё раз поверх героя, с тем же светом факела. hx, hy — левый верх героя
function fpRoomFront(F,ox,oy,hx,hy){if(!fpOn||!fpR.b)return;const R=FP_ROOM,z=CS/R.c;FP_COL.forEach(([x,y],i)=>{const X=ox+x*CS,Y=oy+y*CS;if(hy>=Y||hy<Y-CS*1.6||Math.abs(hx-X)>CS*1.7)return;
  F.push([Y,()=>{const w=fpR.c.width/FP_COL.length,h=fpR.c.height,c=fpR.h||(fpR.h=document.createElement('canvas'));if(c.width!==Math.ceil(w)||c.height!==h){c.width=Math.ceil(w);c.height=h}const q=c.getContext('2d'),Y0=Y-R.up*z;q.globalCompositeOperation='source-over';q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,c.width,h);q.drawImage(fpR.c,i*w,0,w,h,0,0,w,h);
    q.globalCompositeOperation='source-atop';q.setTransform(dpr,0,0,dpr,-X*dpr,-Y0*dpr);const cx=hx+CS/2,cy=hy+CS/2,g=q.createRadialGradient(cx,cy,0,cx,cy,CS*2.6);g.addColorStop(0,`rgba(${B.light},.16)`);g.addColorStop(1,`rgba(${B.light},0)`);q.fillStyle=g;q.fillRect(X,Y0,CS+2,h/dpr);ctx.drawImage(c,X,Y0,c.width/dpr,h/dpr)}])})}
/* ---------- рисованный удар мечом (FP_ATK, 17k2-strike.js). Пока одна сторона — вправо ---------- */
// Бой не меняется: урон считает mfHit в миг начала удара. Здесь только рисунок и то, что видно и слышно в кадр контакта.
const fpSt={img:{},n:0,miss:0,sw:0,lk:0,w0:0,buf:0,last:0};let fpAc=null,fpHitNow=null,fpTp=null;
// счётчики для сравнения режимов: начато ударов, нажатий, слишком рано, отказов (на ходу или нет рисунка удара в эту сторону), самая короткая пауза между ударами, самое долгое «веду палец, а герой стоит»
const fpC={sw:0,pr:0,early:0,ref:0,gap:0,hold:0,h0:0,gh:0};
// Опыт «сменяемое оружие» (вправо): тело без оружия + слой оружия в той же раскладке (docs/design/hero/blue/tools/weapon_layers.py). Меч «a» — прежние листы, как есть.
// fpWpn(k) → [лист тела без оружия, лист-слой, клетка слоя] или null, пока не выбрано другое оружие или листы не загрузились
function fpWpn(k){const w=FP_SET.wp;if(w==='a'||typeof FP_WPN==='undefined'||!FP_WPN[w])return null;const W=fpSt.wp||(fpSt.wp={}),g=(id,src)=>{if(!W[id]){W[id]=new Image();W[id].src=src}return W[id]};
  if(k==='sw'){const i=g(w+'sw',FP_WPN[w].sw);return i.naturalWidth?[null,i,null]:null}
  const b=g(k+'0',FP_WPN[k+'0']),o=g(w+k,FP_WPN[w][k]);return b.naturalWidth&&o.naturalWidth?[b,o,FP_WPN[w][k+'c']]:null}
function fpAtkLoad(){if(!FP_ATK[4])FP_ATK[4]={...FP_ATK[0],mir:1};for(const d of [2,6])if(!FP_ATK[d])FP_ATK[d]={...FP_ATK[0],ud:1}; /* вверх и вниз: сроки те же; рисунок — слои новой стойки (FP_NS.D, FP_NS.U) */ /* удар влево — зеркало удара вправо (владелец 2026-12-25: лево и право готовы полностью) */
  for(const d in FP_ATK)if(!fpSt.img[d]){const i=new Image();i.src=FP_ATK[d].src;fpSt.img[d]=i}}
function fpDir(dx,dy){return Math.round(Math.atan2(dy,dx)/(Math.PI/4))&7}
function fpStrike(dx,dy,shot,tk){if(!fpOn||shot||tk||wKind()!=='sword')return 0;const d=fpPic(fpDir(dx,dy),dx),K=FP_ATK[d];if(!K)return 0; /* правила удара одни во все восемь сторон; рисунок — своей стороны или ближайшей готовой */let t=0;for(let j=0;j<K.hit;j++)t+=K.tk[j];return Math.round(t*1000/60)}
// кадр удара по времени от его начала: [сторона, номер кадра] или null, когда удар кончился. Шаг с места после кадра контакта обрывает возврат в стойку
function fpAtkAt(now,mov){let f=null;for(const q of FX)if(q.k==='hsw'&&q.st&&now>=q.t0)f=q;if(!f)return null;const K=FP_ATK[f.st-1];let e=now-f.t0;if(f.h&&e>f.h[0])e=Math.max(f.h[0],e-f.h[1]); /* пауза попадания: рисунок стоит на кадре контакта */
  let t=e*.06,i=0;while(i<K.n&&t>=K.tk[i])t-=K.tk[i++];if(i>=K.n||(mov&&i>K.hit)){f.st=0;return null}return[f.st-1,i,f.ms&&K.ms[i]!==undefined?K.ms[i]:f.h&&FP_SET.hv==='1'&&K.hs[i]!==undefined?K.hs[i]:i,t|0,f.ms?'m':'h']} /* [3] — тик внутри кадра, [4] — промах или попадание: для новой стойки */ /* промах: клинок прошёл свободно — те же кадры, но со следом */
// звук: короткий глухой стук по дереву. Включается первым касанием в пробе (так требует телефон); на беззвучном режиме его не слышно
function fpSnd(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;fpAc=fpAc||new C();if(fpAc.state==='suspended')fpAc.resume()}catch(e){}}
function fpThock(){fpSt.n++;const a=fpAc;if(!a||a.state!=='running')return;try{const t=a.currentTime,g=a.createGain();g.gain.value=.5;g.connect(a.destination);
  const b=a.createBuffer(1,a.sampleRate*.06|0,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2.5);
  const n=a.createBufferSource(),f=a.createBiquadFilter(),gn=a.createGain();n.buffer=b;f.type='bandpass';f.frequency.value=850;f.Q.value=1.2;gn.gain.value=.55;n.connect(f);f.connect(gn);gn.connect(g);n.start(t);
  const o=a.createOscillator(),go=a.createGain();o.type='sine';o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(70,t+.09);go.gain.setValueAtTime(.7,t);go.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(go);go.connect(g);o.start(t);o.stop(t+.13)}catch(e){}}
// промах: свист клинка по воздуху
function fpWhoosh(){fpSt.miss++;const a=fpAc;if(!a||a.state!=='running')return;try{const t=a.currentTime,b=a.createBuffer(1,a.sampleRate*.16|0,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++){const q=i/d.length;d[i]=(Math.random()*2-1)*Math.sin(q*Math.PI)}
  const n=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();n.buffer=b;f.type='bandpass';f.Q.value=2.5;f.frequency.setValueAtTime(700,t);f.frequency.exponentialRampToValueAtTime(2600,t+.07);f.frequency.exponentialRampToValueAtTime(900,t+.16);g.gain.value=.32;n.connect(f);f.connect(g);g.connect(a.destination);n.start(t)}catch(e){}}
const FP_WALK=2600;
// манекен на салазках: на каждый второй замах откатывается на клетку от героя и возвращается — проверить удар по отошедшему врагу без новых рисунков
function fpRailOff(m,now){if(FP_SET.r==='2')return[.75*(1-Math.cos((now-fpSt.w0)*Math.PI*2/FP_WALK)),0]; /* ходит: от своего места на полторы клетки вправо и обратно, без остановок */
  for(const f of FX)if(f.k==='fprail'&&f.m===m){const e=now-f.t0,z=q=>1-(1-q)*(1-q),a=e<20?0:e<150?z((e-20)/130):e<600?1:e<950?1-z((e-600)/350):0;return[f.dx*a,f.dy*a]}return[0,0]}
// начало рисованного удара. Возвращает true, когда включён опыт «урон в миг контакта»: тогда сейчас только замах, а попадание решит fpContact
function fpBegin(o,perfect,ux,uy,now,vd){if(FP_SET.r==='1'&&++fpSt.sw%2===0)FX.push({k:'fprail',m:o.m,dx:ux,dy:uy,t0:now});
  fpC.sw++;if(fpSt.last&&(!fpC.gap||now-fpSt.last<fpC.gap))fpC.gap=now-fpSt.last;fpSt.last=now;fpSt.lk=now+vd;fpStat();
  if(FP_SET.ct!=='1'&&!fpMan())return false;FX.push({k:'hsw',dx:ux,dy:uy,t0:now,st:fpPic(fpDir(ux,uy),ux)+1},{k:'fpd',t0:now+vd,a:now,o,perfect});return true}
// опыт: клинок дошёл — цель ещё в досягаемости (с допуском)? Да — обычный расчёт удара mfHit, прямо сейчас. Нет — промах: ни урона, ни отклика, только свист
function fpLand(f,now){const n=mfCell(f.o);if(n<0||busy())return;const[x,y]=monPos(n),r=fpRailOff(f.o.m,now),d=Math.hypot(x+r[0]-S.hx,y+r[1]-S.hy);
  if(d>fpReach()){const h=FX.find(q=>q.k==='hsw'&&q.t0===f.a);if(h)h.ms=1;fpWhoosh();fpStat();return}
  const k=FX.length;fpHitNow={t0:f.a};try{mfHit(f.o,f.perfect)}finally{fpHitNow=null}for(let i=k;i<FX.length;i++)if(FX[i].k==='mhit'&&FX[i].sp){FX[i].sp[0]+=r[0];FX[i].sp[1]+=r[1]}}
// миг контакта: прежний стоп-кадр игры (mfStop), на те же мгновения замирает рисунок удара, и стук — не в начале удара, а когда клинок дошёл
function fpContact(now){if(fpSt.buf&&now>=mfNext){fpSt.buf=0;fpSwing(now)}
  {const blk=(mv.x||mv.y)&&(fpHeld(now)||now<mfStop);if(blk){if(!fpC.h0)fpC.h0=now;if(now-fpC.h0>fpC.hold)fpC.hold=Math.round(now-fpC.h0)}else if(fpC.h0){fpC.h0=0;fpStat()}}
  for(const f of FX.filter(f=>f.k==='fpd'&&!f.on&&now>=f.t0)){f.on=1;fpLand(f,now)}
  now=performance.now(); /* отклик попадания — в том же кадре, что и само попадание */
  for(const f of FX)if(f.k==='fpc'&&!f.on&&now>=f.t0){f.on=1;mfStop=Math.max(mfStop,now+f.d);const h=FX.find(q=>q.k==='hsw'&&q.t0===f.a);if(h)h.h=[f.t0-f.a,f.d];fpThock();fpStat()}}
// замах держит героя на месте — только до кадра контакта (0,15 с). Палец всё это время ведёт поле ходьбы: фиксация кончилась — герой сразу идёт, отпустил палец — стоит
const fpHeld=now=>fpOn&&FP_SET.lk==='1'&&now<fpSt.lk;
/* ---------- ручной удар: кнопка (b) или короткое касание поля ходьбы (c). Одно нажатие — один удар, герой к цели сам не идёт ---------- */
// Удар начинается и без цели в досягаемости: попал или нет, решает кадр контакта (fpLand). Темп тот же, что у автоатаки: раньше готовности оружия удара нет.
// Нажал чуть раньше (до 0,38 с, как прежний запас тапа MF_EARLY) — удар выйдет сам, как только оружие готово; ещё раньше — нажатие пропадает и идёт в счёт «рано»
function fpPress(){if(!fpMan()||!inRaid()||busy()||F||fpDuOver())return false;const now=performance.now(),left=mfNext-now;fpC.pr++;
  if(mv.x||mv.y||tpath){fpC.ref++;fpStat();return false} /* на ходу удара нет — как и у автоатаки */
  if(left>MF_EARLY){fpC.early++;FX.push({k:'mcd',t0:now});fpStat();return false}
  if(left>0){fpSt.buf=1;fpStat();return true}
  return fpSwing(now)}
function fpSwing(now){let n=-1,bd=1e9;mfHero();for(let i=0;i<W*H;i++){const o=S.obj[i];if(!o||o.k!=='mon'||S.seen[i]!==2)continue;const[x,y]=monPos(i),d=Math.hypot(x-S.hx,y-S.hy);if(d<bd){bd=d;n=i}}
  if(n<0||heroMoving()&&(mv.x||mv.y)){fpC.ref++;fpStat();return false}const o=S.obj[n],[x,y]=monPos(n);
  // рисованный удар пока один — вправо: в остальные стороны бьём по-прежнему и только цель в досягаемости (в пустоту ударить нечем)
  if(!fpStrike(x-S.hx,y-S.hy,false,null)&&!mfNear(n)){fpC.ref++;FX.push({k:'mcd',t0:now});fpStat();return false}
  mfTgt=o.m;const ok=mfHit(o,false);fpStat();return ok}
// поле ходьбы в режиме «касание»: палец коснулся и отпустил, не сдвинув героя, быстрее 0,3 с — это удар. Повёл палец — это ходьба, удара при отпускании нет
function fpPadSeen(){if(!fpTp||fpTp.id!==padP)fpTp={id:padP,t:performance.now(),mv:0};if(mv.x||mv.y)fpTp.mv=1}
function fpPadUp(e){const t=fpTp;fpTp=null;return!!(fpPadTap()&&t&&e&&e.type==='pointerup'&&!t.mv&&performance.now()-t.t<=FP_TAP)}
const FP_TAP=300;
function fpZero(){Object.assign(fpC,{sw:0,pr:0,early:0,ref:0,gap:0,hold:0,h0:0,gh:0});fpSt.n=fpSt.miss=0;fpSt.last=0}
function fpStat(){const p=document.querySelector('#fpB p');if(!p)return;const c=fpC;p.textContent=`${'Swings'} ${c.sw} · ${'hit'} ${fpSt.n} · ${'miss'} ${fpSt.miss}`+(fpMan()?` · ${'presses'} ${c.pr} · ${'early'} ${c.early} · ${'refused'} ${c.ref}`:'')+` · ${'min gap'} ${c.gap?(c.gap/1000).toFixed(2):'—'} · ${'finger waited up to'} ${c.hold} ${'ms'} · ${'ghost taps'} ${c.gh}`+fpDuStat()}
function fpAtUi(now){const a=$('#fpAt');if(!a||a.hidden)return;const left=mfNext-now,p=left>0?1-left/(heroCd()*1000):1,st=''+Math.round(p*50);if(a._st===st)return;a._st=st;a.style.setProperty('--p',(p*100).toFixed(1)+'%');a.classList.toggle('rd',p>=1)}
/* ---------- живой герой пробы: восемь сторон, шаги по пройденному пути, дыхание в покое ---------- */
// Правила боя здесь не меняются — только то, как герой нарисован.
// Листы FP_HERO: строки — стороны по кругу (В, ЮВ, Ю, ЮЗ, З, СЗ, С, СВ), столбцы — кадры. У всех кадров одна опора (px, py): герой не прыгает при смене сторон.
// Листы с буквой стороны (FP_OWN) нарисованы по расчёту: E вправо, W влево, S лицом, A вниз-вправо, B вниз-влево, C вверх-влево, D вверх-вправо, N спиной.
// Нет у стороны своего листа — берётся общий, прежний (бег лицом, спиной и по диагоналям). Обычного шага D и N ещё нет — вместо него широкий.
// Рисунки никогда не накладываются прозрачностью: на экране всегда один кадр, иначе меч двоится и мерцает.
const FP_OWN={0:'E',1:'A',2:'S',3:'B',4:'W',5:'C',6:'N',7:'D'},FP_LOCK=[-1,-.707,0,.707,1,.707,0,-.707],FP_TURN=.045,FP_STD=.25,FP_FIN=.035,FP_BREATH=4.6,FP_ROWS=[48,45,42],FP_LEG0=65,FP_LEG1=72,FP_ART0=78-FP_HERO.py;
let fpImg=null;const fpA={d:2,td:2,tt:FP_TURN,ph:0,go:0,g:'',f:0,sh:0,br:0,it:0,sn:0,vx:0,vy:0,lx:0,ly:0,lt:0};
function fpLoad(){if(fpImg!==null)return;fpImg=false;const P={},L=Object.keys(FP_HERO).filter(a=>FP_HERO[a].src);let k=L.length;L.forEach(a=>{const i=new Image();i.onload=()=>{P[a]=i;if(!--k)fpImg=P};i.src=FP_HERO[a].src})}
function fpDbg(){return Object.assign({ok:!!fpImg,set:Object.assign({},FP_SET),snd:fpSt.n,miss:fpSt.miss,cnt:Object.assign({},fpC)},fpA)}
// «Герой Б»: кадры PixelLab без нашей обработки. Удар растянут по времени нашего удара (контакт — на кадре FP_HB.hit), ходьба — по пройденному пути, покой — 4 кадра дыхания
const fpNear=()=>{for(let n=0;n<S.obj.length;n++){const o=S.obj[n];if(o&&o.k==='mon'){const[x,y]=monPos(n);if(Math.hypot(x-S.hx,y-S.hy)<2.6)return 1}}return 0};
const fpNew=()=>FP_SET.ns==='1'&&FP_SET.hb==='d'&&typeof FP_NS!=='undefined'; /* новая правая сторона стоит на герое 1.2: покой и шаг — прежние (владелец 2026-12-26: «нужно вернуть тот шаг»), новые — бег, стойка и удар */
const fpHbK=()=>FP_SET.hb==='h'||FP_SET.hb==='c'||FP_SET.hb==='d'?(fpA.d===4?(FP_SET.ls==='n'?FP_HYN:FP_HYW):FP_HY):FP_HB; /* b — PixelLab как есть; h — гибрид: тело PixelLab без меча, меч наш, удар наш */
function fpHbDraw(X,Y,u,q,atk,now,A){const B=fpHbK(),hy=B!==FP_HB,ik=B===FP_HYW?'hyw':B===FP_HYN?'hyn':hy?'hy':'hb';if(!fpSt[ik]){const i=new Image();i.src=B.src;fpSt[ik]=i}const im=fpSt[ik];if(!im.naturalWidth)return false;let row='',f=0;const dm=fpSt.dm;
  /* боевая стойка гибрида: враг ближе 2,6 клетки — стоит с поднятым мечом; первые два кадра удара (подъём меча) заменяет стойка — меч уже поднят, повторного замаха нет */
  const nr=hy&&A.sn>=FP_STD?1:0; /* стойка — только после FP_STD секунд на месте у врага (счётчик A.sn ведёт fpHeroDraw) */
  if(atk&&hy){if(nr&&atk[1]<2){row='st';f=0}else return false}
  if(atk&&!row){const K=FP_ATK[atk[0]],n=K.tk.length,i=atk[1],m=B.rows.atk[1]-1;row='atk';f=i<=K.hit?Math.round(i/K.hit*B.hit):Math.min(m,B.hit+Math.round((i-K.hit)/Math.max(1,n-1-K.hit)*(m-B.hit)))}
  else if(!row&&dm&&now>=dm[1]){const n=B.rows[dm[0]][1],e=(now-dm[1])/110|0,T=dm[0]==='st'?n*3:dm[0]==='die'?n+12:n+3;if(e>=T){fpSt.dm=null;FP_SET.dm=''}else{row=dm[0];f=row==='st'?e%n:Math.min(n-1,e)}}
  if(!row){if(A.go){row=hy&&FP_SET.g==='run'?'run':'walk';const n=B.rows[row][1];f=Math.floor(A.ph*n)%n}else if(nr){row='st';f=(now/140|0)%B.rows.st[1]}else{row='idle';f=(A.it/.5|0)%B.rows.idle[1]}}
  const wp=B===FP_HY?fpWpn('hy'):null,bx=q(X+CS/2-B.px*u),by=q(Y+CS*.96-B.py*u);
  ctx.drawImage(wp?wp[0]:im,f*B.cw,B.rows[row][0]*B.ch,B.cw,B.ch,bx,by,B.cw*u,B.ch*u);if(wp){const c=wp[2];ctx.drawImage(wp[1],f*c[0],B.rows[row][0]*c[1],c[0],c[1],bx-c[2]*u,by-c[3]*u,c[0]*u,c[1]*u)}A.hb=row+':'+f;return true}
// Правая сторона, новая боевая стойка (листы FP_NS, 17k5-stance.js). Слои: тело (без щита / рука под щит) → щит → оружие. Только вид: когда начинается удар, куда он попадает и сколько длится — решает прежний код.
// Покой, шаг, бег — те же правила, что у гибрида. У врага: два кадра входа (по 5 тиков) → стойка с дыханием (150 тиков) → удар из стойки (9 кадров, тики FP_ATK[0].tk) → стойка; враг ушёл — два кадра выхода → покой.
function fpNsImg(k){const W=fpSt.ns||(fpSt.ns={});if(!W[k]){W[k]=new Image();W[k].src=/[LUD]/.test(k[0])?FP_NS['src'+k[0]][k.slice(1)]:FP_NS.src[k]}return W[k].naturalWidth?W[k]:null} /* листы стороны влево — с приставкой L */
const fpNsL=()=>fpA.d===4&&FP_NS.L;
const fpNsUD=d=>FP_SET.wp==='a'?(d===2&&FP_NS.D?'D':d===6&&FP_NS.U?'U':''):''; /* вверх и вниз: стойка и удар, пока только с мечом базового комплекта; другое оружие — следующий лист слоёв */
const fpNsS=()=>fpA.d===0?'':fpNsL()?'L':fpNsUD(fpA.d)||null; /* какая сторона новой стойки рисуется: '' вправо, L влево, D вниз, U вверх, null — нет */ /* влево: оружие в правой руке (дальняя — слой ЗА телом), щит в левой (ближняя — слой ПОВЕРХ тела) */
// щит к прежнему герою (покой и шаг вправо): отдельный спрайт ПОД телом — щит на дальней, левой руке. Место по кадрам — FP_NS.ash
function fpNsSh(x0,y0,u,g,f,top){A_:{const A=fpA,lf=fpNsL();if(!top)A.nsh=0;if(!(A.d===0&&!top||lf&&top)||!fpNew()||fpSt.dm)break A_; /* вправо щит под телом (top=0), влево — поверх (top=1) */const s=FP_SET.sd,P=(lf?FP_NS.L:FP_NS).ash,p=g?P.pos[g]&&P.pos[g][f]:P.idle,im=(s==='o'||s==='r')&&p?fpNsImg((lf?'La':'a')+s):null;if(!im)break A_;ctx.drawImage(im,0,0,P.w,P.h,x0+p[0]*u,y0+p[1]*u,P.w*u,P.h*u);A.nsh=1}}
function fpNsPre(){const k=FP_SET.sd+FP_SET.wp;if(fpA.npk===k)return;fpA.npk=k;const s=FP_SET.sd==='o'||FP_SET.sd==='r'?FP_SET.sd:'',v=s?'s':'n';for(const pf of ['',...(FP_NS.L?['L']:[]),...(FP_SET.wp==='a'?['D','U'].filter(q=>FP_NS[q]):[])]){fpNsImg(pf+'b'+v);fpNsImg(pf+'w'+FP_SET.wp+v);if(s){fpNsImg(pf+'s'+s);if(pf===''||pf==='L')fpNsImg(pf+'a'+s)}}if(FP_NS.L&&FP_SET.wp!=='a')fpNsImg('Lk'+FP_SET.wp)} /* листы обеих сторон грузятся заранее, чтобы при первом повороте не мелькал прежний герой */
const FP_NSO=['bsw','wbs','sbw','swb']; /* порядок слоёв кадра: b тело, s щит, w оружие */
function fpNsDbg(){return{N:FP_NS,HY:FP_HY,HYW:FP_HYW}} /* для проверок */
function fpNsDraw(X,Y,u,q,atk,now,A){const pf=fpNsS()||'',lf=pf==='L',N=pf?FP_NS[pf]:FP_NS,s=FP_SET.sd==='o'||FP_SET.sd==='r'?FP_SET.sd:'',v=s?'s':'n',b=fpNsImg(pf+'b'+v),w=fpNsImg(pf+'w'+FP_SET.wp+v),sh=s?fpNsImg(pf+'s'+s):null;if(!b||!w||s&&!sh)return false;let f,row;
  if(atk){const T=N.atk[atk[4]][atk[1]];f=T[Math.min(T.length-1,atk[3])];row='atk';A.n0=now-10/.06;A.n1=now} /* после удара стойка продолжается с начала дыхания, без повторного входа */
  else if(A.go){if(FP_SET.g!=='run'||!N.rows){A.n0=A.n1=0;return false} /* шаг — прежний герой 1.2, щит к нему рисует fpNsSh */row='run';const R=N.rows[row];f=R[0]+Math.floor(A.ph*R[1])%R[1];A.n0=A.n1=0}
  else if(A.sn>=FP_STD){if(!A.n0)A.n0=now;A.n1=now;const e=(now-A.n0)*.06;if(e<10){f=N.in[e<5?0:1];row='in'}else{let t=(e-10)%150,i=0;while(t>=N.st[i][1])t-=N.st[i++][1];f=N.st[i][0];row='st'}}
  else{const e=A.n1?(now-A.n1)*.06:99;A.n0=0;if(e<10){f=N.in[e<5?1:0];row='out'}else{A.n1=0;return false}} /* покой — прежний герой 1.2 */
  const bx=q(X+CS/2-(N.px-(row==='in'||row==='out'?N.inx[f-N.in[0]]:0))*u),by=q(Y+CS*.96-N.py*u),sx=f%N.cols*N.cw,sy=(f/N.cols|0)*N.ch;{const c=!pf&&f===N.in[0]&&N.ash.in0[s],im=c&&fpNsImg('a'+s),H=FP_HERO,P=N.ash;if(im)ctx.drawImage(im,0,0,P.w,P.h,q(X+CS/2-H.px*u)+(P.idle[0]+c[0])*u,q(Y+CS*.96-H.py*u)+(P.idle[1]+c[1])*u,P.w*u,P.h*u)}
  {const I={b,s:sh,w},o=N.zo?FP_NSO[N.zo[v][f]]:lf?'wbs':'bsw';for(const c of o)if(I[c])ctx.drawImage(I[c],sx,sy,N.cw,N.ch,bx,by,N.cw*u,N.ch*u)}A.hb='ns:'+row+':'+f;return true}
function fpHeroDraw(X,Y){if(!fpImg){fpLoad();return false}
  const A=fpA,H=FP_HERO,now=performance.now(),dt=Math.min(.05,Math.max(.001,(now-A.lt)/1000));A.lt=now;
  let dx=S.hx-A.lx,dy=S.hy-A.ly,ds=Math.hypot(dx,dy);A.lx=S.hx;A.ly=S.hy;if(ds>.6)dx=dy=ds=0; /* героя перенесли — это не шаг */
  const k=Math.min(1,dt*20);A.vx+=(dx/dt-A.vx)*k;A.vy+=(dy/dt-A.vy)*k;const v=Math.hypot(A.vx,A.vy),mov=ds>1e-4;
  // куда смотреть: при ударе — на цель, в движении — по ходу. На границе двух сторон сторона меняется с запасом 8°, чтобы не дрожала
  const sw=FX.find(f=>f.k==='hsw'&&now>=f.t0&&now-f.t0<260),ang=sw?Math.atan2(sw.dy,sw.dx):mov&&v>.25?Math.atan2(A.vy,A.vx):null;
  fpContact(now);fpAtUi(now);const atk=fpAtkAt(now,mov);A.atk=atk?atk[1]:-1;A.atkf=atk?atk[2]:-1;if(atk)A.d=A.td=atk[0]; /* удар: герой сразу лицом к цели */
  if(ang!==null){const c=A.td*Math.PI/4,df=Math.atan2(Math.sin(ang-c),Math.cos(ang-c));if(sw||Math.abs(df)>Math.PI/8+.14)A.td=Math.round(ang/(Math.PI/4))&7}
  // поворот идёт через соседние стороны, по одной за 45 мс: первый кадр поворота — сразу, разворот назад — 0,18 с. Сам герой при этом уже идёт куда велено
  if(A.d!==A.td){A.tt+=dt;while(A.tt>=FP_TURN&&A.d!==A.td){A.tt-=FP_TURN;A.d=(A.d+(((A.td-A.d+8)&7)<=4?1:7))&7}}else A.tt=FP_TURN;
  const u=Math.max(1,Math.round(CS*.0213*dpr))/dpr,ow=FP_OWN[A.d]||'-',own=!H[ow+FP_SET.g]&&FP_SET.g==='walk'?ow+'wide':ow+FP_SET.g,g=H[own]?own:FP_SET.g,L=H[g];
  // шаги считаются от пройденного пути, а не от времени: длина цикла — в точках рисунка, поэтому стопа едет назад ровно со скоростью пола.
  // Из покоя шаг начинается с позы, где ноги рядом (фаза 0,25; в левых сторонах 0,75 — опора на ближнюю, левую); остановился — быстро доводит шаг до ближайшей такой позы (0,25 или 0,75) и встаёт
  // Боевая стойка — только вид: герой встаёт в неё, простояв у врага FP_STD (0,25 с) подряд; пошёл дальше — счёт с нуля, стойка не мелькает на коротких остановках.
  // На сам удар это не влияет: удар начинается сразу, просто с обычного замаха (кадры 0–1), а не из стойки. После удара стойка возвращается без ожидания
  if(atk){if(atk[1]>=2)A.sn=FP_STD}else if(!mov&&!A.go&&fpNear()===1)A.sn+=dt;else A.sn=0;
  const HB=FP_SET.hb,v11=HB==='c'||HB==='d',hrun=HB==='d'&&FP_SET.g==='run'&&!atk&&(mov||A.go), /* 1.2: бег вправо и влево — кадры гибрида */
    hbOn=v11?(A.d===0||A.d===4)&&(hrun||!mov&&!A.go&&(!atk||atk[1]<2)&&A.sn>=FP_STD):HB!=='a'&&(A.d===0||HB==='h'&&A.d===4); /* 1.1: от гибрида берётся только стойка */ /* «Герой Б» нарисован только вправо; в остальные стороны идёт наш */
  if(mov){if(!A.go){A.go=1;A.ph=A.d>2&&A.d<6?.75:.25}A.ph=(A.ph+ds*CS/u/(hbOn?fpHbK().len[FP_SET.g==='run'?'run':'walk']:L.len))%1}
  else if(A.go){const to=A.ph<=.25?.25:A.ph<=.75?.75:1.25,st=dt/FP_FIN/L.n;if(A.ph+st>=to){A.go=0;A.it=0;A.ph=to%1}else A.ph=(A.ph+st)%1}
  A.it+=dt;A.g=g;
  const q=z=>Math.round(z*dpr)/dpr,x0=q(X+CS/2-H.px*u),y0=q(Y+CS*.96-H.py*u),w=H.cw*u,h=H.ch*u,c1=1/dpr;
  const cut=(im,f,r,sx,sy,sw,sh,ox,yy,hh)=>{if(sw>0&&sh>0)ctx.drawImage(im,f*H.cw+sx,r*H.ch+sy,sw,sh,x0+sx*u+ox,yy,sw*u,hh)};
  ctx.save();ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(X+CS/2,Y+CS*.96-u,CS*.3,CS*.08,0,0,7);ctx.fill();ctx.imageSmoothingEnabled=false;
  /* 1.1: меч отдельным слоем — за телом (b) или поверх, кулак поверх рукояти. Пока шаг Walk и покой в четырёх сторонах; в остальных меч в кадре, как в 1.0 */
  const LY=v11&&FP_L11[ow]&&(!A.go||g===ow+'walk')?FP_L11[ow]:null,wkL=LY&&LY.k===3&&FP_SET.wp!=='a'&&fpNew()&&fpNsL()?fpNsImg('Lk'+FP_SET.wp):null,wsw=LY&&LY.k===0?fpWpn('sw'):wkL?[0,wkL]:null, /* влево у прежнего героя оружие тоже сменное: спрайт за телом */lsw=(hh,top)=>wsw&&!top?ctx.drawImage(wsw[1],0,0,H.cw,H.ch,x0+hh[0]*u,y0+hh[1]*u,w,h):ctx.drawImage(fpImg.sw11,(LY.k*2+top)*H.cw,0,H.cw,H.ch,x0+hh[0]*u,y0+hh[1]*u,w,h);
  A.nsh=0;const nsOn=fpNsS()!==null&&fpNew()&&!fpSt.dm;if(nsOn){fpNsPre();if(fpNsDraw(X,Y,u,q,atk,now,A)){A.br=0;A.sh=0;if(atk)A.it=0;ctx.restore();return true}}
  if(hbOn&&!nsOn&&fpHbDraw(X,Y,u,q,atk,now,A)) /* на новой стороне прежний гибрид не подставляется: иначе в кадр остановки после бега мелькал герой без щита */{A.br=0;A.sh=0;if(atk)A.it=0;ctx.restore();return true}A.hb='';
  if(atk){const K=FP_ATK[atk[0]];if(K.mir){ctx.save();ctx.translate(q(X+CS/2+K.px*u),0);ctx.scale(-1,1);ctx.drawImage(fpSt.img[atk[0]],atk[2]*K.cw,0,K.cw,K.ch,0,q(Y+CS*.96-K.py*u),K.cw*u,K.ch*u);ctx.restore()}
    else{const wp=atk[0]===0?fpWpn('atk'):null,bx=q(X+CS/2-K.px*u),by=q(Y+CS*.96-K.py*u);ctx.drawImage(wp?wp[0]:fpSt.img[atk[0]],atk[2]*K.cw,0,K.cw,K.ch,bx,by,K.cw*u,K.ch*u);
      if(wp){const c=wp[2];ctx.drawImage(wp[1],atk[2]*c[0],0,c[0],c[1],bx-c[2]*u,by-c[3]*u,c[0]*u,c[1]*u)}}A.br=0;A.sh=0;A.it=0;ctx.restore();return true}
  if(!A.go){ // покой: один рисунок. Плечи и шлем поднимаются на один пиксель рисунка и опускаются, ноги и меч стоят. Вдох 1,7 с, выдох 2,1 с, пауза
    const t=A.it%FP_BREATH,e=z=>z*z*(3-2*z),b=t<1.7?e(t/1.7):t<3.8?1-e((t-1.7)/2.1):0,n=A.br=Math.round(b*u*dpr),im=LY?fpImg.idleL:fpImg.idle,R=FP_ROWS.map(y=>y-FP_ART0); // тянутся по одной точке экрана три строки груди
    fpNsSh(x0,y0,u,'',0);if(LY&&LY.b)lsw(LY.idle,0);
    let y=y0-n*c1,s=0;const add=[0,0,0];for(let i=0;i<n;i++)add[i%3]++;
    for(let i=2;i>=0;i--){cut(im,0,A.d,0,s,H.cw,R[i]-s,0,y,(R[i]-s)*u);y+=(R[i]-s)*u;cut(im,0,A.d,0,R[i],H.cw,1,0,y,u+add[i]*c1);y+=u+add[i]*c1;s=R[i]+1}
    cut(im,0,A.d,0,s,H.cw,H.ch-s,0,y,(H.ch-s)*u);A.sh=0;A.f=0;if(LY&&!LY.b){lsw(LY.idle,0);lsw(LY.idle,1)}fpNsSh(x0,y0,u,'',0,1)}
  else{const p=((A.ph+L.off)%1)*L.n,i=Math.round(p),f=A.f=i%L.n,im=LY?fpImg[g+'L']:fpImg[g],r=g===own?0:A.d,st=L.st&&L.st[f];A.br=0;fpNsSh(x0,y0,u,g,f);if(LY&&LY.b)lsw(LY.walk[f],0);
    // между кадрами тело едет плавно, а рисунок стоит — опорная стопа уехала бы вместе с телом. Поэтому голень и стопа опорной ноги сдвигаются назад ровно на этот путь
    const o=A.sh=st&&mov?FP_LOCK[A.d]*(p-i)*L.len/L.n:0;if(!st||!o)ctx.drawImage(im,f*H.cw,r*H.ch,H.cw,H.ch,x0,y0,w,h);
    else{const a=FP_LEG0-FP_ART0,z=FP_LEG1-FP_ART0,[c0,c2]=[Math.max(0,st[0]),Math.min(H.cw,st[1])]; /* щель за сдвинутой ногой закрывает столбец с самого разреза */cut(im,f,r,0,0,H.cw,a,0,y0,a*u);
      for(let y=a;y<=z;y++){const hh=y<z?1:H.ch-z,ox=q(o*u*Math.min(1,(y-a+1)/(z-a+1))),yy=y0+y*u;cut(im,f,r,0,y,c0,hh,0,yy,hh*u);cut(im,f,r,c2,y,H.cw-c2,hh,0,yy,hh*u);if(ox)ctx.drawImage(im,f*H.cw+(ox>0?c0:c2-1),r*H.ch+y,1,hh,x0+(ox>0?c0*u:c2*u+ox),yy,Math.abs(ox),hh*u);cut(im,f,r,c0,y,c2-c0,hh,ox,yy,hh*u)}}
    if(LY&&!LY.b){lsw(LY.walk[f],0);lsw(LY.walk[f],1)}
    const M=fpImg[g+'M'];if(M)ctx.drawImage(M,f*H.cw,0,H.cw,H.ch,x0,y0,w,h);fpNsSh(x0,y0,u,g,f,1)} /* клинок ниже колен — поверх и без сдвига: иначе он дребезжал вместе с опорной стопой (владелец 2026-12-24) */
  ctx.restore();return true}
