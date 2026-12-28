// Двуручный в ряд с обычным Истлевшим и героем — для сравнения вариантов (рост, плечи, меч, доспехи) с одного ракурса при одном свете (с «я29»).
//   node th_line.js <файл.png> [добавка, напр. hs=10] [front|game|side]
//   слева обычный Истлевший, в середине Двуручный в боевой стойке, справа герой; все смотрят на камеру.
//   front — своя камера спереди (кадр 900×620); side — она же под 42° сбоку (ближе, чтобы колонны не заслоняли); game — игровая камера в размере экрана телефона (402×654).
const {chromium}=require('playwright');(async()=>{const[O,hash='',mode='front']=process.argv.slice(2),gm=mode==='game';
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const p=await(await b.newContext({viewport:gm?{width:402,height:654}:{width:900,height:620},deviceScaleFactor:2})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&big&peace&v=12'+(hash?'&'+hash:''));await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:100000});
 await p.addStyleTag({content:'#hud,.hud,#joy,.joy,#note,.note,#top,#pad{display:none!important}'});
 const r=await p.evaluate(([mode])=>{const c=__c3,g=c.g3,W=c.W,H=W.hero,V=THREE.Vector3,rr=g.R.render.bind(g.R);g.R.render=()=>{};const T=W.en.find(e=>e.kind==='th'),R=W.en.find(e=>e.kind!=='th');
   const put=(o,x,y)=>{o.x=o.lx=o.plx=x;o.y=o.ly=o.ply=y};put(H,(T.x+R.x)/2,Math.max(T.y,R.y)+3.2);g.snap=1;for(let i=0;i<420;i++){H.hp=220;W.in.mx=W.in.my=0;c.step(1000/60)}
   const y0=12,A=Math.PI/2,set=(E,x)=>{E.x=x;E.y=y0;E.a=E.la=E.da=E.ma=A;const C=g.es.find(q=>q.ref===E);if(C){C.lx=x;C.ly=y0;C.ang=C.face=A}};set(R,9.2);set(T,10.6);put(H,12.0,y0);H.ang=H.face=A;if(g.h){g.h.lx=12.0;g.h.ly=y0;g.h.ang=g.h.face=A}g.snap=1;c.step(0);
   const q=g.cam,st=T.st+'/'+R.st;
   if(mode!=='game'){const hh=1.38,ar=900/620,a=A+(mode==='side'?-42*Math.PI/180:0),el=7*Math.PI/180,D=mode==='side'?2.6:6,P=new V(10.6,1.12,y0);q.left=-hh*ar;q.right=hh*ar;q.top=hh;q.bottom=-hh;q.zoom=1;q.near=.05;q.far=60;q.updateProjectionMatrix();q.position.set(P.x+Math.cos(a)*Math.cos(el)*D,P.y+Math.sin(el)*D,P.z+Math.sin(a)*Math.cos(el)*D);q.lookAt(P);q.updateMatrixWorld(true)}
   rr(g.sc,g.cam);const C=g.es.find(q=>q.ref===T),B=n=>new V().setFromMatrixPosition(C.root.getObjectByName('mixamorig'+n).matrixWorld),sw=C.sw,tp=sw.tip.clone().applyMatrix4(sw.n.matrixWorld),bs=sw.base.clone().applyMatrix4(sw.n.matrixWorld);
   return st+' | голова (кость) '+B('Head').y.toFixed(2)+' м, плечи '+B('LeftArm').distanceTo(B('RightArm')).toFixed(2)+' м, расчётный клинок '+tp.distanceTo(bs).toFixed(2)+' м, от правой кисти до острия '+B('RightHand').distanceTo(tp).toFixed(2)+' м'},[mode]);
 await p.screenshot({path:O,timeout:60000});console.log(r+' | '+(errs.join('|')||'без ошибок'));await b.close()})();
