// автоатака и ручной удар меряют одной меркой: манекен на заданной дистанции, режим Auto — начинает ли герой бить и попадает ли
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:430,height:860},hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 for(const [rg,x] of [['1.6',9.0],['1.6',8.95],['1.6',8.84],['1.39',9.0],['1.39',9.2]]){
  await p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('no '+q);e.click()}},['q3=l','op=d','m=a','rg='+rg]);
  const r=await p.evaluate(x=>{const S=__ash.S();S.hx=x;S.hy=10.5;S.px=Math.floor(x);S.py=10;const g=__ash.g3;for(let i=0;i<150;i++)g.step(33);return document.querySelector('#fpB p').textContent.slice(0,40)},x);
  console.log('reach',rg,'dist',(10.5-x).toFixed(2),'|',r)}
 console.log(errs[0]||'no errors');await b.close()})();
