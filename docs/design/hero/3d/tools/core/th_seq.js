// Двуручный: вся цепочка числом — заметил → достал меч → стойка → идёт следом → удары → возврат в стойку.
// node th_seq.js <добавка, напр. v=2&gs=m> [секунд=30]
//   по состояниям ядра: на сколько остриё сдвигается за кадр (см) и поворачивается клинок (град) — скачок оружия виден как выброс;
//   вне ударов — как близко клинок подходит к телу (см, к какой кости). Внизу — худший кадр на каждой смене состояний.
//   Герой бессмертен, не бьёт (иначе в замер попадает рывок от его попаданий). Комната большая, прогон ручной.
const {chromium}=require('playwright');(async()=>{const[hash,sec='30']=process.argv.slice(2);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8377/3d-core.html#test&big&'+hash);await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
const r=await p.evaluate((sec)=>{const c=__c3,g=c.g3,W=c.W,H=W.hero,E=W.en[0],V=THREE.Vector3;g.R.render=()=>{};const BN=['Head','Neck','Spine2','Spine1','Spine','Hips','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftShoulder'];
 H.x=H.lx=H.plx=E.x+Math.cos(E.da)*3.6;H.y=H.ly=H.ply=E.y+Math.sin(E.da)*3.6;
 const S={},J=[];let pt=null,pd=null,ps='',n=0,walkT=0;const st=k=>S[k]||(S[k]={n:0,mx:0,ang:0,near:9,nb:''});
 for(let f=0;f<sec*60;f++){H.hp=H.hpMax||220;const t=f/60;
  /* 0–5 с стоит (заметил, достал, подошёл), 5–9 с герой отходит — идёт следом, дальше стоит и принимает удары */
  if(t>5&&t<9){const a=Math.atan2(H.y-E.y,H.x-E.x);W.in.mx=Math.cos(a)*.6;W.in.my=Math.sin(a)*.6}else{W.in.mx=0;W.in.my=0}
  c.step(1000/60);c.step(0);const C=g.es.find(x=>x.ref===E);if(!C||!C.sw)continue;C.root.updateMatrixWorld(true);
  const ba=C.sw.base.clone().applyMatrix4(C.sw.n.matrixWorld),tp=C.sw.tip.clone().applyMatrix4(C.sw.n.matrixWorld),o=new V(E.x,0,E.y),tl=tp.clone().sub(o),d=tp.clone().sub(ba).normalize();
  const key=E.st+(E.armed===0?'·без меча':''),q=st(key);q.n++;
  if(pt){const dx=tl.distanceTo(pt),da=Math.acos(Math.max(-1,Math.min(1,d.dot(pd))))*57.3;if(dx>q.mx)q.mx=dx;if(da>q.ang)q.ang=da;if(key!==ps){J.push(ps+'→'+key+' '+(dx*100).toFixed(0)+'см/'+da.toFixed(0)+'°')}}
  pt=tl;pd=d;ps=key;
  if(!['wind','k','hit','miss'].includes(E.st))for(const nm of BN){const B=C.root.getObjectByName('mixamorig'+nm);if(!B)continue;const P=new V().setFromMatrixPosition(B.matrixWorld);let m=9;for(let u=.12;u<=1;u+=.08){const x=ba.clone().lerp(tp,u).distanceTo(P);if(x<m)m=x}if(m<q.near){q.near=m;q.nb=nm}}}
 const o=[];for(const k in S){const q=S[k];o.push(k.padEnd(16)+' кадров '+String(q.n).padStart(4)+' | остриё за кадр до '+(q.mx*100).toFixed(0).padStart(3)+' см, поворот до '+q.ang.toFixed(0).padStart(2)+'° | клинок к телу не ближе '+(q.near>8?'—':(q.near*100).toFixed(0)+' см ('+q.nb+')'))}
 const m={};for(const j of J){const k=j.replace(/ .*/,''),v=+/(\d+)см/.exec(j)[1];if(!m[k]||v>m[k][0])m[k]=[v,j]}
 return o.join('\n')+'\nСмены состояний (худший случай): '+Object.values(m).map(x=>x[1]).join(' | ')},+sec);
console.log(r);console.log(errs.join('|')||'без ошибок');await b.close()})();
