// таблицы клинков со страницы ядра → файл для проверок без браузера
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1})).newPage();await p.goto('http://localhost:8377/3d-core.html#test');await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const r=await p.evaluate(()=>{const R=__c3.g3.rig,f=L=>Object.assign({},L,{rows:L.rows.map(r=>r.map(v=>+v.toFixed(5)))});return JSON.stringify({hero:f(R.hero),slash:f(R.slash),lunge:f(R.lunge)})});fs.writeFileSync(process.argv[2],r);console.log('rig',r.length);await b.close()})();
