const fs=require('fs'),D=(process.env.RD||__dirname+'/cm/res/');
const L=n=>{try{return JSON.parse(fs.readFileSync(D+n+'.json'))[0].raids}catch(e){return null}};
const av=(R,f)=>R.length?R.reduce((s,r)=>s+(+f(r)||0),0)/R.length:NaN;
const W=['bow','staff','sword','swth','axe','mace','dagger'],M=['ccc','lll','ppp','pcp','cpc','plp','clp'];
const only=process.argv[2];
for(const w of W){if(only&&only!==w)continue;const S=w==='bow'||w==='staff'?['s','mid','skill']:['s','skill'];
 console.log('\n== '+w+'  (шлем-нагрудник-обувь)');
 console.log('компл | рубеж: гибель '+S.join('/')+' · бой,с · приёмов/мин · уворот% · зелий · урон/мин %hp | толпа: гибель '+S.join('/')+' · победа,с · приёмов/мин · уворот% · зелий');
 for(const m of M){let o=m.padEnd(5)+' |';
  for(const sit of ['fl','cr']){const A=S.map(s=>L(`cm.${w}.${m}.${s}.${sit}`));if(A.some(x=>!x)){o+=' …';continue}
   o+=' '+A.map(R=>Math.round(av(R,r=>r.dead)*100)).join('/').padEnd(9);
   const R=A[A.length-1],K=R.filter(r=>!r.dead);// показатели — эксперт
   const ft=av(R,r=>r.fT);
   o+=sit==='fl'?' · '+(av(R,r=>r.fT/Math.max(1,r.fights))).toFixed(1).padStart(4):' · '+(K.length?Math.round(av(K,r=>r.T)):'-').toString().padStart(3);
   o+=' · '+(av(R,r=>Object.values(r.tu||{}).reduce((a,b)=>a+b,0)/Math.max(1,r.fT)*60)).toFixed(1).padStart(4);
   o+=' · '+Math.round(av(R,r=>(r.nDodge||0)/Math.max(1,(r.nDodge||0)+(r.nIn||0)))*100).toString().padStart(3);
   o+=' · '+av(R,r=>r.potU).toFixed(1);
   if(sit==='fl')o+=' · '+Math.round(av(R,r=>(r.dIn||0)/Math.max(1,r.fT)*60/r.hpMax*100)).toString().padStart(3);
   o+=' |'}
  console.log(o)}}
