/* ===== Чистое ядро 3D-боя — прототип (заказ владельца 2026-12-27: «Делаем новое ядро»). =====
   Этот файл входит ТОЛЬКО в страницу 3d-core.html. Кода пиксельной игры здесь нет и он не нужен: ядро работает и без экрана (проверки ботом идут в node).
   Что здесь есть:
   — свободные координаты в метрах, без клеток: место каждого бойца — пара чисел;
   — независимый список противников (w.en) — сколько угодно, хоть вплотную друг к другу;
   — единые часы w.t: по ним идут и движения, и регистрация попаданий, и перезарядка. Стоп-кадр останавливает эти часы целиком;
   — шаг логики всегда один и тот же (1/120 с) — исход боя не зависит от частоты кадров телефона;
   — попадание = оружие коснулось зоны поражения. Клинок берётся из таблиц, снятых с модели (w.rig); камера в расчёте не участвует;
   — столкновение тел (круг у ног) и зона получения урона (объёмы тела) — разные вещи: free()/gap и zones();
   — один взмах задевает каждого противника не больше одного раза (sw.hit).
   Поведение Истлевшего и все числа перенесены из контрольной сборки п21 без изменений. Баланс не утверждён. */
(function(root){
const TAU=Math.PI*2,wrap=a=>{a%=TAU;return a>Math.PI?a-TAU:a<-Math.PI?a+TAU:a},hyp=Math.hypot;
const TICK=1000/120;
/* числа боя — как в п21 */
const CFG={
  hero:{r:.3,hp:220,v:2,dmg:17,cd:1000,early:380,c:150,T:417,step:.25,stepMin:1.2,step0:40,kb:.25,turn:720,turnSw:1800,shield:.75,shieldArc:80,shieldInSwing:true,zr:.32,tgKeep:.3,multi:[1,.65,.4],openSw:1,openFwd:.21},
  en:{r:.3,hp:100,v:1,dmg:55,go0:1.45,go:1.2,zr:.3,turn:240,trk:90,stride:.93,kb:.22,poise:2500,dash:1.8,dashW:200,lhold:300,lungeCd:2500,name:'Истлевший',
      lmax:2.3,lside:0,lnorep:0,lone:0,lany:0,lead:0,leadCap:45,leadTurn:300,shold:0,pHitX:0,pMissX:0,bl:1,
      vert:0,vsec:20,vstill:.4,vhold:200,vrec:300,keepRec:1}, /* третья строка — проба вертикального удара (см. PROBE_V); при vert:0 поведение прежнее */
  /* вторая строка — для пробы двух видов противников (см. PROBE); при нулях и bl:1 поведение прежнее */
  kinds:{}, /* виды противников: поправки к en по имени вида (spawn: {kind:'th'}) */
  gap:.9,stopHit:70,stopHurt:105,zy0:.45,zy1:1.65,
  zone:'bones', /* зона получения урона: 'bones' — объёмы тела по костям (корпус, голова, руки, ноги; оружие, щит и украшения телом не считаются); 'post' — столб 0,30 м над ступнями, как в п21 и в заходе А. Без таблиц тела (w.rig.hb / w.rig.eb) работает 'post' */
  /* поведение группы (проба, заказ владельца 2026-12-27: «попробовать их более умными сделать: один сбоку заходит, другой сзади»). Ближайший к герою давит спереди, как раньше; остальные сначала обходят героя по кругу радиуса r, пока не окажутся в стороне от ведущего на arrive градусов (если смотреть от героя), и только тогда идут бить; если герой снова собрал их перед собой (меньше back градусов) — опять идут в обход. В обходе не бьют.
     stagger — два удара не приходят в один миг: новый замах не начинается, если его удар пришёлся бы ближе stagger мс к удару другого. Это не очередь: бить могут оба сразу, но с разницей. on:false — как в «я4»: каждый сам по себе. С одним противником ничего не меняется */
  grp:{on:true,r:1.8,arrive:80,back:45,swap:.4,stagger:400},
  block:'blade', /* преграды и удары — одно правило для героя и противника: касание не засчитывается, если между рукоятью и местом касания стоит стена или колонна (клинок прошёл бы сквозь камень). 'p21' — как было: удар противника проверяет видимость «центр — центр», удар героя преград не проверяет */
  calm:null, /* спокойное поведение до обнаружения героя (заказ владельца 2026-12-28: «комнату немного больше, чтобы враги стояли немного дальше, могли свободно ходить… чтобы я мог их "сагрить"»). null — как раньше: бой начинается сразу. Иначе {r, near, call, roam, v, rest}:
     противник стоит и бродит у своего места (не дальше roam м, скорость — доля v от обычной, между переходами стоит rest[0]…rest[1] мс); замечает героя ближе r м по прямой видимости, вплотную (ближе near м) — и из-за колонны; тревога передаётся: спокойный поднимается, если ближе call м от него кто-то уже в бою. Получил удар — тоже в бою. После обнаружения бой идёт по прежним правилам без изменений */
  immortalHero:false,immortalEnemy:false};
/* сроки состояний Истлевшего, мс (паспорт № 2) */
const T={first:600,start:90,go:78,ent:78,otv:90,wind:[110,300,50],k:70,hit:200,miss:730,hurt:70,pHit:300,pMiss:700};
const ENT={0:[4,.33],3:[3,.09],6:[3,.19],9:[3,-.06]}; /* вход в удар с четырёх точек шага: [кадров, ход тела за последний шаг] */
const WIND=T.wind[0]+T.wind[1]+T.wind[2],LOCK=T.wind[0];
/* комната пробы: стены и колонны — прямоугольники в метрах. Клетки карты остаются для генерации подземелий и навигации; бой их не видит */
/* ПРОБА (заказ владельца 2026-12-28: «Давай попробуем сделать пробу») — два вида противников на одной модели. Все числа стартовые, не утверждены.
   Обычный: выпад только по герою, который не идёт вбок (lside — наибольшая боковая скорость героя, м/с); после своего промаха выпадом следующий выпад не раньше чем через lnorep мс; после начала чьего-то выпада другие не начинают свой lone мс.
   «Двуручный» (th): выпад наперерез — в миг закрепления целится туда, где герой окажется через lead секунд, если не сменит ход (не круче leadCap градусов; дальше, как у всех, без доворота); выбирает выпад по любому движению героя (lany) с расстояния до lmax метров; меч длиннее в bl раз; замах широкого удара держит на shold мс дольше; после атаки открыт дольше (pHitX, pMissX); поворачивается медленно (90° в секунду против 240) — вплотную его можно обойти. Здоровье, урон и скорость хода — как у обычного. */
const PROBE={en:{lside:.6,lnorep:3000,lone:1500},kinds:{th:{name:'Двуручный',lany:1,lnorep:2500,lone:1500,lead:.6,leadCap:45,lmax:2.8,lhold:450,shold:250,pHitX:400,pMissX:600,turn:90,trk:45,bl:1.35,go0:1.75,go:1.5,fdG:.4}}};
/* ПРОБА вертикального удара обычного Истлевшего (владелец 2026-12-28: «Делай»). Движение временное, числа стартовые, не утверждены; здоровье, урон и скорость прежние.
   Третья атака (E.k='v'): узкая полоса прямо перед ним, с места, без рывка. Выбирается вместо широкого удара, когда герой стоит (скорость меньше vstill м/с) прямо перед ним (в секторе ±vsec градусов);
   после промаха вертикальным следующий обычный удар — широкий (один и тот же приём дважды подряд не проходит). Занесённый меч держит на vhold мс дольше широкого удара, после промаха открыт на vrec мс дольше (после попадания — как после широкого: иначе тому, кто просто стоит, вертикальный выгоднее широкого).
   Направление закрепляется, как у всех, в начале замаха и дальше не меняется. Правила выпада — из пробы «я17» (PROBE.en). У «двуручного» вертикального нет. */
const PROBE_V={en:Object.assign({},PROBE.en,{vert:1}),kinds:{th:Object.assign({},PROBE.kinds.th,{vert:1})}}; /* «я24»: у «Двуручного» третья атака — удар сверху (его собственное движение и таблицы, rig.kd.th.vert); без этих таблиц (#tho) вертикального у него нет — см. выбор атаки */
/* Три правила боя (эксперимент «я22»; владелец 2026-12-28: «Это вносим все в игру, это не эксперимент, это оставляем в игре. То есть 100-65-40 все в игру»). Действуют по умолчанию.
   Для сравнения: exp(cfg,'0') — прежние правила без них; exp(cfg,'01') — прежние плюс первое и т. д.
   1 — hero.multi: один взмах по нескольким — первый, кого коснулся клинок, получает 100 % урона, второй 65 %, третий и дальше 40 %. Очерёдность — по мигу настоящего касания клинка.
   2 — hero.openSw: в своей атаке герой открыт — пока рука со щитом унесена с защиты, удар по нему идёт полным уроном (без добавочного множителя). Открыт ли он — читается с его настоящей позы:
       щит прикрывает, пока середина левого предплечья впереди таза дальше openFwd метров (радиус корпуса). По движению удара это с ~0,07 с от начала взмаха до его конца и ещё ~0,09 с возврата.
   3 — en.keepRec: ответный удар не сокращает окно после промаха. Сбитый в стойке противник после отшатывания достаивает то, что ему оставалось (раньше отшатывание обнуляло паузу — он бил раньше срока).
       Сами окна не удлинялись: по замеру они и так 1,3–2,3 с (docs/design/hero/3d/tools/core/exp_windows.js). */
const EXP={0:{hero:{multi:null,openSw:0},en:{keepRec:0}},1:{hero:{multi:[1,.65,.4]}},2:{hero:{openSw:1}},3:{en:{keepRec:1}}};
function exp(cfg,str){for(const d of String(str)){const q=EXP[d];if(!q)continue;for(const k in q)cfg[k]=Object.assign({},cfg[k],q[k])}return cfg}
const ROOM=[[-60,-60,6,60],[15,-60,60,60],[-60,-60,60,6],[-60,17,60,60],[8,11,9,12],[12,11,13,12]];

function create(o){o=o||{};const cfg=JSON.parse(JSON.stringify(CFG));for(const k in o.cfg||{}){if(cfg[k]&&typeof cfg[k]==='object')Object.assign(cfg[k],o.cfg[k]);else cfg[k]=o.cfg[k]}
  const w={t:0,rt:0,acc:0,stop:0,over:'',cfg,rig:o.rig||null,rects:o.rects||ROOM,in:{mx:0,my:0},ev:[],en:[],nid:1,
    hero:{x:10.5,y:13.5,ang:Math.PI/2,face:Math.PI/2,hp:cfg.hero.hp,max:cfg.hero.hp,cd:0,buf:0,sw:null,lx:10.5,ly:13.5,plx:10.5,ply:13.5,vx:0,vy:0,st:'idle',sd:1,cmb:false,hitT:-1e9,hitN:0,hitA:0,hitBlk:0,an:{idle:0,stance:0,walk:0,back:0,strafe:0},bl:{cl:'',prev:null,u:1,row:null,ox:0,oy:0},fd:.16,out:0,fz:null,tg:0,av:[0,0],
      c:{pr:0,sw:0,hit:0,miss:0,early:0,ref:0,got:0}}};
  if(o.hero){const H=w.hero;H.x=H.lx=H.plx=o.hero.x;H.y=H.ly=H.ply=o.hero.y}
  for(const e of o.enemies||[{x:10.5,y:8.5}])spawn(w,e);animH(w,w.hero,0);for(const E of w.en)animE(w,E,0);return w}
function spawn(w,e){const kd=e.kind&&w.cfg.kinds&&w.cfg.kinds[e.kind],c=kd?Object.assign({},w.cfg.en,kd):w.cfg.en,E={kind:kd?e.kind:'',cf:c,vt:0,id:w.nid++,x:e.x,y:e.y,a:e.a==null?Math.PI/2:e.a,ma:Math.PI/2,la:Math.PI/2,st:'idle',t:0,ph:0,ent:null,pause:0,kb:null,lk:0,hp:c.hp,max:c.hp,name:c.name,
    da:e.a==null?Math.PI/2:e.a,an:{stance:0,walk:0},bl:{cl:'',prev:null,u:1,row:null,ox:0,oy:0},fd:.16,fz:null,fm:'',fs:0,wa:null,ct:-1e9,k:'',fl:0,hold:0,lc:-1e9,poise:-1e9,hitd:0,bm:9,sf:-1,le:null,va:0,side:0,res:'',c:{hit:0,miss:0,got:0}};E.armed=w.cfg.calm&&c.draw?0:1;E.dr=0; /* armed: 0 — оружие ещё не в руках (вид с параметром draw при спокойном поведении); dr — сколько мс уже идёт извлечение */E.hx=e.x;E.hy=e.y;E.rs=(E.id*7919+13)%2147483647;E.rest=0;E.rx=e.x;E.ry=e.y;E.rmv=0;w.en.push(E);return E}
function rndE(E){E.rs=E.rs*16807%2147483647;return E.rs/2147483647} /* свой счётчик случая у каждого противника: прогулки повторяются от запуска к запуску */

/* ---------- столкновения тел: круг против стен ---------- */
function free(w,x,y,r){for(const q of w.rects){const nx=Math.max(q[0],Math.min(q[2],x)),ny=Math.max(q[1],Math.min(q[3],y));if((x-nx)**2+(y-ny)**2<r*r)return false}return true}
function los(w,x0,y0,x1,y1){const d=hyp(x1-x0,y1-y0),n=Math.ceil(d/.15);for(let i=1;i<n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(const q of w.rects)if(x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3])return false}return true}
const alive=w=>w.en.filter(E=>E.st!=='dead');
function nearest(w){let b=null,bd=1e9;for(const E of w.en){if(E.st==='dead')continue;const d=hyp(E.x-w.hero.x,E.y-w.hero.y);if(d<bd){bd=d;b=E}}return b}
/* на кого смотрит и куда бьёт герой, когда противников несколько: на ближайшего; уже выбранного держит, пока другой не окажется ближе на tgKeep метров — иначе между двумя равноудалёнными герой дёргался бы туда-сюда. С одним противником — то же, что «ближайший» */
function target(w){const H=w.hero,n=nearest(w);if(!n){H.tg=0;return null}if(H.tg&&H.tg!==n.id){const c=w.en.find(E=>E.id===H.tg&&E.st!=='dead');if(c&&hyp(c.x-H.x,c.y-H.y)<=hyp(n.x-H.x,n.y-H.y)+w.cfg.hero.tgKeep)return c}H.tg=n.id;return n}
function ev(w,e){e.t=w.t;e.rt=w.rt;w.ev.push(e);if(w.ev.length>200)w.ev.shift()}

/* ---------- позы. Какое движение и в какой его точке показывает боец — решает ядро: часы движений те же, что часы боя. Показ берёт отсюда время движений и поворот тела, а зоны тела читаются из таблиц, снятых с тех же моделей ---------- */
function poseE(E,w){const k=E.k==='t'?'l':E.k==='v'?'v':'s';if(k==='l'){const t=E.t,z=WIND-(E.cf||(w?w.cfg.en:CFG.en)).dashW-70;if(E.st==='wind')return t<z?['lwind',t/z]:['lwind2',Math.min(1,(t-z)/(WIND-z))];if(E.st==='miss')return t<400?['lmiss',t/400]:['lmiss2',Math.min(1,(t-400)/(T.miss-400))]}
  switch(E.st){
  case'ent':return[k+'ent',Math.min(1,E.t/(((E.ent?E.ent[0]:4)-1)*T.ent+T.otv))];case'otv':return[k+'otv',Math.min(1,E.t/T.otv)];case'wind':return[k+'wind',Math.min(1,E.t/WIND)];case'k':return[k+'k',Math.min(1,E.t/T.k)];
  case'hit':return[k+'hit',Math.min(1,E.t/T.hit)];case'miss':return[k+'miss',Math.min(1,E.t/T.miss)];case'hurt':return['hurt',Math.min(1,E.t/350)];
  case'walk':case'go':case'roam':return['walk',E.an.walk];case'start':return E.t>160&&E.armed?['walk',E.an.walk]:['stance',E.an.stance]}return['stance',E.an.stance]}
function poseH(w,H){const sw=H.sw;switch(H.st){case'slash':if(sw)return['slash',Math.min(1,sw.e/sw.T)];break;case'hit':return['hit',Math.min(1,(w.t-H.hitT)/330)];case'walk':case'back':case'strafe':case'stance':return[H.st,H.an[H.st]]}return['idle',H.an.idle]}
/* какое движение сейчас ведущее и за сколько секунд к нему плавно перейти — тоже решает ядро; показ смешивает движения с этими же сроками */
const FADE_E={start:.26,go:.2,ent:.2,otv:.09,wind:.08,k:.03,hit:.03,miss:.03};
function clipE(w,E){const st=E.st,atk=st==='ent'||st==='otv'||st==='wind'||st==='k'||st==='hit'||st==='miss';
  if(E.k==='t'&&atk){const bk=st==='miss'&&E.t>=400;E.fd=bk?.25:.1;return bk?'stance':'lunge'} /* выпад: своё движение от замаха до вытянутой руки; после промаха — возврат в стойку */
  if(E.k==='v'&&atk){E.fd=st==='ent'?.2:.1;return'vert'} /* вертикальный: своя поза поверх стойки */
  E.fd=FADE_E[st]||(st==='guard'&&E.cf&&E.cf.fdG)||.16;if(atk)return'slash';if(st==='hurt'){E.fd=0;return'hit'}if(st==='walk'||st==='go'||st==='roam'||st==='start'&&E.t>160&&E.armed)return'walk';return'stance'}
function clipH(w,H){const st=H.st;let fd=.16;if(st==='slash')fd=H.sw&&H.sw.mv?.09:.05;else if(st==='hit')fd=.05;if(H.out>0)fd=Math.max(fd,.14);H.fd=fd;return st==='fall'?'idle':st}
/* поза тела сейчас: ряд таблицы — место таза и повороты костей в осях бойца; при смене ведущего движения — плавный переход от позы, которая была в миг смены (повороты костей смешиваются так же, как их смешивает картинка) */
function blend(F,B,pk,cl,fd,dt,fl){const b=F.bl;if(b.cl!==cl){b.prev=B&&b.row&&b.cl?b.row:null;b.u=b.cl?0:1;b.cl=cl;b.n=(b.n||0)+1} /* b.n — номер перехода: показ начинает своё смешивание заново на каждый, даже если между двумя кадрами движение сменилось и вернулось */
  if(b.u<1)b.u=fd>0?Math.min(1,b.u+dt/1000/fd):1; /* b.u — степень перехода к ведущему движению; показ берёт её отсюда */
  if(!B){b.row=b.pos=null;return}let row=bodyRow(B.t[pk[0]]||B.t.stance,pk[1]);if(b.u<1&&b.prev)row=rowMix(b.prev,row,b.u);else b.prev=null;
  b.row=row;b.pos=fk(B,row,fl);b.ox=fl?fl.ox:0;b.oy=fl?fl.oy:0}
/* вздрагивание от полученного удара: тело на миг отклоняется по ходу удара (наклон и поворот корпуса, голова, сдвиг на несколько сантиметров) и возвращается. Считает ядро — зоны тела и картинка отклоняются одинаково. Идёт по часам боя: в стоп-кадре стоит */
function qaa(x,y,z,a){const h=a/2,sn=Math.sin(h);return[x*sn,y*sn,z*sn,Math.cos(h)]}
function qmul(a,b){return[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]]}
function flq(F,ang){const f=F.fz;if(!f)return null;const a=Math.exp(-f.t/f.d)*f.k,ah=(f.t<.04?f.t/.04:Math.exp(-(f.t-.04)/.13))*f.k,cs=Math.cos(ang),sn=Math.sin(ang),nx=f.dy*cs-f.dx*sn,nz=-f.dy*sn-f.dx*cs;
  return{q:qmul(qaa(nx,0,nz,.17*a),qaa(0,1,0,-.14*a*f.s)),qh:qaa(nx,0,nz,.2*ah),ox:f.dx*.11*a,oy:f.dy*.11*a}}
