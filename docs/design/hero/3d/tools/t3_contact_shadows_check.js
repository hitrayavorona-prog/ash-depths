// Проба 18: строка «Тени под ногами» в настройках, тени при ходьбе и после гибели врага, ошибок страницы нет
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,120))});
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 const r=await p.evaluate(()=>{const g=__ash.g3,S=__ash.S(),out={};out.row=[...document.querySelectorAll('#fpB [data-k=cs]')].map(e=>e.textContent+(e.classList.contains('on')||e.getAttribute('aria-pressed')==='true'?'*':''));
  fpDuStart();for(let i=0;i<6;i++)g.step(33);const f=C=>C.cs?{feet:C.cs.m.map(m=>+m.material.opacity.toFixed(2)+(m.visible?'':'h')),long:C.cs.L.visible?+C.cs.L.material.opacity.toFixed(2):'h',body:+C.bl.material.opacity.toFixed(2)}:null;
  out.stand={h:f(g.h),e:f(g.e)};
  // ходьба врага: ступни поочерёдно светлеют
  let lo=9,hi=0;for(let i=0;i<40;i++){g.step(33);for(const m of g.e.cs.m){lo=Math.min(lo,m.material.opacity);hi=Math.max(hi,m.material.opacity)}}out.walk=[+lo.toFixed(2),+hi.toFixed(2)];
  // гибель: тени гаснут вместе с телом
  const E=g.eRef;E.hp=1;S.hx=E.x-1.1;S.hy=E.y;g.snap=1;for(let i=0;i<3;i++)g.step(33);fpSwing(performance.now());for(let i=0;i<12;i++)g.step(33);out.dead0={st:E.st,...f(g.e)};for(let i=0;i<90;i++)g.step(33);out.dead3={st:g.eRef&&g.eRef.st,...f(g.e)};
  for(const v of ['o','n','l']){const e=document.querySelector(`#fpB [data-k=cs][data-v="${v}"]`);e&&e.click();fpDuStart();for(let i=0;i<5;i++)g.step(33);out['mode_'+v]=f(g.h)}
  return out});
 console.log(JSON.stringify(r).replace(/},/g,'},\n '));console.log(errs.join(' | ')||'no errors');await b.close()})();
