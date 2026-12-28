// исходное движение Двуручного как есть, крупно, своей камерой сбоку (с «я30»): node clip_side.js <файл.png> <имя движения, напр. th_slash2> <времена через запятую> [угол камеры к взгляду бойца, град = 90]
//   без слоя рук и осанки: только купленные ключи (таз идёт как в движении). Меч остаётся в правой кисти как есть. Кадры склеиваются в одну ленту.
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs');(async()=>{const[O,clip,ts,ang='90']=process.argv.slice(2),T=ts.split(',').map(Number);
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const p=await(await b.newContext({viewport:{width:420,height:480},deviceScaleFactor:1})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&big&peace&v=2');await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:100000});
 await p.addStyleTag({content:'#hud,.hud,#joy,.joy,#note,.note,#top,#pad,#bar{display:none!important}'});
 const ok=await p.evaluate(([clip,ang])=>{const c=__c3,g=c.g3,C=g.es[0],E=c.W.en[0],V=THREE.Vector3;if(!C.A[clip])return Object.keys(C.A).join(',');const rr=g.R.render.bind(g.R);g.R.render=()=>{};c.step(0);g.h.root.visible=false;
   const a=E.a+ang*Math.PI/180,P=new V(E.x+Math.cos(E.a)*.5,1.1,E.y+Math.sin(E.a)*.5),q=g.cam,hh=1.45,ar=420/480;q.left=-hh*ar;q.right=hh*ar;q.top=hh;q.bottom=-hh;q.zoom=1;q.near=.05;q.far=60;q.updateProjectionMatrix();q.position.set(P.x+Math.cos(a)*2.3,P.y+.3,P.z+Math.sin(a)*2.3);q.lookAt(P);q.updateMatrixWorld(true);
   window.__show=t=>{for(const n in C.A){C.A[n].a.setEffectiveWeight(n===clip?1:0);C.A[n].a.enabled=true}C.A[clip].a.time=Math.min(C.A[clip].d-.01,t);C.mx.update(0);C.root.updateMatrixWorld(true);rr(g.sc,g.cam)};return 'ok '+C.A[clip].d.toFixed(2)},[clip,+ang]);
 if(!/^ok/.test(ok)){console.log('нет движения; есть: '+ok);await b.close();return}
 const tmp=O+'.tmp';fs.mkdirSync(tmp,{recursive:true});const fl=[];for(let i=0;i<T.length;i++){await p.evaluate(t=>__show(t),T[i]);const f=tmp+'/f'+String(i).padStart(2,'0')+'.png';await p.screenshot({path:f});fl.push(f)}
 execFileSync('ffmpeg',['-v','error','-y'].concat(...fl.map(f=>['-i',f]),['-filter_complex',fl.map((_,i)=>'['+i+']').join('')+'hstack=inputs='+fl.length,O]));fs.rmSync(tmp,{recursive:true});
 console.log(clip+' '+ok+' кадров '+T.length+' | '+(errs.join('|')||'без ошибок'));await b.close()})();
