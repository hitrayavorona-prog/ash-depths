// Независимый аудит регистрации попаданий героя (сборка п21): клинок НА ЭКРАНЕ (кости модели после смешивания движений) против клинка В РАСЧЁТЕ УРОНА (таблица g3HTab + положение и поворот героя)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 const MODE=process.argv[2]||'dev',SEED=+(process.argv[3]||1),SECS=+(process.argv[4]||40);
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(()=>{for(const q of ['ih=1','ie=1','mr=0','m=b']){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(e)e.click()}fpDuStart();const g=__ash.g3;for(let i=0;i<4;i++)g.step(33);
  // клинок по таблице в мире — тем же способом, что расчёт урона
  window.__tab=()=>{const S=__ash.S(),C=g.h,w=C.sw3,L=g.htab();if(!w||!L)return null;const e=w.e;if(e<L.e0||e>L.e1)return null;const x=(e-L.e0)/2.5,i0=Math.min(L.length-2,Math.floor(x)),u=x-i0,A=L[i0],B=L[i0+1],v=j=>A[j]+(B[j]-A[j])*u,c=Math.cos(C.ang),s=Math.sin(C.ang);
    return{e,b:[S.hx+v(0)*c-v(2)*s,v(1),S.hy+v(0)*s+v(2)*c],t:[S.hx+v(3)*c-v(5)*s,v(4),S.hy+v(3)*s+v(5)*c]}};
  window.__dev=()=>{const T=__tab();if(!T||!g.bl)return null;const d=(a,q)=>Math.hypot(a[0]-q.x,a[1]-q.y,a[2]-q.z);return{e:T.e,b:d(T.b,g.bl[0]),t:d(T.t,g.bl[1])}};
  window.__to=(x,y)=>{const S=__ash.S();S.hx=x;S.hy=y;S.px=Math.floor(x);S.py=Math.floor(y)}});
 if(MODE==='dev'){const r=await p.evaluate(()=>{const g=__ash.g3,S=__ash.S(),E=g.eRef,out=[];const ex=11.9,ey=13.3;const fz=()=>{E.x=ex;E.y=ey;E.st='guard';E.t=0;E.pause=9e9;E.g3lc=performance.now()+9e9;E.la=E.a=Math.PI;E.kb=null};
   const run=(name,ms,pre)=>{__to(10.2,13.3);g.snap=1;for(let i=0;i<3;i++){fz();g.step(400)}for(let i=0;i<6;i++){fz();g.step(33)}if(pre)pre();fpSwing(performance.now());let mb=0,mt=0,n=0,at=0;for(let i=0;i<Math.ceil(260/ms);i++){fz();g.step(ms);const q=__dev();if(q){n++;if(q.t>mt){mt=q.t;at=q.e}if(q.b>mb)mb=q.b}}
     out.push(`${name}: кадров в окне ${n}, расхождение остриё ${(mt*100).toFixed(1)} см (на ${Math.round(at)} мс), рукоять ${(mb*100).toFixed(1)} см`)};
   run('с места, кадр 16 мс',16);run('с места, кадр 33 мс',33);
   run('с шага (шёл к врагу и сразу ударил)',16,()=>{for(let i=0;i<12;i++){fz();__to(S.hx+.033,S.hy);g.step(16)}});
   run('с шага вбок',16,()=>{for(let i=0;i<12;i++){fz();__to(S.hx,S.hy+.033);g.step(16)}});
   run('с отхода (шёл от врага)',16,()=>{for(let i=0;i<12;i++){fz();__to(S.hx-.033,S.hy);g.step(16)}});
   run('спиной к врагу (разворот 180°)',16,()=>{g.h.ang=Math.PI;g.h.face=Math.PI;for(let i=0;i<1;i++){g.step(1)}g.h.ang=Math.PI});
   for(const age of [0,60,150,300])run(`через ${age} мс после пропущенного удара (качнуло)`,16,()=>{g.h.fz={t:0,k:.8,dx:-1,dy:0,s:1};for(let t=0;t<age;t+=16){fz();g.step(16)}});
   // дуга против настоящего пути острия
   const L=g.htab();let r0=9,r1=0,y0=9,y1=0,a0=9,a1=-9;for(const q of L){const r=Math.hypot(q[3],q[5]),a=Math.atan2(q[5],q[3])*180/Math.PI;r0=Math.min(r0,r);r1=Math.max(r1,r);y0=Math.min(y0,q[4]);y1=Math.max(y1,q[4]);a0=Math.min(a0,a);a1=Math.max(a1,a)}
   const fa=L[0],la=L[L.length-1];out.push(`путь острия в окне урона: удаление от оси героя ${r0.toFixed(2)}…${r1.toFixed(2)} м, высота ${y0.toFixed(2)}…${y1.toFixed(2)} м, углы ${a0.toFixed(0)}…${a1.toFixed(0)}° от взгляда (начало окна: ${Math.hypot(fa[3],fa[5]).toFixed(2)} м под ${(Math.atan2(fa[5],fa[3])*180/Math.PI).toFixed(0)}°, конец: ${Math.hypot(la[3],la[5]).toFixed(2)} м под ${(Math.atan2(la[5],la[3])*180/Math.PI).toFixed(0)}°); дуга рисуется радиусом ${L.rm.toFixed(2)} м по полу, ±${(L.aw*180/Math.PI).toFixed(0)}° вокруг ${(L.ac*180/Math.PI).toFixed(0)}°`);
   // по углам: настоящее удаление острия на каждом угле
   const byA={};for(const q of L){const a=Math.round(Math.atan2(q[5],q[3])*180/Math.PI/15)*15;const r=Math.hypot(q[3],q[5]);byA[a]=Math.max(byA[a]||0,r)}out.push('остриё по углам (угол°: удаление м): '+Object.keys(byA).map(Number).sort((x,y)=>x-y).map(a=>a+':'+byA[a].toFixed(2)).join(' '));
   return out.join('\n')});console.log(r)}
 if(MODE==='duel'){const r=await p.evaluate(([SEED,SECS])=>{const g=__ash.g3,S=__ash.S();fpDuStart();for(let i=0;i<4;i++)g.step(33);const E=g.eRef;let s=SEED*9973;const rnd=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;
   const seg=(p1,q1,x,z)=>{let m=9;for(let k=0;k<=12;k++){const y=.45+1.2*k/12;for(let j=0;j<=12;j++){const u=j/12,px=p1[0]+(q1[0]-p1[0])*u,py=p1[1]+(q1[1]-p1[1])*u,pz=p1[2]+(q1[2]-p1[2])*u,d=Math.hypot(px-x,py-y,pz-z);if(d<m)m=d}}return m};
   const R=[];let cur=null,prev=null,goal=null,wait=0,n0=0,t=0;g.log=[];
   for(let i=0;i<SECS*1000/16;i++){t+=16;const d=Math.hypot(E.x-S.hx,E.y-S.hy);
     if(wait>0)wait-=16;else if(!goal){const a=rnd()*Math.PI*2,r=1.0+rnd()*1.5;goal=[E.x+Math.cos(a)*r,E.y+Math.sin(a)*r,rnd()<.5?1:0]}
     if(goal&&wait<=0){const dx=goal[0]-S.hx,dy=goal[1]-S.hy,l=Math.hypot(dx,dy),st=2*.016;if(l<st||!fpDuFree(S.hx+dx/l*st,S.hy+dy/l*st,.3)){if(goal[2]||l<st){fpSwing(performance.now());wait=260+rnd()*500}goal=null}else __to(S.hx+dx/l*st,S.hy+dy/l*st)}
     g.step(16);
     const w=g.h.sw3;if(w&&g.bl){if(!cur||cur.t0!==w.t0){cur={t0:w.t0,live:9,sub:9,dv:0,fl:g.h.fz?1:0,ex:E.st};prev=null}
       const B=[g.bl[0].x,g.bl[0].y,g.bl[0].z],T=[g.bl[1].x,g.bl[1].y,g.bl[1].z];const L=g.htab();
       if(L&&w.e>=L.e0-1&&w.e<=L.e1+17){cur.live=Math.min(cur.live,seg(B,T,E.x,E.y));if(prev)for(let k=1;k<8;k++){const u=k/8,b2=B.map((v,j)=>prev.B[j]+(v-prev.B[j])*u),t2=T.map((v,j)=>prev.T[j]+(v-prev.T[j])*u),ex=prev.ex+(E.x-prev.ex)*u,ey=prev.ey+(E.y-prev.ey)*u;cur.sub=Math.min(cur.sub,seg(b2,t2,ex,ey))}cur.sub=Math.min(cur.sub,cur.live);const q=__dev();if(q&&q.t>cur.dv){cur.dv=q.t;const C=g.h,hh=C.fz;cur.info=`e${Math.round(w.e)} fz:${hh?hh.t.toFixed(2)+'/k'+hh.k:'-'} корень-логика ${(Math.hypot(C.root.position.x-S.hx,C.root.position.z-S.hy)*100).toFixed(0)}см поворот ${((C.root.rotation.y+C.ang)*180/Math.PI).toFixed(0)}° st:${C.st} веса:${Object.keys(C.A).filter(n=>C.A[n].w>.03).map(n=>n+C.A[n].w.toFixed(2)).join(',')} hp:${S.hp}`}{const C=g.h;cur.ro=Math.max(cur.ro||0,Math.hypot(C.root.position.x-S.hx,C.root.position.z-S.hy));cur.eo=Math.max(cur.eo||0,Math.hypot(g.e.root.position.x-E.x,g.e.root.position.z-E.y))}if(g.h.fz)cur.fl=1}
       prev={B,T,ex:E.x,ey:E.y}}
     while(n0<g.log.length){const L=g.log[n0++];if((L.why===''||L.why==='far'||L.why==='arc')&&cur){R.push({hit:L.why==='',why:L.why,d:L.d,bm:L.bm,live:+cur.live.toFixed(3),sub:+cur.sub.toFixed(3),dv:+cur.dv.toFixed(3),info:cur.info,ro:cur.ro,eo:cur.eo,fl:cur.fl,ex:cur.ex,wall:Math.min(S.hx-6,15-S.hx,S.hy-6,17-S.hy)<1.2?1:0})}}}
   const hit=R.filter(q=>q.hit),mis=R.filter(q=>!q.hit);
   const A=mis.filter(q=>q.sub<=.30),B=hit.filter(q=>q.sub>.36),C=R.filter(q=>q.dv>.05);
   const f=q=>`${q.hit?'попал':'мимо'} d${q.d} расчёт ${q.bm} экран ${q.sub} расх.${(q.dv*100).toFixed(0)}см${q.fl?' качнуло':''}${q.wall?' у стены':''} враг:${q.ex}`;
   return[`ударов ${R.length}: попал ${hit.length}, мимо ${mis.length} (у стен ${R.filter(q=>q.wall).length}, враг в движении ${R.filter(q=>q.ex==='walk'||q.ex==='ent'||q.ex==='go').length})`,
     `на экране клинок прошёл по телу (≤0,30 м), а урона нет: ${A.length}${A.length?' → '+A.slice(0,4).map(f).join(' ; '):''}`,
     `урон есть, а на экране клинок до тела не дошёл (>0,36 м): ${B.length}${B.length?' → '+B.slice(0,4).map(f).join(' ; '):''}`,
     `клинок на экране и в расчёте разошлись больше 5 см: ${C.length}${C.length?' → '+C.slice(0,4).map(f).join(' ; '):''}`,
     `промахи: зазор клинка до тела по расчёту ${mis.map(q=>(q.bm-.3).toFixed(2)).sort().join(' ')}`,
     `модель против логики в окне удара: герой до ${(Math.max(0,...R.map(q=>q.ro||0))*100).toFixed(0)} см, враг до ${(Math.max(0,...R.map(q=>q.eo||0))*100).toFixed(0)} см (типично враг ${(R.map(q=>q.eo||0).sort()[R.length>>1]*100||0).toFixed(0)} см)`,'подробно о расхождениях: '+C.slice(0,5).map(q=>q.info).join(' || '),`наибольшее расхождение экран/расчёт за бой: ${(Math.max(0,...R.map(q=>q.dv))*100).toFixed(1)} см`].join('\n')},[SEED,SECS]);console.log(r)}
 console.log(errs.join(' | ')||'no errors');await b.close()})();
