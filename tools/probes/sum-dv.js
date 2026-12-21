const fs=require('fs'),D=(process.argv[2]||__dirname)+'/';const L=n=>fs.existsSync(D+n+'.json')?JSON.parse(fs.readFileSync(D+n+'.json')):null;
const av=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN,med=a=>{if(!a.length)return NaN;const b=[...a].sort((x,y)=>x-y);return b[b.length>>1]},P=x=>isNaN(x)?'-':Math.round(x*100)+'%',F1=x=>isNaN(x)?'-':x.toFixed(1);
const VN={A0:'А0 как сейчас',A:'А всё + спасение',B:'Б трещины',V:'В одна вещь'};
console.log('вариант | гибелей/100 | поражений/100 | спасение: попыток/удалось | провал след. обычной | вылазок до рубежа гибели (медиана, не вернулся) | броня / оружие в след. обычной от прежнего | 3+ провала подряд (игр) | рекорд к 40 | золото к 40');
for(const w of ['sword','staff'])for(const p of ['curious','normal','careful']){console.log(`\n== ${w==='sword'?'меч':'посох'} · ${p==='curious'?'смелый':p==='normal'?'обычный':'осторожный'}`);
 for(const v of ['A0','A','B','V']){const G=L(`${w}.${p}.${v}`);if(!G){console.log(VN[v],'…');continue}
  const R=G.flatMap(g=>g.raids),N=R.filter(r=>!r.res),dd=N.filter(r=>r.dead&&!r.soft),df=N.filter(r=>r.dead&&r.soft),S=R.filter(r=>r.res);
  const nxt=[],rec=[],never=[],ar=[],wr=[];let st3=0;
  for(const g of G){const rr=g.raids;let c=0,m=0;for(const r of rr){c=r.dead?c+1:0;m=Math.max(m,c)}if(m>=3)st3++;
   rr.forEach((r,i)=>{if(!(r.dead&&!r.soft)||r.res)return;let j=i+1;while(j<rr.length&&rr[j].res)j++;if(j>=rr.length)return;const n=rr[j];nxt.push(n.dead?1:0);
    if(r.g0&&n.g0){if(r.g0[0])ar.push(Math.min(1.5,n.g0[0]/r.g0[0]));if(r.g0[1])wr.push(Math.min(1.5,n.g0[1]/r.g0[1]))}
    let k=0,ok=false;for(let q=i+1;q<rr.length;q++){if(rr[q].res)continue;k++;if((rr[q].f||0)>=r.deathF){ok=true;break}}if(ok)rec.push(k);else never.push(1)})}
  console.log(`${VN[v].padEnd(17)} | ${F1(dd.length/N.length*100)} | ${F1(df.length/N.length*100)} | ${S.length?S.length+'/'+P(S.filter(r=>r.recRes==='ok').length/S.length):'-'} | ${P(av(nxt))} | ${med(rec)} (${never.length}) | ${P(av(ar))} / ${P(av(wr))} | ${st3}/${G.length} | ${F1(av(G.map(g=>Math.max(...g.raids.map(r=>r.f||0)))))} | ${Math.round(av(G.map(g=>g.raids[g.raids.length-1].gold||0)))}`)}}
