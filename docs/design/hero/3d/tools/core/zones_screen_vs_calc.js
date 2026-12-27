// (в медленной среде запускать по одному бою: node zones_screen_vs_calc.js spam)
// тело на экране против зон в расчёте: концы объёмов (капсул) по костям показанной модели и по таблицам ядра — в боях «жму удар», «отхожу от замаха», «кружу»
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:200,height:300},deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d-core.html#test');await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 for(const mode of(process.argv[2]?[process.argv[2]]:['spam','kite','circle'])){const r=await p.evaluate(mode=>{const c=__c3,g=c.g3,C3=c.C3;c.fight();const D={h:[],e:[],hL:[],eL:[]},top=[];
   const cmp=(C,kd,F,isH)=>{const live=g3CapsX(C,kd),Z=C3.zones(c.W,F,isH);let m=0,mi=0;for(let k=0;k<Z.length;k++){const z=Z[k],i=k*6,d=Math.max(Math.hypot(live[i]-z.ax,live[i+1]-z.ay,live[i+2]-z.az),Math.hypot(live[i+3]-z.bx,live[i+4]-z.by,live[i+5]-z.bz));if(d>m){m=d;mi=k}}return[m,mi]};
   window.g3CapsX=window.g3CapsX||((C,kd)=>{const o=[],A=new THREE.Vector3(),B=new THREE.Vector3();C.root.updateMatrixWorld(true);for(const z of C.bz){z.p.getWorldPosition(A);z.q.getWorldPosition(B);const dx=B.x-A.x,dy=B.y-A.y,dz=B.z-A.z;o.push(A.x+dx*z.ta,A.y+dy*z.ta,A.z+dz*z.ta,A.x+dx*z.tb,A.y+dy*z.tb,A.z+dz*z.tb)}return o});
   for(let i=0;i<900;i++){const W=c.W,H=W.hero,E=W.en[0];if(W.over)break;const dx=H.x-E.x,dy=H.y-E.y,d=Math.hypot(dx,dy)||1;W.in.mx=W.in.my=0;
     if(mode==='spam')c.press();else if(mode==='kite'){const k=d<1.9?1:0;W.in.mx=dx/d*k;W.in.my=dy/d*k}else{const k=d<1.6?.5:d>2?-.5:0,x=-dy/d+dx/d*k,y=dx/d+dy/d*k,l=Math.hypot(x,y);W.in.mx=x/l;W.in.my=y/l;if(i%40===0){W.in.mx=W.in.my=0;c.press()}}
     c.step(1000/60);if(E.st==='dead')break;const a=cmp(g.h,'h',H,true),e=cmp(g.es[0],'e',E,false);D.h.push(a[0]);D.e.push(e[0]);if(C3.frameE(W,E)>=11&&C3.frameE(W,E)<=16.5&&!E.hitd)D.hL.push(a[0]);if(H.sw&&H.sw.e>=100&&H.sw.e<=217&&!H.sw.hit.length)D.eL.push(e[0]); /* hL/eL — только кадры, когда чужой клинок «живой» и ещё не попал: там расхождение влияет на исход */
     if(a[0]>.08)top.push(['герой',H.st,+(a[0]*100).toFixed(0),a[1],g.h.fz?'вздрог':'']);if(e[0]>.08)top.push(['враг',E.st+(E.k==='t'?'/выпад':''),Math.round(E.t),+(e[0]*100).toFixed(0),e[1],g.es[0].fz?'вздрог':''])}
   const st=a=>{if(!a.length)return{n:0};a=a.slice().sort((x,y)=>x-y);const q=f=>+(a[Math.min(a.length-1,Math.floor(a.length*f))]*100).toFixed(1);return{n:a.length,p50:q(.5),p90:q(.9),p99:q(.99),max:q(1)}};
   const agg={};for(const t of top){const k=t.slice(0,2).join(' ')+(t[t.length-1]?' +вздрог':'');agg[k]=(agg[k]||0)+1}
   return JSON.stringify({mode,hero_cm:st(D.h),enemy_cm:st(D.e),hero_when_enemy_blade_live:st(D.hL),enemy_when_hero_blade_live:st(D.eL),over8cm:agg})},mode);console.log(r)}
 console.log(errs.join('|')||'no errors');await b.close()})();
