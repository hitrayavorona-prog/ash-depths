// карта охвата клинка Истлевшего: в миг закрепления направления герой переносится в точку (угол от направления удара, расстояние); что решила логика и как близко прошёл клинок
const {chromium}=require('playwright');const KV=process.argv.slice(2),RS=(process.env.RS||'0.9,1.2,1.5').split(',').map(Number),TH=(process.env.TH||'-90,-75,-60,-45,-30,-15,0,15,30,45,60,75,90').split(',').map(Number);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:260,height:520},hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`).click()}},['q3=l','m=c','ih=1','ie=1','mr=0',...KV]);
 await p.evaluate(()=>{fpDuStart();const S=__ash.S();S.hx=10.5;S.hy=11.6;S.px=10;S.py=11;__ash.g3.snap=1;__ash.g3.elog=[]});
 for(const r of RS){const row=[];for(const th of TH){const q=await p.evaluate(([r,th])=>{const g=__ash.g3,S=__ash.S(),put=(x,y)=>{S.hx=x;S.hy=y;S.px=Math.floor(x);S.py=Math.floor(y)};const n0=g.elog.length;let moved=0;
    for(let i=0;i<400;i++){const d=fpDuDbg();if(!moved&&d.st==='wind'&&d.lk){const a=d.la+th*Math.PI/180;put(d.x+Math.cos(a)*r,d.y+Math.sin(a)*r);moved=1}
      g.step(16);const L=g.elog;if(L.length>n0&&L[L.length-1].bm!=null){const e=L[L.length-1],d2=fpDuDbg();put(d2.x+Math.cos(d2.a)*1.2,d2.y+Math.sin(d2.a)*1.2);for(let k=0;k<4;k++)g.step(16);return e}}return null},[r,th]);
   row.push(q?(q.hit?'H':'.')+(q.bm<=.3?'#':q.bm<=.45?'+':' ')+q.bm.toFixed(2)+'@'+q.d.toFixed(2)+'/'+q.a:'  ?  ')}
  console.log('r '+r.toFixed(2)+' |',row.join(' | '))}
 console.log('angle  |',TH.map(t=>String(t).padStart(6)).join(' | '));console.log('H = damage by the rule, . = no damage; # = blade within 0.30 m of hero axis (cuts the body), + = within 0.45; number = closest blade distance, m');console.log(errs[0]||'no errors');await b.close()})();
