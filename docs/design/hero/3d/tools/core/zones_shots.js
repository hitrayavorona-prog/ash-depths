// контрольные кадры зон (#zones): стойка, удар героя, удар врага
const {chromium}=require('playwright');const D=(process.env.OUT||__dirname)+'/';(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&zones'+(process.argv[2]||'')); /* параметр — добавка к адресу, например &two */await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const info=await p.evaluate(()=>JSON.stringify({rigMs:__c3.g3.rigMs,fkErrMm:+(__c3.g3.fkErr*1000).toFixed(2),note:document.getElementById('note').textContent}));console.log(info);
 const run=(cond,max)=>p.evaluate(([cond,max])=>{const c=__c3;for(let i=0;i<max;i++){const W=c.W,H=W.hero,E=c.C3.nearest(W)||W.en[0];if(cond==='near'){if(Math.hypot(E.x-H.x,E.y-H.y)<2.4)return 1}else if(cond==='sw'){c.press();if(H.sw&&H.sw.e>=130)return 1}else if(cond==='ek'){if(W.en.some(Q=>Q.st==='k'))return 1}c.step(1000/60)}return 0},[cond,max]);
 const clip={x:40,y:300,width:310,height:360},tag=(process.argv[2]||'').replace(/\W/g,'');
 for(const[c,n]of[['near','z1'],['sw','z2'],['ek','z3']]){const r=await run(c,500);await p.screenshot({path:D+n+tag+'.png',clip,timeout:120000}).catch(e=>console.log('shot fail',n));console.log(n,r)}
 console.log(errs.join('|')||'no errors');await b.close()})();
