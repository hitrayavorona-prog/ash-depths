const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await(await b.newContext({viewport:{width:430,height:932},deviceScaleFactor:3})).newPage();
await p.goto('file:///home/user/ash-depths/index.html#test');await p.waitForTimeout(300);
await p.evaluate(()=>{newRun();document.getElementById('title').hidden=true;['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);admOpen()});await p.click('#adm [data-a=trial]');await p.waitForTimeout(1500);
await p.screenshot({path:process.argv[2]});console.log(await p.evaluate(()=>{const c=__ash.cam(),v=document.querySelector('#view').getBoundingClientRect(),cv=document.querySelector('#view canvas');return JSON.stringify({c,v:[v.x,v.y,v.width,v.height],cv:[cv.width,cv.height]})}));await b.close()})()
