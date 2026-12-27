// Аудит архитектуры: настоящий путь управления (джойстик). Герой идёт на стоящего врага с 8 сторон; враг стоит в разных местах своей клетки. Насколько близко подходит, есть ли рывки координат
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 const OFF=JSON.parse(process.argv[2]||'[[0.5,0.5]]');
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(()=>{for(const q of ['ih=1','ie=1','mr=0','m=b']){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(e)e.click()}fpDuStart();for(let i=0;i<4;i++)__ash.g3.step(33)});
 for(const[ox,oy]of OFF){const r=await p.evaluate(([ox,oy])=>{const g=__ash.g3,S=__ash.S(),E=g.eRef,ex=10+ox,ey=14+oy,out=[];let jmax=0;
   for(let k=0;k<8;k++){const a=k*Math.PI/4,hx=ex+Math.cos(a)*2.2,hy=ey+Math.sin(a)*2.2;const fz=()=>{E.x=ex;E.y=ey;E.st='guard';E.t=0;E.pause=9e9;E.g3lc=performance.now()+9e9;E.la=E.a=Math.atan2(S.hy-ey,S.hx-ex);E.kb=null};
     g.mv.x=g.mv.y=0;S.hx=hx;S.hy=hy;S.px=Math.floor(hx);S.py=Math.floor(hy);g.snap=1;for(let i=0;i<3;i++){fz();g.step(33)}let lx=S.hx,ly=S.hy,stall=0;
     for(let i=0;i<48;i++){const dx=ex-S.hx,dy=ey-S.hy,d=Math.hypot(dx,dy);g.mv.x=dx/d;g.mv.y=dy/d;fz();g.step(33);const j=Math.hypot(S.hx-lx,S.hy-ly);if(j>jmax)jmax=j;lx=S.hx;ly=S.hy}
     g.mv.x=g.mv.y=0;out.push(Math.hypot(ex-S.hx,ey-S.hy).toFixed(2))}
   return`враг в клетке на (${ox};${oy}): ближайший подход с 8 сторон ${out.join(' ')} м; наибольший скачок за кадр ${jmax.toFixed(2)} м`},[ox,oy]);console.log(r)}
 console.log(errs.join(' | ')||'no errors');await b.close()})();
