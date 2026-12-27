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
  hero:{r:.3,hp:220,v:2,dmg:17,cd:1000,early:380,c:150,T:417,step:.25,stepMin:1.2,step0:40,kb:.25,turn:720,turnSw:1800,shield:.75,shieldArc:80,zr:.32},
  en:{r:.3,hp:100,v:1,dmg:55,go0:1.45,go:1.2,zr:.3,turn:240,trk:90,stride:.93,kb:.22,poise:2500,dash:1.8,dashW:200,lungeCd:2500,name:'Истлевший'},
  gap:.9,stopHit:70,stopHurt:105,zy0:.45,zy1:1.65,
  immortalHero:false,immortalEnemy:false};
/* сроки состояний Истлевшего, мс (паспорт № 2) */
const T={first:600,start:90,go:78,ent:78,otv:90,wind:[110,300,50],k:70,hit:200,miss:730,hurt:70,pHit:300,pMiss:700};
const ENT={0:[4,.33],3:[3,.09],6:[3,.19],9:[3,-.06]}; /* вход в удар с четырёх точек шага: [кадров, ход тела за последний шаг] */
const WIND=T.wind[0]+T.wind[1]+T.wind[2],LOCK=T.wind[0];
/* комната пробы: стены и колонны — прямоугольники в метрах. Клетки карты остаются для генерации подземелий и навигации; бой их не видит */
const ROOM=[[-60,-60,6,60],[15,-60,60,60],[-60,-60,60,6],[-60,17,60,60],[8,11,9,12],[12,11,13,12]];

function create(o){o=o||{};const cfg=JSON.parse(JSON.stringify(CFG));for(const k in o.cfg||{}){if(cfg[k]&&typeof cfg[k]==='object')Object.assign(cfg[k],o.cfg[k]);else cfg[k]=o.cfg[k]}
  const w={t:0,rt:0,acc:0,stop:0,over:'',cfg,rig:o.rig||null,rects:o.rects||ROOM,in:{mx:0,my:0},ev:[],en:[],nid:1,
    hero:{x:10.5,y:13.5,ang:Math.PI/2,face:Math.PI/2,hp:cfg.hero.hp,max:cfg.hero.hp,cd:0,buf:0,sw:null,lx:10.5,ly:13.5,plx:10.5,ply:13.5,vx:0,vy:0,st:'idle',sd:1,cmb:false,hitT:-1e9,hitN:0,hitA:0,hitBlk:0,
      c:{pr:0,sw:0,hit:0,miss:0,early:0,ref:0,got:0}}};
  for(const e of o.enemies||[{x:10.5,y:8.5}])spawn(w,e);return w}
function spawn(w,e){const c=w.cfg.en,E={id:w.nid++,x:e.x,y:e.y,a:e.a==null?Math.PI/2:e.a,ma:Math.PI/2,la:Math.PI/2,st:'idle',t:0,ph:0,ent:null,pause:0,kb:null,lk:0,hp:c.hp,max:c.hp,name:c.name,
    k:'',fl:0,hold:0,lc:-1e9,poise:-1e9,hitd:0,bm:9,sf:-1,le:null,va:0,side:0,res:'',c:{hit:0,miss:0,got:0}};w.en.push(E);return E}

/* ---------- столкновения тел: круг против стен ---------- */
function free(w,x,y,r){for(const q of w.rects){const nx=Math.max(q[0],Math.min(q[2],x)),ny=Math.max(q[1],Math.min(q[3],y));if((x-nx)**2+(y-ny)**2<r*r)return false}return true}
function los(w,x0,y0,x1,y1){const d=hyp(x1-x0,y1-y0),n=Math.ceil(d/.15);for(let i=1;i<n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(const q of w.rects)if(x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3])return false}return true}
const alive=w=>w.en.filter(E=>E.st!=='dead');
function nearest(w){let b=null,bd=1e9;for(const E of w.en){if(E.st==='dead')continue;const d=hyp(E.x-w.hero.x,E.y-w.hero.y);if(d<bd){bd=d;b=E}}return b}
function ev(w,e){e.t=w.t;e.rt=w.rt;w.ev.push(e);if(w.ev.length>200)w.ev.shift()}

