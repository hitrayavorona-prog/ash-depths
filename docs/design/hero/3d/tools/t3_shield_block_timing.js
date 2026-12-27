// блок щитом: тап за TAP мс до конца замаха → что записала логика
const {chromium}=require('playwright');const KV=process.argv.slice(2);(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:260,height:520},hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/vibrate|Audio/.test(m.text()))errs.push(m.text().slice(0,200))});
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('no '+q);e.click()}},['q3=l','m=c','ie=1','mr=0',...KV]);
 const out=[];
 for(const lead of (process.env.LEADS||'900,600,420,340,250,150,60,-40').split(',').map(Number)){
  const r=await p.evaluate(lead=>{fpDuStart();const S=__ash.S(),g=__ash.g3;S.hx=10.5;S.hy=11.9;S.px=10;S.py=11;S.hero.hp=220;g.snap=1;g.elog=[];let tapped=0,tt=0,st0='';const seq=[];
   const tap=()=>{const e=document.querySelector('#fpGh').children[1];e.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true}))};
   for(let i=0;i<700;i++){g.step(16);const E=g.eRef;if(!E)continue;
     // время до логического конца замаха (контакт по клинку — ещё ~60 мс позже): ent/otv + wind 460
     let left=null;if(E.st==='wind')left=460-E.t;else if(E.st==='otv')left=460+90-E.t;else if(E.st==='ent')left=460+((E.ent[2]-1)*78+90)-E.t;
     if(!tapped&&left!==null&&left<=lead){tapped=1;tap()}
     if(!tapped&&lead<0&&E.st==='k'&&E.t>=-lead){tapped=1;tap()}
     if(g.elog.length&&g.elog[0].bm!=null&&(E.st==='guard'||E.st==='hurt'||E.st==='walk'))break}
   const e=g.elog[0]||{};return[lead,e.hit?'HIT':'miss',e.why||'-',e.bk||'-',S.hero.hp,'blade',e.bm]},lead);out.push(r.join(' '))}
 console.log(out.join('\n'));console.log(errs[0]||'no errors');await b.close()})();
