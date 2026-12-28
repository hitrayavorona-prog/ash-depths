// нагрузочный прогон в браузере без видеочипа: N противников, 120 игровых секунд по кадру 1/60 с (7200 кадров), никто не гибнет.
// Меряется работа страницы на процессоре (логика, подготовка показа, команды отрисовки, надписи), память и число объектов — начало против конца. Скорость самой картинки здесь не показательна (видеочипа нет).
const {chromium}=require('playwright');const fs=require('fs');const N=+process.argv[2],FR=+(process.argv[3]||7200),out=process.argv[4]||('load_'+N+'.json');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--expose-gc']});const p=await b.newPage({viewport:{width:200,height:300}});const er=[];p.on('pageerror',e=>er.push(e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&perf&long&en='+N);await p.waitForFunction(()=>window.__c3&&__c3.W&&__c3.g3.es.length>=Math.max(1,__c3.W.en.length),null,{timeout:120000});
 const ch=[];const t0=Date.now();
 for(let f=0;f<FR;f+=600){const r=await p.evaluate(([f0,n])=>{const c=__c3,P=c.PF,g3=c.g3,R=g3.R;const o={f0,js:0,jsMx:0,st:[0,0,0,0],slow:0,tk:0,gc:0};const fr=[];
   for(let i=0;i<n;i++){const W=c.W,H=W.hero,E=W.en.find(e=>e.st!=='dead'),f=f0+i;if(E){const dx=E.x-H.x,dy=E.y-H.y,d=Math.hypot(dx,dy)||1,ph=f%240;if(d>1.5){W.in.mx=dx/d;W.in.my=dy/d}else if(ph>180){W.in.mx=-dy/d;W.in.my=dx/d}else{W.in.mx=W.in.my=0;if(f%8===0)c.press()}}else{W.in.mx=Math.cos(f/60*.9)*.8;W.in.my=Math.sin(f/60*.7)*.8;if(f%30===2)c.press()}
     const s=P.st.slice();c.step(1000/60);const d=[P.st[0]-s[0],P.st[1]-s[1],P.st[2]-s[2],P.st[3]-s[3]],js=d[0]+d[1]+d[3];for(let k=0;k<4;k++)o.st[k]+=d[k];o.js+=js;if(js>o.jsMx)o.jsMx=js;if(js>4)o.slow++;fr.push(Math.round(js*100)/100)}
   fr.sort((a,b)=>a-b);o.p50=fr[fr.length>>1];o.p99=fr[Math.floor(fr.length*.99)];let ob=0;g3.sc.traverse(()=>ob++);if(window.gc)gc();
   Object.assign(o,{heap:performance.memory.usedJSHeapSize/1048576,geo:R.info.memory.geometries,tex:R.info.memory.textures,prog:R.info.programs.length,calls:R.info.render.calls,tris:R.info.render.triangles,ob,sp:g3.sp.length+g3.ch.length,log:g3.log.length,hit:c.W.hero.c.hit,got:c.W.hero.c.got,over:c.W.over,err:g3.err});return o},[f,Math.min(600,FR-f)]);
  ch.push(r);fs.writeFileSync(out,JSON.stringify({N,done:f+600,wall:(Date.now()-t0)/1000,er,ch}))}
 fs.writeFileSync(out,JSON.stringify({N,done:FR,fin:1,wall:(Date.now()-t0)/1000,er,ch}));await b.close()})().catch(e=>{fs.writeFileSync(out+'.err',String(e&&e.stack||e));process.exit(1)});
