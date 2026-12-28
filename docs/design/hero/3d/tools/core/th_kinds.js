// Двуручный: сколько раз за минуту начата каждая атака и сколько раз она попала — по стоящему герою и по герою, который уходит от удара.
// node th_kinds.js [файл таблиц, по умолчанию rig_v.json]   (герой и противник бессмертны; три режима героя)
const C3=require('../../../../../../src/js3dc/core.js'),rig=require(process.argv[2]||'./rig_v.json');
const NM={'':'широкий',t:'выпад',v:'сверху'};
for(const[mode,ttl]of[['stand','стоит и бьёт'],['still','стоит, не бьёт'],['left','на замах — шаг влево'],['back','на замах — шаг назад']]){
 const cfg=JSON.parse(JSON.stringify(C3.CFG));cfg.en=Object.assign({},cfg.en,C3.PROBE_V.en);cfg.kinds=C3.PROBE_V.kinds;cfg.immortalHero=true;cfg.immortalEnemy=true;
 const w=C3.create({rig,cfg,enemies:[{x:10.5,y:9.5,kind:process.argv[3]==='reg'?'':'th'}]}),H=w.hero,E=w.en[0],N={},Hh={};let st0='',ev0=0,kk='';
 for(let t=0;t<120000;t+=1000/60){const dx=E.x-H.x,dy=E.y-H.y,d=Math.hypot(dx,dy)||1,atk=E.st==='wind'&&E.lk||E.st==='k';w.in.mx=w.in.my=0;
  if(mode==='left'&&atk){w.in.mx=-dy/d;w.in.my=dx/d}else if(mode==='back'&&atk){w.in.mx=-dx/d;w.in.my=-dy/d}else if(mode!=='stand'&&mode!=='still'&&d>1.3&&!atk){w.in.mx=dx/d;w.in.my=dy/d}
  if(mode==='stand')C3.press(w);
  C3.advance(w,1000/60);if(E.st==='wind'&&st0!=='wind'){kk=E.k||'';N[kk]=(N[kk]||0)+1}st0=E.st;
  if(E.c.hit>ev0){Hh[kk]=(Hh[kk]||0)+E.c.hit-ev0;ev0=E.c.hit}}
 console.log(ttl.padEnd(24),Object.keys(NM).map(k=>NM[k]+' '+(Hh[k]||0)+'/'+(N[k]||0)).join(' · '))}
