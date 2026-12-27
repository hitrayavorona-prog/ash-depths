// проверка удара: node t3s.js <сценарий> [k=v ...]   (кадры идут шагами игрового времени — g3.step)
const {chromium}=require('playwright');const OUT='SCRATCH/shots/';const SC=process.argv[2]||'strike',KV=process.argv.slice(3).filter(a=>a.includes('=')),DSF=+(process.env.DSF||1);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:430,height:860},deviceScaleFactor:DSF,hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,300))});
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&(__ash.g3.rdy||__ash.g3.err),null,{timeout:90000});await p.waitForTimeout(500);
 const set=(...L)=>p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('нет настройки '+q);e.click()}},L);
 const st=()=>p.evaluate(()=>{const d=fpDuDbg()||{},S=__ash.S(),g=__ash.g3,H=g.h,sw=H.sw3,R=g.sr;return{st:d.st,t:Math.round(d.t||0),dist:+Math.hypot((d.x||0)-S.hx,(d.y||0)-S.hy).toFixed(2),hp:d.hp,hhp:S.hero.hp,over:d.over,h:H.st,e:sw?Math.round(sw.e):-1,on:sw?sw.on:0,
   sr:R?{td:+R.td.toFixed(2),dmg:R.dmg===null?null:+R.dmg.toFixed(3),dh:R.dh&&+R.dh.toFixed(2),min:+R.min.toFixed(3),at:Math.round(R.at-R.c),h:+R.h.toFixed(2)}:null,now:Math.round(performance.now()),stop:Math.round(g.ms()-performance.now())}});
 const step=(ms,n=1)=>p.evaluate(([ms,n])=>{for(let i=0;i<n;i++)__ash.g3.step(ms)},[ms,n]);
 const shot=async(n,clip)=>{await p.screenshot({path:OUT+n+'.png',clip});};
 const place=(hx,hy)=>p.evaluate(([hx,hy])=>{fpDuStart();const S=__ash.S();S.hx=hx;S.hy=hy;S.px=Math.floor(hx);S.py=Math.floor(hy);__ash.g3.snap=1;__ash.g3.h.lx=hx;__ash.g3.h.ly=hy},[hx,hy]);
 const untilSwing=async(max=400)=>{for(let i=0;i<max;i++){const s=await st();if(s.e>=0)return s;await step(s.dist>1.75?33.3:8,1)}return null};
 if(KV.length)await set(...KV);
 if(SC==='strike'){ // один удар: кадры по времени удара
  await set('zm=n');await place(+(process.env.HX||8.2),+(process.env.HY||9.0));let s=await untilSwing();console.log('swing start',JSON.stringify(s));
  const C={417:150,550:200,650:235}[(KV.find(a=>a.startsWith('sd='))||'sd=417').slice(3)];const marks=[[40,'a_windup'],[C-45,'b_cocked'],[C-18,'c_swing'],[C+4,'d_contact'],[C+30,'e_stop'],[C+120,'f_follow'],[C+230,'g_recover'],[C+420,'h_after']];let t=s.e,tag=process.env.TAG||'s';
  for(const[m,nm]of marks){while(true){s=await st();if(s.e<0&&m<C+300)break;const el=s.now;if((s.e>=m&&s.e>=0)||(s.e<0))break;await step(Math.min(8,Math.max(2,m-s.e)),1)}await shot(tag+'_'+nm);console.log(nm,JSON.stringify(await st()))}
  for(let i=0;i<40;i++)await step(16.7,1);console.log('after',JSON.stringify(await st()))}
 if(SC==='duel'){ // полный бой шагами по 33 мс: журнал состояний Истлевшего и ударов
  await place(+(process.env.HX||10.5),+(process.env.HY||13.5));let last='',log=[],hits=0,ehits=0,hp=220,ehp=100,t0=(await st()).now;
  for(let i=0;i<1500;i++){await step(33.3,1);const s=await st();if(s.st!==last){log.push(((s.now-t0)/1000).toFixed(1)+':'+s.st);last=s.st}if(s.hhp<hp){ehits++;hp=s.hhp}if(s.hp<ehp){hits++;ehp=s.hp}if(s.over)break}
  const s=await st();console.log('duel',KV.join(' '),'| over',s.over,'| time',((s.now-t0)/1000).toFixed(1),'s | hero landed',hits,'| enemy landed',ehits,'| hero hp',s.hhp);console.log(log.join(' '))}
 if(SC==='cam'){ // камера и кнопки: герой у южной стены, герой севернее противника; свет героя вкл/выкл
  const tag=process.env.TAG||'cam';await place(10.5,13.5);await step(33,12);await shot(tag+'_start');
  await place(10.5,16.2);await step(33,45);await shot(tag+'_south');console.log('south',JSON.stringify(await st()),await p.evaluate(()=>JSON.stringify({ct:__ash.g3.ct,cz:__ash.g3.cz})));
  await place(10.5,7.0);await p.evaluate(()=>{window.__noAuto=1});let s;for(let i=0;i<200;i++){s=await st();if(s.dist<1.5)break;await step(33,1)}await shot(tag+'_enemy_south');console.log('enemy south',JSON.stringify(s))}
 console.log(errs.slice(0,8).join('\n')||'no errors');await b.close()})();
