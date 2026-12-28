// Двуручный: проверка рук числом. node th_grip.js <добавка к адресу> [сек боя=40]
//   идёт бой (герой бессмертен, стоит и бьёт), на каждом кадре показа считаем по состояниям ядра:
//   хват — на сколько левая кисть не дошла до рукояти, см; изгиб запястий (угол предплечье—кисть), град; локти (угол в локте), град;
//   близость предплечий и кистей к оси корпуса, см (меньше ~9 — рука в теле); скачок кистей за кадр, см; самый быстрый поворот кости руки, град/с
const {chromium}=require('playwright');(async()=>{const[hash='v=2',sec='40']=process.argv.slice(2);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const p=await(await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:1})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&long&'+hash);await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const r=await p.evaluate(sec=>{const c=__c3,g=c.g3,W=c.W,E=W.en[0],H=W.hero,V=THREE.Vector3;g.R.render=()=>{};W.cfg.immortalHero=W.cfg.immortalEnemy=true;const C=g.es[0],B=n=>C.root.getObjectByName('mixamorig'+n),wp=o=>new V().setFromMatrixPosition(o.matrixWorld),
   bn={ra:B('RightArm'),rf:B('RightForeArm'),rh:B('RightHand'),rm:B('RightHandMiddle4'),la:B('LeftArm'),lf:B('LeftForeArm'),lh:B('LeftHand'),lm:B('LeftHandMiddle4'),hp:B('Hips'),nk:B('Neck')},S={},prev={},deg=x=>x*180/Math.PI,
   ang=(a,b)=>deg(Math.acos(Math.max(-1,Math.min(1,a.clone().normalize().dot(b.clone().normalize()))))),segP=(p,a,b)=>{const ab=b.clone().sub(a),t=Math.max(0,Math.min(1,p.clone().sub(a).dot(ab)/ab.lengthSq()));return p.distanceTo(a.clone().addScaledVector(ab,t))};
  let pst='',pq={};
  for(let i=0;i<sec*60;i++){const dx=E.x-H.x,dy=E.y-H.y,d=Math.hypot(dx,dy);W.in.mx=W.in.my=0;if(d<1.25&&i%50===0)c.press();c.step(1000/60);C.root.updateMatrixWorld(true);
   const st=['ent','otv','wind','k','hit','miss'].includes(E.st)?'атака '+({'':'широкий',t:'выпад',v:'сверху'})[E.k||'']:E.st==='hurt'?'сбит':['walk','go','start'].includes(E.st)?'идёт':'стоит',q=S[st]||(S[st]={n:0,grip:0,wr:0,wl:0,er:180,el:180,body:99,jump:0,spin:0});q.n++;
   const P={};for(const k in bn)P[k]=wp(bn[k]);
   if(st!=='сбит'){const a=C.sw.base.clone().applyMatrix4(C.sw.n.matrixWorld),t=C.sw.tip.clone().applyMatrix4(C.sw.n.matrixWorld),D=t.sub(a).normalize(),cg=a.clone().addScaledVector(D,P.rh.clone().sub(a).dot(D)),tl=cg.addScaledVector(D,-.13*(C.swK||1)),lg=P.lh.clone().lerp(P.lm,.45),ax=lg.clone().sub(tl);ax.addScaledVector(D,-ax.dot(D));const gv=ax.length()*100;q.grip=Math.max(q.grip,gv);q.gs=(q.gs||0)+gv;q.gb=(q.gb||0)+(gv>6?1:0)}
   q.wr=Math.max(q.wr,ang(P.rh.clone().sub(P.rf),P.rm.clone().sub(P.rh)));q.wl=Math.max(q.wl,ang(P.lh.clone().sub(P.lf),P.lm.clone().sub(P.lh)));
   q.er=Math.min(q.er,ang(P.ra.clone().sub(P.rf),P.rh.clone().sub(P.rf)));q.el=Math.min(q.el,ang(P.la.clone().sub(P.lf),P.lh.clone().sub(P.lf)));
   for(const k of['rf','rh','lf','lh'])q.body=Math.min(q.body,segP(P[k],P.hp,P.nk)*100);
   if(pst===st){for(const k of['rh','lh']){const j=P[k].distanceTo(prev[k])*100-Math.hypot(E.x-prev.ex,E.y-prev.ey)*100;if(j>q.jump){q.jump=j;q.jw=k+' '+prev.st+'→'+E.st+':'+Math.round(E.t)+' веса '+Object.keys(C.A).filter(n=>C.A[n].a.getEffectiveWeight()>.01).map(n=>n+' '+C.A[n].a.getEffectiveWeight().toFixed(2)+'@'+C.A[n].a.time.toFixed(2)).join(',')}}for(const k of['ra','rf','la','lf']){const w=bn[k].getWorldQuaternion(new THREE.Quaternion());if(pq[k])q.spin=Math.max(q.spin,deg(w.angleTo(pq[k]))*60)}}
   for(const k of['ra','rf','la','lf'])pq[k]=bn[k].getWorldQuaternion(new THREE.Quaternion());for(const k in P)prev[k]=P[k];prev.ex=E.x;prev.ey=E.y;prev.st=E.st;pst=st}
  return Object.keys(S).map(k=>{const q=S[k];return k.padEnd(14)+' кадров '+String(q.n).padStart(4)+' | хват ср. '+((q.gs||0)/q.n).toFixed(1)+' макс. '+q.grip.toFixed(1)+' см, мимо рукояти '+Math.round(100*(q.gb||0)/q.n)+'% | запястья П '+q.wr.toFixed(0)+'° Л '+q.wl.toFixed(0)+'° | локти П '+q.er.toFixed(0)+'° Л '+q.el.toFixed(0)+'° | до оси корпуса '+q.body.toFixed(0)+' см | скачок '+q.jump.toFixed(1)+' см | поворот '+q.spin.toFixed(0)+'°/с'+(q.jw&&q.jump>8?' || скачок: '+q.jw:'')}).join('\n')},+sec);
 console.log(r);console.log(errs.join('|')||'без ошибок');await b.close()})();
