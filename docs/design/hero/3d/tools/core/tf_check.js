// Знаки особых ударов: проверка на ложные и пропущенные знаки (с «я34»).
//   node tf_check.js [добавка=v=2] [секунд боя=90]
//   Бой идёт по шагам ядра (никто не гибнет), герой то стоит, то ходит по кругу; каждый третий замах срывается принудительно.
//   На каждом шаге: знак (любой спрайт знака или свет в металле клинка) может быть виден только у выпада и удара сверху,
//   только после закрепления направления и до конца удара (+0,1 с времени боя на угасание). Считаются: закрепления по видам ударов,
//   у скольких из них знак появился, шаги с ложным знаком, наибольшее время от срыва замаха до угасания знака.
const {chromium}=require('playwright');(async()=>{const[hash='v=2',sec='90']=process.argv.slice(2);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const p=await b.newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));await p.goto('http://localhost:8377/3d-core.html#test&long&'+hash);await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:100000});
 const r=await p.evaluate((sec)=>{const c=__c3,g=c.g3,W=c.W,H=W.hero;g.R.render=()=>{};const R={lock:{s:0,t:0,v:0},shown:{s:0,t:0,v:0},bad:0,badEx:[],maxOff:0,cut:0,steps:0};const st=new Map();
  for(let i=0;i<sec*60;i++){const ph=Math.floor(i/600)%3;if(ph===1){const a=i*.02;H.x+=Math.cos(a)*.02;H.y+=Math.sin(a)*.02}if(ph===2&&i%45===0)try{c.press()}catch(e){}
   const t0=W.t;c.step(1000/60);R.steps++;const dW=(W.t-t0)/1000; /* время боя: при заморозке кадра в миг попадания оно стоит, и вся картинка стоит вместе с ним */
   for(let j=0;j<g.es.length;j++){const C=g.es[j],E=C.ref;if(!E||!C.th||!C.root.visible)continue;const q=st.get(j)||{lk:0,seen:0,off:0,k:''};st.set(j,q);
    const S=C.tfS,U=C.tfU,vis=!!(S&&(S.a.visible&&S.a.material.opacity>.02||S.b.visible&&S.b.material.opacity>.02||S.c.visible&&S.c.material.opacity>.02)||U&&(U.i.value>.02||U.u.value>.02));
    let lk=E.st==='wind'&&E.lk?1:0;const kind=E.k||'s',okSt=(kind==='t'||kind==='v')&&(lk||E.st==='k');
    if(lk&&!q.lk){R.lock[kind]++;q.seen=0;q.k=kind;q.n=(q.n||0)+1}
    if(lk&&q.n%3===0&&E.hold>200){E.st='hurt';E.t=0;R.cut++} /* каждый третий замах срывается принудительно — знак обязан погаснуть */
    if(lk&&vis&&!q.seen){q.seen=1;R.shown[kind]++}
    if(okSt)q.off=0;else{q.off+=dW;if(vis){if(q.off>.1){R.bad++;if(R.badEx.length<5)R.badEx.push(E.st+'/'+kind+'/'+q.off.toFixed(2))}else R.maxOff=Math.max(R.maxOff,q.off)}}
    q.lk=E.st==='wind'&&E.lk?1:0}}
  return R},+sec);
 console.log(JSON.stringify(r),'|',errs.join('|')||'без ошибок');await b.close()})();
