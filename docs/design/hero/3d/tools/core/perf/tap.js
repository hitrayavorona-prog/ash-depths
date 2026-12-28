const {chromium}=require('playwright');
(async()=>{for(const h of ['','#padt','#padp']){const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:844}});
 await p.goto('http://localhost:8377/3d-core.html#test'+h.replace('#','&'));await p.waitForFunction(()=>window.__c3&&__c3.W,null,{timeout:90000});
 const c=await p.evaluate(()=>{const r=document.getElementById('pad').getBoundingClientRect();window.__ev=[];for(const t of['pointerdown','pointerup','pointercancel'])document.getElementById('view').addEventListener(t,e=>__ev.push(t+':'+Math.round(e.timeStamp)),true);return[(r.left+r.right)/2,(r.top+r.bottom)/2]});
 const R=[];for(let i=0;i<3;i++){await p.mouse.move(c[0]+3,c[1]+3);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(1300);R.push(await p.evaluate(()=>__c3.W.hero.c.pr))}
 console.log(h||'обычное','нажатий после трёх касаний:',R.join(' '),await p.evaluate(()=>__ev.slice(0,4).join(' ')));await b.close()}})();
