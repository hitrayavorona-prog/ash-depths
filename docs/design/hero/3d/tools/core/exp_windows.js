// Окна восстановления противника после промаха — замер без изменения правил (заказ владельца 2026-12-28: «Проверь существующие окна восстановления, прежде чем менять их»).
// node exp_windows.js [x=…] — герой уходит от каждой атаки (читает её вид), никто не гибнет, 90 с на вид противника.
// Режим 0: герой не отвечает. Режим 1: отвечает одним ударом, как только клинок упал. Время — по часам боя (стоп-кадры не в счёт), от мига, когда клинок перестал быть опасным.
process.env.RIG=process.env.RIG||__dirname+'/rig_v.json';const {C3,rig}=require('./run_core.js');
const X=(process.argv[2]||'').replace('x=',''),NM={'':'широкий',v:'вертикальный',t:'выпад'},SAFE=127;
function run(kind,counter,sd){const cfg=Object.assign({immortalHero:true,immortalEnemy:true,zoneHero:'core'},{en:Object.assign({},C3.PROBE_V.en),kinds:C3.PROBE_V.kinds});C3.exp(cfg,'0'+X); /* без добавки — прежние правила; x=3 — с третьим */
 const w=C3.create({rig,cfg,enemies:[{x:10.5,y:8.5,kind:kind||undefined}]}),H=w.hero,E=w.en[0];let dg=null,was='',q=null,cur=null;const out=[];let hp=E.hp;
 for(let i=0;i<120*90;i++){const d=Math.hypot(E.x-H.x,E.y-H.y)||1,dx=(H.x-E.x)/d,dy=(H.y-E.y)/d;let mx=0,my=0,pr=0;
  if(E.st==='wind'&&was!=='wind'){q={k:E.k,t0:w.rt,used:0};if(cur&&cur.ta==null)cur.ta=w.t-(E.k==='t'?0:0);if(cur)cur.nk=E.k}
  if((E.st==='otv'||E.st==='ent')&&was!=='otv'&&was!=='ent'&&cur&&cur.ta==null)cur.ta=w.t;
  if(E.st==='k'&&was!=='k'){if(cur&&cur.tk==null){cur.tk=w.t;out.push(cur);cur=null}}
  if(E.st==='miss'&&was==='k'){cur={k:E.k,tm:w.t,ta:null,tk:null,hits:[]}}
  if(E.st==='hit'&&cur&&cur.tk==null&&was!=='hit'&&was!=='miss'&&was!=='k')cur=null;
  if(E.hp<hp){hp=E.hp;if(cur)cur.hits.push([Math.round(w.t-cur.tm),was])}if(E.hp<50){E.hp=E.max;hp=E.hp}
  was=E.st;
  if(q&&!q.used&&E.st==='wind'&&d<3&&!dg){const px=-dy*sd,py=dx*sd;let dir=null;if(q.k==='v'&&w.rt-q.t0>=200)dir=[px,py];else if(q.k===''&&(E.vm||w.rt-q.t0>=200))dir=[dx,dy];else if(q.k==='t'&&E.lk&&w.rt-q.t0>=310)dir=[px,py];
   if(dir){q.used=1;dg={x:dir[0],y:dir[1],till:w.rt+(q.k==='t'?450:380)}}}
  if(dg&&w.rt>=dg.till)dg=null;
  if(dg){mx=dg.x;my=dg.y}else{const wait=q&&q.used&&(E.st==='wind'||E.st==='k'||E.st==='miss'&&E.t<130);if(wait);else if(d>1.25){mx=-dx;my=-dy}else if(counter&&cur&&!cur.hits.length&&(counter===1||w.t-cur.tm>=counter))pr=1}
  w.in.mx=mx;w.in.my=my;if(pr&&!mx&&!my)C3.press(w);C3.advance(w,1000/120)}
 return out}
for(const kind of ['','th']){console.log('== '+(kind?'Двуручный':'Обычный'));
 for(const counter of [0,1,900,1300]){const all=[...run(kind,counter,1),...run(kind,counter,-1)],by={};
  for(const r of all){if(counter&&!r.hits.length)continue;(by[r.k]=by[r.k]||[]).push(r)}
  for(const k in by){const a=by[k],f=fn=>{const v=a.map(fn).sort((x,y)=>x-y);return (v[0]/1000).toFixed(2)+'…'+(v[v.length-1]/1000).toFixed(2)+' (ср. '+(v.reduce((s,x)=>s+x,0)/v.length/1000).toFixed(2)+')'};
   console.log('  '+(counter===0?'герой не отвечает      ':counter===1?'ответ сразу            ':'ответ через '+(counter/1000).toFixed(1)+' с     '),'| промах:',NM[k].padEnd(12),'| случаев',String(a.length).padStart(3),'| до начала новой атаки',f(r=>r.ta-r.tm-SAFE),'| до её удара',f(r=>r.tk-r.tm-SAFE),counter?'| ответ попал через '+f(r=>r.hits[0][0]-SAFE)+' в «'+[...new Set(a.map(r=>r.hits[0][1]))].join(',')+'»':'')}}}