function flTick(F,s){const f=F.fz;if(!f)return;f.t+=s;if(Math.exp(-f.t/f.d)*f.k<.012)F.fz=null}
/* таблицы вида противника: у «Двуручного» свои движения — свои таблицы тела и клинка (rig.kd.th); нет их — общие */
function rk(w,E){const R=w.rig;return R&&R.kd&&E.kind&&R.kd[E.kind]||R}
function animE(w,E,dt){const s=dt/1000,R=rk(w,E),B=w.cfg.zone==='bones'&&R&&R.eb||null,q=R&&R.eb&&R.eb.t.walk;E.an.stance+=s;if(E.st==='walk'||E.st==='go'||E.st==='start')E.an.walk+=s*(q&&q.rate||1);else if(E.st==='roam'&&E.rmv)E.an.walk+=s*(q&&q.rate||1)*w.cfg.calm.v;
  const ta=E.st==='k'||E.st==='hit'||E.st==='miss'||E.st==='wind'&&E.lk?E.la:E.a,d=wrap(ta-E.da),m=1100*Math.PI/180*s;E.da=wrap(E.da+Math.max(-m,Math.min(m,d))); /* поворот тела на экране: к закреплённому направлению удара — быстро, 1100°/с */
  if(E.fz){if(E.fz.k>.4&&(E.st==='ent'||E.st==='otv'||E.st==='wind'||E.st==='k')){E.fz.k=.4;E.fz.d=.07}if(frameE(w,E)>=11)E.fz=null;else flTick(E,s)} /* в замахе и ударе отклик малый; пока клинок «живой», тело не вздрагивает — клинок идёт по своей таблице */
  const cl=clipE(w,E);blend(E,B,poseE(E,w),cl,E.fd,dt,flq(E,E.da))}
