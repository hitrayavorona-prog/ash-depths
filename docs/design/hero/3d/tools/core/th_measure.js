// замер заказанных движений Двуручного как есть (добавка #thv): расстояние между кистями (двуручный хват), путь таза, скорость правой кисти — где удар.
// node th_measure.js — по строке на движение
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();
 await p.goto('http://localhost:8377/3d-core.html#test&long&thv');await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const r=await p.evaluate(()=>{const g=__c3.g3,C=g.es[0],V=THREE=>0,nm=n=>C.root.getObjectByName('mixamorig'+n),rh=nm('RightHand'),lh=nm('LeftHand'),hp=nm('Hips'),hd=nm('Head'),out={};const P=o=>{const e=o.matrixWorld.elements;return[e[12],e[13],e[14]]},D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  C.root.position.set(0,0,0);C.root.rotation.y=0;
  for(const cl of ['th_stance','th_walk','th_slash','th_lunge','th_smash','stance','walk']){const A=C.A[cl];if(!A){out[cl]='нет';continue}const d=A.d,S=[];let prev=null;
   for(let t=0;t<=d+1e-6;t+=1/30){for(const n in C.A)C.A[n].a.setEffectiveWeight(n===cl?1:0);A.a.time=Math.min(t,d-1e-4);C.mx.update(0);C.root.updateMatrixWorld(true);const a=P(rh),l=P(lh),h=P(hp),e=P(hd);S.push({t,hd:D(a,l),hx:h[0],hz:h[2],hy:h[1],ry:a[1],hdy:e[1],v:prev?D(a,prev)*30:0});prev=a}
   const hs=S.map(s=>s.hd),vm=S.reduce((m,s)=>s.v>m.v?s:m,S[0]);out[cl]={dur:+d.toFixed(2),hands_min:+Math.min(...hs).toFixed(2),hands_avg:+(hs.reduce((a,b)=>a+b,0)/hs.length).toFixed(2),hands_max:+Math.max(...hs).toFixed(2),hips_path:+Math.hypot(S[S.length-1].hx-S[0].hx,S[S.length-1].hz-S[0].hz).toFixed(2),hips_range:+(Math.max(...S.map(s=>Math.hypot(s.hx-S[0].hx,s.hz-S[0].hz)))).toFixed(2),rhand_top:+Math.max(...S.map(s=>s.ry)).toFixed(2),rhand_low:+Math.min(...S.map(s=>s.ry)).toFixed(2),head_low:+Math.min(...S.map(s=>s.hdy)).toFixed(2),vmax:+vm.v.toFixed(1),vmax_t:+vm.t.toFixed(2)}}
  return out});
 for(const k in r)console.log(k.padEnd(10),JSON.stringify(r[k]));await b.close()})();
