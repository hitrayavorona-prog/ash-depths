// контактные тени и перекрытие: расстановка «герой — враг», кадр крупно. node cshot.js OUT "tag:hx,hy,ex,ey[:swing|:walk]" ... k=v
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const DS=+(process.env.DS||2),p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:DS,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 const D=process.argv[2],A=process.argv.slice(3),set=A.filter(a=>/^\w+=/.test(a)),sc=A.filter(a=>!/^\w+=/.test(a));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(set=>{for(const q of ['ih=1','ie=1','mr=0',...set]){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(e)e.click();else console.log('no '+q)}},set);
 for(const s of sc){const[tag,xy,mode]=s.split(':'),[hx,hy,ex,ey]=xy.split(',').map(Number);
  const r=await p.evaluate(([hx,hy,ex,ey,mode])=>{window.__sw=9;fpDuStart();const S=__ash.S(),g=__ash.g3;S.hx=hx;S.hy=hy;S.px=Math.floor(hx);S.py=Math.floor(hy);g.snap=1;g.log=[];for(let i=0;i<4;i++)g.step(33);
   const E=g.eRef;E.x=ex;E.y=ey;E.st='guard';E.t=0;E.pause=9e9;const fz=()=>{E.x=ex;E.y=ey;E.st='guard';E.t=0;E.pause=9e9;E.g3lc=performance.now()+9e9;E.la=E.a=Math.atan2(hy-ey,hx-ex)};for(let i=0;i<8;i++){fz();g.step(33)}fz();g.step(1);
   let ok='';if(mode==='swing'){ok=fpSwing(performance.now());for(let i=0;i<+(window.__sw||5);i++){fz();g.step(30)}}
   const cv=[...document.querySelectorAll('canvas')].sort((a,b)=>b.clientHeight-a.clientHeight)[0],H=cv.clientHeight,W=cv.clientWidth,T=cv.getBoundingClientRect().top,P=(x,z,h)=>{const v=g.h.root.position.clone().set(x,h,z).project(g.cam);return[(v.x+1)/2*W,T+(1-v.y)/2*H]};
   const L=g.log[g.log.length-1]||{};return{ok,why:L.why,d:+Math.hypot(S.hx-E.x,S.hy-E.y).toFixed(2),a:P(hx,hy,.9),b:P(ex,ey,.9)}},[hx,hy,ex,ey,mode]);
  const cx=(r.a[0]+r.b[0])/2,cy=(r.a[1]+r.b[1])/2,w=+(process.env.CW||230),h=+(process.env.CH||230);
  console.log(tag.padEnd(14),JSON.stringify(r).slice(0,160));
  await p.screenshot({path:D+'/'+tag+'.png',clip:{x:Math.max(0,Math.min(390-w,cx-w/2)),y:Math.max(0,cy-h/2),width:w,height:h},timeout:30000}).catch(e=>console.log('shot fail '+e.message.slice(0,80)))}
 console.log(errs.join(' | ')||'no errors');await b.close()})();
