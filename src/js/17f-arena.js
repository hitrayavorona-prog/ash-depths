// ---------- Арена Стража (решение 2026-12-14) ----------
// Вокруг поста Стража — круг пепла: клетки не дальше ARENA_R шагов от поста. Пока Страж жив, круг виден на полу.
// Вошёл в круг — пепел поднимается стеной: бой до конца. Страж идёт за героем, но из круга не выходит; чужие враги внутрь не входят.
// Снаружи Стража не достать: выстрел и заряд сгорают в пепле (иначе лук и посох убивали его безнаказанно с края).
// Выйти можно только сквозь стену: −¼ здоровья (никогда не до смерти), а Страж за это время залечивает раны и возвращается на пост.
const ARENA_R=5,ARENA_ESC=.25;
let arD=null,arK='',arT=null;
// живой Страж рубежа: {n,o} или null. Пост — клетка, где он стоит с начала рубежа (для старых сохранений — где стоит сейчас)
function arBoss(){if(!S||!S.obj||S.surf||!S.t)return null;for(let i=0;i<W*H;i++){const o=S.obj[i];if(o&&o.k==='mon'&&o.m.boss&&o.m.hp>0){if(o.m.post===undefined)o.m.post=i;return{n:i,o}}}return null}
function arMap(){const b=arBoss();if(!b)return null;const k=(S.dun||'')+':'+S.floor+':'+b.o.m.post;if(k!==arK||!arD||arT!==S.t){arD=bfs(S.t,b.o.m.post);arK=k;arT=S.t} /* S.t — новая карта рубежа (тот же рубеж заново) */return arD}
/* одно правило «клетка в круге» — и для боя, и для рисунка стены (ошибка 2026-12-22, запись владельца: правило считало зал Стража, а рисунок —
   ромб в ARENA_R шагов; герой стоял «за стеной», а окно «Прорваться» появлялось в другом месте) */
function arRule(){const d=arMap();if(!d)return null;const r=arBoss().o.m.ar;
  return r?q=>{const x=q%W,y=(q/W)|0;return x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h&&!S.t[q]} /* зал Стража */:q=>d[q]>=0&&d[q]<=ARENA_R}
const arIn=q=>{if(q<0)return false;const f=arRule();return !!f&&f(q)};
const arOn=()=>!!(S&&S.arena&&MF()&&arBoss());            // стена поднята
const arHero=()=>arIn(S.py*W+S.px);
// Страж снаружи круга недосягаем; изнутри — как обычно
function fightOn(){return !!(S&&inRaid()&&MF()&&((S.chasers||[]).length>0||arOn()))}
const arShield=n=>{const o=S.obj[n];return !!(o&&o.k==='mon'&&o.m.boss&&MF()&&arMap()&&!arHero())};
// приём-перемещение (выпад, отскок, теневой шаг) не пересекает границу круга, пока Страж жив
const arCross=q=>!!(MF()&&arMap()&&arIn(q)!==arHero());
// шаг героя на клетку n: вход в круг — бой; выход из поднятой стены — только через выбор
// вход в круг — сперва вопрос (раз за рубеж): путь по тапу может пройти через край круга, а запереться случайно нельзя
function arStep(n){if(!MF())return true;const P=S.py*W+S.px;
  if(arOn()&&arIn(P)&&!arIn(n)){arEscape(n);return false}
  if(!S.arena&&S.arOk!==S.floor&&!arIn(P)&&arIn(n)&&arBoss()){arAsk(n);return false}
  return true}
function arAsk(n){dialog(Lx('Круг пепла'),'<p>'+Lx('Внутри — бой со Стражем до конца. Выйти можно только сквозь стену, ценой здоровья.')+'</p>'+(isBow()?'<p>'+Lt`Стрел с собой: ${S.arrows||0}.`+'</p>':''),
  [[Lx('Войти'),()=>{S.arOk=S.floor;walking=[n];step()}],[Lx('Назад'),()=>{noAsk={ar:1,t:S.t}}]]);noAsk={ar:1,t:S.t} /* окно не повторяется, пока герой не отошёл от круга на 2 клетки (край — как стена); нажатие внутрь круга — снова спросит */}
function arEnter(){if(!MF()||S.arena||!arHero())return;const b=arBoss();if(!b)return;
  S.arena=1;rstBoss();const m=b.o.m;m.agg=1;m.spotted=1;m.chCd=performance.now()+CHG_FIRST;if(!isChasing(b.n))CH().push({n:b.n,t:0,w:.6});
  const t0=performance.now();FX.push({k:'arise',t0},{k:'shk',a:.5,t0});try{navigator.vibrate&&navigator.vibrate([30,40,60])}catch(e){}
  say(Lx('Стена пепла преградила выход. Прорыв отнимет здоровье.'),Lx('Стена пепла: прорыв ранит.')) /* полный текст — в журнал; в строку сообщения на экране 320 помещается не больше ~33 знаков */}
