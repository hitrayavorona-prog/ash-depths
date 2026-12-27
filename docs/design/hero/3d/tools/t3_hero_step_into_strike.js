// Проба 20: шаг в удар — длина шага в разных условиях; проводка удара не обрывается; самообновление страницы
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const cx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true});const p=await cx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(()=>{for(const q of ['ih=1','ie=1','mr=0']){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(e)e.click()}fpDuStart()});
 const run=(name,hx,hy,ex,ey,pull)=>p.evaluate(([name,hx,hy,ex,ey,pull])=>{const g=__ash.g3,S=__ash.S(),E=g.eRef;const fz=()=>{E.x=ex;E.y=ey;E.st='guard';E.t=0;E.pause=9e9;E.g3lc=performance.now()+9e9;E.la=E.a=Math.atan2(hy-ey,hx-ex)};
   for(let i=0;i<10;i++){fz();g.step(100)}S.hx=hx;S.hy=hy;S.px=Math.floor(hx);S.py=Math.floor(hy);g.snap=1;for(let i=0;i<4;i++){fz();g.step(33)}g.log=[];const d0=Math.hypot(ex-S.hx,ey-S.hy),x0=S.hx,y0=S.hy;fpSwing(performance.now());
   let act=0,last=0;for(let i=0;i<30;i++){fz();if(pull&&i>=1&&i<8){g.mv.x=pull[0];g.mv.y=pull[1]}else{g.mv.x=g.mv.y=0}g.step(16);const w=g.h.sw3;if(w){act++;last=Math.round(w.e)}}
   const L=g.log[g.log.length-1]||{};return`${name}: с ${d0.toFixed(2)} м шаг ${Math.hypot(S.hx-x0,S.hy-y0).toFixed(2)} м, ${L.why===''?'попал':'мимо'}, удар шёл до ${last} мс`},[name,hx,hy,ex,ey,pull]);
 console.log(await run('открыто, враг справа 1,90',10.0,13.3,11.9,13.3));
 console.log(await run('враг справа 1,30 (близко)',10.0,13.3,11.3,13.3));
 console.log(await run('враг справа 1,00 (вплотную)',10.0,13.3,11.0,13.3));
 console.log(await run('джойстик от врага',10.0,13.3,11.9,13.3,[-1,0]));
 console.log(await run('джойстик к врагу',10.0,13.3,11.9,13.3,[1,0]));
 console.log(await run('враг за колонной, герой у колонны',9.2,12.05,9.2,10.3));
 console.log(errs.join(' | ')||'no errors');
 // самообновление: подменяем 3d.ver на «новую» сборку — страница должна перезагрузиться один раз и не зациклиться
 const p2=await cx.newPage();let n=0;p2.on('framenavigated',f=>{if(f===p2.mainFrame())n++});await p2.route('**/3d.ver*',r=>r.fulfill({status:200,contentType:'text/plain',body:'п99'}));
 await p2.goto('http://localhost:8377/3d.html');await p2.waitForTimeout(6000);console.log('самообновление: загрузок страницы '+n+', адрес '+decodeURIComponent(p2.url().replace('http://localhost:8377','')));
 const p3=await cx.newPage();let n3=0;p3.on('framenavigated',f=>{if(f===p3.mainFrame())n3++});await p3.goto('http://localhost:8377/3d.html');await p3.waitForTimeout(3000);console.log('та же сборка: загрузок страницы '+n3+', адрес '+p3.url().replace('http://localhost:8377',''));
 await b.close()})();
