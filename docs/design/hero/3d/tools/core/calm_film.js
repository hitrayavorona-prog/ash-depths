// Большая комната и спокойное поведение: лента кадров вокруг противника. node calm_film.js <папка> <добавка> <герой x,y> [кадров=6] [шаг мс=300] [пропустить мс=0] [вырезка=150] [идти: dx,dy=0,0]
//   герой ставится в точку и (если задано) идёт в сторону dx,dy; кадры режутся вокруг первого противника (ENV WHO=1 — вокруг второго, WHO=h — вокруг героя); под лентой — состояния ядра по кадрам.
//   ENV Z=3 — плотность точек. Комната большая (#big), прогон ручной (#test).
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs');(async()=>{const[O,hash='v=2',hp='10.5,18.8',n='6',step='300',skip='0',S0='150',mv='0,0']=process.argv.slice(2),S=+S0,who=process.env.WHO||'0';fs.mkdirSync(O,{recursive:true});
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const p=await(await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:+(process.env.Z||3)})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&big&'+hash);await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const run=(ms,draw)=>p.evaluate(([ms,draw,mv,who])=>{const c=__c3,g=c.g3,W=c.W,H=W.hero,m=mv.split(',').map(Number);if(!g.rr)g.rr=g.R.render.bind(g.R);g.R.render=draw?g.rr:()=>{};
   for(let t=0;t<ms-1;t+=1000/60){W.in.mx=m[0];W.in.my=m[1];if(t+1000/60>=ms-1)g.R.render=g.rr;c.step(1000/60)}
   const E=who==='h'?H:W.en[+who]||W.en[0],v=new THREE.Vector3(E.x,.9,E.y).project(g.cam);return{x:(v.x+1)/2*402,y:(1-v.y)/2*654,st:W.en.map(E=>E.st).join(','),d:Math.hypot(W.en[0].x-H.x,W.en[0].y-H.y).toFixed(1)}},[ms,draw,mv,who]);
 await p.evaluate(hp=>{const c=__c3,H=c.W.hero,q=hp.split(',').map(Number);H.x=H.lx=H.plx=q[0];H.y=H.ly=H.ply=q[1];c.g3.snap=1},hp);
 if(+skip){const m=mv;await p.evaluate(()=>0);await (async()=>{const keep=mv;await p.evaluate(([ms])=>{const c=__c3,g=c.g3,W=c.W;if(!g.rr)g.rr=g.R.render.bind(g.R);g.R.render=()=>{};for(let t=0;t<ms;t+=1000/60){W.in.mx=W.in.my=0;c.step(1000/60)}},[+skip])})()} /* пропуск — герой стоит */const log=[];
 for(let k=0;k<+n;k++){const q=await run(+step,0);log.push(q.st+' '+q.d+'м');await p.screenshot({path:O+'/c_'+k+'.png',clip:{x:Math.max(0,Math.min(402-S,q.x-S/2)),y:Math.max(0,Math.min(654-S,q.y-S/2)),width:S,height:S},timeout:60000})}
 execFileSync('ffmpeg',['-y','-loglevel','error','-i',O+'/c_%d.png','-vf','scale=300:300,tile='+Math.min(+n,6)+'x'+Math.ceil(+n/6),O+'/sheet.png']);
 console.log(log.join(' | '));console.log(errs.join('|')||'без ошибок');await b.close()})();