function animH(w,H,dt){const s=dt/1000,R=w.rig&&w.rig.hb,B=w.cfg.zone==='bones'&&R||null,A=H.an;A.idle+=s;A.stance+=s;for(const n of['walk','back','strafe'])if(H.st===n){const q=R&&R.t[n];A[n]+=s*(q&&q.sp?Math.max(q.min,(H.v||0)/q.sp):1)*(n==='strafe'?H.sd||1:1)}
  if(H.wsl&&!H.sw)H.out=140;H.wsl=!!H.sw;if(H.out>0)H.out-=dt;if(H.sw)H.fz=null;else flTick(H,s);const cl=clipH(w,H);blend(H,B,poseH(w,H),cl,H.fd,dt,flq(H,H.ang))}
/* ---------- зоны получения урона: объёмы тела по костям (капсулы) в мире. Столкновение тел (круг 0,30 м) — отдельная вещь и от зон не зависит ---------- */
function qmix(a,b,o,i,t){let bx=b[i],by=b[i+1],bz=b[i+2],bw=b[i+3];const ax=a[i],ay=a[i+1],az=a[i+2],aw=a[i+3];let c=ax*bx+ay*by+az*bz+aw*bw;if(c<0){bx=-bx;by=-by;bz=-bz;bw=-bw;c=-c}
  let s0=1-t,s1=t;if(c<.9995){const th=Math.acos(c),sn=Math.sin(th);s0=Math.sin((1-t)*th)/sn;s1=Math.sin(t*th)/sn}
  const x=ax*s0+bx*s1,y=ay*s0+by*s1,z=az*s0+bz*s1,w=aw*s0+bw*s1,l=Math.sqrt(x*x+y*y+z*z+w*w)||1;o[i]=x/l;o[i+1]=y/l;o[i+2]=z/l;o[i+3]=w/l}
function rowMix(A,B,u){const o=new Array(A.length);for(let i=0;i<3;i++)o[i]=A[i]+(B[i]-A[i])*u;for(let i=3;i<A.length;i+=4)qmix(A,B,o,i,u);return o}
function bodyRow(Tb,x){const R=Tb.rows,n=R.length;if(n<2)return R[0].slice();let i0,i1,u;
  if(Tb.d){const p=((x%Tb.d)+Tb.d)%Tb.d/Tb.d*n;i0=Math.floor(p)%n;i1=(i0+1)%n;u=p-Math.floor(p)}else{const p=Math.max(0,Math.min(1,x))*(n-1);i0=Math.min(n-2,Math.floor(p));i1=i0+1;u=p-i0}
  return rowMix(R[i0],R[i1],u)}
/* скелет: по месту таза и поворотам костей — где каждая кость (в осях бойца: он в нуле, смотрит вдоль +x) */
function fk(B,row,fl){const n=B.par.length,P=new Array(n*3),Q=new Array(n*4),R=B.root,sc=R.s,fs=fl&&B.fsp||null;
  for(let i=0;i<n;i++){const pa=B.par[i],k=3+i*4;let px,py,pz,qx,qy,qz,qw,ox,oy,oz;
    if(pa<0){px=R.p[0];py=R.p[1];pz=R.p[2];qx=R.q[0];qy=R.q[1];qz=R.q[2];qw=R.q[3];ox=row[0];oy=row[1];oz=row[2]}
    else{px=P[pa*3];py=P[pa*3+1];pz=P[pa*3+2];qx=Q[pa*4];qy=Q[pa*4+1];qz=Q[pa*4+2];qw=Q[pa*4+3];const o=B.off[i];ox=o[0];oy=o[1];oz=o[2]}
    const tx=2*(qy*oz-qz*oy),ty=2*(qz*ox-qx*oz),tz=2*(qx*oy-qy*ox);P[i*3]=px+sc*(ox+qw*tx+qy*tz-qz*ty);P[i*3+1]=py+sc*(oy+qw*ty+qz*tx-qx*tz);P[i*3+2]=pz+sc*(oz+qw*tz+qx*ty-qy*tx);
    const bx=row[k],by=row[k+1],bz=row[k+2],bw=row[k+3];Q[i*4]=qw*bx+qx*bw+qy*bz-qz*by;Q[i*4+1]=qw*by-qx*bz+qy*bw+qz*bx;Q[i*4+2]=qw*bz+qx*by-qy*bx+qz*bw;Q[i*4+3]=qw*bw-qx*bx-qy*by-qz*bz;
    if(fs){const q=fs.includes(i)?fl.q:i===B.fhd?fl.qh:null;if(q){const r=qmul(q,[Q[i*4],Q[i*4+1],Q[i*4+2],Q[i*4+3]]);Q[i*4]=r[0];Q[i*4+1]=r[1];Q[i*4+2]=r[2];Q[i*4+3]=r[3]}}}
  return P}