/* ---------- зоны получения урона. Заход А: как в п21 — столб над центром ступней. Заход Б заменит на объёмы тела по костям ---------- */
function zones(w,F,isHero){const c=w.cfg;return[{ax:F.x,ay:c.zy0,az:F.y,bx:F.x,by:c.zy1,bz:F.y,r:isHero?c.hero.zr:c.en.zr}]}
/* ближайшее расстояние между двумя отрезками в пространстве */
function segD(p1x,p1y,p1z,q1x,q1y,q1z,p2x,p2y,p2z,q2x,q2y,q2z){const d1x=q1x-p1x,d1y=q1y-p1y,d1z=q1z-p1z,d2x=q2x-p2x,d2y=q2y-p2y,d2z=q2z-p2z,rx=p1x-p2x,ry=p1y-p2y,rz=p1z-p2z,
    a=d1x*d1x+d1y*d1y+d1z*d1z,e=d2x*d2x+d2y*d2y+d2z*d2z,f=d2x*rx+d2y*ry+d2z*rz,c=d1x*rx+d1y*ry+d1z*rz,b=d1x*d2x+d1y*d2y+d1z*d2z,den=a*e-b*b;
  let s=den>1e-9?Math.max(0,Math.min(1,(b*f-c*e)/den)):0,t=e>1e-12?(b*s+f)/e:0;if(t<0){t=0;s=a>1e-12?Math.max(0,Math.min(1,-c/a)):0}else if(t>1){t=1;s=a>1e-12?Math.max(0,Math.min(1,(b-c)/a)):0}
  return hyp(p1x+d1x*s-p2x-d2x*t,p1y+d1y*s-p2y-d2y*t,p1z+d1z*s-p2z-d2z*t)}
/* клинок по таблице между двумя мигами: насколько близко подошёл к зонам цели (расстояние до поверхности зоны; ≤0 — коснулся).
   L.rows — начало и остриё клинка в осях бойца (он в нуле, смотрит вдоль +x); x0, step — начало и шаг таблицы; ox, oy, ang — где боец стоит и куда повёрнут */
