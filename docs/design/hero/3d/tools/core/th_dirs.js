// Двуручный идёт в четырёх направлениях (к камере, от камеры, влево, вправо) — лист кадров с игровой камеры.
// node th_dirs.js <папка> <добавка к адресу, напр. v=2&gw=a&peace> [кадров в ряду=4] [шаг мс=230] [пропустить мс=1500] [вырезка, точек=200]
//   D=1 — «палач» волочит меч всё время, D=2.6 — поднимает меч ближе 2,6 м (вместо 4,2) (для съёмки: герой рядом, иначе противник за краем экрана); ONE=1…4 — только одно направление (лист в ряд по 6); Z=3 — плотность точек; H=1 — показывать героя (по умолчанию скрыт). Ряды: к камере, от камеры, влево, вправо.
const {chromium}=require('playwright'),{execFileSync}=require('child_process');(async()=>{const[O,hash,n='4',dt='230',skip='1500',sz='200']=process.argv.slice(2);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const p=await(await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:+(process.env.Z||3)})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,200))});
 await p.goto('http://localhost:8377/3d-core.html#test&long&'+hash);await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const DIRS=[[10.5,7.4,10.5,11.5],[10.5,15.6,10.5,11.5],[14.6,11.5,10.5,11.5],[6.4,11.5,10.5,11.5]],out=[];let k=0;
 for(const d of process.env.ONE?[DIRS[+process.env.ONE-1]]:DIRS){await p.evaluate(([d,skip,HID,DR])=>{const c=__c3,W=c.W,E=W.en[0],H=W.hero,g=c.g3,R=g.R,rr=R.render;W.cfg.immortalHero=true;if(HID&&!g._hid){g._hid=1;const hr=g.h.root;hr.visible=false;Object.defineProperty(hr,'visible',{get:()=>false,set(){}})}
   if(DR==='1')g.gpR={R:-1,R2:0};else if(+DR)g.gpR={R:+DR,R2:+DR+.8};E.x=d[0];E.y=d[1];H.x=H.lx=H.plx=d[2];H.y=H.ly=H.ply=d[3];E.a=E.da=E.ma=Math.atan2(d[3]-d[1],d[2]-d[0]);E.st='idle';E.t=0;E.kb=null;const C=g.es[0];C.du=C.dgT=C.dtp=null;
   R.render=()=>{};for(let t=0;t<skip;t+=1000/60)c.step(1000/60);R.render=rr;c.step(0)},[d,+skip,process.env.H!=='1',process.env.D||'']);
  for(let i=0;i<+n;i++){k++;const q=await p.evaluate(()=>{const c=__c3,g=c.g3,E=c.W.en[0],v=g.v.clone().set(E.x,.95,E.y).project(g.cam),el=g.R.domElement.getBoundingClientRect(),C=g.es[0];return{x:el.left+(v.x+1)/2*el.width,y:el.top+(1-v.y)/2*el.height,s:E.st+(C.du!=null?':'+C.du.toFixed(1):'')}});out.push(q.s);
   const S=+sz;await p.screenshot({path:O+'/d_'+k+'.png',clip:{x:Math.max(0,Math.min(402-S,q.x-S/2)),y:Math.max(0,Math.min(654-S,q.y-S/2)),width:S,height:S},timeout:120000});
   await p.evaluate(dt=>{for(let t=0;t<dt-1e-6;t+=1000/60)__c3.step(1000/60)},+dt)}}
 console.log(out.join(' '),'|',errs.join('|')||'без ошибок');await b.close();
 execFileSync('ffmpeg',['-y','-loglevel','error','-start_number','1','-i',O+'/d_%d.png','-vf','scale=300:300,tile='+(process.env.ONE?Math.min(+n,6)+'x'+Math.ceil(+n/6):n+'x4'),'-frames:v','1',O+'/sheet.png'])})();
