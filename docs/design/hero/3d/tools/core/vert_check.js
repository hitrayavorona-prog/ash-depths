// проба вертикального удара: таблица клинка (дальность, ширина полосы), клинок на экране против расчёта, снимки замаха. node vert_check.js [папка для снимков]
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[],O=process.argv[2];
 const p=await(await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:1})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&long&v=1');await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const r=await p.evaluate(()=>{const c=__c3,g=c.g3,C3=c.C3,R=g.R,rr=R.render;R.render=()=>{};const V=g.rig.vert,S=g.rig.slash;const st=L=>{let rm=0,z0=9,z1=-9,lo=9;for(const q of L.rows.slice(0,45)){rm=Math.max(rm,Math.hypot(q[3],q[5]));if(q[4]<1.7&&q[3]>.5){z0=Math.min(z0,q[2],q[5]);z1=Math.max(z1,q[2],q[5])}lo=Math.min(lo,q[4])}return{reach:+rm.toFixed(2),zmin:+z0.toFixed(2),zmax:+z1.toFixed(2),low:+lo.toFixed(2)}};
  const cnt={},seen={};let mt=0,mb=0,n=0;
  for(let i=0;i<2400;i++){const W=c.W,E=W.en[0];W.in.mx=W.in.my=0;c.step(1000/60);if(E.st==='wind'&&seen.s!=='wind')cnt[E.k||'s']=(cnt[E.k||'s']||0)+1;seen.s=E.st;
   const f=C3.frameE(W,E);if(E.k==='v'&&f>=11&&f<=16.5){const C=g.es[0];C.root.updateMatrixWorld(true);const L=g.rig.vert,k=(f-L.x0)/L.step,i0=Math.min(L.rows.length-2,Math.floor(k)),u=k-i0,A=L.rows[i0],B=L.rows[i0+1],v=j=>A[j]+(B[j]-A[j])*u,cs=Math.cos(E.la),sn=Math.sin(E.la),w3=j=>[E.x+v(j)*cs-v(j+2)*sn,v(j+1),E.y+v(j)*sn+v(j+2)*cs];
    const q=C.sw.tip.clone().applyMatrix4(C.sw.n.matrixWorld),t=w3(3),q2=C.sw.base.clone().applyMatrix4(C.sw.n.matrixWorld),t2=w3(0);mt=Math.max(mt,Math.hypot(q.x-t[0],q.y-t[1],q.z-t[2]));mb=Math.max(mb,Math.hypot(q2.x-t2[0],q2.y-t2[1],q2.z-t2[2]));n++}}
  R.render=rr;return{vert:st(V),slash:st(S),tabs:Object.keys(g.rig.eb.t).filter(k=>k[0]==='v').join(' '),cnt,frames:n,tip_cm:+(mt*100).toFixed(2),base_cm:+(mb*100).toFixed(2),hp:c.W.hero.hp,hit:c.W.en[0].c.hit,miss:c.W.en[0].c.miss,fk_mm:+(g.fkErr*1000).toFixed(2),rigMs:g.rigMs}});
 console.log(JSON.stringify(r));
 if(O){const SIDE=process.argv[3]==='side';await p.evaluate(sd=>{const c=__c3,R=c.g3.R,rr=R.render;R.render=()=>{};const E=c.W.en[0],H=c.W.hero;if(sd){H.x=E.x+1.15;H.y=E.y;H.lx=H.plx=H.x;H.ly=H.ply=H.y}for(let i=0;i<240;i++){c.W.in.mx=c.W.in.my=0;c.step(1000/60)}R.render=rr},SIDE);
  const shots=[['wind',150,'a'],['wind',420,'b'],['k',30,'c'],['miss',120,'d'],['hit',120,'d']];let done={};
  for(let i=0;i<1500&&Object.keys(done).length<4;i++){const s=await p.evaluate(()=>{const c=__c3,R=c.g3.R,rr=R.render;R.render=()=>{};c.W.in.mx=c.W.in.my=0;c.step(1000/60);R.render=rr;const E=c.W.en[0];return{k:E.k,st:E.st,t:E.t,hold:E.hold}});
   for(const[st,t,n]of shots)if(!done[n]&&s.k==='v'&&s.st===st&&s.t>=t&&(st!=='wind'||t<200||s.hold>=200)){done[n]=1;await p.evaluate(()=>__c3.step(0));await p.screenshot({path:O+'/v_'+n+'.png',timeout:120000})}}
  console.log('снимки',Object.keys(done).join(''))}
 console.log(errs.join('|')||'без ошибок');await b.close()})();
