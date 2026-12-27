// поиск двух поз правой руки Истлевшего для выпада: «меч отведён к бедру, остриём на цель» и «рука выброшена вперёд». Двигаются плечо, предплечье, кисть
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:260,height:520}})).newPage();p.on('pageerror',e=>console.log('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});
 const T=JSON.parse(process.argv[2]||'null');
 console.log(await p.evaluate(T=>{const g=__ash.g3,C=g.e;fpDuStart();for(let i=0;i<10;i++)g.step(33);const R=C.root;
  for(const n in C.A){C.A[n].a.setEffectiveWeight(n==='stance'?1:0)}C.A.stance.a.time=0;C.mx.update(0);C.fz=null;C.pz=null;R.position.set(0,0,0);C.ang=0;R.rotation.y=Math.PI/2;R.updateMatrixWorld(true);
  const B=n=>R.getObjectByName('mixamorig'+n),bs=[B('RightArm'),B('RightForeArm'),B('RightHand')],V=R.position.constructor,Q=R.quaternion.constructor,q0=bs.map(b=>b.quaternion.clone());
  const info=()=>{R.updateMatrixWorld(true);const a=C.sw.base.clone().applyMatrix4(C.sw.n.matrixWorld),t=C.sw.tip.clone().applyMatrix4(C.sw.n.matrixWorld);return{a,t,d:t.clone().sub(a).normalize(),len:a.distanceTo(t)}};
  const set=P=>{for(let i=0;i<3;i++){const a=new V(P[i*3],P[i*3+1],P[i*3+2]),l=a.length();bs[i].quaternion.copy(q0[i]).premultiply(new Q().setFromAxisAngle(l?a.clone().divideScalar(l):new V(1,0,0),l))}};
  const r=v=>[v.x,v.y,v.z].map(x=>+x.toFixed(2)),i0=info(),sh=bs[0].getWorldPosition(new V());
  const out={rest:{base:r(i0.a),tip:r(i0.t),len:+i0.len.toFixed(2),shoulder:r(sh)}};if(!T)return JSON.stringify(out);
  for(const k in T){const tb=new V(...T[k].b),td=new V(...T[k].d).normalize();const cost=P=>{set(P);const q=info();let s=0;for(let i=0;i<9;i++)s+=P[i]*P[i]*(i<6?.02:.12);return 6*q.a.distanceToSquared(tb)+2.5*(1-q.d.dot(td))+s};
   let best=T[k].p0||[0,0,0,0,0,0,0,0,0],bc=cost(best),s=.7,rnd=7;const rand=()=>{rnd=(rnd*16807)%2147483647;return rnd/2147483647-.5};
   for(let it=0;it<7000;it++){const P=best.map(v=>v+rand()*2*s);const c=cost(P);if(c<bc){bc=c;best=P}if(it%1000===999)s*=.55}
   set(best);const q=info();out[k]={cost:+bc.toFixed(3),base:r(q.a),tip:r(q.t),dir:r(q.d),Q:bs.map(b=>b.quaternion.toArray().map(v=>+v.toFixed(4)))}}
  return JSON.stringify(out)},T));
 await b.close()})();
