// показ «широкий удар ↔ выпад» (#lwshow): сколько тех и других, сколько длится подготовка выпада до рывка и до касания, наименьший разрыв между ударами двух противников
// node lunge_mix.js "lw=3" | "lw=3&lp=b" | "lw=3&lp=b&two" [секунд]
const {chromium}=require('playwright');const hash=process.argv[2]||'',SECS=+process.argv[3]||24;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:200,height:300}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&long&lwshow'+(hash?'&'+hash:''));await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 await p.evaluate(()=>{window.__s={sl:0,lu:0,prep:[],tot:[],k:[],st:{}}});
 for(let c=0;c<SECS*60/300;c++)await p.evaluate(()=>{const S=window.__s,W=__c3.W;for(let i=0;i<300;i++){__c3.step(1000/60);W.en.forEach((E,j)=>{const q=S.st[j]||(S.st[j]={});
   if(E.st!==q.st){if(E.st==='otv'||E.st==='ent')q.t0=W.t;if(E.st==='wind'){if(E.k==='t')S.lu++;else S.sl++;q.dash=0}if(E.st==='k'){S.k.push(W.t);if(E.k==='t')S.tot.push(Math.round(W.t-q.t0))}q.st=E.st}
   if(E.st==='wind'&&E.k==='t'&&!q.dash&&E.t>=260){q.dash=1;S.prep.push(Math.round(W.t-q.t0))}})}});
 const r=await p.evaluate(()=>{const S=window.__s,k=S.k.slice().sort((a,b)=>a-b);let g=1e9;for(let i=1;i<k.length;i++)g=Math.min(g,k[i]-k[i-1]);const mm=a=>a.length?Math.min(...a)+'…'+Math.max(...a):'—';
   return{широких:S.sl,выпадов:S.lu,'подготовка до рывка, мс':mm(S.prep),'до касания, мс':mm(S.tot),'наим. разрыв между ударами, мс':Math.round(g),note:document.getElementById('note').textContent}});
 console.log(hash||'(без добавок)',JSON.stringify(r),errs.join(' | ')||'без ошибок');await b.close()})();
