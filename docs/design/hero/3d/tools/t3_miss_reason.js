// промах по дальности: что видно на экране (причина + дуга на полу) и что в журнале
const {chromium}=require('playwright');const KV=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:430,height:860},deviceScaleFactor:1,hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/vibrate/.test(m.text()))errs.push(m.text().slice(0,200))});
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`).click()}},['q3=l','op=d','m=c',...KV]);
 let i=0;for(const[x,y]of[[9.83,12.0],[10.5,12.3],[12.2,10.5],[10.5,11.9]]){const r=await p.evaluate(([x,y])=>{const g=__ash.g3,S=__ash.S();S.hx=x;S.hy=y;S.px=Math.floor(x);S.py=Math.floor(y);g.snap=1;for(let i=0;i<70;i++)g.step(16);fpSwing(performance.now());for(let i=0;i<15;i++)g.step(16);return JSON.stringify(g.log[g.log.length-1])+' FX '+g.fx().length},[x,y]);
  console.log('hero',x,y,'dist',Math.hypot(10.5-x,10.5-y).toFixed(2),r);await p.screenshot({path:`SCRATCH/shots/miss${i++}.png`})}
 console.log(errs.join(' | ')||'no errors');await b.close()})();
