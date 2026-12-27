// сценарии проверки 3D-дуэли: node t3d.js <имя> [dsf]
const {chromium}=require('playwright');const OUT='SCRATCH/shots/';const SC=process.argv[2]||'look',DSF=+process.argv[3]||1;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:430,height:860},deviceScaleFactor:DSF,hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,300))});
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&(__ash.g3.rdy||__ash.g3.err),null,{timeout:60000});await p.waitForTimeout(600);
 const dbg=()=>p.evaluate(()=>{const d=fpDuDbg()||{},S=__ash.S(),g=__ash.g3;return{st:d.st,t:Math.round(d.t||0),x:+(d.x||0).toFixed(2),y:+(d.y||0).toFixed(2),hp:d.hp,over:d.over,hx:+S.hx.toFixed(2),hy:+S.hy.toFixed(2),hhp:S.hero.hp,h:g.h&&g.h.st,note:document.getElementById('g3n').textContent}});
 const until=async(f,ms)=>{const t=Date.now();for(;;){const d=await dbg();if(f(d))return d;if(Date.now()-t>ms)return null;await p.waitForTimeout(30)}};
 const shot=async n=>{await p.screenshot({path:OUT+n+'.png'});console.log('shot',n,JSON.stringify(await dbg()))};
 const set=(...L)=>p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`).click()}},L);
 const mv=(x,y)=>p.evaluate(([x,y])=>{const m=__ash.mv();m.x=x;m.y=y},[x,y]);
 if(SC==='look'){await p.waitForTimeout(1500);await shot('look')}
 if(SC==='duel'){ // стоим: противник подходит, замах, удар; автоатака героя; до конца боя
  let d=await until(d=>d.st==='wind'&&d.t>150,40000);await shot('d_wind');
  d=await until(d=>d.st==='k'||d.st==='hit'||d.st==='miss',20000);await shot('d_strike');
  d=await until(d=>d.h==='slash',30000);await shot('d_heroslash');
  d=await until(d=>d.st==='hurt',30000);await shot('d_hurt');
  d=await until(d=>d.over,180000);await p.waitForTimeout(2500);await shot('d_over');console.log('over',d&&d.over)}
 if(SC==='move'){await p.evaluate(()=>{window.__noAuto=1});
  await mv(-1,0);await p.waitForTimeout(2500);await shot('m_left');await mv(1,0);await p.waitForTimeout(2500);await shot('m_right');await mv(0,1);await p.waitForTimeout(2500);await shot('m_back');await mv(0,-1);await p.waitForTimeout(1800);await shot('m_fwd');await mv(0,0);await p.waitForTimeout(1500);await shot('m_stance')}
 // заморозка логики в нужный миг: mfStop держит шаг игры, показ идёт
 const hold=async(code,ms)=>{await p.evaluate(code=>{window.__held=0;const f=new Function('d','g','S','FX','return '+code);const tick=()=>{const d=fpDuDbg()||{},g=__ash.g3;let ok=0;try{ok=f(d,g,__ash.S(),__ash.g3.fx())}catch(e){}if(ok){__ash.g3.stop(1e7);window.__held=1}else requestAnimationFrame(tick)};tick()},code);
   try{await p.waitForFunction(()=>window.__held,null,{timeout:ms||90000})}catch(e){console.log('hold timeout',code);return false}await p.waitForTimeout(700);return true};
 const go=()=>p.evaluate(()=>__ash.g3.stop(0));
 if(SC==='states'){await set('zm=n');await p.evaluate(()=>{window.__noAuto=1});
  for(const[n,c]of[['e1_wind_start','d.st==="wind"&&d.t>60'],['e2_wind_hold','d.st==="wind"&&d.t>300'],['e3_contact','d.st==="k"&&d.t>30'],['e4_after_hit','d.st==="hit"&&d.t>120']]){if(await hold(c))await shot('s_'+n);await go()}
  await p.evaluate(()=>{window.__noAuto=0});
  for(const[n,c]of[['h1_windup','g.h.st==="slash"&&g.h.A.slash.a.time>=8/24'],['h2_contact','g.h.st==="slash"&&g.h.A.slash.a.time>=13/24'],['h3_follow','g.h.st==="slash"&&g.h.A.slash.a.time>=17/24'],['e5_hurt','d.st==="hurt"&&d.t>120'],['e6_dead','d.st==="dead"&&d.t>900']]){if(await hold(c))await shot('s_'+n);await go()}}
 if(SC==='zoom'){await p.evaluate(()=>{window.__noAuto=1});await p.evaluate(()=>{const S=__ash.S();S.hx=12.7;S.hy=9.6;S.px=12;S.py=9});if(await hold('d.st==="wind"&&d.t>260')){for(const k of['n','m','f']){await set('zm='+k);await p.waitForTimeout(2500);await shot('zm_'+k)}}}
 if(SC==='light'){await p.evaluate(()=>{window.__noAuto=1});await p.evaluate(()=>{const S=__ash.S();S.hx=12.7;S.hy=9.6;S.px=12;S.py=9});const V=JSON.parse(process.env.V);
  if(await hold('d.st==="wind"&&d.t>260')){let i=0;for(const v of V){await p.evaluate(v=>{const g=__ash.g3,T=window.THREE;if(v.tm){g.R.toneMapping=T[v.tm];g.sc.traverse(o=>{if(o.material)o.material.needsUpdate=true})}if(v.ex)g.R.toneMappingExposure=v.ex;if(v.hemi!==undefined)g.hemi.intensity=v.hemi;if(v.moon!==undefined)g.moon.intensity=v.moon;if(v.fill!==undefined)g.fill.intensity=v.fill;if(v.rim!==undefined)g.rim.intensity=v.rim;if(v.fire)g.fk=v.fire;if(v.fd)g.fire.forEach(f=>f.L.distance=v.fd);if(v.fc)g.fire.forEach(f=>f.L.color.set(v.fc));if(v.hc)g.hemi.color.set(v.hc)},v);await p.waitForTimeout(1800);await shot('lt_'+(i++))}}}
 if(SC==='comp'){await p.evaluate(()=>{window.__noAuto=1});if(await hold('d.st==="walk"&&d.y>10.4'))await shot('comp_a');await p.evaluate(()=>{const S=__ash.S();S.hx=12.7;S.hy=9.6;S.px=12;S.py=9});await go();if(await hold('d.st==="wind"&&d.t>260'))await shot('comp_b')}
 if(SC==='strafe'){await p.evaluate(()=>{window.__noAuto=1});await set('op=d');await p.waitForTimeout(500);const put=()=>p.evaluate(()=>{const S=__ash.S();S.hx=10.5;S.hy=12.4;S.px=10;S.py=12});
  for(const[n,x,y]of[['left',-1,0],['right',1,0],['back',0,1],['fwd',0,-1]]){await put();await mv(x,y);await p.waitForTimeout(1300);const d=await dbg(),e=await p.evaluate(()=>{const g=__ash.g3;return{sd:g.h.sd,cmb:g.h.cmb,dummy:g.d.root.visible}});console.log(n,'hero',d.h,JSON.stringify(e),d.hx,d.hy);if(n==='left'||n==='back')await shot('st_'+n);await mv(0,0);await p.waitForTimeout(500)}}
 if(SC==='gait'){await p.evaluate(()=>{window.__noAuto=1});await set('zm=n');const info=()=>p.evaluate(()=>{const g=__ash.g3,A=g.e.A;return Object.keys(A).filter(k=>A[k].w>.01).map(k=>k+':'+A[k].w.toFixed(2)).join(' ')+' | ew='+document.querySelector('#fpB [data-k=ew].on').textContent});
  for(const k of['2','1','3']){await set('ew='+k);await p.evaluate(()=>{const S=__ash.S();S.hx=10.5;S.hy=15.6;S.px=10;S.py=15;document.querySelector('#fpDuB button')&&0});await p.evaluate(()=>fpDuStart());if(await hold('d.st==="walk"&&d.y>10.2')){console.log('gait',k,await info());await shot('gait_'+k)}await go()}}
 if(SC==='angles'){await p.evaluate(()=>{window.__noAuto=1});await p.evaluate(()=>{const S=__ash.S();S.hx=12.7;S.hy=9.6;S.px=12;S.py=9});if(await hold('d.st==="wind"&&d.t>260')){for(const k of['a','b','c']){await set('cm='+k);await p.waitForTimeout(2500);await shot('ang_'+k)}}}
 if(SC==='miss'){await p.evaluate(()=>{window.__noAuto=1});if(await hold('d.st==="wind"&&d.t>120')){await p.evaluate(()=>{const S=__ash.S();S.hx=12.3;S.hy=14.6;S.px=12;S.py=14});await go();if(await hold('d.st==="miss"&&d.t>150'))await shot('s_miss');await go()}}
 console.log(errs.slice(0,8).join('\n')||'no errors');await b.close()})();
