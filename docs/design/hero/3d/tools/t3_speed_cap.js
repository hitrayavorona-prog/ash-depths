// при скорости героя 2,0 / 2,4 отход от врага и ход под щитом не должны срезаться до 1,8, пока переключатели стоят на «без изменения»
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:260,height:520}})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 const set=L=>p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('no '+q);e.click()}},L);
 await set(['ih=1','ie=1','mr=0']);
 const ret=async(L,hv,tap)=>{await set(L);return p.evaluate(([hv,tap])=>{fpDuStart();const S=__ash.S(),g=__ash.g3;S.hx=10.5;S.hy=9.6;S.px=10;S.py=9;g.snap=1;for(let i=0;i<6;i++)g.step(33);const E=g.eRef;E.x=10.5;E.y=8.4;E.st='guard';E.t=0;E.pause=9e9;
   const y0=S.hy;for(let i=0;i<24;i++){if(tap&&i%20===0)document.querySelector('#fpGh').children[1].dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true}));const y=S.hy+hv*.033;S.hy=y;S.py=Math.floor(y);g.step(33)}return((S.hy-y0)/(24*.033)).toFixed(2)},[hv,tap])};
 console.log('hero 2.0, retreat            :',await ret(['v=2'],2,0));
 console.log('hero 2.4, retreat            :',await ret(['v=2.4'],2.4,0));
 console.log('hero 2.2, retreat, shield up :',await ret(['v=2.2'],2.2,1));
 console.log('hero 2.4, retreat cap 1.2    :',await ret(['v=2.4','rs=1.2'],2.4,0));
 console.log('hero 2.0, enemy 1.25 button  :',await ret(['rs=1.8','v=2','ev=1.25'],2,0));
 console.log(errs.join(' | ')||'no errors');await b.close()})();
