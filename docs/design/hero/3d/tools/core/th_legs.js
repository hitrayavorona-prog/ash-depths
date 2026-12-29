// Ноги Двуручного в атаках числом (с «я33»): ширина постановки ступней и перенос веса по состояниям.
//   node th_legs.js [добавка=v=2&only=s]
//   расст — между голеностопами, м (для сравнения: длина ноги от таза до стопы ≈ 1,0 м, ширина плеч 0,46 м);
//   вес — где таз между ступнями вдоль линии удара: 0 — над задней ступнёй, 1 — над передней, вне 0…1 — таз вынесен за опору;
//   таз — высота, м; скольж — сдвиг опорной (нижней) ступни по полу за кадр, см.
const {chromium}=require('playwright');(async()=>{const hash=process.argv[2]||'v=2&only=s';const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&long&'+hash);await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:100000});
 const r=await p.evaluate(()=>{const c=__c3,g=c.g3,W=c.W,C=g.es[0],E=W.en[0],R=g.R;R.render=()=>{};W.cfg.immortalHero=true;W.cfg.immortalEnemy=true;const B=n=>C.root.getObjectByName('mixamorig'+n),P=o=>new THREE.Vector3().setFromMatrixPosition(o.matrixWorld),lf=B('LeftFoot'),rf=B('RightFoot'),hp=B('Hips');
  const S={};let pl=null,pr=null,n=0;for(let i=0;i<2400&&n<3;i++){const s0=E.st;c.step(1000/60);c.step(0);C.root.updateMatrixWorld(true);if(/^otv|^ent/.test(E.st)&&!/^otv|^ent/.test(s0))n++;if(!n||n>2)continue;
   const L=P(lf),Rr=P(rf),H=P(hp),fw=new THREE.Vector3(Math.cos(C.ang),0,Math.sin(C.ang)),d=Math.hypot(L.x-Rr.x,L.z-Rr.z),lfw=(L.x-H.x)*fw.x+(L.z-H.z)*fw.z,rfw=(Rr.x-H.x)*fw.x+(Rr.z-H.z)*fw.z,bk=Math.min(lfw,rfw),ft=Math.max(lfw,rfw),wt=ft-bk>.05?(0-bk)/(ft-bk):.5;
   const lat=Math.abs((L.x-Rr.x)*-fw.z+(L.z-Rr.z)*fw.x);let sl=0;if(pl){const low=L.y<Rr.y?[L,pl]:[Rr,pr];sl=Math.hypot(low[0].x-low[1].x,low[0].z-low[1].z)*100}pl=L;pr=Rr;
   const k=E.st.replace(/^(wind|k|hit|miss|guard)[tv]$/,'$1');const o=S[k]||(S[k]={n:0,d:0,dm:0,w0:9,w1:-9,ws:0,h0:9,h1:0,lat:0,sl:0,fw:0});o.n++;o.d+=d;o.dm=Math.max(o.dm,d);o.w0=Math.min(o.w0,wt);o.w1=Math.max(o.w1,wt);o.ws+=wt;o.h0=Math.min(o.h0,H.y);o.h1=Math.max(o.h1,H.y);o.lat=Math.max(o.lat,lat);o.sl=Math.max(o.sl,sl);o.fw=Math.max(o.fw,ft-bk)}
  return S});
 for(const k in r){const o=r[k];console.log(k.padEnd(7),'кадров',String(o.n).padStart(4),'| расст ср.',(o.d/o.n).toFixed(2),'макс.',o.dm.toFixed(2),'(вдоль удара до',o.fw.toFixed(2)+', поперёк до',o.lat.toFixed(2)+')','| вес ср.',(o.ws/o.n).toFixed(2),'от',o.w0.toFixed(2),'до',o.w1.toFixed(2),'| таз',o.h0.toFixed(2)+'…'+o.h1.toFixed(2),'| скольж до',o.sl.toFixed(1),'см/кадр')}
 console.log(errs.join('|')||'без ошибок');await b.close()})();
