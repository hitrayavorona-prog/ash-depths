// попадания героя в движении: node hm.js still|chase|close|dwalk|drail [k=v…]; AUTO=1 — без ручных ударов (режим «авто»). По журналу причин g3.log
const {chromium}=require('playwright');const MODE=process.argv[2]||'still',KV=process.argv.slice(3),N=+(process.env.N||600),DUM=MODE[0]==='d';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:430,height:860},hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('no '+q);e.click()}},['q3=l',process.env.AUTO?'m=a':'m=c','ih=1','ie=1',DUM?'op=d':'op=i',...(MODE==='dwalk'?['r=2']:MODE==='drail'?['r=1']:[]),...KV]);
 await p.evaluate(D=>{if(!D)fpDuStart();const S=__ash.S();S.hx=D?9.3:10.5;S.hy=D?10.5:12.2;S.px=Math.floor(S.hx);S.py=Math.floor(S.hy);__ash.g3.snap=1;__ash.g3.log=[]},DUM);
 const all=[];let k0=0;
 for(let i=0;i<N;i+=20){const L=await p.evaluate(([i,MODE,AUTO,k0])=>{const g=__ash.g3,S=__ash.S();for(let j=0;j<20;j++){const d=fpDuDbg();
     if(d&&d.st!=='dead'&&(MODE==='chase'||MODE==='close')){const dx=d.x-S.hx,dy=d.y-S.hy,l=Math.hypot(dx,dy),stop=MODE==='close'?0:1.3;if(l>stop){const s=Math.min(l-stop+.01,.033*1.8);S.hx+=dx/l*s;S.hy+=dy/l*s}}
     g.step(33);if(!AUTO&&(i+j)%2===0)try{fpSwing(performance.now())}catch(e){}}
   g.log=g.log||[];const out=g.log.map(q=>q);return out},[i,MODE,!!process.env.AUTO]);
  for(const q of L)if(!all.some(a=>a.t===q.t&&a.why===q.why))all.push(q)}
 const land=all.filter(q=>['','far','arc','gone','busy'].includes(q.why)),hit=land.filter(q=>!q.why),far=land.filter(q=>q.why==='far'),arc=land.filter(q=>q.why==='arc'),oth=land.filter(q=>q.why==='gone'||q.why==='busy'),R=land[0]?land[0].reach:0;
 console.log((MODE+(process.env.AUTO?' auto':' tap')+' '+KV.join(' ')).padEnd(26),'| reach',R,'| strikes',land.length,'| hit',hit.length,'| far',far.length,'(of them blade cut the body, ≤1.73 m:',far.filter(q=>q.d<=1.73).length+')','| off-arc',arc.length,'| other',oth.length,'| hit dist',hit.length?Math.min(...hit.map(q=>q.d)).toFixed(2)+'–'+Math.max(...hit.map(q=>q.d)).toFixed(2):'—','| far dist',far.length?Math.min(...far.map(q=>q.d)).toFixed(2)+'–'+Math.max(...far.map(q=>q.d)).toFixed(2):'—','|',errs[0]||'no errors');
 await b.close()})();
