const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const go=async(w,h,d,n)=>{const p=await(await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d})).newPage();const E=[];p.on('pageerror',e=>E.push(e.message));
await p.goto('file:///home/user/ash-depths/index.html#test');await p.waitForTimeout(300);
await p.evaluate(()=>{newRun();document.getElementById('title').hidden=true;['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);admOpen()});await p.click('#adm [data-a=trial]');await p.waitForTimeout(1200);await p.screenshot({path:n+'.png'});
if(n==='g430')for(const[k,x,y]of[['a',8.5,10.72],['b',12.2,10.4],['c',8.5,12.35],['d',7.72,11.5]]){await p.evaluate(([x,y])=>{const S=__ash.S();S.hx=x;S.hy=y;S.px=x|0;S.py=y|0},[x,y]);await p.waitForTimeout(250);await p.screenshot({path:n+k+'.png',clip:{x:40,y:350,width:350,height:260}})}
console.log(n,await p.evaluate(()=>JSON.stringify([__ash.cam(),fpR&&0])).catch(()=>''),E.join('|'));await p.close()};
await Promise.all([go(430,932,3,'g430'),go(390,844,3,'g390'),go(360,740,2,'g360')]);await b.close()})()
