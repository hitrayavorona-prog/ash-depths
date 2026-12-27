// Проба 19: в какой миг удара (мс от начала) засчитывается касание на разных дистанциях; шаг кадра 16 и 33 мс
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(()=>{for(const q of ['ih=1','ie=1','mr=0','m=b']){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(e)e.click()}fpDuStart()});
 for(const ms of [16,33]){const out=[];for(const d of [0.9,1.2,1.5,1.7]){for(const a of [0,180]){const r=await p.evaluate(([d,a,ms])=>{const g=__ash.g3,S=__ash.S(),E=g.eRef,hx=10.5,hy=13.3,ex=hx+Math.cos(a*Math.PI/180)*d,ey=hy;
    const fz=()=>{E.x=ex;E.y=ey;E.st='guard';E.t=0;E.pause=9e9;E.g3lc=performance.now()+9e9;E.la=E.a=Math.atan2(hy-ey,hx-ex)};for(let i=0;i<12;i++){fz();g.step(100)}S.hx=hx;S.hy=hy;g.snap=1;for(let i=0;i<4;i++){fz();g.step(33)}
    g.log=[];fpSwing(performance.now());for(let i=0;i<Math.ceil(330/ms);i++){fz();g.step(ms)}const L=g.log[g.log.length-1]||{};return`${L.why===''?'hit':'miss'}@${L.e}`},[d,a,ms]);out.push(`${d}м ${a?'слева':'справа'}: ${r}`)}}
  console.log(`кадр ${ms} мс | `+out.join(' | '))}
 console.log(errs.join(' | ')||'no errors');await b.close()})();