/* zoneHero — отдельная настройка зоны героя для сравнения: 'post' — столб, 'core' — только корпус и голова, 'bones' — всё тело; по умолчанию — как zone */
function zones(w,F,isHero){const c=w.cfg,md=isHero&&c.zoneHero||c.zone,B=c.zone==='bones'&&md!=='post'&&w.rig&&(isHero?w.rig.hb:rk(w,F).eb);
  if(!B)return[{ax:F.x,ay:c.zy0,az:F.y,bx:F.x,by:c.zy1,bz:F.y,r:isHero?c.hero.zr:c.en.zr}];
  if(!F.bl.pos){if(isHero)blend(F,B,poseH(w,F),clipH(w,F),0,0);else blend(F,B,poseE(F,w),clipE(w,F),0,0)}
  const P=F.bl.pos,a=isHero?F.ang:F.da,cs=Math.cos(a),sn=Math.sin(a),Z=[],n=md==='core'?B.core:B.caps.length,X=F.x+F.bl.ox,Y=F.y+F.bl.oy;
  for(let k=0;k<n;k++){const q=B.caps[k],i=q[0]*3,j=q[1]*3,dx=P[j]-P[i],dy=P[j+1]-P[i+1],dz=P[j+2]-P[i+2],x0=P[i]+dx*q[2],y0=P[i+1]+dy*q[2],z0=P[i+2]+dz*q[2],x1=P[i]+dx*q[3],y1=P[i+1]+dy*q[3],z1=P[i+2]+dz*q[3];
    Z.push({ax:X+x0*cs-z0*sn,ay:y0,az:Y+x0*sn+z0*cs,bx:X+x1*cs-z1*sn,by:y1,bz:Y+x1*sn+z1*cs,r:B.r[k]})}return Z}
/* ближайшее расстояние между двумя отрезками в пространстве */
function segD(p1x,p1y,p1z,q1x,q1y,q1z,p2x,p2y,p2z,q2x,q2y,q2z){const d1x=q1x-p1x,d1y=q1y-p1y,d1z=q1z-p1z,d2x=q2x-p2x,d2y=q2y-p2y,d2z=q2z-p2z,rx=p1x-p2x,ry=p1y-p2y,rz=p1z-p2z,
    a=d1x*d1x+d1y*d1y+d1z*d1z,e=d2x*d2x+d2y*d2y+d2z*d2z,f=d2x*rx+d2y*ry+d2z*rz,c=d1x*rx+d1y*ry+d1z*rz,b=d1x*d2x+d1y*d2y+d1z*d2z,den=a*e-b*b;
  let s=den>1e-9?Math.max(0,Math.min(1,(b*f-c*e)/den)):0,t=e>1e-12?(b*s+f)/e:0;if(t<0){t=0;s=a>1e-12?Math.max(0,Math.min(1,-c/a)):0}else if(t>1){t=1;s=a>1e-12?Math.max(0,Math.min(1,(b-c)/a)):0}
  SEG_S=s;return hyp(p1x+d1x*s-p2x-d2x*t,p1y+d1y*s-p2y-d2y*t,p1z+d1z*s-p2z-d2z*t)}
let SEG_S=0,SW_BLK=0,SW_F=0; /* SEG_S — где на первом отрезке ближайшая точка (0 — начало, 1 — конец); SW_BLK — в последнем проходе клинка было касание, не засчитанное из-за преграды */
/* отрезок на полу против стен и колонн: пересекает ли хоть одну */
function cut(w,x0,y0,x1,y1){const dx=x1-x0,dy=y1-y0;for(const q of w.rects){let a=0,b=1,ok=1;for(const[p,d,lo,hi]of[[x0,dx,q[0],q[2]],[y0,dy,q[1],q[3]]]){if(Math.abs(d)<1e-12){if(p<lo||p>hi){ok=0;break}}else{let u=(lo-p)/d,v=(hi-p)/d;if(u>v){const t=u;u=v;v=t}if(u>a)a=u;if(v<b)b=v;if(a>b){ok=0;break}}}if(ok)return true}return false}
/* клинок по таблице между двумя мигами: насколько близко подошёл к зонам цели (расстояние до поверхности зоны; ≤0 — коснулся).
   L.rows — начало и остриё клинка в осях бойца (он в нуле, смотрит вдоль +x); x0, step — начало и шаг таблицы; ox, oy, ang — где боец стоит и куда повёрнут */
function sweep(L,x0,x1,ox,oy,ang,Z,w,K){const c=Math.cos(ang),s=Math.sin(ang),R=L.rows,n=Math.max(1,Math.ceil((x1-x0)/L.sub)),wr=w&&w.cfg.block==='blade';let m=9;SW_BLK=0;SW_F=9;
  for(let i=0;i<=n;i++){const x=(Math.min(L.x1,Math.max(L.x0,x0+(x1-x0)*i/n))-L.x0)/L.step,i0=Math.min(R.length-2,Math.floor(x)),u=x-i0,A=R[i0],B=R[i0+1],v=j=>A[j]+(B[j]-A[j])*u,
      q=K&&K!==1?[0,1,2,3,4,5].map(j=>{const b=v(j%3),t=v(j%3+3),g=b-(t-b)*3/7;return g+((j<3?b:t)-g)*K}):null,l=q?j=>q[j]:v, /* K — меч длиннее в K раз от рукояти (начало клинка в таблице — 0,3 длины от рукояти) */
      bx=ox+l(0)*c-l(2)*s,by=l(1),bz=oy+l(0)*s+l(2)*c,tx=ox+l(3)*c-l(5)*s,ty=l(4),tz=oy+l(3)*s+l(5)*c;
    for(const z of Z){const d=segD(bx,by,bz,tx,ty,tz,z.ax,z.ay,z.az,z.bx,z.by,z.bz)-z.r;
      if(d<=0&&wr&&cut(w,bx,bz,bx+(tx-bx)*SEG_S,bz+(tz-bz)*SEG_S)){SW_BLK=1;continue} /* между рукоятью и местом касания камень — это касание не в счёт */
      if(d<=0&&SW_F>1)SW_F=i/n;if(d<m)m=d}} /* SW_F — в какой доле прохода клинок коснулся впервые */
  return m}

/* ---------- герой: ход ---------- */
function cornerSlide(w,vx,vy,sp){const H=w.hero,R=w.cfg.hero.r,cx=Math.floor(H.x)+.5,cy=Math.floor(H.y)+.5,ax=Math.abs(vx)>=Math.abs(vy)?['x','y']:['y','x'],ok=(x,y)=>free(w,x,y,R); /* подсказка навигации: упёрся в угол — сдвигается к середине своего метра и проходит мимо */
  for(const a of ax){if(a==='x'&&Math.abs(vx)>.2){const tx=H.x+Math.sign(vx)*sp;if(!ok(tx,cy))continue;const d=cy-H.y,ny=H.y+Math.sign(d)*Math.min(Math.abs(d),sp);if(!ok(H.x,ny))continue;H.y=ny;if(ok(tx,ny))H.x=tx;return}
    if(a==='y'&&Math.abs(vy)>.2){const ty=H.y+Math.sign(vy)*sp;if(!ok(cx,ty))continue;const d=cx-H.x,nx=H.x+Math.sign(d)*Math.min(Math.abs(d),sp);if(!ok(nx,H.y))continue;H.x=nx;if(ok(nx,ty))H.y=ty;return}}}
