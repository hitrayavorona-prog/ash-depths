// Проба 19: враг влетает выпадом в удар героя (запись владельца: «далеко 1,80», а через 0,05 с враг внутри дуги). Герой бьёт с разным опозданием после начала выпада.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(()=>{for(const q of ['ih=1','ie=1','mr=0']){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(e)e.click()}});
 const D0=+(process.env.D||1.8);let hit=0,thru=0,n=0;const rows=[];
 for(let off=+(process.env.O0||300);off<=+(process.env.O1||640);off+=40){const r=await p.evaluate(([off,D0])=>{const g=__ash.g3,S=__ash.S();fpDuStart();for(let i=0;i<12;i++)g.step(100);const E=g.eRef,hx=11.6,hy=13.3;S.hx=hx;S.hy=hy;S.px=Math.floor(hx);S.py=Math.floor(hy);g.snap=1;
   E.x=hx-D0;E.y=hy;E.st='walk';E.t=0;E.pause=0;E.g3fl=1;E.g3lc=0;E.la=E.a=0;E.hp=100;g.log=[];g.sr=null;let t=0,sw=0,st0='',d_at=0,dmin=9;const hp0=E.m?E.m.hp:E.hp;
   for(let i=0;i<70;i++){g.step(15);t+=15;if(!st0&&E.g3k==='t')st0=t;if(st0&&!sw&&t-st0>=off){sw=1;d_at=Math.hypot(S.hx-E.x,S.hy-E.y);fpSwing(performance.now())}dmin=Math.min(dmin,Math.hypot(S.hx-E.x,S.hy-E.y))}
   const L=g.log[g.log.length-1]||{},R=g.sr||{};return{k:E.g3k,why:L.why,d:L.d,gap:L.gap,srmin:R.min==null?9:+R.min.toFixed(2),d_at:+d_at.toFixed(2),dmin:+dmin.toFixed(2),n:g.log.length}},[off,D0]);
  n++;const h=r.why==='';if(h)hit++;if(!h&&r.srmin<.25)thru++;rows.push(`${off}:${h?'HIT':'miss'} d${r.d} live${r.srmin}${r.gap!=null?' gap'+r.gap:''}`)}
 console.log(`враг с ${D0} м, выпад | герой попал ${hit}/${n} | клинок прошёл сквозь тело без урона ${thru}`);if(process.env.ROWS)console.log(rows.join(' | '));console.log(errs.join(' | ')||'no errors');await b.close()})();
