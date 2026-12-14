// ---------- Арена Стража (решение 2026-12-14) ----------
// Вокруг поста Стража — круг пепла: клетки не дальше ARENA_R шагов от поста. Пока Страж жив, круг виден на полу.
// Вошёл в круг — пепел поднимается стеной: бой до конца. Страж идёт за героем, но из круга не выходит; чужие враги внутрь не входят.
// Снаружи Стража не достать: выстрел и заряд сгорают в пепле (иначе лук и посох убивали его безнаказанно с края).
// Выйти можно только сквозь стену: −¼ здоровья (никогда не до смерти), а Страж за это время залечивает раны и возвращается на пост.
const ARENA_R=5,ARENA_ESC=.25;
let arD=null,arK='';
// живой Страж этажа: {n,o} или null. Пост — клетка, где он стоит с начала этажа (для старых сохранений — где стоит сейчас)
function arBoss(){if(!S||!S.obj||S.surf||!S.t)return null;for(let i=0;i<W*H;i++){const o=S.obj[i];if(o&&o.k==='mon'&&o.m.boss&&o.m.hp>0){if(o.m.post===undefined)o.m.post=i;return{n:i,o}}}return null}
function arMap(){const b=arBoss();if(!b)return null;const k=(S.dun||'')+':'+S.floor+':'+b.o.m.post;if(k!==arK||!arD){arD=bfs(S.t,b.o.m.post);arK=k}return arD}
const arIn=q=>{const d=arMap();return !!d&&q>=0&&d[q]>=0&&d[q]<=ARENA_R};
const arOn=()=>!!(S&&S.arena&&MF()&&arBoss());            // стена поднята
const arHero=()=>arIn(S.py*W+S.px);
// Страж снаружи круга недосягаем; изнутри — как обычно
const arShield=n=>{const o=S.obj[n];return !!(o&&o.k==='mon'&&o.m.boss&&MF()&&arMap()&&!arHero())};
// приём-перемещение (выпад, отскок, теневой шаг) не пересекает границу круга, пока Страж жив
const arCross=q=>!!(MF()&&arMap()&&arIn(q)!==arHero());
// шаг героя на клетку n: вход в круг — бой; выход из поднятой стены — только через выбор
function arStep(n){if(!MF())return true;const P=S.py*W+S.px;
  if(arOn()&&arIn(P)&&!arIn(n)){arEscape(n);return false}
  return true}
function arEnter(){if(!MF()||S.arena||!arHero())return;const b=arBoss();if(!b)return;
  S.arena=1;const m=b.o.m;m.agg=1;m.spotted=1;if(!isChasing(b.n))CH().push({n:b.n,t:0,w:.6});
  const t0=performance.now();FX.push({k:'arise',t0},{k:'shk',a:.5,t0});try{navigator.vibrate&&navigator.vibrate([30,40,60])}catch(e){}
  say(Lx('Пепел поднимается стеной: бой со Стражем до конца. Прорваться наружу можно, но дорого.'))}
function arEscape(n){const h=H_(),loss=Math.min(Math.max(0,h.hp-1),Math.round(maxHp()*ARENA_ESC));
  dialog(Lx('Стена пепла'),Lt`<p>Прорваться сквозь пепел? Потеряешь ${loss} здоровья, а Страж за это время залечит раны и вернётся на пост.</p>`,
    [[Lx('Прорваться'),()=>{const b=arBoss();h.hp=Math.max(1,h.hp-loss);S.arena=0;
      if(b){const m=b.o.m;m.hp=m.max;m.agg=0;m.spotted=0;m.at=0;m.wu=0;m.stunT=0;m.slowT=0;m.pinT=0;const c=CH().find(c=>c.n===b.n);S.chasers=CH().filter(c=>c.n!==b.n);
        m.hn=m.post;if(b.n!==m.post&&!RT().some(r=>r.n===b.n))RT().push({n:b.n,fx:c&&c.fx,fy:c&&c.fy,w:.8})}
      FX.push({k:'shk',a:.4,t0:performance.now()});say(Lt`Ты прорвался сквозь пепел (−${loss} здоровья). Страж залечивает раны.`);hud();save();
      walking=[n];step()}],[Lx('Остаться')]])}
// рисунок (пиксели, как вся игра). До боя: пол круга чуть припорошен пеплом, по границе — кучки пепла с тлеющими угольками.
// В бою: граница — завеса пепла: тёмная полоса, багровое свечение снизу, хлопья летят вверх; пол круга едва краснеет.
function arDraw(ox,oy,ts){const d=arMap();if(!d)return;const on=arOn(),u=Math.max(2,Math.round(CS/22)),fa=(FX.find(f=>f.k==='arise')||{}).t0,rise=on?(fa?Math.min(1,(performance.now()-fa)/600):1):0;
  const inA=q=>d[q]>=0&&d[q]<=ARENA_R,R=Math.round,pl=.5+Math.sin(ts/380)*.5;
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
