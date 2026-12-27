// правило оглушения: бьём по идущему Истлевшему каждые 300 мс (вызов fpDuHurt напрямую) 6 с и смотрим, дойдёт ли он и ударит ли
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 for(const m of ['a','p','v']){const p=await(await b.newContext({viewport:{width:430,height:860},hasTouch:true})).newPage();
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(m=>{document.querySelector(`#fpB [data-k=sg][data-v="${m}"]`).click();document.querySelector(`#fpB [data-k=q3][data-v="l"]`).click();window.__noAuto=1;fpDuStart();const S=__ash.S();S.hx=10.5;S.hy=12.5;S.px=10;S.py=12;__ash.g3.snap=1},m);
 let hurt=0,calls=0,log=[],last='',hp0=0,first=-1;for(let i=0;i<200;i++){const r=await p.evaluate(i=>{__ash.g3.step(33);const d=fpDuDbg()||{},S=__ash.S();let c=0;if(i>30&&i%9===0&&d.st!=='dead'){const h0=d.hp;__ash.g3.hurt(0,-1);c=1}const e=fpDuDbg()||{};return{st:e.st,c,hh:S.hp,dist:Math.hypot(e.x-S.hx,e.y-S.hy)}},i);
   calls+=r.c;if(r.st!==last){log.push((i*.033).toFixed(1)+':'+r.st);if(r.st==='hurt')hurt++;if((r.st==='wind'||r.st==='k')&&first<0)first=i*.033;last=r.st}if(!hp0)hp0=r.hh;var fin=r}
 console.log('sg='+m,'| hits on enemy',calls,'| stagger',hurt,'| enemy first attack at',first<0?'NEVER':first.toFixed(1)+' s','| hero hp',hp0,'->',fin.hh,'| dist end',fin.dist.toFixed(2),'|',log.slice(0,14).join(' '));await p.close()}
 await b.close()})();
