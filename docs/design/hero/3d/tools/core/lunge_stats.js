// Частота выпадов Истлевшего и причины их выбора в длинном бою (никто не гибнет). Без браузера.
// node lunge_stats.js [секунд=180] — по каждой «руке игрока» и перезарядке выпада 2,5 / 4 / 5 с:
// атак в минуту, доля выпадов, причина (герой отходит / прошлый удар не достал), попал или мимо, наименьший разрыв между выпадами.
const {C3,rig}=require('./run_core.js'),P=Object.assign({},require('./pol.js'));
let seed=1;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
// «ближний бой»: держится у противника, жмёт удар, изредка шаг вбок
P.melee=(s,i,m)=>{const dx=s.ex-s.hx,dy=s.ey-s.hy,d=Math.hypot(dx,dy)||1;if(m.n==null||i>=m.n){m.n=i+30+Math.floor(rnd()*60);m.sd=rnd()<.5?1:-1;m.mv=rnd()<.35}if(d>1.5)return{mx:dx/d,my:dy/d,press:0};if(m.mv)return{mx:-dy/d*m.sd,my:dx/d*m.sd,press:0};return{mx:0,my:0,press:1}};
// «качели»: подходит на удар, после своего удара отступает на шаг-два, снова подходит
P.swing=(s,i,m)=>{const dx=s.ex-s.hx,dy=s.ey-s.hy,d=Math.hypot(dx,dy)||1;if(m.b>0){m.b--;return{mx:-dx/d,my:-dy/d,press:0}}if(d>1.6)return{mx:dx/d,my:dy/d,press:0};if((m.w=(m.w||0)+1)>=14){m.w=0;m.b=20+Math.floor(rnd()*25);return{mx:0,my:0,press:1}}return{mx:0,my:0,press:0}};
// «отступает»: уходит от ближайшего, пока тот ближе 2,6 м; упёрся в стену — 1 с идёт вдоль неё
P.kite=(s,i,m)=>{const dx=s.hx-s.ex,dy=s.hy-s.ey,d=Math.hypot(dx,dy)||1;if(m.px!=null&&Math.hypot(s.hx-m.px,s.hy-m.py)<.005&&d<2.6&&!(m.sl>0)){m.sl=60;m.sd=(m.sd||1)*-1}m.px=s.hx;m.py=s.hy;if(m.sl>0){m.sl--;return{mx:-dy/d*m.sd+dx/d*.3,my:dx/d*m.sd+dy/d*.3,press:0}}return d<2.6?{mx:dx/d,my:dy/d,press:0}:{mx:0,my:0,press:0}};
// «как придётся»: направление меняется раз в 0,3–1,0 с (к противнику, от него, вбок, стоит), удар — когда достаёт
P.mixed=(s,i,m)=>{const dx=s.ex-s.hx,dy=s.ey-s.hy,d=Math.hypot(dx,dy)||1;if(m.n==null||i>=m.n){m.n=i+18+Math.floor(rnd()*42);const r=rnd();m.k=r<.3?0:r<.5?1:r<.8?2:3;m.sd=rnd()<.5?1:-1}
 const v=m.k===0?[dx/d,dy/d]:m.k===1?[-dx/d,-dy/d]:m.k===2?[-dy/d*m.sd,dx/d*m.sd]:[0,0];if(m.k===0&&d<1.2)return{mx:0,my:0,press:1};return{mx:v[0],my:v[1],press:d<1.7&&m.k===3?1:0}};
function run(nm,secs,cd,two){seed=12345;const w=C3.create({rig,cfg:{immortalHero:true,immortalEnemy:true,en:{lungeCd:cd}},enemies:two?[{x:9.3,y:8.5},{x:11.7,y:8.5}]:undefined}),m={},R={sl:0,lu:0,why:{retreat:0,far:0},sh:0,sm:0,lh:0,lm:0,gap:1e9,lt:[]};
 const S=w.en.map(E=>({st:E.st,h:E.c.hit,ms:E.c.miss,va:0,fl:0,d:9}));
 for(let i=0;i<secs*60;i++){const E0=w.en.reduce((a,b)=>Math.hypot(a.x-w.hero.x,a.y-w.hero.y)<Math.hypot(b.x-w.hero.x,b.y-w.hero.y)?a:b);const a=P[nm]({hx:w.hero.x,hy:w.hero.y,ex:E0.x,ey:E0.y,t:w.rt},i,m);w.in.mx=a.mx;w.in.my=a.my;if(a.press)C3.press(w);
  for(let q=0;q<2;q++){w.en.forEach((E,j)=>{S[j].va=E.va;S[j].fl=E.fl;S[j].d=Math.hypot(E.x-w.hero.x,E.y-w.hero.y)});C3.advance(w,1000/120);
  w.en.forEach((E,j)=>{const s=S[j];if(E.st!==s.st){if(E.st==='wind'){if(E.k==='t'){R.lu++;R.why[s.lw||'retreat']++;if(R.lt.length)R.gap=Math.min(R.gap,w.rt-R.lt[R.lt.length-1]);R.lt.push(w.rt)}else R.sl++}
    if(E.st==='otv'&&E.k==='t'&&s.st!=='otv')s.lw=E.va>.5&&s.d>=1.3?'retreat':'far';s.st=E.st}
   if(E.c.hit>s.h){E.k==='t'?R.lh++:R.sh++;s.h=E.c.hit}if(E.c.miss>s.ms){E.k==='t'?R.lm++:R.sm++;s.ms=E.c.miss}})}}
 R.hh=w.hero.c.hit;return R}
const SECS=+process.argv[2]||180,NM={stand:'стоит',spam:'стоит и бьёт',melee:'ближний бой',swing:'качели: удар — отход',hitrun:'ударил — отошёл',circle:'кружит',mixed:'как придётся',kite:'отступает',away:'бежит в угол'};
for(const two of [0,1]){console.log(two?'\n== два противника ==':'== один противник ==');for(const nm in NM)for(const cd of [2500,4000,5000]){const r=run(nm,SECS,cd,two),n=r.sl+r.lu,k=60/SECS;
 console.log(NM[nm].padEnd(22),(cd/1000).toFixed(1),'| атак/мин',(n*k).toFixed(0).padStart(3),'| выпадов/мин',(r.lu*k).toFixed(1).padStart(5),('('+(n?Math.round(r.lu/n*100):0)+'%)').padStart(6),'| отход',String(r.why.retreat).padStart(2),'не достал',String(r.why.far).padStart(2),'| широкий: попал',String(r.sh).padStart(3),'мимо',String(r.sm).padStart(2),'| выпад: попал',String(r.lh).padStart(2),'мимо',String(r.lm).padStart(2),'| разрыв',r.gap>1e8?'—':(r.gap/1000).toFixed(1),'| герой бьёт/мин',(r.hh*k).toFixed(0))}}
