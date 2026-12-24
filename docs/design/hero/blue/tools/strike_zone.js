// Замер в настоящей игре: как близко герой подходит к манекену и как выглядит манекен точка в точку (для сверки клинка с зоной попадания)
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await(await b.newContext({viewport:{width:430,height:932},deviceScaleFactor:1})).newPage();
await p.goto('file:///home/user/ash-depths/index.html#test');await p.waitForTimeout(300);
await p.evaluate(()=>{newRun();document.getElementById('title').hidden=true;['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);admOpen()});await p.click('#adm [data-a=trial]');await p.waitForTimeout(900);
const R=await p.evaluate(async()=>{let q=null;window.requestAnimationFrame=f=>(q=f,0);await new Promise(r=>setTimeout(r,150));let T=performance.now();performance.now=()=>T;const step=k=>{for(let i=0;i<k;i++){T+=1000/60;const f=q;f(T)}};
 const S=__ash.S(),m=__ash.mv(),n=S.obj.findIndex(o=>o&&o.k==='mon'),o=S.obj[n],W=__ash.WH()[0],mx=n%W+.5,my=((n/W)|0)+.5,cv=document.querySelector('#view canvas');
 const put=(x,y)=>{S.hx=x;S.hy=y;S.px=x|0;S.py=y|0};const near=[];
 for(let dy=-0.8;dy<=0.801;dy+=0.1){put(mx-2.2,my+dy);m.x=1;m.y=0;step(150);m.x=0;step(5);near.push([+dy.toFixed(1),+(S.hx-mx).toFixed(3),+(S.hy-my).toFixed(3)])}
 put(mx-3.5,my+2.2);step(90);const cm=__ash.cam(),sx=Math.round((mx-1.5)*cm.CS-cm.camX),sy=Math.round((my-2)*cm.CS-cm.camY);
 const grab=()=>{const c=document.createElement('canvas');c.width=3*cm.CS;c.height=3.5*cm.CS;c.getContext('2d').drawImage(cv,sx,sy,c.width,c.height,0,0,c.width,c.height);return c.toDataURL()};
 const A=grab();S.obj[n]=null;step(3);const B=grab();S.obj[n]=o;return{near,A,B,CS:cm.CS,dpr:cv.width/cv.clientWidth,reach:1.45}});
for(const k of['A','B'])fs.writeFileSync(__dirname+'/'+k+'.png',Buffer.from(R[k].split(',')[1],'base64'));delete R.A;delete R.B;fs.writeFileSync(__dirname+'/zone.json',JSON.stringify(R));console.log(JSON.stringify(R));await b.close()})()
