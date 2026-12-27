// кадры вида героя: node look.js <tag> k=v ...  — герой в тёмной середине и у жаровни, крупно и средне
const {chromium}=require('playwright');const TAG=process.argv[2],KV=process.argv.slice(3);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:430,height:860},deviceScaleFactor:2,hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,160))});
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(500);
 const set=L=>p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`).click()}},L);
 await set(KV);await p.evaluate(()=>{window.__noAuto=1;fpDuStart();document.getElementById('g3n').style.display='none'});
 const place=(x,y)=>p.evaluate(([x,y])=>{const S=__ash.S();S.hx=x;S.hy=y;S.px=Math.floor(x);S.py=Math.floor(y);__ash.g3.snap=1;__ash.g3.h.lx=x;__ash.g3.h.ly=y},[x,y]);
 const step=async n=>{for(let i=0;i<n;i++)await p.evaluate(()=>__ash.g3.step(33))};
 const D='SCRATCH/shots/';
 await set(['zm=n']);await place(10.5,13.2);await step(8);await p.screenshot({path:D+TAG+'_mid_near.png',clip:{x:65,y:260,width:300,height:330}});
 await place(7.6,8.0);await step(8);await p.screenshot({path:D+TAG+'_fire_near.png',clip:{x:65,y:260,width:300,height:330}});
 await set(['zm=m']);await place(10.5,13.2);await step(8);await p.screenshot({path:D+TAG+'_mid_room.png'});
 console.log(errs.slice(0,6).join(' | ')||'no errors');await b.close()})();
