// страница ядра в браузере: бой «жму удар» по кадрам; клинок на экране против клинка в расчёте; стоп-кадр; снимки
const {chromium}=require('playwright');const D=(process.env.OUT||__dirname)+'/';(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,200))});
 await p.goto('http://localhost:8377/3d-core.html#test');await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const shots=[];const run=async(until,max)=>p.evaluate(([until,max])=>{const c=__c3,g=c.g3,THREE=window.THREE;window.__m=window.__m||{mx:0,n:0,stopN:0,stopMove:0,ev:[]};const M=window.__m;
   for(let i=0;i<max;i++){const W=c.W,H=W.hero;c.press();const sim0=W.t;c.step(1000/60);const sw=H.sw;
     if(sw&&sw.e>=100&&sw.e<=217){const C=g.h,L=g.rig.hero;C.root.updateMatrixWorld(true);const q=C.sw.tip.clone().applyMatrix4(C.sw.n.matrixWorld),x=(sw.e-L.x0)/L.step,i0=Math.min(L.rows.length-2,Math.floor(x)),u=x-i0,A=L.rows[i0],B=L.rows[i0+1],v=j=>A[j]+(B[j]-A[j])*u,cs=Math.cos(H.ang),sn=Math.sin(H.ang),tx=H.x+v(3)*cs-v(5)*sn,ty=v(4),tz=H.y+v(3)*sn+v(5)*cs,d=Math.hypot(q.x-tx,q.y-ty,q.z-tz);M.n++;if(d>M.mx){M.mx=d;M.at=[Math.round(sw.e),W.stop>0?'стоп':'',H.st]}
       if(W.t===sim0){M.stopN++}}
     const last=g.log[g.log.length-1];if(last&&!last._s){last._s=1;M.ev.push(last.k);if(until.includes(last.k)&&!M['got_'+last.k]){M['got_'+last.k]=1;return last.k}}
     if(W.over&&W.rt>g.overAt+100)return'end'}return'max'},[until,max]);
 for(const[u,name]of[[['hit'],'udar'],[['hhit'],'poluchil'],[['over'],'konec']]){const r=await run(u,120);let rr=r;for(let k=0;k<12&&rr==='max';k++)rr=await run(u,120);if(rr==='end'||u[0]==='over'){await p.evaluate(()=>{for(let i=0;i<70;i++)__c3.step(1000/60)})}console.log(name,rr);await p.screenshot({path:D+'s_'+name+'.png',timeout:120000}).catch(e=>console.log('shot fail',name));shots.push(name+':'+rr)}
 const m=await p.evaluate(()=>{const M=window.__m,W=__c3.W;return JSON.stringify({maxTipDiff_cm:+(M.mx*100).toFixed(2),at:M.at,frames:M.n,framesInStop:M.stopN,over:W.over,heroHP:W.hero.hp,end:!document.getElementById('end').hidden,endTxt:document.getElementById('end').textContent,hp:document.getElementById('hpt').textContent})});
 console.log(shots.join(' '),m);
 // «Ещё бой»
 await p.evaluate(()=>document.querySelector('#end button').click());const a=await p.evaluate(()=>{__c3.step(16);const W=__c3.W;return[W.hero.hp,W.en[0].hp,W.over,document.getElementById('end').hidden,W.en.length].join(',')});console.log('ещё бой →',a);
 console.log(errs.join(' | ')||'no errors');await b.close()})();
