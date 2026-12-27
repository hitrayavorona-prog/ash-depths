// сверка с записью: тот же экран (440 pt, вид 440×714), герой на пробных местах — куда на экране попадают головы героя и манекена и верх колонн
const {chromium}=require('playwright');const POS=process.argv[2].split(';').map(s=>s.split(',').map(Number));
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:440,height:776},deviceScaleFactor:1.3364,hasTouch:true})).newPage();
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`).click()}},['q3=l','op=d','m=c']);
 let i=0;for(const[x,y]of POS){const r=await p.evaluate(([x,y])=>{const g=__ash.g3,S=__ash.S();S.hx=x;S.hy=y;S.px=Math.floor(x);S.py=Math.floor(y);g.snap=1;for(let i=0;i<60;i++)g.step(33);
   const c=g.rnd?g.rnd.domElement:document.querySelector('#view canvas'),R=document.querySelector('#view').getBoundingClientRect(),P=(X,H,Z)=>{const v=g.v1.set(X,H,Z).project(g.cam);return[Math.round((v.x+1)/2*R.width+R.left),Math.round((1-v.y)/2*R.height+R.top)]};
   return{view:[Math.round(R.width),Math.round(R.height)],hero:P(x,1.9,y),dummy:P(10.5,1.6,10.5),c0:P(8.5,2.6,11.5),c1:P(12.5,2.6,11.5),d:Math.hypot(10.5-x,10.5-y)}},[x,y]);
  const k=r.c1[0]-r.c0[0];console.log('hero',x,y,'dist',r.d.toFixed(2),'| view',r.view.join('×'),'| columns',k,'px apart | hero head − dummy head, in column spacings:',((r.hero[0]-r.dummy[0])/k).toFixed(3),((r.hero[1]-r.dummy[1])/k).toFixed(3));
  await p.screenshot({path:`SCRATCH/shots/match${i++}.png`})}
 await b.close()})();
