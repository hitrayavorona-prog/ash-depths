// Проба вертикального удара (C3.PROBE_V): «руки игрока» против обычного Истлевшего с тремя атаками. Таблицы — rig_v.json (node dump_rig.js rig_v.json v=1).
// node vert_bots.js [реакция мс, по умолчанию 200] — по 6 боёв на клетку: побед, среднее и наименьшее здоровье героя (из 220), сколько атак каждого вида попало из скольких, длительность.
// Боты одного действия: stand — стоит и бьёт; left — на любой замах шаг влево и обратно; back — на любой замах шаг назад и обратно; circle — кружит вплотную, бьёт после промаха.
// expert — как reader, но от широкого после своего ухода от вертикального отходит сразу, не дожидаясь, пока разглядит замах.
// reader — различает атаку: вертикальный — шаг вбок, широкий — шаг назад, выпад — шаг вбок после замирания.
process.env.RIG=process.env.RIG||__dirname+'/rig_v.json';const {C3,rig}=require('./run_core.js');
const RE=+process.argv[2]||200,POS={1:[[10.5,8.5]],2:[[9.3,8.5],[11.7,8.5]]},KN={'':'s',v:'v',t:'t'};
function run(o){const en=o.kinds.map((k,i)=>({x:POS[o.kinds.length][i][0],y:POS[o.kinds.length][i][1],kind:k||undefined}));
 const w=C3.create({rig,cfg:o.long?Object.assign({immortalHero:true,immortalEnemy:true},o.cfg):o.cfg,enemies:en}),H=w.hero;H.x+=o.dx||0;H.lx=H.plx=H.x;let dg=null,sd=o.sd||1;const seen=new Map(),st={n:{s:0,v:0,t:0},h:{s:0,v:0,t:0}},att=new Map();let lastGot=0;
 for(let i=0;i<120*(o.long?60:90)&&!w.over;i++){const L=w.en.filter(e=>e.st!=='dead'),dH=e=>Math.hypot(e.x-H.x,e.y-H.y),E=L.reduce((a,b)=>dH(a)<dH(b)?a:b);let mx=0,my=0,pr=0;
  for(const e of L){const a=e.st==='otv'||e.st==='ent'||e.st==='wind'||e.st==='k',was=seen.get(e.id);
   if(e.st==='wind'&&was!=='wind'){st.n[KN[e.k]]++;att.set(e.id,{k:e.k,t0:w.rt,hit:e.c.hit,used:0})}
   if(was==='wind'||was==='k'||was==='hit'||was==='miss'){const q=att.get(e.id);if(q&&!q.done&&(e.st==='hit'||e.st==='guard'||e.st==='miss'&&e.t>200)){q.done=1;if(e.c.hit>q.hit)st.h[KN[q.k]]++}}
   seen.set(e.id,e.st);
   const q=att.get(e.id);if(q&&!q.used&&e.st==='wind'&&dH(e)<3&&!dg){const ready=w.rt-q.t0>=RE,dx=H.x-e.x,dy=H.y-e.y,d=dH(e)||1,px=-dy/d*sd,py=dx/d*sd,bx=dx/d,by=dy/d;let dir=null;
     if(o.bot==='left'&&ready)dir=[px,py];else if(o.bot==='back'&&ready)dir=[bx,by];
     else if(o.bot==='expert'){if(q.k==='v'&&ready)dir=[px,py];else if(q.k===''&&(e.vm||ready))dir=[bx,by];else if(q.k==='t'&&e.lk&&w.rt-q.t0>=110+RE)dir=[px,py]}
     else if(o.bot==='reader'){if(q.k==='v'&&ready)dir=[px,py];else if(q.k===''&&ready)dir=[bx,by];else if(q.k==='t'&&e.lk&&w.rt-q.t0>=110+RE)dir=[px,py]}
     if(dir){q.used=1;dg={x:dir[0],y:dir[1],till:w.rt+(q.k==='t'?450:380)}}}}
  if(dg&&w.rt>=dg.till)dg=null;
  if(dg){mx=dg.x;my=dg.y}
  else if(o.bot==='circle'){const dx=H.x-E.x,dy=H.y-E.y,d=Math.hypot(dx,dy)||1,open=E.st==='miss'||E.st==='guard'&&E.t<E.pause-250;if(open&&d<1.45)pr=1;else{const k=d<1.05?.6:d>1.2?-.6:0,x=-dy/d*sd+dx/d*k,y=dx/d*sd+dy/d*k,l=Math.hypot(x,y);mx=x/l;my=y/l}}
  else{const dx=E.x-H.x,dy=E.y-H.y,d=Math.hypot(dx,dy),wait=o.bot!=='stand'&&L.some(e=>att.get(e.id)&&att.get(e.id).used&&(e.st==='wind'||e.st==='k'||e.st==='miss'&&e.t<130)&&dH(e)<2.6);if(wait);else if(d>1.25){mx=dx/d;my=dy/d}else pr=1} /* ушёл от удара — ждёт, пока клинок упадёт, и только потом отвечает */
  w.in.mx=mx;w.in.my=my;if(pr&&!mx&&!my)C3.press(w);C3.advance(w,1000/120)}
 return{over:w.over||'—',t:w.rt/1000,hp:Math.max(0,H.hp),st,got:H.c.got,hit:H.c.hit}}