function heroMove(w,dt){const H=w.hero,R=w.cfg.hero.r;let vx=w.in.mx,vy=w.in.my;const l=hyp(vx,vy);
  if(l<.12||w.over==='lost'||H.sw&&H.sw.e<H.sw.c)return; /* замах держит героя на месте до контакта */
  if(l>1){vx/=l;vy/=l}const sp=w.cfg.hero.v*dt,x0=H.x,y0=H.y;
  if(free(w,H.x+vx*sp,H.y,R))H.x+=vx*sp;if(free(w,H.x,H.y+vy*sp,R))H.y+=vy*sp;
  if(H.x===x0&&H.y===y0)cornerSlide(w,vx,vy,sp)}

/* ---------- герой: удар ---------- */
function press(w){const H=w.hero,c=w.cfg.hero;if(w.over)return'over';H.c.pr++;
  if(w.in.mx||w.in.my){H.c.ref++;ev(w,{k:'why',why:'move'});return'move'} /* на ходу удара нет */
  const left=H.cd-w.t;if(left>c.early){H.c.early++;ev(w,{k:'why',why:'early'});return'early'}
  if(left>0){H.buf=1;return'buf'}return swing(w)?'ok':'ref'}
function swing(w){const H=w.hero,c=w.cfg.hero,E=target(w);if(!E||w.in.mx||w.in.my){H.c.ref++;ev(w,{k:'why',why:'ref'});return false}
  const dx=E.x-H.x,dy=E.y-H.y,d=hyp(dx,dy)||1;H.sw={t0:w.t,e:0,dx:dx/d,dy:dy/d,c:c.c,T:c.T,mv:H.st==='walk'||H.st==='back'||H.st==='strafe',hit:[],min:9,pe:null,reg:1,sp:null,h:0};H.cd=w.t+c.cd;H.c.sw++;ev(w,{k:'swing'});return true}
function heroStep(w){const H=w.hero,c=w.cfg.hero,sw=H.sw,E=target(w); /* короткий шаг в удар: один шаг, не погоня */
  if(!sw.sp){let dx=sw.dx,dy=sw.dy,L=c.step;if(E&&!w.over){dx=E.x-H.x;dy=E.y-H.y;L=Math.min(c.step,Math.max(0,hyp(dx,dy)-c.stepMin))}const n=hyp(dx,dy)||1;sw.sp={dx:dx/n,dy:dy/n,L,p:0,m:0,end:0}}
  const s=sw.sp;if(s.end||sw.h)return;const u=Math.max(0,Math.min(1,(sw.e-c.step0)/(sw.c-c.step0))),p=u*u*(3-2*u),k=(p-s.p)*s.L;s.p=p;if(k<=0)return;
  if((w.in.mx||w.in.my)&&w.in.mx*s.dx+w.in.my*s.dy<0){s.end=1;return}
  const nx=H.x+s.dx*k,ny=H.y+s.dy*k;if(!free(w,nx,ny,c.r)){s.end=1;return}
  H.x=nx;H.y=ny;s.m+=k;H.lx+=s.dx*k;H.ly+=s.dy*k} /* шаг не считается ходьбой */
function heroHit(w,E,m){const H=w.hero,c=w.cfg,sw=H.sw,d=hyp(E.x-H.x,E.y-H.y)||1,ux=(E.x-H.x)/d,uy=(E.y-H.y)/d,mu=c.hero.multi,n=sw.hit.length,dm=mu?Math.round(c.hero.dmg*mu[Math.min(n,mu.length-1)]):c.hero.dmg;sw.hit.push(E.id);sw.h=1;H.c.hit++;E.c.got++;
  E.hp-=dm;if(c.immortalEnemy&&E.hp<1)E.hp=1;ev(w,{k:'hit',id:E.id,v:dm,n,x:E.x,y:E.y,e:sw.e,d,m});w.stop=Math.max(w.stop,c.stopHit);
  {const atk=E.st==='ent'||E.st==='otv'||E.st==='wind'||E.st==='k',rc=E.st==='miss'?1.2:E.st==='hit'?.7:0,hu=!atk&&!rc&&E.hp>0&&!(w.t<E.poise)&&['idle','roam','start','walk','guard','go','stop','hurt'].includes(E.st)||E.st==='hurt';
   E.fz={t:0,k:E.hp<=0?.7:atk?.4:rc?rc:hu?.8:1.4,d:E.hp<=0?.17:atk?.07:rc?(rc>1?.16:.11):hu?.14:.17,dx:ux,dy:uy,s:1}} /* сила отклика зависит от того, что противник делал: в замахе и ударе — короткий толчок; открыт после промаха — полная; сбит — небольшая добавка к движению «получил удар» */
  if(E.hp<=0){E.hp=0;go(E,'dead');E.kb=null;if(!alive(w).length&&!w.over){w.over='won';ev(w,{k:'over',r:'won'})}return} /* взаимное убийство: герой уже пал, а его начатый удар добил последнего противника — гибнут оба, итог остаётся «поражение» (владелец 2026-12-28) */
  /* сбивание: вне своей атаки противник отшатывается, но не чаще раза в 2,5 с; в замахе и ударе урон проходит, атака не срывается */
  if(!(w.t<E.poise)&&['idle','roam','start','walk','guard','go','stop','hurt'].includes(E.st)){E.kb={dx:ux*c.en.kb,dy:uy*c.en.kb,left:120};E.rem=E.cf.keepRec&&E.st==='guard'?Math.max(0,E.pause-E.t):0;go(E,'hurt');E.poise=w.t+c.en.poise}}
function heroAtk(w,dt){const H=w.hero,c=w.cfg.hero;if(H.buf&&w.t>=H.cd){H.buf=0;if(!w.over)swing(w)}
  const sw=H.sw;if(!sw)return;sw.e=w.t-sw.t0;heroStep(w)}
function heroReg(w){const H=w.hero,sw=H.sw,L=w.rig&&w.rig.hero;if(!sw||!sw.reg||!L)return;const e1=Math.min(L.x1,sw.e);
  if(e1>=L.x0){const e0=sw.pe==null?L.x0:sw.pe,Q=w.cfg.hero.multi?[]:null;for(const E of w.en){if(E.st==='dead'||sw.hit.includes(E.id))continue;const m=sweep(L,e0,e1,H.x,H.y,H.ang,zones(w,E,false),w);if(SW_BLK)sw.blk=1;if(m<sw.min)sw.min=m;if(m<=0){if(Q)Q.push([SW_F,E,m]);else heroHit(w,E,m)}}
    if(Q){Q.sort((a,b)=>a[0]-b[0]);for(const q of Q)heroHit(w,q[1],q[2])}sw.pe=e1} /* эксперимент 1: двоих за один шаг логики клинок касается не одновременно — раньше считается тот, кого он коснулся раньше */
  if(sw.e>=L.x1){sw.reg=0;if(!sw.hit.length){H.c.miss++;const E=nearest(w);if(E){const d=hyp(E.x-H.x,E.y-H.y),a=Math.abs(wrap(Math.atan2(E.y-H.y,E.x-H.x)-H.ang));
        ev(w,{k:'miss',why:sw.blk?'wall':d<=L.rm+w.cfg.en.zr&&a>L.aw?'arc':'far',d,a,gap:sw.min})}}}}
/* куда герой смотрит и какое движение показывает — решает логика: от поворота зависит, куда идёт клинок */
function heroFace(w,dt){const H=w.hero,c=w.cfg.hero,s=dt/1000;let dx=H.x-H.lx,dy=H.y-H.ly;H.lx=H.x;H.ly=H.y;if(hyp(dx,dy)>.6)dx=dy=0;
  {const k=Math.min(1,s*14);H.vx+=(dx/s-H.vx)*k;H.vy+=(dy/s-H.vy)*k}
  const v=hyp(H.vx,H.vy),mov=v>.25,ma=Math.atan2(H.vy,H.vx),E=target(w),td=E?hyp(E.x-H.x,E.y-H.y):99;H.v=v;H.cmb=!!E&&td<(H.cmb?3.7:3.1)&&!w.over;
  let sw=H.sw;if(sw&&(sw.e>=sw.T||mov&&sw.e>sw.c+67)){if(sw.reg){heroReg(w);sw.reg=0}H.sw=sw=null} /* после контакта шаг обрывает возврат */
  let st='idle',face=H.face,turn=c.turn;const hh=w.t-H.hitT<330&&!H.hitBlk;
  if(w.over==='lost')st='fall';
  else if(sw){st='slash';turn=c.turnSw;face=Math.atan2(sw.dy,sw.dx)}
  else if(hh){st='hit';if(H.cmb)face=Math.atan2(E.y-H.y,E.x-H.x)}
  else if(H.cmb){face=Math.atan2(E.y-H.y,E.x-H.x);if(!mov)st='stance';else{const r=wrap(ma-face),ar=Math.abs(r),was=H.st,f0=was==='walk'?.36:.28,b0=was==='back'?.64:.72;st=ar<Math.PI*f0?'walk':ar>Math.PI*b0?'back':'strafe';H.sd=r<0?1:-1}}
  else if(mov){st='walk';face=ma}
  H.st=st;H.face=face;{const d=wrap(face-H.ang),m=turn*Math.PI/180*s;H.ang=wrap(H.ang+Math.max(-m,Math.min(m,d)))}}

