// Читаемость меча Двуручного с игровой камеры при разных направлениях удара (с «я33»).
//   node th_sides.js <файл.png> [добавка=v=2]
//   Герой ставится с четырёх сторон от противника (вверх, вправо, вниз, влево по экрану — как получится в комнате), для каждого из трёх ударов
//   снимаются два кадра: середина замаха и середина удара. Лист: строки — направления, столбцы — широкий (замах, удар), выпад, удар сверху.
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');(async()=>{const[O,hash='v=2']=process.argv.slice(2);
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[],D=fs.mkdtempSync(path.join(os.tmpdir(),'thdirs-')),files=[],log=[];
 for(const k of ['s','t','v']){const p=await(await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:4})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));
  await p.goto('http://localhost:8377/3d-core.html#test&long&'+hash+'&only='+k);await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:100000});
  await p.evaluate(()=>{const c=__c3,g=c.g3;window.__rr=g.R.render;c.W.cfg.immortalHero=true;c.W.cfg.immortalEnemy=true});
  for(let d=0;d<4;d++){for(const ph of ['wind','k']){const r=await p.evaluate(([d,ph])=>{const c=__c3,g=c.g3,W=c.W,E=W.en[0],H=W.hero,R=g.R,a=d*Math.PI/2+.3;R.render=()=>{};let i=0,ok=0,t0=-1;
      const put=()=>{H.x=E.x+Math.cos(a)*1.7;H.y=E.y+Math.sin(a)*1.7};
      for(;i<4000;i++){const s0=E.st;if(!/^(wind|k|hit|miss|guard)/.test(E.st))put();c.step(1000/60);if(ph==='wind'){if(/^wind/.test(E.st)){if(t0<0)t0=i;if(i-t0>=22){ok=1;break}}else t0=-1}else if(/^k/.test(E.st)){if(t0<0)t0=i;if(i-t0>=3){ok=1;break}}else if(t0>=0){t0=-1}}
      R.render=__rr;c.step(0);const v=g.v.clone().set((E.x+H.x)/2,.9,(E.y+H.y)/2).project(g.cam),el=R.domElement.getBoundingClientRect();return{ok,st:E.st,x:el.left+(v.x+1)/2*el.width,y:el.top+(1-v.y)/2*el.height}},[d,ph]);
     const S=150,fn=path.join(D,k+d+ph+'.png');await p.screenshot({path:fn,clip:{x:Math.max(0,Math.min(402-S,r.x-S/2)),y:Math.max(0,Math.min(654-S,r.y-S/2)),width:S,height:S}});files.push([d,fn]);log.push(k+d+ph+':'+r.st+(r.ok?'':'(!)'));
     if(ph==='k')await p.evaluate(()=>{const c=__c3,E=c.W.en[0],R=c.g3.R;R.render=()=>{};for(let i=0;i<400&&/^(wind|k|hit|miss)/.test(E.st);i++)c.step(1000/60);for(let i=0;i<50;i++)c.step(1000/60);R.render=__rr})}}
  await p.close()}
 await b.close();const rows=[0,1,2,3].map(d=>files.filter(f=>f[0]===d).map(f=>f[1])),args=['-v','error','-y'];rows.flat().forEach(f=>args.push('-i',f));let n=0;const fl=rows.map((r,i)=>r.map(()=>`[${n++}:v]`).join('')+`hstack=inputs=${r.length}[r${i}]`).join(';')+';'+rows.map((r,i)=>`[r${i}]`).join('')+'vstack=inputs=4,scale=iw/2:-1';
 execFileSync('ffmpeg',[...args,'-filter_complex',fl,O]);fs.rmSync(D,{recursive:true,force:true});console.log(log.join(' ')+' | '+(errs.join('|')||'без ошибок'))})();
