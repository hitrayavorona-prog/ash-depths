// правило преград для удара Истлевшего: он уже замахнулся, герой стоит рядом с колонной или за ней. Сравнение «как было» (видимость центр—центр) и «клинок».
const C3=require('../../../../../../src/js3dc/core.js'),rig=JSON.parse(require('fs').readFileSync(__dirname+'/rig.json','utf8'));const w0={rects:C3.ROOM};
function trial(block,ex,ey,hx,hy){const w=C3.create({rig,cfg:{block},enemies:[{x:ex,y:ey,a:Math.atan2(hy-ey,hx-ex)}]}),H=w.hero,E=w.en[0];H.x=H.lx=H.plx=hx;H.y=H.ly=H.ply=hy;H.ang=H.face=Math.atan2(ey-hy,ex-hx);
  E.st='wind';E.t=0;E.lk=0;E.k='';E.hitd=0;E.bm=9;E.sf=-1;E.le=null;for(let i=0;i<110&&!w.ev.some(e=>e.k==='hhit'||e.k==='emiss');i++)C3.advance(w,1000/60);
  const h=w.ev.find(e=>e.k==='hhit'),m=w.ev.find(e=>e.k==='emiss');return h?'попал':'мимо'+(m?'('+m.why+')':'')}
let tot=0,same=0;const D={};
for(let ex=7.4;ex<=9.61;ex+=.2)for(let ey=10.4;ey<=12.61;ey+=.2){if(!C3.free(w0,ex,ey,.3))continue;for(let k=0;k<16;k++)for(const d of[1.0,1.2,1.4]){const a=k*Math.PI/8,hx=ex+Math.cos(a)*d,hy=ey+Math.sin(a)*d;if(!C3.free(w0,hx,hy,.3))continue;
  const p=trial('p21',ex,ey,hx,hy),b=trial('blade',ex,ey,hx,hy);tot++;if(p.slice(0,4)===b.slice(0,4))same++;else{const key='было '+p+' → стало '+b+'; центры '+(C3.los(w0,ex,ey,hx,hy)?'видят друг друга':'закрыты');(D[key]=D[key]||[]).push([ex.toFixed(1),ey.toFixed(1),hx.toFixed(2),hy.toFixed(2)].join(','))}}}
console.log('положений',tot,'исход тот же',same);for(const k in D)console.log(D[k].length,k,'| пример:',D[k].slice(0,2).join(' ; '));
