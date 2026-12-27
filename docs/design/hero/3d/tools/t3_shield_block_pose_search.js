// поиск позы блока: рука со щитом перед корпусом, щит лицом вперёд. Щит закреплён на предплечье — двигаются только плечо и локоть
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:260,height:520}})).newPage();p.on('pageerror',e=>console.log('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});
 console.log(await p.evaluate(()=>{const g=__ash.g3,C=g.h,T=g.T||null;fpDuStart();for(let i=0;i<20;i++)g.step(33);const R=C.root;R.updateMatrixWorld(true);
  const B=n=>R.getObjectByName('mixamorig'+n),ua=B('LeftArm'),fa=B('LeftForeArm'),sh=R.getObjectByName('Mesh_0002');const V=ua.position.constructor,Q=ua.quaternion.constructor;
  const inv=()=>R.matrixWorld.clone().invert();sh.geometry.computeBoundingBox();const bb=sh.geometry.boundingBox,cL=bb.max.clone().add(bb.min).multiplyScalar(.5);
  const q0u=ua.quaternion.clone(),q0f=fa.quaternion.clone();
  const info=()=>{R.updateMatrixWorld(true);const I=inv(),c=cL.clone().applyMatrix4(sh.matrixWorld).applyMatrix4(I),n=new V(0,0,1).transformDirection(sh.matrixWorld).transformDirection(I),up=new V(0,1,0).transformDirection(sh.matrixWorld).transformDirection(I),e=fa.getWorldPosition(new V()).applyMatrix4(I);return{c,n,up,e}};
  const i0=info(),fp=fa.getWorldPosition(new V()).applyMatrix4(inv());const sgn=i0.n.dot(i0.c.clone().sub(fp))>0?1:-1;
  // параметры: поворот плеча (ось-угол в осях родителя, 3 числа), поворот предплечья (3 числа)
  const set=P=>{const a=new V(P[0],P[1],P[2]),la=a.length();ua.quaternion.copy(q0u).premultiply(new Q().setFromAxisAngle(la?a.clone().divideScalar(la):new V(1,0,0),la));const f=new V(P[3],P[4],P[5]),lf=f.length();fa.quaternion.copy(q0f).premultiply(new Q().setFromAxisAngle(lf?f.clone().divideScalar(lf):new V(1,0,0),lf))};
  const tc=new V(.10,1.22,.40);const cost=P=>{set(P);const k=info(),n=k.n.clone().multiplyScalar(sgn);return 3*(1-n.z)+4*k.c.distanceToSquared(tc)*4+1.2*(1-Math.abs(k.up.y))+.12*(P[0]*P[0]+P[1]*P[1]+P[2]*P[2])+.2*(P[3]*P[3]+P[4]*P[4]+P[5]*P[5])+(k.e.z<.02?4*(.02-k.e.z):0)};
  let best=[0,0,0,0,0,0],bc=cost(best),s=.5;let rnd=1;const rand=()=>{rnd=(rnd*16807)%2147483647;return rnd/2147483647-.5};
  for(let it=0;it<6000;it++){const P=best.map(v=>v+rand()*2*s);const c=cost(P);if(c<bc){bc=c;best=P}if(it%1000===999)s*=.55}
  set(best);const k=info();const r=v=>[v.x,v.y,v.z].map(x=>+x.toFixed(2));
  const out={sgn,start:{c:r(i0.c),n:r(i0.n.clone().multiplyScalar(sgn)),up:r(i0.up)},cost:+bc.toFixed(3),P:best.map(v=>+v.toFixed(3)),c:r(k.c),n:r(k.n.clone().multiplyScalar(sgn)),up:r(k.up),elbow:r(k.e),qu:ua.quaternion.toArray().map(v=>+v.toFixed(4)),qf:fa.quaternion.toArray().map(v=>+v.toFixed(4)),q0u:q0u.toArray().map(v=>+v.toFixed(4)),q0f:q0f.toArray().map(v=>+v.toFixed(4))};
  return JSON.stringify(out)}));
 await b.close()})();
