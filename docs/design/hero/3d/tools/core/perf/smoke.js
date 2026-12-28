// дымовая проверка: страница с добавкой открывается, бой идёт, ошибок нет; для #perf — отчёт собирается
const {chromium}=require('playwright');const hash=process.argv[2]||'',secs=+(process.argv[3]||6);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info']});const p=await b.newPage({viewport:{width:200,height:300}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error')er.push(m.text())});
 await p.goto('http://localhost:8377/3d-core.html'+hash);await p.waitForFunction(()=>window.__c3&&__c3.W,null,{timeout:60000});
 await p.evaluate(()=>{setInterval(()=>{const W=__c3.W,H=W.hero,E=W.en.find(e=>e.st!=='dead');if(!E)return;const dx=E.x-H.x,dy=E.y-H.y,d=Math.hypot(dx,dy)||1;if(d>1.5){W.in.mx=dx/d;W.in.my=dy/d}else{W.in.mx=W.in.my=0;__c3.press()}},100)});
 for(let i=0;i<4;i++){const bx=await p.evaluate(()=>{const r=document.getElementById('pad').getBoundingClientRect();return[(r.left+r.right)/2,(r.top+r.bottom)/2]});await p.mouse.move(bx[0],bx[1]);await p.mouse.down();await p.mouse.move(bx[0]+12,bx[1]-9);await p.waitForTimeout(400);await p.mouse.up();await p.waitForTimeout(300)}await p.waitForTimeout(secs*1000);
 const r=await p.evaluate(()=>({note:document.getElementById('note').textContent,en:__c3.W.en.length,over:__c3.W.over,hp:__c3.W.hero.hp,pf:!!__c3.PF,n:__c3.PF&&__c3.PF.n,btn:[...document.querySelectorAll('#pfa,#pfb')].map(e=>e.textContent),err:__c3.g3.err}));
 console.log(hash||'(без добавок)',JSON.stringify(r),'ошибок',er.length,er.slice(0,2).join(' | ').slice(0,200));
 if(process.argv[4]){const t=await p.evaluate(()=>{document.getElementById('pfa').click();return new Promise(r=>setTimeout(()=>r(localStorage.getItem('c3perf')),300))});require('fs').writeFileSync(process.argv[4],t||'')}
 await b.close()})();
