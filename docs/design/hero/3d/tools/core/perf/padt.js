// поле ходьбы: с добавкой #padt и без неё — одинаковый ввод даёт одинаковое направление, удар по короткому касанию, поле возвращается на место
const {chromium}=require('playwright');
(async()=>{const out={};for(const h of ['','#padt','#padp']){const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:844},hasTouch:false});const er=[];p.on('pageerror',e=>er.push(e.message));
 await p.goto('http://localhost:8377/3d-core.html'+h);await p.waitForFunction(()=>window.__c3&&__c3.W,null,{timeout:90000});
 const st=()=>p.evaluate(()=>{const r=document.getElementById('pad').getBoundingClientRect(),W=__c3.W;return{c:[Math.round((r.left+r.right)/2),Math.round((r.top+r.bottom)/2)],mx:+W.in.mx.toFixed(3),my:+W.in.my.toFixed(3),pr:W.hero.c.pr,tr:document.getElementById('pad').style.transform,kn:document.getElementById('pad').firstElementChild.style.transform}});
 const a=await st(),R=[a];const x0=a.c[0]-40,y0=a.c[1]-55; // касание рядом с полем — поле встаёт под палец
 await p.mouse.move(x0,y0);await p.mouse.down();R.push(await st());await p.mouse.move(x0+20,y0-10,{steps:3});R.push(await st());await p.mouse.move(x0-25,y0+18,{steps:3});R.push(await st());await p.mouse.up();R.push(await st());
 await p.waitForTimeout(600);await p.mouse.move(a.c[0]+5,a.c[1]+5);await p.mouse.down();await p.waitForTimeout(60);await p.mouse.up();R.push(await st());
 out[h||'обычное']=R.map(q=>q.c.join(',')+' ход '+q.mx+','+q.my+' нажатий '+q.pr+' рычаг '+(q.kn||'—'));out[(h||'обычное')+' ошибок']=er.length;await b.close()}
 const A=out['обычное'];for(const k of ['#padt','#padp'])console.log(k,JSON.stringify(A)===JSON.stringify(out[k])?'СОВПАЛО с обычным полностью':'РАЗЛИЧИЯ: '+JSON.stringify(out[k]),'ошибок',out[k+' ошибок']);console.log('обычное ошибок',out['обычное ошибок'],A[3])})();
