// кадры выпада Истлевшего: герой отходит — начинается выпад; снимаем фазы (вид сбоку: бойцы стоят вдоль экрана)
const {chromium}=require('playwright');const KV=process.argv.slice(3),OUT=process.argv[2];(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:430,height:860},deviceScaleFactor:2,hasTouch:true})).newPage();p.on('pageerror',e=>console.log('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/vibrate|Audio/.test(m.text()))console.log('ERR',m.text().slice(0,200))});
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`).click()}},['m=c','ih=1','ie=1','mr=1','zm=n',...KV]);
 const DY=+(process.env.DY||0),STOP=+(process.env.STOP||1);
 await p.evaluate(()=>{fpDuStart();const S=__ash.S(),g=__ash.g3;S.hx=10.2;S.hy=13.3;S.px=10;S.py=13;g.snap=1;g.elog=[];for(let i=0;i<5;i++)g.step(33);const E=g.eRef;E.x=8.4;E.y=13.3;E.a=0;E.st='guard';E.t=0;E.pause=200});
 const got=await p.evaluate(()=>{const S=__ash.S(),g=__ash.g3;for(let i=0;i<200;i++){S.hx+=2*.016;S.px=Math.floor(S.hx);g.step(16);if(g.eRef.g3k==='t')return[i,+(S.hx-g.eRef.x).toFixed(2),g.eRef.st]}return null});console.log('lunge started',JSON.stringify(got));
 const want=(process.env.WANT||'otv:40,wind:80,wind:300,wind:400,wind:450,k:35,hit:60,hit:330,miss:60,miss:400').split(',');let n=0;
 for(const w of want){const[st,t]=w.split(':');
  const ok=await p.evaluate(([st,t,DY,STOP])=>{const g=__ash.g3,S=__ash.S();for(let i=0;i<200;i++){if(!STOP){S.hx+=2*.016;S.px=Math.floor(S.hx)}if(DY&&g.eRef.st==='wind'&&g.eRef.t>=110){S.hy+=DY*2*.016;S.py=Math.floor(S.hy)}g.step(16);const E=g.eRef;if(E&&E.st===st&&E.t>=+t)return 1;if(E.st==='guard'||E.st==='walk')return 0}return 0},[st,t,DY,STOP]);
  if(!ok){continue}
  const c=await p.evaluate(()=>{const d=fpDuDbg(),S=__ash.S(),v=document.querySelector('#view')||document.body,w=v.clientWidth,h=v.clientHeight,q=g3P((d.x+S.hx)/2,(d.y+S.hy)/2,1,w,h),r=(document.querySelector('canvas')||v).getBoundingClientRect();return[q[0]+r.left,q[1]+r.top]});await p.screenshot({path:OUT+'_'+String(n++).padStart(2,'0')+'_'+st+t+'.png',clip:{x:Math.max(0,Math.min(170,c[0]-130)),y:Math.max(0,c[1]-80),width:260,height:200},timeout:20000}).catch(e=>console.log('shot fail'))}
 console.log(JSON.stringify(await p.evaluate(()=>__ash.g3.elog.slice(-3).map(e=>[e.k,e.hit,e.why,e.d,e.lm]))));await b.close()})();
