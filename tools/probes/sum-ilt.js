// Сводка замера «жизнь вещей» (ILT=1): node tools/probes/sum-ilt.js файлы.json
const fs=require('fs'),files=process.argv.slice(2);
const BAND=[[1,5],[6,10],[11,20],[21,30],[31,50],[51,999]],bn=f=>{const b=BAND.find(([a,c])=>f>=a&&f<=c);return b[0]+'–'+(b[1]>900?'…':b[1])};
const RN=['обычн','редк','эпич','уник'],pc=(a,b)=>b?Math.round(a/b*100)+'%':'—',med=a=>{if(!a.length)return'—';a=a.slice().sort((x,y)=>x-y);return a[a.length>>1]},avg=a=>a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1):'—';
const SETS=process.env.MERGE?[[files.map(f=>f.split('/').pop()).join(' + '),files.flatMap(f=>JSON.parse(fs.readFileSync(f)))]]:files.map(f=>[f.split('/').pop(),JSON.parse(fs.readFileSync(f))]);
for(const[fn,all]of SETS){console.log('\n=== '+fn+' — игр',all.length);all.forEach(g=>g.raids.forEach((r,i)=>r.nx=g.raids[i+1]));
 const items=[],raids=[];all.forEach((g,gi)=>{g.raids.forEach(r=>raids.push(r));for(const id in g.lt){const e=g.lt[id];e.raid=e.a?g.raids[e.a-1]:null;e.n=g.raids.length;items.push(e)}});
 // часть 1: сколько приходит
 const rows=[];for(const[a,c]of BAND){const R=raids.filter(r=>!r.dead&&r.f>=a&&r.f<=c);if(!R.length)continue;const ids=new Set(R),I=items.filter(e=>e.raid&&ids.has(e.raid)),T=R.reduce((x,r)=>x+r.T,0);
   const src={};I.forEach(e=>src[e.s]=(src[e.s]||0)+1);
   rows.push({'рубеж вылазки':bn(a),'вылазок (живым)':R.length,'вещей за вылазку':(I.length/R.length).toFixed(1),'за 10 мин':(I.length/T*600).toFixed(1),'мин на вылазку':(T/R.length/60).toFixed(1),'после неё надел обновку':pc(R.filter(r=>r.nx&&r.nx.newGear).length,R.filter(r=>r.nx).length),
     'редкость о/р/э/у %':[0,1,2,3].map(k=>Math.round(I.filter(e=>e.r===k).length/I.length*100)).join('/'),
     'источник':Object.entries(src).sort((x,y)=>y[1]-x[1]).map(([k,v])=>k+' '+Math.round(v/I.length*100)).join(' · ')})}
 console.log('ЧАСТЬ 1. Сколько вещей приносит живой возврат (по самому глубокому рубежу вылазки)');console.table(rows);
 const fnd=items.filter(e=>e.s!=='camp'),ext=items.filter(e=>e.a);console.log('выпало в подземелье',fnd.length,'| донесено домой',ext.length,pc(ext.length,fnd.length));
 // судьба
 const wc={};ext.filter(e=>e.sl==='weapon').forEach(e=>wc[e.wv]=(wc[e.wv]||0)+1);const own=Object.keys(wc).sort((x,y)=>wc[y]-wc[x])[0]||'';
 const fr=[];for(let k=0;k<4;k++){const L=ext.filter(e=>e.r===k);if(!L.length)continue;const w=L.filter(e=>e.w0!==undefined);
   fr.push({редкость:RN[k],'донесено':L.length,'надето хоть раз':pc(w.length,L.length),'продано не надев':pc(L.filter(e=>e.w0===undefined&&e.x==='sold').length,L.length),'из них чужое оружие':pc(L.filter(e=>e.w0===undefined&&e.x==='sold'&&e.t==='w'&&e.wv!==own).length,L.length),'пропало при гибели':pc(L.filter(e=>e.x==='lost'||e.x==='gone').length,L.length)})}
 console.log('Судьба донесённых вещей');console.table(fr);
 const sold=raids.reduce((x,r)=>x+(r.sold||0),0),bag=raids.reduce((x,r)=>x+(r.bagG||0),0),ord=raids.reduce((x,r)=>x+(r.ordG||0),0);
 console.log('доход лагеря: продажа вещей',pc(sold,sold+bag+ord),'| золото из рюкзака',pc(bag,sold+bag+ord),'| заказы',pc(ord,sold+bag+ord),'(разбор бот-новичок не делает)');
 // часть 2: сколько живут
 const lr=[];for(const sl of ['weapon','armor','other'])for(let k=0;k<4;k++){const W=ext.filter(e=>e.w0!==undefined&&e.r===k&&(sl==='other'?!['weapon','armor'].includes(e.sl):e.sl===sl));if(!W.length)continue;
   const rep=W.filter(e=>e.w1!==undefined),still=W.filter(e=>e.w1===undefined&&!e.x),lost=W.filter(e=>e.x==='lost');
   lr.push({место:sl==='weapon'?'оружие':sl==='armor'?'нагрудник':'шлем/сапоги/щит',редкость:RN[k],надето:W.length,'заменено':rep.length,'вылазок до замены (медиана)':med(rep.map(e=>e.w1-e.w0)),'рубежей рекорда до замены':med(rep.map(e=>e.b1-e.b0)),
     'заменила вещь ниже редкостью':pc(rep.filter(e=>e.by!=='kit'&&e.by<k).length,rep.length),'пропало при гибели':lost.length,'носится до конца':still.length,'конец: вылазок носит (сред)':avg(still.map(e=>e.n-e.w0))})}
 console.log('ЧАСТЬ 2. Сколько живёт надетая вещь (рекорд — лучший рубеж игрока)');console.table(lr);
 const by=[];for(let k=0;k<4;k++){const rep=ext.filter(e=>e.r===k&&e.w1!==undefined&&e.by!=='kit');if(!rep.length)continue;by.push({редкость:RN[k],заменено:rep.length,...Object.fromEntries([0,1,2,3].map(j=>['на '+RN[j],pc(rep.filter(e=>e.by===j).length,rep.length)])),'рубеж находки → рубеж находки замены (медианы)':med(rep.map(e=>e.f))+' → '+med(rep.map(e=>e.byF))})}
 console.log('Чем заменяли');console.table(by);
 const end=all.map(g=>Math.max(...g.raids.map(r=>r.f||0)));console.log('самый глубокий рубеж по играм',end.join(','),'| рекорд в конце',all.map(g=>g.raids[g.raids.length-1].best0).join(','))}
