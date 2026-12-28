// Эксперимент с тремя изменениями боя (заказ владельца 2026-12-28): 1 — убывание урона по нескольким одним взмахом (100/65/40 %); 2 — герой в своей атаке открыт (щит не прикрывает);
// 3 — ответный удар не сокращает окно после промаха. Сравнение: как сейчас / каждое отдельно / все три. Противники и их атаки — как в сборке по ссылке из меню (C3.PROBE_V), зона героя — корпус и голова.
// node exp_bots.js [варианты через запятую: 0,1,2,3,123] [составы: 1,2,11,22,12] [реакция мс=200] — 24 боя на клетку (12 мест старта × 2 стороны ухода).
// Руки: spam — стоит и бьёт без остановки; left/back — на любой замах шаг влево/назад и снова бьёт; circle — кружит вплотную, бьёт после промаха; reader — различает атаку, уходит, в остальное время бьёт;
// counter — различает атаку, уходит и бьёт ТОЛЬКО по открытому после промаха противнику, когда рядом никто не замахивается.
process.env.RIG=process.env.RIG||__dirname+'/rig_v.json';const {C3,rig}=require('./run_core.js');
const VARS=(process.argv[2]||'0,1,2,3,123').split(','),COMP=(process.argv[3]||'1,2,11,22,12').split(','),RE=+process.argv[4]||200,POS={1:[[10.5,8.5]],2:[[9.2,8.5],[11.8,8.5]]},KN={'':'s',v:'v',t:'t'};
function mk(v){const cfg={zoneHero:'core',en:Object.assign({},C3.PROBE_V.en),kinds:C3.PROBE_V.kinds,hero:{}};C3.exp(cfg,'0'+(v==='0'?'':v));return cfg} /* '0' — прежние правила; цифры — какие из трёх правил включены */
function run(o){const en=o.kinds.map((k,i)=>({x:POS[o.kinds.length][i][0],y:POS[o.kinds.length][i][1],kind:k||undefined}));
 const w=C3.create({rig,cfg:mk(o.v),enemies:en}),H=w.hero;H.x+=o.dx||0;H.y+=o.dy||0;H.lx=H.plx=H.x;H.ly=H.ply=H.y;let dg=null,sd=o.sd||1;const seen=new Map(),att=new Map();let hp=H.hp,full=0,shd=0,multi=0;const ehp=new Map(w.en.map(e=>[e.id,e.hp]));
 for(let i=0;i<120*90&&!w.over;i++){const L=w.en.filter(e=>e.st!=='dead'),dH=e=>Math.hypot(e.x-H.x,e.y-H.y),E=L.reduce((a,b)=>dH(a)<dH(b)?a:b);let mx=0,my=0,pr=0;
  for(const e of L){const was=seen.get(e.id);if(e.st==='wind'&&was!=='wind')att.set(e.id,{k:e.k,t0:w.rt,used:0});seen.set(e.id,e.st);
   const q=att.get(e.id);if(q&&!q.used&&e.st==='wind'&&dH(e)<3&&!dg&&o.bot!=='spam'&&o.bot!=='circle'){const ready=w.rt-q.t0>=RE,dx=H.x-e.x,dy=H.y-e.y,d=dH(e)||1,px=-dy/d*sd,py=dx/d*sd,bx=dx/d,by=dy/d;let dir=null;
     if(o.bot==='left'&&ready)dir=[px,py];else if(o.bot==='back'&&ready)dir=[bx,by];
     else{if(q.k==='v'&&ready)dir=[px,py];else if(q.k===''&&ready)dir=[bx,by];else if(q.k==='t'&&e.lk&&w.rt-q.t0>=110+RE)dir=[px,py]}
     if(dir){q.used=1;dg={x:dir[0],y:dir[1],till:w.rt+(q.k==='t'?450:380)}}}}
  if(dg&&w.rt>=dg.till)dg=null;
  const open=e=>e.st==='miss'&&e.t>130||e.st==='guard'&&e.t<e.pause-250||e.st==='hurt',threat=L.some(e=>(e.st==='ent'||e.st==='otv'||e.st==='wind'||e.st==='k'||e.st==='miss'&&e.t<130)&&dH(e)<2.6);
  if(dg){mx=dg.x;my=dg.y}
  else if(o.bot==='circle'){const dx=H.x-E.x,dy=H.y-E.y,d=Math.hypot(dx,dy)||1;if(open(E)&&d<1.45)pr=1;else{const k=d<1.05?.6:d>1.2?-.6:0,x=-dy/d*sd+dx/d*k,y=dx/d*sd+dy/d*k,l=Math.hypot(x,y);mx=x/l;my=y/l}}
  else if(o.bot==='counter'){const T=L.filter(open).sort((a,b)=>dH(a)-dH(b))[0],dx=E.x-H.x,dy=E.y-H.y,d=Math.hypot(dx,dy)||1;
    if(T&&!threat){const tx=T.x-H.x,ty=T.y-H.y,td=Math.hypot(tx,ty)||1;if(td>1.25){mx=tx/td;my=ty/td}else if(T===E||dH(T)<=dH(E)+.25)pr=1}
    else if(!threat&&d>1.6){mx=dx/d;my=dy/d}} /* ждёт на расстоянии удара противника: приманивает атаку */
  else{const dx=E.x-H.x,dy=E.y-H.y,d=Math.hypot(dx,dy),wait=o.bot!=='spam'&&L.some(e=>att.get(e.id)&&att.get(e.id).used&&(e.st==='wind'||e.st==='k'||e.st==='miss'&&e.t<130)&&dH(e)<2.6);if(wait);else if(d>1.25){mx=dx/d;my=dy/d}else pr=1}
  w.in.mx=mx;w.in.my=my;if(pr&&!mx&&!my)C3.press(w);C3.advance(w,1000/120);
  if(H.hp<hp){if(hp-H.hp>=50)full++;else shd++;hp=H.hp}for(const e of w.en){const b=ehp.get(e.id);if(e.hp<b){if(b-e.hp<17&&e.hp>0)multi++;else if(b-e.hp<17&&b>=17)multi++;ehp.set(e.id,e.hp)}}}
 return{over:w.over||'—',t:w.rt/1000,hp:Math.max(0,H.hp),full,shd,hit:H.c.hit,multi}}