/* ---------- Истлевший: поведение п21 (паспорт № 2 + пробы 16–17), построчный перенос ---------- */
function go(E,st){E.st=st;E.t=0}
function turnE(E,ta,rate,s){const d=wrap(ta-E.a),m=rate*Math.PI/180*s;E.a=wrap(E.a+Math.max(-m,Math.min(m,d)))}
function moveE(w,E,dx,dy){const L=hyp(dx,dy);if(L<1e-6)return 1;E.blk=null;const H=w.hero,c=w.cfg,D=c.en.r+c.hero.r,ok=(x,y)=>{if(!free(w,x,y,c.en.r)||hyp(x-H.x,y-H.y)<D&&hyp(x-H.x,y-H.y)<hyp(E.x-H.x,E.y-H.y))return false;
    if(w.en.length>1)for(const O of w.en){if(O===E||O.st==='dead')continue;const d=hyp(x-O.x,y-O.y);if(d<2*c.en.r&&d<hyp(E.x-O.x,E.y-O.y)){E.blk=O;return false}}return true}; /* в другого противника не входит и не толкает его перед собой — обходит, как колонну */
  const x0=E.x,y0=E.y;if(ok(E.x+dx,E.y+dy)){E.x+=dx;E.y+=dy}else{if(ok(E.x+dx,E.y))E.x+=dx;if(ok(E.x,E.y+dy))E.y+=dy}return hyp(E.x-x0,E.y-y0)/L}
/* кадр движения удара по состоянию — та же раскладка, что в показе; по нему читается таблица клинка */
function frameE(w,E){const t=E.t;switch(E.st){case'wind':{const c=E.k==='t'?(E.cf||w.cfg.en).dashW:T.wind[2],z=WIND-c;return t>=z?11+1.5*Math.min(1,(t-z)/c):-1}case'k':return 12.5+2*Math.min(1,t/T.k);case'hit':return t<200?14.5+4.5*t/200:-1;case'miss':return t<190?14.5+3*t/190:-1}return-1}
/* эксперимент 2: открыт ли герой — рука со щитом унесена с защиты во время его удара или возврата из него. Читается с позы; без таблиц тела — по времени взмаха (те же сроки) */
const SH_CAP=5; /* объём «левое предплечье» в таблице тела героя (порядок объёмов задаёт показ: G3_BZ.h) */
function heroOpen(w){const H=w.hero,c=w.cfg.hero,sw=H.sw;if(!c.openSw||!(sw||H.out>0))return false;const B=w.rig&&w.rig.hb,P=H.bl&&H.bl.pos,q=B&&B.caps[SH_CAP];
  if(!P||!q)return sw?sw.e>=70:H.out>50;return(P[q[0]*3]+P[q[1]*3])/2-P[0]<c.openFwd}
function heroHurt(w,E){const H=w.hero,c=w.cfg,fa=Math.abs(wrap(H.ang-Math.atan2(E.y-H.y,E.x-H.x))),sw=!!H.sw,op=heroOpen(w),sh=fa<=c.hero.shieldArc*Math.PI/180&&(c.hero.shieldInSwing||!sw)&&!op,ed=(E.cf||c.en).dmg,dm=sh?Math.round(ed*c.hero.shield):ed; /* щит: четверть урона спереди */
  E.c.hit++;H.c.got++;if(!c.immortalHero)H.hp-=dm;H.hitT=w.t;H.hitN++;H.hitA=E.la;H.hitBlk=0;H.fz={t:0,k:.8,d:.11,dx:Math.cos(E.la),dy:Math.sin(E.la),s:1};ev(w,{k:'hhit',id:E.id,v:dm,sh,sw,op,e:sw?Math.round(H.sw.e):-1});w.stop=Math.max(w.stop,c.stopHurt);
  {const kx=Math.cos(E.la)*c.hero.kb,ky=Math.sin(E.la)*c.hero.kb,R=c.hero.r;if(free(w,H.x+kx,H.y+ky,R)){H.x+=kx;H.y+=ky}else if(free(w,H.x+kx,H.y,R))H.x+=kx;else if(free(w,H.x,H.y+ky,R))H.y+=ky}
  if(H.hp<=0){H.hp=0;w.over='lost';ev(w,{k:'over',r:'lost'})}}
/* конец замаха: клинок ещё не коснулся — предварительно «мимо»; если коснётся в проводке, станет попаданием */
function strikeE(w,E){const H=w.hero,dx=H.x-E.x,dy=H.y-E.y,d=hyp(dx,dy),dg=Math.abs(wrap(Math.atan2(dy,dx)-E.la))*180/Math.PI,l=los(w,E.x,E.y,H.x,H.y);
  E.res='miss';go(E,'k');E.c.miss++;E.le={hit:false,why:w.over?'over':!l&&w.cfg.block!=='blade'?'wall':dg>55?'arc':'far',d,a:Math.round(dg),sh:0}}
function geoE(w,E){const H=w.hero,f=frameE(w,E);
  if(f<0||f>16.5){if(E.sf>=0){E.sf=-1;const e=E.le;if(e&&!e.hit&&!e.sh){e.sh=1;if(e.why==='far'||e.why==='arc'||e.why==='wall'&&w.cfg.block==='blade')ev(w,{k:'emiss',id:E.id,why:e.why,d:e.d,a:e.a,bm:E.bm})}}return}
  const RK=rk(w,E),L=RK&&RK[E.k==='t'?'lunge':E.k==='v'?'vert':'slash'];if(!L)return;const f0=E.sf>=0&&E.sf<=f?E.sf:f;E.sf=f;
  const m=sweep(L,f0,f,E.x,E.y,E.la,zones(w,H,true),w,L.abs?1:E.cf.bl);if(SW_BLK&&E.le&&!E.le.hit)E.le.why='wall';if(m<E.bm)E.bm=m;if(E.hitd||w.over||m>0||w.cfg.block!=='blade'&&!los(w,E.x,E.y,H.x,H.y))return;
  E.hitd=1;const s=E.st,t=E.t;if(s!=='wind')E.c.miss--;E.res='hit';if(E.le)E.le.hit=true;heroHurt(w,E);
  if(s==='wind')go(E,'k');else if(s==='miss'){E.st='hit';E.t=t}} /* коснулся ещё в рывке — сразу контакт; коснулся в проводке — «мимо» становится попаданием */
