// Двуручный: диагностика стойки крупным планом. node th_diag.js <папка> [добавка=v=2&peace] [что: stance|patrol|cam|hands|walk|turn|after|atk|atkg]
//   stance — стоит в боевой стойке: спереди, под 45°, сбоку (слева и справа от него), сзади, с игровой камеры + хват обеих кистей крупно с четырёх сторон;
//   patrol — патруль с мечом за спиной, шесть сторон;
//   cam — игровая камера: противник выше героя на экране, слева, ниже, справа;
//   hands — каждая кисть крупно с шести сторон (сначала правая, потом левая);
//   walk — 6 кадров боевой походки сбоку и 3 спереди; turn — герой обходит его по кругу, 6 кадров под 45°; after — возврат после удара (без #peace), 8 кадров через 100 мс от конца удара.
//   atk — один удар по фазам сбоку (добавка с only=s|t|v, без peace): замах ×3, удар, контакт ×2, возврат ×2; atkg — то же с игровой камеры.
//   Камера своя, ортогональная; герой и колонны не скрываются, кроме героя на крупных планах. Лист: <папка>/sheet.png
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs');(async()=>{const[O,hash='v=2&peace',what='stance']=process.argv.slice(2);fs.mkdirSync(O,{recursive:true});
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const p=await(await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:2})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&big&'+hash);await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 await p.addStyleTag({content:'#hud,.hud,#joy,.joy,#note,.note{display:none!important}'});
 const run=(ms,o)=>p.evaluate(([ms,o])=>{const c=__c3,g=c.g3,W=c.W,H=W.hero,E=W.en[0],V=THREE.Vector3;if(!g.rr){g.rr=g.R.render.bind(g.R);g.c0={l:g.cam.left,r:g.cam.right,t:g.cam.top,b:g.cam.bottom,z:g.cam.zoom,n:g.cam.near,f:g.cam.far}}g.R.render=()=>{};
   if(o.hero){const a=E.da+(o.ha||0);H.x=H.lx=H.plx=E.x+Math.cos(a)*o.hero;H.y=H.ly=H.ply=E.y+Math.sin(a)*o.hero;g.snap=1}
   for(let t=0;t<ms-1;t+=1000/60){H.hp=220;const a=o.orb?Math.atan2(H.y-E.y,H.x-E.x)+Math.PI/2:E.da;W.in.mx=o.mv?Math.cos(a)*o.mv:0;W.in.my=o.mv?Math.sin(a)*o.mv:0;if(o.hit&&c.press)c.press();c.step(1000/60)}c.step(0);
   const q=g.cam;if(g.h&&g.h.root)g.h.root.visible=!o.hide;
   if(o.game){q.left=g.c0.l;q.right=g.c0.r;q.top=g.c0.t;q.bottom=g.c0.b;q.zoom=g.c0.z;q.near=g.c0.n;q.far=g.c0.f;q.updateProjectionMatrix();c.step(0);g.rr(g.sc,g.cam);return E.st}
   const C=g.es.find(x=>x.ref===E)||g.es[0];C.root.updateMatrixWorld(true);let T=new V(E.x,1.05,E.y);if(typeof o.grip==='string')T=new V().setFromMatrixPosition(C.root.getObjectByName('mixamorig'+o.grip).matrixWorld).add(new V().setFromMatrixPosition(C.root.getObjectByName('mixamorig'+o.grip+'Middle4').matrixWorld)).multiplyScalar(.5);else if(o.grip){const a=new V().setFromMatrixPosition(C.root.getObjectByName('mixamorigRightHand').matrixWorld),b2=new V().setFromMatrixPosition(C.root.getObjectByName('mixamorigLeftHand').matrixWorld);T=a.add(b2).multiplyScalar(.5)}
   const hh=o.hh||1.25,ar=402/654,a=E.da+o.phi*Math.PI/180,el=(o.el==null?12:o.el)*Math.PI/180,D=3;q.left=-hh*ar;q.right=hh*ar;q.top=hh;q.bottom=-hh;q.zoom=1;q.near=.05;q.far=40;q.updateProjectionMatrix();
   q.position.set(T.x+Math.cos(a)*Math.cos(el)*D,T.y+Math.sin(el)*D,T.z+Math.sin(a)*Math.cos(el)*D);q.lookAt(T);q.updateMatrixWorld(true);g.rr(g.sc,g.cam);return E.st},[ms,o]);
 let k=0;const log=[],shot=async(s)=>{log.push(s);await p.screenshot({path:O+'/c_'+(k++)+'.png',timeout:60000})};
 await p.evaluate(()=>{const H=__c3.W.hero;H.x=H.lx=H.plx=10.5;H.y=H.ly=H.ply=20.5});
 let cols=6;if(what==='patrol'){await run(1500,{phi:0});for(const a of[0,-90,180,90,135,-135])await shot(await run(200,{phi:a,hide:1}))}else{await run(300,{hero:3.6,phi:0});await run(4500,{phi:0})}
 if(what==='patrol'){}else if(what==='stance'){for(const a of[0,-45,-90,90,180])await shot(await run(0,{phi:a,hide:1}));await shot(await run(0,{game:1}));
   for(const a of[0,-90,90,180,-45,45])await shot(await run(0,{phi:a,grip:1,hh:.3,el:a===0||a===180?25:10,hide:1}))}
 else if(what==='hands'){for(const hn of['RightHand','LeftHand'])for(const a of[0,-90,180,90,-45,135])await shot(await run(0,{phi:a,grip:hn,hh:.17,el:a%180?8:30,hide:1}))}
 else if(what==='cam'){for(const a of[0,90,180,270]){await run(300,{hero:2.4,ha:a*Math.PI/180,game:1});await shot(await run(1500,{game:1}))}cols=4}
 else if(what==='walk'){for(let i=0;i<6;i++)await shot(await run(i?150:800,{mv:1,phi:-90,hide:1}));for(let i=0;i<3;i++)await shot(await run(150,{mv:1,phi:0,hide:1}));for(let i=0;i<3;i++)await shot(await run(150,{mv:1,game:1}))}
 else if(what==='turn'){for(let i=0;i<6;i++)await shot(await run(i?350:500,{mv:1,orb:1,phi:-45,hide:1}))}
 else if(what==='atk'||what==='atkg'){const o=what==='atk'?{phi:-70,el:6,hide:1,hh:1.35}:{game:1},K=[['wind',60],['wind',250],['wind',430],['k',40],['hit|miss',30],['hit|miss',160],['guard',120],['guard',420]];const seek=(sts,tm,first)=>p.evaluate(([sts,tm,first])=>{const c=__c3,W=c.W,E=W.en[0],H=W.hero;__c3.g3.R.render=()=>{};let ps=E.st,go=!first;for(let i=0;i<2400;i++){H.hp=220;W.in.mx=W.in.my=0;c.step(1000/60);if(E.st==='wind'&&ps!=='wind')go=1;ps=E.st;if(go&&sts.includes(E.st)&&E.t>=tm)return E.st+':'+Math.round(E.t)}return 'нет'},[sts,tm,first]);
   for(let j=0;j<K.length;j++){const r=await seek(K[j][0].split('|'),K[j][1],!j);await run(0,o);await shot(r)}cols=8}
 else if(what==='after'){let n=0;for(let i=0;i<600&&n<8;i++){const s=await run(i&&n?100:17,{phi:-60,hide:1});if(n||s==='hit'||s==='miss'){if(!n)for(let j=0;j<40;j++){const s2=await run(17,{phi:-60,hide:1});if(s2!=='hit'&&s2!=='miss'&&s2!=='k')break}await shot(s);n++}}cols=4}
 execFileSync('ffmpeg',['-y','-loglevel','error','-i',O+'/c_%d.png','-vf','scale=402:654,tile='+cols+'x'+Math.ceil(k/cols),O+'/sheet.png']);
 console.log(log.join(' ')+' | '+(errs.join('|')||'без ошибок'));await b.close()})();
