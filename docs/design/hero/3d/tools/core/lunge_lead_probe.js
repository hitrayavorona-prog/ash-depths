// Проба идеи вне игры: выпад «наперерез» — в миг закрепления направление берётся не на героя, а туда, где он окажется, если не сменит ход. Код игры не меняется: поправка делается снаружи.
const {C3,rig}=require('./run_core.js');
function run(o){const w=C3.create({rig,enemies:o.two?[{x:9.3,y:8.5},{x:11.7,y:8.5}]:undefined});let sd=o.sd||1,pun=0,lu=0,luHit=0,rv=0;const lk=new Map(),hv=[];
 for(let i=0;i<120*60&&!w.over;i++){const H=w.hero,L=w.en.filter(e=>e.st!=='dead'),E=L.reduce((a,b)=>Math.hypot(a.x-H.x,a.y-H.y)<Math.hypot(b.x-H.x,b.y-H.y)?a:b),O=L.find(e=>e.st==='miss'&&e.t<900)||null;
  if(O&&!pun&&L.every(e=>e===O||!['otv','wind','ent'].includes(e.st)||Math.hypot(e.x-H.x,e.y-H.y)>2.6))pun=O.id;const T=L.find(e=>e.id===pun);if(pun&&(!T||!(T.st==='miss'||T.st==='guard'&&T.t<T.pause-250)))pun=0;
  if(rv>0)rv--;
  if(pun&&T){const dx=T.x-H.x,dy=T.y-H.y,d=Math.hypot(dx,dy);if(d>1.45){w.in.mx=dx/d;w.in.my=dy/d}else{w.in.mx=0;w.in.my=0;C3.press(w)}}
  else{const dx=H.x-E.x,dy=H.y-E.y,d=Math.hypot(dx,dy)||1;const k=d<o.R-.1?.6:d>o.R+.1?-.5:0,x=-dy/d*sd+dx/d*k,y=dx/d*sd+dy/d*k,l=Math.hypot(x,y);w.in.mx=x/l;w.in.my=y/l}
  const px=H.x,py=H.y;C3.advance(w,1000/60);hv.push([(H.x-px)*60,(H.y-py)*60]);if(hv.length>18)hv.shift();
  for(const e of w.en){const was=lk.get(e.id)||0,now=e.k==='t'&&e.st==='wind'&&e.lk?1:0;
   if(now&&!was){lu++;e._h=e.c.hit;
    if(o.lead){let vx=0,vy=0;for(const v of hv){vx+=v[0];vy+=v[1]}vx/=hv.length;vy/=hv.length;const tx=H.x+vx*o.lead,ty=H.y+vy*o.lead,a0=e.la;let a=Math.atan2(ty-e.y,tx-e.x),da=Math.atan2(Math.sin(a-a0),Math.cos(a-a0));const cap=o.cap*Math.PI/180;da=Math.max(-cap,Math.min(cap,da));e.la=a0+da;e.a=e.la}
    if(o.react&&!pun)rv=-1,setTimeout(()=>{},0),e._rt=w.rt+o.react}
   if(e._rt&&w.rt>=e._rt){e._rt=0;sd=-sd}
   if(was&&!now&&e.st!=='wind'&&e._h!=null){if(e.c.hit>e._h)luHit++;e._h=null}
   lk.set(e.id,now)}}
 return{over:w.over||'—',t:Math.round(w.rt/1000),hp:Math.max(0,w.hero.hp),lu,luHit}}
const show=(nm,o)=>{const a=[];for(const R of [1.8,2.1,2.4])for(const sd of [1,-1]){const r=run(Object.assign({R,sd},o));a.push(r)}
 const win=a.filter(r=>r.over==='won').length,hp=Math.round(a.reduce((s,r)=>s+r.hp,0)/a.length),lu=a.reduce((s,r)=>s+r.lu,0),lh=a.reduce((s,r)=>s+r.luHit,0),t=Math.round(a.reduce((s,r)=>s+r.t,0)/a.length);
 console.log(nm.padEnd(58),'| побед',win+' из 6','| здоровье в конце',String(hp).padStart(3),'из 220','| выпадов',String(lu).padStart(2),'попало',String(lh).padStart(2),'| бой',t,'с')};
for(const two of [0,1]){console.log(two?'--- двое':'--- один');
 show('сейчас: кружит без остановки, бьёт после промаха',{two});
 for(const [lead,cap] of [[.45,35],[.6,45],[.6,60]]){show('наперерез (упреждение '+lead+' с, не круче '+cap+'°): кружит как раньше',{two,lead,cap});show('  то же, но игрок меняет сторону через 0,25 с после замирания',{two,lead,cap,react:250})}}
