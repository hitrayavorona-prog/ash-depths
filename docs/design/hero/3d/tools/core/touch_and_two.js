// живой режим: касание и ведение по полю ходьбы; затем два противника по кадрам
const {chromium}=require('playwright');const D=(process.env.OUT||__dirname)+'/';(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const cx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true});const p=await cx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,200))});
 await p.goto('http://localhost:8377/3d-core.html');await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});await p.waitForTimeout(1500);
 const pad=await p.evaluate(()=>{const r=document.getElementById('pad').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});const st=()=>p.evaluate(()=>{const W=__c3.W,H=W.hero;return{x:+H.x.toFixed(2),y:+H.y.toFixed(2),sw:H.c.sw,pr:H.c.pr,ref:H.c.ref,fps:__c3.g3.fps,note:document.getElementById('note').textContent}});
 const s0=await st();await p.touchscreen.tap(pad[0],pad[1]);await p.waitForTimeout(700);const s1=await st();
 const cdp=await cx.newCDPSession(p);const T=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
 await T('touchStart',pad[0],pad[1]);await p.waitForTimeout(60);await T('touchMove',pad[0],pad[1]-28);await p.waitForTimeout(1500);const s2=await st();await T('touchEnd');await p.waitForTimeout(500);const s3=await st();
 // долгое касание без движения — не удар
 await T('touchStart',pad[0],pad[1]);await p.waitForTimeout(900);await T('touchEnd');await p.waitForTimeout(300);const s4=await st();
 console.log('поле',pad.map(Math.round).join(','),'| до',JSON.stringify(s0),'| касание',JSON.stringify(s1),'| веду вверх',JSON.stringify(s2),'| отпустил',JSON.stringify(s3),'| долгое',JSON.stringify(s4));
 await p.screenshot({path:D+'s_live.png',timeout:120000}).catch(e=>console.log('shot fail'));
 await p.goto('http://localhost:8377/3d-core.html#test&two');await p.reload();await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W&&__c3.W.en.length===2&&__c3.g3.es.length===2,null,{timeout:90000});
 const r=await p.evaluate(()=>{const c=__c3,W=c.W;let mn=9;for(let i=0;i<420;i++){c.press();c.step(1000/60);const[a,b]=W.en;if(a.st!=='dead'&&b.st!=='dead')mn=Math.min(mn,Math.hypot(a.x-b.x,a.y-b.y));if(W.over)break}return JSON.stringify({t:Math.round(W.rt),over:W.over,hero:W.hero.hp,en:W.en.map(E=>[E.hp,E.st,+E.x.toFixed(2),+E.y.toFixed(2),E.c.hit,E.c.miss]),minBetween:+mn.toFixed(2),multi:c.g3.log.filter(e=>e.k==='hit').length})});console.log('два:',r);
 await p.screenshot({path:D+'s_two.png',timeout:120000}).catch(e=>console.log('shot fail'));
 console.log(errs.join(' | ')||'no errors');await b.close()})();
