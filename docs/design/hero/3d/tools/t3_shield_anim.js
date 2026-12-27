// щит по всей анимации и переходам: node shd.js — поворот левого предплечья (на нём щит) в осях героя, шаг 16 мс; наклон от вертикали, поворот вокруг вертикали, скорость
const {chromium}=require('playwright');const THREE=null;
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],qi=q=>[-q[0],-q[1],-q[2],q[3]];
const rot=(q,v)=>{const p=qm(qm(q,[v[0],v[1],v[2],0]),qi(q));return[p[0],p[1],p[2]]},ang=(a,b)=>{const d=Math.abs(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]);return 2*Math.acos(Math.min(1,d))*180/Math.PI};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:430,height:860},hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('no '+q);e.click()}},['q3=l','op=d','m=c',...process.argv.slice(2)]);
 const put=(x,y)=>p.evaluate(([x,y])=>{const S=__ash.S();S.hx=x;S.hy=y;S.px=Math.floor(x);S.py=Math.floor(y);__ash.g3.snap=1;for(let i=0;i<40;i++)__ash.g3.step(16)},[x,y]);
 const step=(mv)=>p.evaluate(mv=>{const S=__ash.S();if(mv){S.hx+=mv[0];S.hy+=mv[1]}__ash.g3.step(16);return __ash.g3.shd()},mv||null);
 const swing=()=>p.evaluate(()=>fpSwing(performance.now()));
 await put(9.3,10.5);const q0=(await step()).q;
 async function run(name,plan){ /* plan: функция шага i → {mv,sw} */ let pq=null,mx={tilt:0,sp:0,y0:9,y1:-9},rows=[];
  for(let i=0;i<plan.n;i++){const a=plan.f(i)||{};if(a.sw)await swing();const r=await step(a.mv);const d=qm(r.q,qi(q0)),u=rot(d,[0,1,0]),tilt=Math.acos(Math.max(-1,Math.min(1,u[1])))*180/Math.PI,f=rot(d,[0,0,1]),yaw=Math.atan2(f[0],f[2])*180/Math.PI,sp=pq?ang(pq,r.q)/.016:0;pq=r.q;
   rows.push({i,tilt,yaw,sp,w:r.w});if(i>=(plan.from||0)){mx.tilt=Math.max(mx.tilt,tilt);if(sp>mx.sp){mx.sp=sp;mx.at=i*16;mx.w=JSON.stringify(r.w)}mx.y0=Math.min(mx.y0,yaw);mx.y1=Math.max(mx.y1,yaw)}}
  console.log(name.padEnd(34),'| наклон до',mx.tilt.toFixed(0)+'°','| поворот',mx.y0.toFixed(0)+'…'+mx.y1.toFixed(0)+'°','| скорость до',mx.sp.toFixed(0),'°/с на',mx.at,'мс',mx.w);
  if(process.env.ROWS===name)for(const r of rows)console.log('   ',r.i*16,r.tilt.toFixed(0),r.yaw.toFixed(0),r.sp.toFixed(0),JSON.stringify(r.w));return mx}
 const v=1.8*.016;
 if(process.env.MOVES){const v=1.8*.016; /* петли шага в бою и реакция на удар Истлевшего */
  await put(9.3,10.5);await run('шаг вперёд-назад у манекена',{n:140,f:i=>i<35?{mv:[-v,0]}:i<70?{mv:[v,0]}:{}});
  await put(9.3,10.5);await run('шаг вбок влево-вправо',{n:140,f:i=>i<35?{mv:[0,v]}:i<70?{mv:[0,-v]}:{}});
  await p.evaluate(()=>{document.querySelector('#fpB [data-k=ih][data-v="1"]').click();document.querySelector('#fpB [data-k=op][data-v=i]').click();window.__noAuto=1;fpDuStart();const S=__ash.S();S.hx=10.5;S.hy=11.6;S.px=10;S.py=11;__ash.g3.snap=1});
  await run('получил удар Истлевшего (стоит)',{n:330,from:20,f:i=>({})});console.log(errs[0]||'no errors');await b.close();return}
 if(!process.env.ONLY8){
 await run('стойка → удар → стойка',{n:70,f:i=>({sw:i===5})});
 await put(9.3,10.5);await run('удар 550 мс',{n:5,f:i=>({})});
 await put(8.3,10.5);await run('шаг вперёд → стоп → удар',{n:110,f:i=>i<34?{mv:[v,0]}:{sw:i===36}});
 await put(9.3,10.5);await run('шаг назад → стоп → удар',{n:110,f:i=>i<30?{mv:[-v*.6,0]}:i<34?{}:{sw:i===36,mv:null}});
 await put(9.3,9.9);await run('шаг вбок → стоп → удар',{n:110,f:i=>i<34?{mv:[0,v]}:{sw:i===36}});
 await put(9.3,10.5);await run('удар → сразу шаг назад',{n:90,f:i=>i===5?{sw:1}:i>19&&i<60?{mv:[-v,0]}:{}});
 await put(9.3,10.5);await run('удар → сразу шаг вбок',{n:90,f:i=>i===5?{sw:1}:i>19&&i<60?{mv:[0,v]}:{}});
 await put(9.3,10.5);await run('два удара подряд',{n:150,f:i=>({sw:i===5||i===72})});
 }
 const D=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
 for(let k=0;k<8;k++){const l=Math.hypot(...D[k]),x=10.5-D[k][0]/l*1.25,y=10.5-D[k][1]/l*1.25;await put(x,y);await run('удар, сторона '+(k+1)+' из 8',{n:60,f:i=>({sw:i===5})});
  if(process.env.SHOT){await put(x,y);await swing();for(let i=0;i<10;i++)await step();await p.screenshot({path:'SCRATCH/shots/dir'+k+'.png'});for(let i=0;i<75;i++)await step()}}
 console.log(errs[0]||'no errors');await b.close()})();
