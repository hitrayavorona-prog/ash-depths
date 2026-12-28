// Двуручный: осанка и хват в трёх ударах числом (с «я29»). node th_atk.js [добавка=v=2] [сек на удар=14]
//   для каждого удара (#only=s|t|v) по фазам ядра: наклон корпуса (таз→шея от вертикали), град; высота головы в долях от стойки;
//   высота таза; хват левой кисти (см от рукояти, доля кадров «мимо» >6 см); правая рука — насколько вытянута (1 = прямая); запястья.
const {chromium}=require('playwright');(async()=>{const[hash='v=2',sec='14']=process.argv.slice(2);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const out=await Promise.all(['s','t','v'].map(async kd=>{const p=await(await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:1})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));
  await p.goto('http://localhost:8377/3d-core.html#test&long&only='+kd+'&'+hash);await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:100000});
  return await p.evaluate(([sec,kd])=>{const c=__c3,g=c.g3,W=c.W,E=W.en[0],H=W.hero,V=THREE.Vector3;g.R.render=()=>{};W.cfg.immortalHero=W.cfg.immortalEnemy=true;const C=g.es[0],B=n=>C.root.getObjectByName('mixamorig'+n),wp=o=>new V().setFromMatrixPosition(o.matrixWorld),deg=x=>x*180/Math.PI,
    bn={ra:B('RightArm'),rf:B('RightForeArm'),rh:B('RightHand'),rm:B('RightHandMiddle4'),la:B('LeftArm'),lf:B('LeftForeArm'),lh:B('LeftHand'),lm:B('LeftHandMiddle4'),hp:B('Hips'),nk:B('Neck'),hd:B('Head')},S={},ord=[],
    ang=(a,b)=>deg(Math.acos(Math.max(-1,Math.min(1,a.clone().normalize().dot(b.clone().normalize())))));let h0=0,n0=0,pst='';
   for(let i=0;i<sec*60;i++){W.in.mx=W.in.my=0;c.step(1000/60);C.root.updateMatrixWorld(true);const P={};for(const k in bn)P[k]=wp(bn[k]);
    if(E.st==='guard'&&E.t>500){h0+=P.hd.y;n0++}
    const atk=['ent','otv','wind','k','hit','miss'].includes(E.st),st=atk?E.st:E.st==='guard'&&E.t<400&&['hit','miss','back'].includes(pst)?'возврат':null;if(E.st!=='guard')pst=E.st;if(!st)continue;
    const q=S[st]||(ord.push(st),S[st]={n:0,ln:0,ls:0,hd:9,hp:9,gm:0,gs:0,gb:0,rr:0,wr:0,wl:0});q.n++;
    const up=P.nk.clone().sub(P.hp),ln=ang(up,new V(0,1,0));q.ln=Math.max(q.ln,ln);q.ls+=ln;q.hd=Math.min(q.hd,P.hd.y);q.hp=Math.min(q.hp,P.hp.y);
    const a=C.sw.base.clone().applyMatrix4(C.sw.n.matrixWorld),t=C.sw.tip.clone().applyMatrix4(C.sw.n.matrixWorld),D=t.sub(a).normalize(),cg=a.clone().addScaledVector(D,P.rh.clone().sub(a).dot(D)),tl=cg.addScaledVector(D,-.13*(C.swK||1)),lg=P.lh.clone().lerp(P.lm,.45),ax=lg.clone().sub(tl);ax.addScaledVector(D,-ax.dot(D));const gv=ax.length()*100;q.gm=Math.max(q.gm,gv);q.gs+=gv;q.gb+=gv>6?1:0;
    q.rr=Math.max(q.rr,P.ra.distanceTo(P.rh)/(P.ra.distanceTo(P.rf)+P.rf.distanceTo(P.rh)));q.wr=Math.max(q.wr,ang(P.rh.clone().sub(P.rf),P.rm.clone().sub(P.rh)));q.wl=Math.max(q.wl,ang(P.lh.clone().sub(P.lf),P.lm.clone().sub(P.lh)))}
   h0=n0?h0/n0:1.6;return '== '+({s:'широкий',t:'выпад',v:'сверху'})[kd]+' (голова в стойке '+h0.toFixed(2)+' м)\n'+ord.map(k=>{const q=S[k];return '  '+k.padEnd(8)+' кадров '+String(q.n).padStart(4)+' | наклон ср. '+(q.ls/q.n).toFixed(0).padStart(2)+'° макс. '+q.ln.toFixed(0).padStart(2)+'° | голова не ниже '+Math.round(100*q.hd/h0)+'% | таз '+q.hp.toFixed(2)+' м | левая: ср. '+(q.gs/q.n).toFixed(1)+' макс. '+q.gm.toFixed(0)+' см, мимо '+Math.round(100*q.gb/q.n)+'% | правая вытянута до '+q.rr.toFixed(2)+' | запястья П '+q.wr.toFixed(0)+'° Л '+q.wl.toFixed(0)+'°'}).join('\n')},[+sec,kd])}));
 console.log(out.join('\n'));console.log(errs.join('|')||'без ошибок');await b.close()})();
