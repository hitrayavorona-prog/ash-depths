// подготовка выпада Истлевшего в масштабе телефона: лента кадров (стоп-кадры по времени) для каждого варианта и направления
// node lunge_prep.js "<добавка к адресу, напр. lw=1>" <куда: side|down|up> [папка]  → lw_<вариант>_<куда>.png
const {chromium}=require('playwright'),{execFileSync}=require('child_process');const hash=process.argv[2]||'',dir=process.argv[3]||'side',D=(process.argv[4]||process.env.OUT||__dirname)+'/';
const TIMES=(process.env.TIMES||'0,90,200,320,440,470,540,670').split(',').map(Number); // мс от начала подготовки: 0 стойка · 90 конец отвода · 200 направление закреплено · 320 конец удержания · 440 · 470 начало рывка · 540 рывок · 670 касание
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:2,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&long'+(hash?'&'+hash:''));await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const ZM=+process.env.Z||1,DS=ZM>1?.95:2.1,V={side:[-DS,0],down:[0,-DS],up:[0,DS],diag:[-DS*.7,-DS*.7]}[dir]; // Z=2.2 — крупно, для разбора позы (не масштаб телефона)
 if(ZM>1)await p.evaluate(z=>{__c3.g3.cam.zoom=z},ZM);
 await p.evaluate(([dx,dy])=>{const W=__c3.W,H=W.hero,E=W.en[0];E.x=H.x+dx;E.y=H.y+dy;E.a=E.da=Math.atan2(-dy,-dx);E.st='guard';E.t=0;E.pause=1e9;E.k='';for(let i=0;i<40;i++){E.pause=1e9;__c3.step(1000/60)}
   E.k='t';E.fl=0;E.hold=0;E.lc=W.t+2500;E.st='otv';E.t=0;E.lk=0;window.__t0=W.t},V);
 const files=[];let now=0;for(const tm of TIMES){while(now<tm-.01){const d=Math.min(1000/60,tm-now);await p.evaluate(d=>__c3.step(d),d);now+=d}
   const s=await p.evaluate(()=>{const W=__c3.W,E=W.en[0],g=__c3.g3,v=g.v.clone().set(E.x,.9,E.y).project(g.cam),r=document.getElementById('view').getBoundingClientRect();return{st:E.st,t:Math.round(E.t),hold:Math.round(E.hold),x:r.left+(v.x+1)/2*r.width,y:r.top+(1-v.y)/2*r.height}});
   const f=D+'_lw_'+hash.replace(/[^a-z0-9]/gi,'')+dir+tm+'.png',cw=ZM>1?250:150,ch=ZM>1?290:170;await p.screenshot({path:f,clip:{x:Math.max(0,Math.min(402-cw,s.x-cw/2)),y:Math.max(0,Math.min(654-ch,s.y-ch/2-10)),width:cw,height:ch},timeout:120000});files.push(f);process.stdout.write(tm+':'+s.st+'/'+s.t+' ')}
 const out=D+'lw_'+(hash.replace(/[^a-z0-9]/gi,'')||'now')+'_'+dir+'.png';execFileSync('ffmpeg',['-y','-loglevel','error',...files.flatMap(f=>['-i',f]),'-filter_complex','hstack=inputs='+files.length,out]);for(const f of files)require('fs').unlinkSync(f);
 console.log('\n'+out,errs.join(' | ')||'без ошибок');await b.close()})();
