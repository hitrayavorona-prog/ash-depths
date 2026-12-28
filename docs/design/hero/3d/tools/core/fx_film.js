// «плёнка» боевых эффектов с игровой камеры в настоящем темпе (шаг показа 1/60 с, как на телефоне).
// node fx_film.js <папка> <добавка> <shield|body|hero|stun> <вид атаки врага: v|s|t> <пропустить мс> <кадров> <шаг мс>
//   shield — враг бьёт в щит; body — враг бьёт по телу (только показ: эффект щита на время снимка заменён эффектом тела, надпись и урон остаются «щит»); hero — герой бьёт врага; stun — знак оглушения (добавка fx=stun)
// снимки <папка>/x_<N>.png; в выводе состояние врага на каждом кадре
const {chromium}=require('playwright');(async()=>{const[O,hash,mode,kind,skip,n,dt]=process.argv.slice(2);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const p=await(await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:2})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,200))});
 await p.goto('http://localhost:8377/3d-core.html#test&long&'+hash);await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const k=kind==='s'?'':kind;
 const ok=await p.evaluate(([k,mode,skip])=>{const c=__c3,R=c.g3.R,rr=R.render;R.render=()=>{};const fin=v=>{R.render=rr;return v};if(mode==='body')Object.defineProperty(c.g3,'hhFx',{configurable:true,set(v){if(v)v.sh=0;this._hh=v},get(){return this._hh}});
   let pw=false;for(let i=0;i<6000;i++){const W=c.W,E=W.en[0],H=W.hero;W.in.mx=0;W.in.my=k==='t'&&mode!=='hero'&&mode!=='stun'?1:0;c.step(1000/60);
     if(mode==='stun'){if(i>240)return fin(1);continue}
     if(mode==='hero'){if(i>120&&Math.hypot(E.x-H.x,E.y-H.y)<1.25&&E.st!=='wind'&&E.st!=='k'){c.press();for(let j=0;j<skip/(1000/60);j++)c.step(1000/60);return fin(1)}continue}
     const w0=pw;pw=E.st==='wind';if(i>200&&pw&&!w0&&(E.k||'')===k){for(let j=0;j<skip/(1000/60);j++){W.in.my=k==='t'?1:0;c.step(1000/60)}return fin(1)}}return fin(0)},[k,mode,+skip]);
 if(!ok){console.log('нужный миг не наступил');await b.close();return}
 const info=[];for(let i=0;i<+n;i++){const s=await p.evaluate(([dt,k,mode,first])=>{const c=__c3,R=c.g3.R,rr=R.render;R.render=()=>{};if(!first)for(let j=0;j<Math.round(dt/(1000/60));j++){c.W.in.mx=0;c.W.in.my=k==='t'&&mode==='shield'?1:0;c.step(1000/60)}R.render=rr;c.step(0);const E=c.W.en[0];return E.st+':'+Math.round(E.t)},[+dt,k,mode,i===0]);info.push(s);await p.screenshot({path:O+'/x_'+(i+1)+'.png',timeout:120000})}
 console.log(info.join(' '));console.log(errs.join('|')||'без ошибок');await b.close()})();
