const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:430,height:860},deviceScaleFactor:1,hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/vibrate|AudioContext/.test(m.text()))errs.push(m.text().slice(0,200))});
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.click('#fpB > button');await p.click('#fpB nav a[data-t="2"]');await p.waitForTimeout(150);await p.screenshot({path:'SCRATCH/shots/u3_a.png'});
 const st=async()=>p.evaluate(()=>['ep','eg','el','za','al'].map(k=>k+'='+[...document.querySelectorAll(`#fpB [data-k=${k}].on`)].map(e=>e.dataset.v).join('/')).join(' '));
 console.log('default:',await st());await p.click('#fpB [data-k=ep][data-v=b]');console.log('preset b:',await st());await p.screenshot({path:'SCRATCH/shots/u3_b.png'});
 await p.click('#fpB [data-k=ep][data-v=a]');console.log('preset a:',await st());await p.click('#fpB [data-k=ep][data-v="0"]');console.log('preset 0:',await st());
 await p.click('#fpB [data-k=ep][data-v=b]');await p.click('#fpB > button');
 // промах врага: герой отходит назад в замах
 await p.evaluate(()=>{window.__noAuto=1;document.querySelector('#fpB [data-k=ih][data-v="1"]').click();fpDuStart();const S=__ash.S(),g=__ash.g3;S.hx=10.5;S.hy=12.2;S.px=10;S.py=12;g.snap=1;g.elog=[];
   for(let i=0;i<600&&!g.elog.length;i++){const d=fpDuDbg();if(d.st==='wind'){const dx=d.x-S.hx,dy=d.y-S.hy,l=Math.hypot(dx,dy);S.hx-=dx/l*.06;S.hy-=dy/l*.06;S.px=Math.floor(S.hx);S.py=Math.floor(S.hy)}g.step(33)}for(let i=0;i<6;i++)g.step(33)});
 console.log(await p.evaluate(()=>JSON.stringify(__ash.g3.elog)));await p.screenshot({path:'SCRATCH/shots/u3_c.png'});
 console.log(errs.join(' | ')||'no errors');await b.close()})();
