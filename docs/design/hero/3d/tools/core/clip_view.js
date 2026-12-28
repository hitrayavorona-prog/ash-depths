// просмотр одного движения Истлевшего как есть, с игровой камеры: node clip_view.js <папка> <имя движения> <поворот фигуры, градусы> <времена через запятую> [добавка к адресу]
// героя прячет; фигуру можно повернуть (0 — лицом к герою, 90 — в профиль). Снимки: <папка>/c_<N>.png
const {chromium}=require('playwright');(async()=>{const[O,clip,rot,ts,hash]=process.argv.slice(2);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const p=await(await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:2})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&long&'+(hash||'v=1'));await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const ok=await p.evaluate(([clip,rot])=>{const c=__c3,g=c.g3,R=g.R,rr=R.render,C=g.es[0];if(!C.A[clip])return Object.keys(C.A).join(',');g.h.root.visible=false;const E=c.W.en[0];E.pause=9e9;window.__cv={t:0};
  R.render=function(s,cam){for(const n in C.A)C.A[n].a.setEffectiveWeight(n===clip?1:0);C.A[clip].a.time=window.__cv.t;C.mx.update(0);C.root.rotation.y+=rot*Math.PI/180;C.root.updateMatrixWorld(true);return rr.call(R,s,cam)};return''},[clip,+rot]);
 if(ok){console.log('нет движения; есть:',ok);await b.close();return}
 let i=0;for(const t of ts.split(',')){i++;await p.evaluate(t=>{window.__cv.t=t;__c3.step(0)},+t);await p.screenshot({path:O+'/c_'+i+'.png',timeout:120000})}
 console.log('снимков',i,errs.join('|')||'без ошибок');await b.close()})();