const BOTS={spam:'стоит и бьёт без остановки',left:'на замах — шаг влево, бьёт',back:'на замах — шаг назад, бьёт',circle:'кружит вплотную',reader:'читает атаку, уходит, бьёт',counter:'уходит и бьёт только открытого'};
const CN={1:'один обычный',2:'один двуручный',11:'два обычных',22:'два двуручных',12:'обычный + двуручный'},VN={0:'прежние правила',1:'только 1: убывание урона',2:'только 2: открыт в атаке',3:'только 3: окно не сокращается',123:'все три (в игре)'};
const START=[[0,0],[.25,0],[-.25,0],[0,.5],[.5,.5],[-.5,.5],[.75,0],[-.75,0],[0,-.5],[.4,-.5],[-.4,-.5],[1,.5]],res={};
for(const c of COMP){console.log('== '+CN[c]);const kinds=c.split('').map(d=>d==='2'?'th':'');
 for(const bot in BOTS){for(const v of VARS){const a=[];for(const[dx,dy]of START)for(const sd of [1,-1])a.push(run({bot,kinds,v,dx,dy,sd}));const n=a.length,S=k=>a.reduce((s,r)=>s+r[k],0)/n;
  const win=a.filter(r=>r.over==='won').length,un=a.filter(r=>r.over==='—').length,hp=Math.round(S('hp')),mn=Math.min(...a.map(r=>r.hp)),mx=Math.max(...a.map(r=>r.hp));
  res[c+'|'+bot+'|'+v]={win,un,hp,t:+S('t').toFixed(1),shd:+S('shd').toFixed(1),full:+S('full').toFixed(1),multi:+S('multi').toFixed(1),hit:+S('hit').toFixed(1)};
  console.log('  '+BOTS[bot].padEnd(32),'|',VN[v].padEnd(24),'| побед',String(win).padStart(2)+'/'+n+(un?' (ничья по времени '+un+')':''),'| здоровье',String(hp).padStart(3),('('+mn+'…'+mx+')').padEnd(10),'| бой',S('t').toFixed(0).padStart(2),'с | по герою: в щит',S('shd').toFixed(1),'открыто',S('full').toFixed(1),'| двойных попаданий',S('multi').toFixed(1))}}}
if(process.env.OUT)require('fs').writeFileSync(process.env.OUT,JSON.stringify(res));
