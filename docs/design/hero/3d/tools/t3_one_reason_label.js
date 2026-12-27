// подпись «оружие не готово»: пять касаний подряд во время перезарядки — на экране одна подпись, не пять
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 console.log(JSON.stringify(await p.evaluate(()=>{const g=__ash.g3;document.querySelector('#fpB [data-k=mr][data-v="1"]').click();fpDuStart();for(let i=0;i<5;i++)g.step(33);const out=[];
  for(let i=0;i<6;i++){fpSwing(performance.now());g.step(60);out.push(g.fx().filter(f=>f.k==='htxt').map(f=>f.t).join('+')||'-')}return out})));
 console.log(errs.join(' | ')||'no errors');await b.close()})();
