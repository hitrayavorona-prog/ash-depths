// Сравнение контрольной сборки п21 (3d.html) и ядра (3d-core.html) на одной линейке.
// node cmp_p21.js p21 <сценарий> <секунд> <к/с>   — п21 в браузере: лента событий при заданной частоте кадров (показ заглушён, логика та же)
// node cmp_p21.js core <сценарий> <секунд> <к/с>  — ядро без браузера, та же лента
// node cmp_p21.js cost p21|core <кадров>          — цена одного кадра страницы без рисования (мс), бой «жмёт удар»
// Сценарий tap: герой стоит; когда противник ближе 1,5 м и с прошлого нажатия прошло 1,5 с — одно нажатие; меряется срок от нажатия до урона.
const {chromium}=require('playwright'),fs=require('fs'),POLS=fs.readFileSync(__dirname+'/pol.js','utf8');
const TAP="P.tap=(s,i,m)=>{const d=Math.hypot(s.hx-s.ex,s.hy-s.ey);if(d<1.5&&(m.lp==null||s.t-m.lp>=1500)){m.lp=s.t;return{mx:0,my:0,press:1}}return{mx:0,my:0,press:0}};";
const [,,MODE,A,B,C]=process.argv;
function sum(ev){const he=ev.filter(e=>e[1]==='H>E').map(e=>e[0]),eh=ev.filter(e=>e[1]==='E>H').map(e=>e[0]),pr=ev.filter(e=>e[1]==='press').map(e=>e[0]),ov=ev.filter(e=>String(e[1]).startsWith('over'))[0];
 const lat=pr.map(t=>{const h=he.find(x=>x>t);return h!=null&&h-t<1000?h-t:null}).filter(x=>x!=null);return{he:he.slice(0,6),eh:eh.slice(0,6),over:ov?ov[1].slice(5)+' '+ov[0]:'',lat}}
if(MODE==='core'){const {C3,rig}=require('./run_core.js');const P=require('./pol.js');eval(TAP);const fr=1000/+C,w=C3.create({rig}),E=w.en[0],m={},ev=[];let hpH=w.hero.hp,hpE=E.hp;
 for(let i=0;i<+B*1000/fr;i++){const a=P[A]({hx:w.hero.x,hy:w.hero.y,ex:E.x,ey:E.y,t:w.rt},i,m);w.in.mx=a.mx;w.in.my=a.my;if(a.press){if(A==='tap')ev.push([Math.round(w.rt),'press']);C3.press(w)}C3.advance(w,fr);const t=Math.round(w.rt);
  if(w.hero.hp<hpH){ev.push([t,'E>H']);hpH=w.hero.hp}if(E.hp<hpE){ev.push([t,'H>E']);hpE=E.hp}if(w.over){ev.push([t,'over:'+w.over]);break}}
 console.log(JSON.stringify(Object.assign({b:'core',sc:A,fps:+C},sum(ev))))}
else (async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const which=MODE==='cost'?A:'p21';
 if(which==='p21'){await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000})}
 else{await p.goto('http://localhost:8377/3d-core.html#test');await p.waitForFunction(()=>window.__c3&&__c3.g3&&__c3.g3.rdy,null,{timeout:90000})}
 await p.waitForTimeout(300);await p.addScriptTag({content:POLS.replace('const P=','window.POL=')+';(P=>{'+TAP+'})(window.POL)'});
 if(MODE==='cost'){const N=+B||600;const r=await p.evaluate(([which,N])=>{const stub=g=>{g.R.render=(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld()}};const real=window.fpClk?0:0;
   if(which==='p21'){const e=document.querySelector('#fpB [data-k=mr][data-v="0"]');if(e)e.click();const g=__ash.g3;g.step(16);fpDuStart();const run=n=>{const t0=Date.now();for(let i=0;i<n;i++){fpPress();g.step(1000/60)}return(Date.now()-t0)/n};const a=run(40);stub(g);const w=run(60);return{full:a,js:run(N),w}}
   const g=__c3.g3,run=n=>{const t0=Date.now();for(let i=0;i<n;i++){__c3.press();__c3.step(1000/60)}return(Date.now()-t0)/n};const a=run(40);stub(g);const w=run(60);return{full:a,js:run(N),w}},[which,N]);
  console.log(JSON.stringify({b:which,frames:N,msPerFrameNoDraw:+r.js.toFixed(3),msPerFrameWithDraw:+r.full.toFixed(1),errs}))}
 else{const r=await p.evaluate(([NAME,SECS,FPS])=>{const e=document.querySelector('#fpB [data-k=mr][data-v="0"]');if(e)e.click();const g=__ash.g3,S=__ash.S();g.step(16);fpDuStart();g.R.render=(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld()};
   const pol=POL[NAME],m={},ev=[],fr=1000/FPS;let t=0,hpH=220,hpE=100;const hp=()=>+(/hero HP (\d+)/.exec(fpDuStat())||[0,0])[1];hpH=hp()||hpH;
   for(let i=0;i<SECS*1000/fr;i++){const D=fpDuDbg();const a=pol({hx:S.hx,hy:S.hy,ex:D.x,ey:D.y,t},i,m);g.mv.x=a.mx;g.mv.y=a.my;if(a.press){if(NAME==='tap')ev.push([Math.round(t),'press']);fpPress()}g.step(fr);t+=fr;const d=fpDuDbg(),h=hp();
    if(h<hpH){ev.push([Math.round(t),'E>H']);hpH=h}if(d.hp<hpE){ev.push([Math.round(t),'H>E']);hpE=d.hp}if(d.over){ev.push([Math.round(t),'over:'+d.over]);break}}return ev},[A,+B,+C]);
  console.log(JSON.stringify(Object.assign({b:'p21',sc:A,fps:+C,errs},sum(r))))}
 await b.close()})();