function arEscape(n){const h=H_(),loss=Math.min(Math.max(0,h.hp-1),Math.round(maxHp()*ARENA_ESC));
  dialog(Lx('Стена пепла'),Lt`<p>Прорваться сквозь пепел? Потеряешь ${loss} здоровья, а Страж за это время залечит раны и вернётся на пост.</p>`,
    [[Lx('Прорваться'),()=>{const b=arBoss();h.hp=Math.max(1,h.hp-loss);S.arena=0;
      if(b){const m=b.o.m;m.hp=m.max;delete m.ch;m.agg=0;m.spotted=0;m.at=0;m.wu=0;m.stunT=0;m.slowT=0;m.pinT=0;const c=CH().find(c=>c.n===b.n);S.chasers=CH().filter(c=>c.n!==b.n);
        m.hn=m.post;if(b.n!==m.post&&!RT().some(r=>r.n===b.n))RT().push({n:b.n,fx:c&&c.fx,fy:c&&c.fy,w:.8})}
      FX.push({k:'shk',a:.4,t0:performance.now()});say(Lt`Ты прорвался сквозь пепел (−${loss} здоровья). Страж залечивает раны.`,Lt`Сквозь пепел: −${loss} здоровья.`);hud();save();
      walking=[n];step()}],[Lx('Остаться')]])}
// рисунок (пиксели, как вся игра). До боя: пол круга чуть припорошен пеплом, по границе — кучки пепла с тлеющими угольками.
// В бою: граница — завеса пепла: тёмная полоса, багровое свечение снизу, хлопья летят вверх; пол круга едва краснеет.
function arDraw(ox,oy,ts){const inA=arRule();if(!inA)return;const on=arOn(),u=Math.max(2,Math.round(CS/22)),fa=(FX.find(f=>f.k==='arise')||{}).t0,rise=on?(fa?Math.min(1,(performance.now()-fa)/600):1):0;
  const R=Math.round,pl=.5+Math.sin(ts/380)*.5;
  ctx.save();
  for(let q=0;q<W*H;q++){if(!inA(q)||!S.seen[q])continue;const x=q%W,y=(q/W)|0,X=ox+x*CS,Y=oy+y*CS;
    ctx.fillStyle=on?`rgba(120,30,20,${.10+.05*pl})`:'rgba(150,140,130,.08)';ctx.fillRect(X,Y,CS,CS);
    for(const[dx,dy]of D4){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const nq=ny*W+nx;if(S.t[nq]||inA(nq))continue;
      const ax=X+(dx>0?CS:0),ay=Y+(dy>0?CS:0),vert=!!dx; // отрезок общей стороны: вертикальный (dx) или горизонтальный (dy)
      const at=k=>vert?[ax,ay+CS*k]:[ax+CS*k,ay],seed=q*13+(dx+2)*3+(dy+2);
      if(!on){ // светлая полоса пепла по границе и кучки с тлеющими угольками
        ctx.fillStyle='rgba(205,196,186,.45)';if(vert)ctx.fillRect(ax-u/2,ay,u,CS);else ctx.fillRect(ax,ay-u/2,CS,u);
        for(let j=0;j<2;j++){const[px,py]=at((j+.5)/2+((seed+j)%3-1)*.06),bx=R(px-u*2),by=R(py-u);
          ctx.fillStyle='#6f655d';ctx.fillRect(bx-u,by+u,u*6,u);ctx.fillStyle='#b9afa5';ctx.fillRect(bx,by,u*4,u);ctx.fillStyle='#d9d1c7';ctx.fillRect(bx+u,by-u,u*2,u);
          if(!RM&&Math.sin(ts/300+seed+j*2.1)>.2){const a=.55+.45*Math.sin(ts/120+seed);ctx.fillStyle=`rgba(255,${110+((seed+j)%4)*25},40,${a})`;ctx.fillRect(bx+u*(1+(seed+j)%2),by,u,u)}}
        continue}
      // завеса пепла
      const w=CS*.26,h=CS*1.15*rise;
      if(vert){const g=ctx.createLinearGradient(0,ay-h*.4,0,ay+CS);g.addColorStop(0,'rgba(110,100,94,0)');g.addColorStop(.35,'rgba(96,88,82,.8)');g.addColorStop(1,'rgba(60,52,48,.95)');ctx.fillStyle=g;ctx.fillRect(ax-w/2,ay-h*.4,w,CS+h*.4)}
      else{const g=ctx.createLinearGradient(0,ay-h,0,ay+w/2);g.addColorStop(0,'rgba(110,100,94,0)');g.addColorStop(.6,'rgba(96,88,82,.8)');g.addColorStop(1,'rgba(60,52,48,.95)');ctx.fillStyle=g;ctx.fillRect(ax,ay-h,CS,h+w/2)}
      ctx.fillStyle=`rgba(240,90,40,${(.6+.3*Math.sin(ts/170+seed))*rise})`;if(vert)ctx.fillRect(ax-u,ay,u*2,CS);else ctx.fillRect(ax,ay-u,CS,u*2);
      if(!RM)for(let j=0;j<6;j++){const ph=(ts/1500+((seed*7+j*29)%100)/100)%1,[px,py]=at(((seed*3+j*37)%100)/100);const fx=R(px+(vert?(j%2?u:-u)*ph*2:0)),fy=R(py-ph*CS*1.1*rise);
        ctx.fillStyle=j%3===0?`rgba(255,130,60,${.9*(1-ph)})`:`rgba(200,192,184,${.85*(1-ph)})`;ctx.fillRect(fx,fy,u*1.5|0,u*1.5|0)}}}
  ctx.restore()}
