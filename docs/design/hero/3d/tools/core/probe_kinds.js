// Проба двух видов противников (C3.PROBE): обычный Истлевший с поправленным выпадом и «двуручный» с выпадом наперерез.
// node probe_kinds.js — пять «рук игрока» × составы (один обычный, один двуручный, два обычных, два двуручных, смешанная пара); для сравнения — нынешние правила.
// По 6 боёв на клетку: побед, среднее здоровье героя в конце (из 220), выпадов попало/всего, длительность.
const {C3,rig}=require('./run_core.js'),POL=require('./pol.js');
const POS={1:[[10.5,8.5]],2:[[9.3,8.5],[11.7,8.5]]};
function run(o){const en=o.kinds.map((k,i)=>({x:POS[o.kinds.length][i][0]+(o.dx||0),y:POS[o.kinds.length][i][1],kind:k||undefined}));
 const w=C3.create({rig,cfg:o.probe?C3.PROBE:{},enemies:en});let sd=o.sd||1,pun=0,lu=0,luHit=0,wait=0;const lk=new Map(),m={};
 for(let i=0;i<150*60&&!w.over;i++){const H=w.hero,L=w.en.filter(e=>e.st!=='dead'),dH=e=>Math.hypot(e.x-H.x,e.y-H.y),E=L.reduce((a,b)=>dH(a)<dH(b)?a:b);let mx=0,my=0,pr=0;
  const danger=e=>['otv','wind','ent'].includes(e.st)&&dH(e)<2.8;
  if(o.bot==='spam'){if(dH(E)>1.5){mx=(E.x-H.x)/dH(E);my=(E.y-H.y)/dH(E)}else pr=1}
  else if(o.bot==='hitrun'){const a=POL.hitrun({hx:H.x,hy:H.y,ex:E.x,ey:E.y,t:w.rt},i,m);mx=a.mx;my=a.my;pr=a.press}
  else if(o.bot==='behind'){const dx=H.x-E.x,dy=H.y-E.y,d=Math.hypot(dx,dy)||1,off=Math.abs(C3.wrap(Math.atan2(dy,dx)-E.a))*180/Math.PI,open=E.st==='miss'||E.st==='hit'||E.st==='guard'&&E.t<E.pause-200;
   if(wait>0){wait--;pr=1}else if(d<1.5&&(off>95||open)&&!(w.t<H.cd-380)&&L.every(e=>e===E||!danger(e))){wait=12;pr=1}
   else{const k=d<1.0?.6:d>1.15?-.6:0,x=-dy/d*sd+dx/d*k,y=dx/d*sd+dy/d*k,l=Math.hypot(x,y);mx=x/l;my=y/l}}
  else{ /* bait | react: кружит на R, после промаха подходит и бьёт */
   const O=L.find(e=>e.st==='miss'&&e.t<900)||null;if(O&&!pun&&L.every(e=>e===O||!danger(e)))pun=O.id;const T=L.find(e=>e.id===pun);if(pun&&(!T||!(T.st==='miss'||T.st==='guard'&&T.t<T.pause-250)))pun=0;
   if(pun&&T){const dx=T.x-H.x,dy=T.y-H.y,d=Math.hypot(dx,dy);if(d>1.45){mx=dx/d;my=dy/d}else pr=1}
   else{const dx=H.x-E.x,dy=H.y-E.y,d=Math.hypot(dx,dy)||1,k=d<o.R-.1?.6:d>o.R+.1?-.5:0,x=-dy/d*sd+dx/d*k,y=dx/d*sd+dy/d*k,l=Math.hypot(x,y);mx=x/l;my=y/l}}
  w.in.mx=mx;w.in.my=my;if(pr&&!mx&&!my)C3.press(w);C3.advance(w,1000/60);
  for(const e of w.en){const was=lk.get(e.id)||0,now=e.k==='t'&&e.st==='wind'&&e.lk?1:0;
   if(now&&!was){lu++;e._h=e.c.hit;if(o.bot==='react'&&e.kind==='th')e._rt=w.rt+250}
   if(e._rt&&w.rt>=e._rt){e._rt=0;if(!pun)sd=-sd}
   if(was&&!now&&e._h!=null){e._w=w.rt+400}if(e._w&&w.rt>=e._w){if(e.c.hit>e._h)luHit++;e._h=null;e._w=0}
   lk.set(e.id,now)}}
 return{over:w.over||'—',t:w.rt/1000,hp:Math.max(0,w.hero.hp),lu,luHit}}
const BOTS={spam:'стоит и бьёт',hitrun:'ударил — отошёл',bait:'кружит не думая, бьёт после промаха',react:'то же, но от двуручного меняет сторону через 0,25 с после замирания',behind:'вплотную, заходит за спину'};
const SETS=[['сейчас: один',[''],0],['проба: обычный',[''],1],['проба: двуручный',['th'],1],['сейчас: два',['',''],0],['проба: два обычных',['',''],1],['проба: два двуручных',['th','th'],1],['проба: обычный + двуручный',['','th'],1]];
const only=process.argv[2];if(process.env.ONE){const[k,b]=process.env.ONE.split(':');for(const R of [1.8,2.1,2.4,2.7])for(const sd of [1,-1]){const r=run({bot:b,kinds:k.split(',').map(x=>x==='o'?'':x),probe:1,R,sd,dx:0});console.log(b,'R',R,sd,r.over,r.t.toFixed(0)+'с','hp',r.hp,'выпады',r.luHit+'/'+r.lu)}process.exit()}
for(const[nm,kinds,probe]of SETS){console.log('== '+nm);for(const bot in BOTS){if(only&&bot!==only)continue;const a=[];for(const R of [1.8,2.1,2.4])for(const sd of [1,-1])a.push(run({bot,kinds,probe,R,sd,dx:(R-2.1)*.5*sd}));
 const win=a.filter(r=>r.over==='won').length,hp=Math.round(a.reduce((s,r)=>s+r.hp,0)/6),lu=a.reduce((s,r)=>s+r.lu,0),lh=a.reduce((s,r)=>s+r.luHit,0),t=Math.round(a.reduce((s,r)=>s+r.t,0)/6),un=a.filter(r=>r.over==='—').length;
 console.log('  '+BOTS[bot].padEnd(56),'| побед',win,'из 6'+(un?' (не кончились '+un+')':''),'| здоровье',String(hp).padStart(3),'| выпадов попало',String(lh).padStart(2),'из',String(lu).padStart(2),'| бой',String(t).padStart(3),'с')}}
