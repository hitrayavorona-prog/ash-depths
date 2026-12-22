// замер к части 4в: что даёт одно и то же свойство на всех местах (перековка стала выбором, а не случаем)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+process.cwd()+'/index.html#test');await p.waitForTimeout(500);
 const r=await p.evaluate(()=>{newRun();const A=__ash,C=A.sm4c,S=A.S(),h=S.hero;const out=[];
  for(const[pw,r]of[[4,1],[6,1],[6,2],[10,2]]){const row={p:pw,r};
   for(const[nm,sf]of[['урон',2],['здоровье',3],['броня',6],['побег',11],['как выпало',null]]){
    let seed=5;const R0=Math.random;Math.random=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
    const mk=ty=>{let it=A.makeItem(ty,Math.min(6,pw),r,0,pw);if(sf!=null&&C.prop(it)!=null&&C.prop(it)!==sf)it=C.out(it,sf);return it};
    h.weapon=mk('w');h.armor=mk('a');h.helm=mk('h');h.boots=mk('b');h.shield=mk('s');Math.random=R0;const s=heroSnap();row[nm]=`урон ${s.dmg.join('–')} · зд ${s.hp} · бр ${s.arm} · побег ${s.flee}%`}
   out.push(row)}return out});
 for(const x of r){console.log(`сила ${x.p}, ${['','редкие','эпические'][x.r]}`);for(const k of Object.keys(x).slice(2))console.log('   '+k.padEnd(11)+x[k])}
 await b.close()})();
