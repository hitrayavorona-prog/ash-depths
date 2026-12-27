// скорости героя в бою, разворот при долгом отходе, «не бить вдогонку», толчок щитом, схема «стойка сама»
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:260,height:520},hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/vibrate|Audio/.test(m.text()))errs.push(m.text().slice(0,200))});
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 const set=L=>p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('no '+q);e.click()}},L);
 await set(['q3=l','m=c','ih=1','ie=1','mr=0']);
 // отход от врага 1,5 с: путь героя за первые 0,7 с и за следующие 0,7 с
 const ret=async(L,tap)=>{await set(L);return p.evaluate(tap=>{fpDuStart();const S=__ash.S(),g=__ash.g3;S.hx=10.5;S.hy=9.6;S.px=10;S.py=9;g.snap=1;for(let i=0;i<6;i++)g.step(33);const E=g.eRef;E.x=10.5;E.y=8.4;E.st='guard';E.t=0;E.pause=9e9;
   const mv=n=>{const y0=S.hy;for(let i=0;i<n;i++){if(tap&&i%20===0)document.querySelector('#fpGh').children[1].dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true}));const y=S.hy+1.8*.033;S.hy=y;S.py=Math.floor(y);g.step(33)}return(S.hy-y0)/(n*.033)};
   const a=mv(21),b2=mv(21);return a.toFixed(2)+' m/s, then '+b2.toFixed(2)+' m/s'},tap)};
 console.log('retreat, standard                 :',await ret([],0));
 console.log('retreat, rs=1.2                   :',await ret(['rs=1.2'],0));
 console.log('retreat, rs=1.2 + turn-and-run    :',await ret(['fl=1'],0));
 console.log('retreat, shield up, bs=0.9        :',await ret(['rs=1.8','fl=0','bs=0.9'],1));
 console.log('retreat, auto stance, bs=0.9      :',await ret(['bk=b'],0));
 await set(['bk=a','bs=1.8']);
 // не бить вдогонку: герой отходит без остановки 6 с (враг 1,45) — сколько атак начато
 const nc=async L=>{await set(L);return p.evaluate(()=>{fpDuStart();const S=__ash.S(),g=__ash.g3;S.hx=8.2;S.hy=10.5;S.px=8;S.py=10;g.snap=1;g.elog=[];let n=0,pst='',sd=1;for(let i=0;i<240;i++){const d=fpDuDbg(),dx=d.x-S.hx,dy=d.y-S.hy,l=Math.hypot(dx,dy)||1,v=1.8*.033;if(l<2.2){let x=S.hx-dx/l*v,y=S.hy-dy/l*v;if(!(fpDuFree(x,y,.3)&&x>7.4&&x<13.6&&y>7.4&&y<13.6)){x=S.hx-dy/l*v*sd;y=S.hy+dx/l*v*sd}if(fpDuFree(x,y,.3)){S.hx=x;S.hy=y;S.px=Math.floor(x);S.py=Math.floor(y)}}g.step(33);const st=fpDuDbg().st;if((st==='ent'||st==='otv')&&pst!==st)n++;pst=st}return'attacks started '+n+', strikes '+g.elog.length+' (hits '+g.elog.filter(e=>e.hit).length+')'})};
 console.log('kite cure off, hero backs away 8 s:',await nc(['kp=0']));
 console.log('kite cure on,  hero backs away 8 s:',await nc(['kp=1']));
 await set(['kp=0']);
 // толчок щитом после идеального блока
 console.log('shove after perfect block         :',await p.evaluate(()=>{fpDuStart();const S=__ash.S(),g=__ash.g3;S.hx=10.5;S.hy=11.9;S.px=10;S.py=11;g.snap=1;g.elog=[];const tap=()=>document.querySelector('#fpGh').children[1].dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true}));let t1=0,d0=0,txt='';
   for(let i=0;i<700;i++){g.step(16);const E=g.eRef;if(!t1&&E.st==='wind'&&E.t>=260){t1=1;tap()}if(t1===1&&g.elog.length&&g.elog[0].bk==='p'){t1=2;d0=Math.hypot(E.x-S.hx,E.y-S.hy);txt=document.querySelector('#fpGh').children[1].textContent;for(let k=0;k<6;k++)g.step(16);tap();for(let k=0;k<25;k++)g.step(16);return'button says "'+txt+'", enemy '+d0.toFixed(2)+' m → '+Math.hypot(E.x-S.hx,E.y-S.hy).toFixed(2)+' m, state '+E.st}}return'no perfect block: '+JSON.stringify(g.elog[0]||{})}));
 console.log(errs.join(' | ')||'no errors');await b.close()})();
