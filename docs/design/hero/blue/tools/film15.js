const OUT=process.argv[3],FILE=process.argv[2];const {chromium}=require('playwright'),fs=require('fs');(async()=>{fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch();const p=await(await b.newContext({viewport:{width:430,height:760},deviceScaleFactor:3})).newPage();
await p.goto('file://'+FILE+'#test');await p.waitForTimeout(300);
await p.evaluate(()=>{newRun();document.getElementById('title').hidden=true;['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);admOpen()});await p.click('#adm [data-a=trial]');await p.waitForTimeout(500);
await p.evaluate(async()=>{window.T=performance.now();window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,60));performance.now=()=>window.T});
let gi=0;for(const[g,v,nm]of[['wide',+process.argv[5]||2,'Широкий']]){await p.click(`#fpB [data-k=g][data-v=${g}]`);await p.click(`#fpB [data-k=v][data-v="${v}"]`);
 for(const d of (process.argv[4]||"3").split(",").map(Number)){const r=await p.evaluate(([v,nm,g,d])=>{const S=__ash.S(),cv=document.querySelector('#view canvas'),ctx=cv.getContext('2d'),t=['вправо','вниз-вправо','лицом','вниз-влево','влево','вверх-влево','спиной','вверх-вправо'][d],a=d*Math.PI/4,R=[],c=document.createElement('canvas');c.width=270;c.height=250;const q=c.getContext('2d'),CS=__ash.cam().CS,h=CS/2;
  S.hx=10;S.hy=10;T+=1000;fpHeroDraw(0,0);
  let on=0,pv=0,n=0;for(let i=0;n<144&&i<600;i++){T+=1000/60;S.hx+=Math.cos(a)*v/60;S.hy+=Math.sin(a)*v/60;if(!on){fpHeroDraw(60,60);const f=fpDbg().ph;if(i>60&&f<pv)on=1;pv=f;if(!on)continue}
   ctx.setTransform(3,0,0,3,0,0);ctx.fillStyle='#5b4636';ctx.fillRect(0,0,430,300);ctx.fillStyle='#7d6550';for(let x=-1;x<9;x++)for(let y=-1;y<9;y++)ctx.fillRect(x*h-(S.hx*CS)%h,y*h-(S.hy*CS)%h,2,2);fpHeroDraw(60,60);
   if(n++>=0){const z=fpDbg();q.drawImage(cv,115,125,270,220,0,30,270,220);q.fillStyle='#17120e';q.fillRect(0,0,270,30);q.fillStyle=z.g===g?'#a09078':'#f0e2c4';q.font='bold 17px sans-serif';q.fillText(nm+' '+t+(z.g===g?' (старый)':''),6,21);R.push(c.toDataURL('image/jpeg',.93))}}return R},[v,nm,g,d]);
  r.forEach((u,i)=>fs.writeFileSync(`${OUT}/${gi}${d}-${i}.jpg`,Buffer.from(u.split(',')[1],'base64')))}gi++}await b.close()})()