function tickBase(w,E,dt){const H=w.hero,c=E.cf,s=dt/1000,v=c.v,dx=H.x-E.x,dy=H.y-E.y,dist=hyp(dx,dy),ta=Math.atan2(dy,dx),R2=c.r+w.cfg.hero.r;E.t+=dt;
  if(E.kb){const k=Math.min(1,dt/E.kb.left);moveE(w,E,E.kb.dx*k,E.kb.dy*k);E.kb.dx*=1-k;E.kb.dy*=1-k;E.kb.left-=dt;if(E.kb.left<=0)E.kb=null}
  const can=!w.over&&los(w,E.x,E.y,H.x,H.y),S_=E.st;
  if(S_==='idle'||S_==='roam'){const K=w.cfg.calm;
    if(!K){if(!w.over&&E.t>=T.first)go(E,'start')}
    else if(!w.over&&(dist<=K.near||dist<=K.r&&can||w.en.some(O=>O!==E&&O.st!=='idle'&&O.st!=='roam'&&O.st!=='dead'&&hyp(O.x-E.x,O.y-E.y)<=K.call))){E.side=0;E.rmv=0;ev(w,{k:'aggro',id:E.id});go(E,'start')} /* заметил героя или услышал соседа — в бой */
    else if(S_==='idle'){if(K.roam>0&&E.t>=(E.rest||(E.rest=K.rest[0]+rndE(E)*(K.rest[1]-K.rest[0])))){ /* постоял — идёт на новое место рядом со своим */
        for(let i=0;i<4;i++){const far=hyp(E.x-E.hx,E.y-E.hy)>K.roam*.6,a=far?Math.atan2(E.hy-E.y,E.hx-E.x)+(rndE(E)-.5):E.a+(rndE(E)-.5)*2.6,L=.7+rndE(E)*(K.roam-.5),x=E.x+Math.cos(a)*L,y=E.y+Math.sin(a)*L;
          if(hyp(x-E.hx,y-E.hy)<=K.roam&&free(w,x,y,c.r+.25)&&los(w,E.x,E.y,x,y)){E.rx=x;E.ry=y;go(E,'roam');break}}
        if(E.st==='idle'){E.t=0;E.rest=400}}}
    else{const rx=E.rx-E.x,ry=E.ry-E.y,ra=Math.atan2(ry,rx);turnE(E,ra,Math.max(c.turn,120),s);E.ma=E.a;E.rmv=Math.abs(wrap(ra-E.a))<.9?1:0;
      const m=E.rmv?moveE(w,E,Math.cos(E.a)*v*K.v*s,Math.sin(E.a)*v*K.v*s):1;if(hyp(rx,ry)<.12||m<.5||E.t>8000){E.rmv=0;E.rest=K.rest[0]+rndE(E)*(K.rest[1]-K.rest[0]);go(E,'idle')}}}
  else if(S_==='start'){turnE(E,ta,c.turn,s);if(!E.armed){E.dr+=dt;if(E.dr>=c.draw){E.armed=1;E.ph=0;go(E,'walk')}}else if(E.t>=5*T.start){E.ph=0;go(E,'walk')}} /* не вооружён — сначала достаёт оружие (draw мс): до этого не идёт и не бьёт; сбили во время извлечения — продолжит с того же места */
  else if(S_==='walk'){turnE(E,E.fm==='flank'&&E.wa!=null?E.wa:ta,c.turn,s);E.ma=E.a;const f0=Math.floor(E.ph);
    if(moveE(w,E,Math.cos(E.ma)*v*s,Math.sin(E.ma)*v*s)<.5&&dist>R2+.05){const O=E.blk,sd=E.side||(E.side=O?(-(O.x-E.x)*Math.sin(E.ma)+(O.y-E.y)*Math.cos(E.ma)>0?-1:1):Math.sin(ta-E.ma)>=0?1:-1);moveE(w,E,-Math.sin(E.ma)*sd*v*s,Math.cos(E.ma)*sd*v*s)}else E.side=0; /* колонна или другой противник на пути — обходит (другого — с той стороны, где его нет) */
    E.ph=(E.ph+v*s/c.stride*12)%12;const f1=Math.floor(E.ph),en=ENT[f1];
    if(f1!==f0&&en){if(w.over||c.peace&&dist<=c.go0+.4){E.ent=en;go(E,'stop')}else if(can&&!c.peace&&E.fm!=='flank'&&dist-en[1]<=c.go0&&!stg(w,E,(en[0]-1)*T.ent+T.otv+WIND+c.shold)){E.ent=en;go(E,'ent')}}}
  else if(S_==='ent'){const Tm=(E.ent[0]-1)*T.ent;turnE(E,ta,c.trk,s);E.ma=E.a;if(E.t-dt<Tm){const k=Math.min(dt,Tm-(E.t-dt))/Tm*E.ent[1];moveE(w,E,Math.cos(E.ma)*k,Math.sin(E.ma)*k)}
    if(E.t>=Tm+T.otv){E.t-=Tm+T.otv;E.st='wind';E.lk=0}}
  else if(S_==='otv'){turnE(E,ta,c.trk,s);if(E.t>=T.otv){E.t-=T.otv;E.st='wind';E.lk=0}}
  else if(S_==='wind'){if(E.t<LOCK)turnE(E,ta,c.trk,s);else if(!E.lk){E.lk=1;E.la=E.a;if(c.lead&&E.k==='t'){const cap=c.leadCap*Math.PI/180,da=wrap(Math.atan2(H.y+H.av[1]*c.lead-E.y,H.x+H.av[0]*c.lead-E.x)-E.a);E.la=wrap(E.a+Math.max(-cap,Math.min(cap,da)))}} /* выпад наперерез: целится туда, где герой будет, если не сменит ход; после этого мига — без доворота */
    else if(c.lead&&E.k==='t'&&E.a!==E.la)turnE(E,E.la,c.leadTurn,s); /* корпус поворачивается в точку броска — игрок видит, куда он кинется */ /* направление удара закрепляется за 0,35 с до контакта */
    if(E.t>=WIND){if(!E.lk){E.lk=1;E.la=E.a}strikeE(w,E)}}
  else if(S_==='k'){if(E.t>=T.k)go(E,E.res)}
  else if(S_==='hit'||S_==='miss'){if(E.t>=T[S_]){E.pause=S_==='hit'?T.pHit+c.pHitX:T.pMiss+c.pMissX;go(E,'guard')}}
  else if(S_==='guard'){turnE(E,ta,c.turn,s);if(!w.over&&E.t>=E.pause){if(c.peace){if(dist>c.go0+.9){E.pause=0;go(E,'go')}}else if(!(can&&dist<=c.go0)||E.fm==='flank'){E.pause=0;go(E,'go')}else if(!stg(w,E,T.otv+WIND+c.shold)){E.pause=0;go(E,'otv')}}} /* удар пришёлся бы в один миг с ударом другого — ждёт в стойке */
  else if(S_==='go'){turnE(E,ta,c.turn,s);if(E.t>=3*T.go){E.ph=9;go(E,'walk')}}
  else if(S_==='hurt'){if(E.t>=5*T.hurt){E.pause=Math.max(0,(E.rem||0)-5*T.hurt);E.rem=0;go(E,E.armed?'guard':'start')}} /* эксперимент 3: сбитый в открытой стойке достаивает остаток своей паузы */
  else if(S_==='stop'){if(E.t>=E.ent[0]*T.ent){E.pause=0;go(E,'guard')}}
  /* тела не проходят друг сквозь друга */
  if(E.st!=='dead'){const d=hyp(H.x-E.x,H.y-E.y);if(d<R2&&d>1e-4){const nx=E.x+(H.x-E.x)/d*R2,ny=E.y+(H.y-E.y)/d*R2;if(free(w,nx,ny,w.cfg.hero.r)){H.x=nx;H.y=ny}}}}
