// Состояния «Двуручного» вблизи, с любой стороны: патруль (меч за спиной) → заметил → достаёт меч → боевая стойка → боевая походка.
// node th_states.js <папка> <с какой стороны смотреть, градусы: 0 спереди, 90 слева от него, 180 сзади, 270 справа> [добавка=v=2&peace] [шаг мс=150] [кадров извлечения=10]
//   камера своя (кружит вокруг противника на высоте игровой), комната большая, прогон ручной. Кадры: 2 патруля, извлечение, 2 стойки/походки. ENV W=8 — ещё 8 кадров боевой походки (герой отходит, противник идёт следом). Лента: <папка>/sheet.png
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs');(async()=>{const[O,phi='0',hash='v=2&peace',step='150',nd='10']=process.argv.slice(2);fs.mkdirSync(O,{recursive:true});
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const p=await(await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:1})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&big&'+hash);await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const run=(ms,hero,mv)=>p.evaluate(([ms,hero,mv,phi])=>{const c=__c3,g=c.g3,W=c.W,H=W.hero,E=W.en[0];if(!g.rr)g.rr=g.R.render.bind(g.R);g.R.render=()=>{};
   if(hero){const a=E.da;H.x=H.lx=H.plx=E.x+Math.cos(a)*hero;H.y=H.ly=H.ply=E.y+Math.sin(a)*hero;g.snap=1}
   for(let t=0;t<ms-1;t+=1000/60){W.in.mx=mv?Math.cos(E.da)*mv:0;W.in.my=mv?Math.sin(E.da)*mv:0;c.step(1000/60)}c.step(0);
   const a=E.da+phi*Math.PI/180;const q=g.cam;q.left=-1.05;q.right=1.05;q.top=1.71;q.bottom=-1.71;q.zoom=1;q.updateProjectionMatrix();q.position.set(E.x+Math.cos(a)*6,6.2,E.y+Math.sin(a)*6);q.lookAt(E.x,1.0,E.y);q.updateMatrixWorld(true);g.rr(g.sc,g.cam);
   return E.st+(E.armed?'':'·без меча')+' '+Math.round(E.dr||0)},[ms,hero,mv,+phi]);
 const log=[];let k=0;const shot=async q=>{log.push(q);await p.screenshot({path:O+'/c_'+(k++)+'.png',timeout:60000})};
 await p.evaluate(()=>{const H=__c3.W.hero;H.x=H.lx=H.plx=10.5;H.y=H.ly=H.ply=20.5});
 await shot(await run(600));await shot(await run(1400));
 await shot(await run(+step,3.6));for(let i=1;i<+nd;i++)await shot(await run(+step));
 await shot(await run(2600));await shot(await run(500,0,1));await shot(await run(350,0,1));for(let i=0;i<+(process.env.W||0);i++)await shot(await run(140,0,1));
 execFileSync('ffmpeg',['-y','-loglevel','error','-i',O+'/c_%d.png','-vf','crop=402:560:0:40,scale=268:374,tile='+Math.ceil(k/2)+'x2',O+'/sheet.png']);
 console.log(log.join(' | '));console.log(errs.join('|')||'без ошибок');await b.close()})();
