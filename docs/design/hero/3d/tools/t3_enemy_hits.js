// проба попаданий Истлевшего по герою: node ehit.js still|strafe|back|close|fight|side [k=v ...] — по каждому его удару: дистанция, угол героя от закреплённого направления, исход и причина промаха
const {chromium}=require('playwright');const MODE=process.argv[2]||'still',KV=process.argv.slice(3),N=+(process.env.N||900);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:430,height:860},hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('no '+q);e.click()}},['q3=l','m=c','ih=1','ie=1',...KV]);
 await p.evaluate(()=>{fpDuStart();const S=__ash.S();S.hx=10.5;S.hy=12.2;S.px=10;S.py=12;__ash.g3.snap=1;window.__sd=1});
 const rows=[];let pc=0,minD=9;var shots=0;
 for(let i=0;i<N;i++){const r=await p.evaluate(([i,MODE])=>{const g=__ash.g3,S=__ash.S(),W=x=>{x%=2*Math.PI;return x>Math.PI?x-2*Math.PI:x<-Math.PI?x+2*Math.PI:x};let d=fpDuDbg();
   const dx=d.x-S.hx,dy=d.y-S.hy,l=Math.hypot(dx,dy)||1,v=1.8*.033,go=(mx,my)=>{const x=S.hx+mx,y=S.hy+my;if(fpDuFree(x,y,.3)&&x>7.4&&x<13.6&&y>7.4&&y<13.6){S.hx=x;S.hy=y;S.px=Math.floor(x);S.py=Math.floor(y);return 1}return 0};let mv=0;
   if(MODE==='strafe'&&l<2.4){mv=go(-dy/l*v*__sd,dx/l*v*__sd);if(!mv){__sd=-__sd}}
   if(MODE==='back'&&l<2){mv=go(-dx/l*v,-dy/l*v);if(!mv)mv=go(-dy/l*v*__sd,dx/l*v*__sd)}
   if(MODE==='close'&&l>.62){const s=Math.min(l-.6,v);mv=go(dx/l*s,dy/l*s)}
   if(MODE==='side'&&d.st==='wind'&&d.lk){mv=go(-dy/l*v,dx/l*v)}
   const pre={hx:S.hx,hy:S.hy,ex:d.x,ey:d.y,st:d.st,n:d.c.eh+d.c.em};
   g.step(33);if(MODE==='fight'&&i%3===0)try{fpSwing(performance.now())}catch(e){}
   d=fpDuDbg();const n=d.c.eh+d.c.em;let row=null;
   if(n>pre.n){const ddx=pre.hx-pre.ex,ddy=pre.hy-pre.ey;row={d:Math.hypot(ddx,ddy),da:Math.abs(W(Math.atan2(ddy,ddx)-d.la))*180/Math.PI,hit:d.st==='k'?null:null,eh:d.c.eh,em:d.c.em,mv}}
   return{row,l:Math.hypot(d.x-S.hx,d.y-S.hy),eh:d.c.eh}},[i,MODE]);
  if(r.l<minD)minD=r.l;if(r.row){r.row.hit=r.row.eh>pc?1:0;pc=r.row.eh;rows.push(r.row);if(process.env.SHOT&&!r.row.hit&&(shots=(typeof shots==='undefined'?0:shots)+1)<=3){await p.evaluate(()=>__ash.g3.step(40));await p.screenshot({path:'SCRATCH/shots/emiss'+shots+'.png'})}}}
 const n=rows.length,hit=rows.filter(q=>q.hit).length;
 console.log(MODE,KV.join(' '),'| enemy strikes',n,'| hit',hit,'| miss',n-hit,'| closest',minD.toFixed(2),'|',errs[0]||'no errors');
 for(const q of rows.filter(q=>!q.hit))console.log('  MISS dist',q.d.toFixed(2),'angle',q.da.toFixed(0)+'°',q.d>1.6?'FAR':q.da>25?'ANGLE':'?');
 const H=rows.filter(q=>q.hit);if(H.length)console.log('  hits: dist',Math.min(...H.map(q=>q.d)).toFixed(2)+'–'+Math.max(...H.map(q=>q.d)).toFixed(2),'angle up to',Math.max(...H.map(q=>q.da)).toFixed(0)+'°');
 await b.close()})();
