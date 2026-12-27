// Проба 22: насколько видимое тело выступает от «столбика» под ногами (ось зоны поражения) в сторону противника
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 const r=await p.evaluate(()=>{for(const q of ['ih=1','ie=1','mr=0']){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(e)e.click()}
  const g=__ash.g3,S=__ash.S();fpDuStart();for(let i=0;i<4;i++)g.step(33);const E=g.eRef,hx=10.5,hy=13.3,ex=12.4,ey=13.3,V=g.v.constructor,out=[];
  const fz=()=>{E.x=ex;E.y=ey;E.st='guard';E.t=0;E.pause=9e9;E.g3lc=performance.now()+9e9;E.la=E.a=Math.PI};S.hx=hx;S.hy=hy;g.snap=1;for(let i=0;i<20;i++){fz();g.step(50)}
  const N=['Hips','Spine2','Neck','Head','HeadTop_End','LeftHand','RightHand','LeftLeg','RightLeg','LeftFoot','RightFoot'];
  const rep=(C,cx,cy,dx,name)=>{C.root.updateMatrixWorld(true);const q=[];for(const n of N){const o=C.root.getObjectByName('mixamorig'+n);if(!o)continue;const w=o.getWorldPosition(new V());q.push(n+' '+((w.x-cx)*dx).toFixed(2)+'/'+(w.z-cy).toFixed(2)+'/'+w.y.toFixed(2))}out.push(name+': '+q.join(', '))};
  rep(g.e,ex,ey,-1,'Истлевший в стойке (вперёд к герою / вбок / высота)');rep(g.h,hx,hy,1,'Герой в стойке');
  // герой в миг контакта удара
  fpSwing(performance.now());for(let i=0;i<9;i++){fz();g.step(16)}rep(g.h,S.hx,S.hy,1,'Герой в миг удара');
  return out.join('\n')});console.log(r);console.log(errs.join(' | ')||'no errors');await b.close()})();
