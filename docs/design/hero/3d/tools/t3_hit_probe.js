// проба регистрации попаданий: node hitp.js still|chase [k=v ...] — режим Tap, герой бьёт при первой возможности; по каждому замаху: дистанция в начале и в миг контакта, состояние противника, исход
const {chromium}=require('playwright');const MODE=process.argv[2]||'still',KV=process.argv.slice(3);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:430,height:860},hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('no '+q);e.click()}},['q3=l','m=c','ih=1',...KV]);
 const rows=[];let over=0;
 for(let round=0;round<3;round++){await p.evaluate(()=>{fpDuStart();const S=__ash.S();S.hx=10.5;S.hy=12.2;S.px=10;S.py=12;__ash.g3.snap=1});
  const seen={};
  for(let i=0;i<700;i++){const r=await p.evaluate(([i,MODE,NOSW])=>{const g=__ash.g3,S=__ash.S();let d=fpDuDbg()||{};
    if(MODE==='chase'&&d.st!=='dead'){const dx=d.x-S.hx,dy=d.y-S.hy,l=Math.hypot(dx,dy);if(l>.75){const s=Math.min(l-.7,.033*2.2);S.hx+=dx/l*s;S.hy+=dy/l*s}}
    g.step(33);if(i%3===0&&!NOSW)try{fpSwing(performance.now())}catch(e){}
    d=fpDuDbg()||{};const now=performance.now(),F=g.fx().filter(f=>f.k==='hsw').map(f=>({t0:Math.round(f.t0),ms:f.ms|0,h:f.h?1:0}));
    return{now,st:d.st,dist:Math.hypot(d.x-S.hx,d.y-S.hy),hh:d.c?d.c.hh:0,hp:d.hp,over:d.over,F}},[i,MODE,!!process.env.NOSW]);
   for(const f of r.F){let q=seen[f.t0];if(!q){q=seen[f.t0]={t0:f.t0,d0:r.dist,st0:r.st,hh0:r.hh,round};rows.push(q)}q.ms=f.ms;q.h=f.h;if(!q.done&&r.now>=f.t0+260){q.done=1;q.d1=r.dist;q.st1=r.st;q.hit=r.hh>q.hh0?1:0}
     if(q.dc===undefined&&r.now>=f.t0+150){q.dc=r.dist;q.stc=r.st}}
   if(r.over){over++;break}}}
 const n=rows.length,hit=rows.filter(q=>q.hit).length,ms=rows.filter(q=>q.ms).length,lost=rows.filter(q=>q.done&&!q.hit&&!q.ms).length;
 console.log(MODE,KV.join(' '),'| swings',n,'| hit',hit,'| miss(flag)',ms,'| no result',lost,'|',errs[0]||'no errors');
 for(const q of rows.filter(q=>!q.hit))console.log(' NOHIT r'+q.round,'start',q.d0.toFixed(2),q.st0,'| at contact',(q.dc||0).toFixed(2),q.stc,'| ms',q.ms);
 await b.close()})();