function sweep(L,x0,x1,ox,oy,ang,Z){const c=Math.cos(ang),s=Math.sin(ang),R=L.rows,n=Math.max(1,Math.ceil((x1-x0)/L.sub));let m=9;
  for(let i=0;i<=n;i++){const x=(Math.min(L.x1,Math.max(L.x0,x0+(x1-x0)*i/n))-L.x0)/L.step,i0=Math.min(R.length-2,Math.floor(x)),u=x-i0,A=R[i0],B=R[i0+1],v=j=>A[j]+(B[j]-A[j])*u,
      bx=ox+v(0)*c-v(2)*s,by=v(1),bz=oy+v(0)*s+v(2)*c,tx=ox+v(3)*c-v(5)*s,ty=v(4),tz=oy+v(3)*s+v(5)*c;
    for(const z of Z){const d=segD(bx,by,bz,tx,ty,tz,z.ax,z.ay,z.az,z.bx,z.by,z.bz)-z.r;if(d<m)m=d}}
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
function swing(w){const H=w.hero,c=w.cfg.hero,E=nearest(w);if(!E||w.in.mx||w.in.my){H.c.ref++;ev(w,{k:'why',why:'ref'});return false}
  const dx=E.x-H.x,dy=E.y-H.y,d=hyp(dx,dy)||1;H.sw={t0:w.t,e:0,dx:dx/d,dy:dy/d,c:c.c,T:c.T,hit:[],min:9,pe:null,reg:1,sp:null,h:0};H.cd=w.t+c.cd;H.c.sw++;ev(w,{k:'swing'});return true}
function heroStep(w){const H=w.hero,c=w.cfg.hero,sw=H.sw,E=nearest(w); /* короткий шаг в удар: один шаг, не погоня */
  if(!sw.sp){let dx=sw.dx,dy=sw.dy,L=c.step;if(E&&!w.over){dx=E.x-H.x;dy=E.y-H.y;L=Math.min(c.step,Math.max(0,hyp(dx,dy)-c.stepMin))}const n=hyp(dx,dy)||1;sw.sp={dx:dx/n,dy:dy/n,L,p:0,m:0,end:0}}
  const s=sw.sp;if(s.end||sw.h)return;const u=Math.max(0,Math.min(1,(sw.e-c.step0)/(sw.c-c.step0))),p=u*u*(3-2*u),k=(p-s.p)*s.L;s.p=p;if(k<=0)return;
  if((w.in.mx||w.in.my)&&w.in.mx*s.dx+w.in.my*s.dy<0){s.end=1;return}
  const nx=H.x+s.dx*k,ny=H.y+s.dy*k;if(!free(w,nx,ny,c.r)){s.end=1;return}
  H.x=nx;H.y=ny;s.m+=k;H.lx+=s.dx*k;H.ly+=s.dy*k} /* шаг не считается ходьбой */
function heroHit(w,E,m){const H=w.hero,c=w.cfg,sw=H.sw,d=hyp(E.x-H.x,E.y-H.y)||1,ux=(E.x-H.x)/d,uy=(E.y-H.y)/d;sw.hit.push(E.id);sw.h=1;H.c.hit++;E.c.got++;
  E.hp-=c.hero.dmg;if(c.immortalEnemy&&E.hp<1)E.hp=1;ev(w,{k:'hit',id:E.id,v:c.hero.dmg,x:E.x,y:E.y,e:sw.e,d,m});w.stop=Math.max(w.stop,c.stopHit);
  if(E.hp<=0){E.hp=0;go(E,'dead');E.kb=null;if(!alive(w).length){w.over='won';ev(w,{k:'over',r:'won'})}return}
  /* сбивание: вне своей атаки противник отшатывается, но не чаще раза в 2,5 с; в замахе и ударе урон проходит, атака не срывается */
  if(!(w.t<E.poise)&&['idle','start','walk','guard','go','stop','hurt'].includes(E.st)){E.kb={dx:ux*c.en.kb,dy:uy*c.en.kb,left:120};go(E,'hurt');E.poise=w.t+c.en.poise}}
function heroAtk(w,dt){const H=w.hero,c=w.cfg.hero;if(H.buf&&w.t>=H.cd){H.buf=0;if(!w.over)swing(w)}
  const sw=H.sw;if(!sw)return;sw.e=w.t-sw.t0;heroStep(w)}
function heroReg(w){const H=w.hero,sw=H.sw,L=w.rig&&w.rig.hero;if(!sw||!sw.reg||!L)return;const e1=Math.min(L.x1,sw.e);
  if(e1>=L.x0){const e0=sw.pe==null?L.x0:sw.pe;for(const E of w.en){if(E.st==='dead'||sw.hit.includes(E.id))continue;const m=sweep(L,e0,e1,H.x,H.y,H.ang,zones(w,E,false));if(m<sw.min)sw.min=m;if(m<=0)heroHit(w,E,m)}sw.pe=e1}
  if(sw.e>=L.x1){sw.reg=0;if(!sw.hit.length){H.c.miss++;const E=nearest(w);if(E){const d=hyp(E.x-H.x,E.y-H.y),a=Math.abs(wrap(Math.atan2(E.y-H.y,E.x-H.x)-H.ang));
        ev(w,{k:'miss',why:d<=L.rm+w.cfg.en.zr&&a>L.aw?'arc':'far',d,a,gap:sw.min})}}}}
/* куда герой смотрит и какое движение показывает — решает логика: от поворота зависит, куда идёт клинок */
function heroFace(w,dt){const H=w.hero,c=w.cfg.hero,s=dt/1000;let dx=H.x-H.lx,dy=H.y-H.ly;H.lx=H.x;H.ly=H.y;if(hyp(dx,dy)>.6)dx=dy=0;
  {const k=Math.min(1,s*14);H.vx+=(dx/s-H.vx)*k;H.vy+=(dy/s-H.vy)*k}
  const v=hyp(H.vx,H.vy),mov=v>.25,ma=Math.atan2(H.vy,H.vx),E=nearest(w),td=E?hyp(E.x-H.x,E.y-H.y):99;H.v=v;H.cmb=!!E&&td<(H.cmb?3.7:3.1)&&!w.over;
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
function moveE(w,E,dx,dy){const L=hyp(dx,dy);if(L<1e-6)return 1;const H=w.hero,c=w.cfg,D=c.en.r+c.hero.r,ok=(x,y)=>free(w,x,y,c.en.r)&&(hyp(x-H.x,y-H.y)>=D||hyp(x-H.x,y-H.y)>=hyp(E.x-H.x,E.y-H.y));
  const x0=E.x,y0=E.y;if(ok(E.x+dx,E.y+dy)){E.x+=dx;E.y+=dy}else{if(ok(E.x+dx,E.y))E.x+=dx;if(ok(E.x,E.y+dy))E.y+=dy}return hyp(E.x-x0,E.y-y0)/L}
/* кадр движения удара по состоянию — та же раскладка, что в показе; по нему читается таблица клинка */
function frameE(w,E){const t=E.t;switch(E.st){case'wind':{const c=E.k==='t'?w.cfg.en.dashW:T.wind[2],z=WIND-c;return t>=z?11+1.5*Math.min(1,(t-z)/c):-1}case'k':return 12.5+2*Math.min(1,t/T.k);case'hit':return t<200?14.5+4.5*t/200:-1;case'miss':return t<190?14.5+3*t/190:-1}return-1}
function heroHurt(w,E){const H=w.hero,c=w.cfg,fa=Math.abs(wrap(H.ang-Math.atan2(E.y-H.y,E.x-H.x))),sh=fa<=c.hero.shieldArc*Math.PI/180,dm=sh?Math.round(c.en.dmg*c.hero.shield):c.en.dmg; /* щит: четверть урона спереди */
  E.c.hit++;H.c.got++;if(!c.immortalHero)H.hp-=dm;H.hitT=w.t;H.hitN++;H.hitA=E.la;H.hitBlk=0;ev(w,{k:'hhit',id:E.id,v:dm,sh});w.stop=Math.max(w.stop,c.stopHurt);
  {const kx=Math.cos(E.la)*c.hero.kb,ky=Math.sin(E.la)*c.hero.kb,R=c.hero.r;if(free(w,H.x+kx,H.y+ky,R)){H.x+=kx;H.y+=ky}else if(free(w,H.x+kx,H.y,R))H.x+=kx;else if(free(w,H.x,H.y+ky,R))H.y+=ky}
  if(H.hp<=0){H.hp=0;w.over='lost';ev(w,{k:'over',r:'lost'})}}
/* конец замаха: клинок ещё не коснулся — предварительно «мимо»; если коснётся в проводке, станет попаданием */
function strikeE(w,E){const H=w.hero,dx=H.x-E.x,dy=H.y-E.y,d=hyp(dx,dy),dg=Math.abs(wrap(Math.atan2(dy,dx)-E.la))*180/Math.PI,l=los(w,E.x,E.y,H.x,H.y);
  E.res='miss';go(E,'k');E.c.miss++;E.le={hit:false,why:w.over?'over':!l?'wall':dg>55?'arc':'far',d,a:Math.round(dg),sh:0}}
function geoE(w,E){const H=w.hero,f=frameE(w,E);
  if(f<0||f>16.5){if(E.sf>=0){E.sf=-1;const e=E.le;if(e&&!e.hit&&!e.sh){e.sh=1;if(e.why==='far'||e.why==='arc')ev(w,{k:'emiss',id:E.id,why:e.why,d:e.d,a:e.a,bm:E.bm})}}return}
  const L=w.rig&&w.rig[E.k==='t'?'lunge':'slash'];if(!L)return;const f0=E.sf>=0&&E.sf<=f?E.sf:f;E.sf=f;
  const m=sweep(L,f0,f,E.x,E.y,E.la,zones(w,H,true));if(m<E.bm)E.bm=m;if(E.hitd||w.over||m>0||!los(w,E.x,E.y,H.x,H.y))return;
  E.hitd=1;const s=E.st,t=E.t;if(s!=='wind')E.c.miss--;E.res='hit';if(E.le)E.le.hit=true;heroHurt(w,E);
  if(s==='wind')go(E,'k');else if(s==='miss'){E.st='hit';E.t=t}} /* коснулся ещё в рывке — сразу контакт; коснулся в проводке — «мимо» становится попаданием */
function tickBase(w,E,dt){const H=w.hero,c=w.cfg.en,s=dt/1000,v=c.v,dx=H.x-E.x,dy=H.y-E.y,dist=hyp(dx,dy),ta=Math.atan2(dy,dx),R2=c.r+w.cfg.hero.r;E.t+=dt;
  if(E.kb){const k=Math.min(1,dt/E.kb.left);moveE(w,E,E.kb.dx*k,E.kb.dy*k);E.kb.dx*=1-k;E.kb.dy*=1-k;E.kb.left-=dt;if(E.kb.left<=0)E.kb=null}
  const can=!w.over&&los(w,E.x,E.y,H.x,H.y),S_=E.st;
  if(S_==='idle'){if(!w.over&&E.t>=T.first)go(E,'start')}
  else if(S_==='start'){turnE(E,ta,c.turn,s);if(E.t>=5*T.start){E.ph=0;go(E,'walk')}}
  else if(S_==='walk'){turnE(E,ta,c.turn,s);E.ma=E.a;const f0=Math.floor(E.ph);
    if(moveE(w,E,Math.cos(E.ma)*v*s,Math.sin(E.ma)*v*s)<.5&&dist>R2+.05){const sd=E.side||(E.side=Math.sin(ta-E.ma)>=0?1:-1);moveE(w,E,-Math.sin(E.ma)*sd*v*s,Math.cos(E.ma)*sd*v*s)}else E.side=0; /* колонна на пути — обходит */
    E.ph=(E.ph+v*s/c.stride*12)%12;const f1=Math.floor(E.ph),en=ENT[f1];
    if(f1!==f0&&en){if(w.over){E.ent=en;go(E,'stop')}else if(can&&dist-en[1]<=c.go0){E.ent=en;go(E,'ent')}}}
  else if(S_==='ent'){const Tm=(E.ent[0]-1)*T.ent;turnE(E,ta,c.trk,s);E.ma=E.a;if(E.t-dt<Tm){const k=Math.min(dt,Tm-(E.t-dt))/Tm*E.ent[1];moveE(w,E,Math.cos(E.ma)*k,Math.sin(E.ma)*k)}
    if(E.t>=Tm+T.otv){E.t-=Tm+T.otv;E.st='wind';E.lk=0}}
  else if(S_==='otv'){turnE(E,ta,c.trk,s);if(E.t>=T.otv){E.t-=T.otv;E.st='wind';E.lk=0}}
  else if(S_==='wind'){if(E.t<LOCK)turnE(E,ta,c.trk,s);else if(!E.lk){E.lk=1;E.la=E.a} /* направление удара закрепляется за 0,35 с до контакта */
    if(E.t>=WIND){if(!E.lk){E.lk=1;E.la=E.a}strikeE(w,E)}}
  else if(S_==='k'){if(E.t>=T.k)go(E,E.res)}
  else if(S_==='hit'||S_==='miss'){if(E.t>=T[S_]){E.pause=S_==='hit'?T.pHit:T.pMiss;go(E,'guard')}}
  else if(S_==='guard'){turnE(E,ta,c.turn,s);if(!w.over&&E.t>=E.pause){E.pause=0;if(can&&dist<=c.go0)go(E,'otv');else go(E,'go')}}
  else if(S_==='go'){turnE(E,ta,c.turn,s);if(E.t>=3*T.go){E.ph=9;go(E,'walk')}}
  else if(S_==='hurt'){if(E.t>=5*T.hurt){E.pause=0;go(E,'guard')}}
  else if(S_==='stop'){if(E.t>=E.ent[0]*T.ent){E.pause=0;go(E,'guard')}}
  /* тела не проходят друг сквозь друга */
  if(E.st!=='dead'){const d=hyp(H.x-E.x,H.y-E.y);if(d<R2&&d>1e-4){const nx=E.x+(H.x-E.x)/d*R2,ny=E.y+(H.y-E.y)/d*R2;if(free(w,nx,ny,w.cfg.hero.r)){H.x=nx;H.y=ny}}}}
function tickE(w,E,dt){if(E.st==='dead'){E.t+=dt;return}const H=w.hero,c=w.cfg.en,s=dt/1000,D=w.cfg.gap;
  {const mx=H.x-H.plx,my=H.y-H.ply,l=hyp(mx,my),dx=E.x-H.x,dy=E.y-H.y,d=hyp(dx,dy)||1,step=l>1e-4&&l<.2,va=step?-(mx*dx+my*dy)/d/s:0;E.va+=(va-E.va)*Math.min(1,s*8)} /* как быстро герой уходит от него */
  const ex=E.x,ey=E.y,st0=E.st,t0=E.t,dist0=hyp(H.x-ex,H.y-ey);
  if(E.k==='t'&&st0==='wind'&&E.lk&&t0<T.wind[0]+T.wind[1]-60&&E.hold<120){const d=Math.min(dt,120-E.hold);E.hold+=d;E.t-=d} /* выпад держит замах на 0,12 с дольше */
  if(E.k==='t'&&st0==='wind'&&E.lk){const W=c.dashW,z=WIND-W,a=Math.max(0,t0-z),b=Math.min(W,t0+dt-z);if(b>a){const k=(b-a)/W*c.dash;moveE(w,E,Math.cos(E.la)*k,Math.sin(E.la)*k)}} /* рывок выпада по закреплённой прямой */
  /* выбор атаки: выпад — ответ на отход героя или на промах «далеко» */
  if(!w.over&&(st0==='walk'||st0==='go'||st0==='guard'&&t0+dt>=(E.pause||0))&&dist0<=2.3&&(E.va>.5&&dist0>=1.3||E.fl&&dist0>=.9)&&los(w,ex,ey,H.x,H.y)&&!(w.t<E.lc)){E.lc=w.t+c.lungeCd;E.k='t';E.fl=0;E.hold=0;go(E,'otv')}
  const st1=E.st;tickBase(w,E,dt);if(E.st==='dead')return;
  if((E.st==='ent'||E.st==='otv')&&st1!=='ent'&&st1!=='otv'&&!(st0!=='otv'&&st1==='otv'))E.k=''; /* новая атака, начатая обычной логикой, — широкий удар */
  if(E.k==='t'&&st1==='miss'&&E.st==='guard')E.pause+=400;
  if(E.k!=='t'&&(st1==='miss'||st1==='hit')&&E.st==='guard'){const e=E.le;E.fl=st1==='miss'&&e&&!e.hit&&e.why==='far'?1:0}
  if(E.st==='wind'&&st0!=='wind'){E.hitd=0;E.bm=9;E.sf=-1;E.le=null}
  geoE(w,E);
  if(c.go<c.go0-.01){if(st0==='walk'&&E.st==='ent'&&dist0-E.ent[1]>c.go){E.st='walk';E.t=t0+dt}else if(st0==='guard'&&E.st==='otv'&&dist0>c.go&&E.k!=='t')go(E,'go')} /* атака начинается с 1,2 м */
  /* дистанция между бойцами 0,90 м: ближе он сам не подходит; героя, который идёт в него, выталкивает; за спиной героя стена — отодвигается он */
  if(!(D>c.r+w.cfg.hero.r+.01))return;let dx=E.x-H.x,dy=E.y-H.y,d=hyp(dx,dy);if(d>=D||d<1e-4)return;
  const d0=hyp(ex-H.x,ey-H.y);if(d0>d){const k=Math.min(D,d0)/d,nx=H.x+dx*k,ny=H.y+dy*k;if(free(w,nx,ny,c.r)){E.x=nx;E.y=ny}}
  dx=E.x-H.x;dy=E.y-H.y;d=hyp(dx,dy);if(d>=D-1e-6||d<1e-4)return;
  const hx=E.x-dx/d*D,hy=E.y-dy/d*D;if(free(w,hx,hy,w.cfg.hero.r)){H.x=hx;H.y=hy}else{const nx=H.x+dx/d*D,ny=H.y+dy/d*D;if(free(w,nx,ny,c.r)){E.x=nx;E.y=ny}}}
/* противники не входят друг в друга (нужно со второго противника) */
function sepE(w){const L=w.en.filter(E=>E.st!=='dead'),R=w.cfg.en.r;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const A=L[i],B=L[j],dx=B.x-A.x,dy=B.y-A.y,d=hyp(dx,dy),D=2*R;if(d>=D)continue;
    const ux=d>1e-4?dx/d:1,uy=d>1e-4?dy/d:0,k=(D-d)/2;if(free(w,A.x-ux*k,A.y-uy*k,R)){A.x-=ux*k;A.y-=uy*k}if(free(w,B.x+ux*k,B.y+uy*k,R)){B.x+=ux*k;B.y+=uy*k}}}

/* ---------- один шаг логики ---------- */
function tick(w,dt){if(w.stop>0){const k=Math.min(w.stop,dt);w.stop-=k;w.hero.cd-=k;dt-=k;if(dt<=0)return} /* стоп-кадр: часы стоят — стоит всё: оба бойца, взмах, расчёт попадания. Готовность оружия героя стоп-кадр не отодвигает (её срок идёт и при стоящих часах): темп ударов остаётся 1,0 с настоящего времени, как в п21 */
  w.t+=dt;const H=w.hero;heroMove(w,dt/1000);for(const E of w.en)tickE(w,E,dt);if(w.en.length>1)sepE(w);H.plx=H.x;H.ply=H.y;
  heroAtk(w,dt);heroFace(w,dt);heroReg(w)}
/* настоящее время → шаги логики. Сколько бы кадров ни рисовал телефон, шагов логики за секунду ровно 120 */
function advance(w,ms){const K=w.tk||TICK;w.rt+=ms;w.acc+=Math.min(ms,100);let n=0;while(w.acc>=K-1e-9){w.acc-=K;tick(w,K);n++}return n} /* w.tk — только для сверки с п21 (там шаг равен кадру) */
const api={TICK,CFG,T,ENT,WIND,ROOM,create,spawn,tick,advance,press,free,los,nearest,alive,zones,sweep,segD,frameE,wrap};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.C3=api;
})(typeof window!=='undefined'?window:globalThis);