function tickE(w,E,dt){if(E.st==='dead'){E.t+=dt;return}const H=w.hero,c=E.cf,s=dt/1000,D=w.cfg.gap;
  {const mx=H.x-H.plx,my=H.y-H.ply,l=hyp(mx,my),dx=E.x-H.x,dy=E.y-H.y,d=hyp(dx,dy)||1,step=l>1e-4&&l<.2,va=step?-(mx*dx+my*dy)/d/s:0,vt=step?(my*dx-mx*dy)/d/s:0;E.va+=(va-E.va)*Math.min(1,s*8);E.vt+=(vt-E.vt)*Math.min(1,s*8)} /* как быстро герой уходит от него */
  const ex=E.x,ey=E.y,st0=E.st,t0=E.t,ct0=E.ct,dist0=hyp(H.x-ex,H.y-ey);
  if(E.k==='t'&&st0==='wind'&&E.lk&&t0<T.wind[0]+T.wind[1]-60&&E.hold<c.lhold){const d=Math.min(dt,c.lhold-E.hold);E.hold+=d;E.t-=d} /* выпад держит взведённую позу дольше широкого удара: lhold мс. Владелец 2026-12-28: «Берём вариант Б» — 0,30 с, подготовка 0,65 с (было 0,12 и 0,47) */
  {const hd=E.k==='t'?0:c.shold+(E.k==='v'?c.vhold:0);if(hd&&st0==='wind'&&E.lk&&E.hold<hd){const d=Math.min(dt,hd-E.hold);E.hold+=d;E.t-=d}} /* проба: «двуручный» держит занесённый меч дольше */
  if(E.k==='t'&&st0==='wind'&&E.lk){const W=c.dashW,z=WIND-W,a=Math.max(0,t0-z),b=Math.min(W,t0+dt-z);if(b>a){const k=(b-a)/W*c.dash;moveE(w,E,Math.cos(E.la)*k,Math.sin(E.la)*k)}} /* рывок выпада по закреплённой прямой */
  /* выбор атаки: выпад — ответ на отход героя или на промах «далеко» */
  if(!w.over&&(st0==='walk'||st0==='go'||st0==='guard'&&t0+dt>=(E.pause||0))&&!c.peace&&dist0<=c.lmax&&((c.lany?hyp(H.av[0],H.av[1]):E.va)>.5&&dist0>=1.3||E.fl&&dist0>=.9)&&los(w,ex,ey,H.x,H.y)&&!(w.t<E.lc)&&E.fm!=='flank'
     &&!(c.lside&&Math.abs(E.vt)>=c.lside)&&!(c.lone&&w.t<(w.lgt==null?-1e9:w.lgt)+c.lone)&&!stg(w,E,T.otv+WIND+c.lhold)){if(c.lone)w.lgt=w.t;E.lc=w.t+c.lungeCd;E.k='t';E.fl=0;E.hold=0;go(E,'otv')}
  const st1=E.st;tickBase(w,E,dt);if(E.st==='dead')return;
  if((E.st==='ent'||E.st==='otv')&&st1!=='ent'&&st1!=='otv'&&!(st0!=='otv'&&st1==='otv')){E.k='';if(c.vert&&(!E.kind||rk(w,E)!==w.rig)&&!E.vm&&hyp(H.av[0],H.av[1])<c.vstill&&Math.abs(wrap(Math.atan2(H.y-E.y,H.x-E.x)-E.a))<c.vsec*Math.PI/180){E.k='v';E.ct+=c.vhold}} /* новая атака, начатая обычной логикой, — широкий удар; в пробе — вертикальный по стоящему прямо перед ним */
  if(E.k==='t'&&st1==='miss'&&E.st==='guard'){E.pause+=400;if(c.lnorep)E.lc=Math.max(E.lc,w.t+c.lnorep)}
  if(E.k!=='t'&&(st1==='miss'||st1==='hit')&&E.st==='guard'){const e=E.le;E.fl=st1==='miss'&&e&&!e.hit&&e.why==='far'?1:0;if(E.k==='v'){E.fl=0;E.vm=st1==='miss'?1:0;if(st1==='miss')E.pause+=c.vrec}else E.vm=0}
  if(E.st==='wind'&&st0!=='wind'){if((c.shold||c.vert)&&E.k!=='t')E.hold=0;E.hitd=0;E.bm=9;E.sf=-1;E.le=null}
  geoE(w,E);
  if(c.go<c.go0-.01){if(st0==='walk'&&E.st==='ent'&&dist0-E.ent[1]>c.go){E.st='walk';E.t=t0+dt;E.ct=ct0}else if(st0==='guard'&&E.st==='otv'&&dist0>c.go&&E.k!=='t'){go(E,'go');E.ct=ct0}} /* атака начинается с 1,2 м */
  /* дистанция между бойцами 0,90 м: ближе он сам не подходит; героя, который идёт в него, выталкивает; за спиной героя стена — отодвигается он */
  if(!(D>c.r+w.cfg.hero.r+.01))return;let dx=E.x-H.x,dy=E.y-H.y,d=hyp(dx,dy);if(d>=D||d<1e-4)return;
  const d0=hyp(ex-H.x,ey-H.y);if(d0>d){const k=Math.min(D,d0)/d,nx=H.x+dx*k,ny=H.y+dy*k;if(free(w,nx,ny,c.r)){E.x=nx;E.y=ny}}
  dx=E.x-H.x;dy=E.y-H.y;d=hyp(dx,dy);if(d>=D-1e-6||d<1e-4)return;
  const hx=E.x-dx/d*D,hy=E.y-dy/d*D;if(free(w,hx,hy,w.cfg.hero.r)){H.x=hx;H.y=hy}else{const nx=H.x+dx/d*D,ny=H.y+dy/d*D;if(free(w,nx,ny,c.r)){E.x=nx;E.y=ny}}}
/* разнос ударов: придётся ли мой удар (через dur мс) ближе stagger к удару другого. Если нет — запоминает срок своего удара */
function stg(w,E,dur){const g=w.cfg.grp;if(!g||!g.on||w.en.length<2)return false;const tc=w.t+dur;for(const O of w.en)if(O!==E&&O.st!=='dead'&&Math.abs(tc-O.ct)<g.stagger)return true;E.ct=tc;return false}
/* роли в группе: кто давит спереди, кто идёт в обход и куда */
function group(w){const g=w.cfg.grp,L=alive(w),H=w.hero,c=w.cfg.en,R=Math.PI/180,dH=E=>hyp(E.x-H.x,E.y-H.y);
  if(!g||!g.on||L.length<2||w.over){for(const E of L){E.fm='';E.wa=null}w.lead=0;return}
  let n=L[0];for(const E of L)if(dH(E)<dH(n))n=E;let ld=L.find(E=>E.id===w.lead);if(!ld||dH(ld)>dH(n)+g.swap)ld=n;w.lead=ld.id;ld.fm='';ld.wa=null;ld.fs=0;
  const bl=Math.atan2(ld.y-H.y,ld.x-H.x);
  for(const E of L){if(E===ld)continue;const be=Math.atan2(E.y-H.y,E.x-H.x),df=wrap(be-bl),sep=Math.abs(df)/R,busy=E.st==='ent'||E.st==='otv'||E.st==='wind'||E.st==='k'||E.st==='hit'||E.st==='miss'||E.st==='hurt';
    const wp=sd=>{for(const r of[g.r,g.r-.3]){const a=be+sd*35*R,x=H.x+Math.cos(a)*r,y=H.y+Math.sin(a)*r;if(free(w,x,y,c.r))return[x,y]}return null};
    if(sep>20)E.fs=df>0?1:-1;else if(!E.fs)E.fs=wp(E.id%2?1:-1)?(E.id%2?1:-1):(E.id%2?-1:1);
    if(!busy){if(!E.fm)E.fm=sep<g.arrive?'flank':'close';else if(E.fm==='close'&&sep<g.back)E.fm='flank';else if(E.fm==='flank'&&sep>=g.arrive)E.fm='close'}
    E.wa=null;if(E.fm==='flank'){let q=wp(E.fs);if(!q&&sep<=20){E.fs=-E.fs;q=wp(E.fs)}if(q)E.wa=Math.atan2(q[1]-E.y,q[0]-E.x);else if(!busy)E.fm='close'}}} /* обойти негде (стена, угол) — бьёт как обычно */
/* противники не входят друг в друга (нужно со второго противника) */
function sepE(w){const L=w.en.filter(E=>E.st!=='dead'),R=w.cfg.en.r;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const A=L[i],B=L[j],dx=B.x-A.x,dy=B.y-A.y,d=hyp(dx,dy),D=2*R;if(d>=D)continue;
    const ux=d>1e-4?dx/d:1,uy=d>1e-4?dy/d:0,k=(D-d)/2;if(free(w,A.x-ux*k,A.y-uy*k,R)){A.x-=ux*k;A.y-=uy*k}if(free(w,B.x+ux*k,B.y+uy*k,R)){B.x+=ux*k;B.y+=uy*k}}}

/* ---------- один шаг логики ---------- */
function tick(w,dt){if(w.stop>0){const k=Math.min(w.stop,dt);w.stop-=k;w.hero.cd-=k;dt-=k;if(dt<=0)return} /* стоп-кадр: часы стоят — стоит всё: оба бойца, взмах, расчёт попадания. Готовность оружия героя стоп-кадр не отодвигает (её срок идёт и при стоящих часах): темп ударов остаётся 1,0 с настоящего времени, как в п21 */
  w.t+=dt;const H=w.hero;heroMove(w,dt/1000);{const s=dt/1000,mx=H.x-H.plx,my=H.y-H.ply,ok=hyp(mx,my)<.2,k=Math.min(1,s/.15);H.av[0]+=((ok?mx/s:0)-H.av[0])*k;H.av[1]+=((ok?my/s:0)-H.av[1])*k} /* сглаженная скорость героя — только уже сделанное движение */if(w.en.length>1)group(w);for(const E of w.en)tickE(w,E,dt);if(w.en.length>1)sepE(w);H.plx=H.x;H.ply=H.y;
  heroAtk(w,dt);heroFace(w,dt);heroReg(w);
  animH(w,H,dt);for(const E of w.en)animE(w,E,dt)} /* позы — в конце шага, когда состояния обоих уже решены: показ и следующий шаг видят одно и то же */
/* настоящее время → шаги логики. Сколько бы кадров ни рисовал телефон, шагов логики за секунду ровно 120 */
function advance(w,ms){const K=w.tk||TICK;w.rt+=ms;w.acc+=Math.min(ms,100);let n=0;while(w.acc>=K-1e-9){w.acc-=K;tick(w,K);n++}return n} /* w.tk — только для сверки с п21 (там шаг равен кадру) */
const api={TICK,CFG,PROBE,PROBE_V,EXP,exp,heroOpen,T,ENT,WIND,ROOM,create,spawn,tick,advance,press,free,los,nearest,target,alive,zones,poseE,poseH,fk,bodyRow,sweep,segD,cut,frameE,wrap};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.C3=api;
})(typeof window!=='undefined'?window:globalThis);
