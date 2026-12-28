// прогрев: программы вспышки, искр и следа готовы до первого удара; невидимые спрайты исчезают
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:200,height:300}});const er=[];p.on('pageerror',e=>er.push(e.message));
 await p.goto('http://localhost:8377/3d-core.html#test');await p.waitForFunction(()=>window.__c3&&__c3.W,null,{timeout:90000});
 const r=await p.evaluate(()=>{const c=__c3,g3=c.g3,R=g3.R,o={};const st=()=>({prog:R.info.programs.length,geo:R.info.memory.geometries,tex:R.info.memory.textures,sp:g3.sp.length,ch:g3.ch.length,trail:g3.tr.m.visible,warm:g3.warm});
  o.до=st();c.step(16.7);o.кадр1=st();for(let i=0;i<4;i++)c.step(16.7);o.кадр5=st();for(let i=0;i<40;i++)c.step(16.7);o.кадр45=st();
  // до первого попадания
  let n=0;for(;n<3000;n++){const W=c.W,H=W.hero,E=W.en[0],dx=E.x-H.x,dy=E.y-H.y,d=Math.hypot(dx,dy)||1;if(d>1.4){W.in.mx=dx/d;W.in.my=dy/d}else{W.in.mx=W.in.my=0;if(n%8===0)c.press()}c.step(16.7);if(W.hero.c.hit>0)break}
  for(let i=0;i<3;i++)c.step(16.7);o.послеУдара=st();o.кадровДоУдара=n;return o});
 for(const k in r)console.log(k,JSON.stringify(r[k]));console.log('ошибок',er.length,er[0]||'');await b.close()})();
