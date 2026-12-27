const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:430,height:860},deviceScaleFactor:1,hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/vibrate/.test(m.text()))errs.push(m.text().slice(0,200))});
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(400);
 await p.click('#fpB > button');const D=S=>'SCRATCH/shots/ui_'+S+'.png';
 for(let i=0;i<5;i++){await p.click(`#fpB nav a[data-t="${i}"]`);await p.waitForTimeout(150);await p.screenshot({path:D('ru'+i)})}
 await p.click('#fpB nav a.lg');await p.click('#fpB nav a[data-t="0"]');await p.waitForTimeout(150);await p.screenshot({path:D('en0')});
 await p.click('#fpB [data-k=st3][data-v="550"]');console.log(await p.evaluate(()=>[...document.querySelectorAll('#fpB .on')].filter(e=>!e.closest('[hidden]')).map(e=>e.textContent).join('|')));
 console.log(errs.join(' | ')||'no errors');await b.close()})();