// ---------- Рывок Стража ----------
// Ответ на «кружение»: если герой в 2–6 клетках и на виду, Страж раз в CHG_CD мс (9 с) готовит рывок. Красная полоса показывает линию;
// время на реакцию — 1,2 с у первого Стража (5-й рубеж), к 20-му рубежу 0,8 с. Потом бросок по прямой: остался на линии — удар ×CHG_K;
// ушёл в сторону (шагом или «Отскоком») — промах, Страж на CHG_MISS мс теряет равновесие: окно для выстрелов.
const CHG_CD=9000/* было 6000: посоху рывок отнимал 13% здоровья за бой (замер 2026-12-15) */,CHG_K=1.5,CHG_MISS=700,CHG_FIRST=4000; // первый рывок — не раньше 4 с после входа в круг (просьба автора: рывок сразу на входе неприятен)
const chWind=()=>Math.round(1000*Math.max(.8,Math.min(1.2,1.2-((S.floor||5)-5)*.4/15)));
// true — Страж занят рывком (замах или бросок), обычный удар в этот кадр не нужен
function arCharge(n,o,now){const m=o.m;if(!arOn()||!isChasing(n))return false;
  if(m.ch){if(now<m.ch.end)return true;arDash(n,o,now);return true}
  if(m.stunT>now||m.pinT>now||(m.chCd||0)>now)return false;
  mfHero();const[bx,by]=monPos(n),d=Math.hypot(S.hx-bx,S.hy-by);if(d<2||d>6.5||!los(n%W,(n/W)|0,S.px,S.py))return false;
  m.ch={t0:now,end:now+chWind()*(m.slowT>now?1.5:1),x0:bx,y0:by,tx:S.hx,ty:S.hy};m.wu=0;m.at=0;
  try{navigator.vibrate&&navigator.vibrate([40,60,40])}catch(e){}
  if(S.home&&!S.home.chTip){S.home.chTip=1;hint(Lx('Страж готовит рывок — уйди с красной полосы!'),Lx('Страж готовит рывок — уйди с линии'))}return true}
function arDash(n,o,now){const m=o.m,c=m.ch;delete m.ch;m.chCd=now+CHG_CD;mfHero();
  const dx=c.tx-c.x0,dy=c.ty-c.y0,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,P=S.py*W+S.px;let land=n,hit=false;
  for(let s=.25;s<=L+1.01;s+=.25){const X=Math.floor(c.x0+ux*s),Y=Math.floor(c.y0+uy*s),q=Y*W+X;if(X<0||Y<0||X>=W||Y>=H||S.t[q]||!arIn(q))break;
    if(q===P){hit=true;break}if(S.obj[q]&&q!==n)break;land=q}
  // герой у самой линии (не отошёл в сторону) тоже попадает под удар
  if(!hit){const hx=S.hx-c.x0,hy=S.hy-c.y0,t=hx*ux+hy*uy,ex=hx-ux*t,ey=hy-uy*t;if(t>0&&t<=L+1&&Math.hypot(ex,ey)<.45)hit=true}
  if(land!==n){S.obj[land]=o;S.obj[n]=null;const ch=CH().find(z=>z.n===n);if(ch){ch.n=land;ch.fx=land%W+.5;ch.fy=((land/W)|0)+.5;ch.w=.35}}
  FX.push({k:'bdash',x0:c.x0,y0:c.y0,x1:land%W+.5,y1:((land/W)|0)+.5,t0:now},{k:'shk',a:.45,t0:now});
  if(hit){m._k=CHG_K;mfEnemyHit(land,o);delete m._k;m.at=now+monCd(m)*1000}
  else{m.at=0;m.wu=0;m.stunT=Math.max(m.stunT||0,now+CHG_MISS);FX.push({k:'mtxt',o,t:Lx('промахнулся'),col:'#ffd36a',t0:now+60,up:.35})}}
