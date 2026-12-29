// «плёнка» Двуручного с игровой камеры: вырезка вокруг него, кадры через равный шаг времени боя.
// node th_film.js <папка> <что: stance|walk|s|t|v> <кадров> <шаг мс> [добавка, по умолчанию v=2] [пропустить мс] [размер вырезки, точек экрана]
//   s — широкий удар, t — выпад, v — удар сверху: съёмка с начала атаки (герой бессмертен и стоит)
//   M='{"roughness":.5,"metalness":.6,"envMapIntensity":.9,"lx":.05}' — пробные свойства материала доспеха (с «я33»)
//   Z=4 — крупнее (плотность точек); H=0 — героя не рисовать (чтобы не заслонял)
// снимки <папка>/x_<N>.png и лист <папка>/sheet.png; в выводе — состояние ядра на каждом кадре
const {chromium}=require('playwright'),{execFileSync}=require('child_process');(async()=>{const[O,what,n,dt,hash='v=2',skip='0',sz='210']=process.argv.slice(2);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const p=await(await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:+(process.env.Z||2)})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,200))});
 await p.goto('http://localhost:8377/3d-core.html#test&long&'+hash);await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const ok=await p.evaluate(([what,skip,HID])=>{const c=__c3,W=c.W,E=W.en[0],R=c.g3.R,rr=R.render;W.cfg.immortalHero=true;if(HID){c.g3.h.root.visible=false;const hr=c.g3.h.root;Object.defineProperty(hr,'visible',{get:()=>false,set(){}})}R.render=()=>{};let i=0;const st=()=>c.step(1000/60);
  if(what==='stance'){for(;i<6;i++)st()}else if(what==='walk'){for(;i<110;i++)st()}
  else{E.cf=Object.assign({},E.cf,{vert:what==='v'?1:0});for(;i<3000;i++){if(what==='t'&&(E.st==='walk'||E.st==='guard'||E.st==='go'))E.fl=1;const s0=E.st;st();if((E.st==='otv'||E.st==='ent')&&s0!=='otv'&&s0!=='ent'&&E.k===(what==='s'?'':what))break}if(i>=3000){R.render=rr;return'атака не началась'}}
  for(let t=0;t<+skip;t+=1000/60)st();R.render=rr;c.step(0);return''},[what,skip,process.env.H==='0']);
 if(ok){console.log(ok);await b.close();return}
 if(process.env.M)await p.evaluate(M=>{const g=__c3.g3;for(const C of g.es){const m=C.am&&C.am.material;if(!m)continue;m.envMap=g.env;for(const k in M){if(k==='lx')m.userData.lx=M[k];else if(k==='color')m.color.set(M[k]);else m[k]=M[k]}m.needsUpdate=true}__c3.step(0)},JSON.parse(process.env.M));
 const out=[];for(let i=1;i<=+n;i++){const q=await p.evaluate(()=>{const c=__c3,g=c.g3,E=c.W.en[0],v=g.v.clone().set(E.x,.95,E.y).project(g.cam),el=g.R.domElement.getBoundingClientRect();return{x:el.left+(v.x+1)/2*el.width,y:el.top+(1-v.y)/2*el.height,s:E.st+(E.k||'s')+':'+Math.round(E.t)}});out.push(q.s);
  const S=+sz;await p.screenshot({path:O+'/x_'+i+'.png',clip:{x:Math.max(0,Math.min(402-S,q.x-S/2)),y:Math.max(0,Math.min(654-S,q.y-S/2)),width:S,height:S},timeout:120000});
  await p.evaluate(dt=>{for(let t=0;t<dt-1e-6;t+=1000/60)__c3.step(1000/60)},+dt)}
 console.log(out.join(' '),'|',errs.join('|')||'без ошибок');await b.close();
 const cols=Math.min(6,+n);execFileSync('ffmpeg',['-y','-loglevel','error','-start_number','1','-i',O+'/x_%d.png','-vf','scale=300:300,tile='+cols+'x'+Math.ceil(+n/cols),'-frames:v','1',O+'/sheet.png'])})();
