// проба двух видов: длинный меч «двуручного» на экране против расчёта (остриё и начало клинка), широкий удар и выпад; снимок смешанной пары
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 let p=await(await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:1})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&long'+(process.env.H==null?'&p=2':process.env.H));await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const r=await p.evaluate(()=>{const c=__c3,g=c.g3,C3=c.C3;let ns=0,nl=0,ms=0,ml=0,mb=0;const dbg=[];
  const pt=(L,x,ox,oy,ang,K,tipq)=>{const k=(Math.min(L.x1,Math.max(L.x0,x))-L.x0)/L.step,i0=Math.min(L.rows.length-2,Math.floor(k)),u=k-i0,A=L.rows[i0],B=L.rows[i0+1],v=j=>A[j]+(B[j]-A[j])*u,q=[0,1,2].map(j=>{const bb=v(j),t=v(j+3),gg=bb-(t-bb)*3/7;return gg+((tipq?t:bb)-gg)*K}),cs=Math.cos(ang),sn=Math.sin(ang);return[ox+q[0]*cs-q[2]*sn,q[1],oy+q[0]*sn+q[2]*cs]};
  for(let i=0;i<1500;i++){const W=c.W,H=W.hero,E=W.en[0];const dx=H.x-E.x,dy=H.y-E.y,d=Math.hypot(dx,dy)||1,ph=Math.floor(i/300)%2;{const k=d<2.1?.6:d>2.3?-.5:0,x=-dy/d+dx/d*k,y=dx/d+dy/d*k,l=Math.hypot(x,y);W.in.mx=ph?x/l:0;W.in.my=ph?y/l:0}c.step(1000/60);
   const f=C3.frameE(W,E);if(f>=11&&f<=16.5){const C=g.es[0];C.root.updateMatrixWorld(true);const K=E.cf.bl,L=g.rig[E.k==='t'?'lunge':'slash'];
    const q=C.sw.tip.clone().applyMatrix4(C.sw.n.matrixWorld),t=pt(L,f,E.x,E.y,E.la,K,1),dd=Math.hypot(q.x-t[0],q.y-t[1],q.z-t[2]);const q2=C.sw.base.clone().applyMatrix4(C.sw.n.matrixWorld),t2=pt(L,f,E.x,E.y,E.la,K,0),d2=Math.hypot(q2.x-t2[0],q2.y-t2[1],q2.z-t2[2]);if(d2>mb)mb=d2;
    if(E.k==='t'){nl++;if(dd>ml)ml=dd;if(dd>.03&&dbg.length<6)dbg.push([E.st,Math.round(E.t),+f.toFixed(2),'a-la',((E.a-E.la)*57.3).toFixed(1),'da-la',((E.da-E.la)*57.3).toFixed(1),'ang-la',((C.ang-E.la)*57.3).toFixed(1),+(dd*100).toFixed(1)])}else{ns++;if(dd>ms)ms=dd}}}
  const C=g.es[0];C.root.updateMatrixWorld(true);const len=C.sw.tip.clone().applyMatrix4(C.sw.n.matrixWorld).distanceTo(C.sw.base.clone().applyMatrix4(C.sw.n.matrixWorld))/.7;
  return{kind:c.W.en[0].kind,bl:c.W.en[0].cf.bl,swordLen_m:+len.toFixed(3),slashFrames:ns,slash_max_cm:+(ms*100).toFixed(2),lungeFrames:nl,lunge_max_cm:+(ml*100).toFixed(2),base_max_cm:+(mb*100).toFixed(2),dbg}});
 console.log(JSON.stringify(r));
 console.log(errs.join('|')||'без ошибок');await b.close()})();
