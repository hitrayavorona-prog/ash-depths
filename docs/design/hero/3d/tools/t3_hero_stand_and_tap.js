// Проба 20: герой стоит на месте и бьёт по готовности (как игрок в режиме «Касание»): на какой дистанции приходится каждый удар и чем кончается
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto((process.env.URL||'http://localhost:8377/3d.html')+'#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(()=>{for(const q of ['ih=1','ie=1','mr=0']){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(e)e.click()}});
 const dirs={N:[0,-1],S:[0,1],E:[1,0]};let H=0,M=0;
 for(const k of (process.argv[2]||'N,S,E').split(',')){const r=await p.evaluate(([vx,vy,d0])=>{const g=__ash.g3,S=__ash.S();fpDuStart();for(let i=0;i<12;i++)g.step(100);const E=g.eRef,ex=10.5,ey=11.6;E.x=ex;E.y=ey;E.pause=0;const hx=ex+vx*d0,hy=ey+vy*d0;S.hx=hx;S.hy=hy;S.px=Math.floor(hx);S.py=Math.floor(hy);g.snap=1;g.log=[];
   const out=[];let n0=0,t=0,mv=0,lx=S.hx,ly=S.hy;for(let i=0;i<600;i++){g.step(20);t+=20;mv+=Math.hypot(S.hx-lx,S.hy-ly);lx=S.hx;ly=S.hy;fpSwing(performance.now());
     while(n0<g.log.length){const L=g.log[n0++];if(L.why===''||L.why==='far'||L.why==='arc')out.push((L.why===''?'H':'m')+L.d.toFixed(2))}}
   return{out,dEnd:+Math.hypot(S.hx-E.x,S.hy-E.y).toFixed(2),mv:+mv.toFixed(2)}},[...dirs[k],+(process.env.D||1.6)]);
  const h=r.out.filter(s=>s[0]==='H').length,m=r.out.length-h;H+=h;M+=m;console.log(`герой ${k} от врага: попал ${h}, мимо ${m} | ${r.out.join(' ')}`)}
 console.log(`итого попал ${H}, мимо ${M} (${Math.round(100*M/(H+M))}% мимо)`);console.log(errs.join(' | ')||'no errors');await b.close()})();
