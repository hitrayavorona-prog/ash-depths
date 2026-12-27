// герой стоит на месте и бьёт без остановки (размен ударами): причины промахов героя и расстояние сразу после полученного удара
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:260,height:520}})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 const kv=['ih=0','ie=1','mr=0','bk=0'].concat(process.argv.slice(2));
 await p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('no '+q);e.click()}},kv);
 const r=await p.evaluate(()=>{fpDuStart();const S=__ash.S(),g=__ash.g3;S.hx=10.5;S.hy=12.2;S.px=10;S.py=12;g.snap=1;g.log=[];g.elog=[];const after=[];let ne=0;
   for(let i=0;i<750;i++){try{fpSwing(performance.now())}catch(e){}S.hero.hp=220;g.step(33);if(g.elog.length>ne){ne=g.elog.length;const E=g.eRef;after.push(+Math.hypot(S.hx-E.x,S.hy-E.y).toFixed(2))}}
   const L=g.log.filter(q=>q.why!=='early'&&q.why!=='busy'),c={};for(const q of L)c[q.why||'HIT']=(c[q.why||'HIT']||0)+1;
   return{hero:c,far:g.log.filter(q=>q.why==='far').map(q=>q.d),enemyHits:g.elog.filter(e=>e.hit).length,distAfterEnemyHit:after}});
 console.log(kv.slice(4).join(' ')||'standard',JSON.stringify(r));console.log(errs.join(' | ')||'no errors');await b.close()})();
