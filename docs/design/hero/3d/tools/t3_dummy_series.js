// манекен: серия одинаковых ударов с одного места. node dum.js "x,y" [n] [k=v ...]
const {chromium}=require('playwright');const POS=(process.argv[2]||'9.85,10.5').split(';').map(s=>s.split(',').map(Number)),N=+(process.argv[3]||20),KV=process.argv.slice(4);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:430,height:860},hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('no '+q);e.click()}},['q3=l','op=d','m=c',...KV]);
 for(const[hx,hy]of POS){await p.evaluate(([x,y])=>{const S=__ash.S();S.hx=x;S.hy=y;S.px=Math.floor(x);S.py=Math.floor(y);__ash.g3.snap=1},[hx,hy]);
  for(let i=0;i<20;i++)await p.evaluate(()=>__ash.g3.step(33));
  const out=[];
  for(let k=0;k<N;k++){const r0=await p.evaluate(()=>{const g=__ash.g3,S=__ash.S(),d=fpDbg(),n0=g.fx().length;let ok;try{ok=fpSwing(performance.now())}catch(e){ok='ERR '+e.message}return{ok,miss:d.miss,ref:d.cnt.ref,sw:d.cnt.sw,t:performance.now(),hx:S.hx,hy:S.hy}});
   let txt='',ms=0,h=0,sr=null,ang=0;
   for(let i=0;i<34;i++){const r=await p.evaluate(t=>{const g=__ash.g3;g.step(33);const F=g.fx(),w=F.filter(f=>f.k==='hsw'&&f.t0>=t-1).pop(),m=F.filter(f=>f.k==='mtxt'&&f.t0>=t-1).map(f=>f.t).join(',');return{ms:w?w.ms|0:-1,h:w&&w.h?w.h[0]|0:0,m,sr:g.sr,ang:g.h.ang}},r0.t);
    if(r.m)txt=r.m;if(r.ms>ms)ms=r.ms;if(r.h)h=r.h;if(r.sr&&r.sr.t0>=r0.t-1)sr=r.sr;if(i===5)ang=r.ang}
   const d1=await p.evaluate(()=>{const d=fpDbg(),S=__ash.S();return{miss:d.miss,ref:d.cnt.ref,sw:d.cnt.sw,hx:S.hx,hy:S.hy}});
   out.push({k,ok:r0.ok,swing:d1.sw-r0.sw,refused:d1.ref-r0.ref,miss:d1.miss-r0.miss,ms,contact:h,txt,face:Math.round(ang*180/Math.PI),blade:sr?[sr.dmg,sr.min,sr.td]:null,pos:[+d1.hx.toFixed(2),+d1.hy.toFixed(2)]})}
  const hit=out.filter(o=>o.txt).length;console.log('hero',hx,hy,'dist',Math.hypot(10.5-hx,10.5-hy).toFixed(2),'| swings',out.filter(o=>o.swing).length,'| damage',hit,'| miss',out.filter(o=>o.miss).length,'| refused',out.filter(o=>o.refused).length);
  for(const o of out.slice(0,process.env.ALL?99:4))console.log('  ',JSON.stringify(o))}
 console.log(errs[0]||'no errors');await b.close()})();
