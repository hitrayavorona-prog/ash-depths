// «плёнка» атаки с игровой камеры в настоящем темпе: кадры через равные промежутки игрового времени, как их увидит игрок. node film.js <папка> <добавка> <вид атаки: v|s|t> <сколько кадров> <шаг, мс> [side]
// герой стоит на месте (для выпада — пятится); снимки <папка>/f_<N>.png и сведения о каждом кадре в выводе
const {chromium}=require('playwright');(async()=>{const[O,hash,kind,n,dt,side]=process.argv.slice(2);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const p=await(await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:2})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&long&'+hash);await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const k=kind==='s'?'':kind;
 const ok=await p.evaluate(([k,side])=>{const c=__c3,R=c.g3.R,rr=R.render;R.render=()=>{};let seen=0;for(let i=0;i<4000;i++){const W=c.W,E=W.en[0],H=W.hero;W.in.mx=0;W.in.my=k==='t'?1:0;
   if(side&&i===120){H.x=E.x+1.1;H.y=E.y;H.lx=H.plx=H.x;H.ly=H.ply=H.y}
   c.step(1000/120);const atk=E.st==='ent'||E.st==='otv'||E.st==='wind';if(i>300&&atk&&E.k===k&&E.st!=='wind'&&E.t<20){seen++;if(seen>=2){R.render=rr;return 1}}}R.render=rr;return 0},[k,!!side]);
 if(!ok){console.log('атака не началась');await b.close();return}
 const info=[];for(let i=0;i<+n;i++){const s=await p.evaluate(([dt,k,first])=>{const c=__c3,R=c.g3.R,rr=R.render;R.render=()=>{};if(!first)for(let j=0;j<dt/5;j++){c.W.in.mx=0;c.W.in.my=k==='t'?1:0;c.step(5)}R.render=rr;c.step(0);const E=c.W.en[0];return E.st+':'+Math.round(E.t)},[+dt,k,i===0]);info.push(s);await p.screenshot({path:O+'/f_'+(i+1)+'.png',timeout:120000})}
 console.log(info.join(' '));console.log(errs.join('|')||'без ошибок');await b.close()})();
