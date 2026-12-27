// запись владельца 2026-12-27: у правой стены герой «впритык», а промах «далеко: 1,92 м». Та же расстановка у стены и посреди комнаты, в трёх направлениях
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 const D=process.argv[2];
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(()=>{for(const q of ['ih=1','ie=1','mr=1']){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(e)e.click()}});
 const one=async(tag,hx,hy,ex,ey)=>{const r=await p.evaluate(([hx,hy,ex,ey])=>{fpDuStart();const S=__ash.S(),g=__ash.g3;S.hx=hx;S.hy=hy;S.px=Math.floor(hx);S.py=Math.floor(hy);g.snap=1;g.log=[];for(let i=0;i<4;i++)g.step(33);
   const E=g.eRef;E.x=ex;E.y=ey;E.st='guard';E.t=0;E.pause=9e9;E.la=Math.atan2(hy-ey,hx-ex);for(let i=0;i<3;i++)g.step(33);
   const ok=fpSwing(performance.now());for(let i=0;i<5;i++)g.step(33);
   const P=(o,h)=>{const v=o.root.position.clone();v.y=h;v.project(g.cam||g.camera);return[Math.round((v.x+1)/2*innerWidth),Math.round((1-v.y)/2*innerHeight)]};let px=null;try{px={hf:P(g.h,0),hh:P(g.h,1.75),ef:P(g.e,0),eh:P(g.e,1.75)}}catch(e){px=''+e}
   const L=g.log[g.log.length-1]||{};return{ok,why:L.why,d:L.d,real:+Math.hypot(S.hx-E.x,S.hy-E.y).toFixed(3),hero:[+S.hx.toFixed(2),+S.hy.toFixed(2)],model:[+g.h.root.position.x.toFixed(2),+g.h.root.position.z.toFixed(2)],emodel:[+g.e.root.position.x.toFixed(2),+g.e.root.position.z.toFixed(2)],px}},[hx,hy,ex,ey]);
  console.log(tag.padEnd(34),JSON.stringify(r));await p.screenshot({path:D+'/'+tag.replace(/\W+/g,'_')+'.png',timeout:20000}).catch(()=>console.log('shot fail'))};
 await one('wall_enemy_below_1.92',13.25,7.8,13.05,9.71);
 await one('open_enemy_below_1.92',10.5,9.0,10.3,10.91);
 await one('open_enemy_side_1.92',9.6,10.6,11.52,10.6);
 await one('open_enemy_above_1.92',10.5,11.6,10.5,9.68);
 await one('open_enemy_below_1.70',10.5,9.0,10.5,10.70);
 console.log(errs.join(' | ')||'no errors');await b.close()})();
