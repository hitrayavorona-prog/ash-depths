const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:430,height:860},deviceScaleFactor:1,hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/vibrate/.test(m.text()))errs.push(m.text().slice(0,200))});
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(400);const D=S=>'SCRATCH/shots/u2_'+S+'.png';
 const set=L=>p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('no '+q);e.click()}},L);
 const tops=()=>p.evaluate(()=>{const v=document.querySelector('#view').getBoundingClientRect();let t=9999;document.querySelectorAll('#atkB,#fpGh i').forEach(e=>{const r=e.getBoundingClientRect();if(r.width>12)t=Math.min(t,r.top-v.top)});return[Math.round(t),Math.round(v.height)]});
 // герой за колонной: колонна 0 стоит у x=8.5, z=11.5 — герой к северу от неё
 await set(['q3=l','ih=1','ie=1','dbg=1']);
 const pose=async(tag)=>{await p.evaluate(()=>{window.__noAuto=1;fpDuStart();const S=__ash.S();S.hx=10.5;S.hy=15.3;S.px=10;S.py=15;__ash.g3.snap=1;for(let i=0;i<260;i++)__ash.g3.step(33)});console.log(tag,'top of controls, view height',JSON.stringify(await tops()),await p.evaluate(()=>{const d=fpDuDbg(),S=__ash.S();return 'enemy dist '+Math.hypot(d.x-S.hx,d.y-S.hy).toFixed(2)}));await p.screenshot({path:D(tag)})};
 await pose('cur');await set(['ui=k']);await pose('compact');await set(['ui=c']);
 for(const c of ['t','s']){await set(['col='+c,'op=d']);await p.evaluate(()=>{const S=__ash.S();S.hx=8.5;S.hy=10.7;S.px=8;S.py=10;__ash.g3.snap=1;for(let i=0;i<40;i++)__ash.g3.step(33)});await p.screenshot({path:D('col_'+c)})}
 await p.click('#fpB > button');await p.click('#fpB nav a[data-t="3"]');await p.waitForTimeout(150);await p.screenshot({path:D('panel')});
 console.log(errs.join(' | ')||'no errors');await b.close()})();
