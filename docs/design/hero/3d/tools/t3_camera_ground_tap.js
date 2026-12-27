// Проба 21: нажатие на экран → точка пола в каждой камере (туда-обратно), ошибки страницы
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.evaluate(()=>fpDuStart());const out=[];
 for(const c of ['b','d','g','p','q']){out.push(await p.evaluate(c=>{document.querySelector(`#fpB [data-k=cm][data-v="${c}"]`).click();const g=__ash.g3;for(let i=0;i<5;i++)g.step(33);const cv=[...document.querySelectorAll('canvas')].sort((a,b)=>b.clientHeight-a.clientHeight)[0],w=cv.clientWidth,h=cv.clientHeight;let m=0;
   for(const[x,y]of[[9,10],[12,13],[10.5,8]]){const q=g3P(x,y,0,w,h),r=g.ground(q[0],q[1],w,h);m=Math.max(m,Math.hypot(r[0]-x,r[1]-y))}return c+':'+m.toFixed(3)},c))}
 console.log('ошибка «экран → пол», м: '+out.join(' ')+' | '+(errs.join(' | ')||'no errors'));await b.close()})();
