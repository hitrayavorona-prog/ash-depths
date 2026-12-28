// Двуручный: клинок на экране против клинка в расчёте попаданий (таблицы rig.kd.th) — по каждому из трёх ударов, пока клинок «живой» (кадры 11…16,5).
// node th_check.js — наибольшее расхождение острия и начала клинка, см
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const p=await(await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:1})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&long&v=2');await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const r=await p.evaluate(()=>{const c=__c3,g=c.g3,C3=c.C3,R=g.R,rr=R.render;R.render=()=>{};const out={fk_mm:+(g.fkErr*1000).toFixed(2)},K=g.rig.kd&&g.rig.kd.th;if(!K)return{err:'нет таблиц Двуручного'};
  for(const kind of['v','s','t']){c.fight(1);const W=c.W,E=W.en[0];W.cfg.immortalHero=true;E.cf=Object.assign({},E.cf,{vert:kind==='v'?1:0});let mt=0,mb=0,n=0,at=0,s0='';
   for(let i=0;i<2400&&at<4;i++){if(kind==='t'&&(E.st==='walk'||E.st==='guard'||E.st==='go'))E.fl=1;c.step(1000/60);if(E.st==='wind'&&s0!=='wind'&&(E.k||'s')===kind)at++;s0=E.st;
    const f=C3.frameE(W,E);if((E.k||'s')===kind&&f>=11&&f<=16.5){const C=g.es[0];C.root.updateMatrixWorld(true);const L=K[kind==='t'?'lunge':kind==='v'?'vert':'slash'],k=(f-L.x0)/L.step,i0=Math.min(L.rows.length-2,Math.floor(k)),u=k-i0,A=L.rows[i0],B=L.rows[i0+1],v=j=>A[j]+(B[j]-A[j])*u,cs=Math.cos(E.la),sn=Math.sin(E.la),w3=j=>[E.x+v(j)*cs-v(j+2)*sn,v(j+1),E.y+v(j)*sn+v(j+2)*cs];
     const q=C.sw.tip.clone().applyMatrix4(C.sw.n.matrixWorld),t=w3(3),q2=C.sw.base.clone().applyMatrix4(C.sw.n.matrixWorld),t2=w3(0);mt=Math.max(mt,Math.hypot(q.x-t[0],q.y-t[1],q.z-t[2]));mb=Math.max(mb,Math.hypot(q2.x-t2[0],q2.y-t2[1],q2.z-t2[2]));n++}}
   out[kind]={атак:at,кадров:n,острие_см:+(mt*100).toFixed(2),начало_см:+(mb*100).toFixed(2)}}
  R.render=rr;return out});
 console.log(JSON.stringify(r),errs.join('|')||'без ошибок');await b.close()})();
