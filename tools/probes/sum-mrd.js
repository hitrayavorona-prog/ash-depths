const fs=require('fs'),D=(process.argv[2]||__dirname)+'/';const L=n=>fs.existsSync(D+n+'.json')?JSON.parse(fs.readFileSync(D+n+'.json')):null;
const av=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN,med=a=>{if(!a.length)return NaN;const b=[...a].sort((x,y)=>x-y);return b[b.length>>1]},P=x=>isNaN(x)?'-':Math.round(x*100)+'%';
for(const w of ['sword','bow'])for(const p of ['curious','normal'])for(const k of ['0','1']){
 console.log(`\n== ${w} ${p} ${k==='1'?'держит запасной комплект':'без запаса'}`);
 console.log('вариант | гибелей/100 | попыток: вернул / погиб / не дошёл / Мародёр выжил | вернул: лежат / Мародёр | после гибели провал след. вылазки | рекорд к 30 | золото к 30 | при гибели: золото дома / цена потерянного (медианы)');
 for(const m of ['off','r','s','m']){const A=L(`${w}.${p}.${m}.k${k}`);if(!A){console.log(m,'…');continue}
  const R=A.flatMap(g=>g.raids),G=R.filter(r=>r.dead&&!r.soft),T=R.filter(r=>r.recRes),c=x=>T.filter(r=>r.recRes===x).length/Math.max(1,T.length);
  const sc=s=>{const q=T.filter(r=>r.recSc===s);return q.length?P(q.filter(r=>r.recRes==='ok').length/q.length)+'('+q.length+')':'-'};
  const nxt=[];for(const g of A)g.raids.forEach((r,i)=>{if(r.dead&&!r.soft&&g.raids[i+1])nxt.push(g.raids[i+1].dead?1:0)});
  console.log(`${m.padEnd(3)} | ${(G.length/R.length*100).toFixed(1)} | ${T.length?[c('ok'),c('died'),c('noreach'),c('lost')].map(P).join(' / '):'-'} | ${sc('s')} / ${sc('m')} | ${P(av(nxt))} | ${av(A.map(g=>Math.max(...g.raids.map(r=>r.f||0)))).toFixed(1)} | ${Math.round(av(A.map(g=>g.raids[g.raids.length-1].gold||0)))} | ${med(G.map(r=>r.goldD||0))} / ${med(G.map(r=>r.lostV||0))}`)}}