// Выпад мимика (2026-12-19): мимик не ходит, но отступившего на 1–2 клетки достаёт выпадом. Замах MM_WIND с красной полосой (направление фиксировано),
// ушёл с линии — промах, мимик MM_MISS мс приходит в себя; попал — укус ×MM_K. Не чаще раза в MM_CD. Вплотную кусает как обычно.
const MM_R=2,MM_WIND=700,MM_CD=4000,MM_MISS=900,MM_K=1.3;
function mmLunge(n,o,now){const m=o.m;
  if(m.ch){if(now<m.ch.end)return true;const c=m.ch;delete m.ch;m.chCd=now+MM_CD;mfHero();
    const dx=c.tx-c.x0,dy=c.ty-c.y0,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,hx=S.hx-c.x0,hy=S.hy-c.y0,t=hx*ux+hy*uy,hit=t>0&&t<=MM_R+.6&&Math.hypot(hx-ux*t,hy-uy*t)<.45;
    FX.push({k:'bdash',x0:c.x0,y0:c.y0,x1:c.x0+ux*Math.min(L,MM_R+.3),y1:c.y0+uy*Math.min(L,MM_R+.3),t0:now});
    if(hit){m._k=MM_K;mfEnemyHit(n,o);delete m._k;m.at=now+monCd(m)*1000}
    else{m.at=0;m.wu=0;m.stunT=Math.max(m.stunT||0,now+MM_MISS);FX.push({k:'mtxt',o,t:Lx('промахнулся'),col:'#ffd36a',t0:now+60,up:.35})}return true}
  if(!(m.agg||isChasing(n))||m.stunT>now||m.pinT>now||(m.chCd||0)>now||m.blindT>now)return false;
  mfHero();const[bx,by]=monPos(n),d=Math.hypot(S.hx-bx,S.hy-by);if(d<1.5||d>MM_R+.9||!los(n%W,(n/W)|0,S.px,S.py))return false;
  m.ch={t0:now,end:now+MM_WIND*(m.slowT>now?1.5:1),x0:bx,y0:by,tx:S.hx,ty:S.hy,mm:1};m.wu=0;m.at=0;
  if(S.home&&!S.home.mmTip){S.home.mmTip=1;hint(Lx('Мимик тянется к тебе — уйди с красной полосы!'),Lx('мимик тянется — уйди с линии'))}return true}
// рисунок рывка: во время замаха — красная полоса по линии броска (ярче к концу); после — след броска
function arDrawCharge(ox,oy,ts){const now=performance.now();
  for(let n=0;n<W*H;n++){const q=S.obj[n];if(!q||q.k!=='mon'||!q.m.ch)continue;ctx.save();const h=q.m.ch,p=Math.min(1,(now-h.t0)/(h.end-h.t0)),dx=h.tx-h.x0,dy=h.ty-h.y0,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,E=h.mm?Math.min(L,MM_R)+.6:L+1;
    ctx.translate(ox+h.x0*CS,oy+h.y0*CS);ctx.rotate(Math.atan2(uy,ux));
    const g=ctx.createLinearGradient(0,0,E*CS,0);g.addColorStop(0,`rgba(255,60,40,${.15+.35*p})`);g.addColorStop(1,`rgba(255,60,40,${.05+.25*p})`);ctx.fillStyle=g;ctx.fillRect(0,-CS*.32,E*CS,CS*.64);
    const blink=p>.7&&Math.sin(ts/45)>0;ctx.fillStyle=`rgba(255,${blink?220:90},70,${.5+.4*p})`;ctx.fillRect(0,-CS*.32,E*CS,Math.max(2,CS*.05));ctx.fillRect(0,CS*.32-Math.max(2,CS*.05),E*CS,Math.max(2,CS*.05));
    ctx.restore()}
  ctx.save();for(const f of FX){if(f.k!=='bdash')continue;const t=(now-f.t0)/300;if(t<0||t>1)continue;ctx.strokeStyle=`rgba(200,190,180,${.7*(1-t)})`;ctx.lineWidth=CS*.4*(1-t);ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(ox+f.x0*CS,oy+f.y0*CS);ctx.lineTo(ox+f.x1*CS,oy+f.y1*CS);ctx.stroke()}
  ctx.restore()}