const BOTS={stand:'стоит и бьёт',left:'на любой замах — шаг влево',back:'на любой замах — шаг назад',circle:'кружит вплотную, бьёт после промаха',reader:'различает атаку и выбирает ответ',expert:'то же и знает: после промаха вертикальным будет широкий'};
const SETS=[['я17, без вертикального: один',[''],C3.PROBE],['проба: один',[''],C3.PROBE_V],['я17: два обычных',['',''],C3.PROBE],['проба: два обычных',['',''],C3.PROBE_V],['я17: обычный + двуручный',['','th'],C3.PROBE],['проба: обычный + двуручный',['','th'],C3.PROBE_V]];
const only=process.env.SET;
if(process.env.LONG){console.log('Долгий прогон: никто не гибнет, 60 с × 6. За минуту: ударов героя попало / ударов по герою (широкий, вертикальный, выпад — попало из начатых)');
 for(const[nm,kinds,cfg]of SETS){if(only&&!nm.includes(only))continue;console.log('== '+nm);for(const bot in BOTS){const a=[];for(const dx of [0,.25,-.25])for(const sd of [1,-1])a.push(run({bot,kinds,cfg,dx,sd,long:1}));
  const S=k=>(a.reduce((s,r)=>s+r.st.h[k],0)/6).toFixed(1)+'/'+(a.reduce((s,r)=>s+r.st.n[k],0)/6).toFixed(1),hh=a.reduce((s,r)=>s+r.hit,0)/6,gg=a.reduce((s,r)=>s+r.got,0)/6;
  console.log('  '+BOTS[bot].padEnd(38),'| герой попал',hh.toFixed(1).padStart(5),'| по герою',gg.toFixed(1).padStart(5),'| на один пропущенный',(gg?hh/gg:99).toFixed(1).padStart(5),'| широкий',S('s').padStart(9),'| вертикальный',S('v').padStart(9),'| выпад',S('t').padStart(8))}}process.exit()}console.log('реакция бота',RE,'мс');
for(const[nm,kinds,cfg]of SETS){if(only&&!nm.includes(only))continue;console.log('== '+nm);for(const bot in BOTS){const a=[];for(const dx of [0,.25,-.25])for(const sd of [1,-1])a.push(run({bot,kinds,cfg,dx,sd}));
 const win=a.filter(r=>r.over==='won').length,un=a.filter(r=>r.over==='—').length,hp=Math.round(a.reduce((s,r)=>s+r.hp,0)/6),mn=Math.min(...a.map(r=>r.hp)),mxh=Math.max(...a.map(r=>r.hp)),t=Math.round(a.reduce((s,r)=>s+r.t,0)/6),S=k=>a.reduce((s,r)=>s+r.st.h[k],0)+'/'+a.reduce((s,r)=>s+r.st.n[k],0);
 console.log('  '+BOTS[bot].padEnd(38),'| побед',win+(un?' (не кончились '+un+')':''),'| здоровье',String(hp).padStart(3),'('+mn+'…'+mxh+')','| широкий',S('s').padStart(6),'| вертикальный',S('v').padStart(6),'| выпад',S('t').padStart(6),'| бой',String(t).padStart(2),'с')}}
