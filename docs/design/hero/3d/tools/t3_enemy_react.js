// реакция Истлевшего на попадание в разных фазах: node react.js — кадры в миг попадания, +60, +140, +260 мс
const {chromium}=require('playwright');const TAG=process.env.TAG||'r';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:430,height:860},deviceScaleFactor:1,hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('no '+q);e.click()}},['m=c','ih=1','eh=250','zm=n','sg=v',...process.argv.slice(2)]);
 window=null;
 for(const ph of (process.env.PH||'walk,wind,hit,miss,guard').split(',')){
  await p.evaluate(()=>{window.__noAuto=1;fpDuStart();const S=__ash.S();S.hx=8.2;S.hy=8.9;S.px=8;S.py=8;__ash.g3.snap=1});let ok=0;
  for(let i=0;i<500&&!ok;i++){ok=await p.evaluate(ph=>{const g=__ash.g3,S=__ash.S();g.step(16);const d=fpDuDbg();
    if(ph==='miss'&&d.st==='wind'&&d.lk&&!window.__mv){window.__mv=1;S.hy+=2.2}
    if(ph==='miss'&&d.st==='miss'&&window.__mv===1){window.__mv=2;S.hy=d.y+.1;S.hx=d.x-1.25}
    const hit=ph==='walk'?d.st==='walk'&&Math.hypot(d.x-S.hx,d.y-S.hy)<2:ph==='wind'?d.st==='wind'&&d.t>200:ph==='miss'?d.st==='miss'&&d.t>150:ph==='hit'?d.st==='hit'&&d.t>60:d.st==='guard'&&d.t>120;
    if(hit){window.__mv=0;g.dmg(17);return d.st}return 0},ph)}
  console.log(ph,ok||'НЕ ДОЖДАЛСЯ');let t=0;for(const dt of [16,48,80,128]){await p.evaluate(dt=>{for(let k=0;k<dt/16;k++)__ash.g3.step(16)},dt);t+=dt;await p.screenshot({path:`SCRATCH/shots/${TAG}_${ph}_${t}.png`})}}
 console.log(errs[0]||'no errors');await b.close()})();
