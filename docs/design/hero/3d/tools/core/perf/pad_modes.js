// поле ходьбы: четыре режима перебора (#padab) дают тот же ввод, что обычный: направление хода и удар по короткому касанию; в «голом» поле и рычаг не двигаются
const {chromium}=require('playwright');
(async()=>{const out=[];for(const m of [0,1,2,3]){const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:844}});const er=[];p.on('pageerror',e=>er.push(e.message));
 await p.goto('http://localhost:8377/3d-core.html#test');await p.waitForFunction(()=>window.__c3&&__c3.W,null,{timeout:90000});await p.evaluate(m=>{__c3.pad=m},m);
 const st=()=>p.evaluate(()=>{const r=document.getElementById('pad').getBoundingClientRect(),W=__c3.W;return{c:Math.round((r.left+r.right)/2)+','+Math.round((r.top+r.bottom)/2),in:W.in.mx.toFixed(3)+','+W.in.my.toFixed(3),pr:W.hero.c.pr,kn:document.getElementById('pad').firstElementChild.style.transform||'—'}});
 const a=await st(),[cx,cy]=a.c.split(',').map(Number),x0=cx-40,y0=cy-55,R=[];
 await p.mouse.move(x0,y0);await p.mouse.down();R.push(await st());await p.mouse.move(x0+20,y0-10,{steps:3});R.push(await st());await p.mouse.move(x0-25,y0+18,{steps:3});R.push(await st());await p.mouse.up();R.push(await st());
 for(let i=0;i<3;i++){await p.waitForTimeout(1200);await p.mouse.move(cx+3,cy+3);await p.mouse.down();await p.mouse.up()}await p.waitForTimeout(200);R.push(await st());
 out.push({m,ход:R.map(q=>q.in).join(' | '),поле:R.map(q=>q.c).join(' '),рычаг:R[1].kn,нажатий:R[4].pr,ошибок:er.length});await b.close()}
 for(const o of out)console.log(JSON.stringify(o));const k=o=>o.ход+'/'+o.нажатий;console.log(out.every(o=>k(o)===k(out[0])&&!o.ошибок)?'ВВОД ОДИНАКОВ во всех режимах':'РАЗЛИЧИЯ ВО ВВОДЕ')})();
